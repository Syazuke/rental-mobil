import test from "node:test";
import assert from "node:assert/strict";
import {
  activeTestimonials,
  mapTestimonialRow,
  sortTestimonials,
  testimonialsForArea,
  validateTestimonialInput,
} from "../src/lib/domain/testimonials.js";

test("memetakan, mengurutkan, dan menyaring dokumentasi aktif per area", () => {
  const rows = [
    {
      testimonial_id: "2",
      title: "Foto B",
      location: "Area B",
      handover_date: "2 Januari 2026",
      image_url: "/images/testimonials/b.jpg",
      area_id: "4",
      active: 1,
      sort_order: 2,
    },
    {
      testimonial_id: "1",
      title: "Foto A",
      location: "Area A",
      handover_date: "1 Januari 2026",
      image_url: "/images/testimonials/a.jpg",
      area_id: 4,
      active: "1",
      sort_order: 1,
    },
    {
      testimonial_id: "3",
      title: "Foto Nonaktif",
      image_url: "/images/testimonials/c.jpg",
      area_id: 4,
      active: 0,
      sort_order: 0,
    },
    {
      testimonial_id: "4",
      title: "Foto Umum",
      image_url: "/images/testimonials/d.jpg",
      area_id: null,
      active: 1,
      sort_order: 3,
    },
  ];
  assert.equal(mapTestimonialRow(rows[0]).area_id, 4);
  assert.equal(mapTestimonialRow(rows[3]).area_id, null);
  assert.deepEqual(
    sortTestimonials(rows).map((item) => item.testimonial_id),
    [3, 1, 2, 4],
  );
  assert.deepEqual(
    activeTestimonials(rows).map((item) => item.testimonial_id),
    [1, 2, 4],
  );
  assert.deepEqual(
    testimonialsForArea(rows, 4).map((item) => item.title),
    ["Foto A", "Foto B"],
  );
  assert.deepEqual(testimonialsForArea(rows, 99), []);
});

test("memvalidasi input dokumentasi dan area opsional", () => {
  const valid = validateTestimonialInput(
    {
      title: "Serah Terima Avanza",
      location: "Tasikmalaya",
      handover_date: "2 Januari 2026",
      image_url: "/uploads/testimonials/foto.jpg",
      area_id: 5,
      active: true,
      sort_order: 2,
    },
    { areaIds: [1, 5] },
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.data.area_id, 5);

  const withoutArea = validateTestimonialInput(
    {
      title: "Serah Terima Avanza",
      image_url: "/images/testimonials/testimonial1.jpg",
      area_id: "",
    },
    { areaIds: [1, 5] },
  );
  assert.equal(withoutArea.ok, true);
  assert.equal(withoutArea.data.area_id, null);

  const missingImage = validateTestimonialInput({ title: "Foto" });
  assert.equal(missingImage.ok, false);
  assert.ok(missingImage.errors.some((item) => /foto/i.test(item)));

  const badArea = validateTestimonialInput(
    {
      title: "Foto",
      image_url: "/uploads/testimonials/foto.jpg",
      area_id: 99,
    },
    { areaIds: [1, 5] },
  );
  assert.equal(badArea.ok, false);
  assert.ok(badArea.errors.some((item) => /area/i.test(item)));

  const badImage = validateTestimonialInput({
    title: "Foto",
    image_url: "javascript:alert(1)",
  });
  assert.equal(badImage.ok, false);
});
