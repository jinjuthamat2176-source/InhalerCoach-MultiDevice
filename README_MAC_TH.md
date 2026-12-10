# คู่มือใช้งาน InhalerCoach Multi-Device บน macOS

## A. แตกไฟล์และเปิด Workspace

1. ดาวน์โหลด ZIP และดับเบิลคลิกเพื่อแตกไฟล์.
2. ย้ายโฟลเดอร์ `InhalerCoach-MultiDevice` ไปไว้ใน Documents.
3. เปิด Antigravity → Open Folder → เลือกโฟลเดอร์ `InhalerCoach-MultiDevice`.
4. ใน Explorer ควรเห็น `AGENTS.md`, `app/`, `.agents/`, `tools/`, `references/`, `docs/`.
5. เปิด `ANTIGRAVITY_START_HERE.md` เพื่อคัดลอก Prompt เริ่มต้นไปยัง Agent Chat.

## B. เปิดเว็บต้นแบบ

1. เปิด Finder → Documents → `InhalerCoach-MultiDevice`.
2. ดับเบิลคลิก `start-mac.command`.
3. หาก macOS แสดง Gatekeeper warning อย่าปิดระบบป้องกันทั้งเครื่อง ให้ตรวจสอบเนื้อหาไฟล์ก่อน แล้วใช้ Control-click → Open เฉพาะเมื่อคุณมั่นใจในแหล่งที่มาและเนื้อหา.
4. สคริปต์จะเลือก Python 3 ที่ใช้งานได้ก่อน หรือ Ruby WEBrick หากมี จากนั้นเปิดเบราว์เซอร์ไปยัง URL ที่แสดง.
5. Server bind เฉพาะ `127.0.0.1` และ DocumentRoot เป็น `app/` ไม่ใช่โฟลเดอร์ทั้งโปรเจกต์.
6. เมื่อใช้งานเสร็จ กลับไป Terminal แล้วกด `Control + C`.

## C. ทางเลือกหาก Launcher ใช้งานไม่ได้

- เปิด `app/index.html` ด้วย Safari หรือ Chrome โดยตรง.
- หรือหากติดตั้ง Python 3 อยู่แล้ว ให้เปิด Terminal ในโฟลเดอร์โปรเจกต์และใช้:

```bash
cd /path/to/InhalerCoach-MultiDevice
python3 -m http.server 8000 --bind 127.0.0.1 --directory app
```

จากนั้นเปิด `http://127.0.0.1:8000/` และกด `Control + C` เพื่อหยุดเซิร์ฟเวอร์.

## D. ถ้า macOS บล็อกไฟล์ .command

- ตรวจสอบชื่อไฟล์และเนื้อหาก่อนอนุญาต.
- อย่าปิด Gatekeeper ทั้งระบบ และอย่าใช้คำสั่งลบ quarantine attribute เพื่อข้ามการป้องกัน.
- หากมั่นใจว่าไฟล์เป็นของโปรเจกต์ที่คุณตรวจสอบแล้ว ใช้ Finder Control-click → Open และทำตามคำเตือนของ macOS.
- ถ้ายังไม่มั่นใจ ให้เปิด `app/index.html` โดยตรงแทนการรันสคริปต์.

## E. ลำดับทดลอง Demo

1. เลือก Device Type.
2. กดโหลด Use case ตัวอย่าง.
3. ตรวจสอบว่า Checklist เป็นของ Device Type ที่เลือก.
4. ตรวจผลตัวอย่างและกดวิเคราะห์ Initial Assessment.
5. สร้าง Coaching Summary.
6. เปิด Reassessment และเติมผล Simulated.
7. วิเคราะห์ Reassessment และตรวจ Pre/Post Comparison.
8. สร้างรายงานและทดสอบ Copy / Download / Print.
9. เปลี่ยน Device Type แล้วตรวจว่า Checklist เปลี่ยนและข้อมูลรอบก่อนถูกล้าง.

ทุกขั้นเป็น Educational Demo เท่านั้น ห้ามใช้ Placeholder กับผู้ป่วยจริง.
