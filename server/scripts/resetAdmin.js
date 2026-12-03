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

const resetAdminPassword = async () => {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    console.error(' [ERROR] MONGODB_URI is not defined in server/.env');
    process.exit(1);
  }

  try {
    console.log('Connecting to database...');
    await mongoose.connect(mongoUri);
    console.log(' Connected to MongoDB Atlas.');

    // Look for target admin by CLI argument, env variable, or first admin in database
    const targetEmail = (process.argv[2] || process.env.ADMIN_EMAIL || '').toLowerCase().trim();
    const query = targetEmail ? { email: targetEmail, role: 'admin' } : { role: 'admin' };

    const admin = await User.findOne(query);
    if (!admin) {
      console.error(` [ERROR] No administrator account found${targetEmail ? ` for email: ${targetEmail}` : ''}.`);
      console.log('Run `npm run create-admin` first to provision the initial administrator account.');
      await mongoose.disconnect();
      process.exit(1);
    }

    // Determine new admin password
    const newPassword = process.argv[3] || process.env.ADMIN_NEW_PASSWORD;

    if (!newPassword || newPassword.length < 12) {
      console.error(' [ERROR] Provide a strong new admin password of at least 12 characters via ADMIN_NEW_PASSWORD or the reset-admin command.');
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log(`Resetting password for Master Administrator: ${admin.email} (${admin.name})...`);

    const { hash, salt } = hashPassword(newPassword);

    admin.passwordHash = hash;
    admin.passwordSalt = salt;
    admin.mustChangePassword = true;
    admin.passwordResetTokenHash = null;
    admin.passwordResetExpiresAt = null;
    admin.status = 'approved';
    await admin.save();

    console.log('====================================================');
    console.log(' Emergency Administrator Password Reset Successful!');
    console.log(` Admin Name:     ${admin.name}`);
    console.log(` Admin Email:    ${admin.email}`);
    console.log(` Password Reset: Yes (Permanent)`);
    console.log(` Status:         ${admin.status}`);
    console.log('====================================================');
    console.log('You can now log in to the Hostelio Admin Portal using the new password.');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(' [FATAL] Failed to reset admin password:', error);
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    process.exit(1);
  }
};

resetAdminPassword();
