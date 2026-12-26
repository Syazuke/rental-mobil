import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { RentalProvider } from "@/context/RentalContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BRAND_LOGO, BRAND_NAME } from "@/lib/constants";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata = {
  title: `${BRAND_NAME} — Rental Management & Booking System`,
  description: "Layanan sewa mobil terpercaya dengan katalog lengkap, estimasi biaya otomatis, dan konfirmasi langsung via WhatsApp.",
  icons: {
    icon: BRAND_LOGO,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans min-h-screen flex flex-col">
        <RentalProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </RentalProvider>
      </body>
    </html>
  );
}
