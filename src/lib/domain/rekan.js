export const PARTNER_CUT = 50000;
export const BORROW = "pinjam";
export const LEND = "pinjamkan";

// Bagian pemilik mobil: (harga per hari - potongan) x hari.
export function partnerShare(daily, days, cut = PARTNER_CUT) {
  return Math.max(0, Number(daily) - Number(cut)) * Math.max(1, Number(days) || 1);
}

export const isDaily = (b) => !b.duration_unit || b.duration_unit === "day";