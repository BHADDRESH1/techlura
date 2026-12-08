import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";
import { parseGuidelineBlocks } from "./sanitize";

export interface GuidelinePdfInput {
  programTitle: string;
  title: string;
  contentHtml: string;
  version: number;
  updatedDate?: string | null;
  companyLogoBytes?: Uint8Array | null;
}

function wrapTextLines(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateGuidelinePdf(
  input: GuidelinePdfInput
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const pageWidth = 595.28; // A4 Portrait
  const pageHeight = 841.89;
  const marginX = 50;
  const usableWidth = pageWidth - marginX * 2;
  const bottomMargin = 62;

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const navy = rgb(11 / 255, 37 / 255, 69 / 255);
  const sky = rgb(2 / 255, 132 / 255, 199 / 255);
  const slate = rgb(71 / 255, 85 / 255, 105 / 255);
  const darkText = rgb(15 / 255, 23 / 255, 42 / 255);
  const lightSky = rgb(239 / 255, 246 / 255, 255 / 255);

  let embeddedLogo: Awaited<ReturnType<PDFDocument["embedPng"]>> | null = null;
  if (input.companyLogoBytes && input.companyLogoBytes.length > 0) {
    try {
      embeddedLogo = await pdfDoc.embedPng(input.companyLogoBytes);
    } catch {
      try {
        embeddedLogo = await pdfDoc.embedJpg(input.companyLogoBytes);
      } catch {
        embeddedLogo = null;
      }
    }
  }

  const pages: PDFPage[] = [];
  const createPage = (isFirst: boolean): { page: PDFPage; cursorY: number } => {
    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    pages.push(page);

    if (isFirst) {
      page.drawRectangle({
        x: 0,
        y: pageHeight - 108,
        width: pageWidth,
        height: 108,
        color: navy,
      });
      page.drawRectangle({
        x: 0,
        y: pageHeight - 112,
        width: pageWidth,
        height: 4,
        color: sky,
      });

      if (embeddedLogo) {
        page.drawRectangle({
          x: marginX,
          y: pageHeight - 80,
          width: 48,
          height: 48,
          color: rgb(1, 1, 1),
        });
        page.drawImage(embeddedLogo, {
          x: marginX + 3,
          y: pageHeight - 77,
          width: 42,
          height: 42,
        });
      }

      const titleX = embeddedLogo ? marginX + 62 : marginX;
      page.drawText("TECHLURA", {
        x: titleX,
        y: pageHeight - 50,
        size: 18,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
      page.drawText("INTERNSHIP PROGRAM GUIDELINES", {
        x: titleX,
        y: pageHeight - 68,
        size: 10,
        font: fontBold,
        color: rgb(125 / 255, 211 / 255, 252 / 255),
      });

      const metaText = `Version v${input.version}  |  ${input.updatedDate || new Date().toISOString().slice(0, 10)}`;
      const metaWidth = fontRegular.widthOfTextAtSize(metaText, 9);
      page.drawText(metaText, {
        x: pageWidth - marginX - metaWidth,
        y: pageHeight - 52,
        size: 9,
        font: fontRegular,
        color: rgb(224 / 255, 242 / 255, 254 / 255),
      });

      // Program & Document Header Box
      page.drawRectangle({
        x: marginX,
        y: pageHeight - 190,
        width: usableWidth,
        height: 62,
        color: lightSky,
        borderColor: sky,
        borderWidth: 0.75,
      });
      page.drawText(`Program: ${input.programTitle}`, {
        x: marginX + 14,
        y: pageHeight - 150,
        size: 10,
        font: fontBold,
        color: sky,
      });
      const titleLines = wrapTextLines(
        input.title,
        fontBold,
        14,
        usableWidth - 28
      );
      page.drawText(titleLines[0] || input.title, {
        x: marginX + 14,
        y: pageHeight - 172,
        size: 14,
        font: fontBold,
        color: navy,
      });

      return { page, cursorY: pageHeight - 218 };
    }

    page.drawRectangle({
      x: 0,
      y: pageHeight - 44,
      width: pageWidth,
      height: 44,
      color: navy,
    });
    page.drawText(`TECHLURA • ${input.programTitle} Guidelines (v${input.version})`, {
      x: marginX,
      y: pageHeight - 27,
      size: 10,
      font: fontBold,
      color: rgb(1, 1, 1),
    });

    return { page, cursorY: pageHeight - 76 };
  };

  let { page, cursorY } = createPage(true);

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < bottomMargin) {
      ({ page, cursorY } = createPage(false));
    }
  };

  const blocks = parseGuidelineBlocks(input.contentHtml);
  if (blocks.length === 0) {
    blocks.push({
      kind: "paragraph",
      text: "Follow the project scope, coding standards, documentation, and submission instructions carefully.",
    });
  }

  for (const block of blocks) {
    if (block.kind === "heading") {
      ensureSpace(34);
      cursorY -= 8;
      const lines = wrapTextLines(block.text, fontBold, 13, usableWidth);
      for (const line of lines) {
        ensureSpace(20);
        page.drawText(line, {
          x: marginX,
          y: cursorY,
          size: 13,
          font: fontBold,
          color: navy,
        });
        cursorY -= 18;
      }
      page.drawLine({
        start: { x: marginX, y: cursorY + 8 },
        end: { x: marginX + 110, y: cursorY + 8 },
        thickness: 1.5,
        color: sky,
      });
      cursorY -= 8;
    } else if (block.kind === "subheading") {
      ensureSpace(26);
      cursorY -= 4;
      const lines = wrapTextLines(block.text, fontBold, 11.5, usableWidth);
      for (const line of lines) {
        ensureSpace(17);
        page.drawText(line, {
          x: marginX,
          y: cursorY,
          size: 11.5,
          font: fontBold,
          color: sky,
        });
        cursorY -= 16;
      }
      cursorY -= 4;
    } else if (block.kind === "bullet" || block.kind === "numbered") {
      const prefix = block.kind === "numbered" ? `${block.index ?? 1}.` : "•";
      const indentX = marginX + 18;
      const lines = wrapTextLines(block.text, fontRegular, 10.5, usableWidth - 18);
      for (let i = 0; i < lines.length; i++) {
        ensureSpace(16);
        if (i === 0) {
          page.drawText(prefix, {
            x: marginX + 4,
            y: cursorY,
            size: 10.5,
            font: fontBold,
            color: sky,
          });
        }
        page.drawText(lines[i], {
          x: indentX,
          y: cursorY,
          size: 10.5,
          font: fontRegular,
          color: darkText,
        });
        cursorY -= 15.5;
      }
      cursorY -= 3;
    } else {
      const lines = wrapTextLines(block.text, fontRegular, 10.5, usableWidth);
      for (const line of lines) {
        ensureSpace(16);
        page.drawText(line, {
          x: marginX,
          y: cursorY,
          size: 10.5,
          font: fontRegular,
          color: darkText,
        });
        cursorY -= 15.5;
      }
      cursorY -= 6;
    }
  }

  // Draw uniform footers with Page X of Y
  const totalPages = pages.length;
  for (let i = 0; i < totalPages; i++) {
    const p = pages[i];
    p.drawLine({
      start: { x: marginX, y: 42 },
      end: { x: pageWidth - marginX, y: 42 },
      thickness: 0.75,
      color: rgb(203 / 255, 213 / 255, 225 / 255),
    });
    p.drawText(
      "TECHLURA  |  hr.techlura@gmail.com  |  Udyam Reg: UDYAM-AP-08-0104793",
      {
        x: marginX,
        y: 26,
        size: 8.5,
        font: fontRegular,
        color: slate,
      }
    );
    const pageLabel = `Page ${i + 1} of ${totalPages}`;
    const pWidth = fontBold.widthOfTextAtSize(pageLabel, 8.5);
    p.drawText(pageLabel, {
      x: pageWidth - marginX - pWidth,
      y: 26,
      size: 8.5,
      font: fontBold,
      color: navy,
    });
  }

  pdfDoc.setTitle(`${input.programTitle} - ${input.title}`);
  pdfDoc.setAuthor("TECHLURA");
  pdfDoc.setSubject("TECHLURA Internship Guidelines");
  return pdfDoc.save();
}
