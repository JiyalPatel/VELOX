import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Link2, MousePointerClick, CheckCircle2, QrCode, Plus, ArrowUpRight } from 'lucide-react';
import {
  fetchDashboardOverview,
  fetchRecentLinks,
  fetchPopularLinks,
  fetchDashboardActivity,
} from '../services/dashboard.js';
import { buildShortUrl, getErrorMessage } from '../services/api.js';
import ClickActivityChart from '../components/charts/ClickActivityChart.jsx';

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [recentLinks, setRecentLinks] = useState([]);
  const [popularLinks, setPopularLinks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [ov, recent, popular, act] = await Promise.all([
          fetchDashboardOverview(),
          fetchRecentLinks(),
          fetchPopularLinks(),
          fetchDashboardActivity(14),
        ]);
        if (!active) return;
        setOverview(ov);
        setRecentLinks(recent);
        setPopularLinks(popular);
        setActivity(act);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Failed to load dashboard data.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-48 bg-surface-muted rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-surface rounded-2xl border border-border animate-pulse" />
          ))}
        </div>
        <div className="h-72 bg-surface rounded-2xl border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-tight">Overview</h1>
          <p className="text-sm text-ink-muted mt-1">
            Your short links, QR codes, and recent click activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/links"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Link</span>
          </Link>
          <Link
            to="/qr-studio"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-surface text-ink text-sm font-medium hover:bg-surface-muted transition-colors"
          >
            <QrCode className="w-4 h-4" />
            <span>Create QR</span>
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl border border-red-300 bg-red-50 text-red-900 text-sm">
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between text-ink-muted text-xs uppercase tracking-wider mb-3">
            <span>Total Links</span>
            <Link2 className="w-4 h-4 text-accent" />
          </div>
          <p className="text-3xl font-semibold tabular-nums">{overview?.totalLinks ?? 0}</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between text-ink-muted text-xs uppercase tracking-wider mb-3">
            <span>Active Links</span>
            <CheckCircle2 className="w-4 h-4 text-accent" />
          </div>
          <p className="text-3xl font-semibold tabular-nums">{overview?.activeLinks ?? 0}</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between text-ink-muted text-xs uppercase tracking-wider mb-3">
            <span>Total Clicks</span>
            <MousePointerClick className="w-4 h-4 text-accent" />
          </div>
          <p className="text-3xl font-semibold tabular-nums">{overview?.totalClicks ?? 0}</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between text-ink-muted text-xs uppercase tracking-wider mb-3">
            <span>Saved QRs</span>
            <QrCode className="w-4 h-4 text-accent" />
          </div>
          <p className="text-3xl font-semibold tabular-nums">{overview?.totalQRDesigns ?? 0}</p>
        </div>
      </div>

      {/* Activity Chart */}
      <section className="p-6 rounded-2xl border border-border bg-surface">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold">Click Activity (Last 14 Days)</h2>
            <p className="text-xs text-ink-muted mt-0.5">Daily redirects across all your links</p>
          </div>
          <Link to="/analytics" className="text-xs font-medium text-accent hover:underline inline-flex items-center gap-1">
            <span>Full analytics</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <ClickActivityChart data={activity} height={260} />
      </section>

      {/* Recent & Popular Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Recent Links</h2>
            <Link to="/links" className="text-xs font-medium text-accent hover:underline">
              View all
            </Link>
          </div>
          {recentLinks.length === 0 ? (
            <p className="text-sm text-ink-muted py-6 text-center">
              No links created yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recentLinks.map((link) => (
                <li key={link._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {link.title || `/s/${link.shortCode}`}
                    </p>
                    <p className="text-xs font-mono text-ink-muted truncate">
                      {buildShortUrl(link.shortCode)}
                    </p>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-cream border border-border shrink-0">
                    {link.clickCount} clicks
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="p-6 rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Popular Links</h2>
            <Link to="/analytics" className="text-xs font-medium text-accent hover:underline">
              Inspect
            </Link>
          </div>
          {popularLinks.length === 0 ? (
            <p className="text-sm text-ink-muted py-6 text-center">
              No click data available yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {popularLinks.map((link) => (
                <li key={link._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {link.title || `/s/${link.shortCode}`}
                    </p>
                    <p className="text-xs text-ink-muted truncate">{link.originalUrl}</p>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-cream border border-border shrink-0">
                    {link.clickCount} clicks
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
