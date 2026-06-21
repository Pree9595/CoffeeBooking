const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://lbyonyjjcoiubfsdagea.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxieW9ueWpqY29pdWJmc2RhZ2VhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE5ODc2NDUsImV4cCI6MjA5NzU2MzY0NX0.2hr5qyg7AKnlGq0io5uWIFDOzxvQnETLWASyfiAONpw';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testConnection() {
    console.log("Connecting to Supabase...");
    try {
        const { data, error } = await supabase
            .from('booking')
            .select('*')
            .limit(5);

        if (error) {
            console.error("❌ Error fetching from 'Booking' table:");
            console.error(error);
            return;
        }

        console.log("✅ Successfully connected to Supabase!");
        
        if (!data || data.length === 0) {
            console.log("ℹ️ The 'Booking' table exists and is accessible, but it currently has no data (0 rows).");
        } else {
            console.log(`ℹ️ Found ${data.length} rows in 'Booking' table.`);
            console.log("Sample Data:");
            console.table(data);
        }
    } catch (err) {
        console.error("❌ Unexpected Error:", err);
    }
}

testConnection();
