import { RENTAL_LOCATION } from "@/lib/utils/location";

export default function LocationMap({ className = "", businessName = "" }) {
  return (
    <iframe
      title={
        businessName
          ? `Lokasi ${businessName} di Google Maps`
          : "Lokasi di Google Maps"
      }
      src={RENTAL_LOCATION.embedUrl}
      className={`block border-0 ${className}`}
      loading="lazy"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}
