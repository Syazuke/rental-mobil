# View Transitions untuk Perpindahan Halaman Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Semua navigasi tautan internal di aplikasi memakai View Transitions API untuk animasi perpindahan halaman.

**Architecture:** Provider client global di root layout mencegat klik tautan internal pada fase capture dan membungkus `router.push` dengan `document.startViewTransition`. Util murni menguji kelayakan tautan dan preferensi reduced motion. Gaya animasi root tetap memakai CSS yang sudah ada.

**Tech Stack:** Next.js 15 App Router, React 19, View Transitions API, Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-29-view-transitions-pages-design.md`

## Global Constraints

- Jangan menulis komentar di dalam kode (termasuk JSX, CSS, dan SQL).
- Jangan menimpa perubahan lokal pengguna yang belum di-commit pada `src/app/(public)/page.js`.
- Hormati `prefers-reduced-motion: reduce`.
- Tidak menambah dependency baru.

## Review Focus

- Klik dengan Ctrl/Cmd/Shift/Alt atau tombol selain kiri tidak boleh dicegat.
- Tautan eksternal, `target="_blank"`, dan unduhan tidak boleh dicegat.
- Tautan ke URL yang sama atau hash halaman yang sama tidak boleh memicu transisi.
- Navigasi tetap berjalan saat reduced motion aktif atau browser tidak mendukung API.
- Klik pada tautan dengan `onClick` React (misalnya menutup menu mobile) tetap menjalankan handler React.

---

### Task 1: Util kelayakan tautan dan reduced motion

**Files:**
- Create: `src/lib/utils/viewTransition.js`
- Test: `tests/viewTransition.test.mjs`

**Interfaces:**
- Produces: `getInternalTarget(anchor, event, location) -> string | null`, `prefersReducedMotion() -> boolean`

- [ ] **Step 1: Tulis tes yang gagal** untuk `getInternalTarget` dan `prefersReducedMotion`.
- [ ] **Step 2: Jalankan tes** `node --test tests/viewTransition.test.mjs`, pastikan gagal karena modul belum ada.
- [ ] **Step 3: Implementasikan util** sesuai kontrak di atas.
- [ ] **Step 4: Jalankan tes** dan pastikan lulus.
- [ ] **Step 5: Commit** util dan tesnya.

### Task 2: Provider global dan pemasangan di root layout

**Files:**
- Create: `src/components/layout/ViewTransitionProvider.jsx`
- Modify: `src/app/layout.js`
- Test: `tests/viewTransition.test.mjs`

**Interfaces:**
- Consumes: `getInternalTarget`, `prefersReducedMotion` dari Task 1.
- Produces: komponen default `ViewTransitionProvider` yang menerima `children`.

- [ ] **Step 1: Tambah tes statis yang gagal** bahwa root layout memuat dan membungkus `children` dengan provider, serta provider memakai listener click capture, `document.startViewTransition`, `router.push`, `event.preventDefault`, dan `prefersReducedMotion`.
- [ ] **Step 2: Jalankan tes** dan pastikan gagal.
- [ ] **Step 3: Implementasikan provider** dan pasang di root layout.
- [ ] **Step 4: Jalankan tes** dan pastikan lulus.
- [ ] **Step 5: Commit** provider, root layout, dan tes.

### Task 3: Reduced motion untuk CSS dan SharedTransitionLink

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/components/shared/SharedTransitionLink.jsx`
- Test: `tests/viewTransition.test.mjs`

- [ ] **Step 1: Tambah tes yang gagal** bahwa CSS punya aturan `@media (prefers-reduced-motion: reduce)` yang mematikan animasi `::view-transition-*`, dan `SharedTransitionLink` memakai `prefersReducedMotion`.
- [ ] **Step 2: Jalankan tes** dan pastikan gagal.
- [ ] **Step 3: Implementasikan** aturan CSS dan guard reduced motion di `SharedTransitionLink`.
- [ ] **Step 4: Jalankan tes** dan pastikan lulus.
- [ ] **Step 5: Commit** perubahan CSS dan tautan transisi.

### Task 4: Verifikasi menyeluruh

- [ ] **Step 1:** Jalankan `node --test tests/*.test.mjs`. Tes fitur baru lulus; catat kegagalan `servicesSection.test.mjs` yang sudah ada sebelumnya akibat perubahan lokal `page.js`.
- [ ] **Step 2:** Jalankan `npm run build` dan pastikan sukses.
- [ ] **Step 3:** Smoke test server produksi di halaman utama dan navigasi antar halaman; pastikan status 200 dan klik tautan tetap berpindah halaman.
- [ ] **Step 4:** Pastikan `git status` hanya memuat perubahan fitur dan file `src/app/(public)/page.js` pengguna tetap utuh.
