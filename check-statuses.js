const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://uodpxaokvwmfejhmiaij.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvZHB4YW9rdndtZmVqaG1pYWlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxNTgyMDksImV4cCI6MjA4NTczNDIwOX0.pLcfSvMocaEC3xjxkVrCTuDBliWFGbVxPvjvvZJD6Iw';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkStatuses() {
  try {
    console.log('🔍 Checking project statuses...');
    const { data, error } = await supabase
      .from('projects')
      .select('id, status, contract_name')
      .limit(20);

    if (error) {
      console.error('❌ Error:', error);
      return;
    }

    console.log('📋 Projects and their statuses:');
    if (data) {
      data.forEach((p, i) => {
        console.log(`${i + 1}. "${p.contract_name}" - Status: "${p.status}"`);
      });
      
      const uniqueStatuses = [...new Set(data.map(p => p.status))];
      console.log('\n✅ Unique statuses in database:');
      uniqueStatuses.forEach(s => console.log(`  - "${s}"`));
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkStatuses();
