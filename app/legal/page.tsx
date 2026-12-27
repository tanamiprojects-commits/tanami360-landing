import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "תנאי שימוש, מדיניות פרטיות (Zero-Server Upload), ביטולים ונגישות",
  description: "המסמכים המשפטיים של Tanami360 Studio (עוסק פטור): ריבונות נתונים מלאה בדפדפן, עמידה בתיקון 13 לחוק הגנת הפרטיות, מדיניות ביטול עסקה והצהרת נגישות.",
};
import Link from "next/link";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";


export default function LegalPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-200">
      <StudioTopBar />
      <main className="max-w-4xl mx-auto py-12 px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white">מרכז שקיפות, פרטיות ונגישות</h1>
            <p className="text-sm text-slate-400 mt-1">Tanami360 Studio (עוסק פטור רשום בישראל) · אזור הרצליה</p>
          </div>
          <Link href="/tools" className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold">
            חזרה לכלים ←
          </Link>
        </div>

        <section id="terms" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-bold text-sky-400">1. תנאי שימוש והגבלת אחריות (Terms of Use)</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            <strong>הסרת אחריות מקצועית (No Legal / Financial Advice):</strong> המידע, התבניות, מחולל קורות החיים ומרכז הזכויות והרשויות באתר מוצגים כשירות מידע ועזר טכנולוגי בלבד, ואינם מהווים ייעוץ משפטי, ייעוץ מס, ראיית חשבון או ייצוג מוסמך מול רשויות המדינה. באחריות המשתמש לוודא את נכונות הנתונים והתאמתם מול גורם מקצועי מוסמך לפני הגשה רשמית.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            האתר והכלים מופעלים על ידי <strong>Tanami360 Studio</strong> (עוסק פטור רשום בישראל, בניהול Emanuel Tanami, אזור הרצליה). הכלים החינמיים באתר מסופקים לשימוש אישי ועסקי כמות שהם (AS-IS). המשתמש מצהיר כי הוא בעל הזכויות או ההרשאה החוקית לעבד כל קובץ, מסמך, תמונה או וידאו שהוא טוען למערכת.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            הנהלת Tanami360 Studio לא תישא באחריות לכל נזק ישיר או עקיף, אובדן נתונים או פגיעה באיכות קובץ. מומלץ תמיד לשמור עותק גיבוי של קובצי המקור לפני ביצוע פעולות המרה או דחיסה.
          </p>
        </section>

        <section id="privacy" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-bold text-emerald-400">2. מדיניות פרטיות ואבטחת מידע (חוק הגנת הפרטיות תיקון 13 ו-GDPR)</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            <strong>עיבוד מקומי 100% בדפדפן (Zero-Server Upload):</strong> כל כלי העיבוד (PDF, תמונות, וידאו ואודיו, מילוי טפסים מקומי, סורק הקבצים והכפילויות SHA-256 ב-SmartBackupStudio, וכספת ההצפנה AES-256 ב-ProofCraft) פועלים בזיכרון הדפדפן של המשתמש בלבד. הקבצים לעולם אינם מועלים, נשמרים או נצפים על ידי שרתי Tanami360.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            פרטים הנמסרים מרצון בטופסי יצירת קשר, הרשמה או ניהול משרד אחורי נשמרים בשרתי ענן מאובטחים (AWS eu-central-1 / Supabase) תחת הצפנת תעבורה TLS 1.3, הצפנת אחסון AES-256 ומדיניות בידוד הרשאות RLS, ומשמשים אך ורק למתן השירות המבוקש. איננו מוכרים או מעבירים מידע אישי לצדדים שלישיים.
          </p>
        </section>

        <section id="accessibility" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-bold text-amber-400">3. הצהרת נגישות (תקן ישראלי 5568 / WCAG 2.1 AA)</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            אנו ב-Tanami360 Studio פועלים להנגשת האתר, הכלים והמערכות לכלל האוכלוסייה, בהתאם להנחיות תקן ישראלי 5568 ברמת AA. הממשק תומך בניווט מקלדת מלא, ניגודיות צבעים גבוהה, תגיות סמנטיות תקינות, תיאורי ARIA וטקסטים ברורים בעברית.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            <strong>פרטי רכז נגישות:</strong> Emanuel Tanami · טלפון / WhatsApp: <a href="tel:+972506094445" dir="ltr" className="text-sky-400 underline">050-609-4445</a> · דוא״ל: <a href="mailto:contact@tanami360.com" className="text-sky-400 underline">contact@tanami360.com</a>. אנו מתחייבים לטפל בכל פניית נגישות במהירות המרבית.
          </p>
        </section>

        <section id="cancellation" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-bold text-purple-400">4. מדיניות ביטול עסקה, החזרים ויצירת קשר</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            ביטול עסקה עבור מנוי דיגיטלי או שירותי פיתוח ייעשה בהתאם להוראות חוק הגנת הצרכן, התשמ״א-1981 ותקנות ביטול עסקה. בגין מנוי חודשי ניתן לבטל חידוש עתידי בכל עת ללא קנסות.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            לכל שאלה, בקשת עיון או מחיקת מידע לפי תיקון 13, או פניית שירות: <a href="mailto:contact@tanami360.com" className="text-sky-400 underline font-semibold">contact@tanami360.com</a> · טלפון: <a href="tel:+972506094445" dir="ltr" className="text-sky-400 underline font-semibold">050-609-4445</a> · Tanami360 Studio, אזור הרצליה.
          </p>
        </section>
      </main>
      <StudioLegalFooter />
    </div>
  );
}