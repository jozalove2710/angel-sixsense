ANGEL SIXSENSE | The Angel Menu — HTML/CSS/JS Flipbook

วิธีใช้งาน
1. แตก ZIP ทั้งหมด โดยเก็บโครงสร้างไฟล์และโฟลเดอร์ images ไว้
2. เปิด index.html ด้วย Chrome, Edge, Safari หรือ Firefox
3. อัปโหลดโฟลเดอร์ทั้งหมดไปยัง Hosting ได้ทันที โดยไม่ต้องติดตั้ง Library หรือ Backend

ไฟล์:
- index.html: โครงสร้างเว็บ
- style.css: การจัดหน้า / Responsive / 3D Page Flip
- script.js: ปุ่ม Next, Previous, เลือกหน้า, swipe, keyboard และ fullscreen
- images/: ภาพ WebP ต้นฉบับทั้งหมด 8 หน้า

คอมพิวเตอร์: แสดง 2 หน้า | มือถือ (ไม่เกิน 660px): แสดง 1 หน้า
ปุ่มลูกศรซ้าย/ขวา, ปัดซ้าย/ขวา, หรือจุดข้างล่าง ใช้เปลี่ยนหน้าได้
แก้ลำดับหรือเพิ่มหน้าได้ใน pages array ที่ script.js
ปรับความเร็วพลิกหน้าได้ที่ --turn-duration ใน style.css
Text บนภาพ รวมถึงปุ่ม "ทักแชทเลยค่ะ" เป็นส่วนหนึ่งของภาพต้นฉบับ ยังไม่ได้เชื่อม URL
