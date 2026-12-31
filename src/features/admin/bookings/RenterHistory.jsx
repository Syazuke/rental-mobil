import { formatRupiah } from "@/lib/utils/format";

const CHECK = { aman: "Unit kembali aman", belum: "Unit belum dicek" };

export default function RenterHistory({ items = [] }) {
  if (!items.length) return <p>Belum ada riwayat sewa dengan NIK atau nomor HP ini.</p>;

  const count = (test) => items.filter(test).length;
  const damaged = count((h) => h.check === "rusak");
  const late = count((h) => h.late);
  const unpaid = count((h) => h.due > 0);
  const warn = damaged + late + unpaid > 0;

  return (
    <div className={`p-3 rounded-xl border space-y-2 ${warn ? "bg-danger-soft border-danger-border" : "border-line"}`}>
      <div className={`font-bold ${warn ? "text-danger-text" : "text-ink"}`}>
        Riwayat penyewa: {items.length} kali sewa, {damaged} kali merusak, {late} kali terlambat, {unpaid} belum lunas
      </div>
      <ul className="space-y-1.5 max-h-40 overflow-y-auto">
        {items.map((h) => (
          <li key={h.booking_id}>
            <span className="font-semibold text-ink">{h.booking_id}</span> · {h.start_date} · {h.unit_name} · {h.customer_name} (cocok {h.matched}{h.other_nik ? ", NIK berbeda" : ""})
            <div className={h.check === "rusak" ? "text-danger-text font-semibold" : undefined}>
              {h.running ? "Masih disewa" : CHECK[h.check] || h.damage_note}
              {h.check === "belum" && h.damage_note && `. Catatan: ${h.damage_note}`}
              {h.late && ". Terlambat kembali"}
              {h.due > 0 && `. Sisa tagihan ${formatRupiah(h.due)}`}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
