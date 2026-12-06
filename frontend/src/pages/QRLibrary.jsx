import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Pencil, Trash2, Plus } from 'lucide-react';
import { listQRDesigns, deleteQRDesign } from '../services/qr.js';
import { buildShortUrl, getErrorMessage } from '../services/api.js';
import QRCodePreview from '../components/qr/QRCodePreview.jsx';

function QRCard({ design, onDelete }) {
  const qrRef = useRef(null);
  const shortCode = design.linkId?.shortCode;
  const encodedUrl = shortCode ? buildShortUrl(shortCode) : 'https://velox.example';

  return (
    <div className="p-5 rounded-2xl border border-border bg-surface flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-semibold text-sm truncate">{design.name || 'Untitled QR'}</h2>
          <p className="text-xs font-mono text-accent truncate">
            {shortCode ? `/s/${shortCode}` : 'Unlinked'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(design)}
          title="Delete QR design"
          className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 rounded-xl bg-cream border border-border flex items-center justify-center">
        <QRCodePreview ref={qrRef} data={encodedUrl} config={design.designConfig} size={150} />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Link
          to={`/qr-studio?designId=${design._id}`}
          className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-border bg-cream text-xs font-medium hover:bg-surface-muted"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Edit</span>
        </Link>
        <button
          type="button"
          onClick={() => qrRef.current?.download('png', design.name || 'velox-qr')}
          className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-ink text-cream text-xs font-medium hover:bg-ink/90 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>PNG</span>
        </button>
        <button
          type="button"
          onClick={() => qrRef.current?.download('svg', design.name || 'velox-qr')}
          className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-border bg-cream text-xs font-medium hover:bg-surface-muted cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>SVG</span>
        </button>
      </div>
    </div>
  );
}

export default function QRLibrary() {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const list = await listQRDesigns();
        if (active) setDesigns(list);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load QR library.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (design) => {
    if (!window.confirm(`Delete QR design "${design.name}"?`)) return;
    try {
      await deleteQRDesign(design._id);
      setDesigns((prev) => prev.filter((d) => d._id !== design._id));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete QR design.'));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-tight">QR Library</h1>
          <p className="text-sm text-ink-muted mt-1">
            Saved QR code designs ready to edit or export.
          </p>
        </div>
        <Link
          to="/qr-studio"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover"
        >
          <Plus className="w-4 h-4" />
          <span>New QR Design</span>
        </Link>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl border border-red-300 bg-red-50 text-red-900 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-72 rounded-2xl border border-border bg-surface animate-pulse" />
          ))}
        </div>
      ) : designs.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-border bg-surface text-center space-y-3">
          <p className="text-sm text-ink-muted">You haven&apos;t saved any QR designs yet.</p>
          <Link
            to="/qr-studio"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium"
          >
            <span>Open QR Studio</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {designs.map((design) => (
            <QRCard key={design._id} design={design} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
