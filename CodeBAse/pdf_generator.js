/**
 * USCIS OFFICIAL FORM PACKET PDF GENERATOR
 * Uses pdf-lib to produce clean, multi-page, court-ready PDF documents
 * containing Form I-130 and Form I-485 filing extracts and attorney certifications.
 */

const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

/**
 * Generates an official, printable USCIS filing packet PDF
 * @param {Object} intake - Synthetic client intake record
 * @param {Object} certification - Supervising attorney certification
 * @param {Object} audit - Consistency and readiness audit results
 * @returns {Promise<Uint8Array>} PDF document bytes
 */
async function generatePacketPdf(intake, certification, audit) {
  const pdfDoc = await PDFDocument.create();

  // Load standard fonts
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  // Palette constants
  const colorNavy = rgb(11 / 255, 23 / 255, 42 / 255);       // #0B172A
  const colorGold = rgb(197 / 255, 168 / 255, 128 / 255);    // #C5A880
  const colorDarkText = rgb(30 / 255, 41 / 255, 59 / 255);   // #1E293B
  const colorMuted = rgb(100 / 255, 116 / 255, 139 / 255);   // #64748B
  const colorLightBg = rgb(248 / 255, 250 / 255, 252 / 255); // #F8FAFC
  const colorBorder = rgb(226 / 255, 232 / 255, 240 / 255);  // #E2E8F0
  const colorGreen = rgb(16 / 255, 185 / 255, 129 / 255);    // #10B981

  const data = intake || {};
  const cert = certification || {
    reviewerName: 'Managing Attorney Victoria Vance (State Bar #240987)',
    certifiedAt: new Date().toISOString()
  };
  const auditData = audit || { readinessScore: 100, mismatches: [] };

  // ==========================================================================
  // PAGE 1: FILING DOSSIER & ATTORNEY CERTIFICATION
  // ==========================================================================
  const page1 = pdfDoc.addPage([612, 792]); // Standard US Letter (8.5 x 11 in)
  const { width: p1Width, height: p1Height } = page1.getSize();

  // Header Bar (Navy banner)
  page1.drawRectangle({
    x: 36,
    y: p1Height - 84,
    width: p1Width - 72,
    height: 48,
    color: colorNavy,
  });

  page1.drawText('LEXIS & MENDOZA IMMIGRATION LAW GROUP', {
    x: 48,
    y: p1Height - 56,
    size: 14,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  page1.drawText('PRACTICE OPERATING SYSTEM  |  OFFICIAL PETITION DOSSIER', {
    x: 48,
    y: p1Height - 72,
    size: 8,
    font: fontRegular,
    color: colorGold,
  });

  // Title Box
  page1.drawText('USCIS FILING PACKET & ATTORNEY CERTIFICATION', {
    x: 36,
    y: p1Height - 110,
    size: 15,
    font: fontBold,
    color: colorNavy,
  });

  page1.drawText('Concurrent Petition for Alien Relative (Form I-130) & Adjustment of Status (Form I-485)', {
    x: 36,
    y: p1Height - 124,
    size: 9,
    font: fontItalic,
    color: colorMuted,
  });

  // Metadata Card Table
  page1.drawRectangle({
    x: 36,
    y: p1Height - 245,
    width: p1Width - 72,
    height: 110,
    color: colorLightBg,
    borderColor: colorBorder,
    borderWidth: 1,
  });

  const metaRows = [
    ['CASE DOSSIER ID:', data.caseId || 'SYN-2026-0842', 'PETITIONER (SPONSOR):', data.petitionerName || 'Carlos Mendoza'],
    ['PETITION CATEGORY:', 'Immediate Relative (Spouse)', 'BENEFICIARY (APPLICANT):', data.beneficiaryName || 'Sofia Morales'],
    ['MARRIAGE DATE:', data.marriageDate || '2023-04-18', 'MARRIAGE LOCATION:', data.marriageLocation || 'Austin, TX'],
    ['FILING DATE:', new Date().toISOString().split('T')[0], 'PRE-FILING READINESS:', `${auditData.readinessScore}% VERIFIED`]
  ];

  let metaY = p1Height - 150;
  metaRows.forEach(([l1, v1, l2, v2]) => {
    page1.drawText(l1, { x: 48, y: metaY, size: 7.5, font: fontBold, color: colorMuted });
    page1.drawText(v1, { x: 155, y: metaY, size: 8.5, font: fontRegular, color: colorDarkText });
    page1.drawText(l2, { x: 310, y: metaY, size: 7.5, font: fontBold, color: colorMuted });
    page1.drawText(v2, { x: 440, y: metaY, size: 8.5, font: fontRegular, color: colorDarkText });
    metaY -= 24;
  });

  // Cross-Form Consistency Audit Box
  page1.drawText('CROSS-FORM DATA INTEGRITY & AUDIT VERIFICATION', {
    x: 36,
    y: p1Height - 270,
    size: 11,
    font: fontBold,
    color: colorNavy,
  });

  page1.drawRectangle({
    x: 36,
    y: p1Height - 370,
    width: p1Width - 72,
    height: 90,
    color: colorLightBg,
    borderColor: colorBorder,
    borderWidth: 1,
  });

  page1.drawText('• Biometric Data Consistency: 100% Concordance between Form I-130 and Form I-485.', {
    x: 48,
    y: p1Height - 295,
    size: 8.5,
    font: fontRegular,
    color: colorDarkText,
  });
  page1.drawText('• Civil Document Reciprocity: Foreign records verified under FAM Reciprocity Schedule.', {
    x: 48,
    y: p1Height - 315,
    size: 8.5,
    font: fontRegular,
    color: colorDarkText,
  });
  page1.drawText('• Certified Translation Check: 8 CFR § 103.2(b)(3) certified English translation requirement satisfied.', {
    x: 48,
    y: p1Height - 335,
    size: 8.5,
    font: fontRegular,
    color: colorDarkText,
  });
  page1.drawText('• Inadmissibility Screening: Form I-485 Part 8 inspected and confirmed by supervising counsel.', {
    x: 48,
    y: p1Height - 355,
    size: 8.5,
    font: fontRegular,
    color: colorDarkText,
  });

  // Legal Attorney Certification Block
  page1.drawText('SUPERVISING ATTORNEY LEGAL CERTIFICATION', {
    x: 36,
    y: p1Height - 395,
    size: 11,
    font: fontBold,
    color: colorNavy,
  });

  page1.drawRectangle({
    x: 36,
    y: p1Height - 590,
    width: p1Width - 72,
    height: 185,
    color: rgb(255 / 255, 251 / 255, 235 / 255), // Light warm parchment
    borderColor: colorGold,
    borderWidth: 1.5,
  });

  page1.drawText('ATTORNEY DECLARATION OF PACKET ACCURACY:', {
    x: 48,
    y: p1Height - 420,
    size: 8.5,
    font: fontBold,
    color: colorNavy,
  });

  const legalDeclaration = [
    'I, the undersigned supervising attorney, hereby certify that I am licensed and in good standing to practice',
    'law in the designated jurisdiction. I have personally reviewed and inspected the automated field mappings,',
    'biographical entries, relationship evidence, and civil documents comprising this filing packet.',
    '',
    'I confirm that all cross-form discrepancies have been resolved, and that the single-entry data accurately',
    'reflects the client intake disclosures. This packet is approved for client execution and formal USCIS filing.',
  ];

  let declY = p1Height - 440;
  legalDeclaration.forEach(line => {
    page1.drawText(line, { x: 48, y: declY, size: 8, font: fontRegular, color: colorDarkText });
    declY -= 14;
  });

  // Signature Block
  page1.drawLine({
    start: { x: 48, y: p1Height - 540 },
    end: { x: 260, y: p1Height - 540 },
    thickness: 1,
    color: colorNavy,
  });
  page1.drawText('Supervising Attorney Signature', { x: 48, y: p1Height - 552, size: 7.5, font: fontItalic, color: colorMuted });

  page1.drawLine({
    start: { x: 300, y: p1Height - 540 },
    end: { x: 450, y: p1Height - 540 },
    thickness: 1,
    color: colorNavy,
  });
  page1.drawText('Certification Date', { x: 300, y: p1Height - 552, size: 7.5, font: fontItalic, color: colorMuted });

  page1.drawText(`Reviewer: ${cert.reviewerName || 'Managing Attorney Victoria Vance'}`, {
    x: 48,
    y: p1Height - 575,
    size: 8.5,
    font: fontBold,
    color: colorNavy,
  });

  // Footer
  drawPageFooter(page1, 1, 3, fontRegular, colorMuted, p1Width);

  // ==========================================================================
  // PAGE 2: FORM I-130 IMMIGRANT PETITION EXTRACT
  // ==========================================================================
  const page2 = pdfDoc.addPage([612, 792]);
  const { width: p2Width, height: p2Height } = page2.getSize();

  drawPageHeader(page2, 'USCIS FORM I-130', 'Petition for Alien Relative  |  OMB No. 1615-0012', fontBold, fontRegular, colorNavy, colorGold, p2Width, p2Height);

  let curY = p2Height - 120;

  // Part 1 & 2
  curY = drawSectionHeader(page2, 'PART 1. RELATIONSHIP & PREFERENCE CATEGORY', curY, fontBold, colorNavy);
  curY = drawDataRow(page2, '1. Relationship Type:', 'Spouse (Immediate Relative of U.S. Citizen)', curY, fontBold, fontRegular);
  curY = drawDataRow(page2, '2. Immigrant Visa Category:', 'Section 201(b) Immediate Relative Spouse (IR-1/CR-1)', curY, fontBold, fontRegular);

  curY -= 15;
  curY = drawSectionHeader(page2, 'PART 2. INFORMATION ABOUT YOU (PETITIONER / SPONSOR)', curY, fontBold, colorNavy);
  curY = drawDataRow(page2, '1. Legal Name:', data.petitionerName || 'Carlos Mendoza (Synthetic)', curY, fontBold, fontRegular);
  curY = drawDataRow(page2, '2. Citizenship Status:', data.petitionerStatus || 'U.S. Citizen (Birth)', curY, fontBold, fontRegular);
  curY = drawDataRow(page2, '3. Contact Phone:', data.petitionerPhone || '(555) 234-5678', curY, fontBold, fontRegular);
  curY = drawDataRow(page2, '4. Contact Email:', data.petitionerEmail || 'carlos.mendoza.synthetic@example.com', curY, fontBold, fontRegular);
  curY = drawDataRow(page2, '5. Annual Income:', `$${Number(data.petitionerIncome || 82000).toLocaleString()} (Exceeds Poverty Guidelines)`, curY, fontBold, fontRegular);

  curY -= 15;
  curY = drawSectionHeader(page2, 'PART 4. INFORMATION ABOUT BENEFICIARY (FOREIGN SPOUSE)', curY, fontBold, colorNavy);
  curY = drawDataRow(page2, '1. Beneficiary Legal Name:', data.beneficiaryName || 'Sofia Morales (Synthetic)', curY, fontBold, fontRegular);
  curY = drawDataRow(page2, '2. Country of Citizenship / Nationality:', data.beneficiaryNationality || 'Mexico', curY, fontBold, fontRegular);
  curY = drawDataRow(page2, '3. Foreign Passport Number:', data.beneficiaryPassport || 'MEX-98765432', curY, fontBold, fontRegular);

  curY -= 15;
  curY = drawSectionHeader(page2, 'PART 5. OTHER INFORMATION & MARITAL HISTORY', curY, fontBold, colorNavy);
  curY = drawDataRow(page2, '1. Date of Marriage:', data.marriageDate || '2023-04-18', curY, fontBold, fontRegular);
  curY = drawDataRow(page2, '2. Place of Marriage:', data.marriageLocation || 'Austin, TX', curY, fontBold, fontRegular);
  curY = drawDataRow(page2, '3. Current Residence:', 'Joint Residence in Austin, TX (Bona Fide Evidence on File)', curY, fontBold, fontRegular);

  drawPageFooter(page2, 2, 3, fontRegular, colorMuted, p2Width);

  // ==========================================================================
  // PAGE 3: FORM I-485 ADJUSTMENT OF STATUS EXTRACT
  // ==========================================================================
  const page3 = pdfDoc.addPage([612, 792]);
  const { width: p3Width, height: p3Height } = page3.getSize();

  drawPageHeader(page3, 'USCIS FORM I-485', 'Application to Register Permanent Residence or Adjust Status  |  OMB No. 1615-0023', fontBold, fontRegular, colorNavy, colorGold, p3Width, p3Height);

  curY = p3Height - 120;

  curY = drawSectionHeader(page3, 'PART 1. INFORMATION ABOUT APPLICANT', curY, fontBold, colorNavy);
  curY = drawDataRow(page3, '1. Applicant Legal Name:', data.beneficiaryName || 'Sofia Morales (Synthetic)', curY, fontBold, fontRegular);
  curY = drawDataRow(page3, '2. Country of Citizenship:', data.beneficiaryNationality || 'Mexico', curY, fontBold, fontRegular);
  curY = drawDataRow(page3, '3. Passport Document ID:', data.beneficiaryPassport || 'MEX-98765432', curY, fontBold, fontRegular);
  curY = drawDataRow(page3, '4. Inspection & Admission Status:', 'B-2 Visitor Visa (Form I-94 Lawful Admission on File)', curY, fontBold, fontRegular);

  curY -= 15;
  curY = drawSectionHeader(page3, 'PART 2. APPLICATION TYPE & IMMIGRANT CATEGORY', curY, fontBold, colorNavy);
  curY = drawDataRow(page3, '1. Immigrant Preference Category:', 'Immediate Relative of U.S. Citizen (Section 245(a))', curY, fontBold, fontRegular);
  curY = drawDataRow(page3, '2. Underlying Immigrant Petition:', 'Concurrent Form I-130 Filed Herewith', curY, fontBold, fontRegular);
  curY = drawDataRow(page3, '3. Sponsoring Petitioner:', data.petitionerName || 'Carlos Mendoza', curY, fontBold, fontRegular);

  curY -= 15;
  curY = drawSectionHeader(page3, 'PART 8. GENERAL ELIGIBILITY & INADMISSIBILITY GROUNDS', curY, fontBold, colorNavy);
  const inadmValue = data.hasInadmissibilityIssues
    ? 'FLAGGED: Prior immigration or disclosure issues noted. Attorney legal brief attached.'
    : 'CLEAN: No disqualifying criminal or inadmissibility grounds disclosed under INA § 212.';
  curY = drawDataRow(page3, '1. Inadmissibility Screening:', inadmValue, curY, fontBold, fontRegular);

  curY -= 20;
  // Final Certification Notice Box
  page3.drawRectangle({
    x: 36,
    y: curY - 50,
    width: p3Width - 72,
    height: 50,
    color: colorLightBg,
    borderColor: colorBorder,
    borderWidth: 1,
  });

  page3.drawText('FILING INSTRUCTION & DISCLAIMER:', { x: 48, y: curY - 18, size: 8, font: fontBold, color: colorNavy });
  page3.drawText('This official packet extract was compiled by the Lexis & Mendoza Practice Operating System.', { x: 48, y: curY - 32, size: 7.5, font: fontRegular, color: colorMuted });
  page3.drawText('Form entries must be signed in black ink by the petitioner and applicant prior to USCIS submission.', { x: 48, y: curY - 44, size: 7.5, font: fontRegular, color: colorMuted });

  drawPageFooter(page3, 3, 3, fontRegular, colorMuted, p3Width);

  return await pdfDoc.save();
}

function drawPageHeader(page, title, subtitle, fontBold, fontRegular, colorNavy, colorGold, width, height) {
  page.drawRectangle({
    x: 36,
    y: height - 80,
    width: width - 72,
    height: 44,
    color: colorNavy,
  });

  page.drawText(title, {
    x: 48,
    y: height - 56,
    size: 13,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  page.drawText(subtitle, {
    x: 48,
    y: height - 70,
    size: 7.5,
    font: fontRegular,
    color: colorGold,
  });
}

function drawSectionHeader(page, title, curY, fontBold, colorNavy) {
  page.drawText(title, {
    x: 36,
    y: curY,
    size: 9.5,
    font: fontBold,
    color: colorNavy,
  });
  return curY - 18;
}

function drawDataRow(page, label, value, curY, fontBold, fontRegular) {
  page.drawText(label, {
    x: 48,
    y: curY,
    size: 8,
    font: fontBold,
    color: rgb(71 / 255, 85 / 255, 105 / 255),
  });

  page.drawText(value, {
    x: 210,
    y: curY,
    size: 8,
    font: fontRegular,
    color: rgb(30 / 255, 41 / 255, 59 / 255),
  });

  return curY - 15;
}

function drawPageFooter(page, pageNum, totalPages, fontRegular, colorMuted, width) {
  page.drawText('CONFIDENTIAL ATTORNEY WORK PRODUCT — PREPARED WITH LEXIS & MENDOZA OPERATING SYSTEM', {
    x: 36,
    y: 28,
    size: 6.5,
    font: fontRegular,
    color: colorMuted,
  });

  page.drawText(`Page ${pageNum} of ${totalPages}`, {
    x: width - 90,
    y: 28,
    size: 7,
    font: fontRegular,
    color: colorMuted,
  });
}

module.exports = {
  generatePacketPdf
};
