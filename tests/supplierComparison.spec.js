// (Claude Code, agentic) Tests for comparing suppliers of the same product.
import { test, expect } from '@playwright/test';
import { compareSuppliersByProduct } from '../src/utils/supplierComparison.js';

const shipments = [
  // Mugs: Harbor ships by truck (0.04 kg CO2e per kg), Far East by air (0.5 per kg)
  { product: 'Ceramic mugs', supplier: 'Harbor Clay', mode: 'Ground', weightKg: 100, co2eKg: 4 },
  { product: 'ceramic  mugs ', supplier: 'Harbor Clay', mode: 'Ground', weightKg: 100, co2eKg: 4 },
  { product: 'Ceramic mugs', supplier: 'Far East Pottery', mode: 'Air', weightKg: 100, co2eKg: 50 },
  // Trays only have one supplier, so there is nothing to compare
  { product: 'Bamboo trays', supplier: 'Green Fiber', mode: 'Ocean', weightKg: 500, co2eKg: 9 },
  // No CO2e yet: ignored
  { product: 'Ceramic mugs', supplier: 'Mystery Co', mode: 'Rail', weightKg: 10, co2eKg: null },
];

test('compares only products that have two or more suppliers', () => {
  const results = compareSuppliersByProduct(shipments);
  expect(results.map((r) => r.product)).toEqual(['Ceramic mugs']);
});

test('treats product names the same regardless of case and spaces', () => {
  const [mugs] = compareSuppliersByProduct(shipments);
  const harbor = mugs.suppliers.find((s) => s.name === 'Harbor Clay');
  expect(harbor.count).toBe(2);
  expect(harbor.weightKg).toBe(200);
});

test('ranks the lowest CO2e per kg first and calculates the saving', () => {
  const [mugs] = compareSuppliersByProduct(shipments);
  expect(mugs.best.name).toBe('Harbor Clay');
  expect(mugs.suppliers.map((s) => s.name)).toEqual(['Harbor Clay', 'Far East Pottery']);
  // Now: 4 + 4 + 50 = 58 kg. If all 300 kg had Harbor's 0.04 kg per kg: 12 kg.
  expect(mugs.currentKg).toBe(58);
  expect(mugs.ifBestKg).toBeCloseTo(12);
  expect(mugs.savingKg).toBeCloseTo(46);
  expect(mugs.savingPercent).toBe(79);
});
