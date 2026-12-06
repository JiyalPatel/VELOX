import * as analyticsService from '../services/analytics.service.js';

export async function getOverview(req, res, next) {
  try {
    const data = await analyticsService.getOverviewAnalytics(
      req.user._id,
      req.validated.query.days
    );
    return res.status(200).json({ status: 'success', ...data });
  } catch (error) {
    return next(error);
  }
}

export async function getLinkAnalytics(req, res, next) {
  try {
    const data = await analyticsService.getLinkAnalytics(
      req.user._id,
      req.validated.params.id,
      req.validated.query.days
    );
    return res.status(200).json({ status: 'success', ...data });
  } catch (error) {
    return next(error);
  }
}

export async function getTrends(req, res, next) {
  try {
    const trends = await analyticsService.getClickTrends(req.user._id, req.validated.query);
    return res.status(200).json({ status: 'success', trends });
  } catch (error) {
    return next(error);
  }
}
