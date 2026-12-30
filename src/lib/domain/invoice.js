const W = 100;
const M = 6;
const GOLD = [242, 186, 5];
const DARK = [5, 7, 6];
const INK = [31, 41, 55];
const MUTED = [107, 114, 128];

const rp = (n) => `Rp ${Math.round(Number(n) || 0).toLocaleString("id-ID")}`;

export function invoiceAmounts(b) {
  const pending = b.booking_status === "Pending";
  const price = Number(b.estimated_price) || 0;
  const paid = Number(b.paid) || 0;
  const total = pending ? price : Number(b.total) || 0;
  return { pending, price, paid, total, extra: pending ? 0 : Math.max(0, Number(b.extra) || 0), due: Math.max(0, total - paid) };
}

export function drawInvoice(doc, { booking: b, unitName, business, today, logo, qris }) {
  const right = W - M;
  let y = 0;
  const font = (size, color = INK, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };
  const write = (value, x, width, step, options) => {
    const parts = doc.splitTextToSize(String(value || "-"), width);
    doc.text(parts, x, y, options);
    y += parts.length * step;
  };
  const heading = (label) => {
    y += 4;
    font(8, [138, 109, 18], true);
    doc.text(label, M, y);
    y += 5;
  };
  const row = (label, value) => {
    font(9, MUTED);
    const left = doc.splitTextToSize(label, 36);
    doc.text(left, M, y);
    font(9);
    const parts = doc.splitTextToSize(String(value || "-"), 50);
    doc.text(parts, right, y, { align: "right" });
    y += Math.max(left.length, parts.length) * 4 + 1;
    doc.setDrawColor(229, 231, 235);
    doc.line(M, y - 2.5, right, y - 2.5);
    y += 2;
  };

  const x = logo ? M + 30 : M;
  const lineCount = (value, size, bold) => {
    font(size, INK, bold);
    return doc.splitTextToSize(String(value || "-"), right - x).length;
  };
  const header = Math.max(34, 14 + lineCount(business.business_name, 11, true) * 5 + (lineCount(business.address, 8) + lineCount(business.phone, 8)) * 3.6);
  doc.setFillColor(...DARK);
  doc.rect(0, 0, W, header, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, header, W, 1.2, "F");
  if (logo) doc.addImage(logo, "JPEG", M, 4, 26, 26);
  y = 11;
  font(11, GOLD, true);
  write(business.business_name, x, right - x, 5);
  font(8, [255, 255, 255]);
  write(business.address, x, right - x, 3.6);
  write(business.phone, x, right - x, 3.6);

  y = header + 9;
  font(15, INK, true);
  doc.text("INVOICE", M, y);
  font(9, INK, true);
  doc.text(`${b.booking_id}${b.invoice_rev ? ` · Revisi ${b.invoice_rev}` : ""}`, right, y - 2, { align: "right" });
  font(8, MUTED);
  doc.text(today, right, y + 2.5, { align: "right" });
  y += 6;

  heading("DITAGIHKAN KEPADA");
  font(10, INK, true);
  write(b.customer_name, M, W - 2 * M, 4.5);
  font(9);
  write(b.phone_number, M, W - 2 * M, 4);
  if (b.address) write(b.address, M, W - 2 * M, 4);
  if (b.nik) write(`NIK ${b.nik}`, M, W - 2 * M, 4);

  heading("RINCIAN SEWA");
  row("Unit", `${unitName} ${b.plate_number || ""}`.trim());
  if (b.driver_name) row("Sopir", b.driver_name);
  row("Mulai", `${b.start_date} ${b.start_time} WIB`);
  row("Kembali", `${b.end_date} ${b.end_time} WIB`);
  row("Durasi", b.duration_unit === "hour" ? `${b.duration_value} jam` : Number(b.package_hours) === 12 ? "Paket 12 jam" : `${b.duration} hari`);

  const a = invoiceAmounts(b);
  heading("PEMBAYARAN");
  row("Biaya sewa", rp(a.price));
  if (a.extra) row("Denda / tambahan", rp(a.extra));
  row(a.pending ? "Estimasi total" : "Total tagihan", rp(a.total));
  row("Dibayar", rp(a.paid));
  doc.setFillColor(...DARK);
  doc.roundedRect(M, y - 2, W - 2 * M, 16, 2, 2, "F");
  font(8, [255, 255, 255]);
  doc.text("Sisa pembayaran", M + 4, y + 4);
  doc.text(String(b.payment_status || ""), M + 4, y + 9.5);
  font(15, GOLD, true);
  doc.text(rp(a.due), right - 4, y + 8, { align: "right" });
  y += 19;
  font(8, MUTED);
  if (a.pending) write("Booking belum dikonfirmasi. Jumlah di atas masih estimasi.", M, W - 2 * M, 3.6);
  if (Number(b.deposit_fee) > 0) write(`Deposit jaminan ${rp(b.deposit_fee)} (terpisah, dikembalikan).`, M, W - 2 * M, 3.6);

  heading("CARA BAYAR");
  if (business.bank_account) {
    font(9);
    write(`Transfer ${business.bank_name || ""}`, M, W - 2 * M, 5);
    font(16, INK, true);
    write(business.bank_account, M, W - 2 * M, 5);
    font(9);
    write(`a/n ${business.bank_holder || "-"}`, M, W - 2 * M, 4);
    write(`Cantumkan kode ${b.booking_id} pada berita transfer.`, M, W - 2 * M, 4);
  }
  if (business.payment_other || !business.bank_account) {
    y += 1;
    font(9);
    write(business.payment_other || "Hubungi admin untuk cara pembayaran.", M, W - 2 * M, 4);
  }
  if (qris) {
    y += 3;
    doc.addImage(qris, "PNG", W / 2 - 25, y, 50, 50);
    y += 55;
    font(8, MUTED);
    doc.text("Scan QRIS", W / 2, y - 1, { align: "center" });
    y += 3;
  }
  y += 5;
  font(8, MUTED);
  write(`Terima kasih sudah menyewa di ${business.business_name}.`, W / 2, W - 2 * M, 3.6, { align: "center" });
  return y + 3;
}

async function image(url, type) {
  try {
    const res = await fetch(url);
    if (!res.ok || !res.headers.get("content-type")?.startsWith(type)) return null;
    const blob = await res.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(new Uint8Array(reader.result));
      reader.onerror = reject;
      reader.readAsArrayBuffer(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadInvoice(booking, unitName, settings) {
  const [{ jsPDF }, logo, qris] = await Promise.all([
    import("jspdf"),
    image("/images/logo-invoice.jpeg", "image/jpeg"),
    image("/images/qris.png", "image/png"),
  ]);
  const data = {
    booking,
    unitName,
    business: settings,
    today: new Date().toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }),
    logo,
    qris,
  };
  const height = drawInvoice(new jsPDF({ unit: "mm", format: [W, 600] }), data);
  const doc = new jsPDF({ unit: "mm", format: [W, Math.max(height, W + 1)], compress: true });
  drawInvoice(doc, data);
  doc.save(`Invoice-${booking.booking_id}${booking.invoice_rev ? `-rev${booking.invoice_rev}` : ""}.pdf`);
}
