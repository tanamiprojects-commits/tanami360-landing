export interface MyVaultItem {
  id: string;
  name: string;
  category: string;
  area: "home" | "office" | "warehouse" | "other";
  location: string;
  notes: string;
  tags: string[];
  section: "home" | "hidden" | "vault";
  secretValue?: string;
  updatedAt: string;
}

export interface MyVaultShareRecord {
  id: string;
  shareType: string;
  title: string;
  content: string;
  targetPerson: string;
  purpose: string;
  createdAt: string;
}

export interface MyVaultAdminSettings {
  enabled: boolean;
  freeItemsLimit: number;
  oneTimePriceIls: number;
  allowCloudSync: boolean;
  enforceAes256: boolean;
  allowGuestMode: boolean;
  announcementBanner: string;
}

export const DEFAULT_MY_VAULT_ADMIN: MyVaultAdminSettings = {
  enabled: true,
  freeItemsLimit: 10,
  oneTimePriceIls: 39,
  allowCloudSync: true,
  enforceAes256: true,
  allowGuestMode: true,
  announcementBanner: "הכספת האישית והמשרדית של Tanami360 — שמירת חפצים, סודות ושיתופים מאובטחים בהצפנת קצה-לקצה.",
};

export const MY_VAULT_CATEGORIES = [
  { id: "documents", label: "מסמכים וחוזים", icon: "📄" },
  { id: "keys", label: "מפתחות וקודים", icon: "🔑" },
  { id: "electronics", label: "אלקטרוניקה", icon: "📱" },
  { id: "jewelry", label: "תכשיטים ויקרי ערך", icon: "💎" },
  { id: "cash", label: "מזומן וכרטיסים", icon: "💵" },
  { id: "crypto", label: "ארנקי קריפטו", icon: "🪙" },
  { id: "medicine", label: "תרופות ורפואה", icon: "💊" },
  { id: "tools", label: "כלי עבודה וציוד", icon: "🔧" },
  { id: "office", label: "ציוד משרדי", icon: "📎" },
  { id: "car", label: "רכב ורישוי", icon: "🚗" },
  { id: "home", label: "בית ומחסן", icon: "🏠" },
  { id: "other", label: "אחר", icon: "📦" },
];

export const MY_VAULT_AREAS = [
  { id: "home", label: "בית" },
  { id: "office", label: "משרד" },
  { id: "warehouse", label: "מחסן" },
  { id: "other", label: "אחר" },
] as const;

export async function encryptVaultPayload(plainText: string, pin: string): Promise<string> {
  if (!pin || typeof window === "undefined" || !window.crypto?.subtle) return plainText;
  const enc = new TextEncoder();
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const keyMaterial = await window.crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveKey"]);
  const key = await window.crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );
  const cipher = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(plainText));
  const combined = new Uint8Array(salt.length + iv.length + cipher.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(cipher), salt.length + iv.length);
  return "AES256:" + btoa(String.fromCharCode(...combined));
}

export async function decryptVaultPayload(cipherText: string, pin: string): Promise<string | null> {
  if (!cipherText.startsWith("AES256:")) return cipherText;
  if (!pin || typeof window === "undefined" || !window.crypto?.subtle) return null;
  try {
    const raw = Uint8Array.from(atob(cipherText.slice(7)), (c) => c.charCodeAt(0));
    const salt = raw.slice(0, 16);
    const iv = raw.slice(16, 28);
    const data = raw.slice(28);
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveKey"]);
    const key = await window.crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    const plain = await window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
    return new TextDecoder().decode(plain);
  } catch {
    return null;
  }
}