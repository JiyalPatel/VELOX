import crypto from 'node:crypto';

const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const SHORT_CODE_REGEX = /^[a-zA-Z0-9_-]{3,32}$/;

export const RESERVED_SHORT_CODES = new Set([
  'api',
  'auth',
  'login',
  'dashboard',
  'settings',
  'links',
  'analytics',
  'qr',
  'health',
  's',
]);

/**
 * Validate and normalize a destination URL.
 * Only HTTP and HTTPS schemes are allowed.
 */
export function normalizeAndValidateUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    return { valid: false, error: 'Destination URL must be a string.' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) {
    return { valid: false, error: 'Destination URL must be between 1 and 2048 characters.' };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Destination URL is not a valid URL.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { valid: false, error: 'Only http and https URLs are allowed.' };
  }

  if (!parsed.hostname) {
    return { valid: false, error: 'Destination URL must include a valid hostname.' };
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

/**
 * Validate a custom short code / alias format and ensure it is not reserved.
 */
export function validateShortCode(code) {
  if (typeof code !== 'string') {
    return { valid: false, error: 'Short code must be a string.' };
  }

  const trimmed = code.trim();
  if (!SHORT_CODE_REGEX.test(trimmed)) {
    return {
      valid: false,
      error: 'Short code must be 3-32 characters and contain only letters, numbers, hyphens, or underscores.',
    };
  }

  if (RESERVED_SHORT_CODES.has(trimmed.toLowerCase())) {
    return { valid: false, error: 'This short code is reserved and cannot be used.' };
  }

  return { valid: true, shortCode: trimmed };
}

/**
 * Generate a cryptographically random base62 short code.
 */
export function generateShortCode(length = 7) {
  let code = '';
  const bytes = crypto.randomBytes(length);

  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }

  if (RESERVED_SHORT_CODES.has(code.toLowerCase())) {
    return generateShortCode(length);
  }

  return code;
}
