# Test Notes — InhalerCoach Multi-Device

## สภาพแวดล้อมที่ตรวจสอบในรอบ scaffold
- Node.js: ใช้รัน syntax check และ core tests
- Python HTTP server: ใช้ทดสอบการเสิร์ฟไฟล์ใน local environment
- Browser GUI บน macOS ของผู้ใช้: ยังต้องทดสอบด้วยตนเอง

## ผลทดสอบที่รันจริง

| Test | คำสั่ง/วิธี | ผล |
|---|---|---|
| Core JavaScript syntax | `node --check app/core.js` | PASS |
| UI JavaScript syntax | `node --check app/app.js` | PASS |
| Device configs and demo presets | `node tests/core.test.js` | PASS |
| Skill and project structure | `bash scripts/verify-project.sh` | PASS |
| macOS launcher shell syntax | `bash -n start-mac.command` | PASS (ตรวจ syntax บน Bash ใน environment นี้; ยังไม่เท่ากับรันทดสอบบน Mac จริง) |
| Local HTTP response | Python HTTP server + local requests | PASS: `index.html`, `core.js`, `app.js`, `styles.css` returned HTTP 200 |

## สิ่งที่ unit tests ครอบคลุม
- มี device family 4 ประเภท.
- แต่ละประเภทมี 8 placeholder checklist items.
- Item IDs ใช้ prefix ตามประเภทและไม่ซ้ำข้ามประเภท.
- Demo preset counts ตรงตามที่กำหนด.
- Missing/invalid statuses ไม่ผ่าน validation.
- Coaching แยก Incorrect กับ Not observed.
- Pre/Post comparison ระบุการเปลี่ยนสถานะเป็นรายข้อ.

## สิ่งที่ยังต้องทดสอบด้วยตนเองบน Mac
- Gatekeeper และการเปิด `start-mac.command`.
- Safari/Chrome แสดงผลและ responsive layout.
- การเปลี่ยน Device Type แล้ว checklist เปลี่ยนตาม.
- คลิก Analyze, Coaching, Reassessment และ Report.
- Copy, Download และ Print.
- การใช้งานจริงของ Ruby WEBrick fallback บน macOS เป้าหมาย.

## ข้อจำกัด
ไม่ถือว่าเป็นการทดสอบทางคลินิกหรือการรับรอง Checklist. ไม่มี external reference database, manufacturer API, backend, patient database, media library หรือ camera/audio assessment. ข้อมูล Demo เป็นข้อมูลสังเคราะห์ทั้งหมด.
