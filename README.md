# Tanami360 Studio - White-Label Productivity & Smart Tools OS

מערכת הפעלה פרודוקטיבית בעברית (RTL מלא) המשלבת כלי עיבוד קבצים מקומיים בדפדפן (Client-Side Zero-Upload), מערכת מילוי וחתימה דיגיטלית חכמה (SmartForm AI), הנדסת הקשר וכספת מוצפנת (ProofCraft OS), ומרכז ארנקים וכספות קריפטו (Non-Custodial Web3 Vaults).

## 1. מחסנית טכנולוגית (Tech Stack)
- Framework: Next.js (App Router) + React + TypeScript
- Styling: Tailwind CSS (RTL Full Support) + Lucide Icons
- Client-Side Engines: pdf-lib, Web Crypto API (AES-256-GCM), HTML5 Canvas
- Backend & Persistence: Supabase (PostgreSQL + RLS) + LocalStorage Fallbacks
- Hosting & Analytics: Vercel + Google Analytics 4 (G-THE8K58M85)

## 2. מבנה התיקיות המרכזי
- app/ : עמודי המערכת ונקודות קצה (admin, dashboard, smartform, proofcraft, tools, api, robots.ts, sitemap.ts)
- components/tanami/ : רכיבי הליבה, כספות הקריפטו, אדמין ואזור אישי
- components/smartform/ : רכיבי זיהוי שדות PDF, חתימה ומחולל קורות חיים
- components/proofcraft/ : רכיבי כספת Zero-Knowledge וספריית פרומפטים
- lib/tanami/brand-config.ts : קובץ קונפיגורציה מרכזי למיתוג מחדש (White-Label)
- lib/tanami/brand-assets-engine.ts : מנוע ניהול תמונות ונכסי מותג מ-/admin
- lib/tanami/crypto-vaults-engine.ts : הגדרות 6 כספות הקריפטו והרשתות
- public/brand/ & public/images/studio/ : נכסי מדיה ולוגו

## 3. הרצה מקומית (Local Development)
1. npm install
2. הגדרת משתני סביבה בקובץ .env.local
3. npm run dev
4. npm run build

## 4. מדריך מיתוג מחדש (White-Label Rebranding)
1. שם המותג, דומיין, צבעים ופרטי קשר: ערוך את lib/tanami/brand-config.ts
2. החלפת תמונות, באנרים ולוגו ללא קוד: היכנס אל /admin -> טאב "5. נכסי מותג ומדיה"
3. הגדרות סליקה ועסק: היכנס אל /admin -> טאב "1. סליקה ועוסק פטור"
4. הגדרות ארנקי קריפטו: היכנס אל /admin -> טאב "2. 6 כספות קריפטו"

## 5. משתני סביבה נדרשים (.env.local)
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY
- ADMIN_PASSCODE
- NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID (אופציונלי)
- NEXT_PUBLIC_FEE_VAULT_ADDRESS (אופציונלי)