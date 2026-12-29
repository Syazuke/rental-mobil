import test from "node:test";
import assert from "node:assert/strict";
import { buildAboutContent } from "../src/lib/data/aboutContent.mjs";

const business = {
  business_name: "cv.arshakarentcar",
  phone: "+62 812-3456-7890",
  wa_number: "6281234567890",
  address: "Jl. Siliwangi No. 45, Tasikmalaya, Jawa Barat",
  hours: "Sen–Min: 08.00–22.00 WIB",
  service_area: "Tasikmalaya, Ciamis, Garut, Bandung & Bandara",
};

test("menggabungkan data bisnis dan armada aktif", () => {
  const content = buildAboutContent({
    business,
    units: [{ active: true }, { active: true }, { active: false }],
    categories: [{ category_id: 1 }, { category_id: 2 }],
  });

  assert.equal(content.hero.titleLead, "Mitra perjalanan Anda");
  assert.equal(content.hero.titleAccent, "di Tasikmalaya");
  assert.equal(content.hero.summary.find((i) => i.label === "Armada").value, "2 unit");
  assert.equal(content.hero.summary.find((i) => i.label === "Kategori").value, "2 pilihan");
  assert.match(content.story.intro, /cv\.arshakarentcar/);
  assert.match(content.story.intro, /Tasikmalaya, Ciamis/);
  assert.equal(content.story.badgeValue, "Sen–Min: 08.00–22.00 WIB");
  assert.equal(content.story.location, "Jl. Siliwangi No. 45, Tasikmalaya, Jawa Barat");
  assert.equal(content.cta.whatsappUrl, `https://wa.me/6281234567890?text=${encodeURIComponent("Halo cv.arshakarentcar, saya ingin bertanya tentang sewa mobil.")}`);
  assert.equal(content.cta.phoneUrl, "tel:+6281234567890");
  assert.equal(content.cta.phone, "+62 812-3456-7890");
  assert.deepEqual(content.cta.highlights, ["2 unit armada", "7 pilihan layanan", "Konfirmasi via WhatsApp"]);
});

test("tetap aman saat data bisnis kosong", () => {
  const content = buildAboutContent({
    business: { business_name: "CV Arsha" },
    units: [],
    categories: [],
  });

  assert.equal(content.hero.summary.find((i) => i.label === "Armada").value, "0 unit");
  assert.equal(content.hero.summary.find((i) => i.label === "Kantor pusat").value, "-");
  assert.equal(content.story.location, "-");
  assert.equal(content.cta.whatsappUrl, "#");
  assert.equal(content.cta.phoneUrl, "#");
  assert.ok(!JSON.stringify(content).includes("undefined"));
});
