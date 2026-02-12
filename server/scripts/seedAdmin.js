/**
 * One-time script to create an admin user. Run: node scripts/seedAdmin.js
 * Requires .env with MONGODB_URI
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';

dotenv.config();

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const exists = await User.findOne({ email: 'admin@example.com' });
  if (exists) {
    process.stdout.write('Admin user already exists.\n');
  } else {
    await User.create({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
    });
    process.stdout.write('Admin created: admin@example.com / admin123\n');
  }
  process.exit(0);
};

seed().catch((err) => {
  process.stderr.write(err.message + '\n');
  process.exit(1);
});
