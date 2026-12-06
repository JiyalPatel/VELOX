import { Link } from 'react-router-dom';
import { ArrowRight, Link2, QrCode, BarChart3 } from 'lucide-react';
import BrandMark from '../components/common/BrandMark.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getGoogleLoginUrl } from '../services/auth.js';

export default function Landing() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col">
      {/* Header */}
      <header className="border-b border-border/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandMark to="/" />
          <div className="flex items-center gap-3">
            {!loading && user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-ink text-cream text-sm font-medium hover:bg-ink/90 transition-colors"
              >
                <span>Sign in</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-5">
              Short Links &middot; Custom QR Studio &middot; Analytics
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-tight text-ink mb-6">
              Precision links and editorial QR codes, built for craft.
            </h1>
            <p className="text-lg sm:text-xl text-ink-muted leading-relaxed mb-10 max-w-2xl">
              VELOX pairs fast, reliable URL shortening with a customizable browser-side QR studio and clean click analytics—all in one focused workspace.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              {!loading && user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition-colors"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <a
                  href={getGoogleLoginUrl()}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition-colors"
                >
                  <span>Continue with Google</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              )}
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-border bg-surface text-ink font-medium hover:bg-surface-muted transition-colors"
              >
                <span>Learn more</span>
              </Link>
            </div>
          </div>

          {/* Feature Pillars */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl border border-border bg-surface">
              <div className="w-10 h-10 rounded-lg bg-cream border border-border flex items-center justify-center mb-4">
                <Link2 className="w-5 h-5 text-accent" />
              </div>
              <h2 className="text-lg font-semibold mb-2">Managed Short Links</h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Generate random codes or custom aliases, set expiry dates, toggle active status, and edit destinations anytime.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-surface">
              <div className="w-10 h-10 rounded-lg bg-cream border border-border flex items-center justify-center mb-4">
                <QrCode className="w-5 h-5 text-accent" />
              </div>
              <h2 className="text-lg font-semibold mb-2">Bespoke QR Studio</h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Style dot patterns, eye shapes, gradients, frames, CTA labels, and logos with instant PNG and SVG exports.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-surface">
              <div className="w-10 h-10 rounded-lg bg-cream border border-border flex items-center justify-center mb-4">
                <BarChart3 className="w-5 h-5 text-accent" />
              </div>
              <h2 className="text-lg font-semibold mb-2">Clear Click Analytics</h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Track click trends, browsers, device types, and top referrers without invasive raw IP retention.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/80 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs text-ink-muted">
          <span>VELOX</span>
          <span>Short Links &amp; QR Studio</span>
        </div>
      </footer>
    </div>
  );
}
