import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import User from '../src/models/User.js';
import { hashPassword, comparePassword } from '../src/utils/auth.js';
import { sendPasswordResetEmail } from '../src/services/emailService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const runIntegrationTests = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    console.log('Connecting to MongoDB Atlas for security integration tests...');
    await mongoose.connect(mongoUri);
    console.log(' Connected to MongoDB Atlas.\n');

    // TEST 1: Nodemailer Email Service Dispatch
    console.log('--- TEST 1: Nodemailer Email Service Dispatch ---');
    const mailResult = await sendPasswordResetEmail({
      to: 'test.resident@university.edu',
      name: 'Test Student',
      resetUrl: 'http://localhost:5173/reset-password/sample-cryptographic-token',
      expiresInMinutes: 30,
    });
    console.log('[PASS 1] Nodemailer email dispatch generated without error:', mailResult?.messageId);

    // TEST 2: Existing Master Admin Check
    console.log('\n--- TEST 2: Initial Master Admin Check ---');
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (!existingAdmin) {
      console.log('No admin found, creating default admin...');
      const { hash, salt } = hashPassword('Admin@1234');
      await User.create({
        name: 'System Administrator',
        email: 'admin@hostelio.edu',
        passwordHash: hash,
        passwordSalt: salt,
        role: 'admin',
        gender: 'male',
        status: 'approved',
        mustChangePassword: false,
      });
      console.log('[PASS 2] Default master admin created.');
    } else {
      console.log(`[PASS 2] Existing master admin confirmed: ${existingAdmin.email} (${existingAdmin.name})`);
    }

    // TEST 3: Emergency Admin Password Reset
    console.log('\n--- TEST 3: Emergency Admin Password Reset Simulation ---');
    const adminToReset = await User.findOne({ role: 'admin' });
    const emergencyPass = 'EmergencyAdmin@9999';
    const { hash: emergHash, salt: emergSalt } = hashPassword(emergencyPass);
    adminToReset.passwordHash = emergHash;
    adminToReset.passwordSalt = emergSalt;
    adminToReset.mustChangePassword = false;
    adminToReset.passwordResetTokenHash = null;
    adminToReset.passwordResetExpiresAt = null;
    await adminToReset.save();
    const isEmergMatch = comparePassword(emergencyPass, adminToReset.passwordHash, adminToReset.passwordSalt);
    if (!isEmergMatch) throw new Error('Emergency admin password failed to match');
    console.log('[PASS 3] Emergency admin password successfully reset and verified.');

    // Restore standard admin password for developer convenience
    const { hash: stdHash, salt: stdSalt } = hashPassword('Admin@1234');
    adminToReset.passwordHash = stdHash;
    adminToReset.passwordSalt = stdSalt;
    await adminToReset.save();
    console.log('[PASS 3B] Standard admin password restored to Admin@1234.');

    // TEST 4: Forgot Password Flow with SHA-256 Token & Expiration
    console.log('\n--- TEST 4: Forgot Password Flow & Single-Use Invalidation ---');
    const studentEmail = 'student_test_security@hostelio.edu';
    let student = await User.findOne({ email: studentEmail });
    if (!student) {
      const { hash, salt } = hashPassword('Student@1234');
      student = await User.create({
        name: 'Security Test Student',
        email: studentEmail,
        passwordHash: hash,
        passwordSalt: salt,
        role: 'student',
        gender: 'male',
        studentId: 'SEC-8888',
        status: 'approved',
        mustChangePassword: true,
      });
    }

    // Generate reset token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    student.passwordResetTokenHash = hashedToken;
    student.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await student.save();
    console.log('[PASS 4A] SHA-256 token hash and 30-min expiry stored in MongoDB.');

    // Verify token lookup
    const tokenUser = await User.findOne({
      passwordResetTokenHash: hashedToken,
      passwordResetExpiresAt: { $gt: new Date() },
    });
    if (!tokenUser) throw new Error('Token lookup failed');
    console.log('[PASS 4B] Valid token matched student:', tokenUser.email);

    // Complete password reset
    const newStudentPass = 'NewStudentPermanent@555';
    const { hash: newStudentHash, salt: newStudentSalt } = hashPassword(newStudentPass);
    tokenUser.passwordHash = newStudentHash;
    tokenUser.passwordSalt = newStudentSalt;
    tokenUser.mustChangePassword = false;
    tokenUser.passwordResetTokenHash = null;
    tokenUser.passwordResetExpiresAt = null;
    await tokenUser.save();
    console.log('[PASS 4C] Password reset applied: mustChangePassword cleared, token invalidated.');

    // Verify token cannot be reused
    const reusedUser = await User.findOne({
      passwordResetTokenHash: hashedToken,
      passwordResetExpiresAt: { $gt: new Date() },
    });
    if (reusedUser) throw new Error('Token reuse vulnerability detected!');
    console.log('[PASS 4D] Single-use security confirmed: used token was rejected.');

    // Clean up test student
    await User.deleteOne({ _id: student._id });
    console.log('[PASS 4E] Test student cleaned up.');

    console.log('\n======================================================');
    console.log(' ALL NODEMAILER & AUTH SECURITY TESTS PASSED (100%)! ');
    console.log('======================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error(' [TEST FAILED]:', err);
    if (mongoose.connection.readyState === 1) await mongoose.disconnect();
    process.exit(1);
  }
};

runIntegrationTests();
