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
    if (process.env.NODE_ENV === 'production' || process.env.RUN_AUTH_RECOVERY_TEST !== 'true') {
      throw new Error('Refusing to run database integration test. Set NODE_ENV!=production and RUN_AUTH_RECOVERY_TEST=true explicitly.');
    }

    const testAdminPassword = process.env.TEST_ADMIN_PASSWORD;
    if (!testAdminPassword || testAdminPassword.length < 12) {
      throw new Error('TEST_ADMIN_PASSWORD must be set with at least 12 characters.');
    }
    const testStudentPassword = process.env.TEST_STUDENT_PASSWORD;
    if (!testStudentPassword || testStudentPassword.length < 12) {
      throw new Error('TEST_STUDENT_PASSWORD must be set with at least 12 characters.');
    }

    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    console.log('Connecting to MongoDB Atlas for security integration tests...');
    await mongoose.connect(mongoUri);
    console.log(' Connected to MongoDB Atlas.\n');

    // TEST 1: Nodemailer Email Service Dispatch
    console.log('--- TEST 1: Nodemailer Email Service Dispatch ---');
    const mailResult = await sendPasswordResetEmail({
      to: 'test.resident@rkgit.edu.in',
      name: 'Test Student',
      resetUrl: 'http://localhost:5173/reset-password/sample-cryptographic-token',
      expiresInMinutes: 30,
    });
    console.log('[PASS 1] Nodemailer email dispatch generated without error:', mailResult?.messageId);

    // TEST 2: Existing Master Admin Check
    console.log('\n--- TEST 2: Initial Master Admin Check ---');
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (!existingAdmin) {
      console.log('No admin found, creating test admin...');
      const { hash, salt } = hashPassword(testAdminPassword);
      await User.create({
        name: 'System Administrator',
        email: 'admin@hostelio.edu',
        passwordHash: hash,
        passwordSalt: salt,
        role: 'admin',
        gender: 'male',
        status: 'approved',
        mustChangePassword: true,
      });
      console.log('[PASS 2] Test master admin created.');
    } else {
      console.log(`[PASS 2] Existing master admin confirmed: ${existingAdmin.email} (${existingAdmin.name})`);
    }

    // TEST 3: Emergency Admin Password Reset
    console.log('\n--- TEST 3: Emergency Admin Password Reset Simulation ---');
    const adminToReset = await User.findOne({ role: 'admin' });
    const emergencyPass = testAdminPassword;
    const { hash: emergHash, salt: emergSalt } = hashPassword(emergencyPass);
    adminToReset.passwordHash = emergHash;
    adminToReset.passwordSalt = emergSalt;
    adminToReset.mustChangePassword = true;
    adminToReset.passwordResetTokenHash = null;
    adminToReset.passwordResetExpiresAt = null;
    await adminToReset.save();
    const isEmergMatch = comparePassword(emergencyPass, adminToReset.passwordHash, adminToReset.passwordSalt);
    if (!isEmergMatch) throw new Error('Emergency admin password failed to match');
    console.log('[PASS 3] Emergency admin password successfully reset and verified.');

    // TEST 4: Forgot Password Flow with SHA-256 Token & Expiration
    console.log('\n--- TEST 4: Forgot Password Flow & Single-Use Invalidation ---');
    const studentEmail = 'student_test_security@hostelio.edu';
    let student = await User.findOne({ email: studentEmail });
    if (!student) {
      const { hash, salt } = hashPassword(testStudentPassword);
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
    const newStudentPass = `${testStudentPassword}-Reset`;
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
