import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

export interface CertificateRenderInput {
  certificateNumber: string;
  internName: string;
  programTitle: string;
  durationLabel: string;
  startDate?: string | null;
  completionDate: string;
  issuedDate?: string | null;
  verificationUrl: string;
  authorizedSignatoryName?: string | null;
  authorizedSignatoryTitle?: string | null;
  companyLogoBytes?: Uint8Array | null;
  templateBytes?: Uint8Array | null;
  isDemonstrationTemplate: boolean;
}

export function formatDateDDMMYYYY(dateInput: string | null | undefined): string {
  if (!dateInput) return "--/--/----";
  const match = dateInput.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return dateInput;
  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).formatToParts(d);
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  return `${day}/${month}/${year}`;
}

export function formatInternshipDurationPhrase(durationLabel: string): string {
  const trimmed = durationLabel.trim();
  const match = trimmed.match(/^(\d+)\s+(day|days|week|weeks|month|months)$/i);
  if (match) {
    const qty = match[1];
    const unitRaw = match[2].toLowerCase();
    const unit = unitRaw.endsWith("s") ? unitRaw.slice(0, -1) : unitRaw;
    return `${qty}-${unit} internship`;
  }
  if (/internship/i.test(trimmed)) return trimmed;
  return `${trimmed} internship`;
}

export function deriveStartDate(
  completionDate: string,
  durationLabel: string,
  explicitOrVerifiedDate?: string | null
): string {
  const compMatch = completionDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (explicitOrVerifiedDate) {
    const expMatch = explicitOrVerifiedDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (expMatch) {
      const candidate = `${expMatch[1]}-${expMatch[2]}-${expMatch[3]}`;
      if (!compMatch || candidate <= `${compMatch[1]}-${compMatch[2]}-${compMatch[3]}`) {
        return candidate;
      }
    }
  }

  if (!compMatch) return completionDate;
  const dt = new Date(
    Date.UTC(Number(compMatch[1]), Number(compMatch[2]) - 1, Number(compMatch[3]))
  );
  const lower = durationLabel.toLowerCase();
  const numMatch = lower.match(/(\d+)/);
  const qty = numMatch ? Number(numMatch[1]) : 1;

  if (lower.includes("month")) {
    dt.setUTCMonth(dt.getUTCMonth() - qty);
  } else if (lower.includes("week")) {
    dt.setUTCDate(dt.getUTCDate() - qty * 7);
  } else {
    dt.setUTCDate(dt.getUTCDate() - qty);
  }

  return dt.toISOString().slice(0, 10);
}

interface TextSegment {
  text: string;
  font: PDFFont;
  color: ReturnType<typeof rgb>;
}

function measureSegments(segments: TextSegment[], fontSize: number): number {
  return segments.reduce(
    (sum, seg) => sum + seg.font.widthOfTextAtSize(seg.text, fontSize),
    0
  );
}

function drawCenteredSegments(
  page: PDFPage,
  segments: TextSegment[],
  y: number,
  fontSize: number,
  pageWidth: number
) {
  const totalWidth = measureSegments(segments, fontSize);
  let cursorX = (pageWidth - totalWidth) / 2;
  for (const seg of segments) {
    page.drawText(seg.text, {
      x: cursorX,
      y,
      size: fontSize,
      font: seg.font,
      color: seg.color,
    });
    cursorX += seg.font.widthOfTextAtSize(seg.text, fontSize);
  }
}

function fitFontSize(
  text: string,
  font: PDFFont,
  maxSize: number,
  minSize: number,
  maxWidth: number
): number {
  let size = maxSize;
  while (size > minSize && font.widthOfTextAtSize(text, size) > maxWidth) {
    size -= 0.5;
  }
  return size;
}

function isPdfBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  return (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

async function generateQrPngBytes(verificationUrl: string): Promise<Uint8Array> {
  const qrDataUrl = await QRCode.toDataURL(verificationUrl, {
    width: 240,
    margin: 1,
    color: { dark: "#191466", light: "#FFFFFF" },
  });
  const qrBase64 = qrDataUrl.split(",")[1];
  return Uint8Array.from(Buffer.from(qrBase64, "base64"));
}

async function populateOfficialTemplate(
  pdfDoc: PDFDocument,
  page: PDFPage,
  input: CertificateRenderInput
): Promise<Uint8Array> {
  const { width, height } = page.getSize();
  const sx = width / 842;
  const sy = height / 595;

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontName = await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic);

  const white = rgb(1, 1, 1);
  const deepNavy = rgb(0.1, 0.08, 0.4); // #1A1466
  const slate = rgb(0.3, 0.33, 0.38); // #4D5461
  const amber = rgb(180 / 255, 83 / 255, 9 / 255);

  const maskBox = (x: number, y: number, w: number, h: number) => {
    page.drawRectangle({
      x: x * sx,
      y: y * sy,
      width: w * sx,
      height: h * sy,
      color: white,
    });
  };

  // 1. Candidate Full Name (template baseline y=310; gradient rule below sits at y=297.4..299)
  maskBox(140, 301, 562, 44);
  const candidateName = input.internName.trim() || "Intern";
  const maxNameWidth = 540 * sx;
  const nameSize = fitFontSize(
    candidateName,
    fontName,
    34 * sy,
    17 * sy,
    maxNameWidth
  );
  const nameWidth = fontName.widthOfTextAtSize(candidateName, nameSize);
  page.drawText(candidateName, {
    x: (width - nameWidth) / 2,
    y: 311 * sy,
    size: nameSize,
    font: fontName,
    color: deepNavy,
  });

  // 2. Cover body lines 1 & 2 (y=265 and y=243) as one clean rectangle so original descenders between lines are fully cleared
  maskBox(72, 237, 698, 45);
  const durationPhrase = formatInternshipDurationPhrase(input.durationLabel);
  const line1Segments: TextSegment[] = [
    { text: "has successfully completed the ", font: fontRegular, color: slate },
    { text: durationPhrase, font: fontBold, color: deepNavy },
    { text: " as ", font: fontRegular, color: slate },
    { text: input.programTitle.trim(), font: fontBold, color: deepNavy },
    { text: " at ", font: fontRegular, color: slate },
    { text: "TECHLURA", font: fontBold, color: deepNavy },
    { text: ",", font: fontRegular, color: slate },
  ];

  const maxBodyWidth = 652 * sx;
  let line1Size = 11.5 * sy;
  while (
    line1Size > 8.5 * sy &&
    measureSegments(line1Segments, line1Size) > maxBodyWidth
  ) {
    line1Size -= 0.4 * sy;
  }

  if (measureSegments(line1Segments, line1Size) <= maxBodyWidth) {
    drawCenteredSegments(page, line1Segments, 265 * sy, line1Size, width);
  } else {
    // Two-line graceful wrap if position title is extraordinarily long
    const topSegs = line1Segments.slice(0, 3);
    const botSegs = line1Segments.slice(3);
    const safeWrapSize = 10 * sy;
    drawCenteredSegments(page, topSegs, 271 * sy, safeWrapSize, width);
    drawCenteredSegments(page, botSegs, 258 * sy, safeWrapSize, width);
  }

  // 3. Body line 2 (y=243): "from DD/MM/YYYY to DD/MM/YYYY, and has satisfactorily completed all assigned project tasks."
  const resolvedStart = deriveStartDate(
    input.completionDate,
    input.durationLabel,
    input.startDate
  );
  const startStr = formatDateDDMMYYYY(resolvedStart);
  const compStr = formatDateDDMMYYYY(input.completionDate);

  const line2Segments: TextSegment[] = [
    { text: "from ", font: fontRegular, color: slate },
    { text: startStr, font: fontBold, color: deepNavy },
    { text: " to ", font: fontRegular, color: slate },
    { text: compStr, font: fontBold, color: deepNavy },
    {
      text: ", and has satisfactorily completed all assigned project tasks.",
      font: fontRegular,
      color: slate,
    },
  ];
  let line2Size = 11.5 * sy;
  while (
    line2Size > 9 * sy &&
    measureSegments(line2Segments, line2Size) > maxBodyWidth
  ) {
    line2Size -= 0.4 * sy;
  }
  drawCenteredSegments(page, line2Segments, 243 * sy, line2Size, width);

  // 4. Date of Issue value above horizontal line (line sits at y=117, text baseline at y=125)
  maskBox(162, 120, 175, 22);
  const issueStr = formatDateDDMMYYYY(
    input.issuedDate || new Date().toISOString().slice(0, 10)
  );
  page.drawText(issueStr, {
    x: 165 * sx,
    y: 125 * sy,
    size: 12 * sy,
    font: fontBold,
    color: deepNavy,
  });

  // 5. Certificate ID below Date of Issue label (x=165, y=87)
  maskBox(162, 81, 185, 17);
  const certIdText = `Certificate ID: ${input.certificateNumber}`;
  const certIdSize = fitFontSize(certIdText, fontRegular, 9 * sy, 7 * sy, 180 * sx);
  page.drawText(certIdText, {
    x: 165 * sx,
    y: 87 * sy,
    size: certIdSize,
    font: fontRegular,
    color: slate,
  });

  // 6. Live Certificate Verification QR Code replacing static placeholder box (x=429, y=51.3, w=38, h=37.4)
  maskBox(427, 49.5, 42, 41.5);
  const qrBytes = await generateQrPngBytes(input.verificationUrl);
  const qrImage = await pdfDoc.embedPng(qrBytes);
  page.drawImage(qrImage, {
    x: 428.5 * sx,
    y: 50.8 * sy,
    width: 39 * sx,
    height: 39 * sy,
  });

  // 7. Keep demonstration safeguard notice visible when official signatory is pending/marked demo
  if (input.isDemonstrationTemplate) {
    const demoText =
      "DEMONSTRATION CERTIFICATE TEMPLATE - NOT AN OFFICIALLY SIGNED RECORD";
    const demoSize = 7.5 * sy;
    const demoWidth = fontBold.widthOfTextAtSize(demoText, demoSize);
    page.drawText(demoText, {
      x: (width - demoWidth) / 2,
      y: 12 * sy,
      size: demoSize,
      font: fontBold,
      color: amber,
    });
  }

  return pdfDoc.save();
}

export async function generateCertificatePdf(
  input: CertificateRenderInput
): Promise<Uint8Array> {
  // Primary path: use uploaded official TECHLURA certificate PDF template
  if (input.templateBytes && input.templateBytes.length > 0) {
    if (isPdfBytes(input.templateBytes)) {
      const pdfDoc = await PDFDocument.load(input.templateBytes);
      const page = pdfDoc.getPages()[0];
      if (page) {
        return populateOfficialTemplate(pdfDoc, page, input);
      }
    } else {
      // Uploaded PNG/JPG certificate template image
      try {
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([842, 595]);
        let bgImage;
        try {
          bgImage = await pdfDoc.embedPng(input.templateBytes);
        } catch {
          bgImage = await pdfDoc.embedJpg(input.templateBytes);
        }
        page.drawImage(bgImage, { x: 0, y: 0, width: 842, height: 595 });
        return populateOfficialTemplate(pdfDoc, page, input);
      } catch {
        // Fall through to legacy vector fallback if image format unrecognized
      }
    }
  }

  // Fallback vector layout (used only if no template file was available)
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([841.89, 595.28]);
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const navy = rgb(11 / 255, 37 / 255, 69 / 255);
  const sky = rgb(2 / 255, 132 / 255, 199 / 255);
  const lightSky = rgb(224 / 255, 242 / 255, 254 / 255);
  const slate = rgb(71 / 255, 85 / 255, 105 / 255);
  const darkSlate = rgb(15 / 255, 23 / 255, 42 / 255);
  const amber = rgb(180 / 255, 83 / 255, 9 / 255);

  page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(1, 1, 1) });
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: navy,
    borderWidth: 3,
  });
  page.drawRectangle({
    x: 34,
    y: 34,
    width: width - 68,
    height: height - 68,
    borderColor: sky,
    borderWidth: 1.2,
  });
  page.drawRectangle({
    x: 34,
    y: height - 118,
    width: width - 68,
    height: 84,
    color: lightSky,
  });

  if (input.isDemonstrationTemplate) {
    const demoText =
      "DEMONSTRATION CERTIFICATE TEMPLATE - NOT AN OFFICIALLY SIGNED RECORD";
    const demoWidth = fontBold.widthOfTextAtSize(demoText, 9.5);
    page.drawText(demoText, {
      x: (width - demoWidth) / 2,
      y: height - 49,
      size: 9.5,
      font: fontBold,
      color: amber,
    });
  }

  let logoDrawn = false;
  if (input.companyLogoBytes && input.companyLogoBytes.length > 0) {
    try {
      const pngImage = await pdfDoc.embedPng(input.companyLogoBytes);
      page.drawImage(pngImage, { x: 56, y: height - 104, width: 52, height: 52 });
      logoDrawn = true;
    } catch {
      try {
        const jpgImage = await pdfDoc.embedJpg(input.companyLogoBytes);
        page.drawImage(jpgImage, { x: 56, y: height - 104, width: 52, height: 52 });
        logoDrawn = true;
      } catch {
        logoDrawn = false;
      }
    }
  }
  if (!logoDrawn) {
    page.drawRectangle({ x: 56, y: height - 104, width: 52, height: 52, color: navy });
    page.drawText("TL", {
      x: 68,
      y: height - 86,
      size: 22,
      font: fontBold,
      color: rgb(1, 1, 1),
    });
  }

  page.drawText("TECHLURA", { x: 122, y: height - 78, size: 24, font: fontBold, color: navy });
  page.drawText("Innovation Elevated, Values Upheld", {
    x: 122,
    y: height - 98,
    size: 10,
    font: fontRegular,
    color: slate,
  });

  const idLabel = `Certificate ID: ${input.certificateNumber}`;
  const idWidth = fontBold.widthOfTextAtSize(idLabel, 10);
  page.drawText(idLabel, {
    x: width - 56 - idWidth,
    y: height - 84,
    size: 10,
    font: fontBold,
    color: navy,
  });

  const heading = "CERTIFICATE OF INTERNSHIP COMPLETION";
  const headingWidth = fontBold.widthOfTextAtSize(heading, 22);
  page.drawText(heading, {
    x: (width - headingWidth) / 2,
    y: height - 172,
    size: 22,
    font: fontBold,
    color: navy,
  });

  page.drawLine({
    start: { x: width / 2 - 120, y: height - 186 },
    end: { x: width / 2 + 120, y: height - 186 },
    thickness: 2,
    color: sky,
  });

  const subtitle = "This is to certify that";
  const subWidth = fontItalic.widthOfTextAtSize(subtitle, 14);
  page.drawText(subtitle, {
    x: (width - subWidth) / 2,
    y: height - 224,
    size: 14,
    font: fontItalic,
    color: slate,
  });

  const nameSize = fitFontSize(input.internName, fontBold, 32, 18, 680);
  const nameWidth = fontBold.widthOfTextAtSize(input.internName, nameSize);
  page.drawText(input.internName, {
    x: (width - nameWidth) / 2,
    y: height - 268,
    size: nameSize,
    font: fontBold,
    color: darkSlate,
  });

  const line1 = "has successfully completed the practical internship program in";
  const l1Width = fontRegular.widthOfTextAtSize(line1, 13.5);
  page.drawText(line1, {
    x: (width - l1Width) / 2,
    y: height - 306,
    size: 13.5,
    font: fontRegular,
    color: slate,
  });

  const progSize = fitFontSize(input.programTitle, fontBold, 20, 12, 680);
  const progWidth = fontBold.widthOfTextAtSize(input.programTitle, progSize);
  page.drawText(input.programTitle, {
    x: (width - progWidth) / 2,
    y: height - 340,
    size: progSize,
    font: fontBold,
    color: sky,
  });

  const durationLine = `Duration: ${input.durationLabel}   |   Completion Date: ${formatDateDDMMYYYY(input.completionDate)}`;
  const durWidth = fontBold.widthOfTextAtSize(durationLine, 12.5);
  page.drawText(durationLine, {
    x: (width - durWidth) / 2,
    y: height - 376,
    size: 12.5,
    font: fontBold,
    color: navy,
  });

  const qrBytes = await generateQrPngBytes(input.verificationUrl);
  const qrImage = await pdfDoc.embedPng(qrBytes);
  page.drawImage(qrImage, { x: 62, y: 58, width: 82, height: 82 });

  page.drawText("Verify Certificate:", { x: 156, y: 118, size: 9.5, font: fontBold, color: navy });
  page.drawText(input.verificationUrl, { x: 156, y: 103, size: 8.5, font: fontRegular, color: slate });

  page.drawLine({
    start: { x: width - 270, y: 102 },
    end: { x: width - 62, y: 102 },
    thickness: 1,
    color: navy,
  });
  const sigName =
    input.authorizedSignatoryName?.trim() || "Authorized Signatory (Pending)";
  const sigTitle = input.authorizedSignatoryTitle?.trim() || "TECHLURA";
  page.drawText(sigName, { x: width - 270, y: 86, size: 11, font: fontBold, color: navy });
  page.drawText(sigTitle, { x: width - 270, y: 70, size: 9.5, font: fontRegular, color: slate });

  return pdfDoc.save();
}
