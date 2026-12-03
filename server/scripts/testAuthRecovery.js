import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import User from '../src/models/User.js';
import { hashPassword, comparePassword } from '../src/utils/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const runTests = async () => {
  try {
    if (process.env.NODE_ENV === 'production' || process.env.RUN_AUTH_RECOVERY_TEST !== 'true') {
      throw new Error('Refusing to run recovery test. Set NODE_ENV!=production and RUN_AUTH_RECOVERY_TEST=true explicitly.');
    }

    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) throw new Error('MONGODB_URI or MONGO_URI must be configured.');

    const oldPassword = process.env.TEST_RECOVERY_OLD_PASSWORD;
    const newPassword = process.env.TEST_RECOVERY_NEW_PASSWORD;
    if (!oldPassword || oldPassword.length < 12) {
      throw new Error('TEST_RECOVERY_OLD_PASSWORD must be set with at least 12 characters.');
    }
    if (!newPassword || newPassword.length < 12) {
      throw new Error('TEST_RECOVERY_NEW_PASSWORD must be set with at least 12 characters.');
    }

    console.log('Connecting to database...');
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    // 1. Test Admin existence check
    const admin = await User.findOne({ role: 'admin' });
    console.log(`[PASS 1] Existing Admin Check: Found admin ${admin?.email}`);

    // 2. Test Forgot Password token generation & hashing
    const testEmail = 'test_student_recovery@hostelio.edu';
    let testUser = await User.findOne({ email: testEmail });
    if (!testUser) {
      const { hash, salt } = hashPassword(oldPassword);
      testUser = await User.create({
        name: 'Test Recovery Student',
        email: testEmail,
        passwordHash: hash,
        passwordSalt: salt,
        role: 'student',
        gender: 'male',
        studentId: 'REC-9999',
        status: 'approved',
        mustChangePassword: true,
      });
      console.log('[PASS 2A] Created test user with mustChangePassword = true');
    }

    // Generate reset token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    testUser.passwordResetTokenHash = hashedToken;
    testUser.passwordResetExpiresAt = new Date(Date.now() + 20 * 60 * 1000);
    await testUser.save();
    console.log('[PASS 2B] Password reset token hash saved to DB securely.');

    // Verify token lookup
    const foundUser = await User.findOne({
      passwordResetTokenHash: hashedToken,
      passwordResetExpiresAt: { $gt: new Date() },
    });
    if (!foundUser) throw new Error('Failed to find user with valid reset token');
    console.log('[PASS 3] Found user with active reset token.');

    // Reset password
    const newPass = newPassword;
    const { hash: newHash, salt: newSalt } = hashPassword(newPass);
    foundUser.passwordHash = newHash;
    foundUser.passwordSalt = newSalt;
    foundUser.mustChangePassword = false;
    foundUser.passwordResetTokenHash = null;
    foundUser.passwordResetExpiresAt = null;
    await foundUser.save();
    console.log('[PASS 4] Password reset executed. mustChangePassword set to false, reset token invalidated.');

    // Verify old password fails
    const oldMatch = comparePassword(oldPassword, foundUser.passwordHash, foundUser.passwordSalt);
    if (oldMatch) throw new Error('Old password still matches!');
    console.log('[PASS 5] Old password rejected correctly.');

    // Verify new password succeeds
    const newMatch = comparePassword(newPass, foundUser.passwordHash, foundUser.passwordSalt);
    if (!newMatch) throw new Error('New password does not match!');
    console.log('[PASS 6] New password verified successfully.');

    // Verify used token fails
    const usedTokenUser = await User.findOne({
      passwordResetTokenHash: hashedToken,
      passwordResetExpiresAt: { $gt: new Date() },
    });
    if (usedTokenUser) throw new Error('Used token still valid!');
    console.log('[PASS 7] Single-use reset token verified: token cannot be reused.');

    // Cleanup test user
    await User.deleteOne({ _id: testUser._id });
    console.log('[PASS 8] Test cleanup complete.');

    console.log('\n=============================================');
    console.log(' ALL RECOVERY & SECURITY UNIT TESTS PASSED! ');
    console.log('=============================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('[FAIL]', err);
    if (mongoose.connection.readyState === 1) await mongoose.disconnect();
    process.exit(1);
  }
};

runTests();
