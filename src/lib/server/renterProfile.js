import { query } from "@/lib/server/db";

// Data diri terakhir untuk satu NIK. Sewa yang pernah diserahkan didahulukan karena KTP-nya sudah dicocokkan.
export async function renterProfile(nik) {
  const [row] = await query(
    `SELECT customer_name, phone_number, address, address_ktp FROM bookings
    WHERE nik = ? ORDER BY (picked_up_at IS NOT NULL) DESC, id DESC LIMIT 1`,
    [nik]
  );
  return row || null;
}
