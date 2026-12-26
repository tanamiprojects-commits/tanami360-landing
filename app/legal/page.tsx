import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "תנאי שימוש, מדיניות פרטיות והצהרת נגישות | Tanami360 Studio",
  description: "מסמכים משפטיים, מדיניות פרטיות (תיקון 13 ו-GDPR), תנאי שימוש לכלי עיבוד מקומי בדפדפן והצהרת נגישות של Tanami360 Studio.",
};

export default function LegalPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-200 py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="flex items-center justify-between border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white">מרכז שקיפות, פרטיות ונגישות</h1>
            <p className="text-sm text-slate-400 mt-1">Tanami360 Studio · הרצליה • עדכון אחרון: 2026</p>
          </div>
          <Link href="/tools" className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold">
            חזרה לכלים ←
          </Link>
        </div>

        <section id="terms" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-bold text-sky-400">1. תנאי שימוש והגבלת אחריות (Terms of Use)</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            הכלים החינמיים והפלטפורמות באתר Tanami360 מסופקים לשימוש אישי ועסקי כמות שהם (AS-IS). המשתמש מצהיר כי הוא בעל הזכויות או ההרשאה החוקית לעבד כל קובץ, מסמך, תמונה או וידאו שהוא טוען למערכת.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            הנהלת Tanami360 Studio לא תישא באחריות לכל נזק ישיר או עקיף, אובדן נתונים או פגיעה באיכות קובץ. מומלץ תמיד לשמור עותק גיבוי של קובצי המקור לפני ביצוע פעולות המרה או דחיסה.
          </p>
        </section>

        <section id="privacy" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-bold text-emerald-400">2. מדיניות פרטיות ואבטחת מידע (חוק הגנת הפרטיות תיקון 13 ו-GDPR)</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            <strong>עיבוד מקומי 100% בדפדפן (Zero-Server Upload):</strong> כל כלי העיבוד (PDF, תמונות, וידאו ואודיו) פועלים מקומית בזיכרון הדפדפן של המשתמש בלבד. הקבצים לעולם אינם מועלים, נשמרים או נצפים על ידי שרתי Tanami360.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            פרטים הנמסרים מרצון בטופסי יצירת קשר, הרשמה או ניהול משרד אחורי נשמרים בשרתי ענן מאובטחים (AWS eu-central-1 / Supabase) תחת הצפנת תעבורה TLS 1.3, הצפנת אחסון AES-256 ומדיניות הרשאות RLS, ומשמשים אך ורק למתן השירות המבוקש. איננו מוכרים או מעבירים מידע אישי לצדדים שלישיים.
          </p>
        </section>

        <section id="accessibility" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-bold text-amber-400">3. הצהרת נגישות (תקן ישראלי 5568 / WCAG 2.1 AA)</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            אנו ב-Tanami360 רואים חשיבות עליונה בהנגשת הכלים והפלטפורמות לכלל האוכלוסייה, כולל אנשים עם מוגבלויות. האתר תומך בניווט מקלדת מלא, ניגודיות צבעים גבוהה, תגיות סמנטיות וטקסטים ברורים בעברית ובאנגלית.
          </p>
        </section>
        <section id="cancellation" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-bold text-purple-400">4. מדיניות ביטול עסקה, החזרים ויצירת קשר</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            ביטול עסקה עבור מנוי דיגיטלי או שירותי פיתוח ייעשה בהתאם להוראות חוק הגנת הצרכן, התשמ״א-1981 ותקנות ביטול עסקה. בגין מנוי חודשי ניתן לבטל חידוש עתידי בכל עת ללא קנסות.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            לכל שאלה, בקשת עיון/מחיקת מידע לפי תיקון 13 או פניית שירות: <a href="mailto:hello@tanami360.com" className="text-sky-400 underline font-semibold">hello@tanami360.com</a> · Tanami360 Studio, הרצליה.
          </p>
        </section>
      </div>
    </div>
  );
}