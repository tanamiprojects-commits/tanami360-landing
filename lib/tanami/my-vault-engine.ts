export interface MyVaultMediaAttachment {
  kind: "image" | "video";
  dataUrl: string;
  fileName: string;
  originalSizeKb: number;
  compressedSizeKb: number;
}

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
  media?: MyVaultMediaAttachment;
  updatedAt: string;
}

export interface MyVaultShareRecord {
  id: string;
  shareType: "building_code" | "key_handoff" | "technician_access" | "wifi_alarm" | "quick";
  title: string;
  content: string;
  targetPerson: string;
  purpose: string;
  expiresAt?: string;
  expiryLabel?: string;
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

export const PRO_SHARE_TEMPLATES = [
  {
    id: "building_code",
    label: "קוד כניסה לבניין / אינטרקום",
    title: "גישה לבניין ודירה — בעל מקצוע / שליח",
    purpose: "כניסה חד-פעמית לביצוע עבודה",
    placeholderContent: "קוד אינטרקום ראשי: #1234 | קומה 3, דירה 12 | מעלית מצד שמאל.",
  },
  {
    id: "key_handoff",
    label: "מיקום מפתח שהושאר",
    title: "מיקום מפתח רזרבי / כספת מפתחות",
    purpose: "מסירת מפתח מאובטחת",
    placeholderContent: "המפתח נמצא בתיבת המפתחות שליד הדלת, קוד פתיחה: 4580. נא להחזיר ולסובב את החוגה בסיום.",
  },
  {
    id: "technician_access",
    label: "גישה לטכנאי / קבלן",
    title: "הנחיות גישה ומיקום ארון תקשורת / מים",
    purpose: "תחזוקה ושירות מקצועי",
    placeholderContent: "ארון חשמל ותקשורת בכניסה מימין | שיבר מים ראשי במסתור כביסה.",
  },
  {
    id: "wifi_alarm",
    label: "Wi-Fi וקוד אזעקה זמני",
    title: "פרטי רשת אלחוטית ונטרול אזעקה",
    purpose: "שהייה / עבודה משרדית",
    placeholderContent: "רשת Wi-Fi: Tanami_Guest | סיסמה: Studio2026 | קוד אזעקה זמני: 9012.",
  },
] as const;

export async function compressVaultMediaFile(file: File): Promise<MyVaultMediaAttachment> {
  const originalSizeKb = Math.max(1, Math.round(file.size / 1024));

  if (file.type.startsWith("image/")) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("שגיאה בקריאת התמונה"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("פורמט תמונה לא נתמך"));
        img.onload = () => {
          const maxDim = 960;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve({
              kind: "image",
              dataUrl: String(reader.result || ""),
              fileName: file.name,
              originalSizeKb,
              compressedSizeKb: originalSizeKb,
            });
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const compressedUrl = canvas.toDataURL("image/webp", 0.76);
          const compressedSizeKb = Math.max(1, Math.round((compressedUrl.length * 3) / 4 / 1024));
          resolve({
            kind: "image",
            dataUrl: compressedUrl,
            fileName: file.name.replace(/\.[^.]+$/, ".webp"),
            originalSizeKb,
            compressedSizeKb,
          });
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  if (file.type.startsWith("video/")) {
    if (file.size > 4.5 * 1024 * 1024) {
      throw new Error("הסרטון גדול מ-4.5MB. צלם סרטון קצר (עד 10 שניות) לשמירה מהירה ומכווצת בכספת.");
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("שגיאה בקריאת הסרטון"));
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        resolve({
          kind: "video",
          dataUrl,
          fileName: file.name,
          originalSizeKb,
          compressedSizeKb: originalSizeKb,
        });
      };
      reader.readAsDataURL(file);
    });
  }

  throw new Error("ניתן לצרף תמונה או סרטון קצר בלבד.");
}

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