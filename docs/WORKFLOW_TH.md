# Agentic Workflow — InhalerCoach Multi-Device

## วัตถุประสงค์
ช่วยเภสัชกรจัดระเบียบการสังเกตและทบทวนเทคนิคการใช้อุปกรณ์นำส่งยาทางการหายใจ 4 ประเภท: MDI, DPI, SMI และ Nebulizer โดยไม่แทนที่การตัดสินใจของเภสัชกร

## Human Workflow

| Step | สิ่งที่ผู้ปฏิบัติงานทำ | Input | Output |
|---|---|---|---|
| 1. Identify device | ตรวจฉลาก/ตัวอุปกรณ์และบันทึกชนิด รุ่น ผู้ผลิต | ตัวอุปกรณ์และฉลาก | ข้อมูลอุปกรณ์ที่บันทึกแล้ว |
| 2. Match reference | ค้นและตรวจคู่มือ/เอกสารที่ตรงรุ่น | ข้อมูลอุปกรณ์และเอกสาร | Reference status |
| 3. Prepare checklist | เลือก checklist เฉพาะตระกูลและรุ่นที่ตรวจสอบแล้ว | Reference และ device type | Checklist ที่มีแหล่งอ้างอิง |
| 4. Observe technique | สังเกตการสาธิตและบันทึกแต่ละรายการ | Checklist | Correct / Incorrect / Not observed |
| 5. Review findings | ทบทวนข้อผิดพลาดและข้อมูลที่ยังขาด | ผลประเมิน | Learning needs / missing observations |
| 6. Coach and teach-back | อธิบายและสาธิตโดยอ้างอิงคู่มือที่ยืนยันแล้ว | คู่มือและ learning needs | ผู้เข้าร่วมได้รับการสอน |
| 7. Reassess | สังเกตซ้ำและบันทึกผลแยกจากรอบแรก | Reassessment checklist | ผลประเมินรอบสอง |
| 8. Report | ตรวจทานสรุปผลและข้อจำกัด | ข้อมูลทั้งสองรอบ | รายงานสำหรับเภสัชกร |

## Agentic Workflow

| Step | Input | Task instruction | Expected output |
|---|---|---|---|
| 1. Device Identification | Device type, subtype, product, manufacturer, model | ตรวจประเภทและความครบถ้วน ไม่อนุมานข้อมูลจากลักษณะภายนอก | Device identity record + missing fields |
| 2. Reference Matching | Device identity + reference metadata | จับคู่เอกสารกับรุ่นที่แน่นอน หากไม่มีให้หยุดคำแนะนำเฉพาะรุ่น | Reference status + evidence summary |
| 3. Checklist Preparation | Device family + verified source (or demo flag) | โหลดเฉพาะ checklist ที่มี device family เดียวกัน; Demo ใช้ placeholder เท่านั้น | Device-specific checklist |
| 4. Technique Assessment | Assessor observations | ตรวจสถานะที่อนุญาตและสรุปแยก 3 กลุ่ม | Status counts + item-level results |
| 5. Error Review | Assessment output | แยก Incorrect จาก Not observed | Learning needs + missing data |
| 6. Coaching & Teach-back | Learning needs + verified reference | หากไม่มี reference ให้เป็น neutral Demo prompt ไม่สร้างขั้นตอนใช้ | Coaching handoff + reassessment plan |
| 7. Reassessment | Separate assessor-entered record | ตรวจแหล่งที่มาว่า Simulated หรือ Manual Demo Entry | Reassessment result + provenance |
| 8. Report Generation | Device, reference, initial, coaching, reassessment | สร้างรายงานและไม่แสดง comparison หากไม่มีรอบสอง | Report + limitations |

## Control flow / เงื่อนไข
- ไม่ทราบ device family หรือ unsupported input → หยุดและขอให้ผู้ใช้เลือกประเภทที่รองรับ.
- Reference Missing → อนุญาตเฉพาะ Educational Demo Placeholder; ห้าม Clinical Mode และห้ามคำแนะนำเฉพาะรุ่น.
- Checklist IDs ไม่ตรงกับ device family → reject record.
- ข้อมูล observation ไม่ครบ → แสดง incomplete; ห้ามเติมผลเอง.
- `not_observed` → ไม่ใช่ข้อผิดพลาด.
- ยังไม่มี Initial Analysis → ห้ามเปิด Reassessment.
- ยังไม่มี Reassessment → แสดง `Pending Reassessment` และไม่สร้าง Pre/Post comparison.
- Simulated data → ติดป้าย Simulated ในทุกหน้าที่แสดงผลและในรายงาน.

## ขอบเขตของโปรโตไทป์
เว็บแอปปัจจุบันทำงานใน browser ด้วย JavaScript แบบ local ไม่มี backend, database, external API, clinical references, video library หรือ camera/audio assessment.
