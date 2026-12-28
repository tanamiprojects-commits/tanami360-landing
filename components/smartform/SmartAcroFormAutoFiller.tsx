"use client";

import React, { useEffect, useState } from "react";
import { PDFDocument, PDFTextField, PDFCheckBox } from "pdf-lib";
import {
  FileCheck2, Sparkles, Save, Download, UserCheck, ShieldCheck, Wand2,
} from "lucide-react";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";

interface AutoFillProfile {
  fullName: string;
  idNumber: string;
  phone: string;
  email: string;
  address: string;
  businessNumber: string;
}

interface DetectedPdfField {
  name: string;
  type: "text" | "checkbox";
  value: string;
  checked: boolean;
}

const LOCAL_PROFILE_KEY = "tanami_smartform_autofill_v1";

export function SmartAcroFormAutoFiller() {
  const [profile, setProfile] = useState<AutoFillProfile>({
    fullName: "",
    idNumber: "",
    phone: "",
    email: "",
    address: "",
    businessNumber: "",
  });
  const [profileSavedBadge, setProfileSavedBadge] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [fields, setFields] = useState<DetectedPdfField[]>([]);
  const [scanMsg, setScanMsg] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
      if (raw) setProfile(JSON.parse(raw));
    } catch {}
    fetch("/api/user/workspace")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.workspace?.smartformAutoFillProfile) {
          setProfile(d.workspace.smartformAutoFillProfile);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = () => {
    playSensoryCue("success");
    try {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
    } catch {}
    fetch("/api/user/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspace: { smartformAutoFillProfile: profile } }),
    }).catch(() => {});
    setProfileSavedBadge(true);
    setTimeout(() => setProfileSavedBadge(false), 2200);
  };

  const handleInspectPdfFields = async (file: File) => {
    try {
      playSensoryCue("start");
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const form = doc.getForm();
      const rawFields = form.getFields();
      const detected: DetectedPdfField[] = [];

      rawFields.forEach((f) => {
        const name = f.getName();
        if (f instanceof PDFTextField) {
          detected.push({ name, type: "text", value: f.getText() || "", checked: false });
        } else if (f instanceof PDFCheckBox) {
          detected.push({ name, type: "checkbox", value: "", checked: f.isChecked() });
        }
      });

      setPdfFile(file);
      setFields(detected);
      if (detected.length === 0) {
        setScanMsg("הקובץ נטען (PDF שטוח ללא שדות AcroForm מובנים — למילוי חופשי השתמש בכפתור למעלה).");
      } else {
        setScanMsg(`זוהו אוטומטית ${detected.length} שדות טופס אינטראקטיביים בתוך הקובץ!`);
      }
      playSensoryCue("success");
    } catch {
      playSensoryCue("error");
      setScanMsg("לא ניתן לקרוא שדות מקובץ זה (ייתכן שהוא מוגן סיסמה).");
    }
  };

  const applySmartAutoFill = () => {
    if (fields.length === 0) {
      playSensoryCue("error");
      return;
    }
    playSensoryCue("start");
    const updated = fields.map((f) => {
      if (f.type !== "text") return f;
      const key = f.name.toLowerCase();
      if (key.includes("name") || key.includes("שם")) return { ...f, value: profile.fullName || f.value };
      if (key.includes("id") || key.includes("tz") || key.includes("זהות")) return { ...f, value: profile.idNumber || f.value };
      if (key.includes("phone") || key.includes("tel") || key.includes("טלפון") || key.includes("נייד")) return { ...f, value: profile.phone || f.value };
      if (key.includes("mail") || key.includes("דוא")) return { ...f, value: profile.email || f.value };
      if (key.includes("addr") || key.includes("city") || key.includes("כתובת") || key.includes("עיר")) return { ...f, value: profile.address || f.value };
      if (key.includes("vat") || key.includes("tax") || key.includes("עוסק") || key.includes("ח.פ")) return { ...f, value: profile.businessNumber || f.value };
      return f;
    });
    setFields(updated);
    playSensoryCue("success");
  };

  const exportFilledPdf = async () => {
    if (!pdfFile) return;
    try {
      playSensoryCue("start");
      const buf = await pdfFile.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const form = doc.getForm();

      fields.forEach((item) => {
        try {
          if (item.type === "text") {
            const tf = form.getTextField(item.name);
            tf.setText(item.value);
          } else if (item.type === "checkbox") {
            const cb = form.getCheckBox(item.name);
            if (item.checked) cb.check();
            else cb.uncheck();
          }
        } catch {}
      });

      const bytes = await doc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${pdfFile.name.replace(/\.pdf$/i, "")}_AutoFilled_Tanami360.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      playSensoryCue("success");
    } catch {
      playSensoryCue("error");
    }
  };

  return (
    <div dir="rtl" className="mt-8 rounded-2xl border border-sky-500/30 bg-slate-950/90 p-5 space-y-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            SmartForm Enterprise • זיהוי שדות אוטומטי וסנכרון פרופיל לענן
          </div>
          <h3 className="text-base font-extrabold text-white mt-0.5">
            מילוי אוטומטי לטפסי PDF אינטראקטיביים (AcroForm Auto-Detector)
          </h3>
        </div>
        <button
          type="button"
          onClick={handleSaveProfile}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{profileSavedBadge ? "הפרופיל נשמר וסונכרן לענן ✓" : "שמור פרופיל מילוי אוטומטי"}</span>
        </button>
      </div>

      {/* כספת פרטי מילוי אוטומטי */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <input
          type="text"
          value={profile.fullName}
          onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
          placeholder="שם מלא (למילוי אוטומטי)"
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        />
        <input
          type="text"
          value={profile.idNumber}
          onChange={(e) => setProfile({ ...profile, idNumber: e.target.value })}
          placeholder="מספר תעודת זהות (9 ספרות)"
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        />
        <input
          type="text"
          value={profile.phone}
          onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          placeholder="טלפון נייד"
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        />
        <input
          type="email"
          value={profile.email}
          onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          placeholder="דוא״ל"
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        />
        <input
          type="text"
          value={profile.address}
          onChange={(e) => setProfile({ ...profile, address: e.target.value })}
          placeholder="כתובת מגורים / עסק מלאה"
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        />
        <input
          type="text"
          value={profile.businessNumber}
          onChange={(e) => setProfile({ ...profile, businessNumber: e.target.value })}
          placeholder="מספר עוסק פטור / מורשה / ח.פ"
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        />
      </div>

      {/* העלאת טופס PDF לזיהוי שדות אוטומטי */}
      <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-900/70 p-4 text-xs font-bold text-white cursor-pointer">
        <FileCheck2 className="h-4 w-4 text-sky-400" />
        <span>{pdfFile ? `קובץ נסרק: ${pdfFile.name}` : "בחר טופס PDF ממשלתי / ארגוני לזיהוי שדות אוטומטי"}</span>
        <input
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleInspectPdfFields(f); }}
        />
      </label>

      {scanMsg && <div className="text-xs font-semibold text-sky-300">{scanMsg}</div>}

      {fields.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-emerald-400" />
              שדות שזוהו בטופס ({fields.length}):
            </span>
            <button
              type="button"
              onClick={applySmartAutoFill}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>מלא אוטומטית מהפרופיל שלי</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {fields.map((f, idx) => (
              <div key={f.name} className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 p-2.5">
                <span className="text-[11px] font-mono text-slate-400 truncate w-1/3" title={f.name}>{f.name}</span>
                {f.type === "text" ? (
                  <input
                    type="text"
                    value={f.value}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFields((prev) => prev.map((it, i) => (i === idx ? { ...it, value: val } : it)));
                    }}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
                  />
                ) : (
                  <input
                    type="checkbox"
                    checked={f.checked}
                    onChange={(e) => {
                      const chk = e.target.checked;
                      setFields((prev) => prev.map((it, i) => (i === idx ? { ...it, checked: chk } : it)));
                    }}
                    className="h-4 w-4 accent-sky-500"
                  />
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={exportFilledPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-xs font-black text-white"
          >
            <Download className="h-4 w-4" />
            <span>הורד PDF ממולא ומוכן להגשה</span>
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        <span>הזרקת הנתונים לתוך שדות ה-PDF מתבצעת 100% בדפדפן — פרטיך האישיים נשארים בשליטתך המלאה.</span>
      </div>
    </div>
  );
}