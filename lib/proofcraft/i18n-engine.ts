"use client";
export function useStudioLang() {
  return { lang: "he" as const, dir: "rtl" as const, isHe: true, setLang: () => {}, toggleLang: () => {} };
}