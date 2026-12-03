import crypto from 'crypto';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set and contain at least 32 characters');
  }
  return secret;
};
const TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Hash password using PBKDF2 with SHA-512 and a random cryptographic salt
 * @param {string} password
 * @returns {{ hash: string, salt: string }}
 */
export const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return { hash, salt };
};

/**
 * Verify password against stored hash and salt
 * @param {string} password
 * @param {string} storedHash
 * @param {string} storedSalt
 * @returns {boolean}
 */
export const comparePassword = (password, storedHash, storedSalt) => {
  if (!password || !storedHash || !storedSalt) return false;
  const hash = crypto.pbkdf2Sync(password, storedSalt, 10000, 64, 'sha512').toString('hex');
  if (hash.length !== storedHash.length) return false;
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(storedHash, 'hex'));
};

/**
 * Generate an 8-character temporary password for admin-created accounts:
 * First 3 letters of name + 5 random numbers (e.g. "Vir59281" for "Virat Sharma")
 * @param {string} name
 * @returns {string} 8-character temporary password
 */
export const generateAdminTemporaryPassword = (name = 'User') => {
  const clean = (name || '').replace(/[^a-zA-Z]/g, '');
  let letters = clean.slice(0, 3);
  if (letters.length < 3) {
    letters = (letters + 'USR').slice(0, 3);
  }
  const formattedLetters = letters.charAt(0).toUpperCase() + letters.slice(1).toLowerCase();
  const digits = String(crypto.randomInt(10000, 100000)); // Exactly 5 random digits (10000 - 99999)
  return `${formattedLetters}${digits}`;
};

/**
 * Legacy secure password generator helper
 */
export const generateSecurePassword = (length = 8) => {
  return generateAdminTemporaryPassword('User');
};

/**
 * Base64 URL encode helper
 */
const base64UrlEncode = (str) => {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

/**
 * Base64 URL decode helper
 */
const base64UrlDecode = (str) => {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) {
    str += '=';
  }
  return Buffer.from(str, 'base64').toString('utf8');
};

/**
 * Generate HMAC-SHA256 JWT Token
 * @param {object} payload
 * @returns {string} JWT Token
 */
export const generateToken = (payload) => {
  const header = { alg: 'HS256', typ: 'JWT' };
  const exp = Date.now() + TOKEN_EXPIRY_MS;
  const fullPayload = { ...payload, exp, iat: Date.now() };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));

  const signature = crypto
    .createHmac('sha256', getJwtSecret())
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
};

/**
 * Verify and decode HMAC-SHA256 JWT Token
 * @param {string} token
 * @returns {object|null} Decoded payload or null if invalid/expired
 */
export const verifyToken = (token) => {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, signature] = parts;

  const expectedSignature = crypto
    .createHmac('sha256', getJwtSecret())
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  if (signature !== expectedSignature) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload));
    if (payload.exp && Date.now() > payload.exp) {
      return null; // Expired
    }
    return payload;
  } catch {
    return null;
  }
};
