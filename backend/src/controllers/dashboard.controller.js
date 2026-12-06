import * as dashboardService from '../services/dashboard.service.js';

export async function getOverview(req, res, next) {
  try {
    const overview = await dashboardService.getDashboardOverview(req.user._id);
    return res.status(200).json({ status: 'success', overview });
  } catch (error) {
    return next(error);
  }
}

export async function getRecentLinks(req, res, next) {
  try {
    const links = await dashboardService.getRecentLinks(req.user._id);
    return res.status(200).json({ status: 'success', links });
  } catch (error) {
    return next(error);
  }
}

export async function getPopularLinks(req, res, next) {
  try {
    const links = await dashboardService.getPopularLinks(req.user._id);
    return res.status(200).json({ status: 'success', links });
  } catch (error) {
    return next(error);
  }
}

export async function getActivity(req, res, next) {
  try {
    const activity = await dashboardService.getDashboardActivity(
      req.user._id,
      req.validated.query.days
    );
    return res.status(200).json({ status: 'success', activity });
  } catch (error) {
    return next(error);
  }
}
