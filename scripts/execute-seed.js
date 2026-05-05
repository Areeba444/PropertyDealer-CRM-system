// scripts/execute-seed.js
require('dotenv').config({ path: '.env.local' });

const { seedDB } = require('./seed-logic');

seedDB().catch(err => {
  console.error(err);
  process.exit(1);
});
