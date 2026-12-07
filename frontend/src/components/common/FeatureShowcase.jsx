import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, ExternalLink, Link2, QrCode, TrendingUp } from 'lucide-react';

function MiniRoundedQR() {
  return (
    <svg width="46" height="46" viewBox="0 0 21 21" fill="none" aria-hidden="true">
      <rect width="21" height="21" rx="2" fill="#FAF7F0" />
      <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.4" stroke="#111111" strokeWidth="1.2" />
      <rect x="3.3" y="3.3" width="1.9" height="1.9" rx="0.8" fill="#111111" />
      <rect x="14" y="1.5" width="5.5" height="5.5" rx="1.4" stroke="#111111" strokeWidth="1.2" />
      <rect x="15.8" y="3.3" width="1.9" height="1.9" rx="0.8" fill="#111111" />
      <rect x="1.5" y="14" width="5.5" height="5.5" rx="1.4" stroke="#111111" strokeWidth="1.2" />
      <rect x="3.3" y="15.8" width="1.9" height="1.9" rx="0.8" fill="#111111" />
      <g fill="#111111">
        <rect x="9" y="2" width="1.8" height="1.8" rx="0.6" />
        <rect x="11.5" y="4.2" width="1.8" height="1.8" rx="0.6" />
        <rect x="9" y="6.5" width="1.8" height="1.8" rx="0.6" />
        <rect x="2" y="9" width="1.8" height="1.8" rx="0.6" />
        <rect x="5" y="9.5" width="1.8" height="1.8" rx="0.6" />
        <rect x="9" y="9.2" width="2.4" height="2.4" rx="0.8" fill="#D9541E" />
        <rect x="13" y="9.5" width="1.8" height="1.8" rx="0.6" />
        <rect x="17" y="9" width="2" height="1.8" rx="0.6" />
        <rect x="9" y="13.5" width="1.8" height="1.8" rx="0.6" />
        <rect x="12.5" y="13" width="2.2" height="2.2" rx="0.7" />
        <rect x="16.5" y="13.5" width="2" height="1.8" rx="0.6" />
        <rect x="10" y="17" width="1.8" height="1.8" rx="0.6" />
        <rect x="14" y="16.8" width="1.8" height="1.8" rx="0.6" />
        <rect x="17" y="17" width="1.8" height="1.8" rx="0.6" />
      </g>
    </svg>
  );
}

export default function FeatureShowcase({ isSignedIn }) {
  const linkTarget = (path) => (isSignedIn ? path : '/login');

  return (
    <section
      id="features"
      className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-20 sm:pt-12 sm:pb-28 relative scroll-mt-16"
    >
      {/* Section Header */}
      <div className="text-center max-w-xl mx-auto mb-14 animate-velox-fade-up" style={{ animationDelay: '240ms' }}>
        <p className="text-sm sm:text-base text-ink-muted">
          A complete toolkit to shorten, share and track your links effortlessly.
        </p>
      </div>

      {/* Flowing Burnt-Orange Connecting Ribbon (Desktop) */}
      <div className="relative">
        <svg
          viewBox="0 0 1120 220"
          fill="none"
          aria-hidden="true"
          className="hidden lg:block absolute -top-6 left-0 w-full h-56 pointer-events-none"
          preserveAspectRatio="none"
        >
          <path
            d="M -20 120 C 160 80, 260 155, 420 140 C 580 125, 680 175, 840 105 C 940 60, 1020 35, 1140 48"
            stroke="#D9541E"
            strokeWidth="2"
            strokeOpacity="0.45"
            strokeLinecap="round"
          />
          <path
            d="M -20 120 C 160 80, 260 155, 420 140 C 580 125, 680 175, 840 105 C 940 60, 1020 35, 1140 48"
            stroke="#D9541E"
            strokeWidth="2.5"
            strokeDasharray="10 26"
            strokeLinecap="round"
            className="animate-velox-orbit-flow"
            strokeOpacity="0.85"
          />
        </svg>

        {/* 3 Staggered Tilted Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-7 items-stretch">
          {/* Card 1: Managed Short Links */}
          <div
            className="relative group animate-velox-fade-up"
            style={{ animationDelay: '280ms' }}
          >
            {/* Floating Mini Badge */}
            <div className="hidden sm:flex absolute -top-4 right-5 z-10 w-12 h-12 rounded-2xl bg-surface border border-border shadow-[0_12px_24px_-8px_rgba(17,17,17,0.18)] items-center justify-center animate-velox-float-pill group-hover:scale-105 transition-transform">
              <ExternalLink className="w-5 h-5 text-ink" />
            </div>

            <div className="h-full p-7 rounded-2xl border border-border border-l-[3px] border-l-accent bg-surface shadow-[0_18px_36px_-18px_rgba(17,17,17,0.16)] lg:-rotate-2 lg:group-hover:rotate-0 group-hover:-translate-y-1.5 group-hover:border-ink/30 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-5">
                  <Link2 className="w-5 h-5 text-accent" />
                </div>
                <h2 className="text-lg font-semibold mb-2">Managed Short Links</h2>
                <p className="text-sm text-ink-muted leading-relaxed mb-6">
                  Generate random codes or custom aliases, set expiry dates, toggle active status, and edit destinations anytime.
                </p>
              </div>
              <div>
                <Link
                  to={linkTarget('/links')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-cream text-xs font-medium text-ink hover:bg-ink hover:text-cream transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>Shorten Now</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2: Bespoke QR Studio */}
          <div
            className="relative group lg:translate-y-6 animate-velox-fade-up"
            style={{ animationDelay: '360ms' }}
          >
            {/* Floating Mini QR Tile */}
            <div className="hidden sm:flex absolute -top-6 right-5 z-10 p-2 rounded-2xl bg-surface border border-border shadow-[0_14px_28px_-8px_rgba(17,17,17,0.2)] animate-velox-float-qr group-hover:scale-105 transition-transform">
              <MiniRoundedQR />
            </div>

            <div className="h-full p-7 rounded-2xl border border-border border-l-[3px] border-l-accent bg-surface shadow-[0_18px_36px_-18px_rgba(17,17,17,0.16)] lg:rotate-1 lg:group-hover:rotate-0 group-hover:-translate-y-1.5 group-hover:border-ink/30 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-5">
                  <QrCode className="w-5 h-5 text-accent" />
                </div>
                <h2 className="text-lg font-semibold mb-2">Bespoke QR Studio</h2>
                <p className="text-sm text-ink-muted leading-relaxed mb-6">
                  Style dot patterns, eye shapes, gradients, frames, CTA labels, and logos with instant PNG and SVG exports.
                </p>
              </div>
              <div>
                <Link
                  to={linkTarget('/qr-studio')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-cream text-xs font-medium text-ink hover:bg-ink hover:text-cream transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>Create QR</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Card 3: Clear Click Analytics */}
          <div
            className="relative group animate-velox-fade-up"
            style={{ animationDelay: '440ms' }}
          >
            {/* Floating Mini Click Stat */}
            <div
              className="hidden sm:flex absolute -top-5 right-5 z-10 px-3.5 py-2 rounded-2xl bg-surface border border-border shadow-[0_12px_24px_-8px_rgba(17,17,17,0.18)] items-center gap-2.5 animate-velox-float-pill group-hover:scale-105 transition-transform"
              style={{ animationDelay: '1.1s' }}
            >
              <TrendingUp className="w-4 h-4 text-accent" />
              <div className="leading-tight">
                <p className="font-mono text-xs font-semibold text-ink">12.5K</p>
                <p className="text-[10px] text-ink-muted">Total Clicks</p>
              </div>
            </div>

            <div className="h-full p-7 rounded-2xl border border-border border-l-[3px] border-l-accent bg-surface shadow-[0_18px_36px_-18px_rgba(17,17,17,0.16)] lg:rotate-[1.5deg] lg:group-hover:rotate-0 group-hover:-translate-y-1.5 group-hover:border-ink/30 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-5">
                  <BarChart3 className="w-5 h-5 text-accent" />
                </div>
                <h2 className="text-lg font-semibold mb-2">Clear Click Analytics</h2>
                <p className="text-sm text-ink-muted leading-relaxed mb-6">
                  Track click trends, browsers, device types, and top referrers without invasive raw IP retention.
                </p>
              </div>
              <div>
                <Link
                  to={linkTarget('/analytics')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-cream text-xs font-medium text-ink hover:bg-ink hover:text-cream transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>View Stats</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
