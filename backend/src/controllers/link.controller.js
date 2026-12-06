import * as linkService from '../services/link.service.js';

export async function createLink(req, res, next) {
  try {
    const link = await linkService.createLink(req.user._id, req.validated.body);
    return res.status(201).json({
      status: 'success',
      link,
    });
  } catch (error) {
    return next(error);
  }
}

export async function checkAlias(req, res, next) {
  try {
    const result = await linkService.checkAliasAvailability(req.validated.query.shortCode);
    return res.status(200).json({
      status: 'success',
      ...result,
    });
  } catch (error) {
    return next(error);
  }
}

export async function listLinks(req, res, next) {
  try {
    const result = await linkService.listUserLinks(req.user._id, req.validated.query);
    return res.status(200).json({
      status: 'success',
      ...result,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getLink(req, res, next) {
  try {
    const link = await linkService.getUserLinkById(req.user._id, req.validated.params.id);
    return res.status(200).json({
      status: 'success',
      link,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateLink(req, res, next) {
  try {
    const link = await linkService.updateUserLink(
      req.user._id,
      req.validated.params.id,
      req.validated.body
    );
    return res.status(200).json({
      status: 'success',
      link,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteLink(req, res, next) {
  try {
    await linkService.deleteUserLink(req.user._id, req.validated.params.id);
    return res.status(200).json({
      status: 'success',
      message: 'Link deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
