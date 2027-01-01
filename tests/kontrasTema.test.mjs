import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function read(path) {
  return readFileSync(path, "utf8");
}

function parseHex(value) {
  const m = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
}

function parseColor(value) {
  const hex = parseHex(value);
  if (hex) return hex;
  const m = /^rgba?\(([^)]+)\)$/i.exec(value.trim());
  if (!m) return null;
  const parts = m[1].split(",").map((p) => Number(p.trim()));
  return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
}

function composite(fg, bg) {
  return {
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  };
}

function luminance(c) {
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
}

function ratio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function readCss() {
  return read("src/app/globals.css");
}

function themeTokens(css) {
  const lightStart = css.indexOf('html[data-theme="light"] {');
  const themeEnd = css.indexOf("@theme inline");
  assert.ok(lightStart > 0 && themeEnd > lightStart, "blok tema terang dan @theme inline ada");
  const darkBlock = css.slice(0, lightStart);
  const lightBlock = css.slice(lightStart, themeEnd);
  const extract = (block) => {
    const tokens = {};
    const re = /--theme-([a-z0-9-]+):\s*([^;]+);/gi;
    let m;
    while ((m = re.exec(block))) tokens[m[1]] = m[2].trim();
    return tokens;
  };
  return { dark: extract(darkBlock), light: extract(lightBlock) };
}

const bg = (c) => composite(c, { r: 0, g: 0, b: 0, a: 1 });

test("semua teks tema mencapai kontras minimal 4,5:1 di terang dan gelap", () => {
  const css = readCss();
  const themes = themeTokens(css);
  const solidBgs = ["canvas", "surface", "elevated"];
  const textTokens = [
    "ink",
    "ink-secondary",
    "ink-muted",
    "ink-subtle",
    "brand-text",
    "accent-text",
    "danger-text",
    "success-text",
    "info-text",
  ];
  for (const [name, tokens] of Object.entries(themes)) {
    for (const token of textTokens) {
      const fg = parseColor(tokens[token]);
      assert.ok(fg, `${name}: token --theme-${token} ada`);
      for (const bgToken of solidBgs) {
        const bgColor = parseColor(tokens[bgToken]);
        assert.ok(bgColor, `${name}: token --theme-${bgToken} ada`);
        const r = ratio(fg, bgColor);
        assert.ok(r >= 4.5, `${name}: ${token} di atas ${bgToken} kontras ${r.toFixed(2)}`);
      }
    }
    for (const pair of [
      ["brand-text", "brand-soft"],
      ["accent-text", "accent-soft"],
      ["danger-text", "danger-soft"],
      ["success-text", "success-soft"],
      ["info-text", "info-soft"],
    ]) {
      const fg = parseColor(tokens[pair[0]]);
      const soft = parseColor(tokens[pair[1]]);
      assert.ok(fg && soft, `${name}: ${pair[0]} dan ${pair[1]} ada`);
      const surface = parseColor(tokens.surface);
      const backdrop = composite(soft, surface);
      const r = ratio(fg, backdrop);
      assert.ok(r >= 4.5, `${name}: ${pair[0]} di atas ${pair[1]} kontras ${r.toFixed(2)}`);
    }
    for (const pair of [
      ["brand-fg", "brand"],
      ["accent-fg", "accent"],
    ]) {
      const fg = parseColor(tokens[pair[0]]);
      const back = parseColor(tokens[pair[1]]);
      const r = ratio(fg, back);
      assert.ok(r >= 4.5, `${name}: ${pair[0]} di atas ${pair[1]} kontras ${r.toFixed(2)}`);
    }
    const dangerSolid = parseColor(tokens["danger-solid"]);
    const dangerHover = parseColor(tokens["danger-solid-hover"]);
    assert.ok(dangerSolid && dangerHover, `${name}: token tombol merah solid ada`);
    const white = { r: 255, g: 255, b: 255, a: 1 };
    assert.ok(ratio(white, dangerSolid) >= 4.5, `${name}: teks putih di atas danger-solid`);
    assert.ok(ratio(white, dangerHover) >= 4.5, `${name}: teks putih di atas danger-solid-hover`);
    const infoSolid = parseColor(tokens["info-solid"]);
    assert.ok(infoSolid, `${name}: token info-solid ada`);
    assert.ok(ratio(white, infoSolid) >= 4.5, `${name}: teks putih di atas info-solid`);
  }
});

test("token warna tema dipetakan ke utilitas Tailwind", () => {
  const css = readCss();
  for (const mapping of [
    "--color-info-text: var(--theme-info-text);",
    "--color-info-soft: var(--theme-info-soft);",
    "--color-info-border: var(--theme-info-border);",
    "--color-info-solid: var(--theme-info-solid);",
    "--color-danger-solid: var(--theme-danger-solid);",
    "--color-danger-solid-hover: var(--theme-danger-solid-hover);",
    "--color-success-solid: var(--theme-success-solid);",
  ]) {
    assert.ok(css.includes(mapping), `pemetaan ${mapping}`);
  }
  assert.match(css, /--theme-chart-revenue:/);
  assert.match(css, /--theme-chart-expense:/);
});

test("warna lama di .admin-shell di-override terbatas", () => {
  const css = readCss();
  const blockStart = css.indexOf(".admin-shell {");
  const overrides = css.slice(css.indexOf("/* Override terbatas"), css.indexOf("@media (max-width: 1023px)"));
  assert.ok(blockStart > 0);
  for (const selector of [
    ".admin-shell .text-sky-400",
    ".admin-shell .bg-sky-600",
    ".admin-shell .text-red-400",
    ".admin-shell .bg-red-500\\/10",
    ".admin-shell .bg-red-500\\/30",
    ".admin-shell .bg-red-600",
    ".admin-shell .text-green-700",
  ]) {
    assert.ok(overrides.includes(selector), `override ${selector}`);
  }
});

test("tampilan yang boleh diubah tidak memakai warna hard-coded lagi", () => {
  const cleanFiles = [
    "src/features/admin/bookings/BookingsTab.jsx",
    "src/features/admin/components/OverdueAlert.jsx",
    "src/features/admin/bookings/ArmadaBoard.jsx",
    "src/features/admin/overview/FinanceSummary.jsx",
    "src/features/admin/finance/FinanceCharts.jsx",
    "src/features/admin/finance/EvaluationTab.jsx",
    "src/features/admin/adminConfig.js",
    "src/features/admin/testimonials/TestimonialFormModal.jsx",
    "src/components/ui/ToastContainer.jsx",
    "src/lib/domain/rental.js",
  ];
  const palette = /\b(?:text|bg|border|fill|stroke)-(?:sky|emerald|green|red|yellow|orange|violet|amber|rose|pink)-\d{3}\b/;
  const hex = /#[0-9a-fA-F]{3,8}\b/;
  const offenders = [];
  for (const file of cleanFiles) {
    const source = read(file);
    if (palette.test(source)) offenders.push(`${file}: kelas palet hard-coded`);
    if (hex.test(source)) offenders.push(`${file}: hex hard-coded`);
  }
  assert.deepEqual(offenders, []);
});

test("kode booking dan pendapatan memakai teks emas yang terbaca di terang", () => {
  const bookings = read("src/features/admin/bookings/BookingsTab.jsx");
  assert.doesNotMatch(bookings, /text-brand(?!-)/);
  assert.match(bookings, /text-brand-text/);
  assert.match(bookings, /text-info-text/);
  const evaluation = read("src/features/admin/finance/EvaluationTab.jsx");
  assert.doesNotMatch(evaluation, /text-brand(?!-)/);
  assert.match(evaluation, /text-brand-text/);
});

test("nilai awal ukuran sidebar minimal 12px", () => {
  const css = readCss();
  assert.match(css, /@property --admin-sidebar-label\s*\{[^}]*initial-value:\s*12px;/s);
  assert.match(css, /@property --admin-sidebar-group-label\s*\{[^}]*initial-value:\s*12px;/s);
});
