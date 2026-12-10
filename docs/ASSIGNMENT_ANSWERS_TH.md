# แนวทางคำตอบ Take-home Assignment — InhalerCoach Multi-Device

เอกสารนี้เป็นร่างประกอบการเรียนที่สอดคล้องกับโปรเจกต์ต้นแบบ นักศึกษาควรอ่าน ทำความเข้าใจ และปรับถ้อยคำให้ตรงกับการพัฒนาและการทดลองที่ทำจริง ห้ามระบุว่ามีการเชื่อมต่อฐานข้อมูลหรือทดสอบผู้ป่วยจริงหากไม่ได้ดำเนินการ

## 1. Problems, Objectives และ Agent-name

### 1.1 Problems
ผู้ใช้และผู้ป่วยอาจมีความเข้าใจหรือทักษะการใช้อุปกรณ์นำส่งยาทางการหายใจไม่ครบถ้วน ขณะที่อุปกรณ์แต่ละประเภท เช่น MDI, DPI, SMI และ Nebulizer มีรูปแบบและคู่มือเฉพาะรุ่น การใช้ Checklist เดียวกันกับทุกอุปกรณ์อาจทำให้การประเมินไม่ตรงกับอุปกรณ์จริง นอกจากนี้ ผลการสังเกตอาจถูกบันทึกไม่เป็นระบบ และอาจสับสนระหว่างขั้นตอนที่ทำไม่ถูกต้องกับขั้นตอนที่ยังไม่ได้สังเกต

### 1.2 Objectives
1. ช่วยจำแนกและบันทึกข้อมูลอุปกรณ์ 4 ประเภท ได้แก่ MDI, DPI, SMI และ Nebulizer.
2. ช่วยจับคู่ข้อมูลเอกสารอ้างอิงกับผลิตภัณฑ์และรุ่นที่แน่นอน.
3. ใช้ Checklist แยกตามประเภทอุปกรณ์เพื่อจัดระเบียบผลการสังเกต.
4. สรุป Correct, Incorrect และ Not observed แยกจากกัน.
5. จัดเตรียมข้อความสนับสนุนการสอนและการประเมินซ้ำภายใต้การดูแลของเภสัชกร.
6. สร้างรายงานที่แสดงแหล่งข้อมูล สถานะการประเมิน และข้อจำกัดอย่างชัดเจน.

### 1.3 Agent-name
**InhalerCoach Multi-Device Agent** — AI Agent ต้นแบบช่วยเภสัชกรจัดระเบียบการประเมินเทคนิคการใช้อุปกรณ์นำส่งยาทางการหายใจ

## 2. Workflow

### 2.1 Human workflow
1. รับอุปกรณ์และตรวจฉลาก/รุ่น.
2. ค้นและตรวจคู่มือเฉพาะรุ่น.
3. เตรียม Checklist ที่ตรงกับอุปกรณ์.
4. ให้ผู้ใช้สาธิตและให้เภสัชกรบันทึกผล.
5. แยกข้อผิดพลาดจากรายการที่ไม่ได้สังเกต.
6. เภสัชกรให้คำแนะนำโดยอ้างอิงคู่มือที่ตรวจสอบแล้ว.
7. ประเมินซ้ำและบันทึกผลรอบใหม่.
8. สรุปผลและข้อจำกัดในรายงาน.

### 2.2 Agentic workflow
ดูรายละเอียด Input, Task Instruction และ Expected Output ใน `WORKFLOW_TH.md`.

### 2.3 Agentic workflow diagram
ดู `ARCHITECTURE.mmd`.

## 3. Skills and Tools

### 3.1 Skills
1. Device Identification — บันทึกและจำแนกประเภท/รุ่นอุปกรณ์.
2. Reference Matching — ตรวจความตรงกันของเอกสารกับรุ่นอุปกรณ์.
3. Technique Assessment — วิเคราะห์ผล Checklist ที่ผู้ประเมินป้อน.
4. Coaching and Teach-back — แยก learning needs กับ missing observations และเตรียมการประเมินซ้ำ.
5. Report Generation — สรุปผลพร้อมข้อจำกัดและ provenance.

รายละเอียดอยู่ใน `.agents/skills/` และสำเนาสำหรับอ่านอยู่ใน `skills/`.

### 3.2 Tools
1. Inhaler Reference Library Search Tool — ตรวจและบันทึก reference metadata.
2. Device-specific Checklist and Assessment Tool — โหลด Checklist เฉพาะ device family และตรวจผล.
3. Patient Education Content Tool — เตรียมสื่อ/ข้อความการเรียนรู้ที่ต้องตรงรุ่นและผ่านการตรวจสอบ.

รายละเอียดอยู่ใน `tools/`.

## 3.2 Agent Architecture Diagram
ใช้ `docs/ARCHITECTURE.mmd` แสดง data flow, control flow, Skills และ Tools.

## 4. AGENTS.md
คำสั่งหลักของ Workspace อยู่ที่ `AGENTS.md` ระดับ root.

## 5. Skill design
Skill ทั้ง 5 มีองค์ประกอบ Purpose, Required Input, Procedure, Expected Output และ Quality Criteria ในแต่ละ `SKILL.md`.

## 6. Tool design
Tool specifications ทั้ง 3 มี Description, Input Parameters, Operation, Data Source/Technology, Output Specification และ Error Handling ใน `tools/`.

## 7. Project link
หลังจากนักศึกษาสร้าง GitHub Repository หรือแชร์ Google Drive ด้วยบัญชีของตนเองแล้ว ให้ใส่ URL จริงที่นี่:

`[ใส่ลิงก์ Repository/Folder ที่นักศึกษาสร้างจริง]`

อย่าใช้ URL ตัวอย่างหรือสร้างลิงก์ที่ไม่มีอยู่จริง

## 8. Folder structure capture
จับภาพหน้าจอ Finder หรือ Antigravity Explorer ให้เห็น `AGENTS.md`, `.agents/skills/`, `skills/`, `tools/` และ `app/`.

## 9. Use case และการประเมินผล
ใช้ Use case จำลองแยกตามประเภทที่ `docs/USE_CASES_TH.md`. จับภาพ Agent Chat และหน้าเว็บจริงหลังทดลองด้วยตนเอง แล้วบันทึกว่าผลที่เกิดขึ้นจริงตรงกับ Expected Output หรือไม่

## ข้อจำกัดที่ต้องระบุในงาน
- เป็น Educational Prototype ไม่ใช่ Clinical Decision Support System.
- Placeholder Checklists ไม่ใช่เกณฑ์ทางคลินิกที่ผ่านการรับรอง.
- ไม่มี external drug database, manufacturer API, media library, backend หรือ database.
- ไม่มี image recognition, computer vision, microphone analysis หรือการสังเกตผู้ใช้โดยอัตโนมัติ.
- Reference ที่กรอกในฟอร์มยังไม่ถูกตรวจสอบกับต้นฉบับโดยระบบ.
- ต้องให้เภสัชกรตรวจสอบเอกสารเฉพาะรุ่นก่อนนำข้อมูลไปใช้จริง.
