import Image from "next/image";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { ARTICLES } from "@/lib/data/mockData";
import { getBusiness, getPublicShellData } from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/jsonLd";
import { RENTAL_LOCATION } from "@/lib/utils/location";
import JsonLd from "@/components/seo/JsonLd";
import LocationMap from "@/components/shared/LocationMap";
import ContactBookingForm from "@/features/booking/ContactBookingForm";
import { ParallaxLayer, ParallaxScene } from "@/components/shared/Parallax";
import ParallaxDecor from "@/components/shared/ParallaxDecor";

export async function generateMetadata() {
  const business = await getBusiness();
  return buildPageMetadata({
    title: "Hubungi Kami — Sewa Mobil & Motor Tasikmalaya",
    description:
      `Hubungi ${business.business_name || "tim rental kami"} untuk konsultasi sewa mobil dan motor di ${business.service_area || "Tasikmalaya"}. Cek lokasi, jam operasional, dan kontak WhatsApp.`,
    path: "/hubungi-kami",
    siteName: business.business_name || "",
    image: "/images/mercedes-sedan.jpg",
    imageAlt: "Hubungi layanan sewa kendaraan",
    baseUrl: getSiteUrl(),
  });
}

export default async function HubungiKamiPage() {
  const { business, units } = await getPublicShellData();
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Hubungi Kami", path: "/hubungi-kami" },
    ],
    getSiteUrl(),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumb} />
      <ParallaxScene className="relative isolate overflow-hidden rounded-[32px] mb-8 px-4 py-4">
        <ParallaxDecor />
        <div className="relative z-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-2">
            Hubungi Kami
          </h1>
        </div>
      </ParallaxScene>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <ParallaxScene className="hero-pattern relative isolate overflow-hidden text-white rounded-[28px] p-6 sm:p-8 lg:col-span-5">
          <ParallaxDecor tone="dark" />
          <div className="relative z-10">
            <h2 className="text-xl font-bold text-center mb-5">Pesan mobil</h2>
            <ContactBookingForm units={units} />
          </div>
        </ParallaxScene>

        <div className="lg:col-span-7 rounded-[28px] overflow-hidden relative bg-elevated h-[400px] sm:h-[380px] lg:h-auto lg:min-h-[340px] border border-line">
          <LocationMap businessName={business.business_name} className="absolute inset-0 w-full h-full" />
          <div className="absolute left-4 right-4 bottom-4 sm:right-auto sm:max-w-xs bg-surface/95 rounded-2xl p-4 shadow-lg border border-line">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-text mb-1">
              <MapPin className="w-3.5 h-3.5" /> Area Layanan Utama
            </div>
            <div className="text-sm font-bold text-ink">{business.address}</div>
            <p className="text-xs text-ink-muted mt-0.5 mb-2.5">
              {business.service_area}
            </p>
            <a
              href={RENTAL_LOCATION.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-brand-fg font-semibold text-xs hover:bg-brand-hover transition"
            >
              <Navigation className="w-3.5 h-3.5" /> Buka Google Maps
            </a>
          </div>
        </div>
      </div>

      <div className="cv-defer grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
        {[
          { icon: MapPin, label: "Alamat", value: business.address },
          { icon: Mail, label: "Email", value: business.email },
          { icon: Phone, label: "Telepon / WA", value: business.phone },
          { icon: Clock, label: "Jam Buka", value: business.hours },
        ].map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-surface border border-line card-shadow"
          >
            <div className="w-11 h-11 rounded-full bg-brand text-brand-fg flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <div className="text-ink-muted">{label}</div>
              <div className="font-bold text-ink mt-0.5">{value}</div>
            </div>
          </div>
        ))}
      </div>

      <section className="cv-defer">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-ink text-center mb-8">
          Artikel dan berita terbaru
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ARTICLES.map((article) => (
            <article
              key={article.title}
              className="bg-surface rounded-2xl overflow-hidden border border-line hover:border-brand/50 hover:shadow-md transition"
            >
              <ParallaxScene className="relative aspect-[16/10] w-full overflow-hidden">
                <ParallaxLayer speed={0.7} distance={40} className="absolute -inset-y-6 inset-x-0">
                  <Image
                    src={article.img}
                    alt={article.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </ParallaxLayer>
              </ParallaxScene>
              <div className="p-5">
                <div className="text-xs text-ink-muted mb-1.5">
                  {article.tag} / {article.date}
                </div>
                <h3 className="font-bold text-base text-ink">{article.title}</h3>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
