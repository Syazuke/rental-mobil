import { getPublicShellData } from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/jsonLd";
import JsonLd from "@/components/seo/JsonLd";
import KendaraanCatalog from "@/features/kendaraan/KendaraanCatalog";
import { ParallaxScene } from "@/components/shared/Parallax";
import ParallaxDecor from "@/components/shared/ParallaxDecor";

export async function generateMetadata() {
  const { business } = await getPublicShellData();
  return buildPageMetadata({
    title: "Katalog Sewa Mobil & Motor Tasikmalaya",
    description:
      "Pilih mobil, minibus, pickup, dan motor untuk disewa di Tasikmalaya. Lihat kategori, transmisi, kapasitas, dan estimasi tarif harian.",
    path: "/kendaraan",
    siteName: business.business_name || "",
    image: "/images/luxury-mpv.jpg",
    imageAlt: "Armada sewa kendaraan di Tasikmalaya",
    baseUrl: getSiteUrl(),
  });
}

export default async function KendaraanPage({ searchParams }) {
  const { categories, units } = await getPublicShellData();
  const params = await searchParams;
  const initialQuery = typeof params?.q === "string" ? params.q : "";
  const initialCategory =
    typeof params?.kategori === "string" ? params.kategori : "all";
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Kendaraan", path: "/kendaraan" },
    ],
    getSiteUrl(),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumb} />
      <ParallaxScene className="relative isolate overflow-hidden rounded-[32px] mb-8 px-4 py-3">
        <ParallaxDecor />
        <div className="relative z-10 text-center max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-2">
            Pilih kendaraan
          </h1>
          <p className="text-sm text-ink-muted">
            Temukan armada sesuai kategori dan anggaran harian Anda.
          </p>
        </div>
      </ParallaxScene>
      <KendaraanCatalog
        categories={categories}
        units={units}
        initialQuery={initialQuery}
        initialCategory={initialCategory}
      />
    </div>
  );
}
