import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, ExternalLink, MapPin, MapPinned, Navigation } from "lucide-react";
import {
  getCategoryNameFromList,
  getPublicShellData,
  getPublishedAreaPages,
} from "@/lib/server/publicData";
import { RENTAL_LOCATION } from "@/lib/utils/location";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildAutoRentalSchema } from "@/lib/seo/jsonLd";
import JsonLd from "@/components/seo/JsonLd";
import VehicleCard from "@/features/kendaraan/VehicleCard";
import LocationMap from "@/components/shared/LocationMap";
import RentalStepsSection from "@/features/landing/RentalStepsSection";
import ServicesSection from "@/features/landing/ServicesSection";
import HeroBookingForm from "@/features/booking/HeroBookingForm";
import BookingTrigger from "@/components/layout/BookingTrigger";
import GoogleReviewsSection from "@/features/landing/GoogleReviewsSection";
import GoogleMapsPhotos from "@/features/landing/GoogleMapsPhotos";
import { GOOGLE_MAPS_PLACE } from "@/lib/data/googleMaps";

export async function generateMetadata() {
  const { business } = await getPublicShellData();
  const siteName = business.business_name || "";
  const title = "Sewa Mobil & Motor Tasikmalaya";
  const description =
    business.description ||
    business.subtitle ||
    `Sewa mobil dan motor untuk perjalanan pribadi, keluarga, dan usaha di ${business.service_area || "Tasikmalaya"}.`;
  return buildPageMetadata({
    title,
    description,
    path: "/",
    siteName,
    image: "/images/hero-car.jpeg",
    imageAlt: business.tagline || title,
    baseUrl: getSiteUrl(),
  });
}

export default async function HomePage() {
  const [{ business, categories, units }, areaPages] = await Promise.all([
    getPublicShellData(),
    getPublishedAreaPages(),
  ]);
  const siteUrl = getSiteUrl();
  const activeUnits = units.filter((unit) => unit.active !== false);
  const featured = activeUnits.slice(0, 6);
  const autoRental = buildAutoRentalSchema({ business, siteUrl });

  return (
    <div>
      <JsonLd data={autoRental} />
      <ServicesSection business={business} />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24">
        <div className="hero-pattern rounded-[32px] p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center text-white overflow-hidden">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] mb-4">
                {business.tagline || "Sewa mobil & motor di Tasikmalaya"}
              </h1>
              <p className="text-white/85 text-sm sm:text-base max-w-xl leading-relaxed mb-7">
                {business.subtitle}
              </p>
              <div className="flex flex-wrap gap-3 mb-6">
                <Link
                  href="/kendaraan"
                  className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition shadow-lg"
                >
                  Lihat semua mobil
                </Link>
                <BookingTrigger className="px-6 py-3 rounded-xl btn-hero-secondary font-semibold text-sm transition cursor-pointer">
                  Pesan via WhatsApp
                </BookingTrigger>
              </div>
            </div>
            <div className="hidden sm:block mt-2">
              <Image
                src="/images/hero-car.jpeg"
                alt="Armada sewa mobil di Tasikmalaya"
                width={1200}
                height={675}
                sizes="(max-width: 1024px) 100vw, 512px"
                className="w-full max-w-lg h-auto rounded-2xl object-cover shadow-2xl ring-1 ring-brand/30"
              />
            </div>
          </div>

          <HeroBookingForm units={activeUnits} />
        </div>
      </section>

      <RentalStepsSection />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Pilih mobil yang cocok untuk Anda
          </h2>
          <Link
            href="/kendaraan"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-brand-text transition"
          >
            <span>Lihat semua</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((unit) => (
            <VehicleCard
              key={unit.unit_id}
              unit={unit}
              categoryName={getCategoryNameFromList(categories, unit.category_id)}
            />
          ))}
        </div>
      </section>

      <GoogleReviewsSection />

      {areaPages.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="rounded-[32px] border border-line bg-surface card-shadow p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-text mb-2">
                  <MapPinned className="w-4 h-4" /> Area layanan
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                  Lihat layanan di area Anda
                </h2>
                <p className="text-sm text-ink-muted mt-2">
                  Pilih area untuk melihat unit, tarif aktif, dan informasi
                  layanan.
                </p>
              </div>
              <Link
                href="/area"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-brand-text transition shrink-0"
              >
                <span>Semua area</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {areaPages.map((page) => (
                <Link
                  key={page.area_id}
                  href={`/area/${page.slug}`}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-elevated px-4 py-4 hover:border-brand hover:bg-brand-soft transition"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-brand-soft text-brand-text border border-brand/25 flex items-center justify-center shrink-0 group-hover:bg-brand group-hover:text-brand-fg transition">
                      <MapPinned className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold text-ink text-sm truncate">
                        {page.title}
                      </span>
                      <span className="block text-xs text-ink-muted mt-0.5 truncate">
                        {page.service_label} &bull; {page.area_name}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text shrink-0">
                    Lihat area
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-[32px] border border-line bg-surface card-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-text mb-3">
              <MapPin className="w-4 h-4" /> Lokasi Rental
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink mb-3">
              Kunjungi lokasi kami
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed mb-5">
              {business.address}
            </p>
            <div className="space-y-2.5 text-sm text-ink-muted mb-6">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-brand-text mt-0.5 shrink-0" />
                <span>{business.hours}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-text mt-0.5 shrink-0" />
                <span>{business.service_area}</span>
              </div>
            </div>
            <a
              href={RENTAL_LOCATION.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition"
            >
              <Navigation className="w-4 h-4" /> Buka di Google Maps
            </a>
          </div>
          <div className="relative lg:col-span-7 h-[320px] sm:h-[380px] lg:h-auto lg:min-h-[380px] bg-elevated">
            <LocationMap
              businessName={business.business_name}
              className="absolute inset-0 w-full h-full"
            />
          </div>
        </div>

        <div className="mt-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink">
                Foto {GOOGLE_MAPS_PLACE.name}
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted mt-1.5">
                Armada dan suasana lokasi kami yang diunggah di Google Maps.
              </p>
            </div>
            <a
              href={GOOGLE_MAPS_PLACE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-brand-text hover:text-ink transition shrink-0"
            >
              Lihat semua {GOOGLE_MAPS_PLACE.totalPhotos} foto di Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <GoogleMapsPhotos />
        </div>
      </section>
    </div>
  );
}
