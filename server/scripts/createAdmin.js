import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../src/models/User.js';
import { hashPassword } from '../src/utils/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment configuration from server/.env
dotenv.config({ path: path.join(__dirname, '../.env') });

const createInitialAdmin = async () => {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    console.error(' [ERROR] MONGODB_URI environment variable is not defined in server/.env');
    process.exit(1);
  }

  try {
    console.log('Connecting to database...');
    await mongoose.connect(mongoUri);
    console.log(' Connected to MongoDB Atlas.');

    // Check if an admin account already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log(` [INFO] An Admin account already exists in the database: ${existingAdmin.email} (${existingAdmin.name})`);
      console.log('No duplicate admin account was created.');
      await mongoose.disconnect();
      process.exit(0);
    }

    // Determine initial admin credentials
    const adminName = process.env.ADMIN_NAME || 'System Administrator';
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@hostelio.edu').toLowerCase().trim();
    const adminPassword = process.argv[2] || process.env.ADMIN_PASSWORD;

    if (!adminPassword || adminPassword.length < 12) {
      console.error(' [ERROR] Provide a strong admin password of at least 12 characters via ADMIN_PASSWORD or the create-admin command.');
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log(`Creating initial admin account for: ${adminEmail}...`);

    const { hash, salt } = hashPassword(adminPassword);

    const newAdmin = await User.create({
      name: adminName,
      email: adminEmail,
      passwordHash: hash,
      passwordSalt: salt,
      role: 'admin',
      gender: 'male',
      status: 'approved',
      mustChangePassword: true,
      approvedAt: new Date(),
    });

    console.log('====================================================');
    console.log(' Initial Master Admin Account Created Successfully!');
    console.log(` Name:     ${newAdmin.name}`);
    console.log(` Email:    ${newAdmin.email}`);
    console.log(` Role:     ${newAdmin.role}`);
    console.log(` Status:   ${newAdmin.status}`);
    console.log('====================================================');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(' [FATAL] Failed to create initial admin account:', error);
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    process.exit(1);
  }
};

createInitialAdmin();
