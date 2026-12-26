import { Compass, Heart, KeyRound, Landmark, Plane, UserCheck, Users } from "lucide-react";
import { SERVICES } from "@/lib/services";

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
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand mb-2">Layanan Kami</span>
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-100">Layanan sewa mobil untuk setiap kebutuhan</h2>
        <p className="text-sm text-zinc-400 mt-2 max-w-xl mx-auto">Pilih layanan yang sesuai saat melakukan pemesanan, dari perjalanan wisata hingga kebutuhan keluarga.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SERVICES.map((service, index) => {
          const Icon = SERVICE_ICONS[service.id];
          const accent = index % 2 === 1;
          return (
            <article key={service.id} className="bg-surface rounded-2xl p-5 border border-white/10 hover:border-brand/40 transition">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${accent ? "bg-accent-soft text-accent" : "bg-brand-soft text-brand"}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-zinc-100 mb-1.5">{service.label}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{service.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
