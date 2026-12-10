# Use Cases สำหรับทดสอบทั้ง 4 Device Types

> ทุกกรณีเป็นข้อมูลสังเคราะห์เพื่อทดสอบ UI/Workflow เท่านั้น ไม่ใช่ข้อมูลผู้ป่วย และไม่ใช่คำแนะนำวิธีใช้อุปกรณ์จริง

| Case ID | Device Type | Subtype | Product | Reference status |
|---|---|---|---|---|
| DEMO-MDI-001 | MDI | Without spacer | Demo MDI | Reference Missing |
| DEMO-DPI-001 | DPI | Capsule-based | Demo DPI | Reference Missing |
| DEMO-SMI-001 | SMI | Reusable soft-mist device | Demo SMI | Reference Missing |
| DEMO-NEBULIZER-001 | Nebulizer | Jet | Demo Nebulizer | Reference Missing |

## วิธีทดลอง
1. เลือก Device Type จาก Dropdown.
2. กดโหลด Use case ตัวอย่าง.
3. ตรวจว่า Case ID, Product Name, Subtype และ Checklist เปลี่ยนเป็นของประเภทที่เลือก.
4. ตรวจว่าทุก checklist item ID มี prefix ตรงกับ device family.
5. กดวิเคราะห์ Initial Assessment.
6. สร้าง Coaching Summary.
7. เติมผลประเมินซ้ำจำลองและวิเคราะห์.
8. ตรวจ Pre/Post Comparison และ Report Limitations.
9. เปลี่ยนไปอีกประเภทหนึ่งและยืนยันว่าผลประเมินเดิมไม่ค้างอยู่.

## Demo preset counts (ผลตัวอย่างจาก core.js)
- MDI: Correct 6 / Incorrect 1 / Not observed 1.
- DPI: Correct 5 / Incorrect 2 / Not observed 1.
- SMI: Correct 5 / Incorrect 1 / Not observed 2.
- Nebulizer: Correct 6 / Incorrect 1 / Not observed 1.

ตัวเลขเหล่านี้เป็น preset เพื่อทดสอบการแสดงผลเท่านั้น ไม่ใช่ผลการประเมินหรือมาตรฐานผ่าน/ไม่ผ่าน.
