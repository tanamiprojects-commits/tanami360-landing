# Tanami360 Studio — Developer & Handover Guide

## 1. ארכיטקטורה וטכנולוגיות (Tech Stack)
- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS
- **Database & Auth:** Supabase
- **Hosting & CI/CD:** Vercel (Auto-deploys on push to `main`)
- **Analytics:** Google Analytics 4 (`G-THE8K58M85`)

---

## 2. מבנה התיקיות המרכזי (Project Structure)
- `app/` — כל 35 עמודי האתר:
  - `app/page.tsx` — דף הבית הראשי (SaaS Landing)
  - `app/tools/` — כל הכלים של הסטודיו (עיבוד מקומי בדפדפן - Zero-Server)
  - `app/pricing/` — עמוד תמחור, מנויים וחבילות
  - `app/dashboard/` — אזור אישי למשתמשים רשומים
  - `app/admin/` — מרכז שליטה וניהול ראשי (Admin OS)
  - `app/api/` — נקודות קצה (לידים, סנכרון הגדרות ענן, ניהול משתמשים)
- `components/tanami/` — רכיבי ליבה של המערכת:
  - `AnalyticsRuntimeHost.tsx` & `AnalyticsControlCard.tsx` — ניהול ומעקב GA4
  - `TrustAndMonetizationAdmin.tsx` — שליטה במחירים, סליקה, מכסות והמלצות
- `lib/tanami/` — לוגיקה עסקית, מודל חיוב והרשאות (`usage-and-billing.ts`)

---

## 3. הרצה מקומית במחשב (Local Development)
```bash
npm install
npm run dev
```
האתר ייפתח מקומית בכתובת: `http://localhost:3000`

---

## 4. פעולות ניהול נפוצות (ללא צורך בקוד)
דרך ממשק הניהול החי בכתובת **`https://tanami360.com`** ניתן לשלוט בזמן אמת על:
1. **תמחור ומכסות:** שינוי מכסת השימוש החינמית היומית, מחיר מנוי חודשי (79 ₪), חבילה חד-פעמית (249 ₪) ומחירי כלים בודדים.
2. **סליקה ותשלומים:** בחירת ספק סליקה (Meshulam / CardCom / Morning / PayPlus), הזנת קישורי סליקה (`checkoutUrl`) ומעבר בין `Sandbox` ל-`Live`.
3. **אנליטיקס (GA4):** ניהול מזהה המדידה (`G-THE8K58M85`) ושידור אירועי בדיקה.

---

## 5. איך להוסיף כלי חדש לאתר
1. צור תיקייה חדשה תחת `app/tools/<tool-slug>/page.tsx`.
2. הוסף את הכלי לרשימת הכלים המרכזית ב-`lib/tanami/` ובמפת האתר (`app/sitemap.ts`).
3. הרץ `npm run build` לוודא 0 שגיאות, ובצע `git push` לענף `main` לפריסה אוטומטית ב-Vercel.