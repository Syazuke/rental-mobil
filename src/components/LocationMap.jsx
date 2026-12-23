import { RENTAL_LOCATION } from "@/lib/location";

export default function LocationMap({ className = "" }) {
  return (
    <iframe
      title="Lokasi Rental Sewa Mobil di Google Maps"
      src={RENTAL_LOCATION.embedUrl}
      className={`block border-0 ${className}`}
      loading="lazy"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}
