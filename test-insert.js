const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://lbyonyjjcoiubfsdagea.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxieW9ueWpqY29pdWJmc2RhZ2VhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE5ODc2NDUsImV4cCI6MjA5NzU2MzY0NX0.2hr5qyg7AKnlGq0io5uWIFDOzxvQnETLWASyfiAONpw';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testInsert() {
    console.log("Testing insert...");
    const refCode = 'RC-' + Math.floor(100000 + Math.random() * 900000);
    const bookingData = {
        reference_code: refCode,
        booking_date: '2026-06-25',
        time_slot: '09:00',
        customer_name: 'Test Node',
        phone_number: '0812345678',
        pax: 2,
        notes: 'Testing insert from Node',
        status: 'booked'
    };

    const { data, error } = await supabase
        .from('booking')
        .insert([bookingData]);

    if (error) {
        console.error("❌ Insert Error:", error);
    } else {
        console.log("✅ Insert Success!");
    }
}

testInsert();
