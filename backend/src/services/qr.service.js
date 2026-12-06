import Link from '../models/Link.js';
import QRDesign from '../models/QRDesign.js';

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function createQRDesign(userId, { linkId, name, designConfig }) {
  const link = await Link.findOne({ _id: linkId, userId }).select('_id');
  if (!link) {
    throw createHttpError(404, 'Target short link not found.');
  }

  const qrDesign = await QRDesign.create({
    userId,
    linkId,
    name: name || 'Untitled QR',
    designConfig,
  });

  return qrDesign.populate('linkId', 'shortCode originalUrl title isActive');
}

export async function listQRDesigns(userId) {
  return QRDesign.find({ userId })
    .populate('linkId', 'shortCode originalUrl title isActive')
    .sort({ createdAt: -1 })
    .select('-__v');
}

export async function getQRDesignById(userId, qrId) {
  const design = await QRDesign.findOne({ _id: qrId, userId })
    .populate('linkId', 'shortCode originalUrl title isActive')
    .select('-__v');

  if (!design) {
    throw createHttpError(404, 'QR design not found.');
  }
  return design;
}

export async function updateQRDesign(userId, qrId, updates) {
  const design = await QRDesign.findOne({ _id: qrId, userId }).select('-__v');
  if (!design) {
    throw createHttpError(404, 'QR design not found.');
  }

  if (updates.linkId !== undefined) {
    const link = await Link.findOne({ _id: updates.linkId, userId }).select('_id');
    if (!link) {
      throw createHttpError(404, 'Target short link not found.');
    }
    design.linkId = updates.linkId;
  }

  if (updates.name !== undefined) design.name = updates.name;
  if (updates.designConfig !== undefined) design.designConfig = updates.designConfig;

  await design.save();
  return design.populate('linkId', 'shortCode originalUrl title isActive');
}

export async function deleteQRDesign(userId, qrId) {
  const deleted = await QRDesign.findOneAndDelete({ _id: qrId, userId });
  if (!deleted) {
    throw createHttpError(404, 'QR design not found.');
  }
  return deleted;
}
