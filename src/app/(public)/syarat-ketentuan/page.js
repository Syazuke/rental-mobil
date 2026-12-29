import {
  CalendarX,
  Clock,
  Fuel,
  IdCard,
  MessageCircle,
  ShieldCheck,
  Wallet,
  Wrench,
} from "lucide-react";
import { getBusiness } from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/jsonLd";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";
import JsonLd from "@/components/seo/JsonLd";
import { SharedTransitionLink } from "@/components/shared/SharedTransitionLink";
import { ParallaxScene } from "@/components/shared/Parallax";
import ParallaxDecor from "@/components/shared/ParallaxDecor";

export async function generateMetadata() {
  const business = await getBusiness();
  return buildPageMetadata({
    title: "Syarat & Ketentuan Sewa Mobil & Motor Tasikmalaya",
    description:
      `Syarat dan ketentuan sewa kendaraan di ${business.business_name || "rental kami"}: dokumen penyewa, deposit, keterlambatan, pembatalan, BBM, dan tanggung jawab kerusakan.`,
    path: "/syarat-ketentuan",
    siteName: business.business_name || "",
    baseUrl: getSiteUrl(),
  });
}

const SECTIONS = [
  {
    id: "dokumen",
    icon: IdCard,
    title: "Dokumen dan identitas penyewa",
    points: [
      "Penyewa wajib menunjukkan KTP asli yang masih berlaku dan sesuai dengan identitas pemesan.",
      "Untuk sewa lepas kunci, penyewa wajib memiliki SIM A aktif untuk mobil atau SIM C aktif untuk motor.",
      "Admin dapat meminta dokumen pendukung seperti kartu keluarga atau identitas lain untuk verifikasi sebelum serah terima.",
      "Sewa dengan supir tetap memerlukan KTP penyewa untuk pencatatan data pemesanan.",
    ],
  },
  {
    id: "deposit",
    icon: Wallet,
    title: "Deposit dan pembayaran",
    points: [
      "Nominal deposit ditentukan admin dan disampaikan melalui WhatsApp sebelum pembayaran.",
      "Deposit dibayarkan sebelum serah terima unit dan dikembalikan setelah unit dikembalikan dalam kondisi baik tanpa kerusakan atau keterlambatan.",
      "Admin dapat memotong deposit untuk biaya kerusakan, kehilangan perlengkapan, denda keterlambatan, atau kekurangan BBM sesuai kesepakatan.",
      "Jangan melakukan pembayaran sebelum admin mengonfirmasi ketersediaan unit dan total biaya final.",
    ],
  },
  {
    id: "keterlambatan",
    icon: Clock,
    title: "Keterlambatan pengembalian",
    points: [
      "Penyewa wajib mengembalikan unit sesuai tanggal, jam, dan lokasi yang disepakati.",
      "Jika akan terlambat, segera hubungi admin melalui WhatsApp sebelum batas waktu pengembalian.",
      "Keterlambatan dapat dikenakan biaya tambahan sesuai tarif yang dikonfirmasi admin.",
      "Unit yang belum dikembalikan melewati batas waktu akan dicatat sebagai keterlambatan dan dapat memengaruhi pengembalian deposit.",
    ],
  },
  {
    id: "pembatalan",
    icon: CalendarX,
    title: "Pembatalan dan perubahan jadwal",
    points: [
      "Semua perubahan jadwal atau pembatalan harus dikonfirmasi melalui WhatsApp admin.",
      "Permintaan booking berstatus Menunggu Konfirmasi belum mengikat sampai admin mengonfirmasi ketersediaan unit dan jadwal.",
      "Perubahan tanggal bergantung pada ketersediaan unit pada tanggal baru dan persetujuan admin.",
      "Kebijakan pengembalian dana pembatalan mengikuti kesepakatan yang disampaikan admin berdasarkan waktu pembatalan dan kondisi pemesanan.",
    ],
  },
  {
    id: "bbm",
    icon: Fuel,
    title: "Bahan bakar (BBM)",
    points: [
      "Unit diserahkan dengan level BBM yang dicatat bersama penyewa saat serah terima.",
      "Penyewa wajib mengembalikan unit dengan level BBM sesuai posisi awal.",
      "Kekurangan BBM saat pengembalian ditanggung penyewa atau diperhitungkan dari deposit sesuai kesepakatan admin.",
    ],
  },
  {
    id: "kerusakan",
    icon: Wrench,
    title: "Kerusakan, kehilangan, dan tanggung jawab",
    points: [
      "Penyewa bertanggung jawab atas unit selama masa sewa, termasuk kelengkapan dan perlengkapannya.",
      "Kerusakan atau kehilangan yang disebabkan kelalaian penyewa menjadi tanggungan penyewa sesuai kesepakatan dengan admin.",
      "Segera laporkan kepada admin jika terjadi kecelakaan, kerusakan, atau kehilangan, dan jangan memperbaiki unit secara sepihak tanpa persetujuan.",
      "Unit tidak boleh dipinjamkan kepada pihak lain, digunakan untuk tindak pidana, atau dibawa keluar dari kesepakatan area layanan tanpa izin admin.",
    ],
  },
  {
    id: "konfirmasi",
    icon: ShieldCheck,
    title: "Ketersediaan unit dan konfirmasi admin",
    points: [
      "Semua unit aktif dapat diajukan untuk tanggal yang Anda pilih, tetapi ketersediaan unit dan jadwal selalu dikonfirmasi admin terlebih dahulu.",
      "Estimasi biaya pada formulir dihitung dari tarif sewa dan layanan tambahan (deposit jaminan, bila ada, terpisah dari total); total final dikonfirmasi admin sebelum pembayaran.",
      "Jika unit yang diminta tidak tersedia, admin dapat menawarkan unit pengganti atau jadwal lain melalui WhatsApp.",
    ],
  },
];

export default async function SyaratKetentuanPage() {
  const business = await getBusiness();
  const siteUrl = getSiteUrl();
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Syarat & Ketentuan", path: "/syarat-ketentuan" },
    ],
    siteUrl,
  );
  const waNumber = normalizeWhatsAppNumber(business.wa_number);
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Halo ${business.business_name}, saya ingin bertanya tentang syarat dan ketentuan sewa kendaraan.`,
      )}`
    : "";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumb} />
      <nav aria-label="Breadcrumb" className="text-xs text-ink-muted mb-6 flex items-center gap-1.5">
        <SharedTransitionLink href="/" className="hover:text-brand-text">
          Beranda
        </SharedTransitionLink>
        <span>/</span>
        <span className="text-ink font-semibold">Syarat &amp; Ketentuan</span>
      </nav>

      <ParallaxScene className="relative isolate overflow-hidden rounded-[32px] mb-8 px-5 py-6 sm:px-7">
        <ParallaxDecor />
        <header className="relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-3">
            Syarat &amp; Ketentuan Sewa
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Ketentuan umum sewa mobil dan motor di {business.business_name || "rental kami"}. Detail nominal seperti tarif layanan tambahan dan deposit disampaikan admin melalui WhatsApp sebelum pembayaran.
          </p>
        </header>
      </ParallaxScene>

      <div className="space-y-4">
        {SECTIONS.map(({ id, icon: Icon, title, points }) => (
          <section
            key={id}
            id={id}
            className="bg-surface rounded-2xl p-5 sm:p-6 border border-line"
          >
            <div className="flex items-start gap-3 mb-3">
              <span className="w-10 h-10 rounded-xl bg-brand-soft text-brand-text border border-brand/25 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold text-ink pt-2">{title}</h2>
            </div>
            <ul className="space-y-2 pl-1">
              {points.map((point) => (
                <li key={point} className="flex gap-2.5 text-sm text-ink-muted leading-relaxed">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-brand-text shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-8 bg-brand-soft border border-brand/30 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h2 className="font-bold text-ink">Masih ada pertanyaan?</h2>
          <p className="text-sm text-ink-muted mt-1">
            Hubungi admin untuk memastikan syarat, tarif, dan ketersediaan unit.
          </p>
        </div>
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-sm transition inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Tanya via WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
