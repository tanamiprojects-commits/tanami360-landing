"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/smartform/lang-bridge";

type Job = { role: string; company: string; dates: string; bullets: string };
type Edu = { degree: string; school: string; dates: string };
type Cv = {
  name: string; title: string; phone: string; email: string; city: string; linkedin: string; website: string; github: string; links: string;
  summary: string; motto: string; skills: string; tools: string; achievements: string; jobs: Job[]; edu: Edu[];
  certs: string[]; projects: string[]; service: string[]; languages: string[]; extra: string[]; cover: string; photo: string;
};

const empty: Cv = {
  name: "", title: "", phone: "", email: "", city: "", linkedin: "", website: "", github: "", links: "",
  summary: "", motto: "", skills: "", tools: "", achievements: "",
  jobs: [{ role: "", company: "", dates: "", bullets: "" }],
  edu: [{ degree: "", school: "", dates: "" }],
  certs: [""], projects: [""], service: [""], languages: [""], extra: [""], cover: "", photo: "",
};

const FIELDS = [
  { id: "sales", he: "מכירות", en: "Sales" },
  { id: "service", he: "שירות", en: "Service" },
  { id: "tech", he: "הייטק", en: "Tech" },
  { id: "manager", he: "ניהול", en: "Management" },
  { id: "office", he: "משרד", en: "Office" },
  { id: "free", he: "עצמאי", en: "Freelance" },
  { id: "starter", he: "מתחיל", en: "Starter" },
  { id: "general", he: "כללי", en: "General" },
];
const STRENGTHS = [
  { id: "confident", he: "ביטחון אישי", en: "Confidence" },
  { id: "reliable", he: "רצינות ואמינות", en: "Reliability" },
  { id: "learner", he: "לומד מהר", en: "Fast learner" },
  { id: "doer", he: "מבצע עד הסוף", en: "Gets it done" },
  { id: "calm", he: "רגוע בעומס", en: "Calm under load" },
  { id: "team", he: "עבודת צוות", en: "Teamwork" },
  { id: "results", he: "ממוקד תוצאה", en: "Results" },
];
const LEVELS = [
  { id: "none", he: "בלי ניסיון", en: "No experience" },
  { id: "low", he: "1–2 שנים", en: "1–2 years" },
  { id: "mid", he: "3–5 שנים", en: "3–5 years" },
  { id: "high", he: "6+ שנים", en: "6+ years" },
];
const SERVICE = [
  { id: "none", he: "לא רלוונטי", en: "Not relevant" },
  { id: "army", he: "שירות צבאי", en: "Military service" },
  { id: "national", he: "שירות לאומי", en: "National service" },
  { id: "reserve", he: "מילואים", en: "Reserve duty" },
];
const EDU_LEVEL = [
  { id: "school", he: "תיכון", en: "High school" },
  { id: "course", he: "קורס מקצועי", en: "Professional course" },
  { id: "ba", he: "תואר", en: "Degree" },
  { id: "self", he: "לימוד עצמי", en: "Self-taught" },
];
const SKILLS_PICK = [
  { id: "sales", he: "מכירות", en: "Sales" },
  { id: "negotiate", he: "משא ומתן", en: "Negotiation" },
  { id: "crm", he: "CRM", en: "CRM" },
  { id: "service", he: "שירות לקוחות", en: "Customer service" },
  { id: "cases", he: "טיפול בפניות", en: "Case handling" },
  { id: "dev", he: "פיתוח", en: "Development" },
  { id: "qa", he: "בדיקות", en: "Testing" },
  { id: "docs", he: "תיעוד", en: "Documentation" },
  { id: "lead", he: "ניהול צוות", en: "Team lead" },
  { id: "coord", he: "תיאום", en: "Coordination" },
  { id: "excel", he: "אקסל", en: "Excel" },
  { id: "office", he: "אופיס", en: "Office" },
  { id: "ai", he: "כלי AI", en: "AI tools" },
  { id: "design", he: "עיצוב", en: "Design" },
  { id: "fast", he: "למידה מהירה", en: "Fast learning" },
  { id: "own", he: "אחריות", en: "Ownership" },
];
const ACH_TYPES = [
  { id: "target", he: "עמידה ביעד", en: "Met a target" },
  { id: "process", he: "שיפרתי תהליך", en: "Improved a process" },
  { id: "learn", he: "למדתי מערכת חדשה", en: "Learned a new system" },
  { id: "client", he: "טיפלתי בלקוח מקצה לקצה", en: "Handled a client end to end" },
  { id: "team", he: "הובלתי עבודה בצוות", en: "Led team work" },
];
const PLATFORMS = [
  { id: "linkedin", he: "LinkedIn", en: "LinkedIn" },
  { id: "site", he: "אתר אישי", en: "Personal site" },
  { id: "github", he: "GitHub", en: "GitHub" },
  { id: "portfolio", he: "תיק עבודות", en: "Portfolio" },
  { id: "whatsapp", he: "וואטסאפ עסקי", en: "WhatsApp Business" },
  { id: "other", he: "אחר", en: "Other" },
];
const TOOLS = [
  { id: "office", he: "אופיס", en: "Office" },
  { id: "excel", he: "אקסל", en: "Excel" },
  { id: "crm", he: "CRM", en: "CRM" },
  { id: "whatsapp", he: "וואטסאפ עסקי", en: "WhatsApp Business" },
  { id: "ai", he: "כלי AI", en: "AI tools" },
  { id: "design", he: "עיצוב", en: "Design" },
];
const STYLES = [
  { id: "clean", he: "נקי", en: "Clean", accent: "#1d4ed8" },
  { id: "service", he: "שירות", en: "Service", accent: "#b45309" },
  { id: "manager", he: "ניהול", en: "Manager", accent: "#1e293b" },
  { id: "starter", he: "מתחיל", en: "Starter", accent: "#7c3aed" },
  { id: "free", he: "עצמאי", en: "Freelance", accent: "#0e7490" },
];

const SKILL: Record<string, [string, string]> = {
  sales: ["מכירות, משא ומתן, CRM", "Sales, negotiation, CRM"],
  service: ["שירות לקוחות, טיפול בפניות", "Customer service, case handling"],
  tech: ["פיתוח, בדיקות, תיעוד", "Development, testing, documentation"],
  manager: ["ניהול צוות, תעדוף, דיווח", "Team lead, prioritization, reporting"],
  office: ["תיאום, מסמכים, יומן", "Coordination, documents, calendar"],
  free: ["עבודה מול לקוח, תמחור, לו״ז", "Client work, pricing, schedules"],
  starter: ["למידה מהירה, אחריות", "Fast learning, ownership"],
  general: ["אחריות, דיוק, עבודה בצוות", "Ownership, accuracy, teamwork"],
};
const BULLET: Record<string, [string, string][]> = {
  sales: [["סגרתי עסקאות ועמדתי ביעד.", "Closed deals and met the target."]],
  service: [["טיפלתי בפניות בזמן מענה.", "Handled inquiries on time."]],
  tech: [["מסרתי משימה בזמן ועם בדיקה.", "Delivered a task on time and tested."]],
  manager: [["חילקתי משימות ועקבתי עד סיום.", "Assigned work and followed it through."]],
  office: [["תיאמתי פגישות ומסמכים בלי פספוס.", "Coordinated meetings and documents."]],
  free: [["ניהלתי עבודה מקצה לקצה מול הלקוח.", "Ran work end to end with the client."]],
  starter: [["למדתי תהליך חדש והתחלתי לבצע לבד.", "Learned a new process and started doing it alone."]],
  general: [["לקחתי אחריות על משימה וסיימתי אותה.", "Took ownership of a task and finished it."]],
};

function asList(v: unknown): string[] {
  if (Array.isArray(v)) return v.length ? v.map(String) : [""];
  if (typeof v === "string" && v.trim()) return v.split(/\n/).map((s) => s.trim()).filter(Boolean);
  return [""];
}
function load(): Cv {
  if (typeof window === "undefined") return empty;
  try {
    const raw = JSON.parse(localStorage.getItem("tanami-cv") || "null") || {};
    return { ...empty, ...raw, languages: asList(raw.languages), certs: asList(raw.certs), projects: asList(raw.projects), service: asList(raw.service), extra: asList(raw.extra) };
  } catch { return empty; }
}

function label(list: { id: string; he: string; en: string }[], id: string, he: boolean) {
  const x = list.find((i) => i.id === id);
  return x ? (he ? x.he : x.en) : id;
}

function sentence(text: string) {
  const t = text.trim();
  if (!t) return "";
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

function build(opts: {
  he: boolean; fields: string[]; strengths: string[]; level: string;
  goal: string; role: string; fact: string; name: string;
  service: string; eduLevel: string; tools: string[]; certs: string; achievement: string;
  skillIds: string[]; achTypes: string[]; platforms: string[];
}): Partial<Cv> {
  const he = opts.he;
  const fields = opts.fields.length ? opts.fields : ["general"];
  const fieldText = fields.map((id) => label(FIELDS, id, he)).join(he ? " ו" : " and ");
  const strengthText = opts.strengths.map((id) => label(STRENGTHS, id, he)).join(he ? ", " : ", ");
  const levelText = label(LEVELS, opts.level, he);
  const eduText = label(EDU_LEVEL, opts.eduLevel, he);
  const role = opts.role.trim() || (opts.goal === "general" ? (he ? "פתוח להצעות" : "Open to offers") : fieldText);
  const fact = opts.fact.trim();
  const achievement = opts.achievement.trim();
  const pickedSkills = opts.skillIds.map((id) => label(SKILLS_PICK, id, he));
  const toolSkills = opts.tools.map((id) => label(TOOLS, id, he));
  const skills = [...new Set([...pickedSkills, ...toolSkills])].join(", ");
  const achPicked = opts.achTypes.map((id) => label(ACH_TYPES, id, he));
  const achBlock = [
    ...achPicked.map((a) => sentence(a)),
    ...(achievement ? [sentence(achievement)] : []),
  ].join(" ");

  const open = he
    ? `איש מקצוע בתחום ${fieldText}, עם ${levelText}. רקע: ${eduText}.`
    : `Professional in ${fieldText}, with ${levelText}. Background: ${eduText}.`;
  const mid = strengthText ? (he ? ` מביא ${strengthText}.` : ` Brings ${strengthText}.`) : "";
  const end = opts.goal === "general"
    ? (he ? " פתוח להצעות בתחום ובסביבתו." : " Open to offers in the field and nearby.")
    : (he ? ` מחפש תפקיד ${role}.` : ` Looking for a ${role} role.`);
  const summary = [open, mid.trim(), end.trim()].filter(Boolean).join(" ");

  const bullets = fields.flatMap((id) => BULLET[id] || []).map((b) => (he ? b[0] : b[1]));
  const serviceLine = opts.service === "none" ? "" : (he
    ? label(SERVICE, opts.service, true)
    : label(SERVICE, opts.service, false));
  const cover = he
    ? `שלום, מצורפים קורות החיים שלי${opts.role ? ` למשרת ${opts.role}` : ""}. אשמח לשיחה קצרה.`
    : `Hello, please find my resume${opts.role ? ` for the ${opts.role} role` : ""}. I would welcome a short call.`;

  return {
    name: opts.name,
    title: role,
    summary,
    motto: fact ? sentence(fact) : "",
    skills: pickedSkills.join(", "),
    tools: toolSkills.filter((t) => !pickedSkills.includes(t)).join(", "),
    achievements: achBlock,
    links: "",
    cover,
    jobs: [{ role: "", company: "", dates: "", bullets: bullets.join("\n") }],
  };
}

export function CvBuilder() {
  const { locale } = useLanguage();
  const he = locale === "he";
  const [phase, setPhase] = useState<"intake" | "edit">("intake");
  const [lang, setLang] = useState<"he" | "en">("he");
  const [photoOn, setPhotoOn] = useState(false);
  const [styleId, setStyleId] = useState("clean");
  const [fields, setFields] = useState<string[]>([]);
  const [strengths, setStrengths] = useState<string[]>([]);
  const [level, setLevel] = useState("mid");
  const [goal, setGoal] = useState<"specific" | "general">("specific");
  const [service, setService] = useState("none");
  const [eduLevel, setEduLevel] = useState("course");
  const [tools, setTools] = useState<string[]>([]);
  const [skillIds, setSkillIds] = useState<string[]>([]);
  const [achTypes, setAchTypes] = useState<string[]>([]);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [certs, setCerts] = useState("");
  const [achievement, setAchievement] = useState("");
  const [role, setRole] = useState("");
  const [fact, setFact] = useState("");
  const [nameIn, setNameIn] = useState("");
  const [cv, setCv] = useState<Cv>(empty);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [step, setStep] = useState(0);

  useEffect(() => { setCv(load()); setReady(true); }, []);
  useEffect(() => { if (ready) localStorage.setItem("tanami-cv", JSON.stringify(cv)); }, [cv, ready]);

  const style = STYLES.find((s) => s.id === styleId) || STYLES[0];
  const rtl = lang === "he";
  const set = (k: keyof Cv, v: string) => setCv((p) => ({ ...p, [k]: v }));
  const fileName = useMemo(() => `${(cv.name || "cv").replace(/\s+/g, "_")}_${rtl ? "cv" : "resume"}.pdf`, [cv.name, rtl]);

  function toggle(list: string[], id: string, setter: (v: string[]) => void) {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }
  function generate() {
    const next = build({ he: rtl, fields, strengths, level, goal, role, fact, name: nameIn, service, eduLevel, tools, certs, achievement, skillIds, achTypes, platforms });
    setCv((p) => ({
      ...empty,
      ...next,
      phone: p.phone, email: p.email, city: p.city,
      linkedin: p.linkedin, website: p.website, github: p.github,
      languages: p.languages, certs: p.certs,
      projects: p.projects, extra: p.extra, photo: p.photo,
      edu: p.edu,
    }));
    setPhase("edit");
    setStep(0);
    setTab("edit");
  }
  function share(kind: "wa" | "mail" | "native") {
    const text = `${rtl ? "קורות חיים" : "Resume"}: ${cv.name} — ${cv.title}`;
    if (kind === "wa") window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    if (kind === "mail") window.location.href = `mailto:?subject=${encodeURIComponent(fileName)}&body=${encodeURIComponent(text + "\n\n" + cv.cover)}`;
    if (kind === "native" && navigator.share) navigator.share({ title: fileName, text }).catch(() => {});
  }
  function saveCopy() {
    localStorage.setItem("tanami-cv-saved", JSON.stringify(cv));
    alert(he ? "העותק נשמר." : "Copy saved.");
  }
  function loadCopy() {
    const raw = localStorage.getItem("tanami-cv-saved");
    if (!raw) { alert(he ? "אין עותק שמור." : "No saved copy."); return; }
    try { setCv({ ...empty, ...JSON.parse(raw) }); } catch { alert(he ? "העותק פגום." : "Copy is invalid."); }
  }
  async function downloadPdf() {
    const wrap = document.getElementById("cv-wrap");
    if (wrap) wrap.classList.remove("hidden");
    const sheet = document.getElementById("cv-sheet");
    if (!sheet) { alert("sheet missing"); return; }
    const imgs = Array.from(sheet.querySelectorAll("img"));
    await Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((r) => { img.onload = img.onerror = r; })));
    await new Promise((r) => setTimeout(r, 200));
    try {
      const { domToJpeg } = await import("modern-screenshot");
      const { jsPDF } = await import("jspdf");
      const imgData = await domToJpeg(sheet, { scale: 2, backgroundColor: "#ffffff" });
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const img = new Image();
      img.src = imgData;
      await new Promise((r) => { img.onload = r; });
      const imgH = (img.height * pageW) / img.width;
      if (imgH <= pageH * 1.15) {
        const scale = Math.min(1, pageH / imgH);
        const finalH = imgH * scale;
        const finalW = pageW * scale;
        const offsetX = (pageW - finalW) / 2;
        pdf.addImage(imgData, "JPEG", offsetX, 0, finalW, finalH);
      } else {
        let y = 0;
        while (y < imgH - 10) {
          if (y > 0) pdf.addPage();
          pdf.addImage(imgData, "JPEG", 0, -y, pageW, imgH);
          y += pageH;
        }
      }
      pdf.save(fileName);
    } catch (e) {
      alert("PDF error: " + String(e));
    }
    if (wrap && window.innerWidth < 1024) wrap.classList.add("hidden");
  }

  const fieldCls = "w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-3 text-base sm:text-sm";
  const on = (active: boolean) => `rounded-full border px-3 py-1.5 text-xs font-medium ${active ? "border-blue-600 bg-blue-600 text-white" : "text-slate-200"}`;

  if (phase === "intake") {
    return (
      <div className="mx-auto max-w-2xl px-3 py-6 sm:px-6">
        <h1 className="text-2xl font-bold text-white">{he ? "התאמה לפני קורות החיים" : "Match before the resume"}</h1>
        <p className="mt-1 text-sm text-slate-300">
          {he ? "בחרו כמה אפשרויות בכל שאלה. הכחול = נבחר. אפשר גם להוסיף בכתב. בסוף נבנה טיוטה אישית, לא תבנית אחידה." : "Pick several options in each question. Blue = selected. You can also type. At the end we build a personal draft, not one shared template."}
        </p>

        <section className="mt-5 rounded-xl border bg-slate-900/90 p-4">
          <p className="text-sm font-semibold">{he ? "1. שפה ותמונה" : "1. Language and photo"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => setLang("he")} className={on(lang === "he")}>{he ? "עברית" : "Hebrew"}</button>
            <button type="button" onClick={() => setLang("en")} className={on(lang === "en")}>English</button>
            <button type="button" onClick={() => setPhotoOn(true)} className={on(photoOn)}>{he ? "עם תמונה" : "With photo"}</button>
            <button type="button" onClick={() => setPhotoOn(false)} className={on(!photoOn)}>{he ? "בלי תמונה" : "No photo"}</button>
          </div>
          <p className="mt-3 text-sm font-semibold">{he ? "סגנון תצוגה" : "Look"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {STYLES.map((s) => <button key={s.id} type="button" onClick={() => setStyleId(s.id)} className={on(styleId === s.id)}>{he ? s.he : s.en}</button>)}
          </div>
        </section>

        <section className="mt-3 rounded-xl border bg-slate-900/90 p-4">
          <p className="text-sm font-semibold">{he ? "2. תחומים — אפשר כמה" : "2. Fields — pick several"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {FIELDS.map((f) => <button key={f.id} type="button" onClick={() => toggle(fields, f.id, setFields)} className={on(fields.includes(f.id))}>{he ? f.he : f.en}</button>)}
          </div>
        </section>

        <section className="mt-3 rounded-xl border bg-slate-900/90 p-4">
          <p className="text-sm font-semibold">{he ? "מיומנויות — רק מה שתסמנו יופיע" : "Skills — only what you mark appears"}</p>
          <p className="mt-1 text-xs text-slate-500">{he ? "סמנו רק מה שאתם באמת יודעים. לא מסומן = לא במסמך." : "Mark only what you really know. Unmarked = not on the document."}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SKILLS_PICK.map((s) => <button key={s.id} type="button" onClick={() => toggle(skillIds, s.id, setSkillIds)} className={on(skillIds.includes(s.id))}>{he ? s.he : s.en}</button>)}
          </div>
        </section>

        <section className="mt-3 rounded-xl border bg-slate-900/90 p-4">
          <p className="text-sm font-semibold">{he ? "הישגים — אפשר כמה, ואז משפט שלכם" : "Achievements — pick several, then your sentence"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ACH_TYPES.map((a) => <button key={a.id} type="button" onClick={() => toggle(achTypes, a.id, setAchTypes)} className={on(achTypes.includes(a.id))}>{he ? a.he : a.en}</button>)}
          </div>
        </section>

        <section className="mt-3 rounded-xl border bg-slate-900/90 p-4">
          <p className="text-sm font-semibold">{he ? "פלטפורמות וקישורים — אפשר כמה" : "Platforms and links — pick several"}</p>
          <p className="mt-1 text-xs text-slate-500">{he ? "אחרי הטיוטה תדביקו את הקישור עצמו." : "After the draft, paste the actual link."}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PLATFORMS.map((p) => <button key={p.id} type="button" onClick={() => toggle(platforms, p.id, setPlatforms)} className={on(platforms.includes(p.id))}>{he ? p.he : p.en}</button>)}
          </div>
        </section>

        <section className="mt-3 rounded-xl border bg-slate-900/90 p-4">
          <p className="text-sm font-semibold">{he ? "איך להציג את עצמך — אפשר כמה" : "How to present yourself — pick several"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {STRENGTHS.map((s) => <button key={s.id} type="button" onClick={() => toggle(strengths, s.id, setStrengths)} className={on(strengths.includes(s.id))}>{he ? s.he : s.en}</button>)}
          </div>
        </section>

        <section className="mt-3 rounded-xl border bg-slate-900/90 p-4">
          <p className="text-sm font-semibold">{he ? "4. ניסיון ומטרה" : "4. Experience and goal"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {LEVELS.map((l) => <button key={l.id} type="button" onClick={() => setLevel(l.id)} className={on(level === l.id)}>{he ? l.he : l.en}</button>)}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => setGoal("specific")} className={on(goal === "specific")}>{he ? "משרה ספציפית" : "Specific role"}</button>
            <button type="button" onClick={() => setGoal("general")} className={on(goal === "general")}>{he ? "חיפוש כללי" : "General search"}</button>
          </div>
        </section>

        <section className="mt-3 rounded-xl border bg-slate-900/90 p-4">
          <p className="text-sm font-semibold">{he ? "5. פרטים אישיים — מייחדים את המסמך" : "5. Personal details — make it yours"}</p>
          <div className="mt-2 grid gap-2">
            <input className={fieldCls} placeholder={he ? "שם מלא" : "Full name"} value={nameIn} onChange={(e) => setNameIn(e.target.value)} />
            <input className={fieldCls} placeholder={he ? "תפקיד מבוקש (או השאירו ריק)" : "Target role (or leave empty)"} value={role} onChange={(e) => setRole(e.target.value)} />
            <textarea className={fieldCls} rows={2} placeholder={he ? "משפט אחד עליכם" : "One sentence about you"} value={fact} onChange={(e) => setFact(e.target.value)} />
            <textarea className={fieldCls} rows={2} placeholder={he ? "הישג אחד: מה עשיתם ומה יצא מזה" : "One achievement: what you did and the result"} value={achievement} onChange={(e) => setAchievement(e.target.value)} />
            <textarea className={fieldCls} rows={2} placeholder={he ? "תעודות / רישיונות" : "Certificates / licenses"} value={certs} onChange={(e) => setCerts(e.target.value)} />
          </div>
          <p className="mt-3 text-sm font-semibold">{he ? "כלים שאתם יודעים — אפשר כמה" : "Tools you know — pick several"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {TOOLS.map((t) => <button key={t.id} type="button" onClick={() => toggle(tools, t.id, setTools)} className={on(tools.includes(t.id))}>{he ? t.he : t.en}</button>)}
          </div>
          <p className="mt-3 text-sm font-semibold">{he ? "השכלה ושירות" : "Education and service"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {EDU_LEVEL.map((e) => <button key={e.id} type="button" onClick={() => setEduLevel(e.id)} className={on(eduLevel === e.id)}>{he ? e.he : e.en}</button>)}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {SERVICE.map((s) => <button key={s.id} type="button" onClick={() => setService(s.id)} className={on(service === s.id)}>{he ? s.he : s.en}</button>)}
          </div>
        </section>

        <button type="button" onClick={generate} className="mt-4 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white">
          {he ? "בנה טיוטה אישית" : "Build my draft"}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-8">
      <style>{`@page{margin:14mm}@media print{header,footer,.no-print{display:none!important}#cv-wrap{display:block!important}#cv-sheet{display:block!important;box-shadow:none!important;border:0!important;font-family:var(--font-heebo),Arial,sans-serif!important}#cv-sheet img{display:block!important;width:80px!important;height:80px!important;-webkit-print-color-adjust:exact;print-color-adjust:exact;visibility:visible!important}#cv-sheet section{border-top:1px solid #e2e8f0;padding-top:12px;margin-top:14px}}`}</style>
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-white">{he ? "קורות חיים" : "Resume"}</h1>
        <button type="button" onClick={() => setPhase("intake")} className="rounded-lg border px-3 py-2 text-sm">{he ? "חזרה לשאלון" : "Back to questions"}</button>
      </div>
      <p className="no-print mt-1 text-sm text-slate-300">{he ? "הטיוטה נבנתה לפי הבחירות. ערכו ידנית מה שצריך." : "The draft was built from your choices. Edit what you need."}</p>

      <div className="no-print mt-4 grid grid-cols-3 gap-2 lg:hidden">
        {[he ? "פרטים" : "Details", he ? "ניסיון" : "Work", he ? "תצוגה" : "Preview"].map((label, i) => (
          <button key={label} type="button" onClick={() => { setStep(i); setTab(i === 2 ? "preview" : "edit"); }} className={`min-h-11 rounded-lg py-2 text-sm font-semibold ${step === i ? "bg-blue-600 text-white" : "border"}`}>{label}</button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className={`no-print space-y-3 ${tab === "preview" ? "hidden lg:block" : ""}`}>
          <div className={`rounded-xl border bg-slate-900/90 p-3 ${step === 1 ? "hidden lg:block" : ""}`}>
            <p className="text-xs font-semibold text-slate-500">{he ? "פרטים" : "Details"}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input className={fieldCls} placeholder={he ? "שם מלא" : "Full name"} value={cv.name} onChange={(e) => set("name", e.target.value)} />
              <input className={fieldCls} placeholder={he ? "תפקיד מבוקש" : "Target role"} value={cv.title} onChange={(e) => set("title", e.target.value)} />
              <input className={fieldCls} placeholder={he ? "טלפון" : "Phone"} value={cv.phone} onChange={(e) => set("phone", e.target.value)} />
              <input className={fieldCls} placeholder={he ? "עיר" : "City"} value={cv.city} onChange={(e) => set("city", e.target.value)} />
              <input className={`${fieldCls} col-span-2`} placeholder="Email" value={cv.email} onChange={(e) => set("email", e.target.value)} />
              <input className={`${fieldCls} col-span-2`} placeholder="LinkedIn" value={cv.linkedin} onChange={(e) => set("linkedin", e.target.value)} />
              <input className={`${fieldCls} col-span-2`} placeholder={he ? "אתר אישי" : "Personal site"} value={cv.website} onChange={(e) => set("website", e.target.value)} />
              <input className={`${fieldCls} col-span-2`} placeholder="GitHub" value={cv.github} onChange={(e) => set("github", e.target.value)} />
              <textarea className={`${fieldCls} col-span-2`} rows={2} placeholder={he ? "קישורים נוספים: תיק עבודות, וואטסאפ, אחר" : "More links: portfolio, WhatsApp, other"} value={cv.links} onChange={(e) => set("links", e.target.value)} />
            </div>
            {photoOn && (
              <label className="mt-2 block text-xs text-slate-300">
                {he ? "תמונה" : "Photo"}
                <input type="file" accept="image/*" className="mt-1 block w-full text-xs" onChange={(e) => {
                  const file = e.target.files?.[0]; if (!file) return;
                  const r = new FileReader(); r.onload = () => set("photo", String(r.result || "")); r.readAsDataURL(file);
                }} />
              </label>
            )}
          </div>
          <label className={`block rounded-xl border bg-slate-900/90 p-3 ${step === 1 ? "hidden lg:block" : ""}`}>
            <span className="text-xs font-semibold text-slate-500">{he ? "מסר אישי — מה שחשוב שיידעו עליכם" : "Personal note — what matters about you"}</span>
            <textarea className={`${fieldCls} mt-2`} rows={2} value={cv.motto} onChange={(e) => set("motto", e.target.value)} />
          </label>
          <label className={`block rounded-xl border bg-slate-900/90 p-3 ${step === 1 ? "hidden lg:block" : ""}`}>
            <span className="text-xs font-semibold text-slate-500">{he ? "תקציר — נבנה לפי הבחירות" : "Summary — built from your choices"}</span>
            <textarea className={`${fieldCls} mt-2`} rows={4} value={cv.summary} onChange={(e) => set("summary", e.target.value)} />
          </label>
          <label className={`block rounded-xl border bg-slate-900/90 p-3 ${step === 1 ? "hidden lg:block" : ""}`}>
            <span className="text-xs font-semibold text-slate-500">{he ? "מיומנויות" : "Skills"}</span>
            <textarea className={`${fieldCls} mt-2`} rows={2} value={cv.skills} onChange={(e) => set("skills", e.target.value)} />
          </label>
          <label className={`block rounded-xl border bg-slate-900/90 p-3 ${step === 1 ? "hidden lg:block" : ""}`}>
            <span className="text-xs font-semibold text-slate-500">{he ? "כלים" : "Tools"}</span>
            <textarea className={`${fieldCls} mt-2`} rows={2} value={cv.tools} onChange={(e) => set("tools", e.target.value)} />
          </label>
          <label className={`block rounded-xl border bg-slate-900/90 p-3 ${step === 1 ? "hidden lg:block" : ""}`}>
            <span className="text-xs font-semibold text-slate-500">{he ? "הישגים" : "Achievements"}</span>
            <textarea className={`${fieldCls} mt-2`} rows={2} value={cv.achievements} onChange={(e) => set("achievements", e.target.value)} />
          </label>
          <div className={`rounded-xl border bg-slate-900/90 p-3 ${step === 0 ? "hidden lg:block" : ""}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{he ? "ניסיון" : "Experience"}</span>
              <button type="button" className="text-xs text-blue-700" onClick={() => setCv((p) => ({ ...p, jobs: [...p.jobs, { role: "", company: "", dates: "", bullets: "" }] }))}>{he ? "+ תפקיד" : "+ role"}</button>
            </div>
            {cv.jobs.map((j, i) => (
              <div key={i} className="mt-2 grid gap-2 rounded-lg bg-slate-950/80 p-2">
                <input className={fieldCls} placeholder={he ? "תפקיד" : "Role"} value={j.role} onChange={(e) => setCv((p) => ({ ...p, jobs: p.jobs.map((x, n) => n === i ? { ...x, role: e.target.value } : x) }))} />
                <div className="grid grid-cols-2 gap-2">
                  <input className={fieldCls} placeholder={he ? "מקום" : "Place"} value={j.company} onChange={(e) => setCv((p) => ({ ...p, jobs: p.jobs.map((x, n) => n === i ? { ...x, company: e.target.value } : x) }))} />
                  <input className={fieldCls} placeholder={he ? "תאריכים" : "Dates"} value={j.dates} onChange={(e) => setCv((p) => ({ ...p, jobs: p.jobs.map((x, n) => n === i ? { ...x, dates: e.target.value } : x) }))} />
                </div>
                <textarea className={fieldCls} rows={3} placeholder={he ? "הישג בכל שורה" : "One result per line"} value={j.bullets} onChange={(e) => setCv((p) => ({ ...p, jobs: p.jobs.map((x, n) => n === i ? { ...x, bullets: e.target.value } : x) }))} />
              </div>
            ))}
          </div>
          <div className={`rounded-xl border bg-slate-900/90 p-3 ${step === 0 ? "hidden lg:block" : ""}`}>
            <span className="text-xs font-semibold text-slate-500">{he ? "השכלה ושפות" : "Education and languages"}</span>
            {cv.edu.map((ed, i) => (
              <div key={i} className="mt-2 grid gap-2 rounded-lg bg-slate-950/80 p-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">{he ? "השכלה" : "Education"} {i + 1}</span>
                  <span className="flex gap-2">
                    <button type="button" aria-label={he ? "שכפול" : "Duplicate"} onClick={() => setCv((p) => ({ ...p, edu: [...p.edu, { degree: "", school: "", dates: "" }] }))} className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-blue-300 bg-blue-50 text-xl font-bold text-blue-700">+</button>
                    {cv.edu.length > 1 && <button type="button" aria-label={he ? "מחיקה" : "Delete"} onClick={() => setCv((p) => ({ ...p, edu: p.edu.filter((_, n) => n !== i) }))} className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-red-300 bg-red-50 text-xl font-bold text-red-600">×</button>}
                  </span>
                </div>
                <input className={fieldCls} placeholder={he ? "תואר / תעודה" : "Degree"} value={ed.degree} onChange={(e) => setCv((p) => ({ ...p, edu: p.edu.map((x, n) => n === i ? { ...x, degree: e.target.value } : x) }))} />
                <div className="grid grid-cols-2 gap-2">
                  <input className={fieldCls} placeholder={he ? "מוסד" : "School"} value={ed.school} onChange={(e) => setCv((p) => ({ ...p, edu: p.edu.map((x, n) => n === i ? { ...x, school: e.target.value } : x) }))} />
                  <input className={fieldCls} placeholder={he ? "שנים" : "Years"} value={ed.dates} onChange={(e) => setCv((p) => ({ ...p, edu: p.edu.map((x, n) => n === i ? { ...x, dates: e.target.value } : x) }))} />
                </div>
              </div>
            ))}
            {([
              ["languages", he ? "שפה" : "Language"],
              ["certs", he ? "תעודה" : "Certificate"],
              ["projects", he ? "פרויקט" : "Project"],
              ["service", he ? "שירות" : "Service"],
              ["extra", he ? "אחר" : "Other"],
            ] as const).map(([key, label]) => {
              const list = Array.isArray(cv[key]) ? (cv[key] as string[]) : [""];
              return (
                <div key={key} className="mt-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">{label}</span>
                    <button type="button" aria-label={he ? "שכפול" : "Duplicate"} onClick={() => setCv((p) => ({ ...p, [key]: [...(Array.isArray(p[key]) ? p[key] as string[] : [""]), ""] }))} className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-blue-300 bg-blue-50 text-xl font-bold text-blue-700">+</button>
                  </div>
                  {list.map((val, i) => (
                    <div key={i} className="mt-1 flex items-center gap-2">
                      <input className={fieldCls} placeholder={label} value={val} onChange={(e) => setCv((p) => ({ ...p, [key]: (Array.isArray(p[key]) ? p[key] as string[] : [""]).map((x, n) => n === i ? e.target.value : x) }))} />
                      {list.length > 1 && <button type="button" aria-label={he ? "מחיקה" : "Delete"} onClick={() => setCv((p) => ({ ...p, [key]: (Array.isArray(p[key]) ? p[key] as string[] : [""]).filter((_, n) => n !== i) }))} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-red-300 bg-red-50 text-xl font-bold text-red-600">×</button>}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          <label className={`block rounded-xl border bg-slate-900/90 p-3 ${step === 0 ? "hidden lg:block" : ""}`}>
            <span className="text-xs font-semibold text-slate-500">{he ? "מכתב קצר" : "Short note"}</span>
            <textarea className={`${fieldCls} mt-2`} rows={3} value={cv.cover} onChange={(e) => set("cover", e.target.value)} />
          </label>
          <div className="sticky bottom-3 flex flex-wrap gap-2 rounded-xl border bg-slate-900/90 p-2 shadow-sm">
            <button type="button" onClick={() => { setStep((s) => Math.min(2, s + 1)); setTab(step >= 1 ? "preview" : "edit"); }} className="rounded-lg border px-4 py-3 text-sm font-semibold lg:hidden">{he ? "הבא" : "Next"}</button>
            <button type="button" onClick={downloadPdf} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">PDF</button>
            <button type="button" onClick={saveCopy} className="rounded-lg border px-3 py-2 text-sm">{he ? "שמור עותק" : "Save copy"}</button>
            <button type="button" onClick={loadCopy} className="rounded-lg border px-3 py-2 text-sm">{he ? "טען עותק" : "Load copy"}</button>
            <button type="button" onClick={() => share("wa")} className="rounded-lg border px-3 py-2 text-sm">WhatsApp</button>
            <button type="button" onClick={() => share("mail")} className="rounded-lg border px-3 py-2 text-sm">{he ? "מייל" : "Email"}</button>
            <button type="button" onClick={() => share("native")} className="rounded-lg border px-3 py-2 text-sm">{he ? "שיתוף" : "Share"}</button>
          </div>
        </div>

        <div id="cv-wrap" className={tab === "edit" ? "hidden lg:block" : ""}>
          <article id="cv-sheet" dir={rtl ? "rtl" : "ltr"} className="mx-auto min-h-[720px] max-w-[720px] rounded-xl border bg-slate-900/90 p-6 shadow-sm sm:p-8" style={{ borderTop: `6px solid ${style.accent}` }}>
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold" style={{ color: style.accent }}>{cv.name || (rtl ? "שם מלא" : "Full name")}</h2>
                <p className="mt-1 font-medium text-slate-200">{cv.title || (rtl ? "תפקיד מבוקש" : "Target role")}</p>
                <p className="mt-2 text-xs leading-5 text-slate-300">{[cv.phone, cv.email, cv.city, cv.linkedin, cv.website, cv.github].filter(Boolean).join("  ·  ")}</p>
                {cv.links && <p className="mt-1 text-xs text-slate-300">{cv.links}</p>}
              </div>
              {photoOn && cv.photo ? <img src={cv.photo} alt="" width={80} height={80} className="h-20 w-20 rounded-lg object-cover" style={{display:"block"}} /> : null}
            </header>
            {cv.summary && <section className="mt-6 border-t border-slate-700/80 pt-4"><h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: style.accent }}>{rtl ? "תקציר מקצועי" : "Professional summary"}</h3><p className="mt-1 text-sm leading-6 text-slate-100">{cv.summary}</p></section>}
            {cv.achievements && <section className="mt-5 border-t border-slate-700/80 pt-3"><h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: style.accent }}>{rtl ? "הישגים" : "Achievements"}</h3><p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-100">{cv.achievements}</p></section>}
            {cv.skills && <section className="mt-5 border-t border-slate-700/80 pt-3"><h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: style.accent }}>{rtl ? "מיומנויות" : "Skills"}</h3><div className="mt-2 flex flex-wrap gap-2">{cv.skills.split(/[,،]/).filter(Boolean).map((s) => <span key={s} className="rounded-full bg-slate-800/80 px-2.5 py-1 text-xs">{s.trim()}</span>)}</div></section>}
            {cv.tools && <section className="mt-5 border-t border-slate-700/80 pt-3"><h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: style.accent }}>{rtl ? "כלים" : "Tools"}</h3><div className="mt-2 flex flex-wrap gap-2">{cv.tools.split(/[,،]/).filter(Boolean).map((s) => <span key={s} className="rounded-full bg-slate-800/80 px-2.5 py-1 text-xs">{s.trim()}</span>)}</div></section>}
            <section className="mt-5 border-t border-slate-700/80 pt-3">
              <h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: style.accent }}>{rtl ? "ניסיון תעסוקתי" : "Experience"}</h3>
              {cv.jobs.filter((j) => j.role || j.company || j.bullets).map((j, i) => (
                <div key={i} className="mt-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-white">{j.role}{j.company ? ` · ${j.company}` : ""}</p>
                    <p className="text-xs text-slate-500">{j.dates}</p>
                  </div>
                  <ul className="mt-1 list-disc space-y-0.5 ps-5 text-sm text-slate-100">{j.bullets.split("\n").filter(Boolean).map((b, n) => <li key={n}>{b}</li>)}</ul>
                </div>
              ))}
            </section>
            {cv.edu.some((e) => e.degree || e.school) && (
              <section className="mt-5 border-t border-slate-700/80 pt-3">
                <h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: style.accent }}>{rtl ? "השכלה" : "Education"}</h3>
                {cv.edu.filter((e) => e.degree || e.school).map((e, i) => <p key={i} className="mt-2 text-sm">{e.degree}{e.school ? ` · ${e.school}` : ""} <span className="text-slate-500">{e.dates}</span></p>)}
              </section>
            )}
            {(cv.languages.some(Boolean) || cv.certs.some(Boolean) || cv.projects.some(Boolean) || cv.service.some(Boolean) || cv.extra.some(Boolean)) && (
              <section className="mt-5 border-t border-slate-700/80 pt-3">
                <h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: style.accent }}>{rtl ? "נוסף" : "Additional"}</h3>
                {[["שפות", "Languages", cv.languages], ["תעודות", "Certificates", cv.certs], ["פרויקטים", "Projects", cv.projects], ["שירות", "Service", cv.service], ["אחר", "Other", cv.extra]].filter(([, , v]) => (v as string[]).some(Boolean)).map(([heL, enL, v]) => (
                  <div key={String(heL)} className="mt-2">
                    <p className="text-xs text-slate-500">{rtl ? heL : enL}</p>
                    <div className="mt-1 flex flex-wrap gap-2">{(v as string[]).filter(Boolean).map((s) => <span key={s} className="rounded-full bg-slate-800/80 px-2.5 py-1 text-xs">{s}</span>)}</div>
                  </div>
                ))}
              </section>
            )}
            {cv.motto && (
              <section className="mt-6 border-t border-slate-700/80 pt-4 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{rtl ? "מסר אישי" : "Personal note"}</p>
                <p className="mt-1 text-sm italic leading-6 text-slate-200">{cv.motto}</p>
              </section>
            )}
          </article>
          <p className="no-print mt-2 text-center text-[11px] text-slate-400">{he ? "בהדפסה בחרו Save as PDF ובטלו כותרות דפדפן." : "In print, choose Save as PDF and turn off browser headers."}</p>
        </div>
      </div>
    </div>
  );
}
