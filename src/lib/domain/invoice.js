import { formatRupiah } from "@/lib/utils/format";

const esc = (v) => String(v || "-").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const STYLE = `@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;padding:36px 42px;font:13px/1.5 Arial,sans-serif;color:#1f2937}
header{display:flex;justify-content:space-between;gap:24px;background:#111;color:#fff;padding:22px 24px;border-bottom:5px solid #d4af37}
header h1{margin:0;font-size:20px;color:#d4af37}header h2{margin:0;font-size:24px;letter-spacing:3px}
.right{text-align:right}.cols{display:flex;gap:24px;margin:22px 0}.cols>div{flex:1}
h3{margin:0 0 6px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#8a6d12}
table{width:100%;border-collapse:collapse}td{padding:8px 10px;border-bottom:1px solid #e5e7eb}td+td{text-align:right}
tr.due td{background:#111;color:#d4af37;font-size:17px;font-weight:bold}
.status{display:inline-block;margin-top:8px;padding:3px 12px;border-radius:99px;background:#d4af37;color:#111;font-weight:bold}
.pay{display:flex;gap:24px;margin-top:22px;padding:18px;border:1px solid #d4af37;border-radius:10px;break-inside:avoid}
.pay>div{flex:1}.number{font-size:22px;font-weight:bold;letter-spacing:1px}
.qris{text-align:center;max-width:210px}.qris img{width:180px}
footer{display:flex;justify-content:space-between;margin-top:36px;color:#6b7280;break-inside:avoid}`;

const lines = (rows) => `<table>${rows.map(([k, v, cls]) => `<tr class="${cls || ""}"><td>${k}</td><td>${esc(v)}</td></tr>`).join("")}</table>`;

const SAMPLE = {
  bank_name: "Bank Contoh",
  bank_account: "0000-0000-0000",
  bank_holder: "CONTOH (bukan rekening asli)",
  payment_other: "Tunai di kantor, atau e-wallet 08xx-xxxx-xxxx (contoh)",
};

export function printInvoice(b, unitName, settings) {
  const demo = window.location.hostname === "localhost" && !settings.bank_account;
  const business = demo ? { ...settings, ...SAMPLE } : settings;
  const title = `Invoice ${b.booking_id}${b.invoice_rev ? ` - Revisi ${b.invoice_rev}` : ""}`;
  const today = new Date().toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" });
  const rental = [
    ["Unit", `${unitName} ${b.plate_number || ""}`],
    b.driver_name && ["Sopir", b.driver_name],
    ["Mulai", `${b.start_date} ${b.start_time} WIB`],
    ["Kembali", `${b.end_date} ${b.end_time} WIB`],
    ["Durasi", b.duration_unit === "hour" ? `${b.duration_value} jam` : Number(b.package_hours) === 12 ? "Paket 12 jam" : `${b.duration} hari`],
  ].filter(Boolean);
  const money = [
    ["Biaya Sewa", formatRupiah(b.estimated_price)],
    b.total > b.estimated_price && ["Denda / Tambahan", formatRupiah(b.total - b.estimated_price)],
    ["Total Tagihan", formatRupiah(b.total)],
    ["Dibayar", formatRupiah(b.paid)],
    ["Sisa Pembayaran", formatRupiah(b.due), "due"],
    Number(b.deposit_fee) > 0 && ["Deposit jaminan (terpisah, dikembalikan)", formatRupiah(b.deposit_fee)],
  ].filter(Boolean);
  const bank = business.bank_account
    ? `<h3>Transfer ${esc(business.bank_name)}</h3><div class="number">${esc(business.bank_account)}</div><div>a/n ${esc(business.bank_holder)}</div><p>Cantumkan kode ${esc(b.booking_id)} pada berita transfer.</p>`
    : "";
  const other = business.payment_other ? `<h3>Pembayaran Lain</h3><div>${esc(business.payment_other)}</div>` : "";

  const win = window.open("", "_blank");
  if (!win) return false;
  win.onload = () => win.print();
  win.document.write(`<!doctype html><title>${esc(title)}</title><style>${STYLE}</style>
<header><div><h1>${esc(business.business_name)}</h1><div>${esc(business.address)}</div><div>${esc(business.phone)}</div></div>
<div class="right"><h2>INVOICE</h2><div>${esc(b.booking_id)}${b.invoice_rev ? ` &middot; Revisi ${b.invoice_rev}` : ""}</div><div>${today}</div></div></header>
<div class="cols"><div><h3>Ditagihkan kepada</h3><b>${esc(b.customer_name)}</b><div>${esc(b.phone_number)}</div>
${b.address ? `<div>${esc(b.address)}</div>` : ""}${b.nik ? `<div>NIK ${esc(b.nik)}</div>` : ""}<span class="status">${esc(b.payment_status)}</span></div>
<div><h3>Rincian Sewa</h3>${lines(rental)}</div></div>
${lines(money)}
<div class="pay"><div>${bank}${other || (bank ? "" : "Hubungi admin untuk cara pembayaran.")}</div>
<div class="qris"><h3>Scan QRIS</h3><img src="${window.location.origin}/images/${demo ? "qris-contoh" : "qris"}.png" alt="QRIS" onerror="this.parentNode.remove()"></div></div>
<footer><div>Terima kasih sudah menyewa di ${esc(business.business_name)}.</div><div class="right">Hormat kami,<br><br><br>( Admin )</div></footer>`);
  win.document.close();
  return true;
}
