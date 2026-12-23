import Link from "next/link";
import { Fuel, Settings2, Snowflake } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import StatusBadge from "./StatusBadge";

export default function VehicleCard({ unit, categoryName }) {
  return (
    <article className="bg-surface rounded-[20px] p-5 border border-gray-100 hover:border-purple-200 hover:shadow-lg transition flex flex-col">
      <div className="relative bg-gray-100/70 rounded-2xl overflow-hidden aspect-[4/3] mb-4">
        <img
          src={unit.image_url || "/images/mercedes-sedan.jpg"}
          alt={unit.unit_name}
          className="w-full h-full object-cover hover:scale-105 transition duration-300"
        />
        <div className="absolute top-3 left-3">
          <StatusBadge status={unit.availability_status} />
        </div>
      </div>

      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="font-bold text-lg text-gray-900 leading-tight">{unit.unit_name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{categoryName}</p>
        </div>
        <div className="text-right shrink-0">
          <div className="font-bold text-brand text-base sm:text-lg">{formatRupiah(unit.price)}</div>
          <div className="text-[11px] text-gray-500">per hari</div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-600 py-3 border-t border-gray-200/70 mb-4">
        <span className="inline-flex items-center gap-1"><Settings2 className="w-3.5 h-3.5" />{unit.transmission}</span>
        <span className="inline-flex items-center gap-1"><Fuel className="w-3.5 h-3.5" />{unit.fuel}</span>
        <span className="inline-flex items-center gap-1"><Snowflake className="w-3.5 h-3.5" />AC</span>
      </div>

      <Link
        href={`/kendaraan/${unit.unit_id}`}
        className="mt-auto w-full text-center py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-sm transition"
      >
        Lihat detail
      </Link>
    </article>
  );
}
