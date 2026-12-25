# วิธีติดตั้ง
1. ไปที่ console.firebase.google.com สร้างโปรเจกต์ (แผนฟรี)
2. Authentication > Sign-in method > เปิด Email/Password
3. สร้าง Realtime Database แล้วคัดลอกเนื้อหา database.rules.json ไปวางในแท็บ Rules > Publish
4. Project settings > เพิ่ม Web app > คัดลอกค่า config ไปแทนคำว่า PASTE ใน online.js (ต้องมี databaseURL)
5. สร้าง repo ใน GitHub อัปโหลด index.html และ online.js
6. Settings > Pages > Deploy from a branch > main > Save
7. Firebase Authentication > Settings > Authorized domains > เพิ่ม ชื่อผู้ใช้.github.io
