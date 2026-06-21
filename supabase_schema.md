# Supabase Database Schema: Coffee Shop Reservation

อ้างอิงจาก SRS ระบบจองโต๊ะร้านกาแฟ นี่คือการออกแบบโครงสร้างฐานข้อมูล (Database Schema) สำหรับใช้งานบน Supabase

## 1. ชื่อตาราง (Table Name)
`bookings`

## 2. โครงสร้างคอลัมน์ (Columns & Types)

| Column Name | Supabase Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | Primary Key, Default: `gen_random_uuid()` | รหัสอ้างอิง (Primary Key) ของระบบ |
| `reference_code` | `text` | Unique, Not Null | รหัสอ้างอิงสำหรับลูกค้า (เช่น RC-123456) |
| `customer_name` | `text` | Not Null | ชื่อลูกค้า |
| `phone_number` | `text` | Not Null | เบอร์โทรศัพท์ |
| `booking_date` | `date` | Not Null | วันที่จอง |
| `time_slot` | `text` | Not Null | รอบเวลา (เช่น '09:00', '11:00') |
| `pax` | `integer` | Not Null | จำนวนคน |
| `notes` | `text` | Nullable | หมายเหตุเพิ่มเติม |
| `status` | `text` | Not Null, Default: `'Booked'` | สถานะ: `Booked`, `Arrived`, `No-show`, `Cancelled` |
| `created_at` | `timestamptz` | Default: `now()` | วันเวลาที่ทำการจอง |

*(หมายเหตุ: สามารถสร้าง Type Enum ใน PostgreSQL สำหรับ `status` ได้ เพื่อความรัดกุมของข้อมูล หรือใช้เป็น Text ปกติแล้วควบคุมผ่าน Frontend/Backend ก็ได้)*

## 3. ข้อมูลตัวอย่าง 5 แถว (Sample Data)

| id | reference_code | customer_name | phone_number | booking_date | time_slot | pax | notes | status | created_at |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `uuid-1` | RC-847291 | คุณเอ สมมติ | 0812345678 | 2026-06-22 | 09:00 | 2 | ขอโต๊ะริมหน้าต่าง | Booked | 2026-06-21 10:00:00 |
| `uuid-2` | RC-563829 | คุณบี | 0898765432 | 2026-06-22 | 09:00 | 4 | | Arrived | 2026-06-21 11:30:00 |
| `uuid-3` | RC-192837 | คุณซี | 0855555555 | 2026-06-22 | 11:00 | 1 | | Cancelled | 2026-06-21 14:15:00 |
| `uuid-4` | RC-475839 | คุณดี | 0861112222 | 2026-06-23 | 13:00 | 2 | แพ้นมวัว | Booked | 2026-06-21 15:45:00 |
| `uuid-5` | RC-938475 | คุณอี | 0833334444 | 2026-06-24 | 15:00 | 3 | เอาเก้าอี้เด็ก 1 ตัว | No-show | 2026-06-21 16:20:00 |

## 4. คำแนะนำสำหรับการอ่าน/เขียนข้อมูล (Frontend Integration Guide)

### 4.1 ฝั่งลูกค้า (Customer Interface)
- **การเช็คคิวว่าง (Read):**
  - **วิธี:** Query นับจำนวนการจอง (Count) โดยฟิลเตอร์ตาม `booking_date` และ `status = 'Booked'`
  - **ตัวอย่าง Supabase-js:** 
    ```javascript
    const { count } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('booking_date', '2026-06-22')
      .eq('time_slot', '09:00')
      .in('status', ['Booked', 'Arrived']); // นับเฉพาะคนที่จองและมาจริง
    ```
  - **คำแนะนำ:** หาก `count` มีค่าเท่ากับจำนวนโต๊ะสูงสุดของร้าน (เช่น จำกัด 5 โต๊ะต่อรอบ) ให้ Frontend ปิดปุ่ม (Disable) รอบเวลานั้นเพื่อไม่ให้คนกดจองได้

- **การบันทึกการจอง (Write):**
  - **วิธี:** Insert ข้อมูลใหม่ลงตาราง `bookings`
  - **ตัวอย่าง Supabase-js:**
    ```javascript
    const { data, error } = await supabase
      .from('bookings')
      .insert([{
        reference_code: 'RC-123456',
        customer_name: 'คุณสมชาย',
        phone_number: '0811111111',
        booking_date: '2026-06-22',
        time_slot: '11:00',
        pax: 2
      }]);
    ```
  - **คำแนะนำ:** 
    - เนื่องจากลูกค้าไม่ต้อง Login (Guest Checkout) ควรตั้งค่า **RLS (Row Level Security)** บน Supabase ให้สิทธิ์ Insert ข้อมูลในตารางนี้ได้ด้วย Anonymous Key (สาธารณะ) 
    - **ข้อควรระวัง:** ห้ามให้สิทธิ์ Update หรือ Delete แก่สาธารณะ เพื่อป้องกันคนอื่นมาแก้ข้อมูล
    - หากต้องการความปลอดภัยขั้นสุด (ป้องกันคนกดจองพร้อมกันจนคิวล้น) ควรใช้ **Supabase Edge Functions** หรือ **Database RPC** เพื่อเช็คคิวก่อน Insert ใน Transaction เดียวกัน

### 4.2 ฝั่งพนักงาน (Staff Dashboard)
- **การดึงรายการจองรายวัน (Read):**
  - **วิธี:** Query ดึงข้อมูลตามวันที่ที่พนักงานเลือก (ค่าเริ่มต้นคือวันนี้)
  - **ตัวอย่าง Supabase-js:**
    ```javascript
    const { data } = await supabase
      .from('bookings')
      .select('*')
      .eq('booking_date', '2026-06-22')
      .order('time_slot', { ascending: true });
    ```

- **การจัดการสถานะการจอง (Update):**
  - **วิธี:** Update คอลัมน์ `status` เมื่อพนักงานกดปุ่ม Check-in, No-show หรือ Cancel
  - **ตัวอย่าง Supabase-js:**
    ```javascript
    // เมื่อพนักงานกดปุ่ม Check-in
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'Arrived' })
      .eq('id', 'uuid-1');
    ```
  - **คำแนะนำ:** 
    - หน้า Dashboard ของพนักงานควรมีระบบ Login ด้วย **Supabase Auth**
    - ตั้งค่า RLS ให้อ่าน (Select) และแก้ไข (Update) ตาราง `bookings` ได้เฉพาะผู้ใช้ที่มี Authenticated Role (พนักงาน) เท่านั้น
