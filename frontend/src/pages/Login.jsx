import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import BrandMark from '../components/common/BrandMark.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getGoogleLoginUrl } from '../services/auth.js';

export default function Login() {
  const { user, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const [redirecting, setRedirecting] = useState(false);

  const oauthError = searchParams.get('error');

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleGoogleSignIn = () => {
    setRedirecting(true);
    window.location.href = getGoogleLoginUrl();
  };

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col justify-between p-6">
      <div className="max-w-6xl w-full mx-auto">
        <BrandMark to="/" />
      </div>

      <div className="max-w-md w-full mx-auto my-12 p-8 rounded-2xl border border-border bg-surface">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent mb-3">
          Welcome to VELOX
        </p>
        <h1 className="font-serif text-4xl leading-tight mb-3">
          Sign in to your studio
        </h1>
        <p className="text-sm text-ink-muted mb-6 leading-relaxed">
          Use your Google account to manage short links, design custom QR codes, and inspect click analytics.
        </p>

        {oauthError && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-lg border border-red-300 bg-red-50 text-red-900 text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Google sign-in could not be completed. Please try again.</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading || redirecting}
          className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover disabled:opacity-60 transition-colors cursor-pointer"
        >
          <span>{redirecting ? 'Redirecting to Google...' : 'Continue with Google'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <p className="mt-5 text-xs text-ink-muted text-center">
          Google OAuth is the only sign-in method. No passwords are stored.
        </p>
      </div>

      <div className="text-center text-xs text-ink-muted">
        VELOX &mdash; URL Shortener &amp; QR Studio
      </div>
    </div>
  );
}
