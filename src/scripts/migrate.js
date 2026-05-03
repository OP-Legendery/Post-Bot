const fs = require('fs');
const path = require('path');
const supabase = require('../config/supabase');

async function migrate() {
  const jsonPath = path.join(__dirname, '../../postbot.json');
  if (!fs.existsSync(jsonPath)) {
    console.log('No postbot.json found. Skipping migration.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  if (data.customers) {
    console.log(`Migrating ${data.customers.length} customers...`);
    const { error } = await supabase.from('customers').upsert(data.customers);
    if (error) console.error('Error migrating customers:', error);
  }

  // Add more migration logic for leads, posts, etc.
  console.log('Migration completed.');
}

migrate();
