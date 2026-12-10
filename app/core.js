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

  // Expanded educational guidance. Confirm all model-specific steps against the
  // exact manufacturer's instructions before using this as a clinical checklist.
  const ITEM_DETAILS = {
    mdi_device_identity: ['ชื่ออุปกรณ์/ตัวยา/ความแรง/รุ่น และชนิดที่ระบุบนฉลากตรงกับรายการที่นำมาประเมินหรือไม่', 'ระบุชื่อและรุ่นจากฉลากได้ตรงกัน และมีเอกสารอ้างอิงของรุ่นนั้น', 'ระบุชนิดหรือรุ่นจากรูปลักษณ์เพียงอย่างเดียว หรือข้อมูลฉลากไม่ตรงกัน', 'Correct เมื่อยืนยันข้อมูลจากฉลากได้; Incorrect เมื่อข้อมูลขัดแย้ง; Not observed เมื่อไม่มีฉลาก/ไม่ได้ตรวจ'],
    mdi_device_condition: ['สภาพตัวอุปกรณ์ ฝาครอบ ปากสูด และตัวนับ (ถ้ามี) ตามรายการตรวจของผู้ผลิต', 'อุปกรณ์อยู่ในสภาพสมบูรณ์ สะอาด และไม่มีความเสียหายที่เห็นได้', 'พบรอยแตก ชิ้นส่วนหลวม อุดตัน หรือสภาพผิดปกติที่อาจกระทบการใช้', 'Correct เมื่อไม่พบความผิดปกติที่สังเกตได้; Incorrect เมื่อพบความเสียหาย; Not observed เมื่อไม่ได้ตรวจ'],
    mdi_preparation: ['ผู้ใช้เตรียมอุปกรณ์ตามลำดับที่ระบุในคู่มือของรุ่น รวมถึงการเขย่าหรือการเตรียมเฉพาะรุ่นเมื่อมีข้อกำหนด', 'ทำขั้นตอนเตรียมที่คู่มือรุ่นนั้นกำหนดครบถ้วน', 'ข้ามขั้นตอนเตรียมที่จำเป็น หรือทำขั้นตอนที่ไม่ตรงกับรุ่น', 'ตัดสินจากคู่มือของรุ่นที่ยืนยันแล้วเท่านั้น; หากไม่ทราบรุ่นให้ Not observed'],
    mdi_accessory: ['การเลือกและประกอบ Spacer/อุปกรณ์เสริม (ถ้ามี) ตามความเข้ากันได้และคู่มือ', 'ใช้อุปกรณ์เสริมที่เข้ากันได้และประกอบแน่นถูกต้องตามคู่มือ', 'ใช้อุปกรณ์เสริมไม่เข้ากัน ประกอบไม่แน่น หรือใช้ทั้งที่ไม่ได้ระบุ', 'Correct เมื่ออุปกรณ์เสริมตรงรุ่นและติดตั้งถูกต้อง; Not observed หากไม่มี/ไม่ได้ใช้'],
    mdi_positioning: ['การเปิดฝาครอบ การวางปากสูด และการจัดแนวอุปกรณ์ก่อนสูด', 'จัดตำแหน่งตามคู่มือ โดยไม่บังช่องเปิดหรือทำให้ปากสูดสัมผัสสิ่งสกปรก', 'วางอุปกรณ์ผิดทิศ ปิดกั้นช่องเปิด หรือมีสิ่งกีดขวางปากสูด', 'ประเมินจากการสาธิตเทียบคู่มือรุ่น; ไม่เห็นขั้นตอนให้ Not observed'],
    mdi_coordination: ['การประสานการกดปล่อยยากับการสูดเข้าตามรูปแบบที่คู่มือของผลิตภัณฑ์กำหนด', 'ทำจังหวะการปล่อยยาและการสูดเข้าประสานกันตามคู่มือ', 'กดพ่นและสูดไม่สัมพันธ์กัน หรือไม่ทำตามรูปแบบการหายใจที่กำหนด', 'Correct เมื่อสาธิตได้ตามคู่มือ; Incorrect เมื่อสังเกตความคลาดเคลื่อน; Not observed เมื่อไม่ได้สาธิต'],
    mdi_post_use: ['การปฏิบัติหลังสูด เช่น การกลั้นหายใจ/บ้วนปากเมื่อมีข้อบ่งใช้ ตามฉลากยาและคู่มือ', 'ทำขั้นตอนหลังใช้ที่เกี่ยวข้องกับผลิตภัณฑ์นั้นครบถ้วน', 'ละเว้นขั้นตอนหลังใช้ที่ระบุไว้ หรือทำไม่ตรงคำแนะนำ', 'ใช้คำแนะนำของผลิตภัณฑ์จริงเท่านั้น; หากไม่มีข้อมูลให้ Not observed'],
    mdi_maintenance: ['การปิดฝา การทำความสะอาด การตรวจนับยา และการเก็บรักษาตามคู่มือ', 'ดูแลและเก็บอุปกรณ์ตามข้อกำหนดของรุ่น', 'ทำความสะอาดผิดวิธี เก็บในสภาพไม่เหมาะสม หรือไม่ปิดฝาตามข้อกำหนด', 'Correct เมื่ออธิบาย/สาธิตตามคู่มือได้; Not observed เมื่อไม่ได้ประเมิน'],

    dpi_device_identity: ['ชื่อผลิตภัณฑ์ รุ่น กลไก (แคปซูล/แผง/Reservoir) และฉลากตรงกับอุปกรณ์จริงหรือไม่', 'ยืนยันรุ่นและกลไกจากฉลาก/เอกสารได้', 'เข้าใจกลไกผิดหรือใช้คำแนะนำของ DPI คนละรุ่น', 'Correct เมื่อข้อมูลตรงกัน; Incorrect เมื่อระบุผิด; Not observed เมื่อไม่มีข้อมูล'],
    dpi_device_condition: ['ตรวจตัวอุปกรณ์ ช่องบรรจุยา/ปากสูด ฝาครอบ และตัวบอกปริมาณตามรุ่น', 'อุปกรณ์สะอาด แห้ง และไม่มีความเสียหายหรือสิ่งอุดตันที่มองเห็น', 'อุปกรณ์เปียก สกปรก แตก หรือมีสิ่งกีดขวาง', 'ประเมินจากจุดตรวจที่คู่มือกำหนด; ไม่ได้ตรวจให้ Not observed'],
    dpi_dose_mechanism: ['การเตรียม/บรรจุ/เลื่อนกลไกยาให้พร้อมใช้ตามชนิดของ DPI รุ่นนั้น', 'ทำกลไกเตรียมยาได้ครบตามคู่มือเฉพาะรุ่น', 'ข้ามขั้นตอน ใช้แคปซูลผิดช่อง หรือทำกลไกซ้ำ/ผิดลำดับ', 'ห้ามอนุมานจาก DPI รุ่นอื่น; ต้องมีคู่มือรุ่นที่ยืนยัน'],
    dpi_positioning: ['การจัดทิศทางอุปกรณ์และตำแหน่งปากสูดก่อนสูด โดยคำนึงถึงข้อห้ามของรุ่น', 'จัดอุปกรณ์ตามทิศทางที่คู่มือระบุและไม่ปิดกั้นช่องลม', 'เอียง/กลับด้านหรือจัดตำแหน่งจนกระทบกลไกหรือช่องลม', 'Correct เมื่อทำตามคู่มือรุ่น; ไม่เห็นการสาธิตให้ Not observed'],
    dpi_breathing_pattern: ['รูปแบบการหายใจเข้าและการเตรียมลมหายใจก่อนสูดตามคู่มือ DPI รุ่นนั้น', 'ปฏิบัติตามรูปแบบและแรงสูดที่คู่มือของรุ่นกำหนด', 'ใช้รูปแบบหายใจไม่ตรงกับข้อกำหนด หรือเป่าลมเข้าอุปกรณ์เมื่อคู่มือห้าม', 'ใช้เกณฑ์เฉพาะรุ่น ไม่กำหนดแรงสูดเดียวกับ DPI ทุกชนิด'],
    dpi_dose_confirmation: ['ตรวจตัวบอกปริมาณ/สถานะกลไก หรือยืนยันการทำงานตามคุณสมบัติของรุ่น', 'ตรวจสถานะได้ถูกต้องและไม่ตีความตัวบอกปริมาณเกินข้อมูลที่มี', 'อ่านตัวบอกปริมาณผิด หรือเข้าใจว่ายืนยันขนาดยาที่ได้รับทั้งที่อุปกรณ์ไม่ได้แสดงเช่นนั้น', 'Correct เมื่อแปลผลตรงคู่มือ; ไม่มีตัวบอก/ไม่ได้ตรวจให้ Not observed'],
    dpi_post_use: ['การนำอุปกรณ์ออกจากปาก ปิดฝา และขั้นตอนหลังใช้ตามคู่มือ', 'ทำขั้นตอนหลังใช้ครบตามชนิดอุปกรณ์และผลิตภัณฑ์', 'ลืมปิดฝา หรือจัดการแคปซูล/ส่วนที่ใช้แล้วไม่ตรงคู่มือ', 'พิจารณาเฉพาะขั้นตอนที่มีในรุ่นนั้น'],
    dpi_maintenance: ['การป้องกันความชื้น การทำความสะอาด และการเก็บรักษาตามข้อกำหนด DPI', 'เก็บให้แห้งและทำความสะอาดตามวิธีที่ผู้ผลิตกำหนด', 'ล้าง/ทำให้เปียกในส่วนที่คู่มือห้าม หรือเก็บในที่ชื้น', 'Correct เมื่ออธิบายวิธีตามคู่มือได้; ไม่ได้ประเมินให้ Not observed'],

    smi_device_identity: ['ชื่อผลิตภัณฑ์ รุ่น และเอกสารประจำ SMI ตรงกับอุปกรณ์จริง', 'ยืนยันรุ่นจากฉลากและเอกสารของอุปกรณ์', 'ระบุรุ่นผิดหรือใช้คำแนะนำจากอุปกรณ์ชนิดอื่น', 'Correct เมื่อยืนยันได้; Not observed เมื่อไม่มีฉลาก/เอกสาร'],
    smi_device_condition: ['ตรวจสภาพตัวเครื่อง ฝาครอบ ปากสูด และตัวบ่งชี้ตามรุ่น', 'ไม่พบความเสียหายหรือสิ่งอุดตันที่มองเห็น และชิ้นส่วนอยู่ครบ', 'พบชิ้นส่วนเสียหาย หลวม หรือมีสิ่งอุดตัน', 'ประเมินจากคู่มือรุ่น; ไม่ได้ตรวจให้ Not observed'],
    smi_preparation: ['การเตรียมกลไก/ตลับยา/การตั้งพร้อมใช้ตามข้อกำหนดของ SMI รุ่นนั้น', 'ทำขั้นตอนเตรียมตามลำดับที่คู่มือรุ่นกำหนด', 'ข้ามขั้นตอนหรือทำขั้นตอนของคนละรุ่น', 'ขั้นตอนแตกต่างกันตามรุ่น ต้องตรวจคู่มือก่อนให้คะแนน'],
    smi_positioning: ['การเปิดฝา จัดแนวปากสูด และถืออุปกรณ์ตามทิศทางที่คู่มือระบุ', 'จัดตำแหน่งถูกต้องและไม่บังช่องพ่น/ช่องลม', 'ถือผิดทิศหรือปิดกั้นช่องพ่น', 'Correct เมื่อสาธิตตามคู่มือ; ไม่ได้สังเกตให้ Not observed'],
    smi_coordination: ['การประสานการกด/ปล่อยละอองกับการเริ่มสูดเข้าตามคู่มือ', 'ประสานการทำงานของกลไกและการสูดตามลำดับที่ระบุ', 'เริ่มสูดช้าหรือเร็วเกินไปเมื่อเทียบกับกลไกตามคู่มือ', 'ใช้เกณฑ์ของ SMI รุ่นที่ยืนยันเท่านั้น'],
    smi_inhalation_pattern: ['รูปแบบการสูดเข้าและการกลั้นหายใจตามคำแนะนำของผลิตภัณฑ์', 'ทำรูปแบบการสูดตามคำแนะนำของรุ่นนั้น', 'สูดไม่ต่อเนื่องหรือไม่ทำตามรูปแบบที่คู่มือระบุ', 'ไม่กำหนดระยะเวลา/รูปแบบตายตัวหากไม่มีเอกสารอ้างอิง'],
    smi_post_use: ['การปิดฝาและขั้นตอนหลังใช้ที่ระบุในคู่มือ/ฉลากยา', 'ทำขั้นตอนหลังใช้ครบตามผลิตภัณฑ์', 'ละเว้นขั้นตอนที่จำเป็นหรือปิดอุปกรณ์ไม่ถูกต้อง', 'ประเมินเฉพาะขั้นตอนที่ใช้กับรุ่นนั้น'],
    smi_maintenance: ['การทำความสะอาด การดูแลหัวพ่น/ปากสูด และการเก็บรักษาตามคู่มือ', 'ทำความสะอาดและเก็บรักษาตามข้อกำหนดของผู้ผลิต', 'ทำความสะอาดผิดวิธีหรือเก็บไม่เหมาะสม', 'หากไม่ได้สังเกตหรือไม่มีคู่มือให้ Not observed'],

    neb_device_identity: ['ชนิดเครื่อง (Jet/Mesh/Ultrasonic) ยี่ห้อ รุ่น และคู่มือประจำเครื่อง', 'ยืนยันชนิดและรุ่นจากฉลาก/เอกสาร', 'ระบุชนิดเครื่องผิดหรือใช้ข้อกำหนดข้ามประเภท', 'Correct เมื่อข้อมูลตรงกัน; Not observed เมื่อไม่พบข้อมูล'],
    neb_components: ['ความครบถ้วนและสภาพของส่วนประกอบตามรายการผู้ผลิต เช่น ชุดพ่น สาย และอุปกรณ์สัมผัส', 'ส่วนประกอบครบและเข้ากันได้ตามคู่มือรุ่น', 'ขาดชิ้นส่วน ใช้ชิ้นส่วนไม่เข้ากัน หรือพบความเสียหาย', 'ใช้รายการส่วนประกอบของเครื่องรุ่นนั้นเท่านั้น'],
    neb_solution_handling: ['การตรวจสอบยา/สารละลาย ฉลาก คำสั่งใช้ และการจัดการตามคำสั่งที่ได้รับ', 'ตรวจสอบชื่อยาและคำสั่งที่ได้รับก่อนเตรียม โดยไม่เปลี่ยนแปลงขนาดหรือชนิดยาเอง', 'ใช้ยาไม่ตรงคำสั่ง ฉลากไม่ตรง หรือมีการปรับยาเอง', 'ไม่ประเมินขนาดยาใน Prototype; หากไม่มีคำสั่งยืนยันให้ Not observed'],
    neb_interface: ['การเลือกและประกอบหน้ากาก/ปากสูดหรืออุปกรณ์สัมผัสตามผู้ใช้และคู่มือ', 'เลือกชนิดที่กำหนดและประกอบแน่นพอดีตามคู่มือ', 'เลือกอุปกรณ์ไม่เหมาะสมหรือประกอบไม่ถูกต้อง', 'พิจารณาตามคำสั่งผู้รักษาและคู่มือเครื่อง'],
    neb_operation: ['การเริ่ม/หยุดเครื่องและการตั้งค่าที่จำเป็นตามคู่มือเฉพาะรุ่น', 'ใช้งานตามลำดับและค่าที่ผู้ผลิต/ผู้สั่งใช้กำหนด', 'เปลี่ยนค่าหรือดัดแปลงการใช้งานโดยไม่มีคำสั่ง', 'ไม่ระบุค่าตั้งเครื่องใน Prototype; ต้องอ้างอิงคู่มือรุ่น'],
    neb_session_observation: ['สังเกตการทำงานของเครื่อง ความต่อเนื่องของละออง และความสบาย/ความร่วมมือของผู้ใช้', 'สังเกตและแจ้งความผิดปกติตามแนวทางของหน่วยงาน', 'ไม่สังเกตความผิดปกติที่เห็นได้หรือฝืนใช้งานเมื่อเครื่องทำงานผิดปกติ', 'บันทึกเฉพาะสิ่งที่เห็นจริง; ไม่ได้สังเกตให้ Not observed'],
    neb_post_use: ['การปิดเครื่อง ถอดส่วนประกอบ และจัดการอุปกรณ์/ยาคงเหลือตามคู่มือ', 'ทำขั้นตอนหลังใช้ครบและจัดการส่วนประกอบตามข้อกำหนด', 'ละเว้นขั้นตอนหรือจัดการยา/อุปกรณ์ไม่ตรงคู่มือ', 'ขั้นตอนขึ้นกับชนิดเครื่องและคำสั่งยา'],
    neb_cleaning_storage: ['การล้าง/ฆ่าเชื้อ/ทำให้แห้ง และเก็บชิ้นส่วนตามความถี่และวิธีของผู้ผลิต', 'ทำความสะอาดและเก็บรักษาตามคู่มือและนโยบายหน่วยงาน', 'ใช้วิธี/สารทำความสะอาดไม่เหมาะสม หรือเก็บขณะยังเปียกเมื่อคู่มือกำหนดให้แห้ง', 'ใช้คู่มือรุ่นจริงและนโยบายหน่วยงานเป็นเกณฑ์']
  };

  // Normalize tuple declarations into named records used by the UI and workflow.
  Object.values(DEVICE_CONFIGS).forEach(config => {
    config.items = config.items.map(([id, title, note]) => {
      const detail = ITEM_DETAILS[id] || ['', '', '', ''];
      return { id, title, note, observe: detail[0], correctTechnique: detail[1], commonMistakes: detail[2], criteria: detail[3] };
    });
  });

  const DEMO_PRESETS = Object.freeze({
    MDI: ['correct', 'correct', 'correct', 'correct', 'correct', 'incorrect', 'correct', 'not_observed'],
    DPI: ['correct', 'correct', 'incorrect', 'correct', 'incorrect', 'correct', 'correct', 'not_observed'],
    SMI: ['correct', 'correct', 'not_observed', 'correct', 'correct', 'incorrect', 'correct', 'not_observed'],
    NEBULIZER: ['correct', 'correct', 'correct', 'correct', 'incorrect', 'correct', 'correct', 'not_observed']
  });

  const DEVICE_DEMO_NAMES = Object.freeze({
    MDI: 'Demo MDI', DPI: 'Demo DPI', SMI: 'Demo SMI', NEBULIZER: 'Demo Nebulizer'
  });

  function getDeviceConfig(type) {
    return DEVICE_CONFIGS[type] || null;
  }

  function countStatuses(results, items) {
    const validIds = new Set(items.map(item => item.id));
    const values = Object.entries(results || {}).filter(([id]) => validIds.has(id)).map(([, value]) => value);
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
    const preset = DEMO_PRESETS[type];
    const results = {};
    config.items.forEach((item, index) => { results[item.id] = preset[index]; });
    return {
      caseId: `DEMO-${type}-001`,
      mode: 'Educational Demo Mode',
      deviceType: type,
      productName: DEVICE_DEMO_NAMES[type],
      manufacturer: 'ไม่ระบุ (ข้อมูลจำลอง)',
      model: 'รุ่นจำลอง — ไม่ใช่ผลิตภัณฑ์จริง',
      subtype: config.subtypes[0].value,
      referenceTitle: '',
      referenceSource: '',
      referenceVersion: '',
      referenceStatus: 'Reference Missing',
      pharmacistVerified: false,
      initialResults: results
    };
  }

  function validateResults(results, items) {
    const missing = [];
    const invalid = [];
    items.forEach(item => {
      if (!Object.prototype.hasOwnProperty.call(results || {}, item.id)) missing.push(item.id);
      else if (![STATUS.CORRECT, STATUS.INCORRECT, STATUS.NOT_OBSERVED].includes(results[item.id])) invalid.push(item.id);
    });
    return { valid: missing.length === 0 && invalid.length === 0, missing, invalid };
  }

  function createCoachingPlan(results, items) {
    const incorrect = items.filter(item => results[item.id] === STATUS.INCORRECT);
    const notObserved = items.filter(item => results[item.id] === STATUS.NOT_OBSERVED);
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
    return items.map(item => ({
      id: item.id,
      title: item.title,
      initial: before[item.id] || 'not_observed',
      reassessment: after[item.id] || 'not_observed',
      changed: (before[item.id] || 'not_observed') !== (after[item.id] || 'not_observed')
    }));
  }

  function buildReportData(state, config) {
    const initialCounts = state.initialAnalyzed ? countStatuses(state.initialResults, config.items) : null;
    const reCounts = state.reassessmentAnalyzed ? countStatuses(state.reassessmentResults, config.items) : null;
    return {
      caseId: state.caseId || 'ยังไม่ได้ระบุ',
      mode: 'Educational Demo Mode',
      deviceType: config.code,
      deviceName: config.label,
      subtype: config.subtypes.find(item => item.value === state.subtype)?.label || state.subtype || 'ไม่ระบุ',
      productName: state.productName || 'ไม่ระบุ',
      manufacturer: state.manufacturer || 'ไม่ระบุ',
      model: state.model || 'ไม่ระบุ',
      referenceStatus: state.referenceStatus || 'Reference Missing',
      checklistSource: 'Device-specific Educational Placeholder — ไม่ใช่ Checklist ที่ผ่านการรับรองทางคลินิก',
      initialCounts,
      reassessmentCounts: reCounts,
      initialRows: state.initialAnalyzed ? config.items.map(item => ({ id: item.id, title: item.title, status: state.initialResults[item.id] })) : [],
      reassessmentRows: state.reassessmentAnalyzed ? config.items.map(item => ({ id: item.id, title: item.title, status: state.reassessmentResults[item.id] })) : [],
      comparison: state.reassessmentAnalyzed ? compareResults(state.initialResults, state.reassessmentResults, config.items) : [],
      observationLabel: state.reassessmentSource || 'ยังไม่มีผลการประเมินซ้ำ',
      limitations: [
        'ข้อมูลทั้งหมดอยู่ใน Educational Demo Mode และเป็นข้อมูลจำลอง',
        'Checklist เป็น Placeholder แยกตามประเภทอุปกรณ์ ไม่ใช่เกณฑ์เฉพาะผลิตภัณฑ์ที่ผ่านการตรวจสอบ',
        'Reference Missing: ไม่มีการเชื่อมต่อฐานข้อมูลผู้ผลิตหรือแหล่งอ้างอิงภายนอก',
        'ระบบไม่ได้สังเกตผู้ใช้ผ่านกล้องหรือไมโครโฟน ผลมาจากข้อมูลที่ผู้ใช้ป้อน',
        'รายงานนี้ไม่ใช่การวินิจฉัย การสั่งยา การปรับขนาดยา หรือการรับรองผลทางคลินิก'
      ]
    };
  }

  const api = {
    STATUS,
    DEVICE_CONFIGS,
    DEMO_PRESETS,
    getDeviceConfig,
    countStatuses,
    createDemoCase,
    validateResults,
    createCoachingPlan,
    compareResults,
    buildReportData
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.InhalerCoachCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
