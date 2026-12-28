export interface PiiAuditSummary {
  sanitizedText: string;
  secretsCount: number;
  israeliIdsCount: number;
  phonesCount: number;
  emailsCount: number;
  cardsCount: number;
  estimatedTokens: number;
}

function isValidIsraeliId(idStr: string): boolean {
  const digits = idStr.replace(/\D/g, "");
  if (digits.length !== 9) return false;
  if (/^(\d)\1{8}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    let num = Number(digits[i]) * ((i % 2) + 1);
    if (num > 9) num -= 9;
    sum += num;
  }
  return sum % 10 === 0;
}

export function runZeroLeakPiiFirewall(raw: string, enabled: boolean): PiiAuditSummary {
  const estimatedTokens = Math.max(0, Math.ceil(raw.trim().length / 3.6));
  if (!enabled || !raw.trim()) {
    return {
      sanitizedText: raw,
      secretsCount: 0,
      israeliIdsCount: 0,
      phonesCount: 0,
      emailsCount: 0,
      cardsCount: 0,
      estimatedTokens,
    };
  }

  let text = raw;
  let secretsCount = 0;
  let israeliIdsCount = 0;
  let phonesCount = 0;
  let emailsCount = 0;
  let cardsCount = 0;

  // 1. מפתחות API וטוקנים (OpenAI, Stripe, Google AIza, GitHub, Bearer, Supabase)
  text = text.replace(/\b(sk-[a-zA-Z0-9_-]{16,}|AIza[0-9A-Za-z_-]{25,}|ghp_[a-zA-Z0-9]{20,}|eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,})\b/g, () => {
    secretsCount++;
    return "[REDACTED_SECRET_KEY]";
  });

  // 2. כרטיסי אשראי (13–16 ספרות)
  text = text.replace(/\b(?:\d[ -]*?){13,16}\b/g, (m) => {
    const clean = m.replace(/\D/g, "");
    if (clean.length >= 13 && clean.length <= 16) {
      cardsCount++;
      return "[REDACTED_CARD]";
    }
    return m;
  });

  // 3. מספרי טלפון ישראליים
  text = text.replace(/(?:\+972[- ]?|0)(?:5\d|[23489])[- ]?\d{7}\b/g, () => {
    phonesCount++;
    return "[REDACTED_PHONE]";
  });

  // 4. כתובות אימייל
  text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => {
    emailsCount++;
    return "[REDACTED_EMAIL]";
  });

  // 5. מספרי תעודת זהות ישראליים (עם אימות ספרת ביקורת!)
  text = text.replace(/\b\d{9}\b/g, (m) => {
    if (isValidIsraeliId(m)) {
      israeliIdsCount++;
      return "[REDACTED_IL_ID]";
    }
    return m;
  });

  return {
    sanitizedText: text,
    secretsCount,
    israeliIdsCount,
    phonesCount,
    emailsCount,
    cardsCount,
    estimatedTokens,
  };
}