"use client";

export type SnippetCategory =
  | "name"
  | "id"
  | "birth"
  | "gender"
  | "marital"
  | "phone"
  | "email"
  | "address"
  | "city"
  | "zip"
  | "date"
  | "other"
  | "custom";

export interface TextSnippet {
  id: string;
  category: SnippetCategory;
  label: string;
  value: string;
  updatedAt: string;
  useCount: number;
}

const KEY = "smartform-snippets-v1";

export const CATEGORY_LABELS: Record<SnippetCategory, { he: string; en: string }> = {
  name: { he: "שם", en: "Name" },
  id: { he: "תעודת זהות", en: "ID" },
  birth: { he: "תאריך לידה", en: "Birth date" },
  gender: { he: "מין", en: "Gender" },
  marital: { he: "מצב משפחתי", en: "Marital status" },
  phone: { he: "טלפון", en: "Phone" },
  email: { he: "אימייל", en: "Email" },
  address: { he: "כתובת", en: "Address" },
  city: { he: "עיר / ישוב", en: "City" },
  zip: { he: "מיקוד", en: "Zip" },
  date: { he: "תאריך", en: "Date" },
  other: { he: "אחר", en: "Other" },
  custom: { he: "טקסט חופשי", en: "Custom text" },
};

/** Common form field presets for quick placement */
export interface FieldPreset {
  id: string;
  labelHe: string;
  labelEn: string;
  category: SnippetCategory;
  tool: "text" | "checkbox" | "signature" | "date";
}

export const FIELD_PRESETS: FieldPreset[] = [
  { id: "first_name", labelHe: "שם פרטי", labelEn: "First name", category: "name", tool: "text" },
  { id: "last_name", labelHe: "שם משפחה", labelEn: "Last name", category: "name", tool: "text" },
  { id: "full_name", labelHe: "שם מלא", labelEn: "Full name", category: "name", tool: "text" },
  { id: "id_number", labelHe: "תעודת זהות", labelEn: "ID number", category: "id", tool: "text" },
  { id: "passport", labelHe: "מספר דרכון", labelEn: "Passport", category: "id", tool: "text" },
  { id: "birth_date", labelHe: "תאריך לידה", labelEn: "Birth date", category: "birth", tool: "text" },
  { id: "gender", labelHe: "מין", labelEn: "Gender", category: "gender", tool: "text" },
  { id: "marital", labelHe: "מצב משפחתי", labelEn: "Marital status", category: "marital", tool: "text" },
  { id: "street", labelHe: "רחוב", labelEn: "Street", category: "address", tool: "text" },
  { id: "house_number", labelHe: "מספר בית", labelEn: "House no.", category: "address", tool: "text" },
  { id: "apartment", labelHe: "דירה", labelEn: "Apartment", category: "address", tool: "text" },
  { id: "neighborhood", labelHe: "שכונה", labelEn: "Neighborhood", category: "address", tool: "text" },
  { id: "city", labelHe: "עיר / ישוב", labelEn: "City", category: "city", tool: "text" },
  { id: "zip", labelHe: "מיקוד", labelEn: "Zip code", category: "zip", tool: "text" },
  { id: "israeli_resident", labelHe: "תושב ישראל", labelEn: "Israeli resident", category: "other", tool: "checkbox" },
  { id: "phone", labelHe: "טלפון נייד", labelEn: "Mobile phone", category: "phone", tool: "text" },
  { id: "phone2", labelHe: "טלפון נוסף", labelEn: "Additional phone", category: "phone", tool: "text" },
  { id: "email", labelHe: "דוא״ל", labelEn: "Email", category: "email", tool: "text" },
  { id: "today", labelHe: "תאריך", labelEn: "Date", category: "date", tool: "date" },
  { id: "signature", labelHe: "חתימה", labelEn: "Signature", category: "other", tool: "signature" },
  { id: "father_name", labelHe: "שם האב", labelEn: "Father's name", category: "name", tool: "text" },
  { id: "mother_name", labelHe: "שם האם", labelEn: "Mother's name", category: "name", tool: "text" },
  { id: "employer", labelHe: "שם מעסיק", labelEn: "Employer", category: "other", tool: "text" },
  { id: "job_title", labelHe: "תפקיד", labelEn: "Job title", category: "other", tool: "text" },
  { id: "bank", labelHe: "בנק", labelEn: "Bank", category: "other", tool: "text" },
  { id: "branch", labelHe: "סניף", labelEn: "Branch", category: "other", tool: "text" },
  { id: "account", labelHe: "מספר חשבון", labelEn: "Account no.", category: "other", tool: "text" },
];

function loadAll(): TextSnippet[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as TextSnippet[];
  } catch {
    return [];
  }
}

function saveAll(list: TextSnippet[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 200)));
}

export function listSnippets(): TextSnippet[] {
  return loadAll().sort((a, b) => b.useCount - a.useCount || b.updatedAt.localeCompare(a.updatedAt));
}

export function listByCategory(cat: SnippetCategory): TextSnippet[] {
  return listSnippets().filter((s) => s.category === cat);
}

export function upsertSnippet(input: {
  category: SnippetCategory;
  label: string;
  value: string;
  id?: string;
}): TextSnippet {
  const list = loadAll();
  const value = input.value.trim();
  if (!value) throw new Error("empty");

  // Merge same category+value
  const existing = list.find(
    (s) =>
      (input.id && s.id === input.id) ||
      (s.category === input.category && s.value === value)
  );
  if (existing) {
    existing.label = input.label || existing.label;
    existing.value = value;
    existing.updatedAt = new Date().toISOString();
    existing.useCount = (existing.useCount || 0) + 1;
    saveAll(list);
    return existing;
  }

  const sn: TextSnippet = {
    id: input.id || `sn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    category: input.category,
    label: input.label || value.slice(0, 40),
    value,
    updatedAt: new Date().toISOString(),
    useCount: 1,
  };
  list.unshift(sn);
  saveAll(list);
  return sn;
}

export function touchSnippet(id: string) {
  const list = loadAll();
  const s = list.find((x) => x.id === id);
  if (!s) return;
  s.useCount = (s.useCount || 0) + 1;
  s.updatedAt = new Date().toISOString();
  saveAll(list);
}

export function deleteSnippet(id: string) {
  saveAll(loadAll().filter((s) => s.id !== id));
}

/** Guess category from field label */
export function guessCategory(label: string): SnippetCategory {
  const l = label.toLowerCase();
  if (/שם פרטי|שם משפחה|שם מלא|first|last|full name|שם האב|שם האם/.test(l)) return "name";
  if (/ת\.?\s*ז|זהות|דרכון|passport|id number/.test(l)) return "id";
  if (/לידה|birth/.test(l)) return "birth";
  if (/מין|gender|זכר|נקבה/.test(l)) return "gender";
  if (/משפחתי|marital|רווק|נשוי/.test(l)) return "marital";
  if (/טלפון|נייד|phone|mobile/.test(l)) return "phone";
  if (/דוא|אימייל|email|mail/.test(l)) return "email";
  if (/מיקוד|zip|postal/.test(l)) return "zip";
  if (/עיר|ישוב|city/.test(l)) return "city";
  if (/רחוב|כתובת|דירה|שכונה|בית|address|street/.test(l)) return "address";
  if (/תאריך|date/.test(l)) return "date";
  return "custom";
}

export function getDefaultValueForPreset(presetId: string): string | undefined {
  const preset = FIELD_PRESETS.find((p) => p.id === presetId);
  if (!preset) return undefined;
  const hits = listByCategory(preset.category);
  // Prefer snippet whose label matches preset
  const match = hits.find((s) => s.label === preset.labelHe || s.label === preset.labelEn);
  return (match || hits[0])?.value;
}
