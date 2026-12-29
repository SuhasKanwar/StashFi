/** Vault-dial mark. The handle turns on hover of any `group` ancestor. */
export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="StashFi logo">
      <rect width="32" height="32" rx="8" fill="#007CBF" />
      <rect x="4.5" y="4.5" width="23" height="23" rx="5.5" fill="none" stroke="#fff" strokeOpacity=".22" />
      <circle cx="16" cy="16" r="8" fill="none" stroke="#fff" strokeWidth="1.6" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="16" y1="9.4" x2="16" y2="10.6" stroke="#fff" strokeOpacity=".45" strokeWidth="1" transform={`rotate(${i * 30} 16 16)`} />
      ))}
      <g className="transition-transform duration-700 ease-pop group-hover:rotate-135" style={{ transformOrigin: "16px 16px" }}>
        <path d="M16 12.2v7.6M12.2 16h7.6" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="16" cy="16" r="1.9" fill="#ffffff" />
      </g>
      <circle cx="25" cy="7" r="1.6" fill="#7CE0A8" />
    </svg>
  );
}
