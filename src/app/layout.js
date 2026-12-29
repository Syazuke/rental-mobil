import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import ViewTransitionProvider from "@/components/layout/ViewTransitionProvider";
import { BRAND_LOGO } from "@/lib/utils/constants";
import { getBusiness } from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";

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

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light");}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  let business = {};
  try {
    business = await getBusiness();
  } catch {
    business = {};
  }
  const siteName = business.business_name || "";
  const title = business.tagline || "Sewa Mobil & Motor Tasikmalaya";
  const description =
    business.description ||
    business.subtitle ||
    "Sewa mobil dan motor untuk perjalanan pribadi, keluarga, dan usaha di Tasikmalaya dan sekitarnya.";
  const defaultTitle = siteName ? `${siteName} — ${title}` : title;
  const image = "/images/hero-car.jpeg";
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: defaultTitle,
      template: siteName ? `%s | ${siteName}` : "%s",
    },
    description,
    applicationName: siteName || undefined,
    icons: { icon: BRAND_LOGO },
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: siteName || undefined,
      title: defaultTitle,
      description,
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description,
      images: [image],
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${playfair.variable}`}
      data-theme="light"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans min-h-screen">
        <ThemeProvider>
          <ViewTransitionProvider>{children}</ViewTransitionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
