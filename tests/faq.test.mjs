import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function read(path) {
  return readFileSync(path, "utf8");
}

test("FAQ tampil di beranda tepat di bawah peta lokasi", () => {
  const home = read("src/app/(public)/page.js");
  const mapIndex = home.indexOf("<LocationMap");
  const faqIndex = home.indexOf("<FaqSection");
  assert.notEqual(mapIndex, -1, "beranda harus menampilkan LocationMap");
  assert.notEqual(faqIndex, -1, "beranda harus menampilkan FaqSection");
  assert.equal(faqIndex > mapIndex, true, "FAQ harus berada setelah peta lokasi");
  assert.match(home, /import FaqSection from "@\/features\/landing\/FaqSection"/);
  assert.match(home, /buildFaqSchema/);
  assert.match(home, /<JsonLd data=\{faqSchema\} \/>/);

  const faq = read("src/features/landing/FaqSection.jsx");
  assert.match(faq, /import \{ FAQS \} from "@\/lib\/data\/mockData"/);
  assert.match(faq, /<details/);
  assert.match(faq, /<summary/);
  assert.match(faq, /FAQS/);
  assert.match(faq, /faqs\.map/);
  assert.match(faq, /open=\{index === 0\}/);
  assert.match(faq, /aria-labelledby="faq-heading"/);

  const data = read("src/lib/data/mockData.js");
  assert.match(data, /export const FAQS = \[/);
});
