import './config/env.js';
import assert from 'node:assert/strict';

import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/database.js';
import {
  normalizeAndValidateUrl,
  validateShortCode,
  generateShortCode,
} from './utils/url.js';

function runUnitChecks() {
  console.log('[Test] Running URL and short-code utility checks...');

  // URL validation
  const okHttps = normalizeAndValidateUrl('  https://example.com/hello?a=1  ');
  assert.equal(okHttps.valid, true);
  assert.equal(okHttps.normalizedUrl, 'https://example.com/hello?a=1');

  const okHttp = normalizeAndValidateUrl('http://localhost:3000/test');
  assert.equal(okHttp.valid, true);

  for (const badUrl of ['javascript:alert(1)', 'data:text/html,hi', 'ftp://example.com', 'not-a-url', '']) {
    assert.equal(normalizeAndValidateUrl(badUrl).valid, false, `Expected ${badUrl} to be rejected`);
  }

  // Short code validation
  assert.equal(validateShortCode('my-link_1').valid, true);
  assert.equal(validateShortCode('ab').valid, false);
  assert.equal(validateShortCode('bad/code').valid, false);
  assert.equal(validateShortCode('api').valid, false);
  assert.equal(validateShortCode('dashboard').valid, false);

  // Random short code generation
  const generated = generateShortCode();
  assert.equal(generated.length, 7);
  assert.equal(validateShortCode(generated).valid, true);

  console.log('[Test] URL and short-code utility checks passed.');
}

async function runTest() {
  runUnitChecks();

  console.log('[Test] Step 1: Attempting MongoDB connection...');
  let dbConnected = false;
  try {
    await connectDB();
    dbConnected = true;
    console.log('[Test] MongoDB Atlas connected successfully.');
  } catch (err) {
    console.warn('[Test] MongoDB connection failed (likely IP whitelist required on Atlas):', err.message);
  }

  console.log('[Test] Step 2: Starting Express listener...');
  const app = createApp();
  const server = app.listen(5001, async () => {
    try {
      const baseUrl = 'http://localhost:5001';

      console.log('[Test] Step 3: Probing GET /api/health...');
      const healthRes = await fetch(`${baseUrl}/api/health`);
      const healthData = await healthRes.json();
      assert.equal(healthData.service, 'velox-backend');
      assert.ok(healthData.database);

      console.log('[Test] Step 4: Probing auth endpoints...');
      const meRes = await fetch(`${baseUrl}/auth/me`);
      assert.equal(meRes.status, 401);

      const logoutRes = await fetch(`${baseUrl}/auth/logout`, { method: 'POST' });
      assert.equal(logoutRes.status, 200);

      const googleRes = await fetch(`${baseUrl}/auth/google`, { redirect: 'manual' });
      assert.ok([302, 503].includes(googleRes.status));

      console.log('[Test] Step 5: Probing unauthenticated protected endpoints...');
      const protectedChecks = [
        ['DELETE', '/auth/account'],
        ['GET', '/api/links'],
        ['GET', '/api/links/check-alias?shortCode=hello123'],
        ['POST', '/api/links'],
        ['GET', '/api/links/507f1f77bcf86cd799439011'],
        ['PATCH', '/api/links/507f1f77bcf86cd799439011'],
        ['DELETE', '/api/links/507f1f77bcf86cd799439011'],
        ['GET', '/api/analytics/overview'],
        ['GET', '/api/analytics/trends'],
        ['GET', '/api/analytics/links/507f1f77bcf86cd799439011'],
        ['POST', '/api/qr'],
        ['GET', '/api/qr'],
        ['PATCH', '/api/qr/507f1f77bcf86cd799439011'],
        ['DELETE', '/api/qr/507f1f77bcf86cd799439011'],
        ['GET', '/api/dashboard/overview'],
        ['GET', '/api/dashboard/recent-links'],
        ['GET', '/api/dashboard/popular-links'],
        ['GET', '/api/dashboard/activity'],
      ];

      for (const [method, path] of protectedChecks) {
        const res = await fetch(`${baseUrl}${path}`, { method });
        assert.equal(res.status, 401, `Expected 401 for unauthenticated ${method} ${path}, got ${res.status}`);
      }

      console.log('[Test] All endpoint and utility checks verified successfully!');
    } catch (err) {
      console.error('[Test] Verification failed:', err.message);
      process.exitCode = 1;
    } finally {
      server.close(async () => {
        if (dbConnected) {
          await disconnectDB();
        }
        console.log('[Test] Cleaned up server.');
      });
    }
  });
}

runTest().catch((err) => {
  console.error('[Test] Fatal test error:', err);
  process.exit(1);
});
