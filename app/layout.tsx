import Web3AppKitProvider from "@/components/tanami/Web3AppKitProvider";
import FloatingHubNav from "@/components/tanami/FloatingHubNav";
import AnalyticsRuntimeHost from "@/components/tanami/AnalyticsRuntimeHost";
import SensoryRuntimeHost from "@/components/tanami/SensoryRuntimeHost";
import type { Metadata } from "next";
import { Heebo, Inter } from "next/font/google";
import "./globals.css";

const heebo = Heebo({ subsets: ["hebrew", "latin"], weight: ["400", "500", "700", "800", "900"] });
const inter = Inter({ subsets: ["latin"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.tanami360.com"),
  title: {
    default: "Tanami360 Studio | אולר הכלים החכמים בחינם, פלטפורמות AI ומשרד אחורי לעסקים",
    template: "%s | Tanami360 Studio",
  },
  description:
    "הבית של Tanami360 Studio (עוסק פטור): כלים חינמיים לעיבוד PDF, תמונות, וידאו, גיבוי חכם (SHA-256) ומילוי טפסים 100% בדפדפן באפס העלאה לשרת, לצד אפיון ופיתוח פלטפורמות AI ומשרדים אחוריים.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Tanami360 Studio — פלטפורמות AI וכלי עיבוד מקומיים 100% בדפדפן",
    description:
      "עיבוד קבצים מאובטח בדפדפן ללא העלאה לשרת, כספת מוצפנת AES-256 ופיתוח מערכות מותאמות לעסקים בישראל.",
    url: "https://www.tanami360.com",
    siteName: "Tanami360 Studio",
    images: [{ url: "/brand/tanami360_og_banner.jpg", width: 1200, height: 630, alt: "Tanami360 Studio" }],
    locale: "he_IL",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl">
      <body className={`${heebo.className} ${inter.className} bg-slate-950 text-white antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://www.tanami360.com",
                  "name": "Tanami360 Studio",
                  "url": "https://www.tanami360.com",
                  "logo": {
                    "@type": "ImageObject",
                    "url": "https://www.tanami360.com" + "/brand/icon-512.png",
                    "width": 512,
                    "height": 512
                  },
                  "image": "https://www.tanami360.com" + "/brand/tanami360_home_hero.jpg",
                  "telephone": "+972-50-609-4445",
                  "email": "contact@tanami360.com",
                  "address": {
                    "@type": "PostalAddress",
                    "addressLocality": "Herzliya",
                    "addressCountry": "IL"
                  }
                },
                {
                  "@type": "WebSite",
                  "@id": "https://www.tanami360.com",
                  "url": "https://www.tanami360.com",
                  "name": "Tanami360 Studio",
                  "publisher": { "@id": "https://www.tanami360.com" },
                  "inLanguage": "he-IL"
                },
                { "@type": "SoftwareApplication", "name": "Tanami360 Studio Enterprise Suite", "applicationCategory": "BusinessApplication", "operatingSystem": "Web Browser (Zero-Server WASM & WebCrypto)", "offers": { "@type": "Offer", "price": "0", "priceCurrency": "ILS" }, "featureList": "Hebrew/English WASM OCR, AcroForm Auto-Fill, Zero-Leak PII & Israeli ID Firewall, AES-256 Encrypted Backup & Decryptor, Pixel Privacy Redaction, Smart Message Studio" }
              ]
            }),
          }}
        />
        <Web3AppKitProvider>
        <AnalyticsRuntimeHost />
        <SensoryRuntimeHost />
        {children}
        <FloatingHubNav />
        </Web3AppKitProvider>
      </body>
    </html>
  );
}