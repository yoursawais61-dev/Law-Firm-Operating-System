/**
 * IMMIGRATION LAW FIRM OPERATING SYSTEM
 * Frontend Client & Deterministic Business Logic Engine
 * Dual Mode: Live REST API Backend Sync with Local Fallback
 */

// ============================================================================
// 1. SYNTHETIC DEMONSTRATION DATA (Immigration Operational Realities)
// ============================================================================

const DEMO_DISCOVERY_TASKS = [
  {
    id: 'demo-1',
    title: 'Intake Questionnaire Re-Entry into Form I-130 / I-485',
    role: 'Legal Assistant',
    category: 'Form Prep & Data Entry',
    frequency: 'daily',
    minutes: 45,
    bottleneck: 'Staff manually re-types 50+ biographical fields from scanned client intake sheets into disparate USCIS PDF templates. High risk of transposition typos.',
    requirement: 'Unified digital intake questionnaire that populates core biographical data once and maps to USCIS form schemas.',
    handoff: 'Attorney must personally review inadmissibility/criminal questionnaire sections and approve final petition packet before client signature.',
    createdAt: '2026-10-10'
  },
  {
    id: 'demo-2',
    title: 'Calendar Ping-Pong for Initial Client Consultations',
    role: 'Intake Coordinator',
    category: 'Scheduling & Calendar',
    frequency: 'daily',
    minutes: 30,
    bottleneck: 'Intake staff exchanges 4-6 back-and-forth emails per prospect trying to find mutually agreeable 45-minute attorney consultation slots.',
    requirement: 'Self-service scheduling portal tied to attorney calendar with built-in intake screening questionnaire.',
    handoff: 'Intake manager must run an adverse-party conflict check before the consultation booking is finalized.',
    createdAt: '2026-10-11'
  },
  {
    id: 'demo-3',
    title: 'Document Chasing & Missing Translation Follow-ups',
    role: 'Paralegal',
    category: 'Document Collection',
    frequency: 'daily',
    minutes: 60,
    bottleneck: 'Paralegals spend an hour every morning manually emailing clients for missing birth certificate translations, W-2s, and clear passport photos.',
    requirement: 'Client checklist tracker with automated outstanding-item summaries and draft reminders for staff review.',
    handoff: 'Paralegal must verify certified translation accuracy; attorney must confirm civil record meets Department of State reciprocity schedule.',
    createdAt: '2026-10-11'
  },
  {
    id: 'demo-4',
    title: 'Physical Receipt Notice & Priority Date Docketing',
    role: 'Case Manager',
    category: 'Case Administration',
    frequency: 'weekly',
    minutes: 90,
    bottleneck: 'Paper Form I-797C receipt notices arrive in bulk; staff manually types receipt numbers, priority dates, and deadlines into spreadsheet calendars.',
    requirement: 'Barcode scanner / OCR intake that matches receipt notices to client files and populates docket dates.',
    handoff: 'Supervising attorney reviews receipt notice to ensure USCIS acknowledged proper immigrant visa preference category.',
    createdAt: '2026-10-12'
  },
  {
    id: 'demo-5',
    title: 'Answering Repetitive Case Status Phone Inquiries',
    role: 'Legal Assistant',
    category: 'Client Status Updates',
    frequency: 'daily',
    minutes: 50,
    bottleneck: 'Answering 10-15 daily phone calls from anxious clients asking for updates when USCIS normal processing times have not elapsed.',
    requirement: 'Self-serve client status portal showing current stage and official USCIS processing window benchmarks.',
    handoff: 'Any unexpected RFE (Request for Evidence) or Notice of Intent to Deny requires immediate attorney conference.',
    createdAt: '2026-10-12'
  },
  {
    id: 'demo-6',
    title: 'Monthly Trust Accounting & Retainer Installment Billing',
    role: 'Billing & Finance',
    category: 'Billing & Retainers',
    frequency: 'monthly',
    minutes: 240,
    bottleneck: 'Billing clerk manually calculates filing fee disbursements, translation invoices, and milestone payment schedules for 60+ active retainers.',
    requirement: 'Automated legal billing ledger tied to case milestones with automated trust disbursement tracking.',
    handoff: 'Managing partner must review and sign off on monthly IOLTA trust account reconciliation and fee adjustments.',
    createdAt: '2026-10-13'
  }
];

const DEFAULT_INTAKE_RECORD = {
  caseId: 'SYN-2026-0842',
  caseType: 'Immediate Relative Petition (Form I-130 / I-485)',
  petitionerName: 'Carlos Mendoza (Synthetic)',
  petitionerStatus: 'U.S. Citizen (Birth)',
  petitionerPhone: '(555) 234-5678',
  petitionerEmail: 'carlos.mendoza.synthetic@example.com',
  petitionerIncome: 78000,
  beneficiaryName: 'Sofia Morales (Synthetic)',
  beneficiaryNationality: 'Mexico',
  beneficiaryPassport: 'MEX-98765432',
  marriageDate: '2023-04-18',
  marriageLocation: 'Austin, TX',
  hasInadmissibilityIssues: false,
  notes: 'Client completed initial intake. Retainer executed. Document gathering phase in progress for concurrent filing.'
};

const DEFAULT_DOCUMENT_CHECKLIST = [
  {
    id: 'doc-1',
    title: 'Petitioner Proof of U.S. Citizenship (U.S. Passport or Certificate)',
    category: 'Petitioner Evidence',
    status: 'verified',
    notes: 'Valid U.S. Passport copy verified by staff.'
  },
  {
    id: 'doc-2',
    title: 'Beneficiary Valid Foreign Passport & Form I-94 Arrival Record',
    category: 'Beneficiary Identity',
    status: 'verified',
    notes: 'Unexpired foreign passport and valid B-2 admission I-94 on file.'
  },
  {
    id: 'doc-3',
    title: 'Certified Official Marriage Certificate',
    category: 'Civil Records',
    status: 'verified',
    notes: 'Certified copy from Travis County clerk received.'
  },
  {
    id: 'doc-4',
    title: 'Beneficiary Certified Foreign Birth Certificate',
    category: 'Civil Records',
    status: 'needs_translation',
    notes: 'Foreign long-form birth certificate received in Spanish; requires certified English translation pursuant to 8 CFR 103.2(b)(3).'
  },
  {
    id: 'doc-5',
    title: 'Certified English Translation of Foreign Birth Certificate',
    category: 'Civil Records',
    status: 'missing',
    notes: 'Awaiting certified translation certificate signed by competent translator.'
  },
  {
    id: 'doc-6',
    title: 'Form I-864 Affidavit of Support & IRS Tax Transcripts (Most Recent Tax Year)',
    category: 'Financial Evidence',
    status: 'missing',
    notes: 'Need 2025 IRS Tax Return Transcript or Form 1040 + W-2s.'
  },
  {
    id: 'doc-7',
    title: 'Bona Fide Marriage Evidence (Joint Lease, Joint Bank Statements)',
    category: 'Relationship Proof',
    status: 'verified',
    notes: 'Joint residential apartment lease and joint checking statement on file.'
  }
];

const DEFAULT_DOCKET_NOTICES = [
  {
    id: 'docket-1',
    caseId: 'SYN-2026-0842',
    receiptNumber: 'IOE0948213401',
    formNumber: 'Form I-130',
    formTitle: 'Petition for Alien Relative',
    petitioner: 'Carlos Mendoza (Synthetic)',
    beneficiary: 'Sofia Morales (Synthetic)',
    noticeDate: '2026-08-15',
    priorityDate: '2026-08-12',
    serviceCenter: 'National Benefits Center',
    classPreference: 'Immediate Relative - Spouse of U.S. Citizen (IR-1/CR-1)',
    currentStage: 'Biometrics Completed',
    stageIndex: 2,
    rfe: null,
    notes: 'Official Form I-797C Notice of Action received. Class confirmed as Immediate Relative Spouse.',
    updatedAt: '2026-08-18'
  },
  {
    id: 'docket-2',
    caseId: 'SYN-2026-0842',
    receiptNumber: 'IOE0948213402',
    formNumber: 'Form I-485',
    formTitle: 'Application to Register Permanent Residence or Adjust Status',
    petitioner: 'Carlos Mendoza (Sponsor)',
    beneficiary: 'Sofia Morales (Applicant)',
    noticeDate: '2026-08-15',
    priorityDate: '2026-08-12',
    serviceCenter: 'National Benefits Center',
    classPreference: 'Section 245(a) Adjustment of Status',
    currentStage: 'RFE Issued',
    stageIndex: 3,
    rfe: {
      rfeTitle: 'Form I-864 Tax Transcripts & Certified Translation of Foreign Birth Certificate',
      noticeDate: '2026-09-10',
      statutoryDays: 87,
      dueDate: '2026-12-07',
      citation: '8 CFR § 103.2(b)(8) & 8 CFR § 103.2(b)(13)',
      requiredItems: [
        'Petitioner 2025 IRS Tax Return Transcript or Form 1040 + W-2s',
        'Certified English Translation of Beneficiary Birth Certificate with translator competence certificate'
      ],
      responseStatus: 'Drafting Response'
    },
    notes: 'Form I-797E Request for Evidence issued by NBC regarding financial sponsorship and civil translation.',
    updatedAt: '2026-09-12'
  },
  {
    id: 'docket-3',
    caseId: 'SYN-2026-0842',
    receiptNumber: 'IOE0948213403',
    formNumber: 'Form I-765',
    formTitle: 'Application for Employment Authorization (EAD)',
    petitioner: 'N/A (Self-Application)',
    beneficiary: 'Sofia Morales (Applicant)',
    noticeDate: '2026-08-15',
    priorityDate: '2026-08-12',
    serviceCenter: 'National Benefits Center',
    classPreference: 'Category (c)(9) - Pending Adjustment of Status',
    currentStage: 'Biometrics Completed',
    stageIndex: 2,
    rfe: null,
    notes: 'Form I-765 fee receipt confirmed; biometrics captured at Austin ASC.',
    updatedAt: '2026-09-02'
  }
];

// ============================================================================
// 2. CORE DETERMINISTIC BUSINESS LOGIC (Pure Functions)
// ============================================================================

function calculateMonthlyHours(frequency, minutes) {
  const mins = Number(minutes);
  if (!mins || isNaN(mins) || mins <= 0) return 0;

  let totalMinutesMonth = 0;
  switch (frequency) {
    case 'daily':
      totalMinutesMonth = mins * 21.67;
      break;
    case 'weekly':
      totalMinutesMonth = mins * 4.33;
      break;
    case 'monthly':
      totalMinutesMonth = mins;
      break;
    case 'per_case':
      totalMinutesMonth = mins * 15;
      break;
    default:
      totalMinutesMonth = 0;
  }

  return Math.round((totalMinutesMonth / 60) * 10) / 10;
}

function validateTask(data) {
  const errors = [];

  if (!data.title || typeof data.title !== 'string' || data.title.trim().length < 3) {
    errors.push('Task Title is required (minimum 3 characters).');
  }

  if (!data.role || typeof data.role !== 'string' || data.role.trim() === '') {
    errors.push('Please select the Law Firm Role performing the work.');
  }

  if (!data.category || typeof data.category !== 'string' || data.category.trim() === '') {
    errors.push('Please select a Workflow Category.');
  }

  const validFreqs = ['daily', 'weekly', 'monthly', 'per_case'];
  if (!data.frequency || !validFreqs.includes(data.frequency)) {
    errors.push('Please select a valid frequency.');
  }

  const mins = Number(data.minutes);
  if (!mins || isNaN(mins) || mins <= 0 || mins > 1440) {
    errors.push('Minutes per occurrence must be a number between 1 and 1440 (24 hours).');
  }

  if (!data.bottleneck || typeof data.bottleneck !== 'string' || data.bottleneck.trim().length < 5) {
    errors.push('Bottleneck description is required (explain why this task is slow or painful).');
  }

  if (!data.handoff || typeof data.handoff !== 'string' || data.handoff.trim().length < 5) {
    errors.push('Mandatory Human Handoff is required (explain where human review/judgment is preserved).');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function calculateAggregateMetrics(tasks) {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return {
      totalTasks: 0,
      totalMonthlyHours: 0,
      topCategory: '—',
      uniqueRolesCount: 0,
      categoryBreakdown: []
    };
  }

  let totalMinutes = 0;
  const categoryHoursMap = {};
  const rolesSet = new Set();

  tasks.forEach(task => {
    const hours = calculateMonthlyHours(task.frequency, task.minutes);
    totalMinutes += hours * 60;

    const cat = task.category || 'Uncategorized';
    categoryHoursMap[cat] = (categoryHoursMap[cat] || 0) + hours;

    if (task.role) rolesSet.add(task.role);
  });

  const totalMonthlyHours = Math.round((totalMinutes / 60) * 10) / 10;

  let topCategory = '—';
  let maxCatHours = -1;
  const categoryBreakdown = [];

  Object.keys(categoryHoursMap).forEach(cat => {
    const hours = Math.round(categoryHoursMap[cat] * 10) / 10;
    if (hours > maxCatHours) {
      maxCatHours = hours;
      topCategory = cat;
    }
    const percent = totalMonthlyHours > 0 ? Math.round((hours / totalMonthlyHours) * 100) : 0;
    categoryBreakdown.push({ category: cat, hours, percent });
  });

  categoryBreakdown.sort((a, b) => b.hours - a.hours);

  return {
    totalTasks: tasks.length,
    totalMonthlyHours,
    topCategory,
    uniqueRolesCount: rolesSet.size,
    categoryBreakdown
  };
}

function filterTasks(tasks, query, roleFilter, categoryFilter) {
  if (!Array.isArray(tasks)) return [];

  const q = (query || '').toLowerCase().trim();

  return tasks.filter(t => {
    if (roleFilter && t.role !== roleFilter) return false;
    if (categoryFilter && t.category !== categoryFilter) return false;

    if (q) {
      const matchTitle = (t.title || '').toLowerCase().includes(q);
      const matchBottleneck = (t.bottleneck || '').toLowerCase().includes(q);
      const matchRequirement = (t.requirement || '').toLowerCase().includes(q);
      const matchHandoff = (t.handoff || '').toLowerCase().includes(q);
      const matchRole = (t.role || '').toLowerCase().includes(q);
      return matchTitle || matchBottleneck || matchRequirement || matchHandoff || matchRole;
    }

    return true;
  });
}

function generateExecutiveAuditMetrics(tasks, hourlyRate = 45) {
  const metrics = calculateAggregateMetrics(tasks);
  const annualHours = Math.round(metrics.totalMonthlyHours * 12 * 10) / 10;
  const annualCost = Math.round(annualHours * hourlyRate);

  return {
    ...metrics,
    annualHours,
    annualCost,
    hourlyRate
  };
}

function validateIntakeRecord(intake) {
  const errors = [];
  const warnings = [];

  if (!intake) {
    return { valid: false, errors: ['Intake record data is missing.'], warnings: [] };
  }

  if (!intake.petitionerName || typeof intake.petitionerName !== 'string' || intake.petitionerName.trim().length < 2) {
    errors.push('Petitioner Name is required.');
  }

  if (!intake.beneficiaryName || typeof intake.beneficiaryName !== 'string' || intake.beneficiaryName.trim().length < 2) {
    errors.push('Beneficiary Name is required.');
  }

  if (!intake.marriageDate || typeof intake.marriageDate !== 'string' || intake.marriageDate.trim() === '') {
    warnings.push('Marriage Date is blank. Required before filing Form I-130.');
  }

  if (intake.petitionerIncome !== undefined && intake.petitionerIncome !== null && intake.petitionerIncome !== '') {
    const inc = Number(intake.petitionerIncome);
    if (isNaN(inc) || inc < 0) {
      errors.push('Petitioner Household Income must be a positive number.');
    }
  }

  if (intake.hasInadmissibilityIssues === true) {
    warnings.push('⚠️ MANDATORY ATTORNEY REVIEW: Potential inadmissibility or prior immigration violation flagged. Supervising attorney review required before filing.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

function calculateDocumentChecklistProgress(documents) {
  const docs = Array.isArray(documents) ? documents : [];
  const total = docs.length;

  if (total === 0) {
    return {
      total: 0,
      verified: 0,
      needsTranslation: 0,
      missing: 0,
      outstandingCount: 0,
      percentComplete: 0,
      isComplete: false
    };
  }

  let verified = 0;
  let needsTranslation = 0;
  let missing = 0;

  docs.forEach(doc => {
    if (doc.status === 'verified') {
      verified++;
    } else if (doc.status === 'needs_translation') {
      needsTranslation++;
    } else {
      missing++;
    }
  });

  const outstandingCount = total - verified;
  const percentComplete = Math.round((verified / total) * 100);
  const isComplete = percentComplete === 100;

  return {
    total,
    verified,
    needsTranslation,
    missing,
    outstandingCount,
    percentComplete,
    isComplete
  };
}

function generateFollowUpDraft(clientName, caseId, documents, staffName = 'Immigration Legal Team') {
  const docs = Array.isArray(documents) ? documents : [];
  const unverified = docs.filter(d => d.status !== 'verified');
  const needsTranslation = docs.filter(d => d.status === 'needs_translation');
  const missingOrRequested = docs.filter(d => d.status === 'missing' || d.status === 'requested');
  const verified = docs.filter(d => d.status === 'verified');

  const subject = `[DRAFT FOR STAFF REVIEW] Document Update Required — Case #${caseId || 'SYN-CASE'}`;

  let body = `================================================================================\n`;
  body += `HUMAN REVIEW NOTICE:\n`;
  body += `THIS IS A DRAFT GENERATED FOR INTERNAL STAFF REVIEW. DO NOT TRANSMIT TO CLIENT\n`;
  body += `WITHOUT PARALEGAL OR ATTORNEY INSPECTION AND EXPLICIT APPROVAL.\n`;
  body += `================================================================================\n\n`;

  body += `Dear ${clientName || 'Client'},\n\n`;

  if (unverified.length === 0 && docs.length > 0) {
    body += `Great news! All required documentation has been received and verified for your matter (Case #${caseId}).\n\n`;
    body += `Our legal team is now proceeding with petition packet preparation. If any further information is needed, your attorney will reach out directly.\n\n`;
  } else if (docs.length === 0) {
    body += `We are reviewing your matter (Case #${caseId}). No specific document requests are pending at this time.\n\n`;
  } else {
    body += `We are actively preparing your immigration petition (Case #${caseId}). To keep your case moving forward smoothly and avoid delays with USCIS, we need your assistance with the outstanding documentation listed below.\n\n`;

    if (missingOrRequested.length > 0) {
      body += `📌 OUTSTANDING / REQUESTED DOCUMENTS:\n`;
      missingOrRequested.forEach((d, idx) => {
        body += `  ${idx + 1}. ${d.title}\n`;
        if (d.notes) body += `     Note: ${d.notes}\n`;
      });
      body += `\n`;
    }

    if (needsTranslation.length > 0) {
      body += `🌐 DOCUMENTS REQUIRING CERTIFIED ENGLISH TRANSLATION:\n`;
      needsTranslation.forEach((d, idx) => {
        body += `  ${idx + 1}. ${d.title}\n`;
        if (d.notes) body += `     Note: ${d.notes}\n`;
      });
      body += `  * Translation Note: Pursuant to federal immigration regulations (8 CFR 103.2(b)(3)), all foreign-language documents must be accompanied by a full English translation certified as complete and accurate by a translator competent to translate from the foreign language into English.\n\n`;
    }

    if (verified.length > 0) {
      body += `✅ ALREADY RECEIVED & VERIFIED (No Action Needed):\n`;
      verified.forEach(d => {
        body += `  • ${d.title}\n`;
      });
      body += `\n`;
    }

    body += `Please provide the outstanding items at your earliest convenience via secure client upload or during your next scheduled office conference.\n\n`;
  }

  body += `Sincerely,\n`;
  body += `${staffName}\n`;
  body += `Immigration Practice Group\n`;

  return {
    subject,
    body,
    outstandingCount: unverified.length
  };
}

/**
 * Maps single-entry intake profile to official Form I-130 and Form I-485 schemas
 */
function mapIntakeToUSCISForms(intake) {
  const data = intake || {};

  const formI130 = {
    formNumber: 'Form I-130',
    title: 'Petition for Alien Relative',
    edition: 'Edition 04/01/24',
    category: 'Immediate Relative (Spouse of U.S. Citizen)',
    fields: [
      {
        fieldId: 'I130_Part1_Relationship',
        section: 'Part 1. Relationship',
        label: '1. Beneficiary is your:',
        value: 'Spouse',
        status: 'mapped',
        source: 'Matter Category'
      },
      {
        fieldId: 'I130_Part2_PetitionerName',
        section: 'Part 2. Information About You (Petitioner)',
        label: '4.a. Legal Name (Family / Given)',
        value: data.petitionerName || '',
        status: data.petitionerName ? 'mapped' : 'missing',
        source: 'Intake: Petitioner Full Name'
      },
      {
        fieldId: 'I130_Part2_PetitionerStatus',
        section: 'Part 2. Information About You (Petitioner)',
        label: '13. My status was acquired through:',
        value: data.petitionerStatus || '',
        status: data.petitionerStatus ? 'mapped' : 'missing',
        source: 'Intake: Immigration Status'
      },
      {
        fieldId: 'I130_Part2_PetitionerEmail',
        section: 'Part 2. Information About You (Petitioner)',
        label: '15. Email Address',
        value: data.petitionerEmail || '',
        status: data.petitionerEmail ? 'mapped' : 'unmapped',
        source: 'Intake: Petitioner Email'
      },
      {
        fieldId: 'I130_Part2_PetitionerPhone',
        section: 'Part 2. Information About You (Petitioner)',
        label: '16. Daytime Telephone Number',
        value: data.petitionerPhone || '',
        status: data.petitionerPhone ? 'mapped' : 'unmapped',
        source: 'Intake: Petitioner Phone'
      },
      {
        fieldId: 'I130_Part4_BeneficiaryName',
        section: 'Part 4. Information About Beneficiary',
        label: '4.a. Legal Name (Family / Given)',
        value: data.beneficiaryName || '',
        status: data.beneficiaryName ? 'mapped' : 'missing',
        source: 'Intake: Beneficiary Full Name'
      },
      {
        fieldId: 'I130_Part4_BeneficiaryCountry',
        section: 'Part 4. Information About Beneficiary',
        label: '7. Country of Citizenship / Nationality',
        value: data.beneficiaryNationality || '',
        status: data.beneficiaryNationality ? 'mapped' : 'unmapped',
        source: 'Intake: Country of Citizenship'
      },
      {
        fieldId: 'I130_Part4_BeneficiaryPassport',
        section: 'Part 4. Information About Beneficiary',
        label: '9. Foreign Passport Number',
        value: data.beneficiaryPassport || '',
        status: data.beneficiaryPassport ? 'mapped' : 'unmapped',
        source: 'Intake: Foreign Passport #'
      },
      {
        fieldId: 'I130_Part5_MarriageDate',
        section: 'Part 5. Other Information',
        label: '1. Date of Current Marriage',
        value: data.marriageDate || '',
        status: data.marriageDate ? 'mapped' : 'missing',
        source: 'Intake: Date of Marriage'
      },
      {
        fieldId: 'I130_Part5_MarriageLocation',
        section: 'Part 5. Other Information',
        label: '2. Place of Current Marriage',
        value: data.marriageLocation || '',
        status: data.marriageLocation ? 'mapped' : 'unmapped',
        source: 'Intake: Marriage Location'
      }
    ]
  };

  const formI485 = {
    formNumber: 'Form I-485',
    title: 'Application to Register Permanent Residence or Adjust Status',
    edition: 'Edition 04/01/24',
    category: 'Immediate Relative (INA 201(b))',
    fields: [
      {
        fieldId: 'I485_Part1_ApplicantName',
        section: 'Part 1. Information About You (Person Applying)',
        label: '1.a. Your Legal Name (Beneficiary)',
        value: data.beneficiaryName || '',
        status: data.beneficiaryName ? 'mapped' : 'missing',
        source: 'Intake: Beneficiary Full Name'
      },
      {
        fieldId: 'I485_Part1_CountryOfOrigin',
        section: 'Part 1. Information About You (Person Applying)',
        label: '4. Country of Citizenship / Nationality',
        value: data.beneficiaryNationality || '',
        status: data.beneficiaryNationality ? 'mapped' : 'unmapped',
        source: 'Intake: Country of Citizenship'
      },
      {
        fieldId: 'I485_Part1_PassportNumber',
        section: 'Part 1. Information About You (Person Applying)',
        label: '19. Passport Number',
        value: data.beneficiaryPassport || '',
        status: data.beneficiaryPassport ? 'mapped' : 'unmapped',
        source: 'Intake: Foreign Passport #'
      },
      {
        fieldId: 'I485_Part2_ApplicationCategory',
        section: 'Part 2. Application Type or Filing Category',
        label: '1.a. Filing Category',
        value: 'Immediate Relative of U.S. Citizen (Spouse)',
        status: 'mapped',
        source: 'Matter Category'
      },
      {
        fieldId: 'I485_Part2_PetitionerSponsor',
        section: 'Part 2. Underlying Petition Information',
        label: '3. Petitioner / Principal Sponsor Name',
        value: data.petitionerName || '',
        status: data.petitionerName ? 'mapped' : 'missing',
        source: 'Intake: Petitioner Full Name'
      },
      {
        fieldId: 'I485_Part8_Inadmissibility',
        section: 'Part 8. General Eligibility & Inadmissibility Grounds',
        label: 'Inadmissibility / Criminal / Prior Violations Screening',
        value: data.hasInadmissibilityIssues ? 'FLAGGED: Issues Disclosed (Requires Attorney Brief)' : 'Clean: No Disqualifying Grounds Disclosed',
        status: data.hasInadmissibilityIssues ? 'flagged_review' : 'mapped',
        source: 'Intake: Inadmissibility Flag'
      }
    ]
  };

  return {
    formI130,
    formI485,
    generatedAt: new Date().toISOString()
  };
}

/**
 * Cross-form packet consistency audit
 */
function auditPacketConsistency(mapping, intake) {
  const data = intake || {};
  const mismatches = [];
  const warnings = [];
  const unmappedFields = [];

  const allFields = [
    ...(mapping?.formI130?.fields || []),
    ...(mapping?.formI485?.fields || [])
  ];

  let mappedCount = 0;
  allFields.forEach(f => {
    if (f.status === 'mapped') mappedCount++;
    if (f.status === 'missing') unmappedFields.push(`${f.section} &rarr; ${f.label}`);
  });

  const benI130 = mapping?.formI130?.fields.find(f => f.fieldId === 'I130_Part4_BeneficiaryName')?.value;
  const benI485 = mapping?.formI485?.fields.find(f => f.fieldId === 'I485_Part1_ApplicantName')?.value;

  if (benI130 && benI485 && benI130 !== benI485) {
    mismatches.push(`Discrepancy in Beneficiary Name: Form I-130 has "${benI130}" but Form I-485 has "${benI485}".`);
  }

  const petI130 = mapping?.formI130?.fields.find(f => f.fieldId === 'I130_Part2_PetitionerName')?.value;
  const petI485 = mapping?.formI485?.fields.find(f => f.fieldId === 'I485_Part2_PetitionerSponsor')?.value;

  if (petI130 && petI485 && petI130 !== petI485) {
    mismatches.push(`Discrepancy in Petitioner Name: Form I-130 has "${petI130}" but Form I-485 sponsor has "${petI485}".`);
  }

  if (!data.marriageDate) {
    unmappedFields.push('Marriage Date is blank across filing packet');
  }

  const requiresAttorneyIntervention = Boolean(data.hasInadmissibilityIssues);
  if (requiresAttorneyIntervention) {
    warnings.push('Mandatory Attorney Sign-Off Gate: Inadmissibility concerns flagged. Supervising attorney must personally inspect Form I-485 Part 8 before filing.');
  }

  const penalty = (unmappedFields.length * 15) + (mismatches.length * 25);
  const readinessScore = Math.max(0, Math.min(100, Math.round(100 - penalty)));

  return {
    hasCriticalMismatches: mismatches.length > 0,
    mismatches,
    unmappedFields,
    warnings,
    mappedCount,
    totalFieldsCount: allFields.length,
    readinessScore,
    requiresAttorneyIntervention,
    auditedAt: new Date().toISOString()
  };
}

/**
 * Validates USCIS receipt numbers (3-letter service center prefix + 10 digits)
 */
function validateReceiptNumber(receiptNum) {
  if (!receiptNum || typeof receiptNum !== 'string') {
    return { valid: false, error: 'Receipt number is required' };
  }
  const clean = receiptNum.trim().toUpperCase().replace(/[-\s]/g, '');
  const regex = /^([A-Z]{3})([0-9]{10})$/;
  const match = clean.match(regex);
  if (!match) {
    return {
      valid: false,
      error: 'Invalid USCIS receipt number format. Must be 3 uppercase letters followed by 10 digits (e.g., IOE0948213401).'
    };
  }

  const prefix = match[1];
  const centers = {
    'IOE': 'Electronic Immigration System (ELIS)',
    'NBC': 'National Benefits Center',
    'MSC': 'National Benefits Center (Missouri Service Center)',
    'EAC': 'Vermont Service Center (Eastern Adjudication)',
    'VSC': 'Vermont Service Center',
    'LIN': 'Nebraska Service Center (Lincoln)',
    'NSC': 'Nebraska Service Center',
    'SRC': 'Texas Service Center (Southern Regional)',
    'TSC': 'Texas Service Center',
    'WAC': 'California Service Center (Western Adjudication)',
    'CSC': 'California Service Center',
    'POT': 'Potomac Service Center',
    'YSC': 'Potomac Service Center'
  };

  const centerName = centers[prefix] || 'USCIS Service Center / Lockbox';

  return {
    valid: true,
    cleanNumber: clean,
    formatted: `${clean.slice(0, 3)}-${clean.slice(3, 6)}-${clean.slice(6, 9)}-${clean.slice(9)}`,
    prefix,
    serviceCenter: centerName
  };
}

/**
 * Calculates statutory Request for Evidence (RFE) deadline under 8 CFR § 103.2(b)(8)
 * Standard statutory window is 87 calendar days (84 days statutory + 3 days mailing).
 * If statutory due date falls on Saturday or Sunday, moves to next Monday.
 */
function calculateRfeDeadline(noticeDateString, daysWindow = 87, referenceDateString = null) {
  if (!noticeDateString) {
    return { valid: false, error: 'Notice date is required' };
  }

  const parts = String(noticeDateString).split('-');
  if (parts.length !== 3) {
    return { valid: false, error: 'Invalid notice date format (expected YYYY-MM-DD)' };
  }

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  const noticeDate = new Date(year, month, day);
  if (isNaN(noticeDate.getTime())) {
    return { valid: false, error: 'Invalid notice date' };
  }

  const days = Number(daysWindow) || 87;
  const targetDate = new Date(year, month, day + days);

  let weekendAdjustmentDays = 0;
  const dayOfWeek = targetDate.getDay(); // 0: Sun, 6: Sat

  if (dayOfWeek === 0) {
    weekendAdjustmentDays = 1;
    targetDate.setDate(targetDate.getDate() + 1);
  } else if (dayOfWeek === 6) {
    weekendAdjustmentDays = 2;
    targetDate.setDate(targetDate.getDate() + 2);
  }

  const dueYear = targetDate.getFullYear();
  const dueMonth = String(targetDate.getMonth() + 1).padStart(2, '0');
  const dueDay = String(targetDate.getDate()).padStart(2, '0');
  const formattedDueDate = `${dueYear}-${dueMonth}-${dueDay}`;

  let refDate;
  if (referenceDateString) {
    const rParts = String(referenceDateString).split('-');
    refDate = new Date(parseInt(rParts[0], 10), parseInt(rParts[1], 10) - 1, parseInt(rParts[2], 10));
  } else {
    const now = new Date();
    refDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  const diffMs = targetDate.getTime() - refDate.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));

  let urgencyLevel = 'normal';
  let urgencyLabel = 'ON TRACK (> 30 Days Remaining)';
  let urgencyClass = 'urgency-normal';

  if (daysRemaining < 0) {
    urgencyLevel = 'expired';
    urgencyLabel = 'EXPIRED (Automatic Abandonment Risk under 8 CFR § 103.2(b)(13))';
    urgencyClass = 'urgency-expired';
  } else if (daysRemaining <= 14) {
    urgencyLevel = 'critical';
    urgencyLabel = 'CRITICAL URGENCY (< 14 Days Remaining)';
    urgencyClass = 'urgency-critical';
  } else if (daysRemaining <= 30) {
    urgencyLevel = 'warning';
    urgencyLabel = 'ACTION REQUIRED (< 30 Days Remaining)';
    urgencyClass = 'urgency-warning';
  }

  return {
    valid: true,
    noticeDate: noticeDateString,
    statutoryDays: days,
    dueDate: formattedDueDate,
    isWeekendAdjusted: weekendAdjustmentDays > 0,
    weekendAdjustmentDays,
    daysRemaining,
    urgencyLevel,
    urgencyLabel,
    urgencyClass,
    citation: '8 CFR § 103.2(b)(8)(iv)'
  };
}

/**
 * Validates Form I-797C docket record
 */
function validateDocketNotice(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Notice data is required'] };
  }

  const rcptCheck = validateReceiptNumber(data.receiptNumber);
  if (!rcptCheck.valid) {
    errors.push(rcptCheck.error);
  }

  if (!data.formNumber || !String(data.formNumber).trim()) {
    errors.push('Form Number is required (e.g., Form I-130, Form I-485)');
  }

  if (!data.beneficiary || !String(data.beneficiary).trim()) {
    errors.push('Beneficiary / Applicant name is required');
  }

  if (!data.noticeDate || !String(data.noticeDate).trim()) {
    errors.push('Notice Date is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Calculates aggregate docket metrics
 */
function calculateDocketMetrics(notices, referenceDate = null) {
  const list = Array.isArray(notices) ? notices : [];
  let activeRfeCount = 0;
  let urgentDeadlinesCount = 0;
  let adjudicatedCount = 0;
  let nextDeadline = null;
  let minDaysRemaining = Infinity;

  list.forEach(n => {
    if (n.stageIndex === 5 || (n.currentStage && n.currentStage.toLowerCase().includes('approved'))) {
      adjudicatedCount++;
    }

    if (n.rfe && n.rfe.noticeDate) {
      activeRfeCount++;
      const deadline = calculateRfeDeadline(n.rfe.noticeDate, n.rfe.statutoryDays || 87, referenceDate);
      if (deadline.valid) {
        if (deadline.daysRemaining <= 30) {
          urgentDeadlinesCount++;
        }
        if (deadline.daysRemaining < minDaysRemaining) {
          minDaysRemaining = deadline.daysRemaining;
          nextDeadline = {
            receiptNumber: n.receiptNumber,
            formNumber: n.formNumber,
            dueDate: deadline.dueDate,
            daysRemaining: deadline.daysRemaining,
            urgencyLevel: deadline.urgencyLevel,
            urgencyLabel: deadline.urgencyLabel,
            urgencyClass: deadline.urgencyClass,
            subject: n.rfe.rfeTitle || 'Statutory Evidence Response'
          };
        }
      }
    }
  });

  return {
    totalNotices: list.length,
    activeRfeCount,
    urgentDeadlinesCount,
    adjudicatedCount,
    inProgressCount: list.length - adjudicatedCount,
    nextDeadline: nextDeadline || null
  };
}

/**
 * Standard Certified Translation Certificate Template pursuant to 8 CFR § 103.2(b)(3)
 */
const TRANSLATOR_CERTIFICATE_TEMPLATE = `CERTIFICATE OF TRANSLATION ACCURACY
Pursuant to 8 CFR § 103.2(b)(3)

I, [Full Name of Translator], hereby certify that:
1. I am competent and fluent in both the English language and [Foreign Language, e.g., Spanish];
2. I have translated the attached document entitled [Document Name, e.g., Certified Foreign Birth Certificate]; and
3. The attached English translation is a true, accurate, and complete translation of the original foreign-language document to the best of my knowledge and ability.

Translator Name: _____________________________________
Signature: __________________________________________
Date: ________________________
Address: _____________________________________________
Phone / Email: _______________________________________`;

/**
 * Computes client portal progress and action items
 */
function calculateClientPortalStatus(intake, documents) {
  const docs = Array.isArray(documents) ? documents : [];
  const clientNames = intake ? `${intake.petitionerName} & ${intake.beneficiaryName}` : 'Carlos & Sofia Mendoza';
  const caseId = intake ? intake.caseId : 'SYN-2026-0842';

  const verified = docs.filter(d => d.status === 'verified').length;
  const missing = docs.filter(d => d.status === 'missing').length;
  const needsTranslation = docs.filter(d => d.status === 'needs_translation').length;
  const requested = docs.filter(d => d.status === 'requested').length;

  const total = docs.length;
  const percentComplete = total > 0 ? Math.round((verified / total) * 100) : 0;

  const actionItems = docs.filter(d => d.status !== 'verified');

  return {
    caseId,
    clientNames,
    totalDocuments: total,
    verifiedCount: verified,
    missingCount: missing,
    needsTranslationCount: needsTranslation,
    requestedCount: requested,
    percentComplete,
    isComplete: verified === total && total > 0,
    actionItems
  };
}

/**
 * Simulates client uploading a civil document with translation certification
 */
function simulateClientDocumentUpload(documents, uploadData) {
  const docs = Array.isArray(documents) ? JSON.parse(JSON.stringify(documents)) : [];
  if (!uploadData || !uploadData.docId) {
    return { success: false, error: 'Document ID is required', documents: docs };
  }

  const targetDoc = docs.find(d => d.id === uploadData.docId);
  if (!targetDoc) {
    return { success: false, error: 'Selected document requirement not found', documents: docs };
  }

  const fileName = uploadData.fileName || 'uploaded_civil_record.pdf';
  const hasTranslation = Boolean(uploadData.hasCertifiedTranslation);

  if (targetDoc.id === 'doc-4' || targetDoc.status === 'needs_translation') {
    if (hasTranslation) {
      targetDoc.status = 'verified';
      targetDoc.notes = `Client uploaded "${fileName}" with certified English translation pursuant to 8 CFR § 103.2(b)(3).`;
    } else {
      targetDoc.status = 'needs_translation';
      targetDoc.notes = `Client uploaded "${fileName}" in Spanish; certified English translation still required.`;
    }
  } else {
    targetDoc.status = 'verified';
    targetDoc.notes = `Client uploaded "${fileName}" via Self-Service Portal; verified by staff.`;
  }

  targetDoc.updatedAt = new Date().toISOString();

  return {
    success: true,
    document: targetDoc,
    documents: docs,
    message: `Document "${targetDoc.title}" submitted successfully.`
  };
}

// ============================================================================
// 3. FULL-STACK REST API CLIENT & SYNC ENGINE (Runs in Browser)
// ============================================================================

const API_BASE = (typeof window !== 'undefined' && window.location.origin.startsWith('http'))
  ? window.location.origin
  : 'http://localhost:3000';

const STORAGE_KEY_TASKS = 'immigration_discovery_tasks_v1';
const STORAGE_KEY_INTAKE = 'immigration_intake_record_v1';
const STORAGE_KEY_DOCS = 'immigration_document_checklist_v1';
const STORAGE_KEY_CERT = 'immigration_packet_certification_v1';
const STORAGE_KEY_DOCKET = 'immigration_docket_ledger_v1';
const STORAGE_KEY_DOCKET_CERT = 'immigration_docket_certification_v1';

let isBackendConnected = false;
let currentTasks = [];
let currentIntake = null;
let currentDocuments = [];
let currentCertification = null;
let currentDocketNotices = [];
let currentDocketCertification = null;

async function initApp() {
  if (typeof document === 'undefined') return;

  isBackendConnected = await checkBackendHealth();

  if (isBackendConnected) {
    await syncAllFromBackend();
  } else {
    loadLocalFallbackData();
  }

  bindNavigationEvents();
  bindDiscoveryEvents();
  bindExecutiveAuditEvents();
  bindIntakeEvents();
  bindDocumentEvents();
  bindDraftEvents();
  bindFormMappingEvents();
  bindDocketEvents();
  bindPdfExportEvents();
  bindPortalEvents();

  updateLiveEffortIndicator();
  renderDashboard();
  renderTaskList();
  renderIntakeRecord();
  renderDocumentChecklist();
  renderFollowUpDraft();
  renderFormMappingView();
  renderDocketView();
  renderPortalView();
}

async function checkBackendHealth() {
  const statusPill = document.getElementById('backend-status-pill');
  try {
    const start = performance.now();
    const res = await fetch(`${API_BASE}/api/health`, { method: 'GET', cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      const latency = Math.round(performance.now() - start);
      if (statusPill) {
        statusPill.className = 'backend-status-pill status-online';
        statusPill.innerHTML = `
          <span class="status-pulse-dot"></span>
          <span class="status-text"><strong>SERVER CONNECTED</strong> • :3000 (${latency}ms)</span>
        `;
      }
      return true;
    }
  } catch (err) {}

  if (statusPill) {
    statusPill.className = 'backend-status-pill status-offline';
    statusPill.innerHTML = `
      <span class="status-pulse-dot offline-dot"></span>
      <span class="status-text">LOCAL STORAGE MODE (Server Offline)</span>
    `;
  }
  return false;
}

async function syncAllFromBackend() {
  try {
    const [tasksRes, intakeRes, docsRes, docketRes] = await Promise.all([
      fetch(`${API_BASE}/api/tasks`).then(r => r.json()),
      fetch(`${API_BASE}/api/intake`).then(r => r.json()),
      fetch(`${API_BASE}/api/documents`).then(r => r.json()),
      fetch(`${API_BASE}/api/docket`).then(r => r.json())
    ]);

    if (tasksRes.success) currentTasks = tasksRes.tasks;
    if (intakeRes.success) currentIntake = intakeRes.intake;
    if (docsRes.success) currentDocuments = docsRes.documents;
    if (docketRes.success && docketRes.docket) {
      currentDocketNotices = docketRes.docket.notices || [];
      currentDocketCertification = docketRes.docket.certification || null;
    }

    persistData(STORAGE_KEY_TASKS, currentTasks);
    persistData(STORAGE_KEY_INTAKE, currentIntake);
    persistData(STORAGE_KEY_DOCS, currentDocuments);
    persistData(STORAGE_KEY_DOCKET, currentDocketNotices);
    if (currentDocketCertification) persistData(STORAGE_KEY_DOCKET_CERT, currentDocketCertification);
  } catch (err) {
    console.warn('Backend sync failed, using fallback:', err);
    loadLocalFallbackData();
  }
}

function loadLocalFallbackData() {
  currentTasks = loadStoredData(STORAGE_KEY_TASKS) || JSON.parse(JSON.stringify(DEMO_DISCOVERY_TASKS));
  currentIntake = loadStoredData(STORAGE_KEY_INTAKE) || JSON.parse(JSON.stringify(DEFAULT_INTAKE_RECORD));
  currentDocuments = loadStoredData(STORAGE_KEY_DOCS) || JSON.parse(JSON.stringify(DEFAULT_DOCUMENT_CHECKLIST));
  currentCertification = loadStoredData(STORAGE_KEY_CERT);
  currentDocketNotices = loadStoredData(STORAGE_KEY_DOCKET) || JSON.parse(JSON.stringify(DEFAULT_DOCKET_NOTICES));
  currentDocketCertification = loadStoredData(STORAGE_KEY_DOCKET_CERT);

  persistData(STORAGE_KEY_TASKS, currentTasks);
  persistData(STORAGE_KEY_INTAKE, currentIntake);
  persistData(STORAGE_KEY_DOCS, currentDocuments);
  persistData(STORAGE_KEY_DOCKET, currentDocketNotices);
}

function bindNavigationEvents() {
  const tabDiscoveryBtn = document.getElementById('tab-discovery-btn');
  const tabIntakeBtn = document.getElementById('tab-intake-btn');
  const tabFormsBtn = document.getElementById('tab-forms-btn');
  const tabDocketBtn = document.getElementById('tab-docket-btn');
  const tabPortalBtn = document.getElementById('tab-portal-btn');
  const returnToDiscoveryBtn = document.getElementById('return-to-discovery-btn');
  const returnFromFormsBtn = document.getElementById('return-from-forms-btn');
  const returnFromDocketBtn = document.getElementById('return-from-docket-btn');
  const returnToStaffBtn = document.getElementById('return-to-staff-btn');

  if (tabDiscoveryBtn) tabDiscoveryBtn.addEventListener('click', () => switchView('discovery-view'));
  if (tabIntakeBtn) tabIntakeBtn.addEventListener('click', () => switchView('intake-view'));
  if (tabFormsBtn) tabFormsBtn.addEventListener('click', () => switchView('forms-view'));
  if (tabDocketBtn) tabDocketBtn.addEventListener('click', () => switchView('docket-view'));
  if (tabPortalBtn) tabPortalBtn.addEventListener('click', () => switchView('portal-view'));

  if (returnToDiscoveryBtn) returnToDiscoveryBtn.addEventListener('click', () => switchView('discovery-view'));
  if (returnFromFormsBtn) returnFromFormsBtn.addEventListener('click', () => switchView('intake-view'));
  if (returnFromDocketBtn) returnFromDocketBtn.addEventListener('click', () => switchView('forms-view'));
  if (returnToStaffBtn) returnToStaffBtn.addEventListener('click', () => switchView('intake-view'));
}

function switchView(viewId) {
  const discoveryView = document.getElementById('discovery-view');
  const intakeView = document.getElementById('intake-view');
  const formsView = document.getElementById('forms-view');
  const docketView = document.getElementById('docket-view');
  const portalView = document.getElementById('portal-view');

  const tabDiscoveryBtn = document.getElementById('tab-discovery-btn');
  const tabIntakeBtn = document.getElementById('tab-intake-btn');
  const tabFormsBtn = document.getElementById('tab-forms-btn');
  const tabDocketBtn = document.getElementById('tab-docket-btn');
  const tabPortalBtn = document.getElementById('tab-portal-btn');

  [discoveryView, intakeView, formsView, docketView, portalView].forEach(v => {
    if (v) v.classList.add('hidden');
  });
  [tabDiscoveryBtn, tabIntakeBtn, tabFormsBtn, tabDocketBtn, tabPortalBtn].forEach(b => {
    if (b) b.classList.remove('active');
  });

  if (viewId === 'portal-view') {
    if (portalView) portalView.classList.remove('hidden');
    if (tabPortalBtn) tabPortalBtn.classList.add('active');
    renderPortalView();
  } else if (viewId === 'docket-view') {
    if (docketView) docketView.classList.remove('hidden');
    if (tabDocketBtn) tabDocketBtn.classList.add('active');
    renderDocketView();
  } else if (viewId === 'forms-view') {
    if (formsView) formsView.classList.remove('hidden');
    if (tabFormsBtn) tabFormsBtn.classList.add('active');
    renderFormMappingView();
  } else if (viewId === 'intake-view') {
    if (intakeView) intakeView.classList.remove('hidden');
    if (tabIntakeBtn) tabIntakeBtn.classList.add('active');
    renderDocumentChecklist();
    renderFollowUpDraft();
  } else {
    if (discoveryView) discoveryView.classList.remove('hidden');
    if (tabDiscoveryBtn) tabDiscoveryBtn.classList.add('active');
    renderDashboard();
    renderTaskList();
  }
}

function bindDiscoveryEvents() {
  const form = document.getElementById('task-form');
  const loadDemoBtn = document.getElementById('load-demo-btn');
  const resetBtn = document.getElementById('reset-form-btn');
  const exportBtn = document.getElementById('export-json-btn');
  const importInput = document.getElementById('import-json-input');
  const clearAllBtn = document.getElementById('clear-all-btn');

  const freqSelect = document.getElementById('task-frequency');
  const minsInput = document.getElementById('task-minutes');

  const searchInput = document.getElementById('search-input');
  const filterRole = document.getElementById('filter-role');
  const filterCategory = document.getElementById('filter-category');

  if (form) form.addEventListener('submit', handleTaskFormSubmit);
  if (resetBtn) resetBtn.addEventListener('click', resetTaskForm);
  if (loadDemoBtn) loadDemoBtn.addEventListener('click', handleLoadDemoData);
  if (exportBtn) exportBtn.addEventListener('click', handleExportJSON);
  if (importInput) importInput.addEventListener('change', handleImportJSON);
  if (clearAllBtn) clearAllBtn.addEventListener('click', handleClearAllTasks);

  if (freqSelect) freqSelect.addEventListener('change', updateLiveEffortIndicator);
  if (minsInput) minsInput.addEventListener('input', updateLiveEffortIndicator);

  if (searchInput) searchInput.addEventListener('input', renderTaskList);
  if (filterRole) filterRole.addEventListener('change', renderTaskList);
  if (filterCategory) filterCategory.addEventListener('change', renderTaskList);
}

function updateLiveEffortIndicator() {
  const freqSelect = document.getElementById('task-frequency');
  const minsInput = document.getElementById('task-minutes');
  const liveHoursEl = document.getElementById('live-monthly-hours');

  if (!freqSelect || !minsInput || !liveHoursEl) return;

  const hours = calculateMonthlyHours(freqSelect.value, minsInput.value);
  liveHoursEl.textContent = `${hours} hrs / month`;
}

async function handleTaskFormSubmit(e) {
  e.preventDefault();

  const titleInput = document.getElementById('task-title');
  const roleSelect = document.getElementById('task-role');
  const categorySelect = document.getElementById('task-category');
  const freqSelect = document.getElementById('task-frequency');
  const minsInput = document.getElementById('task-minutes');
  const bottleneckText = document.getElementById('task-bottleneck');
  const requirementText = document.getElementById('task-requirement');
  const handoffText = document.getElementById('task-handoff');
  const editIdInput = document.getElementById('edit-task-id');

  const taskData = {
    title: titleInput.value.trim(),
    role: roleSelect.value,
    category: categorySelect.value,
    frequency: freqSelect.value,
    minutes: Number(minsInput.value),
    bottleneck: bottleneckText.value.trim(),
    requirement: requirementText.value.trim(),
    handoff: handoffText.value.trim()
  };

  const validation = validateTask(taskData);
  const alertBox = document.getElementById('validation-alert');
  const errorsList = document.getElementById('validation-errors');

  if (!validation.valid) {
    errorsList.innerHTML = validation.errors.map(err => `<li>${escapeHtml(err)}</li>`).join('');
    alertBox.classList.remove('hidden');
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }

  alertBox.classList.add('hidden');
  const editingId = editIdInput.value;

  if (isBackendConnected) {
    try {
      if (editingId) {
        const res = await fetch(`${API_BASE}/api/tasks/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData)
        }).then(r => r.json());

        if (res.success) {
          const idx = currentTasks.findIndex(t => t.id === editingId);
          if (idx !== -1) currentTasks[idx] = res.task;
          showToast('☁️ Task updated in Backend Server Database.');
        }
      } else {
        const res = await fetch(`${API_BASE}/api/tasks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData)
        }).then(r => r.json());

        if (res.success) {
          currentTasks.unshift(res.task);
          showToast('☁️ New task saved to Backend Server Database.');
        }
      }
    } catch (err) {
      saveTaskLocally(editingId, taskData);
    }
  } else {
    saveTaskLocally(editingId, taskData);
  }

  persistData(STORAGE_KEY_TASKS, currentTasks);
  resetTaskForm();
  renderDashboard();
  renderTaskList();
}

function saveTaskLocally(editingId, taskData) {
  if (editingId) {
    const idx = currentTasks.findIndex(t => t.id === editingId);
    if (idx !== -1) {
      currentTasks[idx] = { ...currentTasks[idx], ...taskData };
      showToast('Task updated in local storage.');
    }
  } else {
    const newTask = {
      id: 'task-' + Date.now(),
      ...taskData,
      createdAt: new Date().toISOString().split('T')[0]
    };
    currentTasks.unshift(newTask);
    showToast('Task saved to local storage.');
  }
}

function resetTaskForm() {
  const form = document.getElementById('task-form');
  const alertBox = document.getElementById('validation-alert');
  const editIdInput = document.getElementById('edit-task-id');
  const saveBtn = document.getElementById('save-task-btn');

  if (form) form.reset();
  if (alertBox) alertBox.classList.add('hidden');
  if (editIdInput) editIdInput.value = '';
  if (saveBtn) saveBtn.textContent = 'Save Discovery Item';

  updateLiveEffortIndicator();
}

function renderDashboard() {
  const metrics = calculateAggregateMetrics(currentTasks);

  const countEl = document.getElementById('metric-task-count');
  const hoursEl = document.getElementById('metric-monthly-hours');
  const topCatEl = document.getElementById('metric-top-category');
  const rolesEl = document.getElementById('metric-roles-count');
  const badgeEl = document.getElementById('total-hours-badge');
  const breakdownList = document.getElementById('category-breakdown-list');

  if (countEl) countEl.textContent = metrics.totalTasks;
  if (hoursEl) hoursEl.textContent = metrics.totalMonthlyHours;
  if (topCatEl) topCatEl.textContent = metrics.topCategory;
  if (rolesEl) rolesEl.textContent = metrics.uniqueRolesCount;
  if (badgeEl) badgeEl.textContent = `${metrics.totalMonthlyHours} Total Hours / Mo`;

  if (breakdownList) {
    if (metrics.categoryBreakdown.length === 0) {
      breakdownList.innerHTML = `<div class="empty-breakdown">No tasks recorded yet. Load demo data to view distribution.</div>`;
    } else {
      breakdownList.innerHTML = metrics.categoryBreakdown.map(item => `
        <div class="breakdown-row">
          <div class="breakdown-labels">
            <span class="breakdown-name">${escapeHtml(item.category)}</span>
            <span class="breakdown-stat">${item.hours} hrs (${item.percent}%)</span>
          </div>
          <div class="breakdown-bar-bg">
            <div class="breakdown-bar-fill" style="width: ${Math.min(item.percent, 100)}%;"></div>
          </div>
        </div>
      `).join('');
    }
  }
}

function renderTaskList() {
  const container = document.getElementById('task-list-container');
  if (!container) return;

  const query = document.getElementById('search-input')?.value || '';
  const roleFilter = document.getElementById('filter-role')?.value || '';
  const catFilter = document.getElementById('filter-category')?.value || '';

  const filtered = filterTasks(currentTasks, query, roleFilter, catFilter);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No operational tasks match your current criteria.</p>
        <button type="button" class="btn btn-sm btn-outline" onclick="resetTaskFilters()">Clear Filters</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(task => {
    const hours = calculateMonthlyHours(task.frequency, task.minutes);
    const freqLabel = formatFrequency(task.frequency);

    return `
      <article class="task-card" data-task-id="${escapeHtml(task.id)}">
        <div class="task-card-header">
          <div>
            <div class="task-meta-pills">
              <span class="badge badge-role">${escapeHtml(task.role)}</span>
              <span class="badge badge-cat">${escapeHtml(task.category)}</span>
            </div>
            <h3 class="task-card-title">${escapeHtml(task.title)}</h3>
          </div>
          <div class="task-card-hours">
            <strong>${hours}</strong>
            <span>hrs / mo</span>
          </div>
        </div>

        <div class="task-cadence-line">
          ⏱️ <strong>${task.minutes} min</strong> per occurrence • <em>${escapeHtml(freqLabel)}</em>
        </div>

        <div class="task-sections">
          <div class="task-block block-bottleneck">
            <span class="block-label">🚨 The Bottleneck (Friction & Drag):</span>
            <p>${escapeHtml(task.bottleneck)}</p>
          </div>

          ${task.requirement ? `
            <div class="task-block block-requirement">
              <span class="block-label">💡 Required Capability:</span>
              <p>${escapeHtml(task.requirement)}</p>
            </div>
          ` : ''}

          <div class="task-block block-handoff">
            <span class="block-label">⚖️ Mandatory Human Handoff:</span>
            <p>${escapeHtml(task.handoff)}</p>
          </div>
        </div>

        <div class="task-card-actions">
          <button type="button" class="btn btn-xs btn-outline" onclick="handleEditTask('${escapeHtml(task.id)}')">✏️ Edit</button>
          <button type="button" class="btn btn-xs btn-danger-outline" onclick="handleDeleteTask('${escapeHtml(task.id)}')">🗑️ Delete</button>
        </div>
      </article>
    `;
  }).join('');
}

function formatFrequency(freq) {
  switch (freq) {
    case 'daily': return 'Daily (~21.7 days/mo)';
    case 'weekly': return 'Weekly (~4.3 weeks/mo)';
    case 'monthly': return 'Monthly';
    case 'per_case': return 'Per Case (~15 cases/mo)';
    default: return freq;
  }
}

function resetTaskFilters() {
  const s = document.getElementById('search-input');
  const r = document.getElementById('filter-role');
  const c = document.getElementById('filter-category');
  if (s) s.value = '';
  if (r) r.value = '';
  if (c) c.value = '';
  renderTaskList();
}

function handleEditTask(id) {
  const task = currentTasks.find(t => t.id === id);
  if (!task) return;

  document.getElementById('edit-task-id').value = task.id;
  document.getElementById('task-title').value = task.title;
  document.getElementById('task-role').value = task.role;
  document.getElementById('task-category').value = task.category;
  document.getElementById('task-frequency').value = task.frequency;
  document.getElementById('task-minutes').value = task.minutes;
  document.getElementById('task-bottleneck').value = task.bottleneck;
  document.getElementById('task-requirement').value = task.requirement || '';
  document.getElementById('task-handoff').value = task.handoff;

  document.getElementById('save-task-btn').textContent = 'Update Discovery Item';
  updateLiveEffortIndicator();

  document.querySelector('.capture-panel').scrollIntoView({ behavior: 'smooth' });
}

async function handleDeleteTask(id) {
  if (!confirm('Are you sure you want to delete this operational discovery item?')) return;

  if (isBackendConnected) {
    try {
      await fetch(`${API_BASE}/api/tasks/${id}`, { method: 'DELETE' });
      showToast('☁️ Task removed from server.');
    } catch (e) {}
  }

  currentTasks = currentTasks.filter(t => t.id !== id);
  persistData(STORAGE_KEY_TASKS, currentTasks);
  renderDashboard();
  renderTaskList();
}

async function handleLoadDemoData() {
  if (currentTasks.length > 0 && !confirm('Reload demo tasks into server database?')) return;

  if (isBackendConnected) {
    try {
      const res = await fetch(`${API_BASE}/api/tasks/reset`, { method: 'POST' }).then(r => r.json());
      if (res.success) {
        currentTasks = res.tasks;
        showToast('☁️ Loaded demo tasks from Backend Server.');
      }
    } catch (e) {
      currentTasks = JSON.parse(JSON.stringify(DEMO_DISCOVERY_TASKS));
    }
  } else {
    currentTasks = JSON.parse(JSON.stringify(DEMO_DISCOVERY_TASKS));
  }

  persistData(STORAGE_KEY_TASKS, currentTasks);
  renderDashboard();
  renderTaskList();
}

async function handleClearAllTasks() {
  if (!confirm('WARNING: This will clear all recorded tasks from storage. Proceed?')) return;
  currentTasks = [];
  persistData(STORAGE_KEY_TASKS, currentTasks);
  resetTaskForm();
  renderDashboard();
  renderTaskList();
  showToast('All tasks cleared.');
}

function handleExportJSON() {
  const exportPayload = {
    system: 'Lexis & Mendoza Immigration Law Group Operating System',
    exportedAt: new Date().toISOString(),
    metrics: calculateAggregateMetrics(currentTasks),
    tasks: currentTasks
  };
  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `immigration_discovery_tasks_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Discovery data exported to JSON.');
}

function handleImportJSON(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function(evt) {
    try {
      const data = JSON.parse(evt.target.result);
      const incoming = Array.isArray(data) ? data : (Array.isArray(data.tasks) ? data.tasks : null);

      if (!incoming || incoming.length === 0) {
        alert('Invalid JSON file format. Expected a task list.');
        return;
      }

      const validTasks = incoming.filter(t => t.title && t.role && t.category && t.bottleneck);
      if (validTasks.length === 0) {
        alert('No valid discovery tasks found in imported file.');
        return;
      }

      currentTasks = validTasks;
      persistData(STORAGE_KEY_TASKS, currentTasks);
      renderDashboard();
      renderTaskList();
      showToast(`Successfully imported ${validTasks.length} discovery tasks.`);
    } catch (err) {
      alert('Error parsing JSON file: ' + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

function bindExecutiveAuditEvents() {
  const auditBtn = document.getElementById('open-audit-btn');
  const closeBtn = document.getElementById('close-audit-modal-btn');
  const dismissBtn = document.getElementById('dismiss-audit-modal-btn');
  const printBtn = document.getElementById('print-audit-btn');
  const launchBtn = document.getElementById('launch-capability-btn');
  const modal = document.getElementById('executive-audit-modal');

  if (auditBtn) auditBtn.addEventListener('click', openExecutiveAuditModal);
  if (closeBtn) closeBtn.addEventListener('click', closeExecutiveAuditModal);
  if (dismissBtn) dismissBtn.addEventListener('click', closeExecutiveAuditModal);

  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  if (launchBtn) {
    launchBtn.addEventListener('click', () => {
      closeExecutiveAuditModal();
      switchView('intake-view');
      showToast('Switched to Intake & Document Collection Engine.');
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeExecutiveAuditModal();
    });
  }
}

async function openExecutiveAuditModal() {
  const modal = document.getElementById('executive-audit-modal');
  const content = document.getElementById('audit-modal-content');
  if (!modal || !content) return;

  let audit = null;

  if (isBackendConnected) {
    try {
      const res = await fetch(`${API_BASE}/api/audit?rate=45`).then(r => r.json());
      if (res.success) audit = res.audit;
    } catch (e) {}
  }

  if (!audit) {
    audit = generateExecutiveAuditMetrics(currentTasks, 45);
  }

  content.innerHTML = `
    <div class="audit-summary-grid">
      <div class="audit-stat-card">
        <span class="audit-stat-label">Total Workflows Audited</span>
        <strong class="audit-stat-val">${audit.totalTasks}</strong>
        <span class="audit-stat-sub">Across ${audit.uniqueRolesCount} firm roles</span>
      </div>
      <div class="audit-stat-card card-highlight">
        <span class="audit-stat-label">Annual Manual Hours Lost</span>
        <strong class="audit-stat-val">${audit.annualHours.toLocaleString()} hrs</strong>
        <span class="audit-stat-sub">${audit.totalMonthlyHours} hrs / month</span>
      </div>
      <div class="audit-stat-card card-danger">
        <span class="audit-stat-label">Estimated Annual Cost Drag</span>
        <strong class="audit-stat-val">$${audit.annualCost.toLocaleString()}</strong>
        <span class="audit-stat-sub">Based on $${audit.hourlyRate}/hr blended rate</span>
      </div>
      <div class="audit-stat-card">
        <span class="audit-stat-label">Highest Drag Category</span>
        <strong class="audit-stat-val font-sm">${escapeHtml(audit.topCategory)}</strong>
        <span class="audit-stat-sub">Primary automation target</span>
      </div>
    </div>

    <div class="audit-section">
      <h3 class="audit-section-title">Department Time Breakdown</h3>
      <table class="audit-table">
        <thead>
          <tr>
            <th>Workflow Category</th>
            <th>Monthly Hours</th>
            <th>Annual Hours</th>
            <th>Annual Drag ($)</th>
            <th>% of Friction</th>
          </tr>
        </thead>
        <tbody>
          ${audit.categoryBreakdown.map(item => `
            <tr>
              <td><strong>${escapeHtml(item.category)}</strong></td>
              <td>${item.hours} hrs</td>
              <td>${Math.round(item.hours * 12)} hrs</td>
              <td>$${Math.round(item.hours * 12 * audit.hourlyRate).toLocaleString()}</td>
              <td>${item.percent}%</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="audit-recommendation-box">
      <div class="rec-badge">🎯 PRIORITY RECOMMENDATION (PHASE 2)</div>
      <h4>Deploy Single-Entry Client Intake & Document Collection Tracker</h4>
      <p>
        The audit shows that <strong>Document Collection</strong> and <strong>Form Prep / Data Re-Entry</strong> 
        account for the highest proportion of repetitive friction. In immigration practice, document chasing is often compounded 
        by missing foreign birth certificate translations and tax transcript gaps.
      </p>
      <div class="rec-benefits">
        <div>✅ Eliminates 50+ manual field re-types per petition packet</div>
        <div>✅ Automatically tracks missing translations under 8 CFR 103.2(b)(3)</div>
        <div>✅ Enforces strict human-in-the-loop review before client communications</div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closeExecutiveAuditModal() {
  const modal = document.getElementById('executive-audit-modal');
  if (modal) modal.classList.add('hidden');
}

function bindIntakeEvents() {
  const form = document.getElementById('intake-form');
  const resetBtn = document.getElementById('reset-intake-demo-btn');

  if (form) form.addEventListener('submit', handleIntakeFormSubmit);
  if (resetBtn) resetBtn.addEventListener('click', handleResetIntakeDemo);

  const petInput = document.getElementById('intake-petitioner-name');
  const benInput = document.getElementById('intake-beneficiary-name');

  if (petInput) {
    petInput.addEventListener('input', () => {
      const bannerPet = document.getElementById('banner-petitioner');
      if (bannerPet) bannerPet.textContent = petInput.value || '—';
    });
  }

  if (benInput) {
    benInput.addEventListener('input', () => {
      const bannerBen = document.getElementById('banner-beneficiary');
      if (bannerBen) bannerBen.textContent = benInput.value || '—';
    });
  }
}

function renderIntakeRecord() {
  if (!currentIntake) return;

  const petName = document.getElementById('intake-petitioner-name');
  const petStatus = document.getElementById('intake-petitioner-status');
  const petEmail = document.getElementById('intake-petitioner-email');
  const petPhone = document.getElementById('intake-petitioner-phone');
  const petIncome = document.getElementById('intake-petitioner-income');
  const benName = document.getElementById('intake-beneficiary-name');
  const benNat = document.getElementById('intake-beneficiary-nationality');
  const marDate = document.getElementById('intake-marriage-date');
  const marLoc = document.getElementById('intake-marriage-location');
  const inadmFlag = document.getElementById('intake-inadmissibility-flag');
  const notes = document.getElementById('intake-notes');

  if (petName) petName.value = currentIntake.petitionerName || '';
  if (petStatus) petStatus.value = currentIntake.petitionerStatus || 'U.S. Citizen (Birth)';
  if (petEmail) petEmail.value = currentIntake.petitionerEmail || '';
  if (petPhone) petPhone.value = currentIntake.petitionerPhone || '';
  if (petIncome) petIncome.value = currentIntake.petitionerIncome || '';
  if (benName) benName.value = currentIntake.beneficiaryName || '';
  if (benNat) benNat.value = currentIntake.beneficiaryNationality || '';
  if (marDate) marDate.value = currentIntake.marriageDate || '';
  if (marLoc) marLoc.value = currentIntake.marriageLocation || '';
  if (inadmFlag) inadmFlag.checked = Boolean(currentIntake.hasInadmissibilityIssues);
  if (notes) notes.value = currentIntake.notes || '';

  const bannerCaseId = document.getElementById('banner-case-id');
  const bannerPet = document.getElementById('banner-petitioner');
  const bannerBen = document.getElementById('banner-beneficiary');

  if (bannerCaseId) bannerCaseId.textContent = currentIntake.caseId;
  if (bannerPet) bannerPet.textContent = currentIntake.petitionerName;
  if (bannerBen) bannerBen.textContent = currentIntake.beneficiaryName;

  updateIntakeValidationAlert();
}

function updateIntakeValidationAlert() {
  const alertBox = document.getElementById('intake-alert-box');
  const alertList = document.getElementById('intake-alert-list');
  const statusPill = document.getElementById('intake-status-pill');

  if (!alertBox || !alertList) return;

  const res = validateIntakeRecord(currentIntake);

  if (res.valid && res.warnings.length === 0) {
    alertBox.classList.add('hidden');
    if (statusPill) {
      statusPill.className = 'badge badge-success';
      statusPill.textContent = 'Intake Complete & Verified';
    }
  } else {
    alertBox.classList.remove('hidden');
    const items = [...res.errors, ...res.warnings];
    alertList.innerHTML = items.map(msg => `<li>${escapeHtml(msg)}</li>`).join('');

    if (statusPill) {
      if (res.errors.length > 0) {
        statusPill.className = 'badge badge-danger';
        statusPill.textContent = `${res.errors.length} Required Field(s) Missing`;
      } else {
        statusPill.className = 'badge badge-warning';
        statusPill.textContent = 'Attention: Staff Notice';
      }
    }
  }
}

async function handleIntakeFormSubmit(e) {
  e.preventDefault();

  const payload = {
    ...currentIntake,
    petitionerName: document.getElementById('intake-petitioner-name').value.trim(),
    petitionerStatus: document.getElementById('intake-petitioner-status').value,
    petitionerEmail: document.getElementById('intake-petitioner-email').value.trim(),
    petitionerPhone: document.getElementById('intake-petitioner-phone').value.trim(),
    petitionerIncome: Number(document.getElementById('intake-petitioner-income').value),
    beneficiaryName: document.getElementById('intake-beneficiary-name').value.trim(),
    beneficiaryNationality: document.getElementById('intake-beneficiary-nationality').value.trim(),
    marriageDate: document.getElementById('intake-marriage-date').value,
    marriageLocation: document.getElementById('intake-marriage-location').value.trim(),
    hasInadmissibilityIssues: document.getElementById('intake-inadmissibility-flag').checked,
    notes: document.getElementById('intake-notes').value.trim()
  };

  if (isBackendConnected) {
    try {
      const res = await fetch(`${API_BASE}/api/intake`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(r => r.json());

      if (res.success) {
        currentIntake = res.intake;
        showToast('☁️ Intake Profile Synced to Backend Database.');
      }
    } catch (e) {
      currentIntake = payload;
      showToast('Intake Profile saved locally.');
    }
  } else {
    currentIntake = payload;
    showToast('Intake Profile saved locally.');
  }

  persistData(STORAGE_KEY_INTAKE, currentIntake);
  updateIntakeValidationAlert();
  renderFollowUpDraft();
  renderFormMappingView();
}

async function handleResetIntakeDemo() {
  if (!confirm('Reset synthetic client record and document checklist back to default state?')) return;

  if (isBackendConnected) {
    try {
      await Promise.all([
        fetch(`${API_BASE}/api/intake/reset`, { method: 'POST' }),
        fetch(`${API_BASE}/api/documents/reset`, { method: 'POST' })
      ]);
      await syncAllFromBackend();
      showToast('☁️ Reset to default synthetic case on Backend Server.');
    } catch (e) {
      currentIntake = JSON.parse(JSON.stringify(DEFAULT_INTAKE_RECORD));
      currentDocuments = JSON.parse(JSON.stringify(DEFAULT_DOCUMENT_CHECKLIST));
    }
  } else {
    currentIntake = JSON.parse(JSON.stringify(DEFAULT_INTAKE_RECORD));
    currentDocuments = JSON.parse(JSON.stringify(DEFAULT_DOCUMENT_CHECKLIST));
  }

  persistData(STORAGE_KEY_INTAKE, currentIntake);
  persistData(STORAGE_KEY_DOCS, currentDocuments);

  renderIntakeRecord();
  renderDocumentChecklist();
  renderFollowUpDraft();
  renderFormMappingView();
}

function bindDocumentEvents() {
  const addDocModalBtn = document.getElementById('add-doc-modal-btn');
  const closeAddDocModal = document.getElementById('close-add-doc-modal');
  const cancelAddDocBtn = document.getElementById('cancel-add-doc-btn');
  const addDocForm = document.getElementById('add-doc-form');
  const modal = document.getElementById('add-doc-modal');

  if (addDocModalBtn) addDocModalBtn.addEventListener('click', openAddDocModal);
  if (closeAddDocModal) closeAddDocModal.addEventListener('click', closeAddDocModalFunc);
  if (cancelAddDocBtn) cancelAddDocBtn.addEventListener('click', closeAddDocModalFunc);
  if (addDocForm) addDocForm.addEventListener('submit', handleAddDocumentSubmit);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeAddDocModalFunc();
    });
  }
}

function openAddDocModal() {
  const modal = document.getElementById('add-doc-modal');
  if (modal) modal.classList.remove('hidden');
}

function closeAddDocModalFunc() {
  const modal = document.getElementById('add-doc-modal');
  const form = document.getElementById('add-doc-form');
  if (modal) modal.classList.add('hidden');
  if (form) form.reset();
}

async function handleAddDocumentSubmit(e) {
  e.preventDefault();

  const titleInput = document.getElementById('new-doc-title');
  const statusSelect = document.getElementById('new-doc-status');
  const notesInput = document.getElementById('new-doc-notes');

  const newDocPayload = {
    title: titleInput.value.trim(),
    category: 'Additional Case Evidence',
    status: statusSelect.value,
    notes: notesInput.value.trim()
  };

  if (isBackendConnected) {
    try {
      const res = await fetch(`${API_BASE}/api/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDocPayload)
      }).then(r => r.json());

      if (res.success) {
        currentDocuments.push(res.document);
        showToast('☁️ Document requirement created in Server Database.');
      }
    } catch (e) {
      currentDocuments.push({ id: 'doc-' + Date.now(), ...newDocPayload });
    }
  } else {
    currentDocuments.push({ id: 'doc-' + Date.now(), ...newDocPayload });
  }

  persistData(STORAGE_KEY_DOCS, currentDocuments);
  closeAddDocModalFunc();
  renderDocumentChecklist();
  renderFollowUpDraft();
}

function renderDocumentChecklist() {
  const container = document.getElementById('document-checklist-container');
  if (!container) return;

  const progress = calculateDocumentChecklistProgress(currentDocuments);

  const percentEl = document.getElementById('doc-progress-percent');
  const barEl = document.getElementById('doc-progress-bar');
  const countVer = document.getElementById('count-verified');
  const countTrans = document.getElementById('count-translation');
  const countMiss = document.getElementById('count-missing');

  if (percentEl) percentEl.textContent = `${progress.percentComplete}% Verified`;
  if (barEl) barEl.style.width = `${progress.percentComplete}%`;
  if (countVer) countVer.textContent = `${progress.verified} Verified`;
  if (countTrans) countTrans.textContent = `${progress.needsTranslation} Needs Translation`;
  if (countMiss) countMiss.textContent = `${progress.missing} Missing / Requested`;

  if (currentDocuments.length === 0) {
    container.innerHTML = `<div class="empty-state">No document requirements defined. Click "+ Add Requirement" above.</div>`;
    return;
  }

  container.innerHTML = currentDocuments.map((doc, idx) => {
    return `
      <div class="doc-item-card status-${doc.status}" data-doc-id="${escapeHtml(doc.id)}">
        <div class="doc-item-main">
          <div class="doc-item-title-row">
            <span class="doc-item-num">${idx + 1}.</span>
            <strong class="doc-item-title">${escapeHtml(doc.title)}</strong>
          </div>
          ${doc.notes ? `<div class="doc-item-notes">${escapeHtml(doc.notes)}</div>` : ''}
        </div>
        <div class="doc-item-controls">
          <select class="doc-status-select select-${doc.status}" onchange="handleDocStatusChange('${escapeHtml(doc.id)}', this.value)">
            <option value="verified" ${doc.status === 'verified' ? 'selected' : ''}>✅ Verified & Ready</option>
            <option value="needs_translation" ${doc.status === 'needs_translation' ? 'selected' : ''}>🌐 Needs Translation</option>
            <option value="missing" ${doc.status === 'missing' ? 'selected' : ''}>❌ Missing / Incomplete</option>
            <option value="requested" ${doc.status === 'requested' ? 'selected' : ''}>⏳ Requested</option>
          </select>
          <button type="button" class="btn btn-xs btn-outline" title="Delete requirement" onclick="handleDeleteDocument('${escapeHtml(doc.id)}')">✕</button>
        </div>
      </div>
    `;
  }).join('');
}

async function handleDocStatusChange(id, newStatus) {
  const doc = currentDocuments.find(d => d.id === id);
  if (!doc) return;

  doc.status = newStatus;

  if (isBackendConnected) {
    try {
      await fetch(`${API_BASE}/api/documents/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      showToast(`☁️ Server updated: ${doc.title.substring(0, 22)}...`);
    } catch (e) {
      showToast(`Updated status locally: ${doc.title.substring(0, 22)}...`);
    }
  } else {
    showToast(`Updated status locally: ${doc.title.substring(0, 22)}...`);
  }

  persistData(STORAGE_KEY_DOCS, currentDocuments);
  renderDocumentChecklist();
  renderFollowUpDraft();
}

async function handleDeleteDocument(id) {
  if (!confirm('Remove this document requirement from the checklist?')) return;

  if (isBackendConnected) {
    try {
      await fetch(`${API_BASE}/api/documents/${id}`, { method: 'DELETE' });
      showToast('☁️ Document removed from server database.');
    } catch (e) {
      showToast('Document removed locally.');
    }
  }

  currentDocuments = currentDocuments.filter(d => d.id !== id);
  persistData(STORAGE_KEY_DOCS, currentDocuments);

  renderDocumentChecklist();
  renderFollowUpDraft();
}

function bindDraftEvents() {
  const refreshBtn = document.getElementById('refresh-draft-btn');
  const reviewCheckbox = document.getElementById('staff-reviewed-checkbox');
  const copyBtn = document.getElementById('copy-draft-btn');

  if (refreshBtn) refreshBtn.addEventListener('click', renderFollowUpDraft);

  if (reviewCheckbox && copyBtn) {
    reviewCheckbox.addEventListener('change', () => {
      copyBtn.disabled = !reviewCheckbox.checked;
    });
  }

  if (copyBtn) copyBtn.addEventListener('click', handleCopyApprovedDraft);
}

async function renderFollowUpDraft() {
  const subjectInput = document.getElementById('draft-subject-input');
  const bodyTextarea = document.getElementById('draft-body-textarea');
  const reviewCheckbox = document.getElementById('staff-reviewed-checkbox');
  const copyBtn = document.getElementById('copy-draft-btn');

  if (!subjectInput || !bodyTextarea) return;

  let draft = null;

  if (isBackendConnected) {
    try {
      const res = await fetch(`${API_BASE}/api/draft`).then(r => r.json());
      if (res.success) draft = res.draft;
    } catch (e) {}
  }

  if (!draft) {
    const clientName = currentIntake ? `${currentIntake.petitionerName} & ${currentIntake.beneficiaryName}` : 'Client';
    const caseId = currentIntake ? currentIntake.caseId : 'SYN-2026-0842';
    draft = generateFollowUpDraft(clientName, caseId, currentDocuments, 'Staff Legal Assistant (Synthetic)');
  }

  subjectInput.value = draft.subject;
  bodyTextarea.value = draft.body;

  if (reviewCheckbox) reviewCheckbox.checked = false;
  if (copyBtn) copyBtn.disabled = true;
}

function handleCopyApprovedDraft() {
  const subjectInput = document.getElementById('draft-subject-input');
  const bodyTextarea = document.getElementById('draft-body-textarea');

  const textToCopy = `SUBJECT: ${subjectInput.value}\n\n${bodyTextarea.value}`;

  navigator.clipboard.writeText(textToCopy)
    .then(() => {
      showToast('Approved draft copied to clipboard. Ready for staff review & manual email transmission.');
    })
    .catch(() => {
      showToast('Draft text selected. Copy manually via Ctrl+C.');
    });
}

// ============================================================================
// 4. MODULE 3: FORM MAPPING & PACKET ASSEMBLY ENGINE
// ============================================================================

function bindFormMappingEvents() {
  const certifyBtn = document.getElementById('certify-packet-btn');
  const attorneyCheck = document.getElementById('attorney-cert-check');
  const exportPacketBtn = document.getElementById('export-packet-json-btn');

  if (attorneyCheck && certifyBtn) {
    attorneyCheck.addEventListener('change', () => {
      certifyBtn.disabled = !attorneyCheck.checked;
    });
  }

  if (certifyBtn) {
    certifyBtn.addEventListener('click', handleCertifyPacket);
  }

  if (exportPacketBtn) {
    exportPacketBtn.addEventListener('click', handleExportPacketSummary);
  }
}

async function renderFormMappingView() {
  const container = document.getElementById('forms-mapping-container');
  const auditContainer = document.getElementById('packet-audit-summary');
  if (!container || !auditContainer) return;

  let mapping = null;
  let audit = null;

  if (isBackendConnected) {
    try {
      const [mapRes, auditRes] = await Promise.all([
        fetch(`${API_BASE}/api/forms/mapping`).then(r => r.json()),
        fetch(`${API_BASE}/api/forms/audit`).then(r => r.json())
      ]);
      if (mapRes.success) mapping = mapRes.mapping;
      if (auditRes.success) audit = auditRes.audit;
    } catch (e) {}
  }

  if (!mapping) mapping = mapIntakeToUSCISForms(currentIntake);
  if (!audit) audit = auditPacketConsistency(mapping, currentIntake);

  // Render Audit Summary Card
  auditContainer.innerHTML = `
    <div class="packet-readiness-kpi">
      <div class="kpi-score-ring">
        <span class="kpi-num">${audit.readinessScore}%</span>
        <span class="kpi-sub">Filing Readiness Score</span>
      </div>
      <div class="kpi-details">
        <div class="kpi-stat-line">
          <span>✅ Mapped Fields:</span>
          <strong>${audit.mappedCount} of ${audit.totalFieldsCount}</strong>
        </div>
        <div class="kpi-stat-line">
          <span>🔍 Discrepancies / Mismatches:</span>
          <strong class="${audit.hasCriticalMismatches ? 'text-danger' : 'text-success'}">${audit.mismatches.length}</strong>
        </div>
        <div class="kpi-stat-line">
          <span>⚠️ Missing Required Data:</span>
          <strong class="${audit.unmappedFields.length > 0 ? 'text-warning' : 'text-success'}">${audit.unmappedFields.length}</strong>
        </div>
      </div>
    </div>

    ${audit.warnings.length > 0 ? `
      <div class="alert-box alert-warning">
        ${audit.warnings.map(w => `<p><strong>${escapeHtml(w)}</strong></p>`).join('')}
      </div>
    ` : ''}

    ${audit.mismatches.length > 0 ? `
      <div class="alert-box alert-danger">
        <strong>🚨 Critical Cross-Form Discrepancies:</strong>
        <ul>
          ${audit.mismatches.map(m => `<li>${escapeHtml(m)}</li>`).join('')}
        </ul>
      </div>
    ` : ''}
  `;

  // Render Forms Mapping
  container.innerHTML = `
    <div class="form-schema-card">
      <div class="form-schema-header">
        <div>
          <span class="badge badge-gold">USCIS OFFICIAL PETITION</span>
          <h3>${escapeHtml(mapping.formI130.formNumber)}: ${escapeHtml(mapping.formI130.title)}</h3>
          <p class="form-schema-sub">${escapeHtml(mapping.formI130.category)} &bull; ${escapeHtml(mapping.formI130.edition)}</p>
        </div>
        <span class="badge badge-success">Auto-Mapped</span>
      </div>
      <div class="form-field-grid">
        ${mapping.formI130.fields.map(f => `
          <div class="form-field-row ${f.status === 'missing' ? 'field-missing' : ''}">
            <div class="field-meta">
              <span class="field-section">${escapeHtml(f.section)}</span>
              <strong class="field-label">${escapeHtml(f.label)}</strong>
              <span class="field-source">Source: ${escapeHtml(f.source)}</span>
            </div>
            <div class="field-val-box">
              <input type="text" value="${escapeHtml(f.value)}" readonly>
              <span class="field-status-tag tag-${f.status}">${f.status === 'mapped' ? 'Mapped' : 'Missing'}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="form-schema-card">
      <div class="form-schema-header">
        <div>
          <span class="badge badge-gold">USCIS OFFICIAL APPLICATION</span>
          <h3>${escapeHtml(mapping.formI485.formNumber)}: ${escapeHtml(mapping.formI485.title)}</h3>
          <p class="form-schema-sub">${escapeHtml(mapping.formI485.category)} &bull; ${escapeHtml(mapping.formI485.edition)}</p>
        </div>
        <span class="badge badge-success">Auto-Mapped</span>
      </div>
      <div class="form-field-grid">
        ${mapping.formI485.fields.map(f => `
          <div class="form-field-row ${f.status === 'missing' ? 'field-missing' : (f.status === 'flagged_review' ? 'field-flagged' : '')}">
            <div class="field-meta">
              <span class="field-section">${escapeHtml(f.section)}</span>
              <strong class="field-label">${escapeHtml(f.label)}</strong>
              <span class="field-source">Source: ${escapeHtml(f.source)}</span>
            </div>
            <div class="field-val-box">
              <input type="text" value="${escapeHtml(f.value)}" readonly>
              <span class="field-status-tag tag-${f.status}">${f.status === 'mapped' ? 'Mapped' : (f.status === 'flagged_review' ? 'Attorney Review' : 'Missing')}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Render Certification status if present
  renderCertificationBadge();
}

function renderCertificationBadge() {
  const badgeContainer = document.getElementById('cert-status-container');
  if (!badgeContainer) return;

  if (currentCertification) {
    badgeContainer.innerHTML = `
      <div class="cert-approved-badge">
        <span>⚖️ <strong>PACKET CERTIFIED BY ATTORNEY:</strong> ${escapeHtml(currentCertification.reviewerName)} on ${new Date(currentCertification.certifiedAt).toLocaleString()}</span>
      </div>
    `;
  } else {
    badgeContainer.innerHTML = ``;
  }
}

async function handleCertifyPacket() {
  const attorneyNameInput = document.getElementById('attorney-reviewer-name');
  const attorneyCheck = document.getElementById('attorney-cert-check');
  const reviewerName = attorneyNameInput?.value.trim() || 'Supervising Attorney (Synthetic)';

  const certData = {
    reviewerName,
    caseId: currentIntake ? currentIntake.caseId : 'SYN-2026-0842',
    certifiedAt: new Date().toISOString()
  };

  if (isBackendConnected) {
    try {
      await fetch(`${API_BASE}/api/forms/certify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(certData)
      });
      showToast('☁️ Attorney Certification logged to Backend Server.');
    } catch (e) {
      showToast('Attorney Certification logged locally.');
    }
  } else {
    showToast('Attorney Certification logged locally.');
  }

  currentCertification = certData;
  persistData(STORAGE_KEY_CERT, currentCertification);
  renderCertificationBadge();

  if (attorneyCheck) attorneyCheck.checked = false;
  const certifyBtn = document.getElementById('certify-packet-btn');
  if (certifyBtn) certifyBtn.disabled = true;
}

function handleExportPacketSummary() {
  const mapping = mapIntakeToUSCISForms(currentIntake);
  const audit = auditPacketConsistency(mapping, currentIntake);

  const payload = {
    lawFirm: 'Lexis & Mendoza Immigration Law Group',
    caseId: currentIntake ? currentIntake.caseId : 'SYN-2026-0842',
    caseType: 'Immediate Relative Form I-130 / I-485 Concurrent Filing',
    petitioner: currentIntake ? currentIntake.petitionerName : 'Carlos Mendoza',
    beneficiary: currentIntake ? currentIntake.beneficiaryName : 'Sofia Morales',
    readinessScore: audit.readinessScore,
    certification: currentCertification,
    formMapping: mapping,
    exportedAt: new Date().toISOString()
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `USCIS_Packet_Assembly_${currentIntake ? currentIntake.caseId : 'SYN-CASE'}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('USCIS Form Packet Assembly Dossier exported.');
}

// ============================================================================
// 4. MODULE 4: USCIS FORM I-797C DOCKETING & RFE STATUTORY DEADLINE ENGINE
// ============================================================================

function bindDocketEvents() {
  const openModalBtn = document.getElementById('open-add-notice-modal-btn');
  const closeModalBtn = document.getElementById('close-add-notice-modal');
  const cancelModalBtn = document.getElementById('cancel-add-notice-btn');
  const addNoticeForm = document.getElementById('add-notice-form');
  const resetDocketBtn = document.getElementById('reset-docket-btn');

  const attorneyCheck = document.getElementById('attorney-docket-cert-check');
  const certifyBtn = document.getElementById('certify-docket-btn');

  if (openModalBtn) openModalBtn.addEventListener('click', () => {
    const modal = document.getElementById('add-notice-modal');
    if (modal) modal.classList.remove('hidden');
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', () => {
    const modal = document.getElementById('add-notice-modal');
    if (modal) modal.classList.add('hidden');
  });

  if (cancelModalBtn) cancelModalBtn.addEventListener('click', () => {
    const modal = document.getElementById('add-notice-modal');
    if (modal) modal.classList.add('hidden');
  });

  if (addNoticeForm) addNoticeForm.addEventListener('submit', handleAddNoticeSubmit);
  if (resetDocketBtn) resetDocketBtn.addEventListener('click', handleResetDocket);

  if (attorneyCheck) {
    attorneyCheck.addEventListener('change', (e) => {
      if (certifyBtn) certifyBtn.disabled = !e.target.checked;
    });
  }

  if (certifyBtn) certifyBtn.addEventListener('click', handleCertifyDocket);
}

async function handleAddNoticeSubmit(e) {
  e.preventDefault();
  const rcptInput = document.getElementById('new-receipt-number');
  const formSelect = document.getElementById('new-receipt-form');
  const noticeDateInput = document.getElementById('new-receipt-notice-date');
  const priorityDateInput = document.getElementById('new-receipt-priority-date');
  const classInput = document.getElementById('new-receipt-class');
  const notesInput = document.getElementById('new-receipt-notes');

  const rcptNum = rcptInput?.value.trim().toUpperCase() || '';
  const val = validateReceiptNumber(rcptNum);
  if (!val.valid) {
    alert(val.error);
    return;
  }

  const noticeData = {
    id: 'docket-' + Date.now(),
    caseId: currentIntake ? currentIntake.caseId : 'SYN-2026-0842',
    receiptNumber: val.cleanNumber,
    formNumber: formSelect?.value || 'Form I-130',
    formTitle: getFormTitle(formSelect?.value || 'Form I-130'),
    petitioner: currentIntake ? currentIntake.petitionerName : 'Carlos Mendoza (Synthetic)',
    beneficiary: currentIntake ? currentIntake.beneficiaryName : 'Sofia Morales (Synthetic)',
    noticeDate: noticeDateInput?.value || new Date().toISOString().split('T')[0],
    priorityDate: priorityDateInput?.value || noticeDateInput?.value || '',
    serviceCenter: val.serviceCenter,
    classPreference: classInput?.value.trim() || 'Immediate Relative Petition',
    currentStage: 'Notice Received',
    stageIndex: 1,
    rfe: null,
    notes: notesInput?.value.trim() || 'Form I-797C Notice of Action logged into docket.',
    updatedAt: new Date().toISOString().split('T')[0]
  };

  if (isBackendConnected) {
    try {
      const res = await fetch(`${API_BASE}/api/docket/notice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noticeData)
      }).then(r => r.json());

      if (res.success) {
        currentDocketNotices = res.docket.notices;
        showToast('☁️ Form I-797C Notice saved to Backend Server.');
      }
    } catch (err) {
      currentDocketNotices.unshift(noticeData);
      showToast('Form I-797C Notice saved to local storage.');
    }
  } else {
    currentDocketNotices.unshift(noticeData);
    showToast('Form I-797C Notice saved to local storage.');
  }

  persistData(STORAGE_KEY_DOCKET, currentDocketNotices);
  renderDocketView();

  const modal = document.getElementById('add-notice-modal');
  if (modal) modal.classList.add('hidden');
  e.target.reset();
}

function getFormTitle(formNum) {
  switch (formNum) {
    case 'Form I-130': return 'Petition for Alien Relative';
    case 'Form I-485': return 'Application to Register Permanent Residence or Adjust Status';
    case 'Form I-765': return 'Application for Employment Authorization (EAD)';
    case 'Form I-131': return 'Application for Travel Document (Advance Parole)';
    default: return 'Immigration Form Petition';
  }
}

async function handleResetDocket() {
  if (!confirm('Reset docket notices and RFE entries to synthetic demo records?')) return;

  if (isBackendConnected) {
    try {
      const res = await fetch(`${API_BASE}/api/docket/reset`, { method: 'POST' }).then(r => r.json());
      if (res.success) {
        currentDocketNotices = res.docket.notices;
        currentDocketCertification = res.docket.certification;
        showToast('☁️ Docket ledger reset to defaults on server.');
      }
    } catch (e) {
      currentDocketNotices = JSON.parse(JSON.stringify(DEFAULT_DOCKET_NOTICES));
      currentDocketCertification = null;
    }
  } else {
    currentDocketNotices = JSON.parse(JSON.stringify(DEFAULT_DOCKET_NOTICES));
    currentDocketCertification = null;
  }

  persistData(STORAGE_KEY_DOCKET, currentDocketNotices);
  localStorage.removeItem(STORAGE_KEY_DOCKET_CERT);
  renderDocketView();
}

async function handleAdvanceStage(noticeId, targetStageIndex, stageName) {
  const notice = currentDocketNotices.find(n => n.id === noticeId);
  if (!notice) return;

  notice.stageIndex = targetStageIndex;
  notice.currentStage = stageName;
  notice.updatedAt = new Date().toISOString().split('T')[0];

  if (isBackendConnected) {
    try {
      await fetch(`${API_BASE}/api/docket/notice/${noticeId}/stage`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stageIndex: targetStageIndex, stageName })
      });
      showToast(`☁️ Case stage updated: ${stageName}`);
    } catch (e) {
      showToast(`Case stage updated: ${stageName}`);
    }
  } else {
    showToast(`Case stage updated: ${stageName}`);
  }

  persistData(STORAGE_KEY_DOCKET, currentDocketNotices);
  renderDocketView();
}

async function handleUpdateRfeStatus(noticeId, newStatus) {
  const notice = currentDocketNotices.find(n => n.id === noticeId);
  if (!notice || !notice.rfe) return;

  notice.rfe.responseStatus = newStatus;
  notice.updatedAt = new Date().toISOString().split('T')[0];

  if (isBackendConnected) {
    try {
      await fetch(`${API_BASE}/api/docket/rfe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          noticeId,
          responseStatus: newStatus
        })
      });
      showToast(`☁️ RFE response status updated: ${newStatus}`);
    } catch (e) {
      showToast(`RFE response status updated: ${newStatus}`);
    }
  } else {
    showToast(`RFE response status updated: ${newStatus}`);
  }

  persistData(STORAGE_KEY_DOCKET, currentDocketNotices);
  renderDocketView();
}

async function handleCertifyDocket() {
  const attorneyNameInput = document.getElementById('attorney-docket-reviewer-name');
  const attorneyCheck = document.getElementById('attorney-docket-cert-check');
  const reviewerName = attorneyNameInput?.value.trim() || 'Supervising Attorney Victoria Vance';

  const certData = {
    reviewerName,
    caseId: currentIntake ? currentIntake.caseId : 'SYN-2026-0842',
    certifiedAt: new Date().toISOString()
  };

  if (isBackendConnected) {
    try {
      await fetch(`${API_BASE}/api/docket/certify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(certData)
      });
      showToast('☁️ Attorney Docket Certification logged to Backend Server.');
    } catch (e) {
      showToast('Attorney Docket Certification logged locally.');
    }
  } else {
    showToast('Attorney Docket Certification logged locally.');
  }

  currentDocketCertification = certData;
  persistData(STORAGE_KEY_DOCKET_CERT, currentDocketCertification);
  renderDocketCertification();

  if (attorneyCheck) attorneyCheck.checked = false;
  const certifyBtn = document.getElementById('certify-docket-btn');
  if (certifyBtn) certifyBtn.disabled = true;
}

function renderDocketView() {
  renderDocketMetrics();
  renderRfeWatchdog();
  renderDocketNotices();
  renderDocketCertification();
}

function renderDocketMetrics() {
  const container = document.getElementById('docket-metrics-container');
  if (!container) return;

  const metrics = calculateDocketMetrics(currentDocketNotices);

  container.innerHTML = `
    <div class="kpi-card">
      <span class="kpi-label">Active Petitions</span>
      <strong class="kpi-value">${metrics.totalNotices}</strong>
      <span class="kpi-sub">${metrics.inProgressCount} in progress &bull; ${metrics.adjudicatedCount} approved</span>
    </div>
    <div class="kpi-card ${metrics.activeRfeCount > 0 ? 'kpi-warn' : ''}">
      <span class="kpi-label">Pending RFEs (8 CFR § 103.2(b)(8))</span>
      <strong class="kpi-value ${metrics.activeRfeCount > 0 ? 'text-danger' : ''}">${metrics.activeRfeCount}</strong>
      <span class="kpi-sub">${metrics.urgentDeadlinesCount} deadline(s) within 30 days</span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Next Statutory Deadline</span>
      <strong class="kpi-value text-gold" style="font-size: 1.25rem;">
        ${metrics.nextDeadline ? `${metrics.nextDeadline.dueDate}` : 'None Pending'}
      </strong>
      <span class="kpi-sub">
        ${metrics.nextDeadline ? `${metrics.nextDeadline.daysRemaining} days remaining (${metrics.nextDeadline.formNumber})` : 'All petitions on schedule'}
      </span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Docket Compliance Gate</span>
      <strong class="kpi-value" style="font-size: 1.1rem; color: ${currentDocketCertification ? '#10B981' : '#F59E0B'};">
        ${currentDocketCertification ? '⚖️ Attorney Certified' : '⚠️ Verification Required'}
      </strong>
      <span class="kpi-sub">Supervising Attorney calendar review</span>
    </div>
  `;
}

function renderRfeWatchdog() {
  const container = document.getElementById('rfe-watchdog-container');
  if (!container) return;

  const rfeNotice = currentDocketNotices.find(n => n.rfe && n.rfe.noticeDate);

  if (!rfeNotice || !rfeNotice.rfe) {
    container.innerHTML = `
      <div class="rfe-watchdog-banner banner-clear">
        <div class="rfe-watchdog-icon">✅</div>
        <div class="rfe-watchdog-info">
          <h3>No Active Requests for Evidence (RFEs)</h3>
          <p>All filings under case <strong>${escapeHtml(currentIntake ? currentIntake.caseId : 'SYN-2026-0842')}</strong> are proceeding through standard USCIS adjudication stages.</p>
        </div>
      </div>
    `;
    return;
  }

  const rfe = rfeNotice.rfe;
  const deadline = calculateRfeDeadline(rfe.noticeDate, rfe.statutoryDays || 87);

  container.innerHTML = `
    <div class="rfe-watchdog-banner ${deadline.urgencyClass}">
      <div class="rfe-watchdog-header">
        <div class="rfe-alert-title-row">
          <span class="rfe-watchdog-icon">🚨</span>
          <div>
            <span class="badge badge-danger">STATUTORY DEADLINE WATCHDOG</span>
            <h3>FORM I-797E REQUEST FOR EVIDENCE (RFE) &bull; ${escapeHtml(rfeNotice.formNumber)}</h3>
            <p class="rfe-citation">Governed by <strong>8 CFR § 103.2(b)(8)</strong> &bull; Non-extendable statutory window</p>
          </div>
        </div>
        <div class="rfe-countdown-box">
          <strong class="rfe-countdown-days">${deadline.daysRemaining}</strong>
          <span class="rfe-countdown-label">DAYS REMAINING</span>
          <span class="rfe-urgency-tag ${deadline.urgencyClass}">${escapeHtml(deadline.urgencyLabel)}</span>
        </div>
      </div>

      <div class="rfe-watchdog-body">
        <div class="rfe-spec-grid">
          <div class="rfe-spec-item">
            <span>USCIS Notice Date:</span>
            <strong>${escapeHtml(rfe.noticeDate)}</strong>
          </div>
          <div class="rfe-spec-item">
            <span>Statutory Window:</span>
            <strong>${escapeHtml(rfe.statutoryDays)} Calendar Days</strong>
          </div>
          <div class="rfe-spec-item">
            <span>Hard Statutory Due Date:</span>
            <strong class="text-danger">${escapeHtml(deadline.dueDate)} ${deadline.isWeekendAdjusted ? '(Adjusted to Mon)' : ''}</strong>
          </div>
          <div class="rfe-spec-item">
            <span>Current Response Status:</span>
            <strong>${escapeHtml(rfe.responseStatus || 'Drafting Response')}</strong>
          </div>
        </div>

        <div class="rfe-subject-box">
          <strong>RFE Subject Matter:</strong>
          <p>${escapeHtml(rfe.rfeTitle)}</p>
        </div>

        <div class="rfe-checklist-box">
          <strong>Mandatory Responsive Documents Checklist:</strong>
          <ul>
            ${(rfe.requiredItems || []).map(item => `<li>✅ ${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>

        <div class="rfe-actions-bar">
          <label for="rfe-status-select"><strong>Update Response Progress:</strong></label>
          <select id="rfe-status-select" class="form-select-sm" onchange="handleUpdateRfeStatus('${escapeHtml(rfeNotice.id)}', this.value)">
            <option value="Pending Evidence" ${rfe.responseStatus === 'Pending Evidence' ? 'selected' : ''}>Pending Client Evidence</option>
            <option value="Drafting Response" ${rfe.responseStatus === 'Drafting Response' ? 'selected' : ''}>Drafting Attorney Response Letter</option>
            <option value="Attorney Approved" ${rfe.responseStatus === 'Attorney Approved' ? 'selected' : ''}>Attorney Approved for Packet Assembly</option>
            <option value="Submitted" ${rfe.responseStatus === 'Submitted' ? 'selected' : ''}>Submitted to USCIS Lockbox</option>
          </select>
          <button type="button" class="btn btn-sm btn-outline" onclick="showToast('RFE calendar entry verified on master firm calendar.')">📅 Verify Calendar Entry</button>
        </div>
      </div>
    </div>
  `;
}

function renderDocketNotices() {
  const container = document.getElementById('docket-notices-container');
  if (!container) return;

  if (currentDocketNotices.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No Form I-797C receipt notices docketed for this case.</p>
        <button type="button" class="btn btn-sm btn-gold" id="btn-empty-add-notice" onclick="document.getElementById('add-notice-modal').classList.remove('hidden')">Log First Receipt Notice</button>
      </div>
    `;
    return;
  }

  const stages = [
    { index: 1, name: 'Notice Received' },
    { index: 2, name: 'Biometrics' },
    { index: 3, name: 'RFE / Evidence' },
    { index: 4, name: 'Interview' },
    { index: 5, name: 'Approved' }
  ];

  container.innerHTML = currentDocketNotices.map(notice => {
    const val = validateReceiptNumber(notice.receiptNumber);
    const formattedRcpt = val.formatted || notice.receiptNumber;

    return `
      <div class="docket-card" data-notice-id="${escapeHtml(notice.id)}">
        <div class="docket-card-header">
          <div>
            <div class="docket-badge-row">
              <span class="badge badge-gold">${escapeHtml(notice.formNumber)}</span>
              <span class="badge badge-dark">${escapeHtml(notice.serviceCenter || 'USCIS Center')}</span>
              ${notice.rfe ? `<span class="badge badge-danger">Active RFE</span>` : ''}
            </div>
            <h3 class="docket-card-title">${escapeHtml(notice.formTitle)}</h3>
            <p class="docket-beneficiary">Beneficiary: <strong>${escapeHtml(notice.beneficiary)}</strong> &bull; Sponsor: ${escapeHtml(notice.petitioner)}</p>
          </div>
          <div class="docket-receipt-pill">
            <span class="docket-pill-label">USCIS RECEIPT NUMBER</span>
            <code class="docket-receipt-num">${escapeHtml(formattedRcpt)}</code>
            <button type="button" class="btn-copy-rcpt" onclick="navigator.clipboard.writeText('${escapeHtml(notice.receiptNumber)}'); showToast('Receipt number copied: ${escapeHtml(notice.receiptNumber)}')">📋 Copy</button>
          </div>
        </div>

        <div class="docket-dates-grid">
          <div class="date-cell">
            <span>Notice Date:</span>
            <strong>${escapeHtml(notice.noticeDate)}</strong>
          </div>
          <div class="date-cell">
            <span>Priority Date:</span>
            <strong>${escapeHtml(notice.priorityDate || notice.noticeDate)}</strong>
          </div>
          <div class="date-cell">
            <span>Preference Class:</span>
            <strong>${escapeHtml(notice.classPreference || 'Immediate Relative')}</strong>
          </div>
          <div class="date-cell">
            <span>Current Stage:</span>
            <strong class="text-gold">${escapeHtml(notice.currentStage)}</strong>
          </div>
        </div>

        <!-- 5-Stage Milestone Stepper -->
        <div class="milestone-stepper">
          <span class="stepper-title">Adjudication Milestone Progression (Click to Update):</span>
          <div class="stepper-track">
            ${stages.map(st => {
              const isCompleted = notice.stageIndex >= st.index;
              const isCurrent = notice.stageIndex === st.index;
              return `
                <button type="button" 
                  class="step-node ${isCompleted ? 'step-completed' : ''} ${isCurrent ? 'step-current' : ''}" 
                  onclick="handleAdvanceStage('${escapeHtml(notice.id)}', ${st.index}, '${escapeHtml(st.name)}')">
                  <span class="step-circle">${isCompleted ? '✓' : st.index}</span>
                  <span class="step-name">${escapeHtml(st.name)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${notice.notes ? `
          <div class="docket-notes-box">
            <span>📝 Docket Notes:</span>
            <p>${escapeHtml(notice.notes)}</p>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

function renderDocketCertification() {
  const container = document.getElementById('docket-cert-status-container');
  if (!container) return;

  if (currentDocketCertification) {
    container.innerHTML = `
      <div class="cert-approved-badge">
        <span>⚖️ <strong>DOCKET CERTIFIED BY SUPERVISING ATTORNEY:</strong> ${escapeHtml(currentDocketCertification.reviewerName)} on ${new Date(currentDocketCertification.certifiedAt).toLocaleString()}</span>
      </div>
    `;
  } else {
    container.innerHTML = ``;
  }
}

// ============================================================================
// 5. MODULE 5: CLIENT-FACING SELF-SERVICE PORTAL & PDF EXPORT
// ============================================================================

function bindPdfExportEvents() {
  const downloadPdfBtn = document.getElementById('download-official-pdf-btn');
  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener('click', handleDownloadOfficialPdf);
  }
}

async function handleDownloadOfficialPdf() {
  showToast('📄 Generating official USCIS PDF filing packet...');

  if (isBackendConnected) {
    try {
      const res = await fetch(`${API_BASE}/api/forms/pdf`);
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `USCIS_Filing_Packet_${currentIntake ? currentIntake.caseId : 'SYN-2026-0842'}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Official USCIS PDF Packet downloaded successfully.');
        return;
      }
    } catch (err) {
      console.warn('Backend PDF download error:', err);
    }
  }

  alert('Backend API connection required to generate official PDF packet. Please ensure server is running.');
}

function bindPortalEvents() {
  const uploadForm = document.getElementById('portal-upload-form');
  const copyTemplateBtn = document.getElementById('copy-translation-template-btn');

  if (uploadForm) uploadForm.addEventListener('submit', handleClientPortalUpload);
  if (copyTemplateBtn) copyTemplateBtn.addEventListener('click', handleCopyTranslationTemplate);
}

function handleCopyTranslationTemplate() {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(TRANSLATOR_CERTIFICATE_TEMPLATE);
    showToast('📋 Translator Certificate template copied to clipboard.');
  }
}

async function handleClientPortalUpload(e) {
  e.preventDefault();
  const docSelect = document.getElementById('portal-doc-select');
  const fileInput = document.getElementById('portal-file-name');
  const translationCheck = document.getElementById('portal-translation-check');
  const notesInput = document.getElementById('portal-upload-notes');

  const docId = docSelect?.value;
  const fileName = fileInput?.value.trim() || 'civil_record_scan.pdf';
  const hasCertifiedTranslation = Boolean(translationCheck?.checked);
  const notes = notesInput?.value.trim() || '';

  const uploadPayload = {
    docId,
    fileName,
    hasCertifiedTranslation,
    notes,
    clientAttestation: true
  };

  if (isBackendConnected) {
    try {
      const res = await fetch(`${API_BASE}/api/portal/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(uploadPayload)
      }).then(r => r.json());

      if (res.success) {
        currentDocuments = res.documents;
        showToast(`☁️ ${res.message}`);
      }
    } catch (err) {
      const result = simulateClientDocumentUpload(currentDocuments, uploadPayload);
      if (result.success) {
        currentDocuments = result.documents;
        showToast(result.message);
      }
    }
  } else {
    const result = simulateClientDocumentUpload(currentDocuments, uploadPayload);
    if (result.success) {
      currentDocuments = result.documents;
      showToast(result.message);
    }
  }

  persistData(STORAGE_KEY_DOCS, currentDocuments);
  renderDocumentChecklist();
  renderPortalView();

  if (translationCheck) translationCheck.checked = false;
  if (fileInput) fileInput.value = '';
  if (notesInput) notesInput.value = '';
}

function renderPortalView() {
  const status = calculateClientPortalStatus(currentIntake, currentDocuments);

  const bannerEl = document.getElementById('portal-progress-banner');
  if (bannerEl) {
    bannerEl.innerHTML = `
      <div class="portal-stat-badge">
        <span class="portal-badge-label">CASE DOSSIER</span>
        <strong>${escapeHtml(status.caseId)}</strong>
      </div>
      <div class="portal-progress-details">
        <div class="portal-progress-text">
          <span>Overall Filing Readiness: <strong>${status.percentComplete}%</strong></span>
          <span><strong>${status.verifiedCount}</strong> of <strong>${status.totalDocuments}</strong> documents verified</span>
        </div>
        <div class="portal-bar-bg">
          <div class="portal-bar-fill" style="width: ${status.percentComplete}%;"></div>
        </div>
      </div>
    `;
  }

  // Populate Document Select Dropdown
  const selectEl = document.getElementById('portal-doc-select');
  if (selectEl) {
    const unverifiedDocs = currentDocuments.filter(d => d.status !== 'verified');
    const docsToShow = unverifiedDocs.length > 0 ? unverifiedDocs : currentDocuments;
    selectEl.innerHTML = docsToShow.map(d => `
      <option value="${escapeHtml(d.id)}">${escapeHtml(d.title)} (${d.status === 'needs_translation' ? 'Needs Translation' : d.status})</option>
    `).join('');
  }

  // Render Action Items List
  const actionContainer = document.getElementById('portal-action-items-container');
  if (actionContainer) {
    if (status.actionItems.length === 0) {
      actionContainer.innerHTML = `
        <div class="portal-action-card card-complete">
          <div class="action-icon">🎉</div>
          <div>
            <h4>All Required Documents Received &amp; Verified!</h4>
            <p>Your legal team at Lexis &amp; Mendoza has confirmed all essential civil evidence for filing.</p>
          </div>
        </div>
      `;
    } else {
      actionContainer.innerHTML = status.actionItems.map(item => `
        <div class="portal-action-card ${item.status === 'needs_translation' ? 'card-translation' : ''}">
          <div class="action-header">
            <div>
              <span class="badge ${item.status === 'needs_translation' ? 'badge-warning' : 'badge-danger'}">
                ${item.status === 'needs_translation' ? 'Certified Translation Required' : 'Action Required'}
              </span>
              <h4 class="action-title">${escapeHtml(item.title)}</h4>
              <p class="action-category">Category: ${escapeHtml(item.category)}</p>
            </div>
            <button type="button" class="btn btn-xs btn-gold" onclick="selectPortalDocument('${escapeHtml(item.id)}')">Upload Scan &rarr;</button>
          </div>
          <div class="action-notes">
            <span>Instructions:</span>
            <p>${escapeHtml(item.notes || 'Please provide clear, legible copy.')}</p>
          </div>
        </div>
      `).join('');
    }
  }

  // Translation Certificate Preview
  const certPreview = document.getElementById('translation-template-preview');
  if (certPreview) {
    certPreview.textContent = TRANSLATOR_CERTIFICATE_TEMPLATE;
  }
}

function selectPortalDocument(docId) {
  const selectEl = document.getElementById('portal-doc-select');
  if (selectEl) {
    selectEl.value = docId;
    document.getElementById('portal-upload-card')?.scrollIntoView({ behavior: 'smooth' });
  }
}

// ============================================================================
// 6. STORAGE & UTILITIES
// ============================================================================

function persistData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {}
}

function loadStoredData(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  if (typeof document === 'undefined') return;

  const existing = document.querySelector('.toast-notice');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast-notice';
  toast.innerHTML = `<span>📋</span><span>${escapeHtml(message)}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

// Auto-init in browser
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('DOMContentLoaded', initApp);
}

// ============================================================================
// 7. COMMONJS EXPORT (For Headless Node.js Unit Testing)
// ============================================================================
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateMonthlyHours,
    validateTask,
    calculateAggregateMetrics,
    filterTasks,
    DEMO_DISCOVERY_TASKS,
    generateExecutiveAuditMetrics,
    validateIntakeRecord,
    calculateDocumentChecklistProgress,
    generateFollowUpDraft,
    mapIntakeToUSCISForms,
    auditPacketConsistency,
    DEFAULT_INTAKE_RECORD,
    DEFAULT_DOCUMENT_CHECKLIST,
    DEFAULT_DOCKET_NOTICES,
    validateReceiptNumber,
    calculateRfeDeadline,
    validateDocketNotice,
    calculateDocketMetrics,
    TRANSLATOR_CERTIFICATE_TEMPLATE,
    calculateClientPortalStatus,
    simulateClientDocumentUpload
  };
}
