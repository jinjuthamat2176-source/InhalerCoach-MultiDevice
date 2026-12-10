# InhalerCoach Multi-Device

**AI Agent ต้นแบบช่วยเภสัชกรจัดระเบียบการประเมินเทคนิคการใช้อุปกรณ์นำส่งยาทางการหายใจ 4 ประเภท**

รองรับ MDI, DPI, SMI และ Nebulizer ในรูปแบบ Educational Demo Mode โดยแต่ละประเภทมี Device-specific Placeholder Checklist ของตนเอง

> **ข้อจำกัดสำคัญ:** นี่คือโปรโตไทป์เพื่อการศึกษาและทดสอบ workflow ไม่ใช่เครื่องมือทางคลินิก Checklist ในโปรเจกต์ยังไม่ผ่านการตรวจสอบหรือรับรองจากผู้เชี่ยวชาญ ไม่มีฐานข้อมูลผลิตภัณฑ์/API ผู้ผลิต และไม่มีความสามารถสังเกตผู้ใช้ผ่านกล้องหรือไมโครโฟน ห้ามใช้ Placeholder เป็นคำแนะนำวิธีใช้อุปกรณ์จริง

## เริ่มใช้งานบน Mac

1. แตกไฟล์ ZIP ไปยังโฟลเดอร์ที่ต้องการ เช่น `Documents/InhalerCoach-MultiDevice`.
2. เปิด Google Antigravity แล้วเลือก **Open Folder** จากนั้นเลือกโฟลเดอร์ `InhalerCoach-MultiDevice`.
3. ตรวจสอบว่ามี `AGENTS.md` ที่รากโปรเจกต์และ `.agents/skills/`.
4. เปิด `ANTIGRAVITY_START_HERE.md` และนำ Prompt เริ่มต้นไปวางใน Agent Chat.
5. หากต้องการทดลองเว็บ ให้ดับเบิลคลิก `start-mac.command`. หาก macOS เตือน ให้ตรวจสอบเนื้อหาไฟล์ก่อน และใช้ Finder Control-click → Open เฉพาะเมื่อมั่นใจว่าเป็นไฟล์จากโปรเจกต์นี้.
6. หากมี Python 3 ที่ใช้งานได้ สคริปต์จะใช้ Python HTTP server; หากไม่มีจะลอง Ruby WEBrick. ทั้งสองแบบ bind เฉพาะ `127.0.0.1` และเสิร์ฟเฉพาะ `app/`.
7. หากเปิดเซิร์ฟเวอร์ไม่ได้ ให้เปิด `app/index.html` ด้วย Safari หรือ Chrome โดยตรง.

คู่มือ Mac: `README_MAC_TH.md`

## เปิดใช้งานโดยไม่ใช้ Antigravity

เปิดไฟล์ `app/index.html` ใน Safari/Chrome ได้โดยตรง (เว็บแอปไม่มี dependency ภายนอกที่ต้องติดตั้ง) หรือใช้ local server เพื่อประสบการณ์ที่สม่ำเสมอ

## ความสามารถในโปรโตไทป์

- เลือก MDI, DPI, SMI หรือ Nebulizer.
- เปลี่ยน subtype ตามตระกูลอุปกรณ์.
- โหลด Demo case แยกตามอุปกรณ์: `DEMO-MDI-001`, `DEMO-DPI-001`, `DEMO-SMI-001`, `DEMO-NEBULIZER-001`.
- แสดง Checklist แยกตามประเภทและใช้ item IDs ไม่ซ้ำกันข้ามประเภท.
- บันทึกผล `Correct`, `Incorrect`, `Not observed`.
- วิเคราะห์ Initial Assessment, สร้าง Coaching Summary และทำ Simulated Reassessment.
- สร้าง Pre/Post Comparison เมื่อมีผล Reassessment.
- คัดลอก ดาวน์โหลด `.txt` และพิมพ์รายงาน.
- ไม่ส่งข้อมูลไปยังเซิร์ฟเวอร์ภายนอก และไม่มีการจัดเก็บข้อมูลผู้ป่วยจริง.

## โครงสร้างโปรเจกต์

```text
InhalerCoach-MultiDevice/
├── AGENTS.md
├── ANTIGRAVITY_START_HERE.md
├── README_TH.md
├── README_MAC_TH.md
├── start-mac.command
├── app/
│   ├── index.html
│   ├── styles.css
│   ├── core.js
│   └── app.js
├── .agents/skills/          # Skills ที่ Antigravity โหลด
├── skills/                  # สำเนาสำหรับอ่าน/ส่งงาน ต้อง sync กับ .agents/skills
├── tools/                   # Tool specifications
├── references/              # Reference policy + blank intake template
├── docs/                    # Workflow, Architecture, assignment guide, test plan
├── tests/                   # Automated core tests
└── scripts/                 # Project verification
```

## ทดสอบโปรเจกต์

ต้องมี Node.js สำหรับ automated tests:

```bash
node --check app/core.js
node --check app/app.js
node tests/core.test.js
bash scripts/verify-project.sh
```

ผลทดสอบที่คาดหวัง: `All core tests passed` และ `Project structure verification passed`.

## ข้อจำกัดที่ยังมี

- ไม่มีการเชื่อมต่อฐานข้อมูลยา เอกสารผู้ผลิต หรือ API ภายนอก.
- ช่องอ้างอิงเป็น manual entry เท่านั้น; การกรอกข้อมูลไม่ได้ยืนยันความถูกต้องของเอกสาร.
- Placeholder checklists เป็นตัวอย่างสำหรับ UI/Workflow ไม่ใช่ clinical checklist.
- Reassessment แบบ Simulated เป็นข้อมูลจำลองเท่านั้น.
- ยังไม่มีระบบ login, backend, database หรือบันทึกเคสถาวร.
- ต้องทำ Browser Acceptance Test ด้วยตนเองบน Safari/Chrome.

## เอกสารหลัก

- `docs/WORKFLOW_TH.md`
- `docs/ARCHITECTURE.mmd`
- `docs/DEVICE_MATRIX_TH.md`
- `docs/ASSIGNMENT_ANSWERS_TH.md`
- `docs/TEST_PLAN_TH.md`
- `references/REFERENCE_POLICY_TH.md`

## Antigravity documentation

- Rules: https://antigravity.google/docs/rules-workflows/
- Skills: https://antigravity.google/docs/skills/
- Customization discovery: https://antigravity.google/docs/customization-discovery/
