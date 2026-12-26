import type { AIDraftRequest, AIDraftResult } from "@/types/document";

/**
 * AI draft helper.
 * - If NEXT_PUBLIC_AI_API_URL + key configured, calls server route.
 * - Otherwise uses deterministic local composer that NEVER invents facts.
 */
export async function generateDraft(req: AIDraftRequest): Promise<AIDraftResult> {
  const warnings: string[] = [];

  // Prefer server API when available
  try {
    const res = await fetch("/api/ai-draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      const data = (await res.json()) as AIDraftResult;
      return data;
    }
  } catch {
    // fall through to local
  }

  return localCompose(req, warnings);
}

function localCompose(req: AIDraftRequest, warnings: string[]): AIDraftResult {
  const facts = req.facts.trim();
  const keywords = req.keywords.trim();
  const purpose = req.purpose.trim();

  if (!facts && !keywords) {
    warnings.push(
      req.locale === "he"
        ? "לא סופקו עובדות או מילות מפתח — לא ניתן ליצור ניסוח אמיתי. הזינו מידע שלכם."
        : "No facts or keywords provided — cannot create a real draft. Enter your own information."
    );
    return { draft: "", warnings };
  }

  // Strict: only rearrange user-provided material
  const pieces: string[] = [];
  if (purpose) {
    pieces.push(
      req.locale === "he" ? `לעניין ${purpose}:` : `Regarding ${purpose}:`
    );
  }
  if (facts) pieces.push(facts);
  if (keywords) {
    pieces.push(
      req.locale === "he"
        ? `נקודות מרכזיות: ${keywords}.`
        : `Key points: ${keywords}.`
    );
  }
  if (req.originalInstructions) {
    pieces.push(
      req.locale === "he"
        ? `(בהתאם להנחיית השדה: ${req.originalInstructions})`
        : `(per field guidance: ${req.originalInstructions})`
    );
  }

  let draft = pieces.join(" ").replace(/\s+/g, " ").trim();

  // Style light touch without adding claims
  if (req.style === "formal" || req.style === "legal") {
    draft =
      req.locale === "he"
        ? `אבקש לציין כי ${draft}`
        : `I hereby note that ${draft}`;
  } else if (req.style === "concise") {
    draft = draft.split(/[.。]/).slice(0, 2).join(". ").slice(0, 280);
  } else if (req.style === "simple") {
    draft = draft.replace(/אבקש לציין כי\s*/g, "").replace(/I hereby note that\s*/gi, "");
  }

  if (req.length === "short") draft = draft.slice(0, 180);
  if (req.length === "long" && facts.length < 40) {
    warnings.push(
      req.locale === "he"
        ? "ביקשתם ניסוח מפורט אך סופק מעט מידע — הורחב רק על בסיס מה שמסרתם."
        : "Detailed length requested but little info given — expanded only from what you provided."
    );
  }

  warnings.push(
    req.locale === "he"
      ? "טיוטה מקומית בלבד: אין המצאת עובדות. בדקו ואשרו לפני שילוב."
      : "Local draft only: no invented facts. Review and approve before inserting."
  );

  return { draft, warnings };
}
