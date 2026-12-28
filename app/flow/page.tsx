import type { Metadata } from "next";
import LifeAdminArcade from "@/components/tanami/LifeAdminArcade";

const Domain = "https://" + "tanami360.com";

export const metadata: Metadata = {
  title: "מכונת ניקוי הראש (60 שניות בתור) | Tanami360 Studio",
  description: "נצל 60 שניות של המתנה בתור לניקוי צילומי מסך כפולים, טשטוש פרטים רגישים, חתימה על טפסים וניסוח תשובות בירוקרטיות בלחיצה — 100% בדפדפן.",
  alternates: { canonical: `${Domain}/flow` },
};

export default function FlowArcadePage() {
  return <LifeAdminArcade />;
}