import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function read(path) {
  return readFileSync(path, "utf8");
}

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walk(full));
    } else if (/\.(js|jsx|css)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

test("token warna memakai kuning emas dari logo", () => {
  const css = read("src/app/globals.css");
  const lightStart = css.indexOf('html[data-theme="light"] {');
  const darkBlock = css.slice(0, lightStart);
  const lightBlock = css.slice(lightStart, css.indexOf("@theme inline"));
  assert.match(darkBlock, /--theme-brand:\s*#f2ba05;/i);
  assert.match(darkBlock, /--theme-brand-hover:\s*#ffd13b;/i);
  assert.match(darkBlock, /--theme-brand-dark:\s*#c49200;/i);
  assert.match(darkBlock, /--theme-brand-text:\s*#f7c948;/i);
  assert.match(darkBlock, /--theme-brand-soft:\s*#2a2105;/i);
  assert.match(lightBlock, /--theme-brand:\s*#f2ba05;/i);
  assert.match(lightBlock, /--theme-brand-hover:\s*#d9a400;/i);
  assert.match(lightBlock, /--theme-brand-dark:\s*#b38100;/i);
  assert.match(lightBlock, /--theme-brand-text:\s*#7a5a00;/i);
  assert.match(lightBlock, /--theme-brand-soft:\s*rgba\(242, 186, 5, 0\.16\);/i);
  assert.match(css, /--about-brand-text:\s*#7a5a00;/i);
});

test("tidak ada sisa palet gold lama di kode sumber", () => {
  const oldPatterns = [
    /#d4af37/i,
    /#e6c554/i,
    /#a8862a/i,
    /#e2be4a/i,
    /#b8921f/i,
    /#be9720/i,
    /#8c6d12/i,
    /#86650a/i,
    /#7a5a08/i,
    /212,\s*175,\s*55/,
    /#c6a15b/i,
    /#d8ba7c/i,
    /#b08a45/i,
    /#8e6b32/i,
    /#e3c98f/i,
    /#2a2114/i,
    /#7a5a20/i,
    /#a27d3a/i,
    /198,\s*161,\s*91/,
  ];
  const offenders = [];
  for (const file of walk("src")) {
    const source = read(file);
    for (const pattern of oldPatterns) {
      if (pattern.test(source)) offenders.push(`${file} cocok ${pattern}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test("logo dan nama website memakai identitas baru", () => {
  const constants = read("src/lib/utils/constants.js");
  assert.match(
    constants,
    /export const BRAND_LOGO = "\/images\/logo-arshaka-putra-pratama\.jpeg";/,
  );
  assert.match(
    constants,
    /DEFAULT_PICKUP_LOCATION = "Kantor CV\. ARSHAKA PUTRA PRATAMA FAMILY Tasikmalaya"/,
  );
  assert.equal(existsSync("public/images/logo-arshaka-putra-pratama.jpeg"), true);
  assert.equal(existsSync("public/images/logo-arshakarentcar.jpeg"), false);
  const script = read("scripts/tambah-katalog.mjs");
  assert.equal(script.includes("logo-arshakarentcar.jpeg"), false);
  assert.match(script, /logo-arshaka-putra-pratama\.jpeg/);
  const seed = read("database/seeds/01_data_awal.sql");
  assert.match(seed, /CV\. ARSHAKA PUTRA PRATAMA FAMILY/);
});
