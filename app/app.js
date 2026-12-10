(function () {
  'use strict';
  const Core = window.InhalerCoachCore;
  if (!Core) throw new Error('InhalerCoachCore was not loaded');

  const $ = (id) => document.getElementById(id);
  const state = {
    deviceType: 'MDI',
    caseId: '', productName: '', manufacturer: '', model: '', subtype: '',
    referenceTitle: '', referenceSource: '', referenceVersion: '',
    pharmacistVerified: false, referenceVerified: false,
    referenceStatus: 'Reference Missing', demoLoaded: false,
    initialResults: {}, reassessmentResults: {},
    initialAnalyzed: false, coachingGenerated: false,
    reassessmentLoaded: false, reassessmentAnalyzed: false,
    reassessmentSource: '', reportReady: false, reportText: '',
    activeRound: 'initial'
  };

  const labels = {
    correct: 'ถูกต้อง (Correct)',
    incorrect: 'ไม่ถูกต้อง (Incorrect)',
    not_observed: 'ไม่ได้สังเกต (Not observed)'
  };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  function toast(message) {
    const node = $('toast');
    node.textContent = message;
    node.classList.add('show');
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => node.classList.remove('show'), 2800);
  }

  function config() { return Core.getDeviceConfig(state.deviceType); }

  function readForm() {
    state.caseId = $('caseId').value.trim();
    state.productName = $('productName').value.trim();
    state.manufacturer = $('manufacturer').value.trim();
    state.model = $('deviceModel').value.trim();
    state.subtype = $('deviceSubtype').value;
    state.referenceTitle = $('referenceTitle').value.trim();
    state.referenceSource = $('referenceSource').value.trim();
    state.referenceVersion = $('referenceVersion').value.trim();
    state.pharmacistVerified = $('pharmacistVerified').checked;
    state.referenceVerified = $('referenceVerified').checked;
    const hasReferenceFields = Boolean(state.referenceTitle && state.referenceSource && state.referenceVersion);
    state.referenceStatus = hasReferenceFields && state.referenceVerified
      ? 'Manual reference entry — Demo only, not independently validated'
      : 'Reference Missing / Not verified';
  }

  function writeForm() {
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
    state.caseId = '';
    state.productName = '';
    state.manufacturer = '';
    state.model = '';
    state.referenceTitle = '';
    state.referenceSource = '';
    state.referenceVersion = '';
    state.pharmacistVerified = false;
    state.referenceVerified = false;
    state.referenceStatus = 'Reference Missing';
    resetAssessments();
    renderSubtypeOptions();
    writeForm();
    renderAll();
    toast(`เปลี่ยนเป็น ${config().label} แล้ว — ผลประเมินเดิมถูกล้างเพื่อป้องกันการใช้ Checklist ข้ามประเภท`);
  }

  function loadDemo() {
    const demo = Core.createDemoCase(state.deviceType);
    Object.assign(state, {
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
      referenceStatus: 'Reference Missing',
      demoLoaded: true,
      initialResults: demo.initialResults,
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
    state.caseId = '';
    state.productName = '';
    state.manufacturer = '';
    state.model = '';
    state.referenceTitle = '';
    state.referenceSource = '';
    state.referenceVersion = '';
    state.pharmacistVerified = false;
    state.referenceVerified = false;
    state.referenceStatus = 'Reference Missing';
    resetAssessments();
    writeForm();
    renderAll();
    toast('เริ่มกรณีศึกษาใหม่แล้ว');
  }

  function renderStatusSummary() {
    readForm();
    const c = config();
    $('enteredSummary').textContent = state.caseId
      ? `${state.caseId} · ${state.productName || 'ไม่ระบุชื่อ'} · ${c.code} · ${state.model || 'ไม่ระบุรุ่น'}`
      : 'ยังไม่ได้โหลดกรณีศึกษา';
    $('deviceBadge').textContent = state.demoLoaded ? 'Device identified for demo only' : 'ยังไม่ยืนยันอุปกรณ์';
    $('deviceBadge').className = `status-pill ${state.demoLoaded ? 'warning' : 'neutral'}`;
    $('referenceStatusBadge').textContent = state.referenceStatus.includes('Manual reference') ? 'Manual entry — Demo only' : 'Reference Missing';
    $('referenceStatusBadge').className = `status-pill ${state.referenceStatus.includes('Manual reference') ? 'warning' : 'warning'}`;
    $('referenceBadge').textContent = $('referenceStatusBadge').textContent;
    $('deviceMessage').textContent = state.demoLoaded
      ? 'โหลดกรณีจำลองแล้ว ระบบใช้ Placeholder Checklist ของอุปกรณ์ที่เลือกเท่านั้น และยังไม่ใช่ Clinical Mode'
      : 'เลือกอุปกรณ์และโหลด Demo เพื่อเริ่มทดสอบ ระบบนี้ทำงานใน Educational Demo Mode เท่านั้น';
  }

  function renderChecklist(containerId, results, items, round) {
    const container = $(containerId);
    container.innerHTML = items.map((item, index) => {
      const selected = results[item.id] || '';
      return `<article class="check-item">
        <div class="check-item-content"><h3>${index + 1}. ${escapeHtml(item.title)}</h3><p class="check-note">${escapeHtml(item.note)}</p>
          <details class="check-details"><summary>ดูรายละเอียดเกณฑ์การประเมิน</summary>
            <dl>
              <div><dt>สิ่งที่ต้องประเมิน</dt><dd>${escapeHtml(item.observe || 'ตรวจสอบตามคู่มือของรุ่น')}</dd></div>
              <div><dt>วิธีปฏิบัติที่ถูกต้อง</dt><dd>${escapeHtml(item.correctTechnique || 'อ้างอิงคู่มือของรุ่นที่ยืนยันแล้ว')}</dd></div>
              <div><dt>ข้อผิดพลาดที่พบบ่อย</dt><dd>${escapeHtml(item.commonMistakes || 'พิจารณาจากคู่มือของรุ่น')}</dd></div>
              <div><dt>เกณฑ์การประเมิน</dt><dd>${escapeHtml(item.criteria || 'ใช้ข้อมูลจากคู่มือของรุ่นที่ยืนยันแล้ว')}</dd></div>
            </dl>
          </details><small class="field-help">Item ID: ${escapeHtml(item.id)}</small></div>
        <label class="sr-only" for="${round}-${escapeHtml(item.id)}">ผลการสังเกต ${escapeHtml(item.title)}</label>
        <select id="${round}-${escapeHtml(item.id)}" data-round="${round}" data-item-id="${escapeHtml(item.id)}" aria-label="ผลการสังเกต ${escapeHtml(item.title)}">
          <option value="">-- เลือกผลการสังเกต --</option>
          <option value="correct" ${selected === 'correct' ? 'selected' : ''}>Correct — ถูกต้อง</option>
          <option value="incorrect" ${selected === 'incorrect' ? 'selected' : ''}>Incorrect — ไม่ถูกต้อง</option>
          <option value="not_observed" ${selected === 'not_observed' ? 'selected' : ''}>Not observed — ไม่ได้สังเกต</option>
        </select>
      </article>`;
    }).join('');
  }

  function renderStats() {
    const c = config();
    const results = state.reassessmentAnalyzed ? state.reassessmentResults : state.initialResults;
    const counts = Core.countStatuses(results, c.items);
    $('statTotal').textContent = counts.total;
    $('statCorrect').textContent = counts.correct;
    $('statIncorrect').textContent = counts.incorrect;
    $('statNotObserved').textContent = state.demoLoaded ? (counts.notObserved + counts.incomplete) : '—';
  }

  function workflowState(id, text, status) {
    const el = $(id);
    el.textContent = text;
    const li = el.closest('li');
    if (li) li.dataset.state = status || 'pending';
  }

  function renderWorkflow() {
    workflowState('wf1', state.demoLoaded ? 'Demo identified — not clinically verified' : 'Pending', state.demoLoaded ? 'warning' : 'pending');
    workflowState('wf2', 'Reference Missing — Demo only', 'warning');
    workflowState('wf3', state.initialAnalyzed ? 'Done — Initial analyzed' : state.demoLoaded ? 'Ready in Demo' : 'Pending', state.initialAnalyzed ? 'done' : state.demoLoaded ? 'active' : 'pending');
    workflowState('wf4', state.coachingGenerated ? 'Done — Demo coaching prepared' : state.initialAnalyzed ? 'Available' : 'Pending', state.coachingGenerated ? 'done' : state.initialAnalyzed ? 'active' : 'pending');
    workflowState('wf5', state.reportReady ? 'Done — Demo report generated' : state.initialAnalyzed ? 'Available' : 'Pending', state.reportReady ? 'done' : state.initialAnalyzed ? 'active' : 'pending');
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

  function statusText(value) { return labels[value] || 'ยังไม่มีข้อมูล'; }

  function makeReportText() {
    const c = config();
    const counts = Core.countStatuses(state.initialResults, c.items);
    const reCounts = state.reassessmentAnalyzed ? Core.countStatuses(state.reassessmentResults, c.items) : null;
    const lines = [
      'INHALERCOACH MULTI-DEVICE — EDUCATIONAL DEMO REPORT',
      'คำเตือน: ข้อมูลจำลองเพื่อการศึกษาเท่านั้น ไม่ใช่รายงานผู้ป่วยจริง',
      '',
      '1. ข้อมูลกรณีศึกษา',
      `Case ID: ${state.caseId || 'ไม่ระบุ'}`,
      `Device: ${c.label}`,
      `Subtype: ${c.subtypes.find(x => x.value === state.subtype)?.label || state.subtype}`,
      `Product: ${state.productName || 'ไม่ระบุ'}`,
      `Manufacturer: ${state.manufacturer || 'ไม่ระบุ'}`,
      `Model: ${state.model || 'ไม่ระบุ'}`,
      `Reference status: ${state.referenceStatus}`,
      'Checklist source: Device-specific Educational Placeholder',
      '',
      '2. Initial Assessment',
      `Correct: ${counts.correct} | Incorrect: ${counts.incorrect} | Not observed: ${counts.notObserved} | Incomplete: ${counts.incomplete}`,
      ...c.items.map((item, i) => `${i + 1}. ${item.title} [${item.id}]: ${statusText(state.initialResults[item.id])}`),
      '',
      '3. Coaching Summary',
      ...Core.createCoachingPlan(state.initialResults, c.items).incorrect.map(x => `Incorrect — ${x.title}: ${x.message}`),
      ...Core.createCoachingPlan(state.initialResults, c.items).notObserved.map(x => `Not observed — ${x.title}: ${x.message}`),
      '',
      '4. Reassessment'
    ];
    if (reCounts) {
      lines.push(`Source: ${state.reassessmentSource}`);
      lines.push(`Correct: ${reCounts.correct} | Incorrect: ${reCounts.incorrect} | Not observed: ${reCounts.notObserved}`);
      lines.push('Pre/Post comparison:');
      Core.compareResults(state.initialResults, state.reassessmentResults, c.items).forEach((row, i) => {
        lines.push(`${i + 1}. ${row.title}: ${statusText(row.initial)} -> ${statusText(row.reassessment)}`);
      });
    } else {
      lines.push('Status: Pending Reassessment — ยังไม่มีผลประเมินซ้ำ');
    }
    lines.push('', '5. ข้อจำกัด',
      '- Educational Demo Mode เท่านั้น',
      '- Checklist เป็น Placeholder ไม่ใช่ Checklist ทางคลินิกที่ผ่านการตรวจสอบ',
      '- ไม่มีการเชื่อมต่อฐานข้อมูลยา/API/คู่มือผู้ผลิตภายนอก',
      '- ระบบไม่ได้สังเกตผ่านกล้องหรือไมโครโฟน ผลมาจากข้อมูลที่ป้อน',
      '- ไม่ใช่การวินิจฉัย การสั่งยา การปรับขนาดยา หรือการรับรองผลทางคลินิก',
      '- ต้องให้เภสัชกรตรวจทานก่อนการนำไปใช้จริง',
      '',
      'หมายเหตุ: ผล Reassessment หากระบุว่า Simulated เป็นข้อมูลจำลอง ไม่ใช่การสังเกตผู้ป่วยจริง.'
    );
    return lines.join('\n');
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
    const counts = Core.countStatuses(state.initialResults, c.items);
    const reCounts = state.reassessmentAnalyzed ? Core.countStatuses(state.reassessmentResults, c.items) : null;
    const statusPill = state.reassessmentAnalyzed
      ? `<span class="status-pill warning">${escapeHtml(state.reassessmentSource)}</span>`
      : '<span class="status-pill warning">Pending Reassessment</span>';
    const initialRows = c.items.map((item, i) => `<tr><td>${i + 1}. ${escapeHtml(item.title)}</td><td>${escapeHtml(statusText(state.initialResults[item.id]))}</td></tr>`).join('');
    const comparison = state.reassessmentAnalyzed ? `<div class="report-section"><h4>6. Pre/Post Comparison — ${escapeHtml(state.reassessmentSource)}</h4><table class="report-table"><thead><tr><th>รายการ</th><th>Initial</th><th>Reassessment</th></tr></thead><tbody>${c.items.map(item => `<tr><td>${escapeHtml(item.title)}</td><td>${escapeHtml(statusText(state.initialResults[item.id]))}</td><td>${escapeHtml(statusText(state.reassessmentResults[item.id]))}</td></tr>`).join('')}</tbody></table><p>ผลรอบสองเป็นข้อมูล Demo ไม่ใช่ผลสังเกตผู้ป่วยจริง</p></div>` : '';
    const coaching = state.coachingGenerated ? Core.createCoachingPlan(state.initialResults, c.items) : { incorrect: [], notObserved: [] };
    output.className = 'report-output';
    output.innerHTML = `
      <div class="report-title"><div><h3>InhalerCoach — รายงานสรุปสำหรับเภสัชกร</h3><small>Case: ${escapeHtml(state.caseId)} · ${escapeHtml(c.label)}</small></div>${statusPill}</div>
      <div class="report-section"><h4>1. Case Information</h4><p>โหมด: Educational Demo Mode · Product: ${escapeHtml(state.productName)} · Manufacturer: ${escapeHtml(state.manufacturer)} · Model: ${escapeHtml(state.model)} · Subtype: ${escapeHtml(c.subtypes.find(x => x.value === state.subtype)?.label || state.subtype)}</p></div>
      <div class="report-section"><h4>2. Device and Reference Status</h4><p>Device identification: Demo only / not clinically verified</p><p>Reference: ${escapeHtml(state.referenceStatus)}</p><p>Checklist: Device-specific Educational Placeholder — ไม่ใช่ Checklist ทางคลินิก</p></div>
      <div class="report-section"><h4>3. Initial Assessment</h4><p>Correct: <strong>${counts.correct}</strong> · Incorrect: <strong>${counts.incorrect}</strong> · Not observed: <strong>${counts.notObserved}</strong> · Incomplete: <strong>${counts.incomplete}</strong></p><table class="report-table"><thead><tr><th>รายการประเมิน</th><th>ผลรอบแรก</th></tr></thead><tbody>${initialRows}</tbody></table></div>
      <div class="report-section"><h4>4. Coaching Summary</h4>${coaching.incorrect.length ? coaching.incorrect.map(x => `<p>Incorrect — <strong>${escapeHtml(x.title)}</strong>: ให้เภสัชกรทบทวนคู่มือเฉพาะรุ่นและจัดการสาธิตในการเรียนรู้</p>`).join('') : '<p>ยังไม่ได้สร้าง Coaching Summary หรือไม่มีรายการ Incorrect</p>'}${coaching.notObserved.map(x => `<p>Not observed — <strong>${escapeHtml(x.title)}</strong>: ต้องสังเกตและบันทึกเพิ่มเติม ไม่จัดเป็นข้อผิดพลาด</p>`).join('')}</div>
      <div class="report-section"><h4>5. Reassessment Status</h4><p>${reCounts ? 'มีข้อมูลประเมินซ้ำในโหมด Demo' : 'Pending Reassessment — ยังไม่มีผลประเมินซ้ำ'}</p>${reCounts ? `<p>Correct: ${reCounts.correct} · Incorrect: ${reCounts.incorrect} · Not observed: ${reCounts.notObserved}</p>` : ''}</div>
      ${comparison}
      <div class="report-section"><h4>${state.reassessmentAnalyzed ? '7' : '6'}. Report Limitations</h4><ul><li>Educational Demo Mode เท่านั้น ข้อมูลเป็นข้อมูลจำลอง</li><li>Checklist เป็น Placeholder แยกตามอุปกรณ์ ไม่ใช่เกณฑ์เฉพาะผลิตภัณฑ์ที่ผ่านการรับรอง</li><li>Reference Missing: ไม่มีการเชื่อมต่อฐานข้อมูลภายนอก</li><li>ระบบไม่ได้สังเกตผ่านกล้องหรือไมโครโฟน</li><li>ไม่ใช่การวินิจฉัย การสั่งยา การปรับขนาดยา หรือการรับรองผลทางคลินิก</li><li>ต้องให้เภสัชกรตรวจทานก่อนการนำไปใช้จริง</li></ul></div>`;
    state.reportReady = true;
    state.reportText = makeReportText();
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
    $('analyzeInitialBtn').disabled = !state.demoLoaded;
    $('assessmentFeedback').textContent = ''; $('assessmentFeedback').className = 'feedback';
  }

  function analyzeInitial() {
    readForm();
    if (!state.demoLoaded) return feedback('assessmentFeedback', 'กรุณาโหลด Use case Demo ก่อน', true);
    const validation = Core.validateResults(state.initialResults, config().items);
    if (!validation.valid) return feedback('assessmentFeedback', `ข้อมูลไม่ครบหรือไม่ถูกต้อง: ${validation.missing.length} รายการยังไม่เลือกผล`, true);
    state.initialAnalyzed = true;
    state.coachingGenerated = false;
    state.reassessmentLoaded = false;
    state.reassessmentAnalyzed = false;
    state.reportReady = true;
    state.activeRound = 'initial';
    renderAll();
    feedback('assessmentFeedback', 'วิเคราะห์ Initial Assessment สำเร็จใน Educational Demo Mode', false);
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
    const validation = Core.validateResults(state.reassessmentResults, config().items);
    if (!validation.valid) return feedback('assessmentFeedback', `ผลประเมินซ้ำยังไม่ครบ (${validation.missing.length} รายการ)`, true);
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
      state.initialResults[id] = target.value;
      state.initialAnalyzed = false;
      state.coachingGenerated = false;
      state.reassessmentLoaded = false;
      state.reassessmentAnalyzed = false;
      state.reassessmentResults = {};
      state.reassessmentSource = '';
      state.reportReady = false;
    } else {
      state.reassessmentResults[id] = target.value;
      state.reassessmentAnalyzed = false;
      state.reportReady = false;
    }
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
    ['caseId','productName','manufacturer','deviceModel','referenceTitle','referenceSource','referenceVersion','deviceSubtype','pharmacistVerified','referenceVerified'].forEach(id => {
      $(id).addEventListener('input', renderStatusSummary);
      $(id).addEventListener('change', renderStatusSummary);
    });
    document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => {
      document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));
      link.classList.add('active');
    }));
  }

  renderSubtypeOptions();
  attachEvents();
  renderAll();
})();
