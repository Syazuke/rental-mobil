import test from "node:test";
import assert from "node:assert/strict";
import { matchesImageType } from "../src/lib/domain/images.js";

const bytes = (s) => Buffer.from(s, "latin1");

test("isi file harus cocok dengan tipe foto", () => {
  assert.ok(matchesImageType(bytes("\xFF\xD8\xFF\xE0"), "image/jpeg"));
  assert.ok(matchesImageType(bytes("\x89PNG\r\n\x1A\n"), "image/png"));
  assert.ok(matchesImageType(bytes("GIF89a"), "image/gif"));
  assert.ok(matchesImageType(bytes("RIFF0000WEBPVP8 "), "image/webp"));
  assert.ok(matchesImageType(bytes("\0\0\0\x1cftypavif"), "image/avif"));
  assert.equal(matchesImageType(bytes("<html>bukan gambar</html>"), "image/png"), false);
});
