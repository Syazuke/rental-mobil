import { ArrowRight, MapPin, MapPinned } from "lucide-react";
import {
  getBusiness,
  getPublishedAreaPages,
} from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/jsonLd";
import JsonLd from "@/components/seo/JsonLd";
import { SharedTransitionLink } from "@/components/shared/SharedTransitionLink";
import { ParallaxScene } from "@/components/shared/Parallax";
import ParallaxDecor from "@/components/shared/ParallaxDecor";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const business = await getBusiness();
  return buildPageMetadata({
    title: "Area Layanan Sewa Mobil & Motor Tasikmalaya",
    description:
      "Informasi layanan sewa mobil, motor, dan antar jemput untuk area Tasikmalaya, Ciamis, Garut, dan sekitarnya. Ketersediaan unit dikonfirmasi admin.",
    path: "/area",
    siteName: business.business_name || "",
    image: "/images/luxury-mpv.jpg",
    imageAlt: "Area layanan sewa kendaraan di Tasikmalaya dan sekitarnya",
    baseUrl: getSiteUrl(),
  });
}

export default async function AreaPage() {
  const pages = await getPublishedAreaPages();
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Area Layanan", path: "/area" },
    ],
    getSiteUrl(),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumb} />
      <nav
        aria-label="Breadcrumb"
        className="text-xs text-ink-muted mb-6 flex items-center gap-1.5"
      >
        <SharedTransitionLink href="/" className="hover:text-brand-text">
          Beranda
        </SharedTransitionLink>
        <span>/</span>
        <span className="text-ink font-semibold">Area Layanan</span>
      </nav>

      <ParallaxScene className="relative isolate overflow-hidden rounded-[32px] mb-10 px-4 py-4">
        <ParallaxDecor />
        <header className="relative z-10 text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-soft text-brand-text border border-brand/25 text-xs font-semibold mb-4">
            <MapPinned className="w-4 h-4" />
            Area &amp; layanan
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-3">
            Layanan di area Anda
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Pilih halaman area untuk melihat informasi layanan yang sudah
            dikonfirmasi. Ketersediaan unit dan total biaya selalu dikonfirmasi
            admin sebelum pembayaran.
          </p>
        </header>
      </ParallaxScene>

      {pages.length === 0 ? (
        <div className="bg-surface rounded-3xl border border-line p-8 text-center card-shadow">
          <div className="w-12 h-12 rounded-2xl bg-brand-soft text-brand-text border border-brand/25 flex items-center justify-center mx-auto mb-4">
            <MapPinned className="w-6 h-6" />
          </div>
          <h2 className="font-bold text-lg text-ink mb-2">
            Halaman area sedang disiapkan
          </h2>
          <p className="text-sm text-ink-muted max-w-lg mx-auto leading-relaxed">
            Informasi area akan tampil di sini setelah konten dikonfirmasi
            klien. Sementara itu, Anda dapat melihat katalog kendaraan atau
            menghubungi admin untuk kebutuhan perjalanan.
          </p>
          <SharedTransitionLink
            href="/kendaraan"
            className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition"
          >
            Lihat katalog kendaraan
            <ArrowRight className="w-4 h-4" />
          </SharedTransitionLink>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pages.map((page) => (
            <article
              key={page.area_id}
              className="bg-surface rounded-2xl p-5 border border-line hover:border-brand hover:shadow-lg transition flex flex-col card-shadow"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-brand-text mb-3">
                <MapPinned className="w-4 h-4" />
                {page.service_label}
              </div>
              <h2 className="text-lg font-bold text-ink leading-tight mb-2">
                {page.title}
              </h2>
              <p className="text-xs text-ink-muted inline-flex items-center gap-1 mb-3">
                <MapPin className="w-3.5 h-3.5" />
                {page.area_name}
              </p>
              <p className="text-sm text-ink-muted leading-relaxed mb-5">
                {page.intro}
              </p>
              <SharedTransitionLink
                href={`/area/${page.slug}`}
                className="mt-auto w-full text-center py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition inline-flex items-center justify-center gap-2"
              >
                Lihat informasi area
                <ArrowRight className="w-4 h-4" />
              </SharedTransitionLink>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
