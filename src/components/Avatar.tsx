/** Deterministic gradient avatar from an address (no network, no extra dependency). */
export function Avatar({ address, size = 24 }: { address: string; size?: number }) {
  const n = parseInt(address.slice(2, 10), 16);
  const h1 = n % 360;
  const h2 = (h1 + 50 + ((n >>> 9) % 90)) % 360;
  return (
    <span
      aria-hidden
      className="inline-block shrink-0 rounded-full ring-2 ring-white"
      style={{ width: size, height: size, background: `radial-gradient(circle at 30% 25%, hsl(${h1} 75% 70%), hsl(${h2} 60% 42%))` }}
    />
  );
}
