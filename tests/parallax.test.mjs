import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function read(path) {
  return readFileSync(path, "utf8");
}

test("komponen paralaks punya tiga kecepatan dan menghormati reduced motion", () => {
  const parallax = read("src/components/shared/Parallax.jsx");
  const decor = read("src/components/shared/ParallaxDecor.jsx");
  assert.match(parallax, /export function ParallaxScene/);
  assert.match(parallax, /export function ParallaxLayer/);
  assert.match(parallax, /export function ParallaxBackdrop/);
  assert.match(parallax, /prefers-reduced-motion: reduce/);
  assert.match(parallax, /requestAnimationFrame/);
  assert.match(parallax, /"--parallax-speed": 0\.15/);
  assert.match(parallax, /"--parallax-speed": 0\.4/);
  assert.match(parallax, /"--parallax-speed": 0\.7/);
  assert.match(decor, /speed=\{0\.15\}/);
  assert.match(decor, /speed=\{0\.4\}/);
  assert.match(decor, /speed=\{0\.7\}/);
});

test("latar paralaks global terpasang di seluruh halaman publik", () => {
  const shell = read("src/components/layout/PublicShell.jsx");
  assert.match(shell, /import \{ ParallaxBackdrop \} from "@\/components\/shared\/Parallax"/);
  assert.match(shell, /<ParallaxBackdrop \/>/);
  const css = read("src/app/globals.css");
  assert.match(css, /\.parallax-layer\s*\{/);
  assert.match(css, /\.parallax-backdrop-layer\s*\{/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test("setiap halaman publik memakai scene paralaks", () => {
  const pages = [
    ["src/app/(public)/page.js", ["ParallaxScene", "ParallaxLayer", "ParallaxDecor"]],
    ["src/app/(public)/kendaraan/page.js", ["ParallaxScene", "ParallaxDecor"]],
    ["src/app/(public)/kendaraan/[slug]/page.js", ["ParallaxScene", "ParallaxLayer", "ParallaxDecor"]],
    ["src/app/(public)/area/page.js", ["ParallaxScene", "ParallaxDecor"]],
    ["src/app/(public)/area/[slug]/page.js", ["ParallaxScene", "ParallaxDecor"]],
    ["src/app/(public)/tentang-kami/page.js", ["ParallaxScene", "ParallaxLayer", "ParallaxDecor"]],
    ["src/app/(public)/hubungi-kami/page.js", ["ParallaxScene", "ParallaxLayer", "ParallaxDecor"]],
    ["src/app/(public)/syarat-ketentuan/page.js", ["ParallaxScene", "ParallaxDecor"]],
  ];
  for (const [path, markers] of pages) {
    const source = read(path);
    for (const marker of markers) {
      assert.ok(
        source.includes(marker),
        `${path} harus memakai ${marker}`,
      );
    }
    assert.match(source, /<ParallaxScene/);
  }
});
