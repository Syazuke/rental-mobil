import { notFound, permanentRedirect } from "next/navigation";
import {
  ArrowRight,
  CalendarPlus,
  Check,
  DoorOpen,
  Fuel,
  MessageCircle,
  Route,
  Settings2,
  Snowflake,
  Users,
} from "lucide-react";
import {
  getActiveUnits,
  getBusiness,
  getCategories,
  getUnitBySlugOrId,
  getCategoryNameFromList,
} from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildVehicleProductSchema,
} from "@/lib/seo/jsonLd";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";
import { acLabel } from "@/lib/domain/units";
import { priceLabel } from "@/lib/utils/format";
import JsonLd from "@/components/seo/JsonLd";
import VehicleCard from "@/features/kendaraan/VehicleCard";
import UnitGallery from "@/features/kendaraan/UnitGallery";
import BookingTrigger from "@/components/layout/BookingTrigger";
import { SharedTransitionLink } from "@/components/shared/SharedTransitionLink";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const unit = await getUnitBySlugOrId(slug);
  if (!unit) return {};
  const business = await getBusiness();
  const siteUrl = getSiteUrl();
  const description =
    unit.description ||
    `Sewa ${unit.unit_name} di Tasikmalaya. Cek spesifikasi, layanan, dan estimasi harga melalui admin.`;
  return buildPageMetadata({
    title: `Sewa ${unit.unit_name} Tasikmalaya`,
    description: description.slice(0, 300),
    path: `/kendaraan/${unit.slug}`,
    siteName: business.business_name || "",
    image: unit.image_url,
    imageAlt: `Sewa ${unit.unit_name}`,
    baseUrl: siteUrl,
  });
}

export default async function DetailKendaraanPage({ params }) {
  const { slug } = await params;
  const unit = await getUnitBySlugOrId(slug);
  if (!unit) notFound();
  if (slug !== unit.slug) permanentRedirect(`/kendaraan/${unit.slug}`);

  const [business, categories, allUnits] = await Promise.all([
    getBusiness(),
    getCategories(),
    getActiveUnits(),
  ]);
  const siteUrl = getSiteUrl();
  const categoryName = getCategoryNameFromList(categories, unit.category_id);
  const others = allUnits
    .filter((item) => item.unit_id !== unit.unit_id)
    .sort(
      (a, b) =>
        Number(b.category_id === unit.category_id) -
        Number(a.category_id === unit.category_id),
    )
    .slice(0, 3);
  const specs = [
    { icon: Settings2, label: "Transmisi", value: unit.transmission },
    { icon: Fuel, label: "Bahan Bakar", value: unit.fuel },
    {
      icon: DoorOpen,
      label: "Pintu",
      value: unit.doors ? `${unit.doors} Pintu` : "",
    },
    { icon: Snowflake, label: "AC", value: acLabel(unit.ac) },
    {
      icon: Users,
      label: "Kursi",
      value: unit.seats ? `${unit.seats} Penumpang` : "",
    },
    { icon: Route, label: "Jarak Tempuh", value: unit.range_km },
  ].filter((spec) => spec.value);

  const product = buildVehicleProductSchema({
    unit,
    business,
    categoryName,
    siteUrl,
  });
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Kendaraan", path: "/kendaraan" },
      { name: unit.unit_name, path: `/kendaraan/${unit.slug}` },
    ],
    siteUrl,
  );
  const waNumber = normalizeWhatsAppNumber(business.wa_number);
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Halo ${business.business_name}, saya ingin bertanya dan meminta konfirmasi ketersediaan unit ${unit.unit_name} beserta estimasi biaya sewanya.`,
      )}`
    : "";

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={product} />
      <JsonLd data={breadcrumb} />
      <nav
        aria-label="Breadcrumb"
        className="text-xs text-ink-muted mb-6 flex items-center gap-1.5"
      >
        <SharedTransitionLink href="/" className="hover:text-brand-text">
          Beranda
        </SharedTransitionLink>
        <span>/</span>
        <SharedTransitionLink
          href="/kendaraan"
          className="hover:text-brand-text"
        >
          Kendaraan
        </SharedTransitionLink>
        <span>/</span>
        <span className="text-ink font-semibold">{unit.unit_name}</span>
      </nav>

      <div className="mb-6">
        <div className="flex justify-between">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
            {unit.unit_name}
          </h1>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mt-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-brand-text">
              {priceLabel(unit.price)}
            </span>
            {Number(unit.hourly_price) > 0 && (
              <span className="text-sm sm:text-base font-bold text-ink-secondary">
                {priceLabel(unit.hourly_price, "jam")}
              </span>
            )}
            {Number(unit.monthly_price) > 0 && (
              <span className="text-sm sm:text-base font-bold text-ink-secondary">
                {priceLabel(unit.monthly_price, "bulan")}
              </span>
            )}
            {Number(unit.yearly_price) > 0 && (
              <span className="text-sm sm:text-base font-bold text-ink-secondary">
                {priceLabel(unit.yearly_price, "tahun")}
              </span>
            )}
          </div>
        </div>
        <p className="text-xs text-ink-muted mt-2">
          Harga dapat berubah sesuai layanan dan ketersediaan. Ketersediaan unit
          dikonfirmasi admin melalui WhatsApp sebelum pembayaran.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start w-fulls">
        <div className="lg:col-span-6 flex flex-col gap-6">
          <UnitGallery
            unitId={unit.unit_id}
            unitName={unit.unit_name}
            imageUrl={unit.image_url}
            images={unit.images}
          />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6">
          <div>
            <h2 className="text-xl font-bold text-ink mb-4">
              {specs.length ? "Spesifikasi Teknis" : "Pemesanan"}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {specs.map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="bg-surface rounded-2xl p-4 border border-line"
                >
                  <Icon className="w-5 h-5 text-brand-text mb-3" />
                  <div className="text-xs font-bold text-ink">{label}</div>
                  <div className="text-xs text-ink-muted mt-0.5">{value}</div>
                </div>
              ))}
            </div>
          </div>

          {unit.features?.length > 0 && (
            <div className="bg-surface rounded-2xl p-5 border border-line">
              <h2 className="text-lg font-bold text-ink mb-4">
                Fitur Kendaraan
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {unit.features.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2.5 text-sm text-ink-secondary"
                  >
                    <span className="w-5 h-5 rounded-full bg-accent text-accent-fg flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-surface rounded-2xl p-5 border border-line">
            <h2 className="font-bold text-sm text-ink mb-2">
              Deskripsi &amp; Ketentuan Sewa
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed mb-3">
              {unit.description}
            </p>
            <div className="text-xs text-ink-muted space-y-1">
              {unit.service_type && (
                <div>
                  &bull; Jenis Layanan:{" "}
                  <strong className="text-ink-secondary">
                    {unit.service_type}
                  </strong>
                </div>
              )}
              <div>
                &bull; Ketentuan: KTP &amp; SIM sesuai jenis kendaraan untuk
                lepas kunci. BBM kembali sesuai posisi awal.
              </div>
              <div>
                &bull;{" "}
                <SharedTransitionLink
                  href="/syarat-ketentuan"
                  className="font-semibold text-brand-text hover:underline"
                >
                  Lihat syarat &amp; ketentuan lengkap
                </SharedTransitionLink>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <BookingTrigger
              unitId={unit.unit_id}
              className="flex-1 py-3.5 px-6 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Ajukan sewa</span>
            </BookingTrigger>
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 px-6 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-sm transition flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tanya via WA</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {others.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
              Kendaraan lainnya
            </h2>
            <SharedTransitionLink
              href="/kendaraan"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-brand-text"
            >
              <span>Lihat semua</span>
              <ArrowRight className="w-4 h-4" />
            </SharedTransitionLink>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {others.map((item) => (
              <VehicleCard
                key={item.unit_id}
                unit={item}
                categoryName={getCategoryNameFromList(
                  categories,
                  item.category_id,
                )}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
