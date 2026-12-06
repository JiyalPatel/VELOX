import { Link } from 'react-router-dom';

export default function BrandMark({ to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <span className="w-7 h-7 rounded-md bg-ink text-cream flex items-center justify-center font-mono text-xs font-bold tracking-tight group-hover:bg-accent transition-colors">
        V
      </span>
      <span className="font-semibold tracking-[0.14em] text-sm uppercase text-ink">
        VELOX
      </span>
    </Link>
  );
}
