import type { BBox, DocumentPage, ExtractedField, FieldType, OcrWord } from "@/types/document";

function uid() {
  return `f_${Math.random().toString(36).slice(2, 10)}`;
}

function detectType(label: string, context: string): FieldType {
  const l = (label + " " + context).toLowerCase();
  if (/אימייל|email|e-mail/.test(l)) return "email";
  if (/טלפון|נייד|פלאפון|phone|mobile|tel/.test(l)) return "phone";
  if (/תאריך|date|יום|חודש|שנה/.test(l)) return "date";
  if (/סכום|מחיר|₪|שקל|amount|price|currency|שכר/.test(l)) return "currency";
  if (/ת\.?\s*ז\.?|זהות|passport|מספר זהות/.test(l)) return "number";
  if (/מספר|מס'|number|חשבון|קוד/.test(l)) return "number";
  if (/כתובת|address|רחוב|עיר|מיקוד|ישוב/.test(l)) return "address";
  if (/חתימה|signature/.test(l)) return "signature";
  if (/הצהרה|מאשר|מסכים|declaration|confirm|agree|אני מצהיר/.test(l)) return "declaration";
  if (/שם משפחה|שם פרטי|full name|first name|last name|שם מלא/.test(l)) return "text_short";
  if (/פרטים|תיאור|הסבר|נימוק|details|description|reason|הערות|תוכן/.test(l)) return "text_long";
  return "text_short";
}

function isHebrew(s: string) {
  return /[\u0590-\u05FF]/.test(s);
}

function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[״"']/g, "")
    .replace(/[^\w\u0590-\u05FF]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function unionBBox(boxes: BBox[]): BBox {
  return {
    x0: Math.min(...boxes.map((b) => b.x0)),
    y0: Math.min(...boxes.map((b) => b.y0)),
    x1: Math.max(...boxes.map((b) => b.x1)),
    y1: Math.max(...boxes.map((b) => b.y1)),
  };
}

/** Group OCR words into visual lines by Y center proximity */
function groupLines(words: OcrWord[]): { text: string; words: OcrWord[]; bbox: BBox }[] {
  if (!words.length) return [];
  const sorted = [...words].sort((a, b) => {
    const ya = (a.bbox.y0 + a.bbox.y1) / 2;
    const yb = (b.bbox.y0 + b.bbox.y1) / 2;
    if (Math.abs(ya - yb) > 12) return ya - yb;
    return a.bbox.x0 - b.bbox.x0;
  });

  const lines: OcrWord[][] = [];
  let current: OcrWord[] = [];
  let currentY = -999;

  for (const w of sorted) {
    const cy = (w.bbox.y0 + w.bbox.y1) / 2;
    const h = Math.max(10, w.bbox.y1 - w.bbox.y0);
    if (!current.length || Math.abs(cy - currentY) <= h * 0.7) {
      current.push(w);
      currentY = current.length === 1 ? cy : (currentY * (current.length - 1) + cy) / current.length;
    } else {
      lines.push(current);
      current = [w];
      currentY = cy;
    }
  }
  if (current.length) lines.push(current);

  return lines.map((ws) => {
    // Sort words right-to-left for Hebrew-heavy lines
    const heCount = ws.filter((w) => isHebrew(w.text)).length;
    const ordered = [...ws].sort((a, b) =>
      heCount > ws.length / 2 ? b.bbox.x0 - a.bbox.x0 : a.bbox.x0 - b.bbox.x0
    );
    return {
      text: ordered.map((w) => w.text).join(" "),
      words: ws,
      bbox: unionBBox(ws.map((w) => w.bbox)),
    };
  });
}

function findLabelBBox(label: string, words: OcrWord[]): BBox | undefined {
  if (!words.length || !label.trim()) return undefined;
  const tokens = normalize(label).split(/\s+/).filter((t) => t.length > 1);
  if (!tokens.length) return undefined;
  const wNorm = words.map((w) => ({ ...w, n: normalize(w.text) }));

  for (let i = 0; i < wNorm.length; i++) {
    let j = 0;
    let k = i;
    const matched: OcrWord[] = [];
    while (j < tokens.length && k < wNorm.length) {
      if (!wNorm[k].n) {
        k++;
        continue;
      }
      if (wNorm[k].n.includes(tokens[j]) || tokens[j].includes(wNorm[k].n)) {
        matched.push(wNorm[k]);
        j++;
        k++;
      } else if (matched.length === 0) break;
      else break;
    }
    if (matched.length && j >= Math.min(tokens.length, Math.max(1, Math.ceil(tokens.length * 0.6)))) {
      return unionBBox(matched.map((m) => m.bbox));
    }
  }
  const t0 = tokens[0];
  const hit = wNorm.find((w) => w.n.length > 1 && (w.n.includes(t0) || t0.includes(w.n)));
  return hit?.bbox;
}

function estimateValueBBox(
  labelBox: BBox | undefined,
  pageWidth: number,
  pageHeight: number,
  type: FieldType,
  isRtl: boolean,
  fieldIndex: number
): BBox {
  const long = type === "text_long" || type === "address";
  const minW = Math.max(80, pageWidth * 0.2);

  if (labelBox) {
    const lineH = Math.max(16, labelBox.y1 - labelBox.y0);
    if (isRtl) {
      // Blank area typically to the LEFT of Hebrew label
      let x1 = labelBox.x0 - 6;
      let x0 = x1 - (long ? pageWidth * 0.4 : pageWidth * 0.25);
      if (x1 < 20) {
        // Label near left edge — put value below label
        return {
          x0: Math.max(8, labelBox.x0),
          y0: labelBox.y1 + 4,
          x1: Math.min(pageWidth - 8, labelBox.x0 + minW),
          y1: labelBox.y1 + 4 + lineH * (long ? 2.2 : 1.2),
        };
      }
      x0 = Math.max(8, x0);
      x1 = Math.max(x0 + minW * 0.5, x1);
      return {
        x0,
        y0: labelBox.y0 - 2,
        x1: Math.min(labelBox.x0 - 4, x1),
        y1: labelBox.y1 + (long ? lineH * 1.8 : 4),
      };
    }
    // LTR — value to the right
    const x0 = Math.min(pageWidth - minW - 8, labelBox.x1 + 8);
    return {
      x0,
      y0: labelBox.y0 - 2,
      x1: Math.min(pageWidth - 8, x0 + (long ? pageWidth * 0.4 : pageWidth * 0.25)),
      y1: labelBox.y1 + (long ? lineH * 1.8 : 4),
    };
  }

  // No label position: spread vertically so values don't stack on one spot
  const y = pageHeight * 0.12 + fieldIndex * Math.max(28, pageHeight * 0.035);
  return {
    x0: pageWidth * 0.12,
    y0: Math.min(pageHeight * 0.9, y),
    x1: pageWidth * 0.88,
    y1: Math.min(pageHeight * 0.95, y + 24),
  };
}

/** Labels that look like form fields even without colon */
const FIELD_HINT =
  /שם|כתובת|טלפון|נייד|דוא.?ל|אימייל|תאריך|מספר|ת\.?\s*ז|זהות|עיר|רחוב|מיקוד|סכום|חתימה|הערות|פרטים|תפקיד|חברה|ארגון|מען|email|name|address|phone|date|city|zip|signature|notes|id\b|amount/i;

function looksLikeFieldLabel(text: string): boolean {
  const t = text.trim();
  if (t.length < 2 || t.length > 60) return false;
  if (/^[\d\s./-]+$/.test(t)) return false;
  if (/^עמוד\s*\d+/i.test(t)) return false;
  if (FIELD_HINT.test(t)) return true;
  if (/[:：]\s*$/.test(t)) return true;
  if (/_{3,}|\.{4,}/.test(t)) return true;
  return false;
}

export function extractFieldsFromText(pages: DocumentPage[]): ExtractedField[] {
  const fields: ExtractedField[] = [];
  const seen = new Set<string>();

  for (const page of pages) {
    const words = page.words || [];
    const pageW = page.width || 1000;
    const pageH = page.height || 1400;
    const linesFromWords = groupLines(words);

    // Prefer structured lines from word boxes; also use plain text lines
    const plainLines = page.text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const lineSources: { text: string; bbox?: BBox }[] = [];

    if (linesFromWords.length) {
      for (const ln of linesFromWords) {
        lineSources.push({ text: ln.text, bbox: ln.bbox });
      }
    }
    for (const t of plainLines) {
      // Avoid exact duplicates
      if (!lineSources.some((s) => normalize(s.text) === normalize(t))) {
        lineSources.push({ text: t });
      }
    }

    for (let i = 0; i < lineSources.length; i++) {
      const line = lineSources[i].text;
      const lineBBox = lineSources[i].bbox;
      const next = lineSources[i + 1]?.text || "";

      // Patterns
      const colonMatch = line.match(/^(.{1,80}?)[:：]\s*(.*)$/);
      const underMatch = line.match(/^(.{2,60}?)\s+(_{3,}|\.{4,}|…+)\s*$/);
      const checkMatch = line.match(/([□☐\[\]✓]|\[\s*\])\s*(.+)$|^(.+?)\s*([□☐\[\]])$/);

      let label: string | null = null;
      let type: FieldType = "text_short";
      let confidence = 0.5;
      let restAfterColon = "";

      if (colonMatch) {
        label = colonMatch[1].trim();
        restAfterColon = (colonMatch[2] || "").trim();
        // If after colon there's already filled content (not blanks), still a field
        if (/^_{2,}|\.{3,}|…+$/.test(restAfterColon) || restAfterColon.length < 2) {
          confidence = 0.85;
        } else {
          confidence = 0.7;
        }
      } else if (underMatch) {
        label = underMatch[1].trim();
        confidence = 0.75;
      } else if (checkMatch) {
        label = (checkMatch[2] || checkMatch[3] || "").trim();
        type = "checkbox";
        confidence = 0.7;
      } else if (looksLikeFieldLabel(line) && !/^[•·\-–]/.test(line)) {
        label = line.replace(/[:：]\s*$/, "").replace(/_{2,}/g, "").trim();
        confidence = 0.55;
      }

      if (!label || label.length < 2 || label.length > 70) continue;
      if (/^\d+$/.test(label)) continue;
      // Skip long paragraph lines
      if (label.split(/\s+/).length > 10) continue;

      const key = normalize(label);
      if (!key || seen.has(key)) continue;
      seen.add(key);

      if (type === "text_short") type = detectType(label, next + " " + restAfterColon);
      const he = isHebrew(label);
      const labelBBox = lineBBox || findLabelBBox(label, words);
      const valueBBox = estimateValueBBox(labelBBox, pageW, pageH, type, he, fields.length);

      // Ensure box has positive size
      if (valueBBox.x1 - valueBBox.x0 < 40) {
        valueBBox.x0 = Math.max(8, valueBBox.x1 - Math.max(80, pageW * 0.22));
      }
      if (valueBBox.y1 - valueBBox.y0 < 14) {
        valueBBox.y1 = valueBBox.y0 + 18;
      }

      fields.push({
        id: uid(),
        name: key.replace(/[^\w\u0590-\u05FF]+/g, "_").slice(0, 40) || `f${fields.length}`,
        labelHe: label,
        labelEn: label,
        type,
        originalInstructions: next && next.length < 100 ? next : undefined,
        required: /חובה|\*|required|mandatory/i.test(line + next),
        maxLength: type === "text_long" ? 2000 : 200,
        confidence,
        pageIndex: page.index,
        aiSuitable: ["text_short", "text_long", "address", "declaration"].includes(type),
        labelBBox,
        valueBBox,
      });
    }
  }

  // Guarantee at least some editable fields from substantial short lines
  if (fields.length < 3) {
    for (const page of pages) {
      const pageW = page.width || 1000;
      const pageH = page.height || 1400;
      const lines = groupLines(page.words || []);
      for (const ln of lines) {
        const t = ln.text.trim();
        if (t.length < 3 || t.length > 40) continue;
        const key = normalize(t);
        if (seen.has(key)) continue;
        if (!FIELD_HINT.test(t) && !/[:：]/.test(t)) continue;
        seen.add(key);
        const he = isHebrew(t);
        const type = detectType(t, "");
        fields.push({
          id: uid(),
          name: `field_${fields.length + 1}`,
          labelHe: t.replace(/[:：]/g, "").trim(),
          labelEn: t.replace(/[:：]/g, "").trim(),
          type,
          required: false,
          confidence: 0.4,
          pageIndex: page.index,
          aiSuitable: true,
          labelBBox: ln.bbox,
          valueBBox: estimateValueBBox(ln.bbox, pageW, pageH, type, he, fields.length),
        });
      }
    }
  }

  return fields;
}

export function guessDocumentType(text: string): string {
  const t = text.toLowerCase();
  if (/בקשה|application|request/.test(t)) return "בקשה / Application";
  if (/חוזה|הסכם|contract|agreement/.test(t)) return "הסכם / Contract";
  if (/חשבונית|invoice|קבלה|receipt/.test(t)) return "חשבונית / Invoice";
  if (/רפואי|medical|clinic|health/.test(t)) return "מסמך רפואי / Medical";
  if (/תעסוקה|employment|שכר|salary/.test(t)) return "תעסוקה / Employment";
  return "מסמך כללי / General form";
}
