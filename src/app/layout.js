import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { RentalProvider } from "@/context/RentalContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { BRAND_LOGO } from "@/lib/utils/constants";
import { query } from "@/lib/server/db";
import { BackToTopButton } from "@/components/layout/BackToTopButton";
import { FloatingSupportButton } from "@/components/layout/FloatingSupportButton";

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

export const dynamic = "force-dynamic";

async function getBusinessMetadata() {
  try {
    const rows = await query(
      "SELECT data FROM business_settings WHERE setting_id = 1",
    );
    const data = rows[0]?.data ? JSON.parse(rows[0].data) : {};
    return {
      businessName: String(data.business_name || "").trim(),
      description: String(data.description || "").trim(),
    };
  } catch {
    return { businessName: "", description: "" };
  }
}

export async function generateMetadata() {
  const { businessName, description } = await getBusinessMetadata();
  return {
    title: businessName
      ? `${businessName} — Rental Management & Booking System`
      : "Rental Management & Booking System",
    description:
      description ||
      "Layanan sewa mobil terpercaya dengan katalog lengkap, estimasi biaya otomatis, dan konfirmasi langsung via WhatsApp.",
    icons: {
      icon: BRAND_LOGO,
    },
  };
}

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
              <FloatingSupportButton />
            </main>
            <Footer />
          </RentalProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
