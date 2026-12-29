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
    if (statSync(full).isDirectory()) {
      files.push(...walk(full));
    } else if (/\.(js|jsx|css)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

test("token warna memakai palet antique gold", () => {
  const css = read("src/app/globals.css");
  const lightStart = css.indexOf('html[data-theme="light"] {');
  const darkBlock = css.slice(0, lightStart);
  const lightBlock = css.slice(lightStart, css.indexOf("@theme inline"));
  assert.match(darkBlock, /--theme-brand:\s*#c6a15b;/i);
  assert.match(darkBlock, /--theme-brand-hover:\s*#d8ba7c;/i);
  assert.match(darkBlock, /--theme-brand-dark:\s*#8e6b32;/i);
  assert.match(darkBlock, /--theme-brand-text:\s*#e3c98f;/i);
  assert.match(darkBlock, /--theme-brand-soft:\s*#2a2114;/i);
  assert.match(lightBlock, /--theme-brand:\s*#c6a15b;/i);
  assert.match(lightBlock, /--theme-brand-hover:\s*#b08a45;/i);
  assert.match(lightBlock, /--theme-brand-dark:\s*#8e6b32;/i);
  assert.match(lightBlock, /--theme-brand-text:\s*#7a5a20;/i);
  assert.match(lightBlock, /--theme-brand-soft:\s*rgba\(198, 161, 91, 0\.16\);/i);
  assert.match(css, /--about-brand-text:\s*#7a5a20;/i);
});

test("tidak ada sisa kuning gold lama di kode sumber", () => {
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
