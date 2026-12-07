import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Download, Plus, RotateCcw, Save, Upload, X } from 'lucide-react';
import { checkAlias, createLink, listLinks } from '../services/links.js';
import { createQRDesign, getQRDesign, updateQRDesign } from '../services/qr.js';
import { buildShortUrl, getErrorMessage } from '../services/api.js';
import QRCodePreview, { DEFAULT_QR_CONFIG } from '../components/qr/QRCodePreview.jsx';

export default function QRStudio() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const qrRef = useRef(null);

  const initialLinkId = searchParams.get('linkId') || '';
  const designId = searchParams.get('designId') || '';

  const [links, setLinks] = useState([]);
  const [linkMode, setLinkMode] = useState('existing');
  const [selectedLinkId, setSelectedLinkId] = useState(initialLinkId);
  const [newOriginalUrl, setNewOriginalUrl] = useState('');
  const [newShortCode, setNewShortCode] = useState('');
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [aliasStatus, setAliasStatus] = useState(null);
  const [name, setName] = useState('My Custom QR');
  const [config, setConfig] = useState(DEFAULT_QR_CONFIG);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const linksRes = await listLinks({ limit: 100 });
        if (!active) return;
        const userLinks = linksRes.links || [];
        setLinks(userLinks);

        if (designId) {
          const existing = await getQRDesign(designId);
          if (!active) return;
          setName(existing.name || 'Untitled QR');
          setSelectedLinkId(existing.linkId?._id || existing.linkId || '');
          setLinkMode('existing');
          setConfig({ ...DEFAULT_QR_CONFIG, ...(existing.designConfig || {}) });
        } else if (!initialLinkId) {
          if (userLinks.length > 0) {
            setSelectedLinkId(userLinks[0]._id);
            setLinkMode('existing');
          } else {
            setLinkMode('new');
          }
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load QR Studio data.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [designId, initialLinkId]);

  const activeLink = links.find((l) => l._id === selectedLinkId);
  const encodedUrl =
    linkMode === 'new'
      ? newShortCode.trim()
        ? buildShortUrl(newShortCode.trim())
        : 'https://velox.example/s/new-link'
      : activeLink
        ? buildShortUrl(activeLink.shortCode)
        : 'https://velox.example/s/demo';

  const handleCheckNewAlias = async () => {
    const trimmed = newShortCode.trim();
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

  const updateField = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      setError('Logo image must be 512 KB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateField('logoDataUrl', String(reader.result || ''));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setConfig(DEFAULT_QR_CONFIG);
    setSuccess('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (linkMode === 'existing' && !selectedLinkId) {
      setError('Please select a short link or switch to New Link.');
      return;
    }
    if (linkMode === 'new' && !newOriginalUrl.trim()) {
      setError('Please enter a destination URL for the new short link.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      let targetLinkId = selectedLinkId;
      let createdShortCode = '';

      if (linkMode === 'new') {
        const createdLink = await createLink({
          originalUrl: newOriginalUrl.trim(),
          ...(newShortCode.trim() ? { shortCode: newShortCode.trim() } : {}),
          ...(newLinkTitle.trim() ? { title: newLinkTitle.trim() } : {}),
        });
        targetLinkId = createdLink._id;
        createdShortCode = createdLink.shortCode;
        setLinks((prev) => [createdLink, ...prev]);
        setSelectedLinkId(createdLink._id);
        setLinkMode('existing');
        setNewOriginalUrl('');
        setNewShortCode('');
        setNewLinkTitle('');
        setAliasStatus(null);
      }

      if (designId) {
        await updateQRDesign(designId, {
          linkId: targetLinkId,
          name: name.trim() || 'Untitled QR',
          designConfig: config,
        });
        setSuccess(
          createdShortCode
            ? `Created short link /s/${createdShortCode} and updated QR design.`
            : 'QR design updated in library.'
        );
      } else {
        const created = await createQRDesign({
          linkId: targetLinkId,
          name: name.trim() || 'Untitled QR',
          designConfig: config,
        });
        setSuccess(
          createdShortCode
            ? `Created short link /s/${createdShortCode} and saved QR design to library.`
            : 'QR design saved to library.'
        );
        navigate(`/qr-studio?designId=${created._id}`, { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save QR design.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-80 rounded-2xl border border-border bg-surface animate-pulse" />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl tracking-tight">QR Studio</h1>
        <p className="text-sm text-ink-muted mt-1">
          Design bespoke QR codes encoding your VELOX short links.
        </p>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl border border-red-300 bg-red-50 text-red-900 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-sm">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <form onSubmit={handleSave} className="lg:col-span-7 p-6 rounded-2xl border border-border bg-surface space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Target Short Link
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setLinkMode((prev) => (prev === 'new' ? 'existing' : 'new'));
                    setError('');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline cursor-pointer"
                >
                  {linkMode === 'new' ? (
                    <span>Use existing link</span>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>New link</span>
                    </>
                  )}
                </button>
              </div>
              {linkMode === 'existing' ? (
                <select
                  value={selectedLinkId}
                  onChange={(e) => {
                    if (e.target.value === '__new__') {
                      setLinkMode('new');
                    } else {
                      setSelectedLinkId(e.target.value);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-cream/60 text-sm"
                >
                  {links.length === 0 ? (
                    <option value="">No links available</option>
                  ) : (
                    links.map((l) => (
                      <option key={l._id} value={l._id}>
                        {l.title ? `${l.title} (/s/${l.shortCode})` : `/s/${l.shortCode}`}
                      </option>
                    ))
                  )}
                  <option value="__new__">+ Create a new link...</option>
                </select>
              ) : (
                <div className="px-3.5 py-2.5 rounded-lg border border-accent/50 bg-accent/5 text-xs font-medium text-ink">
                  Creating a new short link on save
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                Design Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-cream/60 text-sm"
              />
            </div>
          </div>

          {linkMode === 'new' && (
            <div className="p-4 rounded-xl border border-border bg-cream/50 space-y-3">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1">
                  Destination URL *
                </label>
                <input
                  type="url"
                  required
                  value={newOriginalUrl}
                  onChange={(e) => setNewOriginalUrl(e.target.value)}
                  placeholder="https://example.com/your-page"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface text-sm focus:outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1">
                    Custom Alias (Optional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newShortCode}
                      onChange={(e) => {
                        setNewShortCode(e.target.value);
                        setAliasStatus(null);
                      }}
                      placeholder="my-qr-link"
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-border bg-surface text-sm font-mono focus:outline-none focus:border-accent"
                    />
                    <button
                      type="button"
                      onClick={handleCheckNewAlias}
                      className="px-3 py-2 rounded-lg border border-border bg-surface text-xs font-medium hover:bg-surface-muted cursor-pointer"
                    >
                      Check
                    </button>
                  </div>
                  {aliasStatus && (
                    <p className={`mt-1 text-xs ${aliasStatus.available ? 'text-emerald-700' : 'text-red-700'}`}>
                      {aliasStatus.available
                        ? `"${aliasStatus.shortCode}" is available.`
                        : aliasStatus.reason || 'Alias unavailable.'}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1">
                    Link Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={newLinkTitle}
                    onChange={(e) => setNewLinkTitle(e.target.value)}
                    placeholder="Product Launch"
                    maxLength={120}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                Dot Pattern
              </label>
              <select
                value={config.dotsType}
                onChange={(e) => updateField('dotsType', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-cream/60 text-sm"
              >
                <option value="square">Square</option>
                <option value="dots">Dots</option>
                <option value="rounded">Rounded</option>
                <option value="extra-rounded">Extra Rounded</option>
                <option value="classy">Classy</option>
                <option value="classy-rounded">Classy Rounded</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                Eye Frame
              </label>
              <select
                value={config.cornersSquareType}
                onChange={(e) => updateField('cornersSquareType', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-cream/60 text-sm"
              >
                <option value="square">Square</option>
                <option value="extra-rounded">Rounded</option>
                <option value="dot">Dot</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                Eye Center
              </label>
              <select
                value={config.cornersDotType}
                onChange={(e) => updateField('cornersDotType', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-cream/60 text-sm"
              >
                <option value="square">Square</option>
                <option value="dot">Dot</option>
              </select>
            </div>
          </div>

          {/* Colors & Gradient */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                Colors &amp; Gradient
              </span>
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.useGradient}
                  onChange={(e) => updateField('useGradient', e.target.checked)}
                />
                <span>Use gradient</span>
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-ink-muted mb-1">Foreground</label>
                <input
                  type="color"
                  value={config.fgColor}
                  onChange={(e) => updateField('fgColor', e.target.value)}
                  className="w-full h-10 rounded-lg border border-border cursor-pointer"
                />
              </div>
              {config.useGradient && (
                <div>
                  <label className="block text-xs text-ink-muted mb-1">Gradient End</label>
                  <input
                    type="color"
                    value={config.gradientColor}
                    onChange={(e) => updateField('gradientColor', e.target.value)}
                    className="w-full h-10 rounded-lg border border-border cursor-pointer"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs text-ink-muted mb-1">Background</label>
                <input
                  type="color"
                  value={config.bgColor}
                  onChange={(e) => updateField('bgColor', e.target.value)}
                  className="w-full h-10 rounded-lg border border-border cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Logo Upload */}
          <div className="space-y-3">
            <span className="block text-xs font-medium uppercase tracking-wider text-ink-muted">
              Center Logo (Optional, max 512 KB)
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border bg-cream text-xs font-medium hover:bg-surface-muted cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Logo</span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              {config.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => updateField('logoDataUrl', '')}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-border text-xs text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
            {config.logoDataUrl && (
              <div>
                <label className="block text-xs text-ink-muted mb-1">
                  Logo Size ({Math.round(config.logoSize * 100)}%)
                </label>
                <input
                  type="range"
                  min="0.15"
                  max="0.5"
                  step="0.05"
                  value={config.logoSize}
                  onChange={(e) => updateField('logoSize', parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Frame & CTA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                Frame Style
              </label>
              <select
                value={config.frameStyle}
                onChange={(e) => updateField('frameStyle', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-cream/60 text-sm"
              >
                <option value="none">None</option>
                <option value="simple">Simple Border</option>
                <option value="rounded">Rounded Border</option>
                <option value="card">Elevated Card</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
                CTA Text (Optional)
              </label>
              <input
                type="text"
                value={config.ctaText}
                onChange={(e) => updateField('ctaText', e.target.value)}
                placeholder="SCAN ME"
                maxLength={32}
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-cream/60 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving || (linkMode === 'existing' && !selectedLinkId)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? 'Saving...'
                  : linkMode === 'new'
                    ? 'Create Link & Save QR'
                    : designId
                      ? 'Update Design'
                      : 'Save to Library'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-cream text-sm font-medium hover:bg-surface-muted cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </form>

        {/* Live Preview */}
        <div className="lg:col-span-5 p-6 rounded-2xl border border-border bg-surface flex flex-col items-center space-y-5 lg:sticky lg:top-8">
          <div className="w-full flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Live Preview
            </span>
            <span className="text-xs font-mono text-accent truncate max-w-[200px]">
              {linkMode === 'new'
                ? newShortCode.trim()
                  ? `/s/${newShortCode.trim()} (unsaved)`
                  : 'New link (unsaved)'
                : activeLink
                  ? `/s/${activeLink.shortCode}`
                  : 'Demo'}
            </span>
          </div>

          <div className="p-6 rounded-xl bg-cream border border-border flex items-center justify-center w-full min-h-[300px]">
            <QRCodePreview ref={qrRef} data={encodedUrl} config={config} size={220} />
          </div>

          <div className="w-full grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={linkMode === 'new'}
              onClick={() => qrRef.current?.download('png', name || 'velox-qr')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-ink text-cream text-sm font-medium hover:bg-ink/90 disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>PNG</span>
            </button>
            <button
              type="button"
              disabled={linkMode === 'new'}
              onClick={() => qrRef.current?.download('svg', name || 'velox-qr')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-cream text-ink text-sm font-medium hover:bg-surface-muted disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>SVG</span>
            </button>
          </div>
          {linkMode === 'new' && (
            <p className="text-xs text-ink-muted text-center">
              Click &ldquo;Create Link &amp; Save QR&rdquo; first to generate the short URL before downloading.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
