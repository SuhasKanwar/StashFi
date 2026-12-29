import { formatEth } from "../lib/format";
import { AnimatedEth } from "./AnimatedEth";

/** `wei: null` = failed to load (shows "—"), `undefined` = still loading. */
type Stat = { label: string; wei: bigint | null | undefined };
type Action = "deposit" | "withdraw" | "activity";
type Props = { wei: bigint | undefined; isLoading: boolean; error: Error | null; onRetry: () => void; onAction: (a: Action) => void; stats: Stat[] };

const ACTIONS: [Action, string, string][] = [
  ["deposit", "Deposit", "M12 4v12m0 0l-5-5m5 5l5-5M5 20h14"],
  ["withdraw", "Withdraw", "M12 20V8m0 0l-5 5m5-5l5 5M5 4h14"],
  ["activity", "Activity", "M4 12h4l3 7 4-14 3 7h2"],
];

export function BalanceCard({ wei, isLoading, error, onRetry, onAction, stats }: Props) {
  return (
    <section className="card relative overflow-hidden" aria-labelledby="vault-balance-title">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_120%_at_100%_0%,var(--color-brand-soft),transparent_60%)]" aria-hidden />
      <div className="relative">
        <p id="vault-balance-title" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Your vault balance</p>
        {error ? (
          <p className="mt-2 text-err">
            Couldn't load balance. <button className="link" onClick={onRetry}>Retry</button>
          </p>
        ) : isLoading || wei === undefined ? (
          <span className="skeleton mt-2 h-12 w-3/5" aria-label="Loading balance" />
        ) : (
          <p className="mt-1 flex flex-wrap items-baseline gap-2" aria-live="polite" data-testid="vault-balance">
            <span className="break-all font-mono text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
              <AnimatedEth wei={wei} />
            </span>
            <span className="font-semibold text-muted">ETH</span>
          </p>
        )}

        <div className="mt-5 flex gap-5">
          {ACTIONS.map(([a, label, d], i) => (
            <button key={a} onClick={() => onAction(a)} className="group grid cursor-pointer justify-items-center gap-1.5 text-xs font-semibold text-brand">
              <span className={`grid size-12 place-items-center rounded-full transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_10px_20px_-8px_rgb(0_124_191/0.55)] group-active:scale-95 ${i === 0 ? "bg-brand text-white" : "bg-brand-soft group-hover:bg-brand group-hover:text-white"}`}>
                <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]" aria-hidden><path d={d} /></svg>
              </span>
              {label}
            </button>
          ))}
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-3" data-testid="stats">
          {stats.map((s) => (
            <div key={s.label} className="min-w-0">
              <dt className="text-xs text-muted">{s.label}</dt>
              <dd className="truncate font-mono text-sm font-semibold">
                {s.wei === undefined ? <span className="skeleton mt-1 h-4 w-16" /> : s.wei === null ? <span className="text-muted" title="Couldn't load">—</span> : `${formatEth(s.wei)} ETH`}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
