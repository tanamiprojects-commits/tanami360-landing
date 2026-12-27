"use client";

import React, { useEffect, useState } from "react";
import {
  SensoryProfile,
  getSavedSensoryProfile,
  saveSensoryProfile,
} from "@/lib/tanami/sensory-engine";
import SensoryDictionaryModal from "./SensoryDictionaryModal";

export default function SensoryRuntimeHost() {
  const [profile, setProfile] = useState<SensoryProfile>("studio-pro");
  const [visualBanner, setVisualBanner] = useState<"start" | "success" | "error" | null>(null);
  const [dictOpen, setDictOpen] = useState<boolean>(false);

  useEffect(() => {
    const initial = getSavedSensoryProfile();
    setProfile(initial);
    document.documentElement.setAttribute("data-sensory", initial);

    // טעינת העדפת המשתמש מהענן אם המשתמש מחובר
    fetch("/api/user/workspace")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const cloudProfile = data?.workspace?.sensoryProfile as SensoryProfile | undefined;
        if (cloudProfile && ["studio-pro", "subtle", "visual-only", "silent"].includes(cloudProfile)) {
          setProfile(cloudProfile);
          saveSensoryProfile(cloudProfile);
        }
      })
      .catch(() => {});

    const onProfileChange = (e: Event) => {
      const next = (e as CustomEvent<SensoryProfile>).detail;
      if (next) setProfile(next);
    };

    const onVisualCue = (e: Event) => {
      const cue = (e as CustomEvent<"start" | "success" | "error">).detail;
      const current = getSavedSensoryProfile();
      if (current === "silent") return;
      setVisualBanner(cue);
      setTimeout(() => {
        setVisualBanner((prev) => (prev === cue ? null : prev));
      }, 1500);
    };

    const onOpenDict = () => setDictOpen(true);

    window.addEventListener("tanami:sensory-change", onProfileChange);
    window.addEventListener("tanami:visual-cue", onVisualCue);
    window.addEventListener("tanami:open-sensory-dict", onOpenDict);

    return () => {
      window.removeEventListener("tanami:sensory-change", onProfileChange);
      window.removeEventListener("tanami:visual-cue", onVisualCue);
      window.removeEventListener("tanami:open-sensory-dict", onOpenDict);
    };
  }, []);

  const handleProfileChange = (next: SensoryProfile) => {
    setProfile(next);
    saveSensoryProfile(next);
    // סנכרון שקט לפרופיל המשתמש בענן (אם מחובר)
    fetch("/api/user/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspace: { sensoryProfile: next } }),
    }).catch(() => {});
  };

  return (
    <>
      {visualBanner && (
        <div
          aria-live="polite"
          className={`fixed top-0 inset-x-0 z-50 h-1.5 transition-all duration-300 ${
            visualBanner === "start"
              ? "bg-gradient-to-r from-sky-400 via-cyan-300 to-sky-500 animate-pulse"
              : visualBanner === "success"
              ? "bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500"
              : "bg-gradient-to-r from-rose-500 via-amber-500 to-rose-600"
          }`}
        />
      )}

      <SensoryDictionaryModal
        open={dictOpen}
        onClose={() => setDictOpen(false)}
        currentProfile={profile}
        onChangeProfile={handleProfileChange}
      />
    </>
  );
}