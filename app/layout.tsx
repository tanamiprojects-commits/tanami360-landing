import FloatingHubNav from "@/components/tanami/FloatingHubNav";
import SensoryRuntimeHost from "@/components/tanami/SensoryRuntimeHost";
import type { Metadata } from "next";
import { Heebo, Inter } from "next/font/google";
import "./globals.css";

const heebo = Heebo({ subsets: ["hebrew", "latin"], weight: ["400", "500", "700", "800", "900"] });
const inter = Inter({ subsets: ["latin"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://tanami360.com"),
  title: {
    default: "Tanami360 Studio | אולר הכלים החכמים בחינם, פלטפורמות AI ומשרד אחורי לעסקים",
    template: "%s | Tanami360 Studio",
  },
  description:
    "הבית של Tanami360 Studio (עוסק פטור): כלים חינמיים לעיבוד PDF, תמונות, וידאו, גיבוי חכם (SHA-256) ומילוי טפסים 100% בדפדפן באפס העלאה לשרת, לצד אפיון ופיתוח פלטפורמות AI ומשרדים אחוריים.",
  icons: {
    icon: "/brand/logo-mark.webp",
    apple: "/brand/logo-mark.webp",
  },
  openGraph: {
    title: "Tanami360 Studio — פלטפורמות AI וכלי עיבוד מקומיים 100% בדפדפן",
    description:
      "עיבוד קבצים מאובטח בדפדפן ללא העלאה לשרת, כספת מוצפנת AES-256 ופיתוח מערכות מותאמות לעסקים בישראל.",
    url: "https://tanami360.com",
    siteName: "Tanami360 Studio",
    images: ["/brand/hero-studio.webp"],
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
        <SensoryRuntimeHost />
        {children}
        <FloatingHubNav />
      </body>
    </html>
  );
}