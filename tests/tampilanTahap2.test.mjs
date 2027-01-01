import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function read(path) {
  return readFileSync(path, "utf8");
}

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (/\.(js|jsx)$/.test(entry)) files.push(full);
  }
  return files;
}

const FORBIDDEN = [
  "BookingDetailModal.jsx",
  "WalkInForm.jsx",
  "RentalPanel.jsx",
  "PaymentBox.jsx",
  "UnitCheck.jsx",
  "Corrections.jsx",
  "BookingForm.jsx",
  "HeroBookingForm.jsx",
];

test("NamaNik dipakai di daftar booking, transaksi, tagihan, dan peringatan telat", () => {
  for (const file of [
    "src/features/admin/bookings/BookingsTab.jsx",
    "src/features/admin/finance/FinanceTab.jsx",
    "src/features/admin/finance/FinanceExtras.jsx",
    "src/features/admin/finance/BookReport.jsx",
    "src/features/admin/components/OverdueAlert.jsx",
    "src/features/admin/overview/OverviewTab.jsx",
  ]) {
    const source = read(file);
    assert.match(source, /NamaNik/, `${file} memakai NamaNik`);
    assert.match(source, /nik_masked/, `${file} memakai NIK tersamar`);
    assert.match(source, /phone_number/, `${file} memakai nomor HP`);
  }
});

test("kode booking tetap tampil dan bisa dicari", () => {
  const bookings = read("src/features/admin/bookings/BookingsTab.jsx");
  assert.match(bookings, /\[b\.booking_id, b\.customer_name, b\.phone_number/);
  assert.match(bookings, /\{b\.booking_id\}/);

  const overdue = read("src/features/admin/components/OverdueAlert.jsx");
  assert.match(overdue, /kode \$\{b\.booking_id\}/);
  assert.match(overdue, /Kode: \$\{b\.booking_id\}/);

  const finance = read("src/features/admin/finance/FinanceTab.jsx");
  assert.match(finance, /r\.booking_id/);
  assert.match(finance, /b\.booking_id/);

  const ui = read("src/features/admin/components/ui.jsx");
  assert.match(ui, /cellText/);

  const exportFiles = [
    "src/lib/domain/financeExport.js",
    "src/lib/domain/invoice.js",
  ];
  for (const file of exportFiles) {
    assert.match(read(file), /booking_id/, `${file} tetap memuat kode booking`);
  }
});

test("tidak ada teks di bawah 12px pada tampilan yang boleh diubah", () => {
  const files = [
    ...walk("src/features/admin"),
    "src/app/admin/login/page.js",
    "src/components/ui/ToastContainer.jsx",
    "src/components/ui/StatusBadge.jsx",
    "src/components/layout/Navbar.jsx",
    "src/features/kendaraan/VehicleCard.jsx",
    "src/features/landing/GoogleReviewsSection.jsx",
    "src/features/landing/Testimonial.jsx",
    "src/app/(public)/tentang-kami/page.js",
    "src/app/(public)/hubungi-kami/page.js",
  ];
  const offenders = [];
  for (const file of files) {
    if (FORBIDDEN.some((name) => file.endsWith(name))) continue;
    const source = read(file);
    if (/text-\[(?:[0-9]|1[01])px\]/.test(source)) offenders.push(file);
  }
  assert.deepEqual(offenders, []);
});

test("label sidebar minimal 12px", () => {
  const source = read("src/features/admin/sidebarLayout.js");
  assert.match(source, /"--admin-sidebar-label": `\$\{lerp\(12, 14\)\}px`/);
  assert.match(source, /"--admin-sidebar-group-label": `\$\{lerp\(12, 13\)\}px`/);
});

test("tombol dan isi utama memakai minimal 14px", () => {
  const checks = [
    ["src/features/admin/bookings/BookingsTab.jsx", /text-sm/],
    ["src/features/admin/components/OverdueAlert.jsx", /text-sm/],
    ["src/features/admin/units/UnitsTab.jsx", /text-sm/],
    ["src/features/kendaraan/VehicleCard.jsx", /text-sm/],
    ["src/features/admin/finance/FinanceCharts.jsx", /text-sm/],
  ];
  for (const [file, pattern] of checks) {
    assert.match(read(file), pattern, file);
  }
});
