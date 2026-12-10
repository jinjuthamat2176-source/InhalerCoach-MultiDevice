# เริ่มโปรเจกต์ใน Antigravity

เปิด Workspace `InhalerCoach-MultiDevice` ก่อน จากนั้นส่งข้อความนี้ใน Agent Chat:

---

คุณกำลังทำงานในโปรเจกต์ InhalerCoach Multi-Device โปรดอ่าน `AGENTS.md`, `docs/WORKFLOW_TH.md`, `docs/DEVICE_MATRIX_TH.md`, `references/REFERENCE_POLICY_TH.md` และ Skills ทั้ง 5 รายการใน `.agents/skills/` ก่อนดำเนินการ

โปรเจกต์นี้ถูก scaffold มาแล้วด้วยเว็บต้นแบบใน `app/` และ logic กลางใน `app/core.js` ห้ามสร้างโปรเจกต์ซ้ำ ห้ามย้ายไฟล์หรือ overwrite ทั้งโฟลเดอร์โดยไม่จำเป็น

ขั้นแรกให้ตรวจสอบโครงสร้างและรัน:
- `node --check app/core.js`
- `node --check app/app.js`
- `node tests/core.test.js`
- `bash scripts/verify-project.sh`

จากนั้นอธิบายว่าแต่ละอุปกรณ์ MDI, DPI, SMI และ Nebulizer มี config และ checklist แยกกันอย่างไร รวมถึงอธิบายขอบเขตว่า checklist ทั้งหมดเป็น Educational Placeholder ไม่ใช่คำแนะนำเฉพาะผลิตภัณฑ์

อย่าเพิ่มรายละเอียดวิธีใช้ทางคลินิกเอง อย่าอ้างว่ามี API/ฐานข้อมูล/AI vision และอย่าเก็บข้อมูลผู้ป่วยจริง หากพบข้อผิดพลาดให้รายงานก่อนเสนอการแก้ไขแบบเจาะจง

รอบนี้ยังไม่ต้องติดตั้ง dependency หรือเชื่อมต่อบริการภายนอก

---

## Prompt สำหรับให้ Antigravity ตรวจโปรเจกต์หลังจากนี้

```text
ตรวจสอบ InhalerCoach Multi-Device ตาม AGENTS.md และรายงานผลการทดสอบจริง
1. ตรวจว่า DEVICE_CONFIGS มี 4 device types
2. ตรวจว่า checklist item IDs ไม่ซ้ำข้ามอุปกรณ์
3. ทดสอบ createDemoCase/countStatuses/validateResults/coaching/comparison ของทุกอุปกรณ์
4. ตรวจว่าเปลี่ยน Device Type แล้ว UI ใช้ checklist ของประเภทใหม่และไม่คงผลประเมินเก่า
5. ทดสอบ Initial -> Coaching -> Reassessment -> Report
6. ตรวจว่า Not observed ไม่ถูกนับเป็น Incorrect
7. ตรวจว่า report ระบุ Demo และ Reference Missing
ห้ามแก้ไฟล์ก่อนรายงานผล และห้ามอ้างผลทดสอบที่ไม่ได้รันจริง
```
