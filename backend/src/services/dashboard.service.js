import Link from '../models/Link.js';
import QRDesign from '../models/QRDesign.js';
import { getClickTrends } from './analytics.service.js';

export async function getDashboardOverview(userId) {
  const [links, totalQRDesigns] = await Promise.all([
    Link.find({ userId }).select('isActive expiresAt clickCount'),
    QRDesign.countDocuments({ userId }),
  ]);

  const now = new Date();
  const totalLinks = links.length;
  const activeLinks = links.filter(
    (l) => l.isActive && (!l.expiresAt || l.expiresAt > now)
  ).length;
  const totalClicks = links.reduce((sum, l) => sum + (l.clickCount || 0), 0);

  return {
    totalLinks,
    activeLinks,
    totalClicks,
    totalQRDesigns,
  };
}

export async function getRecentLinks(userId, limit = 5) {
  return Link.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-__v');
}

export async function getPopularLinks(userId, limit = 5) {
  return Link.find({ userId })
    .sort({ clickCount: -1, createdAt: -1 })
    .limit(limit)
    .select('-__v');
}

export async function getDashboardActivity(userId, days = 14) {
  return getClickTrends(userId, { days });
}
