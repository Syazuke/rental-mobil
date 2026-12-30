import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

function read(path) {
  return readFileSync(path, "utf8");
}

test("lokasi maps memakai tempat rental dan menampilkan foto", () => {
  const location = read("src/lib/utils/location.js");
  assert.match(location, /maps\.app\.goo\.gl\/jpct9vPJ3N3a8B6w7/);
  assert.match(location, /google\.com\/maps\/embed\?pb=/);
  assert.match(location, /0x2e6f55006c281249%3A0x88b44697f4ba6c5d/);
  assert.match(location, /-7\.3442019/);
  assert.match(location, /108\.141928/);
});

test("ulasan Google Maps tampil di beranda dengan data lengkap", () => {
  const data = read("src/lib/data/googleMaps.js");
  assert.match(data, /totalReviews:\s*3/);
  assert.match(data, /rating:\s*5/);
  for (const text of [
    "Mobil nyaman selalu bersih pelayanan memuaskan",
    "Mobilnya terawat dan bersih",
    "Nyaman buat keluarga.",
    "Pelayanan juga ramah",
  ]) {
    assert.equal(data.includes(text), true, `ulasan ${text} harus ada`);
  }
  const section = read("src/features/landing/GoogleReviewsSection.jsx");
  assert.match(section, /GOOGLE_MAPS_PLACE/);
  assert.match(section, /GOOGLE_MAPS_REVIEWS/);
  const home = read("src/app/(public)/page.js");
  assert.match(
    home,
    /import GoogleReviewsSection from "@\/features\/landing\/GoogleReviewsSection"/,
  );
  assert.match(home, /<GoogleReviewsSection \/>/);
});

test("galeri foto Google Maps tampil di section lokasi", () => {
  const data = read("src/lib/data/googleMaps.js");
  for (let i = 1; i <= 9; i++) {
    assert.match(data, new RegExp(`/images/google-maps/foto-${i}\\.jpg`));
    assert.equal(
      existsSync(`public/images/google-maps/foto-${i}.jpg`),
      true,
      `foto-${i}.jpg harus ada`,
    );
  }
  const photos = read("src/features/landing/GoogleMapsPhotos.jsx");
  assert.match(photos, /GOOGLE_MAPS_PHOTOS/);
  const home = read("src/app/(public)/page.js");
  assert.match(
    home,
    /import GoogleMapsPhotos from "@\/features\/landing\/GoogleMapsPhotos"/,
  );
  assert.match(home, /<GoogleMapsPhotos \/>/);
});
