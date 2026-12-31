import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, MapPinned, Navigation } from "lucide-react";
import {
  getCategoryNameFromList,
  getPublicShellData,
  getPublishedAreaPages,
} from "@/lib/server/publicData";
import { RENTAL_LOCATION } from "@/lib/utils/location";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildAutoRentalSchema, buildFaqSchema } from "@/lib/seo/jsonLd";
import { FAQS } from "@/lib/data/mockData";
import JsonLd from "@/components/seo/JsonLd";
import VehicleCard from "@/features/kendaraan/VehicleCard";
import LocationMap from "@/components/shared/LocationMap";
import RentalStepsSection from "@/features/landing/RentalStepsSection";
import ServicesSection from "@/features/landing/ServicesSection";
import AreaServiceSection from "@/features/landing/AreaServiceSection";
import HeroBookingForm from "@/features/booking/HeroBookingForm";
import BookingTrigger from "@/components/layout/BookingTrigger";
import DokumentasiPelanggan from "@/features/landing/DokumentasiPelanggan";
import GoogleReviewsSection from "@/features/landing/GoogleReviewsSection";
import FaqSection from "@/features/landing/FaqSection";

const FEATURED_PRIORITY = ["avanza", "brio", "innova", "fortuner", "xpander"];

function featuredRank(unit) {
  const name = String(unit?.unit_name || "").toLowerCase();
  const index = FEATURED_PRIORITY.findIndex((keyword) =>
    name.includes(keyword),
  );
  return index === -1 ? FEATURED_PRIORITY.length : index;
}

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
  const featured = activeUnits
    .map((unit, index) => ({ unit, index }))
    .sort(
      (a, b) =>
        featuredRank(a.unit) - featuredRank(b.unit) || a.index - b.index,
    )
    .slice(0, 6)
    .map(({ unit }) => unit);
  const autoRental = buildAutoRentalSchema({ business, siteUrl });
  const faqSchema = buildFaqSchema(FAQS);

  return (
    <div>
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24">
        <div className="hero-pattern rounded-[32px] p-5 sm:p-8 lg:p-12 text-white overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] mb-4">
                {business.tagline || "Sewa mobil & motor di Tasikmalaya"}
              </h1>
              <p className="text-white/85 text-sm sm:text-base max-w-xl leading-relaxed mb-6">
                {business.subtitle}
              </p>
              <div className="flex flex-wrap gap-3 mb-4">
                <Link
                  href="/kendaraan"
                  className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition shadow-lg"
                >
                  Lihat semua kendaraan
                </Link>
                <BookingTrigger className="px-6 py-3 rounded-xl btn-hero-secondary font-semibold text-sm transition cursor-pointer">
                  Pesan via WhatsApp
                </BookingTrigger>
              </div>
              <p className="text-xs sm:text-sm font-medium text-white/80 leading-relaxed">
                Buka 24 jam · Lepas kunci atau dengan sopir · Bisa diantar
              </p>
              <div className="mt-6 sm:mt-7 overflow-hidden rounded-2xl border border-white/10 bg-black/20 shadow-2xl ring-1 ring-brand/25">
                <div className="relative aspect-video w-full">
                  <Image
                    src="/images/hero-car.jpeg"
                    alt="Armada sewa mobil & motor di Tasikmalaya"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="hero-car-enter object-cover object-center"
                  />
                </div>
              </div>
            </div>

            <HeroBookingForm units={activeUnits} />
          </div>
        </div>
      </section>

      <AreaServiceSection areaPages={areaPages} />

      {areaPages.length > 0 && (
        <section
          id="area-layanan"
          aria-labelledby="area-layanan-heading"
          className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12"
        >
          <div className="mb-8 text-center">
            <h2
              id="area-layanan-heading"
              className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink"
            >
              Sewa mobil &amp; motor di area Anda
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed mt-3">
              Pilih area layanan untuk melihat informasi, unit yang tersedia,
              dan proses pemesanan di kota Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {areaPages.map((page) => (
              <article
                key={page.area_id}
                className="rounded-2xl border border-line bg-surface card-shadow overflow-hidden flex flex-col transition hover:border-brand hover:shadow-lg"
              >
                {page.hero_image ? (
                  <div className="relative h-40 w-full bg-elevated">
                    <Image
                      src={page.hero_image}
                      alt={`Foto area ${page.area_name}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-center"
                    />
                  </div>
                ) : (
                  <div className="h-24 w-full bg-brand-soft border-b border-brand/15 flex items-center justify-center">
                    <MapPinned className="w-8 h-8 text-brand-text" />
                  </div>
                )}
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs font-semibold text-brand-text mb-2">
                    {page.service_label || "Sewa Mobil & Motor"}
                  </p>
                  <h3 className="text-lg font-bold text-ink leading-tight mb-2">
                    {page.title}
                  </h3>
                  <p className="text-xs text-ink-muted inline-flex items-center gap-1 mb-3">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {page.area_name}
                  </p>
                  <p className="text-sm text-ink-muted leading-relaxed mb-5">
                    {page.intro || page.meta_description}
                  </p>
                  <Link
                    href={`/area/${page.slug}`}
                    className="mt-auto inline-flex items-center justify-center gap-1.5 w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition"
                  >
                    Lihat area
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <RentalStepsSection />
      <JsonLd data={autoRental} />
      <ServicesSection business={business} />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Pilih kendaraan yang cocok untuk Anda
          </h2>
          <Link
            href="/kendaraan"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-brand-text transition"
          >
            <span>Lihat semua</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {featured.map((unit) => (
            <VehicleCard
              key={unit.unit_id}
              unit={unit}
              categoryName={getCategoryNameFromList(
                categories,
                unit.category_id,
              )}
            />
          ))}
        </div>
      </section>

      <DokumentasiPelanggan />

      <GoogleReviewsSection />
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-[32px] border border-line bg-surface card-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center">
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
      </section>

      <FaqSection />
      <JsonLd data={faqSchema} />
    </div>
  );
}
