/**
 * IMMIGRATION LAW FIRM OPERATING SYSTEM — BACKEND API SERVER
 * Express REST API Server with Persistent File Database
 */

const express = require('express');
const fs = require('fs');
const path = require('path');
const {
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
} = require('./app.js');
const { generatePacketPdf } = require('./pdf_generator.js');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'database.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory state synced to database.json
let db = {
  tasks: [],
  intake: null,
  documents: [],
  certification: null,
  docket: {
    notices: [],
    certification: null
  }
};

/**
 * Initialize or load database from disk
 */
function initDatabase() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      db.tasks = Array.isArray(parsed.tasks) ? parsed.tasks : JSON.parse(JSON.stringify(DEMO_DISCOVERY_TASKS));
      db.intake = parsed.intake || JSON.parse(JSON.stringify(DEFAULT_INTAKE_RECORD));
      db.documents = Array.isArray(parsed.documents) ? parsed.documents : JSON.parse(JSON.stringify(DEFAULT_DOCUMENT_CHECKLIST));
      db.certification = parsed.certification || null;
      db.docket = (parsed.docket && Array.isArray(parsed.docket.notices))
        ? parsed.docket
        : { notices: JSON.parse(JSON.stringify(DEFAULT_DOCKET_NOTICES)), certification: null };
    } else {
      db.tasks = JSON.parse(JSON.stringify(DEMO_DISCOVERY_TASKS));
      db.intake = JSON.parse(JSON.stringify(DEFAULT_INTAKE_RECORD));
      db.documents = JSON.parse(JSON.stringify(DEFAULT_DOCUMENT_CHECKLIST));
      db.certification = null;
      db.docket = { notices: JSON.parse(JSON.stringify(DEFAULT_DOCKET_NOTICES)), certification: null };
      persistDatabase();
    }
  } catch (err) {
    console.error('Error loading database, resetting to defaults:', err.message);
    db.tasks = JSON.parse(JSON.stringify(DEMO_DISCOVERY_TASKS));
    db.intake = JSON.parse(JSON.stringify(DEFAULT_INTAKE_RECORD));
    db.documents = JSON.parse(JSON.stringify(DEFAULT_DOCUMENT_CHECKLIST));
    db.certification = null;
    db.docket = { notices: JSON.parse(JSON.stringify(DEFAULT_DOCKET_NOTICES)), certification: null };
    persistDatabase();
  }
}

// Note on Persistence: fs.writeFileSync overwrites and truncates the file in-place and is NOT an atomic replacement.
// A process crash or sudden interruption mid-write can corrupt or truncate database.json.
// The in-memory rollback mechanisms in route handlers ensure that if an I/O error is thrown,
// the in-memory state is restored and an HTTP 500 error is returned rather than claiming false success.
function persistDatabase() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Failed to write database file:', err.message);
    return false;
  }
}

// Initialize database immediately
initDatabase();

// ============================================================================
// MIDDLEWARE & SECURITY GUARDS (Local Development Scoped)
// ============================================================================

app.use(express.json());

// Allowed local origins and host regexes
const ALLOWED_ORIGIN_REGEX = /^http:\/\/(localhost|127\.0\.0\.1)(:[0-9]+)?$/i;
const ALLOWED_HOST_REGEX = /^(localhost|127\.0\.0\.1)(:[0-9]+)?$/i;
const ALLOWED_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD'];

// 1. Host header validation to prevent DNS rebinding attacks on local development server
app.use((req, res, next) => {
  const host = req.headers.host;
  if (host && !ALLOWED_HOST_REGEX.test(host)) {
    return res.status(403).json({
      success: false,
      error: 'Access denied: invalid or untrusted Host header. Development server restricted to local hostnames.'
    });
  }
  next();
});

// 2. HTTP method restrictions on API routes
app.use('/api', (req, res, next) => {
  if (!ALLOWED_METHODS.includes(req.method)) {
    return res.status(405).json({
      success: false,
      error: `Method ${req.method} not allowed on API endpoints.`
    });
  }
  next();
});

// 3. Scoped CORS & Referer Validation: restrict cross-origin requests strictly to approved local origins
// Note: 'null' origin is explicitly rejected to prevent attacks from sandboxed iframes or untrusted contexts.
app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin) {
    const isAllowed = ALLOWED_ORIGIN_REGEX.test(origin);
    if (!isAllowed) {
      if (req.method === 'OPTIONS') {
        return res.status(403).end();
      }
      return res.status(403).json({
        success: false,
        error: 'Cross-origin request blocked: unauthorized origin.'
      });
    }

    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    res.header('Vary', 'Origin');

    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
  }

  // Defense-in-depth: If Referer header is present, ensure it comes from a local host
  const referer = req.headers.referer;
  if (referer) {
    try {
      const parsedReferer = new URL(referer);
      if (!ALLOWED_HOST_REGEX.test(parsedReferer.host)) {
        return res.status(403).json({
          success: false,
          error: 'Cross-origin request blocked: unauthorized referer.'
        });
      }
    } catch (e) {
      return res.status(403).json({
        success: false,
        error: 'Cross-origin request blocked: malformed referer.'
      });
    }
  }

  next();
});

// Serve frontend static assets from project root
app.use(express.static(__dirname));

// Favicon fallback handler
app.get('/favicon.ico', (req, res) => {
  res.sendFile(path.join(__dirname, 'favicon.svg'));
});

// ============================================================================
// API ROUTES
// ============================================================================

// 1. Health & Server Status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    system: 'Lexis & Mendoza Immigration Law Group Operating System',
    version: '1.0.0',
    serverTime: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      tasksCount: db.tasks.length,
      documentsCount: db.documents.length,
      hasActiveIntake: Boolean(db.intake),
      isPacketCertified: Boolean(db.certification),
      docketNoticesCount: db.docket ? db.docket.notices.length : 0,
      isDocketCertified: Boolean(db.docket && db.docket.certification)
    }
  });
});

// 2. Operational Discovery Tasks
app.get('/api/tasks', (req, res) => {
  const { q, role, category } = req.query;
  const filtered = filterTasks(db.tasks, q, role, category);
  const metrics = calculateAggregateMetrics(db.tasks);

  res.json({
    success: true,
    totalCount: db.tasks.length,
    matchedCount: filtered.length,
    tasks: filtered,
    metrics
  });
});

app.post('/api/tasks', (req, res) => {
  const taskData = req.body;
  const validation = validateTask(taskData);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      errors: validation.errors
    });
  }

  const newTask = {
    id: 'task-' + Date.now(),
    title: taskData.title.trim(),
    role: taskData.role,
    category: taskData.category,
    frequency: taskData.frequency,
    minutes: Number(taskData.minutes),
    bottleneck: taskData.bottleneck.trim(),
    requirement: (taskData.requirement || '').trim(),
    handoff: taskData.handoff.trim(),
    createdAt: new Date().toISOString().split('T')[0]
  };

  db.tasks.unshift(newTask);
  if (!persistDatabase()) {
    db.tasks.shift();
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to write task to disk.'
    });
  }

  res.status(201).json({
    success: true,
    message: 'Task logged successfully',
    task: newTask,
    metrics: calculateAggregateMetrics(db.tasks)
  });
});

app.put('/api/tasks/:id', (req, res) => {
  const taskId = req.params.id;
  const taskData = req.body;
  const validation = validateTask(taskData);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      errors: validation.errors
    });
  }

  const index = db.tasks.findIndex(t => t.id === taskId);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }

  const oldTask = db.tasks[index];
  db.tasks[index] = {
    ...db.tasks[index],
    title: taskData.title.trim(),
    role: taskData.role,
    category: taskData.category,
    frequency: taskData.frequency,
    minutes: Number(taskData.minutes),
    bottleneck: taskData.bottleneck.trim(),
    requirement: (taskData.requirement || '').trim(),
    handoff: taskData.handoff.trim(),
    updatedAt: new Date().toISOString()
  };

  if (!persistDatabase()) {
    db.tasks[index] = oldTask;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to write task update to disk.'
    });
  }

  res.json({
    success: true,
    message: 'Task updated successfully',
    task: db.tasks[index],
    metrics: calculateAggregateMetrics(db.tasks)
  });
});

app.delete('/api/tasks/:id', (req, res) => {
  const taskId = req.params.id;
  const initialCount = db.tasks.length;
  const oldTasks = db.tasks;
  db.tasks = db.tasks.filter(t => t.id !== taskId);

  if (db.tasks.length === initialCount) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }

  if (!persistDatabase()) {
    db.tasks = oldTasks;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to remove task from disk.'
    });
  }

  res.json({
    success: true,
    message: 'Task removed',
    id: taskId,
    metrics: calculateAggregateMetrics(db.tasks)
  });
});

app.post('/api/tasks/reset', (req, res) => {
  const oldTasks = db.tasks;
  db.tasks = JSON.parse(JSON.stringify(DEMO_DISCOVERY_TASKS));
  if (!persistDatabase()) {
    db.tasks = oldTasks;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to reset tasks on disk.'
    });
  }

  res.json({
    success: true,
    message: 'Reset tasks to default demonstration dataset',
    tasks: db.tasks,
    metrics: calculateAggregateMetrics(db.tasks)
  });
});

// 3. Executive Audit & ROI Analysis
app.get('/api/audit', (req, res) => {
  const hourlyRate = Number(req.query.rate) || 45;
  const audit = generateExecutiveAuditMetrics(db.tasks, hourlyRate);

  res.json({
    success: true,
    audit
  });
});

// 4. Synthetic Client Intake Profile
app.get('/api/intake', (req, res) => {
  const validation = validateIntakeRecord(db.intake);
  res.json({
    success: true,
    intake: db.intake,
    validation
  });
});

app.put('/api/intake', (req, res) => {
  const incoming = req.body;
  const validation = validateIntakeRecord(incoming);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      errors: validation.errors,
      warnings: validation.warnings
    });
  }

  const oldIntake = db.intake;
  db.intake = {
    ...db.intake,
    ...incoming,
    updatedAt: new Date().toISOString()
  };

  if (!persistDatabase()) {
    db.intake = oldIntake;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to write intake update to disk.'
    });
  }

  res.json({
    success: true,
    message: 'Intake profile saved',
    intake: db.intake,
    validation
  });
});

app.post('/api/intake/reset', (req, res) => {
  const oldIntake = db.intake;
  db.intake = JSON.parse(JSON.stringify(DEFAULT_INTAKE_RECORD));
  if (!persistDatabase()) {
    db.intake = oldIntake;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to reset intake data on disk.'
    });
  }

  res.json({
    success: true,
    message: 'Intake profile reset to default synthetic case',
    intake: db.intake,
    validation: validateIntakeRecord(db.intake)
  });
});

// 5. Document Collection & Translation Grid
app.get('/api/documents', (req, res) => {
  const progress = calculateDocumentChecklistProgress(db.documents);
  res.json({
    success: true,
    documents: db.documents,
    progress
  });
});

app.post('/api/documents', (req, res) => {
  const { title, status, notes, category } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length < 2) {
    return res.status(400).json({ success: false, error: 'Document title is required' });
  }

  const validStatuses = ['verified', 'needs_translation', 'missing', 'requested'];
  const docStatus = validStatuses.includes(status) ? status : 'missing';

  const newDoc = {
    id: 'doc-' + Date.now(),
    title: title.trim(),
    category: category || 'Additional Case Evidence',
    status: docStatus,
    notes: (notes || '').trim(),
    createdAt: new Date().toISOString()
  };

  db.documents.push(newDoc);
  if (!persistDatabase()) {
    db.documents.pop();
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to write new document to disk.'
    });
  }

  res.status(201).json({
    success: true,
    message: 'Document requirement added',
    document: newDoc,
    progress: calculateDocumentChecklistProgress(db.documents)
  });
});

app.put('/api/documents/:id', (req, res) => {
  const docId = req.params.id;
  const { status, notes, title } = req.body;

  const doc = db.documents.find(d => d.id === docId);
  if (!doc) {
    return res.status(404).json({ success: false, error: 'Document not found' });
  }

  const oldDoc = { ...doc };
  if (status) {
    const validStatuses = ['verified', 'needs_translation', 'missing', 'requested'];
    if (validStatuses.includes(status)) doc.status = status;
  }
  if (notes !== undefined) doc.notes = String(notes).trim();
  if (title) doc.title = String(title).trim();

  doc.updatedAt = new Date().toISOString();
  if (!persistDatabase()) {
    Object.assign(doc, oldDoc);
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to update document on disk.'
    });
  }

  res.json({
    success: true,
    message: 'Document updated',
    document: doc,
    progress: calculateDocumentChecklistProgress(db.documents)
  });
});

app.delete('/api/documents/:id', (req, res) => {
  const docId = req.params.id;
  const targetIndex = db.documents.findIndex(d => d.id === docId);

  if (targetIndex === -1) {
    return res.status(404).json({ success: false, error: 'Document not found' });
  }

  const removedDoc = db.documents[targetIndex];
  db.documents.splice(targetIndex, 1);

  if (!persistDatabase()) {
    db.documents.splice(targetIndex, 0, removedDoc);
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to remove document from disk.'
    });
  }

  res.json({
    success: true,
    message: 'Document removed from checklist',
    id: docId,
    progress: calculateDocumentChecklistProgress(db.documents)
  });
});

app.post('/api/documents/reset', (req, res) => {
  const oldDocs = db.documents;
  db.documents = JSON.parse(JSON.stringify(DEFAULT_DOCUMENT_CHECKLIST));
  if (!persistDatabase()) {
    db.documents = oldDocs;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to reset documents on disk.'
    });
  }

  res.json({
    success: true,
    message: 'Documents reset to default checklist',
    documents: db.documents,
    progress: calculateDocumentChecklistProgress(db.documents)
  });
});

// 6. Deterministic Staff Follow-up Draft
app.get('/api/draft', (req, res) => {
  const clientName = db.intake ? `${db.intake.petitionerName} & ${db.intake.beneficiaryName}` : 'Client';
  const caseId = db.intake ? db.intake.caseId : 'SYN-2026-0842';
  const staffName = req.query.staffName || 'Staff Legal Assistant (Synthetic)';

  const draft = generateFollowUpDraft(clientName, caseId, db.documents, staffName);

  res.json({
    success: true,
    draft
  });
});

// 7. Form Field Mapping & Packet Assembly Engine
app.get('/api/forms/mapping', (req, res) => {
  const mapping = mapIntakeToUSCISForms(db.intake);
  res.json({
    success: true,
    mapping
  });
});

app.get('/api/forms/audit', (req, res) => {
  const mapping = mapIntakeToUSCISForms(db.intake);
  const audit = auditPacketConsistency(mapping, db.intake);
  res.json({
    success: true,
    audit
  });
});

app.post('/api/forms/certify', (req, res) => {
  const { reviewerName, notes } = req.body;
  const certification = {
    reviewerName: reviewerName || 'Supervising Attorney',
    notes: notes || '',
    caseId: db.intake ? db.intake.caseId : 'SYN-2026-0842',
    certifiedAt: new Date().toISOString()
  };
  const oldCert = db.certification;
  db.certification = certification;
  if (!persistDatabase()) {
    db.certification = oldCert;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to write form certification to disk.'
    });
  }

  res.json({
    success: true,
    message: 'Packet certified by supervising attorney',
    certification
  });
});

// 8. USCIS Form I-797C Docketing & Statutory RFE Deadline Engine
app.get('/api/docket', (req, res) => {
  const metrics = calculateDocketMetrics(db.docket.notices);
  res.json({
    success: true,
    docket: {
      notices: db.docket.notices,
      certification: db.docket.certification,
      metrics
    }
  });
});

app.post('/api/docket/notice', (req, res) => {
  const data = req.body;
  const validation = validateDocketNotice(data);
  if (!validation.valid) {
    return res.status(400).json({ success: false, errors: validation.errors });
  }

  const existingIdx = db.docket.notices.findIndex(n => n.id === data.id || n.receiptNumber === data.receiptNumber);
  const rcptCheck = validateReceiptNumber(data.receiptNumber);

  const noticeRecord = {
    id: data.id || ('docket-' + Date.now()),
    caseId: data.caseId || (db.intake ? db.intake.caseId : 'SYN-2026-0842'),
    receiptNumber: rcptCheck.cleanNumber,
    formNumber: String(data.formNumber).trim(),
    formTitle: data.formTitle || String(data.formNumber).trim(),
    petitioner: String(data.petitioner || (db.intake ? db.intake.petitionerName : 'Carlos Mendoza')).trim(),
    beneficiary: String(data.beneficiary || (db.intake ? db.intake.beneficiaryName : 'Sofia Morales')).trim(),
    noticeDate: String(data.noticeDate).trim(),
    priorityDate: String(data.priorityDate || data.noticeDate).trim(),
    serviceCenter: rcptCheck.serviceCenter || String(data.serviceCenter || 'National Benefits Center').trim(),
    classPreference: String(data.classPreference || 'Immediate Relative Petition').trim(),
    currentStage: String(data.currentStage || 'Notice Received').trim(),
    stageIndex: Number(data.stageIndex) || 1,
    rfe: data.rfe || null,
    notes: String(data.notes || '').trim(),
    updatedAt: new Date().toISOString()
  };

  const oldNotices = [...db.docket.notices];
  if (existingIdx !== -1) {
    db.docket.notices[existingIdx] = noticeRecord;
  } else {
    db.docket.notices.unshift(noticeRecord);
  }

  if (!persistDatabase()) {
    db.docket.notices = oldNotices;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to write docket notice to disk.'
    });
  }

  res.status(201).json({
    success: true,
    message: 'Form I-797C notice docketed successfully',
    notice: noticeRecord,
    docket: {
      notices: db.docket.notices,
      certification: db.docket.certification,
      metrics: calculateDocketMetrics(db.docket.notices)
    }
  });
});

app.put('/api/docket/notice/:id/stage', (req, res) => {
  const noticeId = req.params.id;
  const { stageIndex, stageName, notes } = req.body;
  const noticeIndex = db.docket.notices.findIndex(n => n.id === noticeId);

  if (noticeIndex === -1) {
    return res.status(404).json({ success: false, error: 'Notice not found' });
  }

  const oldNotice = { ...db.docket.notices[noticeIndex] };
  const notice = db.docket.notices[noticeIndex];

  if (stageIndex !== undefined) notice.stageIndex = Number(stageIndex);
  if (stageName) notice.currentStage = String(stageName).trim();
  if (notes) notice.notes = String(notes).trim();
  notice.updatedAt = new Date().toISOString();

  if (!persistDatabase()) {
    db.docket.notices[noticeIndex] = oldNotice;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to update adjudication milestone on disk.'
    });
  }

  res.json({
    success: true,
    message: 'Adjudication milestone updated',
    notice,
    metrics: calculateDocketMetrics(db.docket.notices)
  });
});

app.post('/api/docket/rfe', (req, res) => {
  const { noticeId, rfeTitle, noticeDate, statutoryDays, requiredItems, responseStatus } = req.body;
  const noticeIndex = db.docket.notices.findIndex(n => n.id === noticeId);

  if (noticeIndex === -1) {
    return res.status(404).json({ success: false, error: 'Notice not found' });
  }

  const oldNotice = JSON.parse(JSON.stringify(db.docket.notices[noticeIndex]));
  const notice = db.docket.notices[noticeIndex];

  if (responseStatus && !noticeDate && !rfeTitle) {
    if (notice.rfe) {
      notice.rfe.responseStatus = responseStatus;
      notice.updatedAt = new Date().toISOString();
      if (!persistDatabase()) {
        db.docket.notices[noticeIndex] = oldNotice;
        return res.status(500).json({
          success: false,
          error: 'Database persistence error: failed to update RFE status on disk.'
        });
      }
      return res.json({ success: true, message: 'RFE response status updated', notice });
    }
  }

  const days = Number(statutoryDays) || 87;
  const deadlineCalc = calculateRfeDeadline(noticeDate || new Date().toISOString().split('T')[0], days);

  notice.rfe = {
    rfeTitle: rfeTitle || 'Form I-797E Request for Evidence',
    noticeDate: deadlineCalc.noticeDate,
    statutoryDays: days,
    dueDate: deadlineCalc.dueDate,
    citation: '8 CFR § 103.2(b)(8) & 8 CFR § 103.2(b)(13)',
    requiredItems: Array.isArray(requiredItems) ? requiredItems : ['Responsive civil records and evidence'],
    responseStatus: responseStatus || 'Drafting Response'
  };
  notice.stageIndex = 3;
  notice.currentStage = 'RFE Issued';
  notice.updatedAt = new Date().toISOString();

  if (!persistDatabase()) {
    db.docket.notices[noticeIndex] = oldNotice;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to docket RFE deadline on disk.'
    });
  }

  res.json({
    success: true,
    message: 'RFE statutory deadline docketed',
    notice,
    deadline: deadlineCalc
  });
});

app.post('/api/docket/certify', (req, res) => {
  const { reviewerName, notes } = req.body;
  const cert = {
    reviewerName: reviewerName || 'Supervising Attorney',
    notes: notes || '',
    caseId: db.intake ? db.intake.caseId : 'SYN-2026-0842',
    certifiedAt: new Date().toISOString()
  };
  const oldCert = db.docket.certification;
  db.docket.certification = cert;
  if (!persistDatabase()) {
    db.docket.certification = oldCert;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to write docket certification to disk.'
    });
  }

  res.json({
    success: true,
    message: 'Docket certified by supervising attorney',
    certification: cert
  });
});

app.post('/api/docket/reset', (req, res) => {
  const oldDocket = db.docket;
  db.docket = {
    notices: JSON.parse(JSON.stringify(DEFAULT_DOCKET_NOTICES)),
    certification: null
  };
  if (!persistDatabase()) {
    db.docket = oldDocket;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to reset docket on disk.'
    });
  }

  res.json({
    success: true,
    message: 'Docket reset to default synthetic notices',
    docket: {
      notices: db.docket.notices,
      certification: null,
      metrics: calculateDocketMetrics(db.docket.notices)
    }
  });
});

// 9. Official USCIS PDF Packet Generation (pdf-lib)
app.get('/api/forms/pdf', async (req, res) => {
  try {
    const mapping = mapIntakeToUSCISForms(db.intake);
    const audit = auditPacketConsistency(mapping, db.intake);
    const pdfBytes = await generatePacketPdf(db.intake, db.certification, audit);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="USCIS_Filing_Packet_${db.intake ? db.intake.caseId : 'SYN-2026-0842'}.pdf"`);
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    console.error('PDF generation error:', err);
    res.status(500).json({ success: false, error: 'Failed to generate PDF packet: ' + err.message });
  }
});

// 10. Client Self-Service Onboarding & Document Portal
app.get('/api/portal/status', (req, res) => {
  const portalStatus = calculateClientPortalStatus(db.intake, db.documents);
  res.json({
    success: true,
    portal: {
      ...portalStatus,
      documents: db.documents,
      translationTemplate: TRANSLATOR_CERTIFICATE_TEMPLATE,
      translatorTemplate: TRANSLATOR_CERTIFICATE_TEMPLATE
    }
  });
});

app.post('/api/portal/upload', (req, res) => {
  const { docId, fileName, hasCertifiedTranslation, notes } = req.body;
  if (!docId) {
    return res.status(400).json({ success: false, error: 'Document ID is required' });
  }

  const result = simulateClientDocumentUpload(db.documents, {
    docId,
    fileName,
    hasCertifiedTranslation,
    notes
  });

  if (!result.success) {
    return res.status(400).json({ success: false, error: result.error });
  }

  const oldDocs = db.documents;
  db.documents = result.documents;
  if (!persistDatabase()) {
    db.documents = oldDocs;
    return res.status(500).json({
      success: false,
      error: 'Database persistence error: failed to save document upload to disk.'
    });
  }

  res.json({
    success: true,
    message: result.message,
    document: result.document,
    documents: db.documents,
    progress: calculateDocumentChecklistProgress(db.documents),
    portalStatus: calculateClientPortalStatus(db.intake, db.documents)
  });
});

// ============================================================================
// SERVER START & EXPORT
// ============================================================================

let serverInstance = null;

function startServer(port = PORT, host = HOST) {
  return new Promise((resolve, reject) => {
    serverInstance = app.listen(port, host, () => {
      console.log(`\n============================================================`);
      console.log(`🏛️  IMMIGRATION LAW FIRM OPERATING SYSTEM`);
      console.log(`⚡  Backend API Server running at http://${host}:${port}`);
      console.log(`📁  Database Storage: ${DB_PATH}`);
      console.log(`============================================================\n`);
      resolve(serverInstance);
    });
    serverInstance.on('error', reject);
  });
}

function stopServer() {
  return new Promise((resolve) => {
    if (serverInstance) {
      serverInstance.close(() => resolve());
    } else {
      resolve();
    }
  });
}

// Auto-start when executed directly
if (require.main === module) {
  startServer(PORT, HOST);
}

module.exports = {
  app,
  startServer,
  stopServer,
  db,
  initDatabase,
  persistDatabase,
  HOST,
  PORT,
  DB_PATH
};
