import { Inter } from "next/font/google";
import "./globals.css";
import { RentalProvider } from "@/context/RentalContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "cv.arshakarentcar — Rental Management & Booking System",
  description: "Layanan sewa mobil terpercaya dengan katalog lengkap, estimasi biaya otomatis, dan konfirmasi langsung via WhatsApp.",
  icons: {
    icon: "/images/logo-arshakarentcar.jpeg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={inter.variable}>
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
