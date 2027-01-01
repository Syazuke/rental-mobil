import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

function read(path) {
  return readFileSync(path, "utf8");
}

test("maskNik hanya memperlihatkan 4 digit terakhir", async () => {
  const { maskNik } = await import("../src/lib/domain/privacy.js");
  assert.equal(maskNik("3278012345678901"), "••••••••••••8901");
  assert.equal(maskNik("3278 0123 4567 8901"), "••••••••••••8901");
  assert.equal(maskNik("••••••••••••8901"), "••••••••••••8901");
  assert.equal(maskNik("1234"), "••••••••••••1234");
  assert.equal(maskNik(""), "");
  assert.equal(maskNik(null), "");
  assert.equal(maskNik("tidak ada angka"), "");
  assert.equal(maskNik("3278012345678901").includes("3278"), false);
});

test("status memakai satu sumber aturan warna", async () => {
  const {
    getStatusTone,
    getStatusBadgeClass,
    getStatusLabel,
    getRepairTone,
  } = await import("../src/lib/domain/status.js");

  for (const status of ["Pending", "Confirmed", "booked", "picked_up", "unpaid"]) {
    assert.equal(getStatusTone(status), "neutral", status);
  }
  for (const status of ["Completed", "returned", "paid", "active", "available"]) {
    assert.equal(getStatusTone(status), "success", status);
  }
  assert.equal(getStatusTone("Completed", { paymentStatus: "Lunas" }), "success");
  assert.equal(getStatusTone("Completed", { paymentStatus: "Belum Bayar" }), "danger");
  assert.equal(getStatusTone("Completed", { paymentStatus: "DP" }), "danger");
  assert.equal(getStatusTone("Completed", { unpaid: true }), "danger");
  for (const status of ["overdue", "Belum Dikembalikan", "maintenance"]) {
    assert.equal(getStatusTone(status), "danger", status);
  }
  for (const status of ["Rejected", "Cancelled", "inactive"]) {
    assert.equal(getStatusTone(status), "muted", status);
  }
  assert.equal(getStatusTone("status-tak-dikenal"), "neutral");
  assert.equal(getRepairTone(true), "success");
  assert.equal(getRepairTone(false), "danger");

  assert.equal(getStatusLabel("Pending"), "Menunggu Konfirmasi");
  assert.equal(getStatusLabel("Completed"), "Dikembalikan");
  assert.equal(getStatusLabel("overdue"), "Belum Dikembalikan");

  assert.match(getStatusBadgeClass("Pending"), /text-ink/);
  assert.match(getStatusBadgeClass("Pending"), /border-line/);
  assert.match(getStatusBadgeClass("Completed"), /text-success-text/);
  assert.match(getStatusBadgeClass("overdue"), /text-danger-text/);
  assert.match(getStatusBadgeClass("Cancelled"), /text-ink-muted/);
});

test("StatusBadge memakai aturan warna bersama dan menerima status pembayaran", () => {
  const badge = read("src/components/ui/StatusBadge.jsx");
  assert.match(badge, /from "@\/lib\/domain\/status"/);
  assert.match(badge, /getStatusBadgeClass/);
  assert.match(badge, /paymentStatus/);
  assert.equal(/const GOLD|const TEAL|const RED|const NEUTRAL/.test(badge), false);
});

test("komponen NamaNik menampilkan nama dan NIK tersamar atau nomor HP", () => {
  assert.equal(existsSync("src/features/admin/components/NamaNik.jsx"), true);
  const component = read("src/features/admin/components/NamaNik.jsx");
  assert.match(component, /maskNik/);
  assert.match(component, /text-sm/);
  assert.match(component, /text-xs/);
  assert.match(component, /·/);
  assert.match(component, /phone/);
  assert.match(component, /NIK/);
});

test("daftar booking dari server hanya mengirim NIK tersamar", () => {
  const route = read("src/app/api/data/route.js");
  assert.match(route, /import \{ maskNik \} from "@\/lib\/domain\/privacy"/);
  assert.match(route, /nik_masked:\s*maskNik\(nik\)/);
  assert.match(route, /map\(\(\{ id, created_at, nik, address, address_ktp, \.\.\.b \}\)/);
  assert.equal(/\bnik:\s/.test(route), false);
});

test("token warna sukses tersedia di tema terang dan gelap", () => {
  const css = read("src/app/globals.css");
  for (const token of [
    "--theme-success-text",
    "--theme-success-soft",
    "--theme-success-border",
    "--theme-success-strong",
  ]) {
    assert.equal(css.split(`${token}:`).length - 1 >= 2, true, `${token} harus ada di dua tema`);
  }
  for (const token of [
    "--color-success-text",
    "--color-success-soft",
    "--color-success-border",
    "--color-success-strong",
  ]) {
    assert.match(css, new RegExp(`${token}:\\s*var\\(--theme-`));
  }
});

test("panduan komponen berisi contoh untuk Orang 1 dan Orang 2", () => {
  const path = "src/features/admin/components/PANDUAN_KOMPONEN.md";
  assert.equal(existsSync(path), true);
  const guide = read(path);
  assert.match(guide, /Orang 1/);
  assert.match(guide, /Orang 2/);
  assert.match(guide, /NamaNik/);
  assert.match(guide, /StatusBadge/);
  assert.match(guide, /paymentStatus/);
  assert.match(guide, /maskNik/);
  assert.match(guide, /nik_masked/);
});
