# Test Plan — InhalerCoach Multi-Device

## Automated tests
รันจากรากโปรเจกต์:

```bash
node --check app/core.js
node --check app/app.js
node tests/core.test.js
bash scripts/verify-project.sh
```

ตรวจว่า:
- มี 4 device configurations.
- แต่ละ device มี 8 checklist items และ IDs ไม่ซ้ำกันข้าม device.
- Demo cases ใช้ deviceType ที่ถูกต้อง.
- สรุปผล Correct / Incorrect / Not observed ได้ตรงกับ preset.
- Missing/invalid statuses ถูกตรวจพบ.
- Coaching แยก Incorrect กับ Not observed.
- Comparison คง device item IDs.

## Manual Browser Acceptance Test

| No. | Test | Expected result |
|---|---|---|
| 1 | เปิด app/index.html หรือ local URL | หน้าเว็บแสดงโดยไม่มีหน้าว่าง |
| 2 | เลือก MDI, DPI, SMI, Nebulizer ทีละชนิด | subtype และ checklist เปลี่ยนตามประเภท |
| 3 | โหลด Demo ของแต่ละประเภท | Case ID และ preset ตรงกับ device type |
| 4 | เปลี่ยน Device Type หลังโหลด Demo | ผลประเมินเดิมถูกล้าง ไม่เกิด cross-device contamination |
| 5 | วิเคราะห์ก่อนเลือกผลครบ | ระบบแจ้งว่าข้อมูลยังไม่ครบ |
| 6 | วิเคราะห์ Initial หลังโหลด Demo | ตัวเลขตรงกับ preset ของแต่ละประเภท |
| 7 | สร้าง Coaching Summary | Incorrect และ Not observed แยกจากกัน |
| 8 | กด Reassessment ก่อน Initial Analysis | ระบบบล็อก |
| 9 | เติม Simulated Reassessment | ทุก item ถูกระบุ Correct และแสดง Simulated label |
| 10 | สร้างรายงาน | แสดง Device Type, Reference Missing, Demo limitations และ comparison เมื่อมีรอบสอง |
| 11 | Copy report | นำข้อความไปวางใน TextEdit ได้ |
| 12 | Download report | ได้ไฟล์ .txt |
| 13 | Print report | เปิด print preview และเลย์เอาต์อ่านได้ |
| 14 | ปรับขนาดหน้าต่าง | ไม่เกิด horizontal overflow ที่หน้าจอแคบ |

## วิธีบันทึกผล
ทำเครื่องหมาย Pass/Fail พร้อมบันทึก Browser, macOS version (ถ้าทราบ), Case ID และภาพหน้าจอที่ไม่เปิดเผยข้อมูลส่วนบุคคล. ห้ามอ้างว่าผ่านหากไม่ได้ทดลองจริง.
