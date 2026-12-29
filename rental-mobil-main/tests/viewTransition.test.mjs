import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getInternalTarget, prefersReducedMotion } from "../src/lib/utils/viewTransition.js";

function read(path) {
  return readFileSync(path, "utf8");
}

const location = {
  origin: "https://rental.test",
  pathname: "/kendaraan",
  search: "",
  hash: "",
  href: "https://rental.test/kendaraan",
};

function makeAnchor(attrs = {}) {
  return {
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name);
    },
  };
}

function makeEvent(overrides = {}) {
  return {
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    defaultPrevented: false,
    ...overrides,
  };
}

test("mengembalikan target untuk tautan internal", () => {
  const target = getInternalTarget(
    makeAnchor({ href: "/tentang-kami" }),
    makeEvent(),
    location,
  );
  assert.equal(target, "/tentang-kami");
});

test("mengabaikan tautan eksternal", () => {
  const target = getInternalTarget(
    makeAnchor({ href: "https://wa.me/6281234567890" }),
    makeEvent(),
    location,
  );
  assert.equal(target, null);
});

test("mengabaikan target selain _self dan tautan unduhan", () => {
  assert.equal(
    getInternalTarget(
      makeAnchor({ href: "/kendaraan", target: "_blank" }),
      makeEvent(),
      location,
    ),
    null,
  );
  assert.equal(
    getInternalTarget(
      makeAnchor({ href: "/kendaraan", download: "" }),
      makeEvent(),
      location,
    ),
    null,
  );
});

test("mengabaikan klik dengan tombol modifikasi atau selain tombol kiri", () => {
  const anchor = makeAnchor({ href: "/area" });
  assert.equal(getInternalTarget(anchor, makeEvent({ ctrlKey: true }), location), null);
  assert.equal(getInternalTarget(anchor, makeEvent({ metaKey: true }), location), null);
  assert.equal(getInternalTarget(anchor, makeEvent({ shiftKey: true }), location), null);
  assert.equal(getInternalTarget(anchor, makeEvent({ altKey: true }), location), null);
  assert.equal(getInternalTarget(anchor, makeEvent({ button: 1 }), location), null);
});

test("mengabaikan tautan ke URL yang sama atau hash halaman yang sama", () => {
  assert.equal(
    getInternalTarget(makeAnchor({ href: "/kendaraan" }), makeEvent(), location),
    null,
  );
  assert.equal(
    getInternalTarget(makeAnchor({ href: "#kontak" }), makeEvent(), location),
    null,
  );
  assert.equal(
    getInternalTarget(makeAnchor({ href: "/kendaraan#kontak" }), makeEvent(), location),
    null,
  );
  assert.equal(
    getInternalTarget(
      makeAnchor({ href: "/kendaraan" }),
      makeEvent({ defaultPrevented: true }),
      location,
    ),
    null,
  );
});

test("mengizinkan perubahan query di halaman yang sama", () => {
  assert.equal(
    getInternalTarget(
      makeAnchor({ href: "/kendaraan?kategori=2" }),
      makeEvent(),
      location,
    ),
    "/kendaraan?kategori=2",
  );
});

test("mendeteksi preferensi reduced motion", () => {
  assert.equal(prefersReducedMotion(), false);
  globalThis.window = { matchMedia: () => ({ matches: true }) };
  try {
    assert.equal(prefersReducedMotion(), true);
  } finally {
    delete globalThis.window;
  }
});

test("root layout memasang ViewTransitionProvider", () => {
  const layout = read("src/app/layout.js");
  assert.match(
    layout,
    /import ViewTransitionProvider from "@\/components\/layout\/ViewTransitionProvider"/,
  );
  assert.match(
    layout,
    /<ViewTransitionProvider>[\s\S]*\{children\}[\s\S]*<\/ViewTransitionProvider>/,
  );
});

test("provider mencegat klik tautan internal dengan View Transitions API", () => {
  const provider = read("src/components/layout/ViewTransitionProvider.jsx");
  assert.match(provider, /useRouter/);
  assert.match(provider, /usePathname/);
  assert.match(provider, /getInternalTarget/);
  assert.match(provider, /prefersReducedMotion/);
  assert.match(provider, /addEventListener\("click",\s*\w+,\s*true\)/);
  assert.match(provider, /document\.startViewTransition/);
  assert.match(provider, /router\.push\(/);
  assert.match(provider, /event\.preventDefault\(\)/);
});

test("reduced motion mematikan animasi view transition", () => {
  const css = read("src/app/globals.css");
  assert.match(
    css,
    /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?::view-transition-(?:old|new|group)\([^)]*\)[\s\S]*?animation:\s*none/,
  );
});

test("SharedTransitionLink menghormati reduced motion", () => {
  const link = read("src/components/shared/SharedTransitionLink.jsx");
  assert.match(link, /prefersReducedMotion/);
  assert.match(link, /!prefersReducedMotion\(\)/);
});
