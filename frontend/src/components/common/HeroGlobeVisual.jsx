import { Link2 } from 'lucide-react';

function Sparkle({ className = '', color = '#111111', size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z"
        fill={color}
      />
    </svg>
  );
}

export default function HeroGlobeVisual() {
  return (
    <div className="relative w-full max-w-[440px] aspect-square mx-auto select-none">
      {/* Subtle ground shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[62%] h-7 rounded-full bg-ink/10 blur-xl"
      />

      {/* Wireframe Globe & Sweeping Orbital Arc */}
      <svg
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <radialGradient id="veloxGlobeGrad" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FAF7F0" />
            <stop offset="65%" stopColor="#F3EEE3" />
            <stop offset="100%" stopColor="#E4DCCB" />
          </radialGradient>
          <clipPath id="veloxGlobeClip">
            <circle cx="200" cy="200" r="142" />
          </clipPath>
        </defs>

        {/* Back portion of orbital arc */}
        <path
          d="M 46 135 C 24 185, 86 245, 200 282 C 314 318, 376 286, 355 245"
          stroke="#D9541E"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.3"
        />

        {/* Globe sphere */}
        <circle
          cx="200"
          cy="200"
          r="142"
          fill="url(#veloxGlobeGrad)"
          stroke="#CFC5B2"
          strokeWidth="1.5"
        />

        {/* Latitude & Longitude Grid */}
        <g clipPath="url(#veloxGlobeClip)" stroke="#CFC5B2" strokeWidth="1.1" opacity="0.85">
          {/* Equator & Parallels */}
          <ellipse cx="200" cy="200" rx="142" ry="38" />
          <ellipse cx="200" cy="145" rx="130" ry="28" />
          <ellipse cx="200" cy="255" rx="130" ry="28" />
          <ellipse cx="200" cy="96" rx="95" ry="16" />
          <ellipse cx="200" cy="304" rx="95" ry="16" />

          {/* Meridians */}
          <line x1="200" y1="58" x2="200" y2="342" />
          <g className="animate-velox-meridian">
            <ellipse cx="200" cy="200" rx="52" ry="142" />
            <ellipse cx="200" cy="200" rx="102" ry="142" />
          </g>
        </g>

        {/* Front sweeping burnt-orange orbital arc */}
        <path
          d="M 46 135 C 20 198, 128 272, 240 296 C 325 314, 378 292, 355 245"
          stroke="#D9541E"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 46 135 C 20 198, 128 272, 240 296 C 325 314, 378 292, 355 245"
          stroke="#FAF7F0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="6 18"
          className="animate-velox-orbit-flow"
          opacity="0.7"
        />
      </svg>

      {/* Top-right Sparkle */}
      <div className="absolute top-[10%] right-[12%] animate-velox-twinkle">
        <Sparkle color="#111111" size={22} />
      </div>

      {/* Bottom-right Accent Sparkle */}
      <div
        className="absolute bottom-[7%] right-[13%] animate-velox-twinkle"
        style={{ animationDelay: '1.4s' }}
      >
        <Sparkle color="#D9541E" size={20} />
      </div>

      {/* Floating Short-Link Pill */}
      <div className="absolute top-[27%] left-[2%] sm:left-[0%] animate-velox-float-pill">
        <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-surface border border-border shadow-[0_12px_28px_-10px_rgba(17,17,17,0.18)]">
          <span className="w-6 h-6 rounded-full bg-cream border border-border flex items-center justify-center">
            <Link2 className="w-3.5 h-3.5 text-ink" />
          </span>
          <span className="font-mono text-xs sm:text-sm font-medium text-ink tracking-tight">
            vxl.co/7fGk
          </span>
        </div>
      </div>

      {/* Floating Tilted QR Card */}
      <div className="absolute bottom-[17%] right-[4%] sm:right-[5%] animate-velox-float-qr">
        <div className="p-3 rounded-2xl bg-surface border border-border shadow-[0_18px_36px_-12px_rgba(17,17,17,0.22)]">
          <svg
            width="92"
            height="92"
            viewBox="0 0 29 29"
            fill="none"
            aria-label="Sample VELOX QR preview"
            className="block rounded-xl"
          >
            <rect width="29" height="29" rx="3" fill="#FAF7F0" />
            {/* Top-left finder */}
            <rect x="2" y="2" width="7" height="7" rx="1.8" stroke="#111111" strokeWidth="1.4" />
            <rect x="4.2" y="4.2" width="2.6" height="2.6" rx="1.1" fill="#111111" />
            {/* Top-right finder */}
            <rect x="20" y="2" width="7" height="7" rx="1.8" stroke="#111111" strokeWidth="1.4" />
            <rect x="22.2" y="4.2" width="2.6" height="2.6" rx="1.1" fill="#111111" />
            {/* Bottom-left finder */}
            <rect x="2" y="20" width="7" height="7" rx="1.8" stroke="#111111" strokeWidth="1.4" />
            <rect x="4.2" y="22.2" width="2.6" height="2.6" rx="1.1" fill="#111111" />
            {/* Matrix modules */}
            <g fill="#111111">
              <rect x="11" y="2" width="2" height="2" rx="0.75" />
              <rect x="15" y="2" width="2" height="2" rx="0.75" />
              <rect x="13" y="4" width="2" height="2" rx="0.75" />
              <rect x="11" y="6" width="2" height="2" rx="0.75" />
              <rect x="16" y="6" width="2" height="2" rx="0.75" />
              <rect x="2" y="11" width="2" height="2" rx="0.75" />
              <rect x="6" y="11" width="2" height="2" rx="0.75" />
              <rect x="10" y="10" width="3" height="3" rx="0.9" fill="#D9541E" />
              <rect x="15" y="11" width="2" height="2" rx="0.75" />
              <rect x="19" y="11" width="2" height="2" rx="0.75" />
              <rect x="24" y="11" width="3" height="2" rx="0.75" />
              <rect x="4" y="14" width="2" height="2" rx="0.75" />
              <rect x="8" y="15" width="2" height="2" rx="0.75" />
              <rect x="12" y="15" width="3" height="2" rx="0.75" />
              <rect x="17" y="14" width="2" height="3" rx="0.75" />
              <rect x="21" y="15" width="2" height="2" rx="0.75" />
              <rect x="25" y="15" width="2" height="2" rx="0.75" />
              <rect x="11" y="19" width="2" height="2" rx="0.75" />
              <rect x="15" y="19" width="2" height="2" rx="0.75" />
              <rect x="19" y="19" width="3" height="3" rx="0.9" />
              <rect x="24" y="19" width="2" height="2" rx="0.75" />
              <rect x="13" y="22" width="2" height="2" rx="0.75" />
              <rect x="17" y="23" width="2" height="2" rx="0.75" />
              <rect x="22" y="23" width="2" height="2" rx="0.75" />
              <rect x="25" y="24" width="2" height="3" rx="0.75" />
              <rect x="11" y="25" width="2" height="2" rx="0.75" />
              <rect x="15" y="25" width="2" height="2" rx="0.75" />
              <rect x="19" y="25" width="2" height="2" rx="0.75" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
