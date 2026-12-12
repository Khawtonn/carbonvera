// (Claude Code, agentic) Compare suppliers for the same product (FP1 stretch goal 2).
// Pure function, no React, so it can be tested on its own.

function productKey(name) {
  return String(name).trim().toLowerCase().replace(/\s+/g, ' ')
}

// Returns one entry per product that has 2+ suppliers, biggest possible saving first:
// {
//   product: "Ceramic mugs",
//   suppliers: [{ name, count, weightKg, co2eKg, perKg, modes: ["Ground"] }, ...]  (lowest perKg first),
//   best: <the supplier with the lowest CO2e per kg shipped>,
//   currentKg: total CO2e of this product now,
//   ifBestKg: total CO2e if every kg had the best supplier's CO2e per kg,
//   savingKg, savingPercent
// }
export function compareSuppliersByProduct(shipments) {
  const products = {}
  for (const s of shipments) {
    if (s.co2eKg == null || !s.weightKg || !s.product || !s.supplier) continue
    const key = productKey(s.product)
    if (!products[key]) products[key] = { product: s.product.trim(), bySupplier: {} }
    const group = products[key].bySupplier
    const supplier = s.supplier.trim()
    if (!group[supplier]) group[supplier] = { name: supplier, count: 0, weightKg: 0, co2eKg: 0, modes: [] }
    group[supplier].count += 1
    group[supplier].weightKg += s.weightKg
    group[supplier].co2eKg += s.co2eKg
    if (!group[supplier].modes.includes(s.mode)) group[supplier].modes.push(s.mode)
  }

  const results = []
  for (const { product, bySupplier } of Object.values(products)) {
    const suppliers = Object.values(bySupplier)
      .map((x) => ({ ...x, perKg: x.co2eKg / x.weightKg }))
      .sort((a, b) => a.perKg - b.perKg)
    if (suppliers.length < 2) continue

    const best = suppliers[0]
    let currentKg = 0
    let totalWeight = 0
    for (const x of suppliers) {
      currentKg += x.co2eKg
      totalWeight += x.weightKg
    }
    const ifBestKg = totalWeight * best.perKg
    const savingKg = currentKg - ifBestKg
    results.push({
      product,
      suppliers,
      best,
      currentKg,
      ifBestKg,
      savingKg,
      savingPercent: currentKg > 0 ? Math.round((savingKg / currentKg) * 100) : 0,
    })
  }
  return results.sort((a, b) => b.savingKg - a.savingKg)
}
