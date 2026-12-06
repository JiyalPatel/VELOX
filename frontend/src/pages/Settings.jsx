import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Trash2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { deleteAccount } from '../services/auth.js';
import { getErrorMessage } from '../services/api.js';

export default function Settings() {
  const { user, logout, setUser } = useAuth();
  const navigate = useNavigate();

  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not sign out.'));
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (confirmText !== 'DELETE') {
      setError('Please type DELETE to confirm account deletion.');
      return;
    }

    setDeleting(true);
    setError('');
    try {
      await deleteAccount();
      setUser(null);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete account.'));
      setDeleting(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Unknown';

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl tracking-tight">Settings</h1>
        <p className="text-sm text-ink-muted mt-1">
          Manage your Google-connected profile and account data.
        </p>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl border border-red-300 bg-red-50 text-red-900 text-sm">
          {error}
        </div>
      )}

      {/* Profile Info */}
      <section className="p-6 rounded-2xl border border-border bg-surface space-y-5">
        <h2 className="text-base font-semibold">Profile</h2>
        <div className="flex items-center gap-4">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-14 h-14 rounded-full object-cover border border-border"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-surface-muted flex items-center justify-center text-lg font-semibold">
              {user?.name?.charAt(0)?.toUpperCase() || 'V'}
            </div>
          )}
          <div>
            <p className="font-medium text-base">{user?.name}</p>
            <p className="text-sm text-ink-muted">{user?.email}</p>
            <p className="text-xs text-ink-muted mt-1">Member since {memberSince}</p>
          </div>
        </div>

        <div className="pt-2 border-t border-border">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-cream text-sm font-medium hover:bg-surface-muted cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="p-6 rounded-2xl border border-red-300 bg-red-50/40 space-y-4">
        <div className="flex items-center gap-2 text-red-900">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="text-base font-semibold">Delete Account</h2>
        </div>
        <p className="text-sm text-ink-muted leading-relaxed">
          Permanently deletes your VELOX account along with all short links, click analytics, and saved QR designs. This action cannot be undone.
        </p>

        <form onSubmit={handleDeleteAccount} className="space-y-3 max-w-sm">
          <label className="block text-xs font-medium text-ink-muted">
            Type <span className="font-mono font-bold text-ink">DELETE</span> to confirm
          </label>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
            className="w-full px-3.5 py-2 rounded-lg border border-red-300 bg-surface text-sm font-mono"
          />
          <button
            type="submit"
            disabled={deleting || confirmText !== 'DELETE'}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-700 text-white text-sm font-medium hover:bg-red-800 disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{deleting ? 'Deleting account...' : 'Delete Account Permanently'}</span>
          </button>
        </form>
      </section>
    </div>
  );
}
