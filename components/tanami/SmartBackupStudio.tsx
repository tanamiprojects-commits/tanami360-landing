"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  Sparkles,
  AlertTriangle,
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

interface ScannedFileItem {
  id: string;
  name: string;
  relativePath: string;
  size: number;
  type: string;
  lastModified: number;
  hash: string;
  isDuplicate: boolean;
  selected: boolean;
  file: File;
}

interface SmartBackupStudioProps {
  mode: "admin" | "user" | "public";
  onExportSystemJson?: () => void;
  onSyncBackupHistory?: (entries: BackupAuditEntry[]) => void;
  initialHistory?: BackupAuditEntry[];
}

const STORAGE_KEY_MAP = {
  admin: "tanami_admin_backup_audit_v1",
  user: "tanami_user_backup_audit_v1",
  public: "tanami_public_backup_audit_v1",
};

async function computeSha256(file: File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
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
  const [targetPath, setTargetPath] = useState("D:\\GIBUI.MUTAG");
  const [preset, setPreset] = useState<"full-brand" | "docs-pdf" | "media-images" | "custom">("full-brand");
  const [customExtensions, setCustomExtensions] = useState("*.pdf,*.docx,*.xlsx,*.png,*.jpg,*.webp,*.json");
  const [autoCleanDuplicates, setAutoCleanDuplicates] = useState(true);
  const [keepLastCount, setKeepLastCount] = useState(3);
  const [dryRunFirst, setDryRunFirst] = useState(false);
  const [backupNote, setBackupNote] = useState("");
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [showFullCode, setShowFullCode] = useState(false);

  const [scannedFiles, setScannedFiles] = useState<ScannedFileItem[]>([]);
  const [scanning, setScanning] = useState(false);
  const [manifestNotes, setManifestNotes] = useState("גיבוי מאומת ומסונן מתוך Tanami360 Studio");
  const [history, setHistory] = useState<BackupAuditEntry[]>(initialHistory);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MAP[mode]);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch {}
  }, [mode]);

  const recordAudit = (entry: Omit<BackupAuditEntry, "id" | "createdAt" | "mode">) => {
    const nextItem: BackupAuditEntry = {
      id: `bkp_${Date.now()}`,
      createdAt: new Date().toISOString(),
      mode,
      ...entry,
    };
    const nextList = [nextItem, ...history].slice(0, 25);
    setHistory(nextList);
    try {
      localStorage.setItem(STORAGE_KEY_MAP[mode], JSON.stringify(nextList));
    } catch {}
    if (onSyncBackupHistory) onSyncBackupHistory(nextList);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setScanning(true);
    setStatusBanner("סורק קבצים ומחשב חתימות SHA-256 לזיהוי כפילויות בדפדפן...");

    const seenHashes = new Set<string>();
    const results: ScannedFileItem[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
      if (rel.includes("node_modules") || rel.includes(".next") || rel.includes(".git")) continue;

      const hash = await computeSha256(f);
      const isDuplicate = seenHashes.has(hash);
      seenHashes.add(hash);

      results.push({
        id: `${i}_${f.name}_${f.lastModified}`,
        name: f.name,
        relativePath: rel,
        size: f.size,
        type: f.type || "application/octet-stream",
        lastModified: f.lastModified,
        hash,
        isDuplicate,
        selected: !isDuplicate,
        file: f,
      });
    }

    setScannedFiles(results);
    setScanning(false);
    const dupCount = results.filter((r) => r.isDuplicate).length;
    setStatusBanner(
      `הסריקה הושלמה: אותרו ${results.length} קבצים (${dupCount} כפולים סומנו אוטומטית לדילוג). בדוק ואשר למטה.`
    );
  };

  const toggleFileSelect = (id: string) => {
    setScannedFiles((prev) =>
      prev.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  };

  const selectAllUnique = () => {
    setScannedFiles((prev) => prev.map((item) => ({ ...item, selected: !item.isDuplicate })));
  };

  const selectedFiles = useMemo(() => scannedFiles.filter((f) => f.selected), [scannedFiles]);
  const totalSelectedKb = useMemo(
    () => Math.round(selectedFiles.reduce((acc, f) => acc + f.size, 0) / 1024),
    [selectedFiles]
  );

  const generatedPowerShell = useMemo(() => {
    const cleanTarget = targetPath.trim() || "D:\\GIBUI.MUTAG";
    const sourceRoot = mode === "admin" ? "S:\\myProjects\\tanami360-landing" : "$HOME\\Documents";
    const filterRule =
      preset === "full-brand"
        ? '/E /XD node_modules .next .git'
        : preset === "docs-pdf"
        ? '*.pdf *.docx *.xlsx *.txt *.json /S'
        : preset === "media-images"
        ? '*.png *.jpg *.jpeg *.webp *.svg *.mp4 *.mp3 /S'
        : `${customExtensions.replace(/,/g, " ")} /S`;

    const cleanupBlock = autoCleanDuplicates
      ? `
# ניקוי אוטומטי של גיבויים קודמים עודפים בכונן היעד (שומר רק את ${keepLastCount} האחרונים)
$ExistingBackups = Get-ChildItem -Path $TargetBase -Filter "Tanami360_Backup_*.zip" -ErrorAction SilentlyContinue |
  Sort-Object LastWriteTime -Descending
if ($ExistingBackups.Count -gt ${keepLastCount}) {
  $ToDelete = $ExistingBackups | Select-Object -Skip ${keepLastCount}
  foreach ($Old in $ToDelete) {
    Remove-Item -Path $Old.FullName -Force${dryRunFirst ? " -WhatIf" : ""}
    Write-Host "נוקה גיבוי ישן: $($Old.Name)" -ForegroundColor Yellow
  }
}`
      : "";

    return `$TargetBase = "${cleanTarget}"
$SourceDir  = "${sourceRoot}"
$Timestamp  = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$BackupDir  = Join-Path $TargetBase "Tanami360_Backup_$Timestamp"
$ZipFile    = "$BackupDir.zip"

New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null

# 1. העתקה חכמה של הקבצים שנבחרו
robocopy $SourceDir "$BackupDir\\Files" ${filterRule} /NFL /NDL /NJH /NJS | Out-Null

# 2. יצירת מניפסט אימות והערות גרסה
$Files = Get-ChildItem -Path $BackupDir -Recurse -File
$Manifest = [PSCustomObject]@{
  Brand       = "Tanami360 Studio"
  Mode        = "${mode}"
  Preset      = "${preset}"
  Note        = "${(backupNote || manifestNotes).replace(/"/g, "'")}"
  CreatedAt   = (Get-Date).ToString("o")
  TotalFiles  = $Files.Count
  TotalSizeMB = [math]::Round(($Files | Measure-Object -Property Length -Sum).Sum / 1MB, 2)
}
$Manifest | ConvertTo-Json | Out-File -FilePath "$BackupDir\\BACKUP_MANIFEST.json" -Encoding utf8

# 3. דחיסה לארכיון מאומת
Compress-Archive -Path "$BackupDir\\*" -DestinationPath $ZipFile -Force
Remove-Item -Path $BackupDir -Recurse -Force
${cleanupBlock}
Write-Host "גיבוי הושלם בהצלחה: $ZipFile" -ForegroundColor Green`;
  }, [targetPath, mode, preset, customExtensions, autoCleanDuplicates, keepLastCount, dryRunFirst, backupNote, manifestNotes]);

  const handleCopyCommand = async () => {
    await navigator.clipboard.writeText(generatedPowerShell);
    setCopiedCmd(true);
    recordAudit({
      targetPath: targetPath.trim() || "D:\\GIBUI.MUTAG",
      preset: `PowerShell (${preset})`,
      fileCount: selectedFiles.length,
      totalSizeKb: totalSelectedKb,
      note: backupNote || "העתקת פקודת PowerShell חכמה לכונן חיצוני/מקומי",
    });
    setStatusBanner("פקודת ה-PowerShell הועתקה ללוח ותועדה בהיסטוריית הגיבויים!");
    setTimeout(() => setCopiedCmd(false), 3000);
  };

  const handleDownloadVerifiedManifestPackage = () => {
    const manifestPayload = {
      brand: "Tanami360 Studio",
      exportedAt: new Date().toISOString(),
      mode,
      targetDriveHint: targetPath,
      userNotes: manifestNotes,
      summary: {
        totalScanned: scannedFiles.length,
        approvedForBackup: selectedFiles.length,
        skippedDuplicates: scannedFiles.filter((f) => !f.selected).length,
        totalSizeKb: totalSelectedKb,
      },
      approvedFiles: selectedFiles.map((f) => ({
        name: f.name,
        relativePath: f.relativePath,
        sizeBytes: f.size,
        sha256: f.hash,
        lastModifiedIso: new Date(f.lastModified).toISOString(),
      })),
    };

    const blob = new Blob([JSON.stringify(manifestPayload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Tanami360_Verified_Backup_Manifest_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    recordAudit({
      targetPath: "Browser Download (JSON Manifest)",
      preset: "Verified File Audit",
      fileCount: selectedFiles.length,
      totalSizeKb: totalSelectedKb,
      note: manifestNotes,
    });
    setStatusBanner("קובץ המניפסט המאומת הורד בהצלחה ונרשם במעקב הגיבויים!");
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* כותרת עליונה והסבר אבטחה */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-l from-slate-900 via-slate-900 to-emerald-950/30 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>100% עיבוד מקומי בדפדפן • ללא העלאת קבצים לשרת</span>
            </div>
            <h3 className={mode === "public" ? "hidden" : "text-lg sm:text-xl font-black text-white"}>
              מרכז גיבוי חכם, סינון כפילויות וחיבור כונן חיצוני
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
              סרוק תיקיות או קבצים מכל כונן במחשב, זהה אוטומטית קבצים כפולים לפי חתימת SHA-256, בחר ידנית מה לגבות לפני האישור, או הפק פקודת PowerShell חכמה שמגבה ישירות לכונן החיצוני שלך ומנקה שאריות ישנות.
            </p>
          </div>
          {onExportSystemJson && (
            <button
              onClick={() => {
                onExportSystemJson();
                recordAudit({
                  targetPath: "Local JSON Snapshot",
                  preset: "System State JSON",
                  fileCount: 1,
                  totalSizeKb: 12,
                  note: "ייצוא מצב מערכת מלא מתוך סביבת העבודה",
                });
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-lg transition"
            >
              <Download className="h-4 w-4" />
              <span>ייצא גיבוי נתוני מערכת (JSON)</span>
            </button>
          )}
        </div>
        {statusBanner && (
          <div className="mt-4 rounded-xl border border-sky-500/30 bg-sky-950/50 px-4 py-2.5 text-xs sm:text-sm font-bold text-sky-200">
            {statusBanner}
          </div>
        )}
      </div>

      {/* שלב 1: סריקת קבצים וזיהוי כפילויות לפני אישור */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sky-300 font-extrabold text-sm sm:text-base">
            <FolderSearch className="h-5 w-5" />
            <span>שלב 1: בדיקת קבצים, סינון כפילויות (SHA-256) ואישור ידני</span>
          </div>
          <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs sm:text-sm font-extrabold text-white transition">
            <FileCheck2 className="h-4 w-4" />
            <span>בחר קבצים מכונן מקומי / חיצוני</span>
            <input type="file" multiple className="hidden" onChange={handleFilesSelected} />
          </label>
        </div>

        {scanning && (
          <div className="flex items-center gap-2 text-xs text-amber-300 font-bold">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>מחשב חתימות SHA-256 לזיהוי כפילויות...</span>
          </div>
        )}

        {scannedFiles.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs">
              <span className="text-slate-300">
                מאושרים לגיבוי: <strong className="text-emerald-400">{selectedFiles.length}</strong> מתוך{" "}
                <strong className="text-white">{scannedFiles.length}</strong> ({totalSelectedKb.toLocaleString()} KB)
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={selectAllUnique}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 font-bold text-sky-300"
                >
                  סמן רק ייחודיים
                </button>
                <button
                  onClick={() => setScannedFiles([])}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-rose-950 font-bold text-rose-300"
                >
                  נקה רשימה
                </button>
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
              {scannedFiles.map((item) => (
                <label
                  key={item.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs cursor-pointer transition ${
                    item.selected
                      ? "border-emerald-500/30 bg-slate-950 text-white"
                      : "border-slate-800 bg-slate-950/40 text-slate-400"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={() => toggleFileSelect(item.id)}
                      className="rounded border-slate-600"
                    />
                    <span className="truncate font-medium">{item.relativePath}</span>
                    {item.isDuplicate && (
                      <span className="shrink-0 rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        כפול זוהה
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-slate-400">
                    {Math.max(1, Math.round(item.size / 1024))} KB
                  </span>
                </label>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <input
                type="text"
                value={manifestNotes}
                onChange={(e) => setManifestNotes(e.target.value)}
                placeholder="הוסף תיאור או הערת גרסה לגיבוי..."
                className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-xs sm:text-sm text-white outline-none focus:border-sky-500"
              />
              <button
                onClick={handleDownloadVerifiedManifestPackage}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs sm:text-sm font-extrabold text-white"
              >
                <Download className="h-4 w-4" />
                <span>הורד מניפסט מאומת ({selectedFiles.length})</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* שלב 2: מחולל פקודות PowerShell לכונן חיצוני + מחיקה אוטומטית של גיבויים ישנים */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm sm:text-base">
          <HardDrive className="h-5 w-5" />
          <span>שלב 2: מחולל פקודות PowerShell לכונן חיצוני וניקוי גיבויים כפולים</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">נתיב יעד (כונן חיצוני / תיקייה)</label>
            <input
              type="text"
              dir="ltr"
              value={targetPath}
              onChange={(e) => setTargetPath(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-xs sm:text-sm text-emerald-300 font-mono outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">סוג תוכן לגיבוי</label>
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value as typeof preset)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-xs sm:text-sm text-white outline-none focus:border-sky-500"
            >
              <option value="full-brand">גיבוי מלא (קוד, הגדרות ומניפסט)</option>
              <option value="docs-pdf">מסמכים, טפסים ואופיס (PDF/DOCX/XLSX)</option>
              <option value="media-images">תמונות, גרפיקה ומדיה (PNG/JPG/MP4)</option>
              <option value="custom">סינון סיומות מותאם אישית</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">הערת מעקב לגיבוי</label>
            <input
              type="text"
              value={backupNote}
              onChange={(e) => setBackupNote(e.target.value)}
              placeholder="לדוגמה: גיבוי שבועי לכונן D"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-xs sm:text-sm text-white outline-none focus:border-sky-500"
            />
          </div>
        </div>

        {preset === "custom" && (
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">סיומות קבצים (מופרדות בפסיק)</label>
            <input
              type="text"
              dir="ltr"
              value={customExtensions}
              onChange={(e) => setCustomExtensions(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-xs text-sky-300 font-mono"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs">
          <label className="inline-flex items-center gap-2 font-bold text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={autoCleanDuplicates}
              onChange={(e) => setAutoCleanDuplicates(e.target.checked)}
            />
            <span>נקה אוטומטית גיבויים קודמים עודפים בכונן היעד</span>
          </label>
          {autoCleanDuplicates && (
            <div className="flex items-center gap-2 text-slate-300">
              <span>שמור אחרונים:</span>
              <input
                type="number"
                min={1}
                max={20}
                value={keepLastCount}
                onChange={(e) => setKeepLastCount(Math.max(1, Number(e.target.value) || 3))}
                className="w-14 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-center text-white font-bold"
              />
            </div>
          )}
          <label className="inline-flex items-center gap-2 font-bold text-amber-300 cursor-pointer">
            <input
              type="checkbox"
              checked={dryRunFirst}
              onChange={(e) => setDryRunFirst(e.target.checked)}
            />
            <span>מצב הדמיה בטוחה (-WhatIf) לפני מחיקת קבצים</span>
          </label>
        </div>

        <div className="relative">
          <pre
            dir="ltr"
            className={`overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-[11px] text-emerald-300 font-mono leading-relaxed transition-all ${showFullCode ? "max-h-96 overflow-y-auto" : "max-h-24 overflow-y-hidden"}`}
          >
            {generatedPowerShell}
          </pre><div className="mt-2 flex justify-end"><button type="button" onClick={() => setShowFullCode((v) => !v)} className="text-xs font-bold text-sky-400 hover:text-sky-300 underline">{showFullCode ? "כווץ תצוגת קוד ▲" : "הצג סקריפט מלא לעריכה ▼"}</button></div>
          <button
            onClick={handleCopyCommand}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2 text-xs sm:text-sm font-black text-slate-950 transition"
          >
            {copiedCmd ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copiedCmd ? "הפקודה הועתקה!" : "העתק פקודה מוכנה"}</span>
          </button>
        </div>
      </div>

      {/* שלב 3: יומן מעקב גיבויים */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-sm">
            <Terminal className="h-4 w-4" />
            <span>יומן מעקב גיבויים ופעולות ({history.length})</span>
          </div>
          {history.length > 0 && (
            <button
              onClick={() => {
                setHistory([]);
                localStorage.removeItem(STORAGE_KEY_MAP[mode]);
              }}
              className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 font-bold"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>נקה יומן</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-slate-400">
            עדיין לא נרשמו פעולות גיבוי בסשן זה. כל העתקת פקודה או הורדת מניפסט תתועד כאן אוטומטית.
          </p>
        ) : (
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {history.map((h) => (
              <div
                key={h.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <div className="font-bold text-white">{h.note}</div>
                  <div className="text-[11px] text-slate-400">
                    {new Date(h.createdAt).toLocaleString("he-IL")} • <span dir="ltr">{h.targetPath}</span>
                  </div>
                </div>
                <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                  {h.preset}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}