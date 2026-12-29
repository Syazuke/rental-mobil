"use client";

import { useRental } from "@/context/RentalContext";

export default function BookingTrigger({
  unitId = null,
  prefill = {},
  className = "",
  children,
  ...props
}) {
  const { openBookingModal } = useRental();
  return (
    <button
      type="button"
      onClick={() => openBookingModal(unitId, prefill)}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
}
