import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

export interface CertificateRenderInput {
  certificateNumber: string;
  internName: string;
  programTitle: string;
  durationLabel: string;
  completionDate: string;
  verificationUrl: string;
  authorizedSignatoryName?: string | null;
  authorizedSignatoryTitle?: string | null;
  companyLogoBytes?: Uint8Array | null;
  isDemonstrationTemplate: boolean;
}

export async function generateCertificatePdf(
  input: CertificateRenderInput
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  // Landscape A4: 841.89 x 595.28
  const page = pdfDoc.addPage([841.89, 595.28]);
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const navy = rgb(11 / 255, 37 / 255, 69 / 255); // #0B2545
  const sky = rgb(2 / 255, 132 / 255, 199 / 255); // #0284C7
  const lightSky = rgb(224 / 255, 242 / 255, 254 / 255); // #E0F2FE
  const slate = rgb(71 / 255, 85 / 255, 105 / 255);
  const darkSlate = rgb(15 / 255, 23 / 255, 42 / 255);
  const amber = rgb(180 / 255, 83 / 255, 9 / 255);

  // Outer light background accent
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: rgb(1, 1, 1),
  });

  // Outer Navy Border
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: navy,
    borderWidth: 3,
  });

  // Inner Sky Blue Border
  page.drawRectangle({
    x: 34,
    y: 34,
    width: width - 68,
    height: height - 68,
    borderColor: sky,
    borderWidth: 1.2,
  });

  // Top Header Band
  page.drawRectangle({
    x: 34,
    y: height - 118,
    width: width - 68,
    height: 84,
    color: lightSky,
  });

  // Demonstration Template Banner (if official assets not finalized)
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

  // Logo or TL Emblem
  let logoDrawn = false;
  if (input.companyLogoBytes && input.companyLogoBytes.length > 0) {
    try {
      const pngImage = await pdfDoc.embedPng(input.companyLogoBytes);
      page.drawImage(pngImage, {
        x: 56,
        y: height - 104,
        width: 52,
        height: 52,
      });
      logoDrawn = true;
    } catch {
      try {
        const jpgImage = await pdfDoc.embedJpg(input.companyLogoBytes);
        page.drawImage(jpgImage, {
          x: 56,
          y: height - 104,
          width: 52,
          height: 52,
        });
        logoDrawn = true;
      } catch {
        logoDrawn = false;
      }
    }
  }

  if (!logoDrawn) {
    page.drawRectangle({
      x: 56,
      y: height - 104,
      width: 52,
      height: 52,
      color: navy,
    });
    page.drawText("TL", {
      x: 68,
      y: height - 86,
      size: 22,
      font: fontBold,
      color: rgb(1, 1, 1),
    });
  }

  // Company Title & Tagline
  page.drawText("TECHLURA", {
    x: 122,
    y: height - 78,
    size: 24,
    font: fontBold,
    color: navy,
  });
  page.drawText("Innovating. Promoting. Transforming.  |  Chennai, Tamil Nadu, India", {
    x: 122,
    y: height - 98,
    size: 10,
    font: fontRegular,
    color: slate,
  });

  // Certificate ID top right
  const idLabel = `Certificate ID: ${input.certificateNumber}`;
  const idWidth = fontBold.widthOfTextAtSize(idLabel, 10);
  page.drawText(idLabel, {
    x: width - 56 - idWidth,
    y: height - 84,
    size: 10,
    font: fontBold,
    color: navy,
  });

  // Main Heading
  const heading = "CERTIFICATE OF INTERNSHIP COMPLETION";
  const headingWidth = fontBold.widthOfTextAtSize(heading, 22);
  page.drawText(heading, {
    x: (width - headingWidth) / 2,
    y: height - 172,
    size: 22,
    font: fontBold,
    color: navy,
  });

  // Accent divider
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

  // Intern Name
  const nameSize = input.internName.length > 28 ? 26 : 32;
  const nameWidth = fontBold.widthOfTextAtSize(input.internName, nameSize);
  page.drawText(input.internName, {
    x: (width - nameWidth) / 2,
    y: height - 268,
    size: nameSize,
    font: fontBold,
    color: darkSlate,
  });

  // Body lines
  const line1 = "has successfully completed the practical internship program in";
  const l1Width = fontRegular.widthOfTextAtSize(line1, 13.5);
  page.drawText(line1, {
    x: (width - l1Width) / 2,
    y: height - 306,
    size: 13.5,
    font: fontRegular,
    color: slate,
  });

  const progWidth = fontBold.widthOfTextAtSize(input.programTitle, 20);
  page.drawText(input.programTitle, {
    x: (width - progWidth) / 2,
    y: height - 340,
    size: 20,
    font: fontBold,
    color: sky,
  });

  const durationLine = `Duration: ${input.durationLabel}   |   Completion Date: ${input.completionDate}`;
  const durWidth = fontBold.widthOfTextAtSize(durationLine, 12.5);
  page.drawText(durationLine, {
    x: (width - durWidth) / 2,
    y: height - 376,
    size: 12.5,
    font: fontBold,
    color: navy,
  });

  const orgNote =
    "Awarded under Techlura Learning & Development upon verified submission and review.";
  const orgWidth = fontRegular.widthOfTextAtSize(orgNote, 11);
  page.drawText(orgNote, {
    x: (width - orgWidth) / 2,
    y: height - 404,
    size: 11,
    font: fontRegular,
    color: slate,
  });

  // Verification QR Code (Bottom Left)
  const qrDataUrl = await QRCode.toDataURL(input.verificationUrl, {
    width: 180,
    margin: 1,
    color: { dark: "#0B2545", light: "#FFFFFF" },
  });
  const qrBase64 = qrDataUrl.split(",")[1];
  const qrBytes = Uint8Array.from(Buffer.from(qrBase64, "base64"));
  const qrImage = await pdfDoc.embedPng(qrBytes);

  page.drawImage(qrImage, {
    x: 62,
    y: 58,
    width: 82,
    height: 82,
  });

  page.drawText("Verify Certificate:", {
    x: 156,
    y: 118,
    size: 9.5,
    font: fontBold,
    color: navy,
  });
  page.drawText(input.verificationUrl, {
    x: 156,
    y: 103,
    size: 8.5,
    font: fontRegular,
    color: slate,
  });
  page.drawText("Udyam/MSME Registered  |  TECHLURA", {
    x: 156,
    y: 82,
    size: 8.5,
    font: fontBold,
    color: sky,
  });

  // Authorized Signatory (Bottom Right)
  page.drawLine({
    start: { x: width - 270, y: 102 },
    end: { x: width - 62, y: 102 },
    thickness: 1,
    color: navy,
  });

  const sigName =
    input.authorizedSignatoryName?.trim() || "Authorized Signatory (Pending)";
  const sigTitle =
    input.authorizedSignatoryTitle?.trim() || "TECHLURA";

  page.drawText(sigName, {
    x: width - 270,
    y: 86,
    size: 11,
    font: fontBold,
    color: navy,
  });
  page.drawText(sigTitle, {
    x: width - 270,
    y: 70,
    size: 9.5,
    font: fontRegular,
    color: slate,
  });

  return pdfDoc.save();
}
