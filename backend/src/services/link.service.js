import Link from '../models/Link.js';
import ClickEvent from '../models/ClickEvent.js';
import QRDesign from '../models/QRDesign.js';
import { generateShortCode, validateShortCode } from '../utils/url.js';

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Create a new short link for a user.
 */
export async function createLink(userId, { originalUrl, shortCode, title, isActive, expiresAt }) {
  let finalCode = shortCode;

  if (finalCode) {
    const existing = await Link.exists({ shortCode: finalCode });
    if (existing) {
      throw createHttpError(409, 'This short code is already in use.');
    }
  } else {
    let attempts = 0;
    while (attempts < 5) {
      const candidate = generateShortCode(7);
      const existing = await Link.exists({ shortCode: candidate });
      if (!existing) {
        finalCode = candidate;
        break;
      }
      attempts += 1;
    }

    if (!finalCode) {
      throw createHttpError(500, 'Could not generate a unique short code. Please try again.');
    }
  }

  try {
    const link = await Link.create({
      userId,
      shortCode: finalCode,
      originalUrl,
      title: title ?? '',
      isActive: isActive ?? true,
      expiresAt: expiresAt ?? null,
    });
    return link;
  } catch (error) {
    if (error.code === 11000) {
      throw createHttpError(409, 'This short code is already in use.');
    }
    throw error;
  }
}

/**
 * Check whether a custom alias is valid and available.
 */
export async function checkAliasAvailability(rawCode) {
  const validation = validateShortCode(rawCode);
  if (!validation.valid) {
    return {
      shortCode: typeof rawCode === 'string' ? rawCode.trim() : '',
      available: false,
      reason: validation.error,
    };
  }

  const existing = await Link.exists({ shortCode: validation.shortCode });
  return {
    shortCode: validation.shortCode,
    available: !existing,
    ...(existing ? { reason: 'This short code is already in use.' } : {}),
  };
}

/**
 * List links owned by the authenticated user with optional search, status filter, and pagination.
 */
export async function listUserLinks(userId, { search, status = 'all', page = 1, limit = 20 }) {
  const query = { userId };
  const now = new Date();

  if (search) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { shortCode: regex },
      { title: regex },
      { originalUrl: regex },
    ];
  }

  if (status === 'active') {
    query.isActive = true;
    query.$and = [
      { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] },
    ];
  } else if (status === 'disabled') {
    query.isActive = false;
  } else if (status === 'expired') {
    query.expiresAt = { $ne: null, $lte: now };
  }

  const skip = (page - 1) * limit;

  const [links, total] = await Promise.all([
    Link.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).select('-__v'),
    Link.countDocuments(query),
  ]);

  return {
    links,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

/**
 * Get a single link owned by the user.
 */
export async function getUserLinkById(userId, linkId) {
  const link = await Link.findOne({ _id: linkId, userId }).select('-__v');
  if (!link) {
    throw createHttpError(404, 'Link not found.');
  }
  return link;
}

/**
 * Update a link owned by the user.
 */
export async function updateUserLink(userId, linkId, updates) {
  const link = await Link.findOne({ _id: linkId, userId }).select('-__v');
  if (!link) {
    throw createHttpError(404, 'Link not found.');
  }

  if (updates.originalUrl !== undefined) link.originalUrl = updates.originalUrl;
  if (updates.title !== undefined) link.title = updates.title;
  if (updates.isActive !== undefined) link.isActive = updates.isActive;
  if (updates.expiresAt !== undefined) link.expiresAt = updates.expiresAt;

  await link.save();
  return link;
}

/**
 * Delete a link owned by the user along with its click events and QR designs.
 */
export async function deleteUserLink(userId, linkId) {
  const deleted = await Link.findOneAndDelete({ _id: linkId, userId });
  if (!deleted) {
    throw createHttpError(404, 'Link not found.');
  }

  await Promise.all([
    ClickEvent.deleteMany({ linkId: deleted._id }),
    QRDesign.deleteMany({ linkId: deleted._id, userId }),
  ]);

  return deleted;
}
