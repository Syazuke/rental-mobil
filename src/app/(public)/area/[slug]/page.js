import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarPlus,
  Check,
  MapPin,
  MapPinned,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import {
  getAreaPageBySlug,
  getBusiness,
  getCategoryNameFromList,
  getPublicShellData,
  getPublishedAreaPages,
} from "@/lib/server/publicData";
import { buildAreaBookingPrefill, selectAreaShowcaseUnits } from "@/lib/domain/areaPages";
import { testimonialsForArea } from "@/lib/domain/testimonials";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildAreaPageSchema,
  buildBreadcrumbSchema,
} from "@/lib/seo/jsonLd";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";
import JsonLd from "@/components/seo/JsonLd";
import VehicleCard from "@/features/kendaraan/VehicleCard";
import BookingTrigger from "@/components/layout/BookingTrigger";
import AreaDocumentation from "@/features/area/AreaDocumentation";
import { SharedTransitionLink } from "@/components/shared/SharedTransitionLink";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await getAreaPageBySlug(slug);
  if (!page) return {};
  const business = await getBusiness();
  return buildPageMetadata({
    title: page.meta_title || page.title,
    description: page.meta_description || page.intro,
    path: `/area/${page.slug}`,
    siteName: business.business_name || "",
    image: page.hero_image || "/images/luxury-mpv.jpg",
    imageAlt: page.title,
    baseUrl: getSiteUrl(),
  });
}

export default async function AreaDetailPage({ params }) {
  const { slug } = await params;
  const page = await getAreaPageBySlug(slug);
  if (!page) notFound();

  const [{ business, categories, units, testimonials }, publishedAreaPages] =
    await Promise.all([getPublicShellData(), getPublishedAreaPages()]);
  const otherAreaPages = publishedAreaPages.filter(
    (item) => item.slug !== page.slug,
  );
  const siteUrl = getSiteUrl();
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Area Layanan", path: "/#area-layanan" },
      { name: page.title, path: `/area/${page.slug}` },
    ],
    siteUrl,
  );
  const serviceSchema = buildAreaPageSchema({ page, business, siteUrl });
  const relatedUnits = selectAreaShowcaseUnits(units, categories, 6);
  const areaTestimonials = testimonialsForArea(testimonials || [], page.area_id);
  const bookingPrefill = buildAreaBookingPrefill(page);
  const primaryUnit = relatedUnits[0] || null;
  const waNumber = normalizeWhatsAppNumber(business.wa_number);
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Halo ${business.business_name || "admin"}, saya ingin bertanya tentang layanan ${page.title}.`,
      )}`
    : "";
  const attractions = page.attractions || [];
  const unitHeading = "Pilih mobil & motor untuk perjalanan Anda";

  return (
    <div>
      <JsonLd data={breadcrumb} />
      <JsonLd data={serviceSchema} />

      <nav
        aria-label="Breadcrumb"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-5 text-xs text-ink-muted flex flex-wrap items-center gap-1.5"
      >
        <SharedTransitionLink href="/" className="hover:text-brand-text">
          Beranda
        </SharedTransitionLink>
        <span>/</span>
        <SharedTransitionLink href="/#area-layanan" className="hover:text-brand-text">
          Area Layanan
        </SharedTransitionLink>
        <span>/</span>
        <span className="text-ink font-semibold">{page.title}</span>
      </nav>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <header
          className="relative isolate overflow-hidden rounded-[32px] border"
          style={{
            backgroundColor: "var(--theme-hero-bg)",
            borderColor: "var(--theme-hero-border)",
          }}
        >
          {page.hero_image && (
            <>
              <Image
                src={page.hero_image}
                alt={`Foto area ${page.area_name}`}
                fill
                priority
                sizes="100vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-black/65"
              />
            </>
          )}
          <div className="relative px-5 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white/90 mb-4 backdrop-blur-sm">
            <MapPinned className="w-3.5 h-3.5" />
            {page.service_label} · {page.area_name}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] mb-4 max-w-3xl">
            {page.title}
          </h1>
          <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl mb-6">
            {page.intro}
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#pilih-mobil"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition"
            >
              Pilih kendaraan
            </a>
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-white/90 text-[#0b0b0d] font-semibold text-sm transition"
              >
                <MessageCircle className="w-4 h-4" />
                Tanya via WhatsApp
              </a>
            )}
          </div>
          </div>
        </header>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-16 sm:pb-24 space-y-12 sm:space-y-14">
        <section
          id="informasi-area"
          aria-label="Informasi area"
          className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6"
        >
          <div className="lg:col-span-2 bg-surface rounded-2xl border border-line p-5 sm:p-7 card-shadow">
            <h2 className="text-lg sm:text-xl font-extrabold text-ink mb-4">
              Informasi khusus area ini
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
              {page.unique_info}
            </p>
            <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-brand-soft border border-brand/25 p-4 text-xs sm:text-sm text-ink-secondary leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-brand-text shrink-0 mt-0.5" />
              <span>
                Titik jemput, rute, ketersediaan unit, dan total biaya
                dikonfirmasi admin lewat WhatsApp sebelum pembayaran. Tarif unit
                mengikuti data aktif.
              </span>
            </div>
          </div>

          <div className="bg-surface rounded-2xl border border-line p-5 sm:p-6 card-shadow">
            <h2 className="text-lg sm:text-xl font-extrabold text-ink mb-4">
              Poin layanan
            </h2>
            <ul className="space-y-3">
              {page.highlights.map((item) => (
                <li
                  key={item}
                  className="flex gap-2.5 text-sm text-ink-muted leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-brand-soft text-brand-text border border-brand/25 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {attractions.length > 0 && (
          <section aria-labelledby="wisata-populer">
            <h2
              id="wisata-populer"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink mb-4 sm:mb-5"
            >
              Wisata populer di {page.area_name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {attractions.map((item, index) => (
                <article
                  key={`${item.nama}-${index}`}
                  className="bg-surface rounded-2xl border border-line overflow-hidden card-shadow"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-elevated">
                    {item.gambar ? (
                      <Image
                        src={item.gambar}
                        alt={`${item.nama} di ${page.area_name}`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center text-ink-subtle"
                      >
                        <MapPin className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="font-bold text-base sm:text-lg text-ink">
                      {item.nama}
                    </h3>
                    <p className="text-sm text-ink-muted mt-1 leading-relaxed whitespace-pre-line">
                      {item.deskripsi}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {relatedUnits.length > 0 && (
          <section id="pilih-mobil" aria-labelledby="pilih-mobil-heading" className="scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
              <div>
                <h2
                  id="pilih-mobil-heading"
                  className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink"
                >
                  {unitHeading}
                </h2>
                <p className="text-sm text-ink-muted mt-1">
                  Harga mengikuti tarif aktif unit. Pilih unit untuk membuka
                  formulir booking dengan area ini.
                </p>
              </div>
              <SharedTransitionLink
                href="/kendaraan"
                className="text-sm font-semibold text-brand-text hover:underline inline-flex items-center gap-1"
              >
                Semua kendaraan
                <ArrowRight className="w-4 h-4" />
              </SharedTransitionLink>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {relatedUnits.map((unit) => (
                <VehicleCard
                  key={unit.unit_id}
                  unit={unit}
                  categoryName={getCategoryNameFromList(categories, unit.category_id)}
                  bookingPrefill={bookingPrefill}
                  showHourly
                />
              ))}
            </div>
          </section>
        )}

        {areaTestimonials.length > 0 && (
          <AreaDocumentation
            areaName={page.area_name}
            testimonials={areaTestimonials}
          />
        )}

        <section className="bg-brand-soft border border-brand/30 rounded-2xl p-5 sm:p-7 flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-ink">
              Pesan langsung dari area ini
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              Pilih unit, isi tanggal, dan kirim permintaan booking. Admin
              mengonfirmasi ketersediaan serta total biaya melalui WhatsApp.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            {primaryUnit && (
              <BookingTrigger
                unitId={primaryUnit.unit_id}
                prefill={bookingPrefill}
                className="px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4" />
                Pesan unit
              </BookingTrigger>
            )}
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-sm transition inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Hubungi admin
              </a>
            )}
          </div>
        </section>

        {otherAreaPages.length > 0 && (
          <section aria-labelledby="area-lainnya">
            <h2
              id="area-lainnya"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink mb-4"
            >
              Area layanan lainnya
            </h2>
            <div className="flex flex-wrap gap-3">
              {otherAreaPages.map((item) => (
                <SharedTransitionLink
                  key={item.area_id}
                  href={`/area/${item.slug}`}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-surface border border-line text-sm font-semibold text-ink hover:border-brand hover:text-brand-text transition"
                >
                  <MapPinned className="w-4 h-4 text-brand-text" />
                  {item.title}
                  <ArrowRight className="w-4 h-4" />
                </SharedTransitionLink>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
