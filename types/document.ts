export type FieldType =
  | "text_short"
  | "text_long"
  | "date"
  | "number"
  | "currency"
  | "phone"
  | "email"
  | "address"
  | "checkbox"
  | "select_one"
  | "select_multi"
  | "signature"
  | "readonly"
  | "declaration"
  | "free_text"
  | "image"
  | "note";

export interface BBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface OcrWord {
  text: string;
  bbox: BBox;
  confidence: number;
}

export interface ExtractedField {
  id: string;
  name: string;
  labelHe: string;
  labelEn: string;
  type: FieldType;
  originalInstructions?: string;
  required: boolean;
  maxLength?: number;
  options?: string[];
  confidence: number;
  pageIndex: number;
  aiSuitable: boolean;
  value?: string;
  checked?: boolean;
  /** data URL for signature drawing or inserted image */
  imageDataUrl?: string;
  labelBBox?: BBox;
  valueBBox?: BBox;
  manual?: boolean;
  /** note style: yellow sticky vs plain */
  noteStyle?: "sticky" | "plain";
  fontSize?: number;
  /** shrink text to fit the drawn box */
  fitText?: boolean;
}

export type JobStatus =
  | "uploaded"
  | "ocr_running"
  | "ocr_done"
  | "fields_ready"
  | "filling"
  | "completed"
  | "error";

export interface DocumentPage {
  index: number;
  text: string;
  width?: number;
  height?: number;
  imageDataUrl?: string;
  words?: OcrWord[];
}

export interface DocumentJob {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: JobStatus;
  fileName: string;
  fileType: string;
  fileSize: number;
  pages: DocumentPage[];
  fields: ExtractedField[];
  documentTypeGuess?: string;
  errorMessage?: string;
  language: "he" | "en" | "mixed";
  paid: boolean;
  plan?: "demo" | "single" | "pack3";
}

export interface AIDraftRequest {
  fieldId: string;
  fieldLabel: string;
  originalInstructions?: string;
  keywords: string;
  facts: string;
  purpose: string;
  style: string;
  length: "short" | "medium" | "long";
  locale: "he" | "en";
}

export interface AIDraftResult {
  draft: string;
  warnings: string[];
}
