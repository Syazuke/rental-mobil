import {
  ArrowRight,
  Compass,
  Heart,
  KeyRound,
  Landmark,
  MessageCircle,
  Plane,
  UserCheck,
  Users,
} from "lucide-react";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";
import {
  FLEXIBLE_RENTAL_TERMS,
  SERVICE_GROUPS,
} from "@/lib/data/serviceCatalog";
import { ParallaxScene } from "@/components/shared/Parallax";
import ParallaxDecor from "@/components/shared/ParallaxDecor";

export { FLEXIBLE_RENTAL_TERMS, SERVICE_GROUPS };

export const SERVICE_ICONS = {
  sopir: UserCheck,
  "paket-tour": Compass,
  "acara-keluarga": Users,
  ziarah: Landmark,
  "mobil-pernikahan": Heart,
  "drop-bandara-stasiun": Plane,
  "lepas-kunci": KeyRound,
};

function buildWhatsAppUrl(number, message) {
  if (!number) return "/hubungi-kami";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export default function ServicesSection({ business = {} }) {
  const waNumber = normalizeWhatsAppNumber(business.wa_number);
  const businessName = business.business_name || "";
  const serviceInquiryUrl = (serviceTitle) =>
    buildWhatsAppUrl(
      waNumber,
      `Halo admin${businessName ? ` ${businessName}` : ""}, saya ingin bertanya tentang layanan ${serviceTitle}.`,
    );
  const generalInquiryUrl = buildWhatsAppUrl(
    waNumber,
    `Halo admin${businessName ? ` ${businessName}` : ""}, saya butuh layanan lain. Berikut jadwal dan tujuan saya:`,
  );
  const external = Boolean(waNumber);

  return (
    <section
      id="layanan"
      aria-labelledby="layanan-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="overflow-hidden rounded-[32px] border border-line card-shadow">
        <ParallaxScene className="about-dark-surface relative isolate overflow-hidden px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
          <ParallaxDecor tone="dark" />
          <div className="relative z-10">
            <h2
              id="layanan-heading"
              className="font-display text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#f5f2e9] sm:text-4xl lg:text-5xl"
            >
              Layanan kami
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#e2d8ba]/85 sm:text-base">
              Sewa mobil &amp; motor, antar jemput, hingga paket wisata. Melayani
              24 jam di berbagai daerah.
            </p>
          </div>
        </ParallaxScene>

        <div className="bg-canvas px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div className="space-y-10 sm:space-y-12">
            {SERVICE_GROUPS.map((group) => (
              <div key={group.id}>
                <h3 className="font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
                  {group.title}
                </h3>
                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((service) => (
                    <article
                      key={service.id}
                      className="flex flex-col rounded-2xl border border-line bg-surface p-5 transition hover:border-brand hover:shadow-md"
                    >
                      <h4 className="text-sm font-bold text-ink sm:text-base">
                        {service.title}
                      </h4>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
                        {service.description}
                      </p>
                      <a
                        href={serviceInquiryUrl(service.title)}
                        {...(external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="mt-3 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-brand-text transition hover:text-brand-hover sm:text-sm"
                      >
                        Tanya layanan ini
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-y border-line-subtle bg-elevated px-6 py-8 sm:px-10 lg:px-14">
          <h3 className="font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
            Masa sewa fleksibel
          </h3>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {FLEXIBLE_RENTAL_TERMS.map((term) => (
              <span
                key={term}
                className="inline-flex items-center rounded-full bg-[#111114] px-4 py-2 text-xs font-semibold text-[#d4af37] sm:text-sm"
              >
                {term}
              </span>
            ))}
          </div>
        </div>

        <div className="about-dark-surface px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
          <h3 className="font-display text-2xl font-semibold leading-tight text-[#f5f2e9] sm:text-3xl">
            Butuh layanan lain?
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#e2d8ba]/85">
            Ceritakan jadwal dan tujuan Anda, admin akan mengonfirmasi.
          </p>
          <a
            href={generalInquiryUrl}
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-brand-fg transition hover:bg-brand-hover"
          >
            <MessageCircle className="h-4 w-4" />
            Chat admin via WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
