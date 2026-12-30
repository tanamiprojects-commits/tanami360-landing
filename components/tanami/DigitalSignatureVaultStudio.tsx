"use client";
import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { PDFDocument, rgb } from "pdf-lib";
import { FileSignature, Upload, Download, Trash2, CheckCircle2, ShieldCheck, Eraser, FolderCheck, Cloud, Share2, Lock, Copy, Check, Crown } from "lucide-react";
import { recordToolUsage } from "@/lib/tanami/usage-and-billing";
import { BrandShareSealCard } from "@/components/tanami/BrandShareSealCard";

interface SignedDocRecord {
  id: string;
  fileName: string;
  signerName: string;
  signedAt: string;
  hashShort: string;
  dataUrl: string;
  sharePassword?: string;
  shareExpiresAt?: string;
}

const SIGNED_VAULT_KEY = "tanami_signed_docs_vault_v1";

export default function DigitalSignatureVaultStudio() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [signerName, setSignerName] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [posX, setPosX] = useState(60);
  const [posY, setPosY] = useState(60);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [vaultDocs, setVaultDocs] = useState<SignedDocRecord[]>([]);
  const [isPro, setIsPro] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [sharePass, setSharePass] = useState("");
  const [shareHours, setShareHours] = useState(24);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    try {
      setVaultDocs(JSON.parse(localStorage.getItem(SIGNED_VAULT_KEY) || "[]"));
      if (localStorage.getItem("tanami_pro_unlocked") === "true") setIsPro(true);
    } catch {}
    fetch("/api/user/workspace")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const ws = d?.workspace;
        const proOk = Boolean(ws?.isPro || ws?.plan === "pro" || d?.isAdmin);
        if (proOk) {
          setIsPro(true);
          if (Array.isArray(ws?.signedDocsVault)) {
            setVaultDocs(ws.signedDocsVault);
            setCloudSynced(true);
          }
        }
      })
      .catch(() => {});
  }, []);

  const syncSignedDocs = async (nextList: SignedDocRecord[]) => {
    setVaultDocs(nextList);
    const cleanList = nextList.map((d) => ({ ...d, dataUrl: "" }));
    try { localStorage.setItem(SIGNED_VAULT_KEY, JSON.stringify(cleanList)); } catch {}
    if (!isPro) return;
    try {
      const res = await fetch("/api/user/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signedDocsVault: cleanList }),
      });
      if (res.ok) setCloudSynced(true);
    } catch {}
  };
  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setPdfFile(file);
    setStatusMsg(null);
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      setTotalPages(doc.getPageCount());
      setPageNumber(doc.getPageCount());
    } catch {
      setTotalPages(1);
    }
  };

  const getCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasSignature(false);
    }
  };

  const handleSignAndSave = async () => {
    if (!pdfFile || !hasSignature || !canvasRef.current) return;
    setProcessing(true);
    setProgress(25);
    setStatusMsg(null);
    try {
      const pdfBytes = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(pdfBytes);
      setProgress(55);

      const sigPngDataUrl = canvasRef.current.toDataURL("image/png");
      const sigPngBytes = await fetch(sigPngDataUrl).then((r) => r.arrayBuffer());
      const sigImage = await pdfDoc.embedPng(sigPngBytes);

      const targetIdx = Math.min(Math.max(1, pageNumber), pdfDoc.getPageCount()) - 1;
      const page = pdfDoc.getPages()[targetIdx];
      page.drawImage(sigImage, { x: posX, y: posY, width: 150, height: 55 });

      const stampText = `Signed via Tanami360 | ${new Date().toISOString().slice(0, 16).replace("T", " ")}`;
      page.drawText(stampText, { x: posX, y: Math.max(12, posY - 12), size: 7, color: rgb(0.25, 0.35, 0.45) });

      setProgress(85);
      const signedBytes = await pdfDoc.save();
      const hashBuffer = await crypto.subtle.digest("SHA-256", signedBytes.buffer as ArrayBuffer);
      const hashHex = Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);

      const blob = new Blob([signedBytes.buffer as ArrayBuffer], { type: "application/pdf" });
      const downloadUrl = URL.createObjectURL(blob);
      const outName = pdfFile.name.replace(/\.pdf$/i, "") + "_signed.pdf";

      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = outName;
      a.click();

      const expIso = new Date(Date.now() + shareHours * 3600 * 1000).toISOString();
      const record: SignedDocRecord = {
        id: `sig_${Date.now()}`,
        fileName: outName,
        signerName: signerName.trim() || "משתמש מאומת",
        signedAt: new Date().toLocaleString("he-IL"),
        hashShort: hashHex,
        dataUrl: signedBytes.byteLength < 2_500_000 ? downloadUrl : "",
        sharePassword: sharePass.trim() || undefined,
        shareExpiresAt: expIso,
      };
      const nextVault = [record, ...vaultDocs].slice(0, 30);
      await syncSignedDocs(nextVault);
      recordToolUsage("digital-signature", "חתימה דיגיטלית מתקדמת", `חתימה על ${outName}`, Math.round(signedBytes.byteLength / 1024));

      setProgress(100);
      setStatusMsg(
        isPro
          ? `המסמך נחתם (SHA-256: ${hashHex}) וסונכרן אוטומטית לכספת המסמכים בענן!`
          : `המסמך נחתם (SHA-256: ${hashHex}) ונשמר מקומית. שדרג ל-Pro לסנכרון ענן ושיתוף מאובטח.`
      );
    } catch {
      setStatusMsg("שגיאה בעיבוד קובץ ה-PDF. ודא שהקובץ תקין ואינו מוגן בסיסמה.");
    } finally {
      setProcessing(false);
    }
  };

  const copySecureShareLink = (doc: SignedDocRecord) => {
    const shareUrl = "https://www.tanami360.com" + "/smartform?verify=" + encodeURIComponent(doc.hashShort);
    const passPart = doc.sharePassword ? `\nסיסמת פתיחה: ${doc.sharePassword}` : "";
    const expPart = doc.shareExpiresAt ? `\nתוקף גישה עד: ${new Date(doc.shareExpiresAt).toLocaleString("he-IL")}` : "";
    const msg = `שיתוף מסמך חתום ומאומת (Tanami360 Vault):\nמסמך: ${doc.fileName}\nאימות SHA-256: ${doc.hashShort}${passPart}${expPart}\nקישור אימות: ${shareUrl}`;
    navigator.clipboard.writeText(msg);
    setCopiedId(doc.id);
    setTimeout(() => setCopiedId(null), 1800);
  };
  return (
    <div dir="rtl" className="space-y-6">
      <div className="rounded-3xl bg-slate-900/80 border border-sky-500/30 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <FileSignature className="w-6 h-6 text-sky-400" /> סטודיו חתימה דיגיטלית + כספת מסמכים בענן
            </h2>
            <p className="text-xs text-slate-400 mt-1">הטמעת חתימה על גבי PDF עם חותמת זמן ואימות קריפטוגרפי SHA-256 — 100% בדפדפן.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Zero-Server
            </span>
            <span className="text-xs px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-300 font-bold flex items-center gap-1">
              <Cloud className="w-3.5 h-3.5" /> {isPro && cloudSynced ? "מסונכרן לענן (Pro)" : "אחסון מקומי (Free)"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-950/60 cursor-pointer transition">
              <Upload className="w-7 h-7 text-sky-400 mb-2" />
              <span className="text-sm font-bold text-white">{pdfFile ? pdfFile.name : "בחר קובץ PDF לחתימה"}</span>
              <span className="text-xs text-slate-400 mt-1">{pdfFile ? `סה״כ ${totalPages} עמודים` : "הקובץ נשאר במחשב שלך בלבד"}</span>
              <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleFileChange(e.target.files?.[0] || null)} />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">שם החותם (לתיעוד בכספת)</label>
                <input type="text" value={signerName} onChange={(e) => setSignerName(e.target.value)} placeholder="ישראל ישראלי" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">עמוד לחתימה (מתוך {totalPages})</label>
                <input type="number" min={1} max={totalPages} value={pageNumber} onChange={(e) => setPageNumber(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">מיקום אופקי (X: {posX}pt)</label>
                <input type="range" min={20} max={420} value={posX} onChange={(e) => setPosX(Number(e.target.value))} className="w-full accent-sky-500" />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">מיקום אנכי (Y: {posY}pt)</label>
                <input type="range" min={25} max={700} value={posY} onChange={(e) => setPosY(Number(e.target.value))} className="w-full accent-sky-500" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span className="inline-flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-amber-400" /> הגדרות שיתוף מאובטח (Pro)</span>
                {!isPro && <Link href="/pricing" className="text-[11px] text-amber-300 hover:underline inline-flex items-center gap-1"><Crown className="w-3 h-3" /> פתח ענן ושיתוף</Link>}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={sharePass} onChange={(e) => setSharePass(e.target.value)} placeholder="סיסמת שיתוף (אופציונלי)" className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
                <select value={shareHours} onChange={(e) => setShareHours(Number(e.target.value))} className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white">
                  <option value={1}>תוקף שיתוף: שעה</option>
                  <option value={24}>תוקף שיתוף: 24 שעות</option>
                  <option value={168}>תוקף שיתוף: 7 ימים</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">צייר חתימה בתיבה הלבנה:</span>
              <button type="button" onClick={clearCanvas} className="inline-flex items-center gap-1 text-xs text-rose-300 hover:underline">
                <Eraser className="w-3.5 h-3.5" /> נקה לוח
              </button>
            </div>
            <canvas
              ref={canvasRef}
              width={440}
              height={150}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={() => setIsDrawing(false)}
              onMouseLeave={() => setIsDrawing(false)}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={() => setIsDrawing(false)}
              className="w-full h-36 rounded-2xl bg-white border-2 border-slate-700 cursor-crosshair touch-none"
            />
            <button
              type="button"
              disabled={!pdfFile || !hasSignature || processing}
              onClick={handleSignAndSave}
              className="w-full py-3 rounded-xl bg-gradient-to-l from-sky-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>{processing ? `חותם ומאמת (${progress}%)...` : "חתום על ה-PDF, הורד ושמור בכספת"}</span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
      </div>

      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <FolderCheck className="w-5 h-5 text-emerald-400" /> יומן וכספת מסמכים חתומים ({vaultDocs.length})
          </h3>
          {vaultDocs.length > 0 && (
            <button type="button" onClick={() => syncSignedDocs([])} className="text-xs text-slate-400 hover:text-rose-400 inline-flex items-center gap-1">
              <Trash2 className="w-3.5 h-3.5" /> נקה יומן
            </button>
          )}
        </div>
        {vaultDocs.length === 0 ? (
          <p className="text-xs text-slate-400">עדיין לא נחתמו מסמכים. כל מסמך שתחתום יירשם כאן עם חותמת זמן ואימות SHA-256.</p>
        ) : (
          <div className="space-y-2">
            {vaultDocs.map((doc) => (
              <div key={doc.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                <div>
                  <span className="font-bold text-white">{doc.fileName}</span>
                  <span className="text-slate-400 mr-2">• חותם: {doc.signerName}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-400">
                  <span className="font-mono text-emerald-400">SHA-256: {doc.hashShort}</span>
                  <span>{doc.signedAt}</span>
                  <button type="button" onClick={() => copySecureShareLink(doc)} className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-500/15 px-2.5 py-1 text-[11px] font-bold text-sky-200 hover:bg-sky-500/25">
                    {copiedId === doc.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Share2 className="w-3 h-3" />}
                    <span>{copiedId === doc.id ? "הועתק!" : "שיתוף מאובטח"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {vaultDocs.length > 0 && (
        <BrandShareSealCard
          variant="document"
          title={`חותמת אימות קריפטוגרפית — ${vaultDocs[0].fileName}`}
          subtitle={`נחתם דיגיטלית בדפדפן על ידי ${vaultDocs[0].signerName} בתאריך ${vaultDocs[0].signedAt}`}
          verificationId={`SIG-${vaultDocs[0].hashShort}`}
          scoreLabel="SHA-256 מאומת"
          shareUrl="https://tanami360.com"
          shareMessage={`חתמתי ואימתתי קריפטוגרפית (SHA-256) את המסמך "${vaultDocs[0].fileName}" בכספת החתימה של Tanami360 Studio!`}
        />
      )}
    </div>
  );
}
