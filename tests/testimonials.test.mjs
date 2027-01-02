import test from "node:test";
import assert from "node:assert/strict";
import {
  activeTestimonials,
  mapTestimonialRow,
  sortTestimonials,
  validateTestimonialInput,
} from "../src/lib/domain/testimonials.js";

test("memetakan, mengurutkan, dan menyaring dokumentasi aktif", () => {
  const rows = [
    {
      testimonial_id: "2",
      title: "Foto B",
      location: "Area B",
      handover_date: "2 Januari 2026",
      image_url: "/images/testimonials/b.jpg",
      active: 1,
      sort_order: 2,
    },
    {
      testimonial_id: "1",
      title: "Foto A",
      location: "Area A",
      handover_date: "1 Januari 2026",
      image_url: "/images/testimonials/a.jpg",
      active: "1",
      sort_order: 1,
    },
    {
      testimonial_id: "3",
      title: "Foto Nonaktif",
      image_url: "/images/testimonials/c.jpg",
      active: 0,
      sort_order: 0,
    },
  ];
  assert.equal(mapTestimonialRow(rows[0]).testimonial_id, 2);
  assert.equal("area_id" in mapTestimonialRow(rows[0]), false);
  assert.deepEqual(
    sortTestimonials(rows).map((item) => item.testimonial_id),
    [3, 1, 2],
  );
  assert.deepEqual(
    activeTestimonials(rows).map((item) => item.testimonial_id),
    [1, 2],
  );
});

test("memvalidasi input dokumentasi", () => {
  const valid = validateTestimonialInput({
    title: "Serah Terima Avanza",
    location: "Tasikmalaya",
    handover_date: "2 Januari 2026",
    image_url: "/uploads/testimonials/foto.jpg",
    active: true,
    sort_order: 2,
  });
  assert.equal(valid.ok, true);
  assert.equal("area_id" in valid.data, false);

  const missingImage = validateTestimonialInput({ title: "Foto" });
  assert.equal(missingImage.ok, false);
  assert.ok(missingImage.errors.some((item) => /foto/i.test(item)));

  const badImage = validateTestimonialInput({
    title: "Foto",
    image_url: "javascript:alert(1)",
  });
  assert.equal(badImage.ok, false);

  const badSort = validateTestimonialInput({
    title: "Foto",
    image_url: "/images/testimonials/foto.jpg",
    sort_order: -1,
  });
  assert.equal(badSort.ok, false);
  assert.ok(badSort.errors.some((item) => /urutan/i.test(item)));
});
