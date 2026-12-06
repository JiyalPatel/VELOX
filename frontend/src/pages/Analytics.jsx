import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { listLinks } from '../services/links.js';
import { fetchOverviewAnalytics, fetchLinkAnalytics } from '../services/analytics.js';
import { getErrorMessage } from '../services/api.js';
import ClickActivityChart from '../components/charts/ClickActivityChart.jsx';

function BreakdownList({ title, items = [] }) {
  const max = items.reduce((m, item) => Math.max(m, item.count), 0) || 1;
  return (
    <div className="p-6 rounded-2xl border border-border bg-surface space-y-4">
      <h2 className="text-base font-semibold">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-ink-muted py-4">No data recorded yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium capitalize">{item.name || 'Unknown'}</span>
                <span className="font-mono text-ink-muted">{item.count}</span>
              </div>
              <div className="h-2 rounded-full bg-cream overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.round((item.count / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Analytics() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLinkId = searchParams.get('linkId') || '';

  const [days, setDays] = useState(30);
  const [links, setLinks] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    listLinks({ limit: 100 })
      .then((res) => {
        if (active) setLinks(res.links || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = selectedLinkId
          ? await fetchLinkAnalytics(selectedLinkId, days)
          : await fetchOverviewAnalytics(days);
        if (active) setData(res);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load analytics.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [selectedLinkId, days]);

  const handleLinkChange = (value) => {
    if (value) {
      setSearchParams({ linkId: value });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-tight">Analytics</h1>
          <p className="text-sm text-ink-muted mt-1">
            Click trends, device types, browsers, and top referrers.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={selectedLinkId}
            onChange={(e) => handleLinkChange(e.target.value)}
            aria-label="Select link for analytics"
            className="px-3.5 py-2 rounded-lg border border-border bg-surface text-sm"
          >
            <option value="">All Links</option>
            {links.map((l) => (
              <option key={l._id} value={l._id}>
                {l.title ? `${l.title} (/s/${l.shortCode})` : `/s/${l.shortCode}`}
              </option>
            ))}
          </select>

          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-label="Select time range"
            className="px-3.5 py-2 rounded-lg border border-border bg-surface text-sm"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </div>

      {/* QR Attribution Note */}
      <div className="p-4 rounded-xl border border-border bg-surface flex items-start gap-3 text-xs text-ink-muted">
        <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
        <p>
          QR codes encode the same short URL (<span className="font-mono">/s/:shortCode</span>) as regular links, so total clicks include both direct visits and QR scans combined.
        </p>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl border border-red-300 bg-red-50 text-red-900 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-72 rounded-2xl border border-border bg-surface animate-pulse" />
      ) : (
        <>
          <section className="p-6 rounded-2xl border border-border bg-surface">
            <h2 className="text-base font-semibold mb-4">
              Click Trends (Last {days} Days)
            </h2>
            <ClickActivityChart data={data?.trends || []} height={280} />
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <BreakdownList title="Devices" items={data?.devices || []} />
            <BreakdownList title="Browsers" items={data?.browsers || []} />
            <BreakdownList title="Top Referrers" items={data?.referrers || []} />
          </div>

          {!selectedLinkId && data?.popularLinks?.length > 0 && (
            <section className="p-6 rounded-2xl border border-border bg-surface">
              <h2 className="text-base font-semibold mb-4">Top Performing Links</h2>
              <div style={{ width: '100%', height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.popularLinks.map((l) => ({
                      name: `/s/${l.shortCode}`,
                      clicks: l.clickCount,
                    }))}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#57534E' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FAF7F0',
                        borderColor: '#DDD5C3',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="clicks" fill="#D9541E" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
