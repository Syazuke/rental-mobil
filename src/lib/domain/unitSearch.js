// Semua kata yang diketik harus ada di nama unit, urutannya bebas.
export function filterUnits(units, query) {
  const words = String(query || "").toLowerCase().split(/\s+/).filter(Boolean);
  return units.filter((u) => words.every((w) => u.unit_name.toLowerCase().includes(w)));
}
