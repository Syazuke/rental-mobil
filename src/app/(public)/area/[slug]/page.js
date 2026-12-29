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
import { buildAreaBookingPrefill, selectAreaUnits } from "@/lib/domain/areaPages";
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
import { SharedTransitionLink } from "@/components/shared/SharedTransitionLink";
import { ParallaxScene } from "@/components/shared/Parallax";
import ParallaxDecor from "@/components/shared/ParallaxDecor";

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
    image: "/images/luxury-mpv.jpg",
    imageAlt: page.title,
    baseUrl: getSiteUrl(),
  });
}

export default async function AreaDetailPage({ params }) {
  const { slug } = await params;
  const page = await getAreaPageBySlug(slug);
  if (!page) notFound();

  const [{ business, categories, units }, publishedAreaPages] =
    await Promise.all([getPublicShellData(), getPublishedAreaPages()]);
  const otherAreaPages = publishedAreaPages.filter(
    (item) => item.slug !== page.slug,
  );
  const siteUrl = getSiteUrl();
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Area Layanan", path: "/area" },
      { name: page.title, path: `/area/${page.slug}` },
    ],
    siteUrl,
  );
  const serviceSchema = buildAreaPageSchema({ page, business, siteUrl });
  const relatedUnits = selectAreaUnits(
    units,
    categories,
    page.unit_group,
    3,
  );
  const bookingPrefill = buildAreaBookingPrefill(page);
  const primaryUnit = relatedUnits[0] || null;
  const waNumber = normalizeWhatsAppNumber(business.wa_number);
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Halo ${business.business_name || "admin"}, saya ingin bertanya tentang layanan ${page.title}.`,
      )}`
    : "";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumb} />
      <JsonLd data={serviceSchema} />
      <nav
        aria-label="Breadcrumb"
        className="text-xs text-ink-muted mb-6 flex flex-wrap items-center gap-1.5"
      >
        <SharedTransitionLink href="/" className="hover:text-brand-text">
          Beranda
        </SharedTransitionLink>
        <span>/</span>
        <SharedTransitionLink href="/area" className="hover:text-brand-text">
          Area Layanan
        </SharedTransitionLink>
        <span>/</span>
        <span className="text-ink font-semibold">{page.title}</span>
      </nav>

      <ParallaxScene className="bg-surface relative isolate overflow-hidden rounded-3xl border border-line p-6 sm:p-8 card-shadow mb-6">
        <ParallaxDecor />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-soft text-brand-text border border-brand/25 text-xs font-semibold">
              <MapPinned className="w-3.5 h-3.5" />
              {page.service_label}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-elevated text-ink-muted border border-line text-xs font-medium">
              <MapPin className="w-3.5 h-3.5" />
              {page.area_name}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-3">
            {page.title}
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-3xl">
            {page.intro}
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mt-6">
            {primaryUnit && (
              <BookingTrigger
                unitId={primaryUnit.unit_id}
                prefill={bookingPrefill}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition cursor-pointer"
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
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-sm transition"
              >
                <MessageCircle className="w-4 h-4" />
                Tanya via WhatsApp
              </a>
            )}
            <SharedTransitionLink
              href="/kendaraan"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-elevated border border-line text-ink font-semibold text-sm hover:border-brand hover:text-brand-text transition"
            >
              Lihat katalog kendaraan
              <ArrowRight className="w-4 h-4" />
            </SharedTransitionLink>
          </div>
        </div>
      </ParallaxScene>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <section className="lg:col-span-2 bg-surface rounded-2xl border border-line p-5 sm:p-6">
          <h2 className="text-lg font-bold text-ink mb-4">
            Informasi khusus area ini
          </h2>
          <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
            {page.unique_info}
          </p>
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-brand-soft border border-brand/25 p-4 text-xs text-ink-secondary leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-brand-text shrink-0 mt-0.5" />
            <span>
              Tarif unit mengikuti data aktif. Tekan Pesan unit ini untuk
              membuka formulir booking dengan unit dan area terpilih.
              Ketersediaan jadwal dan total akhir dikonfirmasi admin melalui
              WhatsApp sebelum pembayaran.
            </span>
          </div>
        </section>

        <section className="bg-surface rounded-2xl border border-line p-5 sm:p-6">
          <h2 className="text-lg font-bold text-ink mb-4">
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
        </section>
      </div>

      {relatedUnits.length > 0 && (
        <section className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <h2 className="text-xl font-bold text-ink">
                Pilih unit dan pesan langsung
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                Harga mengikuti tarif aktif unit. Tekan Pesan unit ini untuk
                mengisi formulir booking dengan unit dan area ini.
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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

      {otherAreaPages.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold text-ink mb-4">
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

      <section className="bg-brand-soft border border-brand/30 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h2 className="font-bold text-ink">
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
    </div>
  );
}
