function clean(value) {
  return String(value ?? "").replace(/\r\n/g, "\n").trim();
}

function cleanLine(value) {
  return clean(value).replace(/\s+/g, " ");
}

export const TESTIMONIAL_LIMITS = {
  titleMin: 2,
  titleMax: 120,
  locationMax: 150,
  handoverDateMax: 50,
  sortOrderMax: 100000,
};

export function parseTestimonialAreaId(value) {
  if (value === null || value === undefined || value === "") return null;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function mapTestimonialRow(row) {
  if (!row) return null;
  return {
    testimonial_id: Number(row.testimonial_id) || 0,
    title: cleanLine(row.title),
    location: cleanLine(row.location),
    handover_date: cleanLine(row.handover_date),
    image_url: cleanLine(row.image_url),
    area_id: parseTestimonialAreaId(row.area_id),
    active: Boolean(Number(row.active)),
    sort_order: Number(row.sort_order) || 0,
    created_at: row.created_at || null,
  };
}

export function sortTestimonials(rows = []) {
  return rows
    .map(mapTestimonialRow)
    .filter(Boolean)
    .sort(
      (a, b) =>
        a.sort_order - b.sort_order || a.testimonial_id - b.testimonial_id,
    );
}

export function activeTestimonials(rows = []) {
  return sortTestimonials(rows).filter((item) => item.active);
}

export function testimonialsForArea(rows = [], areaId) {
  const id = parseTestimonialAreaId(areaId);
  if (!id) return [];
  return activeTestimonials(rows).filter((item) => item.area_id === id);
}

export function validateTestimonialInput(input = {}, { areaIds = [] } = {}) {
  const errors = [];
  const title = cleanLine(input.title);
  const location = cleanLine(input.location);
  const handoverDate = cleanLine(input.handover_date);
  const imageUrl = cleanLine(input.image_url);
  const areaId = parseTestimonialAreaId(input.area_id);
  const active = input.active === undefined ? true : Boolean(input.active);
  const sortOrder =
    input.sort_order === undefined || input.sort_order === ""
      ? 0
      : Number(input.sort_order);

  if (
    title.length < TESTIMONIAL_LIMITS.titleMin ||
    title.length > TESTIMONIAL_LIMITS.titleMax
  ) {
    errors.push("Judul dokumentasi harus 2 sampai 120 karakter.");
  }
  if (location.length > TESTIMONIAL_LIMITS.locationMax) {
    errors.push("Lokasi dokumentasi maksimal 150 karakter.");
  }
  if (handoverDate.length > TESTIMONIAL_LIMITS.handoverDateMax) {
    errors.push("Tanggal serah terima maksimal 50 karakter.");
  }
  if (!imageUrl) {
    errors.push("Foto dokumentasi wajib diunggah atau diisi.");
  } else if (
    imageUrl.length > 255 ||
    !/^\/(?!\/)[^\s"'<>]+$/.test(imageUrl)
  ) {
    errors.push("Foto dokumentasi harus berupa file gambar lokal.");
  }
  if (areaId !== null && !areaIds.map(Number).includes(areaId)) {
    errors.push("Area dokumentasi tidak ditemukan.");
  }
  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > TESTIMONIAL_LIMITS.sortOrderMax
  ) {
    errors.push("Urutan dokumentasi harus berupa angka 0 atau lebih.");
  }

  return {
    ok: errors.length === 0,
    errors,
    data: {
      title,
      location,
      handover_date: handoverDate,
      image_url: imageUrl,
      area_id: areaId,
      active,
      sort_order: Number.isInteger(sortOrder) ? sortOrder : 0,
    },
  };
}
