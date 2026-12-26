"use client";
export function useLanguage() {
  return { locale: "he" as const, dir: "rtl" as const, t: (k: string) => k };
}