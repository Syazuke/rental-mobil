const MASK_LENGTH = 12;

// Hanya 4 digit terakhir NIK yang boleh terlihat. Aman dipanggil ulang
// pada nilai yang sudah tersamar.
export function maskNik(nik) {
  const digits = String(nik ?? "").replace(/\D/g, "");
  if (!digits) return "";
  const visible = digits.slice(-4);
  return `${"•".repeat(MASK_LENGTH)}${visible}`;
}
