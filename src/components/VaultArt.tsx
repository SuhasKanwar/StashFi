/** Decorative hero illustration: vault door with turning dial, orbiting ETH coins, ripples. Pure SVG + CSS. */
const Eth = () => (
  <g>
    <circle r="15" fill="#fff" stroke="#e2e8f0" />
    <path d="M0 -9 L6 0.5 L0 4 L-6 0.5 Z M0 5.5 L6 1.8 L0 10 L-6 1.8 Z" fill="#17303e" />
  </g>
);
const spin = (cls: string) => ({ className: cls, style: { transformOrigin: "200px 200px" } });

export function VaultArt() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-105 text-ink" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="absolute inset-[14%] animate-ripple rounded-full border border-white/40" style={{ animationDelay: `${i * 1.05}s` }} />
      ))}
      <svg viewBox="0 0 400 400" className="relative size-full drop-shadow-[0_30px_40px_rgb(16_16_20/0.12)]">
        <defs>
          <linearGradient id="door" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e8f1f7" />
          </linearGradient>
          <radialGradient id="glowfill" cx="0.5" cy="0.4" r="0.6">
            <stop offset="0" stopColor="#e1f0f8" />
            <stop offset="1" stopColor="#e1f0f8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="200" cy="200" r="190" fill="url(#glowfill)" />
        <g {...spin("animate-spin-slow")}>
          <circle cx="200" cy="200" r="168" fill="none" stroke="#c9dbe7" strokeDasharray="2 10" strokeLinecap="round" />
        </g>

        {/* vault body */}
        <rect x="88" y="88" width="224" height="224" rx="44" fill="url(#door)" stroke="#d6e4ee" strokeWidth="2" />
        <rect x="104" y="104" width="192" height="192" rx="34" fill="none" stroke="#17303e" strokeOpacity=".06" strokeWidth="2" />
        {[120, 280].map((y) => <rect key={y} x="80" y={y - 14} width="14" height="28" rx="5" fill="#17303e" />)}

        {/* dial */}
        <circle cx="200" cy="200" r="72" fill="#17303e" />
        <g {...spin("animate-spin-rev")}>
          {Array.from({ length: 36 }, (_, i) => (
            <line key={i} x1="200" y1="136" x2="200" y2={i % 3 ? 142 : 148} stroke="#fff" strokeOpacity={i % 3 ? 0.3 : 0.75} strokeWidth="2" transform={`rotate(${i * 10} 200 200)`} />
          ))}
        </g>
        <circle cx="200" cy="200" r="44" fill="#1d3a4a" stroke="#ffffff" strokeOpacity=".12" />
        <g {...spin("animate-spin-slow")}>
          <path d="M200 170v60M170 200h60" stroke="#38a8e0" strokeWidth="9" strokeLinecap="round" />
          <circle cx="200" cy="200" r="13" fill="#38a8e0" />
          <circle cx="200" cy="200" r="5" fill="#17303e" />
        </g>
        <circle cx="278" cy="122" r="6" fill="#38a8e0" className="animate-pulse" />

        {/* orbiting coins (counter-rotated to stay upright) */}
        {[0, 120, 240].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 200 200)`}>
            <g {...spin("animate-orbit")}>
              <g transform="translate(200 22)">
                <g className="animate-orbit-rev" style={{ transformOrigin: "0 0", transformBox: "view-box" }}>
                  <g transform={`rotate(${-deg})`}><Eth /></g>
                </g>
              </g>
            </g>
          </g>
        ))}
      </svg>

      <div className="absolute -left-2 top-[18%] animate-float rounded-2xl border border-line bg-white/90 px-3 py-2 text-left shadow-lg backdrop-blur sm:left-0">
        <p className="text-[11px] text-muted">Deposited</p>
        <p className="font-mono text-sm font-semibold text-brand">+0.50 ETH</p>
      </div>
      <div className="absolute -right-2 bottom-[16%] animate-float rounded-2xl border border-line bg-white/90 px-3 py-2 text-left shadow-lg backdrop-blur [animation-delay:1.2s] sm:right-0">
        <p className="text-[11px] text-muted">Withdraw</p>
        <p className="text-sm font-semibold">Instant · no lockup</p>
      </div>
    </div>
  );
}
