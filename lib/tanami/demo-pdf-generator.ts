import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function createDemoPdfFile(kind: "smartform" | "studio"): Promise<File> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(StandardFonts.Helvetica);

  const page1 = doc.addPage([595, 842]);
  page1.drawRectangle({ x: 36, y: 740, width: 523, height: 64, color: rgb(0.06, 0.12, 0.24) });
  page1.drawText("TANAMI360 STUDIO - INTERACTIVE DEMO DOCUMENT", { x: 52, y: 766, size: 14, font: fontBold, color: rgb(0.22, 0.74, 0.97) });

  const fields = [
    ["Full Name / Client:", "Israel Israeli"],
    ["ID / Business Number:", "034829104"],
    ["Phone Number:", "050-609-4445"],
    ["Service Date:", "28/12/2026"],
    ["Total Amount (ILS):", "1,250.00 NIS (0% VAT Exempt)"],
  ];

  let yPos = 685;
  fields.forEach(([label, val]) => {
    page1.drawText(label, { x: 52, y: yPos, size: 11, font: fontBold, color: rgb(0.15, 0.2, 0.3) });
    page1.drawRectangle({ x: 220, y: yPos - 6, width: 320, height: 22, borderColor: rgb(0.7, 0.75, 0.82), borderWidth: 1 });
    page1.drawText(val, { x: 230, y: yPos, size: 11, font: fontReg, color: rgb(0.1, 0.1, 0.15) });
    yPos -= 42;
  });

  page1.drawText("Signature Box:", { x: 52, y: 410, size: 11, font: fontBold, color: rgb(0.15, 0.2, 0.3) });
  page1.drawRectangle({ x: 220, y: 365, width: 220, height: 65, borderColor: rgb(0.06, 0.72, 0.5), borderWidth: 1.5 });

  if (kind === "studio") {
    const p2 = doc.addPage([595, 842]);
    p2.drawText("PAGE 2 - APPENDIX & TERMS (DEMO)", { x: 52, y: 770, size: 15, font: fontBold, color: rgb(0.1, 0.15, 0.25) });
    p2.drawText("1. 100% Client-Side Processing - Zero Server Upload.", { x: 52, y: 730, size: 11, font: fontReg });
    p2.drawText("2. Rotate, delete, or reorder pages freely in PDF Studio.", { x: 52, y: 705, size: 11, font: fontReg });

    const p3 = doc.addPage([595, 842]);
    p3.drawText("PAGE 3 - BLANK / EXTRA SCAN PAGE (TRY DELETING ME)", { x: 52, y: 770, size: 14, font: fontBold, color: rgb(0.8, 0.2, 0.2) });
  }

  const bytes = await doc.save();
  const fileName = kind === "smartform" ? "Tanami360_Demo_Form.pdf" : "Tanami360_MultiPage_Demo.pdf";
  return new File([new Uint8Array(bytes)], fileName, { type: "application/pdf" });
}