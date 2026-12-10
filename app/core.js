/* InhalerCoach Multi-Device — shared, dependency-free workflow logic.
 * Educational prototype only. It does not provide product-specific technique instructions.
 */
(function (root) {
  'use strict';

  const STATUS = Object.freeze({
    CORRECT: 'correct',
    INCORRECT: 'incorrect',
    NOT_OBSERVED: 'not_observed'
  });

  const ALLOWED_STATUSES = Object.freeze([STATUS.CORRECT, STATUS.INCORRECT, STATUS.NOT_OBSERVED]);

  const STATUS_LABELS = Object.freeze({
    correct: 'ถูกต้อง (Correct)',
    incorrect: 'ไม่ถูกต้อง (Incorrect)',
    not_observed: 'ไม่ได้สังเกต (Not observed)'
  });

  const REFERENCE_STATUS = Object.freeze({
    MISSING: 'Reference Missing',
    PENDING: 'Reference Pending Verification',
    VERIFIED: 'Reference Verified',
    MISMATCH: 'Reference Mismatch'
  });

  // Each device has its own item IDs and observation domains. Labels are placeholders,
  // not validated clinical checklists or instructions for operating a device.
  const DEVICE_CONFIGS = Object.freeze({
    MDI: {
      code: 'MDI',
      label: 'MDI — Metered-Dose Inhaler',
      fullName: 'Metered-Dose Inhaler',
      description: 'อุปกรณ์ยาพ่นชนิดกำหนดปริมาณยาแบบกดพ่น (รายละเอียดขึ้นกับรุ่น)',
      subtypes: [
        { value: 'without_spacer', label: 'Without spacer / ไม่ใช้ Spacer' },
        { value: 'with_spacer', label: 'With spacer / ใช้ Spacer' },
        { value: 'other', label: 'Other / อื่น ๆ ตามรุ่น' }
      ],
      items: [
        ['mdi_device_identity', 'ตรวจสอบอุปกรณ์และฉลาก', 'ยืนยันชื่อ รุ่น และเอกสารของอุปกรณ์ที่นำมาประเมิน'],
        ['mdi_device_condition', 'ตรวจสอบสภาพอุปกรณ์', 'บันทึกการสังเกตตามคู่มือของรุ่น'],
        ['mdi_preparation', 'การเตรียมอุปกรณ์', 'ประเมินเทียบกับเอกสารอ้างอิงที่เภสัชกรยืนยัน'],
        ['mdi_accessory', 'อุปกรณ์เสริมที่เกี่ยวข้อง', 'ตรวจสอบการใช้อุปกรณ์เสริมตามรุ่นและคำสั่งที่เกี่ยวข้อง'],
        ['mdi_positioning', 'การจัดตำแหน่งอุปกรณ์', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['mdi_coordination', 'การประสานการทำงานกับการหายใจ', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['mdi_post_use', 'ขั้นตอนหลังใช้อุปกรณ์', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['mdi_maintenance', 'การดูแลและเก็บรักษา', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์']
      ]
    },
    DPI: {
      code: 'DPI',
      label: 'DPI — Dry Powder Inhaler',
      fullName: 'Dry Powder Inhaler',
      description: 'อุปกรณ์ยาพ่นชนิดผงแห้ง (กลไกแตกต่างกันตามรุ่น)',
      subtypes: [
        { value: 'capsule_based', label: 'Capsule-based / แบบแคปซูล' },
        { value: 'blister_based', label: 'Blister-based / แบบแผงยา' },
        { value: 'reservoir_based', label: 'Reservoir-based / แบบบรรจุยาในอุปกรณ์' },
        { value: 'other', label: 'Other / อื่น ๆ ตามรุ่น' }
      ],
      items: [
        ['dpi_device_identity', 'ตรวจสอบอุปกรณ์และฉลาก', 'ยืนยันชื่อ รุ่น และเอกสารของอุปกรณ์ที่นำมาประเมิน'],
        ['dpi_device_condition', 'ตรวจสอบสภาพอุปกรณ์', 'บันทึกการสังเกตตามคู่มือของรุ่น'],
        ['dpi_dose_mechanism', 'การเตรียมกลไกบรรจุหรือเตรียมยา', 'ประเมินเฉพาะกลไกของผลิตภัณฑ์ที่ยืนยันแล้ว'],
        ['dpi_positioning', 'การจัดตำแหน่งอุปกรณ์', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['dpi_breathing_pattern', 'รูปแบบการหายใจที่สัมพันธ์กับอุปกรณ์', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['dpi_dose_confirmation', 'การตรวจสอบสถานะการใช้ยา/ตัวบอกปริมาณ', 'ประเมินตามคุณสมบัติของอุปกรณ์รุ่นนั้น'],
        ['dpi_post_use', 'ขั้นตอนหลังใช้อุปกรณ์', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['dpi_maintenance', 'การดูแลและเก็บรักษา', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์']
      ]
    },
    SMI: {
      code: 'SMI',
      label: 'SMI — Soft Mist Inhaler',
      fullName: 'Soft Mist Inhaler',
      description: 'อุปกรณ์สร้างละอองยาแบบ Soft Mist (ขั้นตอนขึ้นกับรุ่น)',
      subtypes: [
        { value: 'soft_mist_reusable', label: 'Reusable soft-mist device / อุปกรณ์ใช้ซ้ำ' },
        { value: 'soft_mist_other', label: 'Other model / รุ่นอื่นตามฉลาก' },
        { value: 'other', label: 'Other / อื่น ๆ ตามรุ่น' }
      ],
      items: [
        ['smi_device_identity', 'ตรวจสอบอุปกรณ์และฉลาก', 'ยืนยันชื่อ รุ่น และเอกสารของอุปกรณ์ที่นำมาประเมิน'],
        ['smi_device_condition', 'ตรวจสอบสภาพอุปกรณ์', 'บันทึกการสังเกตตามคู่มือของรุ่น'],
        ['smi_preparation', 'การเตรียมอุปกรณ์และกลไก', 'ประเมินเฉพาะกลไกของผลิตภัณฑ์ที่ยืนยันแล้ว'],
        ['smi_positioning', 'การจัดตำแหน่งอุปกรณ์', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['smi_coordination', 'การประสานการทำงานกับการหายใจ', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['smi_inhalation_pattern', 'รูปแบบการสูดตามคู่มือ', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['smi_post_use', 'ขั้นตอนหลังใช้อุปกรณ์', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['smi_maintenance', 'การดูแลและเก็บรักษา', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์']
      ]
    },
    NEBULIZER: {
      code: 'NEBULIZER',
      label: 'Nebulizer — เครื่องพ่นละอองยา',
      fullName: 'Nebulizer',
      description: 'เครื่องพ่นละอองยา (ชนิดเครื่องและอุปกรณ์ประกอบแตกต่างกัน)',
      subtypes: [
        { value: 'jet', label: 'Jet nebulizer' },
        { value: 'mesh', label: 'Mesh nebulizer' },
        { value: 'ultrasonic', label: 'Ultrasonic nebulizer' },
        { value: 'other', label: 'Other / อื่น ๆ ตามรุ่น' }
      ],
      items: [
        ['neb_device_identity', 'ตรวจสอบเครื่องและฉลาก', 'ยืนยันชื่อ รุ่น และคู่มือของเครื่องที่นำมาประเมิน'],
        ['neb_components', 'ตรวจสอบส่วนประกอบของอุปกรณ์', 'ประเมินตามรายการส่วนประกอบที่ผู้ผลิตกำหนด'],
        ['neb_solution_handling', 'การจัดการยา/สารละลายตามคำสั่งที่ได้รับ', 'ตรวจสอบการปฏิบัติตามคำสั่งที่ยืนยันแล้ว โดยไม่คำนวณหรือเปลี่ยนขนาดยา'],
        ['neb_interface', 'การเลือกและจัดตำแหน่งอุปกรณ์สัมผัส', 'ประเมินตามคู่มือของเครื่องและอุปกรณ์ประกอบ'],
        ['neb_operation', 'การใช้งานเครื่องตามคู่มือ', 'ประเมินตามคู่มือเฉพาะรุ่น โดยไม่อนุมานค่าการตั้งเครื่อง'],
        ['neb_session_observation', 'การสังเกตระหว่างการใช้งาน', 'บันทึกเฉพาะสิ่งที่เภสัชกรสังเกตได้'],
        ['neb_post_use', 'ขั้นตอนหลังการใช้งาน', 'ประเมินตามคู่มือเฉพาะผลิตภัณฑ์'],
        ['neb_cleaning_storage', 'การทำความสะอาดและเก็บรักษา', 'ประเมินตามคู่มือเฉพาะรุ่น']
      ]
    }
  });

  // Normalize tuple declarations into named records used by the UI and workflow.
  Object.values(DEVICE_CONFIGS).forEach(config => {
    config.items = config.items.map(([id, title, note]) => ({ id, title, note }));
  });

  // Keyed directly by Item ID (never by positional index) to prevent status misalignment.
  const DEMO_PRESETS = Object.freeze({
    MDI: Object.freeze({
      mdi_device_identity: 'correct',
      mdi_device_condition: 'correct',
      mdi_preparation: 'correct',
      mdi_accessory: 'correct',
      mdi_positioning: 'correct',
      mdi_coordination: 'incorrect',
      mdi_post_use: 'correct',
      mdi_maintenance: 'not_observed'
    }),
    DPI: Object.freeze({
      dpi_device_identity: 'correct',
      dpi_device_condition: 'correct',
      dpi_dose_mechanism: 'incorrect',
      dpi_positioning: 'correct',
      dpi_breathing_pattern: 'incorrect',
      dpi_dose_confirmation: 'correct',
      dpi_post_use: 'correct',
      dpi_maintenance: 'not_observed'
    }),
    SMI: Object.freeze({
      smi_device_identity: 'correct',
      smi_device_condition: 'correct',
      smi_preparation: 'not_observed',
      smi_positioning: 'correct',
      smi_coordination: 'correct',
      smi_inhalation_pattern: 'incorrect',
      smi_post_use: 'correct',
      smi_maintenance: 'not_observed'
    }),
    NEBULIZER: Object.freeze({
      neb_device_identity: 'correct',
      neb_components: 'correct',
      neb_solution_handling: 'correct',
      neb_interface: 'correct',
      neb_operation: 'incorrect',
      neb_session_observation: 'correct',
      neb_post_use: 'correct',
      neb_cleaning_storage: 'not_observed'
    })
  });

  const DEVICE_DEMO_NAMES = Object.freeze({
    MDI: 'Demo MDI', DPI: 'Demo DPI', SMI: 'Demo SMI', NEBULIZER: 'Demo Nebulizer'
  });

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  function normalizeObservedValue(value) {
    return ALLOWED_STATUSES.includes(value) ? value : null;
  }

  function statusText(value) {
    return STATUS_LABELS[value] || 'ยังไม่มีข้อมูล (Incomplete)';
  }

  function getDeviceConfig(type) {
    return DEVICE_CONFIGS[type] || null;
  }

  function countStatuses(results, items) {
    const validIds = new Set(items.map(item => item.id));
    const values = Object.entries(results || {})
      .filter(([id]) => validIds.has(id))
      .map(([, value]) => normalizeObservedValue(value))
      .filter(Boolean);
    return {
      total: items.length,
      correct: values.filter(value => value === STATUS.CORRECT).length,
      incorrect: values.filter(value => value === STATUS.INCORRECT).length,
      notObserved: values.filter(value => value === STATUS.NOT_OBSERVED).length,
      incomplete: items.length - values.length
    };
  }

  function createDemoCase(type) {
    const config = getDeviceConfig(type);
    if (!config) throw new Error('Unsupported device type');
    const preset = DEMO_PRESETS[type] || {};
    const results = {};
    config.items.forEach(item => {
      const status = normalizeObservedValue(preset[item.id]);
      if (status) results[item.id] = status;
    });
    return {
      caseId: `DEMO-${type}-001`,
      mode: 'Educational Demo Mode',
      entryMode: 'demo',
      deviceType: type,
      productName: DEVICE_DEMO_NAMES[type],
      manufacturer: 'ไม่ระบุ (ข้อมูลจำลอง)',
      model: 'รุ่นจำลอง — ไม่ใช่ผลิตภัณฑ์จริง',
      subtype: config.subtypes[0].value,
      referenceTitle: '',
      referenceSource: '',
      referenceVersion: '',
      referenceStatus: REFERENCE_STATUS.MISSING,
      pharmacistVerified: false,
      referenceVerified: false,
      referenceMismatch: false,
      initialResults: results
    };
  }

  function evaluateReferenceStatus(input) {
    const s = input || {};
    const title = String(s.referenceTitle || '').trim();
    const source = String(s.referenceSource || '').trim();
    const version = String(s.referenceVersion || '').trim();
    const product = String(s.productName || '').trim();
    const model = String(s.model || '').trim();
    const hasAnyRef = Boolean(title || source || version);
    const hasAllRef = Boolean(title && source && version);
    const hasDeviceIdentity = Boolean(product && model);
    const crossDeviceMismatch = Boolean(s.referenceDeviceType && s.deviceType && s.referenceDeviceType !== s.deviceType);
    const isMismatch = Boolean(s.referenceMismatch) || crossDeviceMismatch;

    if (isMismatch) {
      return {
        status: REFERENCE_STATUS.MISMATCH,
        pillClass: 'danger',
        badgeText: 'Reference Mismatch',
        detail: 'เอกสารอ้างอิงไม่ตรงกับประเภทหรือรุ่นอุปกรณ์ที่เลือก ห้ามใช้คำแนะนำจากเอกสารนี้',
        allowedMode: 'Educational Demo Placeholder only'
      };
    }
    if (!hasAnyRef) {
      return {
        status: REFERENCE_STATUS.MISSING,
        pillClass: 'warning',
        badgeText: 'Reference Missing',
        detail: 'ยังไม่มีข้อมูลเอกสารอ้างอิงที่ตรงรุ่น ใช้ได้เฉพาะ Educational Demo Placeholder',
        allowedMode: 'Educational Demo Placeholder only'
      };
    }
    if (hasAllRef && hasDeviceIdentity && Boolean(s.referenceVerified)) {
      return {
        status: REFERENCE_STATUS.VERIFIED,
        pillClass: 'good',
        badgeText: 'Reference Verified',
        detail: 'เภสัชกรบันทึกการตรวจสอบเอกสารตรงรุ่นในโหมด Demo แล้ว (ยังไม่เชื่อมฐานข้อมูลหรือไฟล์ต้นฉบับภายนอก)',
        allowedMode: 'Educational Demo Mode — Manual Reference Record'
      };
    }
    const reasons = [];
    if (!hasAllRef) reasons.push('ข้อมูลเอกสารยังไม่ครบ (ชื่อเอกสาร/ผู้เผยแพร่/เวอร์ชัน)');
    if (!hasDeviceIdentity) reasons.push('ยังไม่ระบุชื่อผลิตภัณฑ์และรุ่นอุปกรณ์ให้ครบ');
    if (!s.referenceVerified) reasons.push('รอเภสัชกรตรวจสอบยืนยันความตรงรุ่น');
    return {
      status: REFERENCE_STATUS.PENDING,
      pillClass: 'warning',
      badgeText: 'Reference Pending Verification',
      detail: `มีข้อมูลเอกสารแล้ว แต่${reasons.join(' และ ')}`,
      allowedMode: 'Educational Demo Placeholder only'
    };
  }

  function validateResults(results, items) {
    const safeResults = results || {};
    const validIds = new Set(items.map(item => item.id));
    const missing = [];
    const invalid = [];
    const unexpected = [];
    items.forEach(item => {
      if (!Object.prototype.hasOwnProperty.call(safeResults, item.id) || safeResults[item.id] === '' || safeResults[item.id] == null) {
        missing.push(item.id);
      } else if (!ALLOWED_STATUSES.includes(safeResults[item.id])) {
        invalid.push(item.id);
      }
    });
    Object.keys(safeResults).forEach(id => {
      if (!validIds.has(id)) unexpected.push(id);
    });
    return {
      valid: missing.length === 0 && invalid.length === 0 && unexpected.length === 0,
      missing,
      invalid,
      unexpected
    };
  }

  function validateDeviceChecklist(deviceType, results) {
    const config = getDeviceConfig(deviceType);
    if (!config) {
      return {
        valid: false,
        deviceValid: false,
        error: 'ไม่พบประเภทอุปกรณ์ที่รองรับ (รองรับเฉพาะ MDI, DPI, SMI, NEBULIZER)',
        missing: [],
        invalid: [],
        unexpected: []
      };
    }
    const check = validateResults(results, config.items);
    let error = null;
    if (check.unexpected.length > 0) {
      error = `พบ Item ID ข้ามประเภทอุปกรณ์ (${check.unexpected.join(', ')}) — ปฏิเสธการประมวลผล`;
    } else if (check.missing.length > 0) {
      error = `ข้อมูลไม่ครบ: ยังไม่เลือกผล ${check.missing.length} รายการ`;
    } else if (check.invalid.length > 0) {
      error = `พบสถานะไม่ถูกต้องใน ${check.invalid.length} รายการ`;
    }
    return { ...check, deviceValid: true, error };
  }

  function createCoachingPlan(results, items) {
    const safeResults = results || {};
    const incorrect = items.filter(item => safeResults[item.id] === STATUS.INCORRECT);
    const notObserved = items.filter(item => safeResults[item.id] === STATUS.NOT_OBSERVED);
    return {
      incorrect: incorrect.map(item => ({
        id: item.id,
        title: item.title,
        message: 'รายการนี้ถูกบันทึกว่าไม่ถูกต้อง ให้เภสัชกรตรวจสอบคู่มือของอุปกรณ์รุ่นที่ยืนยันแล้ว อธิบายหรือสาธิตตามเอกสารนั้น และให้ผู้เข้าร่วมสาธิตซ้ำ ห้ามใช้ข้อความนี้แทนคำแนะนำเฉพาะผลิตภัณฑ์'
      })),
      notObserved: notObserved.map(item => ({
        id: item.id,
        title: item.title,
        message: 'ยังไม่มีข้อมูลการสังเกต ให้เภสัชกรสังเกตและบันทึกผลเพิ่มเติม ไม่จัดเป็นข้อผิดพลาดและไม่อนุมานผล'
      }))
    };
  }

  function compareResults(before, after, items) {
    const safeBefore = before || {};
    const safeAfter = after || {};
    return items.map(item => {
      const initial = normalizeObservedValue(safeBefore[item.id]);
      const reassessment = normalizeObservedValue(safeAfter[item.id]);
      return {
        id: item.id,
        title: item.title,
        initial,
        reassessment,
        changed: initial !== null && reassessment !== null ? initial !== reassessment : false
      };
    });
  }

  function computeWorkflowStates(state, config) {
    const s = state || {};
    const ref = evaluateReferenceStatus(s);
    const isDemo = s.entryMode === 'demo' || Boolean(s.demoLoaded);
    const hasDeviceText = Boolean(String(s.caseId || '').trim() || String(s.productName || '').trim() || String(s.manufacturer || '').trim() || String(s.model || '').trim());
    const hasDeviceIdentity = Boolean(String(s.productName || '').trim() && String(s.model || '').trim());

    let wf1;
    if (!config) {
      wf1 = { id: 'wf1', text: 'Pending — เลือกประเภทอุปกรณ์', state: 'pending' };
    } else if (isDemo) {
      wf1 = { id: 'wf1', text: 'Demo Case Identified (Simulated)', state: 'warning' };
    } else if (hasDeviceIdentity && s.pharmacistVerified) {
      wf1 = { id: 'wf1', text: 'Done — Manual Entry (Pharmacist checked)', state: 'done' };
    } else if (hasDeviceText) {
      wf1 = { id: 'wf1', text: 'In Progress — รอระบุรุ่น/ยืนยันฉลาก', state: 'active' };
    } else {
      wf1 = { id: 'wf1', text: 'Pending — รอระบุข้อมูลอุปกรณ์', state: 'pending' };
    }

    let wf2;
    if (ref.status === REFERENCE_STATUS.VERIFIED) {
      wf2 = { id: 'wf2', text: 'Done — Reference Verified (Manual Demo)', state: 'done' };
    } else if (ref.status === REFERENCE_STATUS.MISMATCH) {
      wf2 = { id: 'wf2', text: 'Reference Mismatch — เอกสารไม่ตรงรุ่น', state: 'error' };
    } else if (ref.status === REFERENCE_STATUS.PENDING) {
      wf2 = { id: 'wf2', text: 'Reference Pending Verification', state: 'active' };
    } else {
      wf2 = { id: 'wf2', text: 'Reference Missing — Demo Placeholder only', state: 'warning' };
    }

    let wf3;
    const initialCheck = config ? validateResults(s.initialResults, config.items) : null;
    if (!config) {
      wf3 = { id: 'wf3', text: 'Pending — รอเลือกประเภทอุปกรณ์', state: 'pending' };
    } else if (ref.status === REFERENCE_STATUS.MISMATCH) {
      wf3 = { id: 'wf3', text: 'Blocked — Reference Mismatch', state: 'error' };
    } else if (initialCheck && initialCheck.unexpected.length > 0) {
      wf3 = { id: 'wf3', text: 'Error — Cross-device Checklist ID', state: 'error' };
    } else if (s.initialAnalyzed || isDemo || (initialCheck && initialCheck.missing.length < config.items.length) || hasDeviceIdentity) {
      wf3 = { id: 'wf3', text: `Done — ${config.code} Checklist (${config.items.length} items)`, state: 'done' };
    } else {
      wf3 = { id: 'wf3', text: `Ready — ${config.code} Placeholder (${config.items.length} items)`, state: 'active' };
    }

    const counts = config ? countStatuses(s.initialResults, config.items) : { total: 0, incomplete: 0 };
    const filled = counts.total - counts.incomplete;
    let wf4;
    if (s.initialAnalyzed) {
      wf4 = { id: 'wf4', text: `Done — ${isDemo ? 'Demo Preset' : 'Manual Entry'} Analyzed`, state: 'done' };
    } else if (filled > 0 && counts.incomplete > 0) {
      wf4 = { id: 'wf4', text: `In Progress — เลือกแล้ว ${filled}/${counts.total}`, state: 'active' };
    } else if (counts.total > 0 && counts.incomplete === 0) {
      wf4 = { id: 'wf4', text: 'Ready to Analyze — กดวิเคราะห์รอบแรก', state: 'active' };
    } else {
      wf4 = { id: 'wf4', text: 'Pending — รอบันทึกผลการสังเกต', state: 'pending' };
    }

    let wf5;
    if (!s.initialAnalyzed) {
      wf5 = { id: 'wf5', text: 'Pending — รอผลประเมินรอบแรก', state: 'pending' };
    } else if (s.coachingGenerated) {
      wf5 = { id: 'wf5', text: 'Done — Coaching Summary Prepared', state: 'done' };
    } else {
      wf5 = { id: 'wf5', text: 'Available — พร้อมสร้าง Coaching Summary', state: 'active' };
    }

    let wf6;
    if (!s.initialAnalyzed) {
      wf6 = { id: 'wf6', text: 'Pending — รอผลประเมินรอบแรก', state: 'pending' };
    } else if (s.reassessmentAnalyzed) {
      wf6 = { id: 'wf6', text: `Done — ${s.reassessmentSource || 'Completed'}`, state: 'done' };
    } else if (s.reassessmentLoaded) {
      wf6 = { id: 'wf6', text: `In Progress — ${s.reassessmentSource || 'Reassessment'}`, state: 'active' };
    } else {
      wf6 = { id: 'wf6', text: 'Pending Reassessment', state: 'pending' };
    }

    let wf7;
    if (!s.initialAnalyzed) {
      wf7 = { id: 'wf7', text: 'Pending — รอผลประเมินรอบแรก', state: 'pending' };
    } else if (s.reportReady) {
      wf7 = { id: 'wf7', text: `Done — Report Ready (${s.reassessmentAnalyzed ? 'With Reassessment' : 'Pending Reassessment'})`, state: 'done' };
    } else {
      wf7 = { id: 'wf7', text: 'Available — พร้อมสร้างรายงาน', state: 'active' };
    }

    return [wf1, wf2, wf3, wf4, wf5, wf6, wf7];
  }

  function buildReportData(state, config) {
    const s = state || {};
    const cfg = config || getDeviceConfig(s.deviceType);
    const errors = [];
    if (!cfg) {
      errors.push('ไม่พบข้อมูลประเภทอุปกรณ์ที่รองรับ');
      return { valid: false, errors, missingFields: [] };
    }
    if (!s.initialAnalyzed) {
      errors.push('ยังไม่ได้วิเคราะห์ Initial Assessment');
    }
    const initialCheck = validateDeviceChecklist(cfg.code, s.initialResults);
    if (!initialCheck.valid) {
      errors.push(initialCheck.error || 'ผลการประเมินรอบแรกไม่ครบหรือไม่ถูกต้อง');
    }
    if (s.reassessmentAnalyzed) {
      const reCheck = validateDeviceChecklist(cfg.code, s.reassessmentResults);
      if (!reCheck.valid) {
        errors.push(`ผลการประเมินซ้ำไม่ถูกต้อง: ${reCheck.error || 'ข้อมูลไม่ครบ'}`);
      }
    }
    if (errors.length > 0) {
      return { valid: false, errors, missingFields: [] };
    }

    const refInfo = evaluateReferenceStatus(s);
    const isDemo = s.entryMode === 'demo' || Boolean(s.demoLoaded);
    const entryModeLabel = isDemo
      ? 'Educational Demo Mode — Simulated Case'
      : 'Manual Demo Entry — User/Assessor Entered (not independently verified)';
    const initialSource = s.initialSource || entryModeLabel;

    const missingFields = [];
    if (!String(s.caseId || '').trim()) missingFields.push('Case ID');
    if (!String(s.productName || '').trim()) missingFields.push('Product Name');
    if (!String(s.manufacturer || '').trim()) missingFields.push('Manufacturer');
    if (!String(s.model || '').trim()) missingFields.push('Device Model');
    if (refInfo.status === REFERENCE_STATUS.MISSING || refInfo.status === REFERENCE_STATUS.PENDING) {
      if (!String(s.referenceTitle || '').trim()) missingFields.push('Reference Title');
      if (!String(s.referenceSource || '').trim()) missingFields.push('Reference Issuer/Source');
      if (!String(s.referenceVersion || '').trim()) missingFields.push('Reference Version/Date');
    }

    const initialCounts = countStatuses(s.initialResults, cfg.items);
    const reCounts = s.reassessmentAnalyzed ? countStatuses(s.reassessmentResults, cfg.items) : null;
    const initialRows = cfg.items.map(item => ({
      id: item.id,
      title: item.title,
      status: normalizeObservedValue((s.initialResults || {})[item.id])
    }));
    const reassessmentRows = s.reassessmentAnalyzed
      ? cfg.items.map(item => ({
        id: item.id,
        title: item.title,
        status: normalizeObservedValue((s.reassessmentResults || {})[item.id])
      }))
      : [];

    let coaching;
    if (s.coachingGenerated) {
      const plan = createCoachingPlan(s.initialResults, cfg.items);
      coaching = {
        generated: true,
        statusText: 'สร้าง Coaching Summary แล้ว',
        incorrect: plan.incorrect,
        notObserved: plan.notObserved
      };
    } else {
      coaching = {
        generated: false,
        statusText: 'ยังไม่ได้สร้าง Coaching Summary — กด “สร้าง Coaching Summary” เพื่อสรุปประเด็นที่ต้องทบทวนและรายการ Not observed',
        incorrect: [],
        notObserved: []
      };
    }

    const hasReassessment = Boolean(s.reassessmentAnalyzed && reCounts);
    const reassessmentStatus = hasReassessment ? 'Completed' : 'Pending Reassessment';
    const observationLabel = hasReassessment
      ? (s.reassessmentSource || 'Manual Demo Entry — not verified')
      : 'Pending Reassessment — ยังไม่มีผลประเมินซ้ำ';
    const comparison = hasReassessment ? compareResults(s.initialResults, s.reassessmentResults, cfg.items) : [];

    const limitations = [
      isDemo
        ? 'ข้อมูลรอบแรกมาจาก Educational Demo Preset (ข้อมูลจำลองเพื่อการทดสอบ)'
        : 'ข้อมูลรอบแรกมาจากการกรอกด้วยตนเองในโหมด Manual Demo Entry (ยังไม่ผ่านการตรวจสอบอิสระ)',
      'Checklist เป็น Educational Placeholder แยกตามประเภทอุปกรณ์ ไม่ใช่เกณฑ์เฉพาะผลิตภัณฑ์ที่ผ่านการรับรองทางคลินิก',
      `${refInfo.status}: ${refInfo.detail}`,
      'ระบบไม่ได้สังเกตผู้ใช้ผ่านกล้องหรือไมโครโฟน ผลมาจากข้อมูลที่ผู้ประเมินป้อนเท่านั้น',
      'รายงานนี้ไม่ใช่การวินิจฉัย การสั่งยา การปรับขนาดยา หรือการรับรองผลทางคลินิก และต้องให้เภสัชกรตรวจทานก่อนนำไปใช้จริง'
    ];
    if (hasReassessment) {
      limitations.push(`ผล Reassessment (${observationLabel}) ใช้เพื่อการฝึกทักษะในโหมด Demo ไม่ใช่ผลผู้ป่วยจริง`);
    }

    return {
      valid: true,
      errors: [],
      caseId: String(s.caseId || '').trim() || 'ยังไม่ได้ระบุ',
      mode: 'Educational Demo Mode',
      entryMode: isDemo ? 'demo' : 'manual',
      entryModeLabel,
      initialSource,
      deviceType: cfg.code,
      deviceName: cfg.label,
      subtype: cfg.subtypes.find(item => item.value === s.subtype)?.label || s.subtype || 'ไม่ระบุ',
      productName: String(s.productName || '').trim() || 'ไม่ระบุ',
      manufacturer: String(s.manufacturer || '').trim() || 'ไม่ระบุ',
      model: String(s.model || '').trim() || 'ไม่ระบุ',
      pharmacistVerified: Boolean(s.pharmacistVerified),
      referenceStatus: refInfo.status,
      referencePillClass: refInfo.pillClass,
      referenceDetail: refInfo.detail,
      referenceTitle: String(s.referenceTitle || '').trim() || 'ไม่ระบุ',
      referenceSource: String(s.referenceSource || '').trim() || 'ไม่ระบุ',
      referenceVersion: String(s.referenceVersion || '').trim() || 'ไม่ระบุ',
      checklistSource: 'Device-specific Educational Placeholder — ไม่ใช่ Checklist ที่ผ่านการรับรองทางคลินิก',
      missingFields,
      initialCounts,
      reassessmentStatus,
      reassessmentCounts: reCounts,
      initialRows,
      reassessmentRows,
      comparison,
      observationLabel,
      coaching,
      limitations
    };
  }

  function formatReportText(report) {
    if (!report || !report.valid) {
      const errs = (report && report.errors && report.errors.length) ? report.errors.join('; ') : 'ข้อมูลยังไม่พร้อมสำหรับสร้างรายงาน';
      return `INHALERCOACH MULTI-DEVICE — REPORT NOT READY\nเหตุผล: ${errs}`;
    }
    const lines = [
      'INHALERCOACH MULTI-DEVICE — EDUCATIONAL DEMO REPORT',
      'คำเตือน: ข้อมูลเพื่อการศึกษาและทดสอบ Workflow เท่านั้น ไม่ใช่รายงานผู้ป่วยจริง',
      '',
      '1. Case Information',
      `Case ID: ${report.caseId}`,
      `Mode: ${report.mode}`,
      `Entry mode: ${report.entryModeLabel}`,
      `Device: ${report.deviceName}`,
      `Subtype: ${report.subtype}`,
      `Product: ${report.productName}`,
      `Manufacturer: ${report.manufacturer}`,
      `Model: ${report.model}`,
      `Pharmacist device check: ${report.pharmacistVerified ? 'บันทึกการตรวจฉลากแล้ว (Demo)' : 'ยังไม่บันทึกการตรวจฉลาก'}`,
      `Missing metadata: ${report.missingFields.length ? report.missingFields.join(', ') : 'ไม่มี'}`,
      '',
      '2. Device and Reference Status',
      `Reference status: ${report.referenceStatus}`,
      `Reference detail: ${report.referenceDetail}`,
      `Reference title: ${report.referenceTitle} | Source: ${report.referenceSource} | Version: ${report.referenceVersion}`,
      `Checklist source: ${report.checklistSource}`,
      '',
      '3. Initial Assessment',
      `Source: ${report.initialSource}`,
      `Correct: ${report.initialCounts.correct} | Incorrect: ${report.initialCounts.incorrect} | Not observed: ${report.initialCounts.notObserved} | Incomplete: ${report.initialCounts.incomplete}`,
      ...report.initialRows.map((row, i) => `${i + 1}. ${row.title} [${row.id}]: ${statusText(row.status)}`),
      '',
      '4. Coaching Summary',
      `Status: ${report.coaching.statusText}`
    ];
    if (report.coaching.generated) {
      if (report.coaching.incorrect.length) {
        report.coaching.incorrect.forEach(x => lines.push(`Incorrect — ${x.title}: ${x.message}`));
      } else {
        lines.push('Incorrect: ไม่มีรายการที่บันทึกว่า Incorrect ในรอบนี้');
      }
      if (report.coaching.notObserved.length) {
        report.coaching.notObserved.forEach(x => lines.push(`Not observed — ${x.title}: ${x.message}`));
      } else {
        lines.push('Not observed: ไม่มีรายการ Not observed ในรอบนี้');
      }
    }
    lines.push('', '5. Reassessment Status', `Status: ${report.reassessmentStatus}`);
    if (report.reassessmentStatus === 'Completed' && report.reassessmentCounts) {
      lines.push(`Source: ${report.observationLabel}`);
      lines.push(`Correct: ${report.reassessmentCounts.correct} | Incorrect: ${report.reassessmentCounts.incorrect} | Not observed: ${report.reassessmentCounts.notObserved} | Incomplete: ${report.reassessmentCounts.incomplete}`);
      lines.push('', '6. Pre/Post Comparison');
      report.comparison.forEach((row, i) => {
        lines.push(`${i + 1}. ${row.title} [${row.id}]: ${statusText(row.initial)} -> ${statusText(row.reassessment)}`);
      });
    } else {
      lines.push('Pending Reassessment — ยังไม่มีผลประเมินซ้ำ (ยังไม่มีการเปรียบเทียบผลรอบแรกและรอบซ้ำ)');
    }
    const limitSection = report.reassessmentStatus === 'Completed' ? '7' : '6';
    lines.push('', `${limitSection}. Report Limitations`, ...report.limitations.map(item => `- ${item}`));
    return lines.join('\n');
  }

  function renderReportHtml(report) {
    if (!report || !report.valid) {
      const errs = (report && report.errors && report.errors.length) ? report.errors.map(e => `<li>${escapeHtml(e)}</li>`).join('') : '<li>ข้อมูลยังไม่พร้อมสำหรับสร้างรายงาน</li>';
      return `<div class="notice notice-demo"><strong>ไม่สามารถสร้างรายงานได้</strong><ul>${errs}</ul></div>`;
    }
    const statusPill = report.reassessmentStatus === 'Completed'
      ? `<span class="status-pill warning">${escapeHtml(report.observationLabel)}</span>`
      : '<span class="status-pill warning">Pending Reassessment</span>';
    const initialRowsHtml = report.initialRows
      .map((row, i) => `<tr><td>${i + 1}. ${escapeHtml(row.title)} <small>[${escapeHtml(row.id)}]</small></td><td>${escapeHtml(statusText(row.status))}</td></tr>`)
      .join('');
    let coachingHtml = `<p>${escapeHtml(report.coaching.statusText)}</p>`;
    if (report.coaching.generated) {
      const incHtml = report.coaching.incorrect.length
        ? report.coaching.incorrect.map(x => `<p>Incorrect — <strong>${escapeHtml(x.title)}</strong>: ${escapeHtml(x.message)}</p>`).join('')
        : '<p>Incorrect: ไม่มีรายการที่บันทึกว่า Incorrect ในรอบนี้</p>';
      const notObsHtml = report.coaching.notObserved.length
        ? report.coaching.notObserved.map(x => `<p>Not observed — <strong>${escapeHtml(x.title)}</strong>: ${escapeHtml(x.message)}</p>`).join('')
        : '<p>Not observed: ไม่มีรายการ Not observed ในรอบนี้</p>';
      coachingHtml += incHtml + notObsHtml;
    }
    const reassessmentHtml = report.reassessmentStatus === 'Completed' && report.reassessmentCounts
      ? `<p>Status: <strong>${escapeHtml(report.reassessmentStatus)}</strong> · Source: ${escapeHtml(report.observationLabel)}</p>
         <p>Correct: <strong>${report.reassessmentCounts.correct}</strong> · Incorrect: <strong>${report.reassessmentCounts.incorrect}</strong> · Not observed: <strong>${report.reassessmentCounts.notObserved}</strong> · Incomplete: <strong>${report.reassessmentCounts.incomplete}</strong></p>`
      : '<p><strong>Pending Reassessment</strong> — ยังไม่มีผลประเมินซ้ำ (ยังไม่มีการเปรียบเทียบผลรอบแรกและรอบซ้ำ)</p>';
    const comparisonHtml = report.reassessmentStatus === 'Completed'
      ? `<div class="report-section"><h4>6. Pre/Post Comparison — ${escapeHtml(report.observationLabel)}</h4><table class="report-table"><thead><tr><th>รายการ</th><th>Initial</th><th>Reassessment</th></tr></thead><tbody>${report.comparison.map((row, i) => `<tr><td>${i + 1}. ${escapeHtml(row.title)} <small>[${escapeHtml(row.id)}]</small></td><td>${escapeHtml(statusText(row.initial))}</td><td>${escapeHtml(statusText(row.reassessment))}</td></tr>`).join('')}</tbody></table></div>`
      : '';
    const limitSection = report.reassessmentStatus === 'Completed' ? '7' : '6';
    const missingText = report.missingFields.length ? report.missingFields.join(', ') : 'ไม่มี';
    return `
      <div class="report-title"><div><h3>InhalerCoach — รายงานสรุปสำหรับเภสัชกร</h3><small>Case: ${escapeHtml(report.caseId)} · ${escapeHtml(report.deviceName)} · ${escapeHtml(report.entryModeLabel)}</small></div>${statusPill}</div>
      <div class="report-section"><h4>1. Case Information</h4><p>โหมด: ${escapeHtml(report.mode)} · Entry mode: ${escapeHtml(report.entryModeLabel)}</p><p>Product: ${escapeHtml(report.productName)} · Manufacturer: ${escapeHtml(report.manufacturer)} · Model: ${escapeHtml(report.model)} · Subtype: ${escapeHtml(report.subtype)}</p><p>Pharmacist device check: ${escapeHtml(report.pharmacistVerified ? 'บันทึกการตรวจฉลากแล้ว (Demo)' : 'ยังไม่บันทึกการตรวจฉลาก')} · Missing metadata: ${escapeHtml(missingText)}</p></div>
      <div class="report-section"><h4>2. Device and Reference Status</h4><p>Reference status: <span class="status-pill ${escapeHtml(report.referencePillClass)}">${escapeHtml(report.referenceStatus)}</span></p><p>${escapeHtml(report.referenceDetail)}</p><p>Title: ${escapeHtml(report.referenceTitle)} · Source: ${escapeHtml(report.referenceSource)} · Version: ${escapeHtml(report.referenceVersion)}</p><p>Checklist: ${escapeHtml(report.checklistSource)}</p></div>
      <div class="report-section"><h4>3. Initial Assessment</h4><p>Source: ${escapeHtml(report.initialSource)}</p><p>Correct: <strong>${report.initialCounts.correct}</strong> · Incorrect: <strong>${report.initialCounts.incorrect}</strong> · Not observed: <strong>${report.initialCounts.notObserved}</strong> · Incomplete: <strong>${report.initialCounts.incomplete}</strong></p><table class="report-table"><thead><tr><th>รายการประเมิน</th><th>ผลรอบแรก</th></tr></thead><tbody>${initialRowsHtml}</tbody></table></div>
      <div class="report-section"><h4>4. Coaching Summary</h4>${coachingHtml}</div>
      <div class="report-section"><h4>5. Reassessment Status</h4>${reassessmentHtml}</div>
      ${comparisonHtml}
      <div class="report-section"><h4>${limitSection}. Report Limitations</h4><ul>${report.limitations.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>`;
  }

  const api = {
    STATUS,
    REFERENCE_STATUS,
    DEVICE_CONFIGS,
    DEMO_PRESETS,
    escapeHtml,
    normalizeObservedValue,
    statusText,
    getDeviceConfig,
    countStatuses,
    createDemoCase,
    evaluateReferenceStatus,
    validateResults,
    validateDeviceChecklist,
    createCoachingPlan,
    compareResults,
    computeWorkflowStates,
    buildReportData,
    formatReportText,
    renderReportHtml
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.InhalerCoachCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
