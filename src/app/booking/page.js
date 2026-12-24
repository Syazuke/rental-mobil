import BookingForm from "@/components/BookingForm";

export const metadata = {
  title: "Formulir Pemesanan | cv.arshakarentcar",
  description: "Ajukan permintaan booking unit sewa mobil dengan estimasi harga otomatis dan konfirmasi WhatsApp.",
};

export default async function BookingPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Formulir Pemesanan Unit</h1>
        <p className="text-sm text-gray-500">Isi detail jadwal Anda untuk mendapatkan estimasi harga dan terhubung ke WhatsApp admin.</p>
      </div>
      <div className="bg-white rounded-[28px] p-6 sm:p-8 border border-gray-100 shadow-sm">
        <BookingForm defaultUnitId={sp?.unit} />
      </div>
    </div>
  );
}
