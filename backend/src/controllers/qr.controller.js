import * as qrService from '../services/qr.service.js';

export async function createQR(req, res, next) {
  try {
    const qrDesign = await qrService.createQRDesign(req.user._id, req.validated.body);
    return res.status(201).json({ status: 'success', qrDesign });
  } catch (error) {
    return next(error);
  }
}

export async function listQRs(req, res, next) {
  try {
    const qrDesigns = await qrService.listQRDesigns(req.user._id);
    return res.status(200).json({ status: 'success', qrDesigns });
  } catch (error) {
    return next(error);
  }
}

export async function getQR(req, res, next) {
  try {
    const qrDesign = await qrService.getQRDesignById(req.user._id, req.validated.params.id);
    return res.status(200).json({ status: 'success', qrDesign });
  } catch (error) {
    return next(error);
  }
}

export async function updateQR(req, res, next) {
  try {
    const qrDesign = await qrService.updateQRDesign(
      req.user._id,
      req.validated.params.id,
      req.validated.body
    );
    return res.status(200).json({ status: 'success', qrDesign });
  } catch (error) {
    return next(error);
  }
}

export async function deleteQR(req, res, next) {
  try {
    await qrService.deleteQRDesign(req.user._id, req.validated.params.id);
    return res.status(200).json({ status: 'success', message: 'QR design deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}
