import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Copy,
  Check,
  Search,
  Plus,
  Pencil,
  Trash2,
  QrCode,
  BarChart3,
  ExternalLink,
  Power,
  X,
} from 'lucide-react';
import {
  listLinks,
  checkAlias,
  createLink,
  updateLink,
  deleteLink,
} from '../services/links.js';
import { buildShortUrl, getErrorMessage } from '../services/api.js';

export default function Links() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Create Form
  const [originalUrl, setOriginalUrl] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [title, setTitle] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [aliasStatus, setAliasStatus] = useState(null);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Copy feedback
  const [copiedId, setCopiedId] = useState(null);

  // Edit modal
  const [editingLink, setEditingLink] = useState(null);
  const [editUrl, setEditUrl] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editExpiresAt, setEditExpiresAt] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadLinks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listLinks({
        ...(search.trim() ? { search: search.trim() } : {}),
        status: statusFilter,
      });
      setLinks(data.links);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load links.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadLinks();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadLinks]);

  const handleCheckAlias = async () => {
    const trimmed = shortCode.trim();
    if (!trimmed) {
      setAliasStatus(null);
      return;
    }
    try {
      const res = await checkAlias(trimmed);
      setAliasStatus(res);
    } catch (err) {
      setAliasStatus({ available: false, reason: getErrorMessage(err) });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setCreating(true);

    try {
      const payload = {
        originalUrl: originalUrl.trim(),
        ...(shortCode.trim() ? { shortCode: shortCode.trim() } : {}),
        ...(title.trim() ? { title: title.trim() } : {}),
        ...(expiresAt ? { expiresAt: new Date(expiresAt).toISOString() } : {}),
      };
      const created = await createLink(payload);
      setOriginalUrl('');
      setShortCode('');
      setTitle('');
      setExpiresAt('');
      setAliasStatus(null);
      setFormSuccess(`Created short link: ${buildShortUrl(created.shortCode)}`);
      await loadLinks();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Could not create link.'));
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async (link) => {
    const url = buildShortUrl(link.shortCode);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(link._id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleToggleActive = async (link) => {
    try {
      const updated = await updateLink(link._id, { isActive: !link.isActive });
      setLinks((prev) => prev.map((l) => (l._id === updated._id ? updated : l)));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update link status.'));
    }
  };

  const openEditModal = (link) => {
    setEditingLink(link);
    setEditUrl(link.originalUrl);
    setEditTitle(link.title || '');
    setEditExpiresAt(link.expiresAt ? new Date(link.expiresAt).toISOString().slice(0, 16) : '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingLink) return;
    setSavingEdit(true);
    try {
      const updated = await updateLink(editingLink._id, {
        originalUrl: editUrl.trim(),
        title: editTitle.trim(),
        expiresAt: editExpiresAt ? new Date(editExpiresAt).toISOString() : null,
      });
      setLinks((prev) => prev.map((l) => (l._id === updated._id ? updated : l)));
      setEditingLink(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save changes.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (link) => {
    if (!window.confirm(`Delete "/s/${link.shortCode}" and its analytics?`)) return;
    try {
      await deleteLink(link._id);
      setLinks((prev) => prev.filter((l) => l._id !== link._id));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete link.'));
    }
  };

  const getBadge = (link) => {
    const isExpired = link.expiresAt && new Date(link.expiresAt) <= new Date();
    if (!link.isActive) {
      return <span className="px-2 py-0.5 rounded text-xs bg-surface-muted text-ink-muted">Disabled</span>;
    }
    if (isExpired) {
      return <span className="px-2 py-0.5 rounded text-xs bg-amber-100 text-amber-900">Expired</span>;
    }
    return <span className="px-2 py-0.5 rounded text-xs bg-emerald-100 text-emerald-900">Active</span>;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl tracking-tight">Links</h1>
        <p className="text-sm text-ink-muted mt-1">
          Shorten URLs, customize aliases, and manage destinations.
        </p>
      </div>

      {/* Create Link Form */}
      <section className="p-6 rounded-2xl border border-border bg-surface">
        <h2 className="text-base font-semibold mb-4">Create New Short Link</h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                Destination URL *
              </label>
              <input
                type="url"
                required
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                placeholder="https://example.com/article"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-cream/60 text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                Custom Alias (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={shortCode}
                  onChange={(e) => {
                    setShortCode(e.target.value);
                    setAliasStatus(null);
                  }}
                  placeholder="my-launch"
                  className="flex-1 px-3.5 py-2.5 rounded-lg border border-border bg-cream/60 text-sm font-mono focus:outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={handleCheckAlias}
                  className="px-3.5 py-2.5 rounded-lg border border-border bg-cream text-xs font-medium hover:bg-surface-muted cursor-pointer"
                >
                  Check
                </button>
              </div>
              {aliasStatus && (
                <p className={`mt-1.5 text-xs ${aliasStatus.available ? 'text-emerald-700' : 'text-red-700'}`}>
                  {aliasStatus.available
                    ? `"${aliasStatus.shortCode}" is available.`
                    : aliasStatus.reason || 'Alias unavailable.'}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                Title (Optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Spring Campaign"
                maxLength={120}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-cream/60 text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                Expiry Date (Optional)
              </label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-cream/60 text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-sm text-red-700">
              {formError}
            </p>
          )}
          {formSuccess && (
            <p className="text-sm text-emerald-700 font-mono">
              {formSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{creating ? 'Creating...' : 'Shorten URL'}</span>
          </button>
        </form>
      </section>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code, title, or destination..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-surface text-sm focus:outline-none focus:border-accent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter links by status"
          className="px-3.5 py-2.5 rounded-lg border border-border bg-surface text-sm focus:outline-none focus:border-accent"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl border border-red-300 bg-red-50 text-red-900 text-sm">
          {error}
        </div>
      )}

      {/* Links List */}
      <section className="space-y-3">
        {loading ? (
          <div className="h-32 rounded-2xl border border-border bg-surface animate-pulse" />
        ) : links.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-border bg-surface text-center text-sm text-ink-muted">
            No links found. Create your first short link above.
          </div>
        ) : (
          links.map((link) => {
            const fullShort = buildShortUrl(link.shortCode);
            return (
              <div
                key={link._id}
                className="p-5 rounded-2xl border border-border bg-surface flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-medium text-sm">
                      {link.title || `/s/${link.shortCode}`}
                    </h3>
                    {getBadge(link)}
                    <span className="text-xs font-mono text-ink-muted">
                      {link.clickCount} clicks
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-accent">
                    <a
                      href={fullShort}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline inline-flex items-center gap-1"
                    >
                      <span>{fullShort}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-ink-muted truncate">{link.originalUrl}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(link)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-cream text-xs font-medium hover:bg-surface-muted cursor-pointer"
                  >
                    {copiedId === link._id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <Link
                    to={`/qr-studio?linkId=${link._id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-cream text-xs font-medium hover:bg-surface-muted"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>QR</span>
                  </Link>

                  <Link
                    to={`/analytics?linkId=${link._id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-cream text-xs font-medium hover:bg-surface-muted"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Stats</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(link)}
                    title={link.isActive ? 'Disable link' : 'Enable link'}
                    className="p-2 rounded-lg border border-border bg-cream hover:bg-surface-muted cursor-pointer"
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(link)}
                    title="Edit link"
                    className="p-2 rounded-lg border border-border bg-cream hover:bg-surface-muted cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(link)}
                    title="Delete link"
                    className="p-2 rounded-lg border border-border bg-cream text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Edit Modal */}
      {editingLink && (
        <div className="fixed inset-0 z-40 bg-ink/40 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Edit Link (/s/{editingLink.shortCode})</h2>
              <button
                type="button"
                onClick={() => setEditingLink(null)}
                className="p-1.5 rounded-lg hover:bg-surface-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1">
                  Destination URL
                </label>
                <input
                  type="url"
                  required
                  value={editUrl}
                  onChange={(e) => setEditUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-cream/60 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  maxLength={120}
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-cream/60 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1">
                  Expiry Date (leave blank to clear)
                </label>
                <input
                  type="datetime-local"
                  value={editExpiresAt}
                  onChange={(e) => setEditExpiresAt(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-cream/60 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLink(null)}
                  className="px-4 py-2 rounded-lg border border-border text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
                >
                  {savingEdit ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
