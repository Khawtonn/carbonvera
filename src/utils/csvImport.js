// (Claude Code, agentic) CSV import helpers: read a CSV file, guess which column is which,
// and turn each row into a shipment. Kept free of React and Firebase so it can be tested on its own.

// The shipment fields a CSV can fill, with the header names each one is matched against.
// Names are compared after lower-casing and removing everything except letters and digits,
// so "Ship Date", "ship_date" and "SHIP-DATE" all become "shipdate".
export const IMPORT_FIELDS = [
  { key: 'date', label: 'Date', required: true,
    names: ['date', 'shipdate', 'shippeddate', 'shipmentdate', 'dateshipped', 'pickupdate', 'orderdate'] },
  { key: 'product', label: 'Product', required: true,
    names: ['product', 'item', 'itemname', 'productname', 'description', 'goods', 'sku', 'commodity'] },
  { key: 'supplier', label: 'Supplier', required: true,
    names: ['supplier', 'vendor', 'suppliername', 'vendorname', 'shipper', 'seller', 'manufacturer'] },
  { key: 'mode', label: 'Shipping mode', required: true,
    names: ['mode', 'shippingmode', 'transportmode', 'method', 'shippingmethod', 'transport', 'service', 'servicetype', 'modeoftransport'] },
  { key: 'weight', label: 'Weight', required: true,
    names: ['weightkg', 'weight', 'kg', 'grossweight', 'grossweightkg', 'weightlbs', 'weightlb', 'lbs', 'pounds', 'shipmentweight'] },
  { key: 'origin', label: 'From (city)', required: true,
    names: ['from', 'origin', 'fromcity', 'origincity', 'shipfrom', 'pickup', 'pickupcity', 'source'] },
  { key: 'destination', label: 'To (city)', required: true,
    names: ['to', 'destination', 'tocity', 'destinationcity', 'shipto', 'delivery', 'deliverycity', 'dest'] },
  // Optional: CarbonVera's own CSV export already has these, so re-importing it needs no API calls
  { key: 'distanceKm', label: 'Distance (km)', required: false,
    names: ['distancekm', 'distance', 'km'] },
  { key: 'co2eKg', label: 'CO2e (kg)', required: false,
    names: ['co2ekg', 'co2e', 'emissions', 'emissionskg', 'co2', 'co2kg', 'carbonkg'] },
]

function simplify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]/g, '')
}

// Splits CSV text into rows of values. Handles quoted values ("Portland, OR"),
// doubled quotes inside quotes (""), and Windows or Mac line endings.
export function parseCsv(text) {
  const rows = []
  let row = []
  let value = ''
  let inQuotes = false
  const clean = text.replace(/^﻿/, '') // Excel sometimes adds an invisible mark at the start

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        value += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        value += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(value)
      value = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++
      row.push(value)
      rows.push(row)
      row = []
      value = ''
    } else {
      value += ch
    }
  }
  if (value !== '' || row.length > 0) {
    row.push(value)
    rows.push(row)
  }
  // Drop completely empty lines
  return rows.filter((r) => r.some((v) => v.trim() !== ''))
}

// Guesses which column (by index) holds each field. Exact name matches win;
// otherwise a header that contains one of the names (e.g. "Origin City / Port") is used.
// Each column is used for at most one field. Returns { date: 0, product: 1, ..., co2eKg: -1 }.
export function matchColumns(headers) {
  const simple = headers.map(simplify)
  const used = new Set()
  const mapping = {}

  for (const pass of ['exact', 'contains']) {
    for (const field of IMPORT_FIELDS) {
      if (mapping[field.key] !== undefined && mapping[field.key] !== -1) continue
      let found = -1
      for (const name of field.names) {
        found = simple.findIndex((h, i) =>
          !used.has(i) && (pass === 'exact' ? h === name : name.length > 2 && h.includes(name)))
        if (found !== -1) break
      }
      mapping[field.key] = found
      if (found !== -1) used.add(found)
    }
  }
  return mapping
}

// "truck", "LTL", "Road" -> "Ground"; "sea freight" -> "Ocean"; etc. Unknown -> null.
export function normalizeMode(text) {
  const t = simplify(text)
  if (!t) return null
  if (/air|plane|flight|express|courier/.test(t)) return 'Air'
  if (/ocean|sea|vessel|boat|container|maritime/.test(t)) return 'Ocean'
  if (/rail|train|intermodal/.test(t)) return 'Rail'
  if (/ground|truck|road|ltl|ftl|van|lorry|parcel|freight/.test(t)) return 'Ground'
  return null
}

// Accepts 2026-03-05, 2026/3/5, 3/5/2026 (US month/day) and 3/5/26. Returns "YYYY-MM-DD" or null.
export function normalizeDate(text) {
  const t = String(text).trim()
  let y, m, d
  let match = t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)
  if (match) {
    [, y, m, d] = match
  } else {
    match = t.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})$/)
    if (!match) return null
    ;[, m, d, y] = match
    if (y.length === 2) y = '20' + y
  }
  const mm = Number(m)
  const dd = Number(d)
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null
  return `${y}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`
}

// Reads a number like "1,200", "120 kg" or "250 lbs". Pounds are converted to kg
// when either the value or the column header says lb/lbs/pounds.
export function parseWeightKg(text, header = '') {
  const t = String(text).toLowerCase()
  const number = parseFloat(t.replace(/,/g, '').replace(/[^0-9.]/g, ''))
  if (!Number.isFinite(number) || number <= 0) return null
  const isPounds = /lb|pound/.test(t) || /lb|pound/.test(String(header).toLowerCase())
  return isPounds ? Math.round(number * 0.453592 * 10) / 10 : number
}

function parseNumber(text) {
  const n = parseFloat(String(text).replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

// Turns the data rows into shipments using the mapping. Each result is either
// { ok: true, shipment } or { ok: false, line, problem } so the preview can show what's wrong.
export function rowsToShipments(headers, dataRows, mapping) {
  return dataRows.map((row, index) => {
    const line = index + 2 // +1 for the header row, +1 because people count lines from 1
    const get = (key) => (mapping[key] >= 0 ? (row[mapping[key]] ?? '').trim() : '')

    const date = normalizeDate(get('date'))
    if (!date) return { ok: false, line, problem: `date "${get('date')}" isn't a date` }
    const mode = normalizeMode(get('mode'))
    if (!mode) return { ok: false, line, problem: `mode "${get('mode')}" isn't Ground, Air, Ocean or Rail` }
    const weightKg = parseWeightKg(get('weight'), mapping.weight >= 0 ? headers[mapping.weight] : '')
    if (!weightKg) return { ok: false, line, problem: `weight "${get('weight')}" isn't a number` }
    for (const key of ['product', 'supplier', 'origin', 'destination']) {
      if (!get(key)) return { ok: false, line, problem: `${key} is empty` }
    }

    return {
      ok: true,
      shipment: {
        date,
        product: get('product'),
        supplier: get('supplier'),
        mode,
        weightKg,
        origin: get('origin'),
        destination: get('destination'),
        distanceKm: parseNumber(get('distanceKm')),
        co2eKg: parseNumber(get('co2eKg')),
      },
    }
  })
}
