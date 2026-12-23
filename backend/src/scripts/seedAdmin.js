const User = require('../models/User');

// Creates the admin account from .env if it doesn't exist yet.
// If a user with that email already exists, it is promoted to admin (password unchanged).
module.exports = async function seedAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return; // nothing configured, skip quietly

  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
      console.log(`Existing user ${email} promoted to admin`);
    }
    return;
  }

  const strong = ADMIN_PASSWORD.length >= 8 && /[a-z]/.test(ADMIN_PASSWORD) &&
    /[A-Z]/.test(ADMIN_PASSWORD) && /[0-9]/.test(ADMIN_PASSWORD);
  if (!strong) {
    console.warn('Admin not created: ADMIN_PASSWORD needs 8+ characters with uppercase, lowercase and a number');
    return;
  }

  await User.create({
    name: (ADMIN_NAME || 'Admin').trim(),
    email,
    password: ADMIN_PASSWORD, // hashed automatically by the User model
    role: 'admin',
  });
  console.log(`Admin account created: ${email}`);
};