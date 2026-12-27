import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { RentalProvider } from "@/context/RentalContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BRAND_LOGO, BRAND_NAME } from "@/lib/constants";
import { BackToTopButton } from "@/components/BackToTopButton";
import { FloatingSupportButton } from "@/components/FloatingSupportButton";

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

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");document.documentElement.setAttribute("data-theme",t==="light"?"light":"dark");}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

export const metadata = {
  title: `${BRAND_NAME} — Rental Management & Booking System`,
  description:
    "Layanan sewa mobil terpercaya dengan katalog lengkap, estimasi biaya otomatis, dan konfirmasi langsung via WhatsApp.",
  icons: {
    icon: BRAND_LOGO,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${playfair.variable}`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans min-h-screen flex flex-col">
        <ThemeProvider>
          <RentalProvider>
            <Navbar />
            <main className="flex-1">
              {children}
              <BackToTopButton />
              <FloatingSupportButton href="/hubungi-kami" />
            </main>
            <Footer />
          </RentalProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
