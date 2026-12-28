"use client";

import React, { useEffect, useMemo, useState } from "react";
import JSZip from "jszip";
import { playSensoryCue } from "@/lib/tanami/sensory-engine";
import Link from "next/link";
import {
  ShieldCheck,
  HardDrive,
  FolderSearch,
  Copy,
  Check,
  Download,
  Trash2,
  FileCheck2,
  Terminal,
  Clock,
  Layers,
  Plus,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

export interface BackupAuditEntry {
  id: string;
  createdAt: string;
  mode: "admin" | "user" | "public";
  targetPath: string;
  preset: string;
  fileCount: number;
  totalSizeKb: number;
  note: string;
}

export interface BackupProfile {
  id: string;
  name: string;
  sourcePath: string;
  targetPath: string;
  preset: "full-brand" | "docs-pdf" | "media-images" | "custom";
  customExtensions: string;
  keepLastCount: number;
  scheduleFreq: "once" | "daily" | "weekly" | "monthly";
  scheduleTime: string;
  scheduleDayOrDate: string;
  selectedForBundle: boolean;
}

interface ScannedFileItem {
  rawFile: File;
  id: string;
  name: string;
  relativePath: string;
  size: number;
  lastModified: number;
  hash: string;
  isDuplicate: boolean;
  selected: boolean;
}

interface SmartBackupStudioProps {
  mode: "admin" | "user" | "public";
  onExportSystemJson?: () => void;
  onSyncBackupHistory?: (entries: BackupAuditEntry[], profiles?: BackupProfile[]) => void;
  initialHistory?: BackupAuditEntry[];
}

const AUDIT_KEY = {
  admin: "tanami_admin_backup_audit_v2",
  user: "tanami_user_backup_audit_v2",
  public: "tanami_public_backup_audit_v2",
};

const PROFILE_KEY = {
  admin: "tanami_admin_backup_profiles_v2",
  user: "tanami_user_backup_profiles_v2",
  public: "tanami_public_backup_profiles_v2",
};

async function computeSha256(file: File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return `${file.name}-${file.size}-${file.lastModified}`;
  }
}

export default function SmartBackupStudio({
  mode,
  onExportSystemJson,
  onSyncBackupHistory,
  initialHistory = [],
}: SmartBackupStudioProps) {
  const [activeTab, setActiveTab] = useState<"scan" | "scheduler" | "instant">("instant");
  const [targetPath, setTargetPath] = useState("D:\\GIBUI.MUTAG");
  const [sourcePath, setSourcePath] = useState(
    mode === "admin" ? "S:\\myProjects\\tanami360-landing" : "$HOME\\Documents"
  );
  const [preset, setPreset] = useState<"full-brand" | "docs-pdf" | "media-images" | "custom">("full-brand");
  const [customExtensions, setCustomExtensions] = useState("*.pdf,*.docx,*.xlsx,*.png,*.jpg,*.json");
  const [keepLastCount, setKeepLastCount] = useState(3);
  const [autoClean, setAutoClean] = useState(true);
  const [dryRun, setDryRun] = useState(false);
  const [backupNote, setBackupNote] = useState("");
  const [showFullScript, setShowFullScript] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // תזמון ופרופילים מרובים
  const [profileName, setProfileName] = useState("גיבוי מסמכים ונתונים ראשי");
  const [scheduleFreq, setScheduleFreq] = useState<"once" | "daily" | "weekly" | "monthly">("weekly");
  const [scheduleTime, setScheduleTime] = useState("22:00");
  const [scheduleDayOrDate, setScheduleDayOrDate] = useState("Sunday");
  const [profiles, setProfiles] = useState<BackupProfile[]>([]);

  // סריקת קבצים מקומית
  const [scannedFiles, setScannedFiles] = useState<ScannedFileItem[]>([]);
  const [scanning, setScanning] = useState(false);
  const [backupPassword, setBackupPassword] = useState("");
  const [decryptPass, setDecryptPass] = useState("");
  const [history, setHistory] = useState<BackupAuditEntry[]>(initialHistory);
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedAudit = localStorage.getItem(AUDIT_KEY[mode]);
      if (savedAudit) setHistory(JSON.parse(savedAudit));
      const savedProfiles = localStorage.getItem(PROFILE_KEY[mode]);
      if (savedProfiles) setProfiles(JSON.parse(savedProfiles));
    } catch {}
  }, [mode]);

  const persistState = (nextHistory: BackupAuditEntry[], nextProfiles: BackupProfile[]) => {
    setHistory(nextHistory);
    setProfiles(nextProfiles);
    try {
      localStorage.setItem(AUDIT_KEY[mode], JSON.stringify(nextHistory));
      localStorage.setItem(PROFILE_KEY[mode], JSON.stringify(nextProfiles));
    } catch {}
    if (onSyncBackupHistory) onSyncBackupHistory(nextHistory, nextProfiles);
    fetch("/api/user/workspace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workspace: { backupAudit: nextHistory, backupProfiles: nextProfiles } }) }).catch(() => {});
  };

  const addAudit = (target: string, presetLabel: string, count: number, sizeKb: number, note: string) => {
    const entry: BackupAuditEntry = {
      id: `bkp_${Date.now()}`,
      createdAt: new Date().toISOString(),
      mode,
      targetPath: target,
      preset: presetLabel,
      fileCount: count,
      totalSizeKb: sizeKb,
      note,
    };
    persistState([entry, ...history].slice(0, 30), profiles);
  };

  const buildFilterArgs = (pType: string, customExt: string) => {
    if (pType === "full-brand") return "/E /XD node_modules .next .git";
    if (pType === "docs-pdf") return "*.pdf *.docx *.xlsx *.txt *.json /S";
    if (pType === "media-images") return "*.png *.jpg *.jpeg *.webp *.svg *.mp4 *.mp3 /S";
    return `${customExt.replace(/,/g, " ")} /S`;
  };

  const instantPsScript = useMemo(() => {
    const cleanTarget = targetPath.trim() || "D:\\GIBUI.MUTAG";
    const filter = buildFilterArgs(preset, customExtensions);
    const cleanBlock = autoClean
      ? `\n$OldZips = Get-ChildItem -Path $Target -Filter "Tanami360_*.zip" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -Skip ${keepLastCount}\nforeach ($z in $OldZips) { Remove-Item $z.FullName -Force${dryRun ? " -WhatIf" : ""} }`
      : "";
    return `$Target = "${cleanTarget}"\n$Source = "${sourcePath}"\n$Stamp  = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"\n$Stage  = Join-Path $Target "Tanami360_$Stamp"\nNew-Item -ItemType Directory -Path $Stage -Force | Out-Null\nrobocopy $Source "$Stage\\Files" ${filter} /NFL /NDL /NJH /NJS | Out-Null\nCompress-Archive -Path "$Stage\\*" -DestinationPath "$Stage.zip" -Force\nRemove-Item $Stage -Recurse -Force${cleanBlock}\nWrite-Host "Backup Ready: $Stage.zip" -ForegroundColor Green`;
  }, [targetPath, sourcePath, preset, customExtensions, autoClean, keepLastCount, dryRun]);

  const handleSaveProfile = () => {
    const item: BackupProfile = {
      id: `prof_${Date.now()}`,
      name: profileName.trim() || "פרופיל גיבוי מותאם",
      sourcePath: sourcePath.trim() || "$HOME\\Documents",
      targetPath: targetPath.trim() || "D:\\GIBUI.MUTAG",
      preset,
      customExtensions,
      keepLastCount,
      scheduleFreq,
      scheduleTime,
      scheduleDayOrDate,
      selectedForBundle: true,
    };
    const nextProfiles = [item, ...profiles];
    persistState(history, nextProfiles);
    setBanner(`פרופיל "${item.name}" נשמר וסונכרן בהצלחה!`);
  };

  const toggleBundleSelect = (id: string) => {
    const next = profiles.map((p) => (p.id === id ? { ...p, selectedForBundle: !p.selectedForBundle } : p));
    persistState(history, next);
  };

  const removeProfile = (id: string) => {
    const next = profiles.filter((p) => p.id !== id);
    persistState(history, next);
  };

  const bundleAndScheduleScript = useMemo(() => {
    const activeList = profiles.filter((p) => p.selectedForBundle);
    const listToUse = activeList.length > 0 ? activeList : [
      {
        id: "default",
        name: profileName,
        sourcePath,
        targetPath,
        preset,
        customExtensions,
        keepLastCount,
        scheduleFreq,
        scheduleTime,
        scheduleDayOrDate,
        selectedForBundle: true,
      },
    ];

    const jobsBlock = listToUse
      .map((p, idx) => {
        const filter = buildFilterArgs(p.preset, p.customExtensions);
        return `# Job ${idx + 1}: ${p.name}\n$Dst${idx} = Join-Path "${p.targetPath}" ("Bundle_" + $Stamp + "_Part${idx + 1}")\nNew-Item -ItemType Directory -Path $Dst${idx} -Force | Out-Null\nrobocopy "${p.sourcePath}" "$Dst${idx}\\Files" ${filter} /NFL /NDL /NJH /NJS | Out-Null\nCompress-Archive -Path "$Dst${idx}\\*" -DestinationPath "$Dst${idx}.zip" -Force\nRemove-Item $Dst${idx} -Recurse -Force\nGet-ChildItem "${p.targetPath}" -Filter "Bundle_*_Part${idx + 1}.zip" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -Skip ${p.keepLastCount} | Remove-Item -Force`;
      })
      .join("\n\n");

    const triggerLine =
      scheduleFreq === "once"
        ? `$Trigger = New-ScheduledTaskTrigger -Once -At "${scheduleTime}"`
        : scheduleFreq === "daily"
        ? `$Trigger = New-ScheduledTaskTrigger -Daily -At "${scheduleTime}"`
        : scheduleFreq === "weekly"
        ? `$Trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek ${scheduleDayOrDate} -At "${scheduleTime}"`
        : `$Trigger = New-ScheduledTaskTrigger -Daily -DaysInterval 30 -At "${scheduleTime}"`;

    return `$ScriptDir = "D:\\GIBUI.MUTAG\\Scripts"\nNew-Item -ItemType Directory -Path $ScriptDir -Force | Out-Null\n$ScriptFile = Join-Path $ScriptDir "Tanami360_AutoBackup_${mode}.ps1"\n\n$JobBody = @'\n$Stamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"\n${jobsBlock}\n'@\n[System.IO.File]::WriteAllText($ScriptFile, $JobBody, (New-Object System.Text.UTF8Encoding($false)))\n\n$Action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File \`"$ScriptFile\`""\n${triggerLine}\nRegister-ScheduledTask -TaskName "Tanami360_AutoBackup_${mode}" -Action $Action -Trigger $Trigger -Force\nWrite-Host "Scheduled Task Registered Successfully!" -ForegroundColor Green`;
  }, [profiles, profileName, sourcePath, targetPath, preset, customExtensions, keepLastCount, scheduleFreq, scheduleTime, scheduleDayOrDate, mode]);

  const handleCopy = async (text: string, id: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    addAudit(targetPath, label, scannedFiles.filter((f) => f.selected).length, 0, backupNote || label);
    setBanner("הפקודה הועתקה ללוח ותועדה ביומן המסונכרן!");
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    playSensoryCue("start"); setScanning(true);
    const seen = new Set<string>();
    const items: ScannedFileItem[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      const hash = await computeSha256(f);
      const isDup = seen.has(hash);
      seen.add(hash);
      items.push({
        rawFile: f,
        id: `${i}_${f.name}_${f.lastModified}`,
        name: f.name,
        relativePath: f.name,
        size: f.size,
        lastModified: f.lastModified,
        hash,
        isDuplicate: isDup,
        selected: !isDup,
      });
    }
    setScannedFiles(items);
    setScanning(false); playSensoryCue("success");
    setBanner(`נסרקו ${items.length} קבצים (${items.filter((x) => x.isDuplicate).length} כפולים סוננו אוטומטית).`);
  };

  const selectedFiles = useMemo(() => scannedFiles.filter((f) => f.selected), [scannedFiles]);

  const decryptBackupFile = async (file: File) => {
    if (decryptPass.trim().length < 6) {
      playSensoryCue("error");
      setBanner("הזן את סיסמת הפענוח (6+ תווים) לפני בחירת קובץ .tanami-aes256.");
      return;
    }
    try {
      playSensoryCue("start");
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const salt = bytes.slice(0, 16);
      const iv = bytes.slice(16, 28);
      const ciphertext = bytes.slice(28);
      const enc = new TextEncoder();
      const baseKey = await crypto.subtle.importKey("raw", enc.encode(decryptPass.trim()), "PBKDF2", false, ["deriveKey"]);
      const aesKey = await crypto.subtle.deriveKey(
        { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["decrypt"]
      );
      const plainZip = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, aesKey, ciphertext);
      const outBlob = new Blob([plainZip], { type: "application/zip" });
      const url = URL.createObjectURL(outBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name.replace(/\.tanami-aes256$/i, "") + "_RESTORED.zip";
      a.click();
      URL.revokeObjectURL(url);
      playSensoryCue("success");
      addAudit("AES-256 Decryptor", "Restored Encrypted Archive", 1, Math.round(outBlob.size / 1024), "פענוח ושחזור גיבוי מוצפן");
      setBanner("הגיבוי המוצפן פוענח בהצלחה ושוחזר כארכיון ZIP תקין!");
    } catch {
      playSensoryCue("error");
      setBanner("שגיאה בפענוח: סיסמה שגויה או קובץ פגום.");
    }
  };

  const downloadEncryptedZip = async () => {
    if (selectedFiles.length === 0) { playSensoryCue("error"); return; }
    if (backupPassword.trim().length < 6) {
      playSensoryCue("error");
      setBanner("הזן סיסמת הצפנה (6+ תווים) כדי להצפין את ארכיון הגיבוי ב-AES-256-GCM.");
      return;
    }
    playSensoryCue("start");
    const zip = new JSZip();
    selectedFiles.forEach((f) => zip.file(f.name, f.rawFile));
    const zipBytes = await zip.generateAsync({ type: "arraybuffer" });

    const enc = new TextEncoder();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const baseKey = await crypto.subtle.importKey("raw", enc.encode(backupPassword.trim()), "PBKDF2", false, ["deriveKey"]);
    const aesKey = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt"]
    );
    const cipherBuf = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aesKey, zipBytes);
    const combined = new Uint8Array(salt.length + iv.length + cipherBuf.byteLength);
    combined.set(salt, 0);
    combined.set(iv, salt.length);
    combined.set(new Uint8Array(cipherBuf), salt.length + iv.length);

    const blob = new Blob([combined], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Tanami360_EncryptedVaultBackup_${new Date().toISOString().slice(0, 10)}.tanami-aes256`;
    a.click();
    URL.revokeObjectURL(url);
    playSensoryCue("success");
    addAudit("AES-256 Encrypted Archive", "Zero-Knowledge Encrypted Backup", selectedFiles.length, Math.round(blob.size / 1024), "גיבוי מוצפן AES-256 בדפדפן");
    setBanner(`נוצר והורד קובץ גיבוי מוצפן ב-AES-256-GCM (${selectedFiles.length} קבצים)!`);
  };

  const downloadCleanZip = async () => {
    if (selectedFiles.length === 0) { playSensoryCue("error"); return; }
    playSensoryCue("start");
    const zip = new JSZip();
    selectedFiles.forEach((f) => zip.file(f.name, f.rawFile));
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Tanami360_CleanBackup_${new Date().toISOString().slice(0, 10)}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    playSensoryCue("success");
    addAudit("Browser ZIP", "Clean Deduplicated Archive", selectedFiles.length, Math.round(blob.size / 1024), "הורדת ארכיון ZIP נקי ללא כפילויות");
    setBanner(`הופק ארכיון ZIP נקי הכולל ${selectedFiles.length} קבצים מאומתים ללא כפילויות!`);
  };

  const downloadManifest = () => {
    const payload = {
      brand: "Tanami360 Studio",
      mode,
      exportedAt: new Date().toISOString(),
      targetPath,
      approvedCount: selectedFiles.length,
      files: selectedFiles.map((f) => ({ name: f.name, size: f.size, sha256: f.hash })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Tanami360_Manifest_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addAudit("Browser JSON", "Verified Manifest", selectedFiles.length, Math.round(selectedFiles.reduce((a, b) => a + b.size, 0) / 1024), "הורדת דוח אימות קבצים");
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
          <ShieldCheck className="w-4 h-4" />
          <span>עיבוד מקומי 100% בדפדפן • סנכרון מבודד לפי הרשאה</span>
        </div>
        {onExportSystemJson && (
          <button
            type="button"
            onClick={() => {
              onExportSystemJson();
              addAudit("System JSON", "Full Snapshot", 1, 16, "ייצוא מצב מערכת מלא");
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>גיבוי מערכת JSON</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-950 p-1 border border-slate-800 text-xs font-extrabold">
        <button
          type="button"
          onClick={() => setActiveTab("instant")}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg transition ${activeTab === "instant" ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"}`}
        >
          <HardDrive className="w-3.5 h-3.5" />
          <span>הרצה מיידית לכונן</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("scheduler")}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg transition ${activeTab === "scheduler" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"}`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>תזמון אוטומטי ואיחוד</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("scan")}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg transition ${activeTab === "scan" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}`}
        >
          <FolderSearch className="w-3.5 h-3.5" />
          <span>סריקה וסינון SHA-256</span>
        </button>
      </div>

      {banner && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-950/60 px-3.5 py-2 text-xs font-bold text-sky-200">
          {banner}
        </div>
      )}

      {activeTab === "instant" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="block text-slate-400 font-bold mb-1">תיקיית מקור</label>
              <input type="text" dir="ltr" value={sourcePath} onChange={(e) => setSourcePath(e.target.value)} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-slate-200 font-mono" />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1">כונן / נתיב יעד</label>
              <input type="text" dir="ltr" value={targetPath} onChange={(e) => setTargetPath(e.target.value)} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-emerald-300 font-mono" />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1">סוג תוכן</label>
              <select value={preset} onChange={(e) => setPreset(e.target.value as typeof preset)} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white">
                <option value="full-brand">גיבוי מלא (קוד, הגדרות ומניפסט)</option>
                <option value="docs-pdf">מסמכים וקובצי אופיס (PDF/DOCX/XLSX)</option>
                <option value="media-images">תמונות ומדיה (PNG/JPG/WEBP/MP4)</option>
                <option value="custom">סיומות מותאמות אישית</option>
              </select>
            </div>
          </div>

          {preset === "custom" && (
            <input type="text" dir="ltr" value={customExtensions} onChange={(e) => setCustomExtensions(e.target.value)} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-sky-300 font-mono" />
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <label className="inline-flex items-center gap-1.5 font-bold cursor-pointer">
              <input type="checkbox" checked={autoClean} onChange={(e) => setAutoClean(e.target.checked)} />
              <span>ניקוי גיבויים ישנים (שמור {keepLastCount})</span>
            </label>
            <input type="number" min={1} max={20} value={keepLastCount} onChange={(e) => setKeepLastCount(Math.max(1, Number(e.target.value) || 3))} className="w-12 rounded bg-slate-950 border border-slate-700 px-1.5 py-0.5 text-center text-white font-bold" />
            <label className="inline-flex items-center gap-1.5 font-bold text-amber-300 cursor-pointer">
              <input type="checkbox" checked={dryRun} onChange={(e) => setDryRun(e.target.checked)} />
              <span>מצב הדמיה (-WhatIf)</span>
            </label>
          </div>

          <pre dir="ltr" className={`rounded-xl bg-slate-950 border border-slate-800 p-3 text-[11px] text-emerald-300 font-mono overflow-x-auto transition-all ${showFullScript ? "max-h-72 overflow-y-auto" : "max-h-20 overflow-y-hidden"}`}>
            {instantPsScript}
          </pre>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={() => handleCopy(instantPsScript, "instant", `PowerShell (${preset})`)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black">
              {copiedId === "instant" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedId === "instant" ? "הפקודה הועתקה!" : "העתק פקודת גיבוי מוכנה"}</span>
            </button>
            <button type="button" onClick={() => setShowFullScript((v) => !v)} className="text-xs font-bold text-sky-400 hover:text-sky-300 underline">
              {showFullScript ? "כווץ סקריפט ▲" : "הצג סקריפט מלא ▼"}
            </button>
          </div>
        </div>
      )}

      {activeTab === "scheduler" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="block text-slate-400 font-bold mb-1">שם פרופיל הגיבוי</label>
              <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1">תדירות אוטומטית</label>
              <select value={scheduleFreq} onChange={(e) => setScheduleFreq(e.target.value as typeof scheduleFreq)} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white">
                <option value="once">חד-פעמי</option>
                <option value="daily">יומי (כל יום)</option>
                <option value="weekly">שבועי (יום קבוע)</option>
                <option value="monthly">חודשי (כל 30 יום)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1">שעת הרצה</label>
              <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white" />
            </div>
          </div>

          {scheduleFreq === "weekly" && (
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span>יום בשבוע:</span>
              <select value={scheduleDayOrDate} onChange={(e) => setScheduleDayOrDate(e.target.value)} className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-white">
                <option value="Sunday">ראשון</option>
                <option value="Monday">שני</option>
                <option value="Tuesday">שלישי</option>
                <option value="Wednesday">רביעי</option>
                <option value="Thursday">חמישי</option>
                <option value="Friday">שישי</option>
                <option value="Saturday">שבת</option>
              </select>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={handleSaveProfile} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold">
              <Plus className="w-3.5 h-3.5" />
              <span>שמור פרופיל לרשימת האיחוד</span>
            </button>
            <span className="text-[11px] text-slate-400">סמן מספר פרופילים יחד לגיבוי משולב (Multi-Bundle)</span>
          </div>

          {profiles.length > 0 && (
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {profiles.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-200 font-bold">
                    <input type="checkbox" checked={p.selectedForBundle} onChange={() => toggleBundleSelect(p.id)} />
                    <span>{p.name}</span>
                    <span className="text-[11px] text-slate-400 font-mono" dir="ltr">({p.targetPath})</span>
                  </label>
                  <button type="button" onClick={() => removeProfile(p.id)} className="text-rose-400 hover:text-rose-300">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <pre dir="ltr" className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-[11px] text-amber-300 font-mono overflow-x-auto max-h-24">
            {bundleAndScheduleScript}
          </pre>

          <button type="button" onClick={() => handleCopy(bundleAndScheduleScript, "sched", "Auto-Scheduled Multi-Bundle")} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black">
            {copiedId === "sched" ? <Check className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
            <span>{copiedId === "sched" ? "פקודת התזמון הועתקה!" : `העתק פקודת תזמון אוטומטי (${Math.max(1, profiles.filter((p) => p.selectedForBundle).length)} פרופילים)`}</span>
          </button>
        </div>
      )}

      {activeTab === "scan" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-700 hover:border-emerald-500/60 bg-slate-950 cursor-pointer text-xs font-extrabold text-white">
              <FolderSearch className="w-5 h-5 text-emerald-400" />
              <span>בחר תיקייה שלמה לסריקה עמוקה (Recursive Folder Scan)</span>
              <input
                type="file"
                multiple
                // @ts-expect-error webkitdirectory is supported in Chromium/Edge/Safari
                webkitdirectory="true"
                directory="true"
                className="hidden"
                onChange={handleFilesSelected}
              />
            </label>

            <div className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-3 flex flex-wrap items-center gap-2">
              <input
                type="password"
                value={decryptPass}
                onChange={(e) => setDecryptPass(e.target.value)}
                placeholder="סיסמה לפענוח גיבוי .tanami-aes256..."
                className="flex-1 min-w-[160px] bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer">
                <span>פענח קובץ גיבוי</span>
                <input
                  type="file"
                  accept=".tanami-aes256"
                  className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) decryptBackupFile(f); }}
                />
              </label>
            </div>
          </div>
          <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-slate-700 hover:border-sky-500/60 bg-slate-950/70 cursor-pointer text-xs font-bold text-slate-300">
            <FileCheck2 className="w-4 h-4 text-emerald-400" />
            <span>בחר קבצים לבדיקה, זיהוי כפילויות SHA-256 ואישור ידני</span>
            <input type="file" multiple className="hidden" onChange={handleFilesSelected} />
          </label>
          {scanning && (
            <div className="flex items-center gap-2 text-xs text-sky-300 font-bold">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>מחשב חתימות SHA-256...</span>
            </div>
          )}
          {scannedFiles.length > 0 && (
            <div className="space-y-2">
              <div className="max-h-40 overflow-y-auto space-y-1">
                {scannedFiles.map((item) => (
                  <label key={item.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs cursor-pointer">
                    <div className="flex items-center gap-2 truncate">
                      <input type="checkbox" checked={item.selected} onChange={() => setScannedFiles((prev) => prev.map((x) => (x.id === item.id ? { ...x, selected: !x.selected } : x)))} />
                      <span className="truncate text-slate-200">{item.name}</span>
                      {item.isDuplicate && <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">כפול</span>}
                    </div>
                    <span className="text-slate-400 font-mono text-[11px]">{Math.max(1, Math.round(item.size / 1024))} KB</span>
                  </label>
                ))}
              </div>
              <button type="button" onClick={downloadCleanZip} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-black"><Download className="w-3.5 h-3.5" /><span>הורד ארכיון ZIP נקי ({selectedFiles.length})</span></button><input type="password" value={backupPassword} onChange={(e) => setBackupPassword(e.target.value)} placeholder="סיסמת הצפנה AES-256..." className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white w-40" /><button type="button" onClick={downloadEncryptedZip} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-black"><ShieldCheck className="w-3.5 h-3.5" /><span>הורד מוצפן AES-256</span></button><button type="button" onClick={downloadManifest} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold">
                <Download className="w-3.5 h-3.5" />
                <span>הורד דוח אימות קבצים ({selectedFiles.length} מאושרים)</span>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span>יומן מעקב פעיל ({history.length} פעולות מתועדות)</span>
          {history[0] && <span className="text-slate-500">• אחרון: {history[0].preset}</span>}
        </div>
        <div className="flex items-center gap-3">
          <Link href="/proofcraft" className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-bold">
            <span>כספת AES-256</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          {history.length > 0 && (
            <button type="button" onClick={() => persistState([], profiles)} className="text-rose-400 hover:text-rose-300 font-bold">
              נקה יומן
            </button>
          )}
        </div>
      </div>
    </div>
  );
}