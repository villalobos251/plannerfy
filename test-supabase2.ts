import dotenv from 'dotenv';
dotenv.config();

async function run() {
  const url = process.env.VITE_SUPABASE_URL + '/rest/v1/?apikey=' + process.env.VITE_SUPABASE_ANON_KEY;
  const res = await fetch(url);
  const data = await res.json();
  
  // Show properties for our tables
  for (const table of ['transactions', 'banks', 'fixed_bills', 'goals', 'investments', 'investment_wallet_transactions']) {
    console.log(`\n--- ${table} ---`);
    const def = data.definitions[table];
    if (def) {
      console.log(Object.keys(def.properties).join(', '));
    } else {
      console.log("NOT FOUND");
    }
  }
}
run();
