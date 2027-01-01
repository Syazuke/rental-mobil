import { isPartnerHistory } from "@/lib/domain/partner";
export const nowWib = () => new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);
export const isPartner = (b) => isPartnerHistory(JSON.parse(b.history || "[]"));
// Bentrok dihitung per jam; unit yang belum kembali dianggap masih keluar.
export const paidOf = async (conn, id) => {
  const [[r]] = await conn.execute("SELECT COALESCE(SUM(IF(category LIKE 'Pengembalian%', -CAST(amount AS SIGNED), amount)), 0) AS n FROM finance_transactions WHERE booking_id = ? AND cancel_reason IS NULL AND category IN ('DP','Pelunasan','DP Sebelum Sistem','Pengembalian DP','Pengembalian Lebih Bayar')", [id]);
  return Number(r.n);
};
