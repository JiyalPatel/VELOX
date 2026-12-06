import { UAParser } from 'ua-parser-js';
import Link from '../models/Link.js';
import ClickEvent from '../models/ClickEvent.js';
import { normalizeAndValidateUrl } from '../utils/url.js';

function normalizeDeviceType(uaDeviceType) {
  if (uaDeviceType === 'mobile') return 'mobile';
  if (uaDeviceType === 'tablet') return 'tablet';
  if (!uaDeviceType) return 'desktop';
  return 'other';
}

function extractReferrerHost(rawReferrer) {
  if (!rawReferrer || typeof rawReferrer !== 'string') return 'Direct';
  try {
    const parsed = new URL(rawReferrer);
    return parsed.hostname || 'Direct';
  } catch {
    return 'Direct';
  }
}

/**
 * Resolve a shortCode and validate its existence, active status, expiry, and destination URL.
 */
export async function resolveShortLink(shortCode) {
  const link = await Link.findOne({ shortCode }).select('_id originalUrl isActive expiresAt');

  if (!link) {
    return { ok: false, status: 404, reason: 'not_found', message: 'This short link does not exist.' };
  }

  if (!link.isActive) {
    return { ok: false, status: 410, reason: 'disabled', message: 'This short link has been disabled.' };
  }

  if (link.expiresAt && link.expiresAt <= new Date()) {
    return { ok: false, status: 410, reason: 'expired', message: 'This short link has expired.' };
  }

  const urlCheck = normalizeAndValidateUrl(link.originalUrl);
  if (!urlCheck.valid) {
    return { ok: false, status: 400, reason: 'invalid_destination', message: 'Destination URL is invalid.' };
  }

  return { ok: true, link, destinationUrl: urlCheck.normalizedUrl };
}

/**
 * Record a click event and increment link clickCount without blocking the redirect response.
 */
export function recordClickAsync(linkId, headers = {}) {
  const userAgent = headers['user-agent'] || '';
  const parser = new UAParser(userAgent);
  const device = parser.getDevice();
  const browser = parser.getBrowser();

  const deviceType = normalizeDeviceType(device.type);
  const browserName = browser.name || 'Unknown';
  const referrer = extractReferrerHost(headers.referer || headers.referrer);
  const country = headers['cf-ipcountry'] || headers['x-vercel-ip-country'] || 'Unknown';

  // Fire-and-forget; log errors without delaying redirect
  Promise.all([
    Link.updateOne({ _id: linkId }, { $inc: { clickCount: 1 } }),
    ClickEvent.create({
      linkId,
      clickedAt: new Date(),
      deviceType,
      browser: browserName,
      referrer,
      country,
    }),
  ]).catch((err) => {
    console.error('[Redirect] Failed to record click event:', err.message);
  });
}
