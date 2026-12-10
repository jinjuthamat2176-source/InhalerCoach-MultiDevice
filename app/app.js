(function () {
  'use strict';
  const Core = window.InhalerCoachCore;
  if (!Core) throw new Error('InhalerCoachCore was not loaded');

  const $ = (id) => document.getElementById(id);
  const state = {
    deviceType: 'MDI',
    caseId: '', productName: '', manufacturer: '', model: '', subtype: '',
    referenceTitle: '', referenceSource: '', referenceVersion: '',
    pharmacistVerified: false, referenceVerified: false, referenceMismatch: false,
    referenceStatus: Core.REFERENCE_STATUS.MISSING,
    demoLoaded: false, entryMode: 'manual',
    initialSource: 'Manual Demo Entry — User/Assessor Entered',
    initialResults: {}, reassessmentResults: {},
    initialAnalyzed: false, coachingGenerated: false,
    reassessmentLoaded: false, reassessmentAnalyzed: false,
    reassessmentSource: '', reportReady: false, reportText: '',
    activeRound: 'initial'
  };

  function escapeHtml(value) {
    return Core.escapeHtml(value);
  }

  function toast(message) {
    const node = $('toast');
    node.textContent = message;
    node.classList.add('show');
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => node.classList.remove('show'), 2800);
  }

  function config() { return Core.getDeviceConfig(state.deviceType); }

  function readForm(changedId) {
    state.caseId = $('caseId').value.trim();
    state.productName = $('productName').value.trim();
    state.manufacturer = $('manufacturer').value.trim();
    state.model = $('deviceModel').value.trim();
    state.subtype = $('deviceSubtype').value;
    state.referenceTitle = $('referenceTitle').value.trim();
    state.referenceSource = $('referenceSource').value.trim();
    state.referenceVersion = $('referenceVersion').value.trim();
    state.pharmacistVerified = $('pharmacistVerified').checked;

    if (changedId === 'referenceMismatch' && $('referenceMismatch').checked) {
      $('referenceVerified').checked = false;
    } else if (changedId === 'referenceVerified' && $('referenceVerified').checked) {
      $('referenceMismatch').checked = false;
    }

    state.referenceVerified = $('referenceVerified').checked;
    state.referenceMismatch = $('referenceMismatch').checked;
    const refInfo = Core.evaluateReferenceStatus(state);
    state.referenceStatus = refInfo.status;
    return refInfo;
  }

  function writeForm() {
    $('deviceType').value = state.deviceType;
    $('caseId').value = state.caseId;
    $('productName').value = state.productName;
    $('manufacturer').value = state.manufacturer;
    $('deviceModel').value = state.model;
    $('deviceSubtype').value = state.subtype;
    $('referenceTitle').value = state.referenceTitle;
    $('referenceSource').value = state.referenceSource;
    $('referenceVersion').value = state.referenceVersion;
    $('pharmacistVerified').checked = state.pharmacistVerified;
    $('referenceVerified').checked = state.referenceVerified;
    $('referenceMismatch').checked = state.referenceMismatch;
  }

  function syncDeviceTypeFromDom() {
    const domType = $('deviceType').value;
    if (Core.getDeviceConfig(domType)) {
      if (domType !== state.deviceType) {
        state.deviceType = domType;
        renderSubtypeOptions();
      }
    } else {
      $('deviceType').value = state.deviceType;
    }
  }

  function renderSubtypeOptions() {
    const c = config();
    $('deviceSubtype').innerHTML = c.subtypes.map(item => `<option value="${escapeHtml(item.value)}">${escapeHtml(item.label)}</option>`).join('');
    state.subtype = c.subtypes[0].value;
    $('checklistSubtitle').textContent = `${c.label} · Checklist แบบจำลองแยกตามประเภทอุปกรณ์`;
    $('checklistBanner').textContent = `${c.label} — ${c.description} | ใช้ Device-specific Educational Placeholder เท่านั้น`;
  }

  function resetAssessments() {
    state.initialResults = {};
    state.reassessmentResults = {};
    state.initialAnalyzed = false;
    state.coachingGenerated = false;
    state.reassessmentLoaded = false;
    state.reassessmentAnalyzed = false;
    state.reassessmentSource = '';
    state.reportReady = false;
    state.reportText = '';
    state.activeRound = 'initial';
  }

  function selectDeviceType(type) {
    if (!Core.getDeviceConfig(type)) return;
    state.deviceType = type;
    state.demoLoaded = false;
    state.entryMode = 'manual';
    state.initialSource = 'Manual Demo Entry — User/Assessor Entered';
    state.caseId = '';
    state.productName = '';
    state.manufacturer = '';
    state.model = '';
    state.referenceTitle = '';
    state.referenceSource = '';
    state.referenceVersion = '';
    state.pharmacistVerified = false;
    state.referenceVerified = false;
    state.referenceMismatch = false;
    state.referenceStatus = Core.REFERENCE_STATUS.MISSING;
    resetAssessments();
    renderSubtypeOptions();
    writeForm();
    renderAll();
    toast(`เปลี่ยนเป็น ${config().label} แล้ว — ผลประเมินเดิมถูกล้างเพื่อป้องกันการใช้ Checklist ข้ามประเภท`);
  }

  function loadDemo() {
    syncDeviceTypeFromDom();
    resetAssessments();
    const c = config();
    const demo = Core.createDemoCase(state.deviceType);
    const cleanResults = {};
    c.items.forEach(item => {
      const status = Core.normalizeObservedValue(demo.initialResults[item.id]);
      if (status) cleanResults[item.id] = status;
    });
    Object.assign(state, {
      deviceType: demo.deviceType,
      caseId: demo.caseId,
      productName: demo.productName,
      manufacturer: demo.manufacturer,
      model: demo.model,
      subtype: demo.subtype,
      referenceTitle: '',
      referenceSource: '',
      referenceVersion: '',
      pharmacistVerified: false,
      referenceVerified: false,
      referenceMismatch: false,
      referenceStatus: Core.REFERENCE_STATUS.MISSING,
      demoLoaded: true,
      entryMode: 'demo',
      initialSource: 'Educational Demo Mode — Simulated Preset',
      initialResults: cleanResults,
      reassessmentResults: {},
      initialAnalyzed: false,
      coachingGenerated: false,
      reassessmentLoaded: false,
      reassessmentAnalyzed: false,
      reassessmentSource: '',
      reportReady: false,
      reportText: '',
      activeRound: 'initial'
    });
    writeForm();
    renderAll();
    toast(`โหลด ${demo.caseId} สำเร็จ — Educational Demo Mode`);
  }

  function resetCase() {
    state.demoLoaded = false;
    state.entryMode = 'manual';
    state.initialSource = 'Manual Demo Entry — User/Assessor Entered';
    state.caseId = '';
    state.productName = '';
    state.manufacturer = '';
    state.model = '';
    state.referenceTitle = '';
    state.referenceSource = '';
    state.referenceVersion = '';
    state.pharmacistVerified = false;
    state.referenceVerified = false;
    state.referenceMismatch = false;
    state.referenceStatus = Core.REFERENCE_STATUS.MISSING;
    resetAssessments();
    writeForm();
    renderAll();
    toast('เริ่มกรณีศึกษาใหม่แล้ว (Manual Demo Entry)');
  }

  function renderStatusSummary(changedId) {
    const refInfo = readForm(changedId);
    const c = config();
    const hasAnyDeviceField = Boolean(state.caseId || state.productName || state.manufacturer || state.model);
    $('enteredSummary').textContent = hasAnyDeviceField
      ? `${state.caseId || 'ไม่ระบุ Case ID'} · ${state.productName || 'ไม่ระบุชื่อ'} · ${c.code} · ${state.model || 'ไม่ระบุรุ่น'}`
      : `เลือก ${c.code} แล้ว — กรอกข้อมูลหรือโหลด Demo เพื่อเริ่มประเมิน`;

    let deviceBadgeText = 'ยังไม่ระบุข้อมูลอุปกรณ์';
    let deviceBadgeClass = 'neutral';
    if (state.entryMode === 'demo' || state.demoLoaded) {
      deviceBadgeText = 'Demo Mode — ข้อมูลจำลอง';
      deviceBadgeClass = 'warning';
    } else if (state.productName && state.model && state.pharmacistVerified) {
      deviceBadgeText = 'Manual Demo Entry — ตรวจฉลากแล้ว';
      deviceBadgeClass = 'good';
    } else if (hasAnyDeviceField) {
      deviceBadgeText = 'Manual Demo Entry — ยังไม่ครบ/ยังไม่ยืนยัน';
      deviceBadgeClass = 'warning';
    }
    $('deviceBadge').textContent = deviceBadgeText;
    $('deviceBadge').className = `status-pill ${deviceBadgeClass}`;

    $('referenceStatusBadge').textContent = refInfo.badgeText;
    $('referenceStatusBadge').className = `status-pill ${refInfo.pillClass}`;
    $('referenceBadge').textContent = refInfo.badgeText;
    $('referenceBadge').className = `status-pill ${refInfo.pillClass}`;

    if (state.entryMode === 'demo' || state.demoLoaded) {
      $('deviceMessage').textContent = `โหลดกรณีจำลอง (${state.caseId}) แล้ว — ${refInfo.detail}`;
    } else if (hasAnyDeviceField) {
      $('deviceMessage').textContent = `Manual Demo Entry (${c.code}) — ${refInfo.detail}`;
    } else {
      $('deviceMessage').textContent = `กรอกข้อมูลอุปกรณ์และบันทึกผลประเมินด้วยตนเอง หรือกดโหลด Demo เพื่อทดสอบ (${refInfo.status})`;
    }
  }

  function renderChecklist(containerId, results, items, round) {
    const container = $(containerId);
    const safeResults = results || {};
    container.innerHTML = '';
    container.innerHTML = items.map((item, index) => {
      const selected = Core.normalizeObservedValue(safeResults[item.id]) || '';
      return `<article class="check-item" data-item-id="${escapeHtml(item.id)}">
        <div><h3>${index + 1}. ${escapeHtml(item.title)}</h3><p>${escapeHtml(item.note)}</p><small class="field-help">Item ID: ${escapeHtml(item.id)}</small></div>
        <label class="sr-only" for="${round}-${escapeHtml(item.id)}">ผลการสังเกต ${escapeHtml(item.title)}</label>
        <select id="${round}-${escapeHtml(item.id)}" data-round="${round}" data-item-id="${escapeHtml(item.id)}" autocomplete="off" aria-label="ผลการสังเกต ${escapeHtml(item.title)}">
          <option value="" ${selected === '' ? 'selected' : ''}>-- เลือกผลการสังเกต --</option>
          <option value="correct" ${selected === 'correct' ? 'selected' : ''}>Correct — ถูกต้อง</option>
          <option value="incorrect" ${selected === 'incorrect' ? 'selected' : ''}>Incorrect — ไม่ถูกต้อง</option>
          <option value="not_observed" ${selected === 'not_observed' ? 'selected' : ''}>Not observed — ไม่ได้สังเกต</option>
        </select>
      </article>`;
    }).join('');
    items.forEach(item => {
      const selectEl = $(`${round}-${item.id}`);
      const expected = Core.normalizeObservedValue(safeResults[item.id]) || '';
      if (selectEl) {
        selectEl.value = expected;
        selectEl.dataset.itemId = item.id;
      }
    });
  }

  function getCurrentStatsResults() {
    if (state.activeRound === 'reassessment' && (state.reassessmentLoaded || state.reassessmentAnalyzed)) {
      return state.reassessmentResults;
    }
    return state.initialResults;
  }

  function renderStats() {
    const c = config();
    const results = getCurrentStatsResults();
    const counts = Core.countStatuses(results, c.items);
    $('statTotal').textContent = counts.total;
    $('statCorrect').textContent = counts.correct;
    $('statIncorrect').textContent = counts.incorrect;
    $('statNotObserved').textContent = counts.notObserved;
  }

  function workflowState(id, text, status) {
    const el = $(id);
    if (!el) return;
    el.textContent = text;
    const li = el.closest('li');
    if (li) li.dataset.state = status || 'pending';
  }

  function renderWorkflow() {
    const steps = Core.computeWorkflowStates(state, config());
    steps.forEach(step => workflowState(step.id, step.text, step.state));
  }

  function switchRound(round) {
    if (round === 'reassessment' && !state.initialAnalyzed) {
      toast('ต้องวิเคราะห์ Initial Assessment ก่อนเริ่ม Reassessment');
      return;
    }
    state.activeRound = round;
    const isInitial = round === 'initial';
    $('initialTab').classList.toggle('active', isInitial);
    $('reassessmentTab').classList.toggle('active', !isInitial);
    $('initialTab').setAttribute('aria-selected', String(isInitial));
    $('reassessmentTab').setAttribute('aria-selected', String(!isInitial));
    $('initialChecklist').classList.toggle('hidden', !isInitial);
    $('reassessmentPanel').classList.toggle('hidden', isInitial);
    $('analyzeInitialBtn').classList.toggle('hidden', !isInitial);
    $('analyzeReassessmentBtn').classList.toggle('hidden', isInitial);
    renderStats();
  }

  function renderReassessment() {
    $('reassessmentTab').disabled = !state.initialAnalyzed;
    $('openReassessmentBtn').disabled = !state.initialAnalyzed;
    $('generateCoachingBtn').disabled = !state.initialAnalyzed;
    $('analyzeReassessmentBtn').disabled = !state.reassessmentLoaded;
    $('reassessmentSource').textContent = state.reassessmentLoaded
      ? `แหล่งข้อมูล: ${state.reassessmentSource} — Educational Demo only`
      : 'ยังไม่มีข้อมูลประเมินซ้ำ';
    renderChecklist('reassessmentChecklist', state.reassessmentResults, config().items, 'reassessment');
    switchRound(state.activeRound);
  }

  function renderCoaching() {
    const container = $('coachingOutput');
    if (!state.initialAnalyzed) {
      container.className = 'empty-state';
      container.textContent = 'วิเคราะห์ผลรอบแรกก่อน เพื่อสร้างสรุปประเด็นที่ต้องทบทวน';
      return;
    }
    if (!state.coachingGenerated) {
      container.className = 'empty-state';
      container.textContent = 'ผลรอบแรกพร้อมแล้ว กด “สร้าง Coaching Summary” เพื่อดูประเด็นที่ควรทบทวน';
      return;
    }
    const plan = Core.createCoachingPlan(state.initialResults, config().items);
    let html = `<div class="notice notice-demo"><strong>Demo coaching only</strong><p>เป็นข้อความสนับสนุนการทบทวน ไม่ใช่คำแนะนำการใช้อุปกรณ์เฉพาะรุ่น หากไม่มีเอกสารที่ยืนยันแล้วให้เภสัชกรตรวจสอบก่อนเสมอ</p></div>`;
    html += `<div class="coaching-group error-group"><h3>รายการที่บันทึกว่า Incorrect (${plan.incorrect.length})</h3>`;
    html += plan.incorrect.length ? plan.incorrect.map(item => `<p><strong>${escapeHtml(item.title)}:</strong> ${escapeHtml(item.message)}</p>`).join('') : '<p>ไม่มีรายการที่บันทึกว่า Incorrect ในรอบนี้</p>';
    html += '</div>';
    html += `<div class="coaching-group observe-group"><h3>รายการ Not observed (${plan.notObserved.length})</h3>`;
    html += plan.notObserved.length ? plan.notObserved.map(item => `<p><strong>${escapeHtml(item.title)}:</strong> ${escapeHtml(item.message)}</p>`).join('') : '<p>ไม่มีรายการ Not observed ในรอบนี้</p>';
    html += '</div><p class="field-help">Teach-back: ให้ผู้ประเมิน/เภสัชกรใช้คู่มือเฉพาะรุ่นที่ตรวจสอบแล้วในการสาธิต จากนั้นบันทึกสิ่งที่สังเกตได้ใน Reassessment</p>';
    container.className = '';
    container.innerHTML = html;
  }

  function makeReportText() {
    const report = Core.buildReportData(state, config());
    return Core.formatReportText(report);
  }

  function renderReport() {
    const output = $('reportOutput');
    if (!state.initialAnalyzed) {
      output.className = 'report-output empty-state';
      output.textContent = 'วิเคราะห์ Initial Assessment ก่อน จึงจะสร้างรายงานได้';
      state.reportReady = false;
      state.reportText = '';
      ['generateReportBtn', 'copyReportBtn', 'downloadReportBtn', 'printReportBtn'].forEach(id => $(id).disabled = true);
      return;
    }
    const c = config();
    const report = Core.buildReportData(state, c);
    if (!report.valid) {
      output.className = 'report-output';
      output.innerHTML = Core.renderReportHtml(report);
      state.reportReady = false;
      state.reportText = Core.formatReportText(report);
      ['generateReportBtn', 'copyReportBtn', 'downloadReportBtn', 'printReportBtn'].forEach(id => $(id).disabled = true);
      return;
    }
    output.className = 'report-output';
    output.innerHTML = Core.renderReportHtml(report);
    state.reportReady = true;
    state.reportText = Core.formatReportText(report);
    ['generateReportBtn', 'copyReportBtn', 'downloadReportBtn', 'printReportBtn'].forEach(id => $(id).disabled = false);
  }

  function renderAll() {
    renderStatusSummary();
    renderChecklist('initialChecklist', state.initialResults, config().items, 'initial');
    renderStats();
    renderWorkflow();
    renderReassessment();
    renderCoaching();
    renderReport();
    $('analyzeInitialBtn').disabled = !config();
    $('assessmentFeedback').textContent = ''; $('assessmentFeedback').className = 'feedback';
  }

  function analyzeInitial() {
    readForm();
    const c = config();
    if (!c) return feedback('assessmentFeedback', 'ไม่พบประเภทอุปกรณ์ที่รองรับ กรุณาเลือก MDI, DPI, SMI หรือ Nebulizer', true);
    const validation = Core.validateDeviceChecklist(c.code, state.initialResults);
    if (!validation.valid) {
      return feedback('assessmentFeedback', validation.error || 'ข้อมูลไม่ครบหรือไม่ถูกต้อง', true);
    }
    state.initialAnalyzed = true;
    state.coachingGenerated = false;
    state.reassessmentLoaded = false;
    state.reassessmentAnalyzed = false;
    state.reportReady = true;
    state.activeRound = 'initial';
    if (state.entryMode === 'demo' || state.demoLoaded) {
      state.entryMode = 'demo';
      state.initialSource = 'Educational Demo Mode — Simulated Preset';
    } else {
      state.entryMode = 'manual';
      if (!state.initialSource || state.initialSource.includes('Simulated Preset')) {
        state.initialSource = 'Manual Demo Entry — User/Assessor Entered';
      }
    }
    renderAll();
    const modeNote = state.entryMode === 'demo'
      ? 'วิเคราะห์ Initial Assessment สำเร็จ (Educational Demo Mode — ข้อมูลจำลอง)'
      : 'วิเคราะห์ Initial Assessment สำเร็จ (Manual Demo Entry — ข้อมูลที่กรอกเอง)';
    feedback('assessmentFeedback', modeNote, false);
    toast('Initial Assessment วิเคราะห์สำเร็จ');
  }

  function feedback(id, message, isError) {
    const el = $(id);
    el.textContent = message;
    el.className = `feedback ${isError ? 'error' : 'success'}`;
  }

  function generateCoaching() {
    if (!state.initialAnalyzed) return toast('กรุณาวิเคราะห์ Initial Assessment ก่อน');
    state.coachingGenerated = true;
    renderAll();
    toast('สร้าง Coaching Summary ในโหมด Demo แล้ว');
  }

  function loadSimulatedReassessment() {
    if (!state.initialAnalyzed) return toast('ต้องวิเคราะห์ Initial Assessment ก่อน');
    state.reassessmentResults = {};
    config().items.forEach(item => { state.reassessmentResults[item.id] = Core.STATUS.CORRECT; });
    state.reassessmentLoaded = true;
    state.reassessmentAnalyzed = false;
    state.reassessmentSource = 'Simulated Pharmacist Observation — Demo only';
    state.activeRound = 'reassessment';
    renderAll();
    toast('เติมผลประเมินซ้ำจำลองแล้ว — ไม่ใช่ผลสังเกตจริง');
  }

  function blankReassessment() {
    if (!state.initialAnalyzed) return toast('ต้องวิเคราะห์ Initial Assessment ก่อน');
    state.reassessmentResults = {};
    state.reassessmentLoaded = true;
    state.reassessmentAnalyzed = false;
    state.reassessmentSource = 'Manual Demo Entry — not verified';
    state.activeRound = 'reassessment';
    renderAll();
    toast('เริ่มกรอกผลประเมินซ้ำด้วยตนเองในโหมด Demo');
  }

  function analyzeReassessment() {
    if (!state.initialAnalyzed) return toast('ต้องวิเคราะห์ Initial Assessment ก่อน');
    if (!state.reassessmentLoaded) return toast('กรุณาโหลดหรือกรอกข้อมูลประเมินซ้ำก่อน');
    const c = config();
    if (!c) return feedback('assessmentFeedback', 'ไม่พบประเภทอุปกรณ์ที่รองรับ', true);
    const validation = Core.validateDeviceChecklist(c.code, state.reassessmentResults);
    if (!validation.valid) return feedback('assessmentFeedback', validation.error || `ผลประเมินซ้ำยังไม่ครบ (${validation.missing.length} รายการ)`, true);
    state.reassessmentAnalyzed = true;
    state.reportReady = true;
    renderAll();
    switchRound('reassessment');
    feedback('assessmentFeedback', 'วิเคราะห์ Reassessment สำเร็จ — ข้อมูลเป็น Demo observation', false);
    toast('สร้าง Pre/Post Comparison แล้ว');
  }

  function updateSelectedStatus(event) {
    const target = event.target;
    if (!target.matches('select[data-item-id]')) return;
    const round = target.dataset.round;
    const id = target.dataset.itemId;
    if (round === 'initial') {
      if (target.value) {
        state.initialResults[id] = target.value;
      } else {
        delete state.initialResults[id];
      }
      if (state.entryMode === 'demo' || state.demoLoaded) {
        state.demoLoaded = false;
        state.entryMode = 'manual';
        state.initialSource = 'Manual Demo Entry — Modified from Demo Preset';
      } else {
        state.entryMode = 'manual';
        state.initialSource = 'Manual Demo Entry — User/Assessor Entered';
      }
      state.initialAnalyzed = false;
      state.coachingGenerated = false;
      state.reassessmentLoaded = false;
      state.reassessmentAnalyzed = false;
      state.reassessmentResults = {};
      state.reassessmentSource = '';
      state.reportReady = false;
      renderReassessment();
      renderCoaching();
    } else {
      if (target.value) {
        state.reassessmentResults[id] = target.value;
      } else {
        delete state.reassessmentResults[id];
      }
      state.reassessmentAnalyzed = false;
      state.reportReady = false;
    }
    renderStatusSummary();
    renderStats();
    renderWorkflow();
    renderReport();
  }

  async function copyReport() {
    if (!state.reportReady || !state.reportText) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(state.reportText);
      } else {
        const area = document.createElement('textarea');
        area.value = state.reportText;
        area.style.position = 'fixed'; area.style.opacity = '0';
        document.body.appendChild(area); area.select();
        const ok = document.execCommand('copy'); area.remove();
        if (!ok) throw new Error('Clipboard copy failed');
      }
      $('reportMessage').textContent = 'คัดลอกรายงานแล้ว สามารถวางในเอกสารได้';
      toast('คัดลอกรายงานแล้ว');
    } catch (error) {
      $('reportMessage').textContent = 'ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาใช้ Download .txt แทน';
      toast('คัดลอกไม่สำเร็จ — ใช้ Download .txt แทน');
    }
  }

  function downloadReport() {
    if (!state.reportReady || !state.reportText) return;
    const blob = new Blob([state.reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.caseId || 'InhalerCoach'}-report.txt`;
    document.body.appendChild(link); link.click(); link.remove();
    URL.revokeObjectURL(url);
    $('reportMessage').textContent = 'สร้างไฟล์รายงาน .txt แล้ว';
    toast('ดาวน์โหลดรายงานแล้ว');
  }

  function printReport() {
    if (!state.reportReady) return;
    window.print();
  }

  function attachEvents() {
    $('deviceType').addEventListener('change', event => selectDeviceType(event.target.value));
    $('loadDemoBtn').addEventListener('click', loadDemo);
    $('resetBtn').addEventListener('click', resetCase);
    $('initialTab').addEventListener('click', () => switchRound('initial'));
    $('reassessmentTab').addEventListener('click', () => switchRound('reassessment'));
    $('analyzeInitialBtn').addEventListener('click', analyzeInitial);
    $('generateCoachingBtn').addEventListener('click', generateCoaching);
    $('openReassessmentBtn').addEventListener('click', () => { switchRound('reassessment'); $('assessment').scrollIntoView({ behavior: 'smooth' }); });
    $('loadSimulatedBtn').addEventListener('click', loadSimulatedReassessment);
    $('blankReassessmentBtn').addEventListener('click', blankReassessment);
    $('analyzeReassessmentBtn').addEventListener('click', analyzeReassessment);
    $('generateReportBtn').addEventListener('click', () => { renderReport(); toast('อัปเดตรายงานแล้ว'); });
    $('copyReportBtn').addEventListener('click', copyReport);
    $('downloadReportBtn').addEventListener('click', downloadReport);
    $('printReportBtn').addEventListener('click', printReport);
    $('initialChecklist').addEventListener('change', updateSelectedStatus);
    $('reassessmentChecklist').addEventListener('change', updateSelectedStatus);
    ['caseId','productName','manufacturer','deviceModel','referenceTitle','referenceSource','referenceVersion','deviceSubtype','pharmacistVerified','referenceVerified','referenceMismatch'].forEach(id => {
      const handler = () => {
        renderStatusSummary(id);
        renderWorkflow();
        if (state.initialAnalyzed) renderReport();
      };
      $(id).addEventListener('input', handler);
      $(id).addEventListener('change', handler);
    });
    document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => {
      document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));
      link.classList.add('active');
    }));
    window.addEventListener('pageshow', event => {
      const domType = $('deviceType').value;
      if (Core.getDeviceConfig(domType) && domType !== state.deviceType) {
        selectDeviceType(domType);
      } else if (event.persisted) {
        syncDeviceTypeFromDom();
        renderAll();
      }
    });
  }

  function initializeApp() {
    const domType = $('deviceType').value;
    if (Core.getDeviceConfig(domType)) {
      state.deviceType = domType;
    } else {
      $('deviceType').value = state.deviceType;
    }
    renderSubtypeOptions();
    writeForm();
    attachEvents();
    renderAll();
  }

  initializeApp();
})();
