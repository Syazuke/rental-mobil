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
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="space-y-12 sm:space-y-14">
        <div className="text-center">
          <h2
            id="layanan-heading"
            className="font-display text-3xl font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-4xl lg:text-5xl"
          >
            Layanan kami
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Sewa mobil &amp; motor, antar jemput, hingga paket wisata. Melayani
            24 jam di berbagai daerah.
          </p>
        </div>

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
                    className="group relative flex cursor-pointer flex-col rounded-2xl border border-[#F2BA05]/60 p-5 transition hover:border-[#F2BA05] hover:shadow-[0_0_0_1px_rgba(242,186,5,0.35),0_10px_28px_-14px_rgba(242,186,5,0.45)] focus-within:border-[#F2BA05] focus-within:shadow-[0_0_0_1px_rgba(242,186,5,0.35),0_10px_28px_-14px_rgba(242,186,5,0.45)]"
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
                      className="mt-3 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-brand-text transition after:absolute after:inset-0 after:content-[''] hover:text-brand-hover focus-visible:outline-none sm:text-sm"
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

        <div className="border-t border-[#F2BA05]/40 py-8">
          <h3 className="font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
            Masa sewa fleksibel
          </h3>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {FLEXIBLE_RENTAL_TERMS.map((term) => (
              <span
                key={term}
                className="inline-flex items-center rounded-full border border-[#F2BA05]/60 bg-[#111114] px-4 py-2 text-xs font-semibold text-[#F2BA05] sm:text-sm"
              >
                {term}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
