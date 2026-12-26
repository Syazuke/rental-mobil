import { formatRupiah } from "@/lib/format";

const esc = (v) => String(v || "-").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function printInvoice(b, unitName, businessName) {
  const rows = [
    ["Kode Booking", b.booking_id],
    ["Penyewa", b.customer_name],
    ["NIK", b.nik],
    ["Alamat", b.address],
    ["No. WhatsApp", b.phone_number],
    ["Unit", `${unitName} ${b.plate_number || ""}`],
    ["Sopir", b.driver_name],
    ["Mulai", `${b.start_date} ${b.start_time} WIB`],
    ["Kembali", `${b.end_date} ${b.end_time} WIB`],
    ["Durasi", Number(b.package_hours) === 12 ? "Paket 12 jam" : `${b.duration} hari`],
    ["Status Pembayaran", b.payment_status],
    ["Biaya Sewa", formatRupiah(b.estimated_price)],
    ["Total Tagihan (termasuk denda)", formatRupiah(b.total)],
    ["Dibayar", formatRupiah(b.paid)],
    ["Sisa", formatRupiah(b.due)],
  ];
  const title = `Invoice ${b.booking_id}${b.invoice_rev ? ` - Revisi ${b.invoice_rev}` : ""}`;
  const win = window.open("", "_blank");
  if (!win) return false;
  win.document.write(
    `<title>${esc(title)}</title><style>body{font:14px Arial;margin:40px}table{width:100%;border-collapse:collapse}td{border:1px solid #ccc;padding:8px}</style><h2>${esc(businessName)}</h2><h3>${esc(title)}</h3><table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${esc(v)}</td></tr>`).join("")}</table>`
  );
  win.document.close();
  win.print();
  return true;
}
