import { Compass, Heart, KeyRound, Landmark, Plane, UserCheck, Users } from "lucide-react";
import { SERVICES } from "@/lib/data/services";

export const SERVICE_ICONS = {
  "sopir": UserCheck,
  "paket-tour": Compass,
  "acara-keluarga": Users,
  "ziarah": Landmark,
  "mobil-pernikahan": Heart,
  "drop-bandara-stasiun": Plane,
  "lepas-kunci": KeyRound,
};

export default function ServicesSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-text mb-2">Layanan Kami</span>
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink">Layanan sewa mobil untuk setiap kebutuhan</h2>
        <p className="text-sm text-ink-muted mt-2 max-w-xl mx-auto">Pilih layanan yang sesuai saat melakukan pemesanan, dari perjalanan wisata hingga kebutuhan keluarga.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SERVICES.map((service, index) => {
          const Icon = SERVICE_ICONS[service.id];
          const accent = index % 2 === 1;
          return (
            <article key={service.id} className="bg-surface rounded-2xl p-5 border border-line hover:border-brand transition card-shadow">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${accent ? "bg-accent-soft text-accent-text" : "bg-brand-soft text-brand-text"}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-ink mb-1.5">{service.label}</h3>
              <p className="text-xs text-ink-muted leading-relaxed">{service.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
