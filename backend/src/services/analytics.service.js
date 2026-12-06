import mongoose from 'mongoose';
import Link from '../models/Link.js';
import ClickEvent from '../models/ClickEvent.js';

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function buildDateRange(days) {
  const result = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    result.push(d.toISOString().slice(0, 10));
  }
  return result;
}

async function aggregateBreakdowns(matchStage) {
  const [result] = await ClickEvent.aggregate([
    { $match: matchStage },
    {
      $facet: {
        devices: [
          { $group: { _id: '$deviceType', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $project: { _id: 0, name: '$_id', count: 1 } },
        ],
        browsers: [
          { $group: { _id: '$browser', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 8 },
          { $project: { _id: 0, name: '$_id', count: 1 } },
        ],
        referrers: [
          { $group: { _id: '$referrer', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 8 },
          { $project: { _id: 0, name: '$_id', count: 1 } },
        ],
      },
    },
  ]);

  return {
    devices: result?.devices || [],
    browsers: result?.browsers || [],
    referrers: result?.referrers || [],
  };
}

async function aggregateDailyTrends(matchStage, days) {
  const startDate = new Date();
  startDate.setUTCHours(0, 0, 0, 0);
  startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

  const rows = await ClickEvent.aggregate([
    {
      $match: {
        ...matchStage,
        clickedAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$clickedAt' } },
        clicks: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const countMap = new Map(rows.map((r) => [r._id, r.clicks]));
  return buildDateRange(days).map((date) => ({
    date,
    clicks: countMap.get(date) || 0,
  }));
}

export async function getOverviewAnalytics(userId, days = 30) {
  const userLinks = await Link.find({ userId })
    .select('_id shortCode title originalUrl clickCount isActive expiresAt')
    .sort({ clickCount: -1 });

  const now = new Date();
  const totalLinks = userLinks.length;
  const activeLinks = userLinks.filter(
    (l) => l.isActive && (!l.expiresAt || l.expiresAt > now)
  ).length;
  const totalClicks = userLinks.reduce((sum, l) => sum + (l.clickCount || 0), 0);
  const linkIds = userLinks.map((l) => l._id);

  if (linkIds.length === 0) {
    return {
      totalLinks: 0,
      activeLinks: 0,
      totalClicks: 0,
      popularLinks: [],
      devices: [],
      browsers: [],
      referrers: [],
      trends: buildDateRange(days).map((date) => ({ date, clicks: 0 })),
    };
  }

  const [breakdowns, trends] = await Promise.all([
    aggregateBreakdowns({ linkId: { $in: linkIds } }),
    aggregateDailyTrends({ linkId: { $in: linkIds } }, days),
  ]);

  return {
    totalLinks,
    activeLinks,
    totalClicks,
    popularLinks: userLinks.slice(0, 5),
    ...breakdowns,
    trends,
  };
}

export async function getLinkAnalytics(userId, linkId, days = 30) {
  const link = await Link.findOne({ _id: linkId, userId }).select('-__v');
  if (!link) {
    throw createHttpError(404, 'Link not found.');
  }

  const objectLinkId = new mongoose.Types.ObjectId(linkId);
  const [breakdowns, trends] = await Promise.all([
    aggregateBreakdowns({ linkId: objectLinkId }),
    aggregateDailyTrends({ linkId: objectLinkId }, days),
  ]);

  return {
    link,
    ...breakdowns,
    trends,
  };
}

export async function getClickTrends(userId, { days = 30, linkId }) {
  if (linkId) {
    const link = await Link.findOne({ _id: linkId, userId }).select('_id');
    if (!link) {
      throw createHttpError(404, 'Link not found.');
    }
    return aggregateDailyTrends({ linkId: link._id }, days);
  }

  const userLinks = await Link.find({ userId }).select('_id');
  const linkIds = userLinks.map((l) => l._id);
  if (linkIds.length === 0) {
    return buildDateRange(days).map((date) => ({ date, clicks: 0 }));
  }

  return aggregateDailyTrends({ linkId: { $in: linkIds } }, days);
}
