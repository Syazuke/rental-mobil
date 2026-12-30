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

test("peta lokasi memakai embed place resmi Google Maps agar datanya dinamis", () => {
  const data = read("src/lib/data/googleMaps.js");
  for (let i = 1; i <= 9; i++) {
    assert.match(data, new RegExp(`/images/google-maps/foto-${i}\\.jpg`));
    assert.equal(
      existsSync(`public/images/google-maps/foto-${i}.jpg`),
      true,
      `foto-${i}.jpg harus ada`,
    );
  }
  const location = read("src/lib/utils/location.js");
  assert.match(location, /lat:\s*-7\.3442019/);
  assert.match(location, /lng:\s*108\.141928/);
  assert.match(location, /google\.com\/maps\/embed\?pb=/);
  assert.match(location, /0x2e6f55006c281249%3A0x88b44697f4ba6c5d/);
  assert.match(location, /!2sRental%20mobil%20%26%20motor%20Cv\.Arshaka/);
  const map = read("src/components/shared/LocationMap.jsx");
  assert.match(map, /RENTAL_LOCATION\.embedUrl/);
  assert.match(map, /<iframe/);
  assert.match(map, /allowFullScreen/);
  assert.equal(map.includes("GOOGLE_MAPS_PLACE"), false);
  assert.equal(map.includes("Pin Lokasi Presisi"), false);
  assert.equal(map.includes("mapEmbedUrl"), false);
  assert.equal(map.includes("leaflet"), false);
  assert.equal(map.includes("tile.openstreetmap.org"), false);
  assert.equal(map.includes("arcgisonline"), false);
  const home = read("src/app/(public)/page.js");
  assert.match(home, /import LocationMap from "@\/components\/shared\/LocationMap"/);
  assert.match(home, /<LocationMap/);
});
