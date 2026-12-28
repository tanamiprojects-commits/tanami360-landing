"use client";
import React from "react";
import Link from "next/link";
import { FileText, Image as ImageIcon, Video, Sparkles } from "lucide-react";
import { ToolCategory } from "@/lib/tanami/tools-registry";

export function MobileBottomDock({
  activeCat,
  onSelectCat,
}: {
  activeCat: ToolCategory | "all";
  onSelectCat: (c: ToolCategory | "all") => void;
}) {
  const items: { id: ToolCategory | "all"; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: "הכל", icon: <Sparkles className="w-4 h-4" /> },
    { id: "pdf", label: "PDF", icon: <FileText className="w-4 h-4" /> },
    { id: "images", label: "תמונות", icon: <ImageIcon className="w-4 h-4" /> },
    { id: "media", label: "וידאו", icon: <Video className="w-4 h-4" /> },
  ];

  return (
    <nav
      aria-label="ניווט מהיר בנייד"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800/90 px-3 py-2 flex items-center justify-around shadow-2xl"
    >
      {items.map((it) => {
        const isOn = activeCat === it.id;
        return (
          <button
            key={it.id}
            type="button"
            onClick={() => onSelectCat(it.id)}
            className={`flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              isOn
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 scale-105"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {it.icon}
            <span>{it.label}</span>
          </button>
        );
      })}
          <Link href="/flow" className="flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-amber-500/15 text-amber-300 border border-amber-500/30"><Sparkles className="w-4 h-4" /><span>60 שנ׳ פנאי</span></Link>
    </nav>
  );
}