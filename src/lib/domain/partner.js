// Hanya konfirmasi setelah status Pending terakhir yang berlaku.
export function isPartnerHistory(history = []) {
  const current = history.slice(history.findLastIndex((h) => h.status === "Pending") + 1);
  return current.some((h) => h.partner || h.unit_source === "partner");
}
