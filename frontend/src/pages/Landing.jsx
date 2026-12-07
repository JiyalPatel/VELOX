import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import BrandMark from '../components/common/BrandMark.jsx';
import HeroGlobeVisual from '../components/common/HeroGlobeVisual.jsx';
import FeatureShowcase from '../components/common/FeatureShowcase.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getGoogleLoginUrl } from '../services/auth.js';

export default function Landing() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col overflow-x-clip">
      {/* Header */}
      <header className="border-b border-border/80 bg-cream/90 backdrop-blur-sm sticky top-0 z-20">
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
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:min-h-[calc(100vh-4rem)] flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-surface text-xs font-semibold uppercase tracking-[0.16em] text-accent mb-6 animate-velox-fade-up"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Short Links &middot; Custom QR Studio &middot; Analytics</span>
              </div>

              <h1
                className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] tracking-tight text-ink mb-6 animate-velox-fade-up"
                style={{ animationDelay: '80ms' }}
              >
                Precision links and editorial QR codes, built for craft.
              </h1>

              <p
                className="text-base sm:text-lg text-ink-muted leading-relaxed mb-8 max-w-xl animate-velox-fade-up"
                style={{ animationDelay: '160ms' }}
              >
                VELOX pairs fast, reliable URL shortening with a customizable browser-side QR studio and clean click analytics.
              </p>

              <div
                className="flex flex-wrap items-center gap-4 animate-velox-fade-up"
                style={{ animationDelay: '240ms' }}
              >
                {!loading && user ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition-all hover:-translate-y-0.5"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <a
                    href={getGoogleLoginUrl()}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition-all hover:-translate-y-0.5"
                  >
                    <span>Continue with Google</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
                {!loading && user ? (
                  <Link
                    to="/links"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-border bg-surface text-ink font-medium hover:bg-surface-muted transition-colors"
                  >
                    <span>Manage Links</span>
                  </Link>
                ) : (
                  <a
                    href="#features"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-border bg-surface text-ink font-medium hover:bg-surface-muted transition-colors"
                  >
                    <span>Explore features</span>
                  </a>
                )}
              </div>

              {/* Spec Strip */}
              <div
                className="mt-10 pt-6 border-t border-border/80 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-ink-muted animate-velox-fade-up"
                style={{ animationDelay: '320ms' }}
              >
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  <span className="font-mono">HTTP 302</span>
                  <span>Instant Redirects</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  <span className="font-mono">PNG / SVG</span>
                  <span>Vector QR Exports</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  <span className="font-mono">Google OAuth</span>
                  <span>Zero Passwords</span>
                </div>
              </div>
            </div>

            {/* Right Animated Globe Reference Visual */}
            <div
              className="lg:col-span-5 animate-velox-fade-up"
              style={{ animationDelay: '180ms' }}
            >
              <HeroGlobeVisual />
            </div>
          </div>
        </section>

        {/* Feature Showcase */}
        <FeatureShowcase isSignedIn={Boolean(!loading && user)} />
      </main>

      <footer className="border-t border-border/80 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <span>VELOX &mdash; Short Links &amp; QR Studio</span>
          <span>
            Made by{' '}
            <a
              href="https://github.com/JiyalPatel"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-ink hover:text-accent underline underline-offset-4 transition-colors"
            >
              JiyalPatel
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
