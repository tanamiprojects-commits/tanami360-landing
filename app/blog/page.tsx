import type { Metadata } from "next";
import GuidesPage from "../guides/page";

export const metadata: Metadata = {
  title: "בלוג ומדריכים בעברית | Tanami360 & My-Vault",
  description: "מדריכים מעשיים לארגון חפצים ומסמכים בבית, מניעת אובדן פריטים עם My-Vault, כלים חינמיים לעיבוד PDF בעברית וחתימה דיגיטלית מאובטחת.",
};

export default function BlogRoutePage() {
  return <GuidesPage />;
}
