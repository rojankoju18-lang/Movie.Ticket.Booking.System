// Usage: node scripts/makeAdmin.js user@example.com
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');

(async () => {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) {
    console.log('Usage: node scripts/makeAdmin.js user@example.com');
    process.exit(1);
  }
  await connectDB();
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
  console.log(user ? `${user.email} is now an admin` : `No user found with email ${email}`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});