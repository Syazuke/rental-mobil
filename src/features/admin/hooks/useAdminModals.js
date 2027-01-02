import { useState } from "react";

// Buka, tutup, dan simpan modal unit dan testimoni.
export default function useAdminModals({ saveUnit, saveTestimonial }) {
  const [unitModal, setUnitModal] = useState({ open: false, unit: null });
  const [testimonialModal, setTestimonialModal] = useState({ open: false, item: null });
  function openUnitModal(unit = null) {
    setUnitModal({ open: true, unit });
  }

  function closeUnitModal() {
    setUnitModal({ open: false, unit: null });
  }

  async function handleSaveUnit(data, existingId) {
    const result = await saveUnit(data, existingId);
    if (result.ok) closeUnitModal();
  }

  function openTestimonialModal(item = null) {
    setTestimonialModal({ open: true, item });
  }

  function closeTestimonialModal() {
    setTestimonialModal({ open: false, item: null });
  }

  async function handleSaveTestimonial(data, existingId) {
    const result = await saveTestimonial(data, existingId);
    if (result.ok) closeTestimonialModal();
  }

  function handleToggleTestimonialActive(item) {
    return saveTestimonial(
      {
        title: item.title,
        location: item.location,
        handover_date: item.handover_date,
        image_url: item.image_url,
        sort_order: item.sort_order,
        active: !item.active,
      },
      item.testimonial_id,
    );
  }

  return {
    openUnitModal,
    closeUnitModal,
    handleSaveUnit,
    openTestimonialModal,
    closeTestimonialModal,
    handleSaveTestimonial,
    handleToggleTestimonialActive,
    unitModal,
    testimonialModal,
  };
}
