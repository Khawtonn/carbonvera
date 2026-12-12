// (Claude Code, agentic) Tests for the CSV import helpers. They test plain functions,
// so they don't open a browser page and don't need a logged-in user.
import { test, expect } from '@playwright/test';
import { parseCsv, matchColumns, normalizeMode, normalizeDate, parseWeightKg, rowsToShipments }
  from '../src/utils/csvImport.js';

test('parseCsv keeps commas inside quotes and handles Windows line endings', () => {
  const rows = parseCsv('City,Note\r\n"Portland, OR","He said ""hi"""\r\n\r\n');
  expect(rows).toEqual([['City', 'Note'], ['Portland, OR', 'He said "hi"']]);
});

test('matchColumns matches carrier-style headers to CarbonVera fields', () => {
  const headers = ['Ship Date', 'Item', 'Vendor', 'Transport', 'Weight (lbs)', 'Origin', 'Destination'];
  expect(matchColumns(headers)).toEqual({
    date: 0, product: 1, supplier: 2, mode: 3, weight: 4, origin: 5, destination: 6,
    distanceKm: -1, co2eKg: -1,
  });
});

test("matchColumns reads CarbonVera's own CSV export, including CO2e", () => {
  const headers = ['Date', 'Product', 'Supplier', 'Mode', 'Weight (kg)', 'From', 'To',
    'Distance (km)', 'CO2e (kg)', 'Data source'];
  expect(matchColumns(headers)).toEqual({
    date: 0, product: 1, supplier: 2, mode: 3, weight: 4, origin: 5, destination: 6,
    distanceKm: 7, co2eKg: 8,
  });
});

test('normalizeMode turns carrier wording into the four modes', () => {
  expect(normalizeMode('LTL truck')).toBe('Ground');
  expect(normalizeMode('Sea freight')).toBe('Ocean');
  expect(normalizeMode('Air express')).toBe('Air');
  expect(normalizeMode('Intermodal rail')).toBe('Rail');
  expect(normalizeMode('teleport')).toBe(null);
});

test('normalizeDate accepts ISO and US dates', () => {
  expect(normalizeDate('2026-03-04')).toBe('2026-03-04');
  expect(normalizeDate('3/18/2026')).toBe('2026-03-18');
  expect(normalizeDate('3/18/26')).toBe('2026-03-18');
  expect(normalizeDate('13/40/2026')).toBe(null);
});

test('parseWeightKg converts pounds to kilograms', () => {
  expect(parseWeightKg('1,200')).toBe(1200);
  expect(parseWeightKg('260', 'Weight (lbs)')).toBe(117.9);
  expect(parseWeightKg('100 lb')).toBe(45.4);
  expect(parseWeightKg('heavy')).toBe(null);
});

test('rowsToShipments explains which rows will be skipped', () => {
  const headers = ['Date', 'Product', 'Supplier', 'Mode', 'Weight', 'From', 'To'];
  const rows = [
    ['2026-01-05', 'Mugs', 'Harbor Clay', 'Truck', '120', 'Seattle', 'Portland'],
    ['soon', 'Trays', 'Green Fiber', 'Ocean', '50', 'Shanghai', 'Seattle'],
  ];
  const results = rowsToShipments(headers, rows, matchColumns(headers));
  expect(results[0]).toEqual({ ok: true, shipment: {
    date: '2026-01-05', product: 'Mugs', supplier: 'Harbor Clay', mode: 'Ground', weightKg: 120,
    origin: 'Seattle', destination: 'Portland', distanceKm: null, co2eKg: null } });
  expect(results[1]).toEqual({ ok: false, line: 3, problem: 'date "soon" isn\'t a date' });
});
