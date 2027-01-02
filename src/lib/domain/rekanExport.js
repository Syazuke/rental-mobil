import XLSX from "xlsx-js-style";

const border = { style: "thin", color: { rgb: "000000" } };
const BOX = { top: border, bottom: border, left: border, right: border };
const HEAD = { font: { bold: true }, fill: { fgColor: { rgb: "D9E1F2" } }, border: BOX };

export const REKAN_FILES = {
  borrowed: { title: "Mobil rekan yang kita pinjam", file: "Rekanan_Kita_Pinjam", amount: "Bagian Rekan", paid: "Sudah Dibayar" },
  lent: { title: "Mobil kita yang dipinjam rekan", file: "Rekanan_Kita_Pinjamkan", amount: "Bagian Kita", paid: "Sudah Diterima" },
};

export function rekanTable(kind, rows, owner) {
  const info = REKAN_FILES[kind];
  const personal = owner && kind === "borrowed";
  const head = ["Kode", "Rekan", "Mobil", "Plat", ...(kind === "borrowed" ? ["Penyewa"] : []), "Mulai", "Selesai", "Hari", "Harga/Hari", "Potongan", info.amount, info.paid, "Sisa", ...(personal ? ["HP", "NIK", "Alamat"] : [])];
  const body = rows.map((r) => [
    r.booking_id, r.partner_name || "(belum diisi)", r.unit_name || "", r.plate_number || "",
    ...(kind === "borrowed" ? [r.customer_name] : []),
    r.start, r.end, r.days, r.daily, r.cut, r.amount, r.paid, Math.max(0, r.amount - r.paid),
    ...(personal ? [r.phone_number || "", r.nik || "", r.address || ""] : []),
  ]);
  return { head, body };
}

export function downloadRekan(kind, rows, month, owner) {
  const { head, body } = rekanTable(kind, rows, owner);
  const total = head.map((label, i) => {
    if (i === 0) return "TOTAL";
    return [REKAN_FILES[kind].amount, REKAN_FILES[kind].paid, "Sisa"].includes(label) ? body.reduce((n, row) => n + row[i], 0) : "";
  });
  const ws = XLSX.utils.aoa_to_sheet([head, ...body, total]);
  ws["!cols"] = head.map((label) => ({ wch: ["Rekan", "Penyewa", "Alamat"].includes(label) ? 24 : 16 }));
  for (let r = 0; r <= body.length + 1; r++) {
    head.forEach((_, c) => {
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      if (!cell) return;
      cell.s = r === 0 ? HEAD : { border: BOX };
      if (cell.t === "n") cell.z = "#,##0";
    });
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, kind === "borrowed" ? "Kita Pinjam" : "Kita Pinjamkan");
  XLSX.writeFile(wb, `${REKAN_FILES[kind].file}_${month}.xlsx`);
}