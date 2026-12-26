"use client";

import type { DocumentJob } from "@/types/document";

const PREFIX = "smartform-job-";
const INDEX_KEY = "smartform-job-index";

function loadIndex(): string[] {
  try {
    const raw = sessionStorage.getItem(INDEX_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function saveIndex(ids: string[]) {
  try {
    sessionStorage.setItem(INDEX_KEY, JSON.stringify(ids.slice(-5)));
  } catch {
    /* ignore */
  }
}

function purgeOld(keepId?: string) {
  const ids = loadIndex();
  for (const id of ids) {
    if (id === keepId) continue;
    try { sessionStorage.removeItem(PREFIX + id); } catch { /* ignore */ }
    try { localStorage.removeItem(PREFIX + id); } catch { /* ignore */ }
  }
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) localStorage.removeItem(k);
    }
  } catch { /* ignore */ }
  saveIndex(keepId ? [keepId] : []);
}

export function saveJob(job: DocumentJob): void {
  const updated = { ...job, updatedAt: new Date().toISOString() };
  const key = PREFIX + job.id;
  const payload = JSON.stringify(updated);
  try {
    sessionStorage.setItem(key, payload);
  } catch {
    purgeOld(job.id);
    try {
      sessionStorage.setItem(key, payload);
    } catch {
      throw new Error("STORAGE_FULL");
    }
  }
  const idx = loadIndex().filter((id) => id !== job.id);
  idx.push(job.id);
  saveIndex(idx);
}

export function loadJob(id: string): DocumentJob | null {
  try {
    const raw = sessionStorage.getItem(PREFIX + id) || localStorage.getItem(PREFIX + id);
    if (!raw) return null;
    return JSON.parse(raw) as DocumentJob;
  } catch {
    return null;
  }
}

export function deleteJob(id: string): void {
  try { sessionStorage.removeItem(PREFIX + id); } catch { /* ignore */ }
  try { localStorage.removeItem(PREFIX + id); } catch { /* ignore */ }
  saveIndex(loadIndex().filter((x) => x !== id));
}

export function listJobs(): DocumentJob[] {
  return loadIndex()
    .map((id) => loadJob(id))
    .filter((j): j is DocumentJob => j !== null);
}
