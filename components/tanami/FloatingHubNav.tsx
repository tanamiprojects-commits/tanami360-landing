"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wrench, ShieldCheck } from "lucide-react";

export default function FloatingHubNav() {
  const pathname = usePathname();
  if (pathname?.startsWith("/tools") || pathname?.startsWith("/admin")) return null;

  return (
    <div dir="rtl" className="fixed bottom-5 left-5 z-50 flex items-center gap-2 bg-slate-950/90 backdrop-blur-md border border-sky-500/40 px-4 py-2.5 rounded-full shadow-2xl shadow-sky-950/60">
      <Link href="/tools" className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-white hover:text-sky-300 transition">
        <Wrench className="w-4 h-4 text-sky-400" />
        <span>אולר הכלים החינמיים של Tanami360</span>
      </Link>
      <span className="text-slate-700">|</span>
      <Link href="/legal" title="פרטיות ותנאי שימוש" className="text-slate-400 hover:text-emerald-400 transition">
        <ShieldCheck className="w-4 h-4" />
      </Link>
    </div>
  );
}