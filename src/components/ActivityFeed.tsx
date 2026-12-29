import type { ActivityData } from "../hooks/useVaultActivity";
import { txUrl } from "../lib/constants";
import { formatEth, formatTime } from "../lib/format";

type Props = { data: ActivityData | undefined; isLoading: boolean; isFetching: boolean; error: Error | null; onRetry: () => void };

export function ActivityFeed({ data, isLoading, isFetching, error, onRetry }: Props) {
  const items = data?.items;
  return (
    <section className="card" aria-labelledby="activity-title">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="activity-title" className="text-lg font-semibold">Activity</h2>
        <button className="link flex items-center gap-1.5" onClick={onRetry} aria-label="Refresh activity">
          <span className={isFetching ? "animate-spin" : ""} aria-hidden>↻</span> Refresh
        </button>
      </div>

      {error ? (
        <p className="text-err">Couldn't load activity. <button className="link" onClick={onRetry}>Retry</button></p>
      ) : isLoading ? (
        <ul className="grid gap-2" aria-label="Loading activity">
          {[0, 1, 2].map((i) => <li key={i}><span className="skeleton h-14 w-full" /></li>)}
        </ul>
      ) : !items?.length ? (
        <div className="py-10 text-center">
          <div className="mx-auto grid size-14 animate-float place-items-center rounded-2xl border border-line bg-zinc-50 text-2xl text-brand" aria-hidden>◎</div>
          <p className="mt-2 font-medium">No vault activity yet</p>
          <p className="text-sm text-muted">Your deposits and withdrawals will show up here.</p>
        </div>
      ) : (
        <ul className="grid gap-2">
          {items.map((a, i) => {
            const dep = a.kind === "deposit";
            return (
              <li
                key={a.id}
                data-testid="activity-row"
                style={{ animationDelay: `${i * 40}ms` }}
                className="flex animate-rise items-center gap-3 rounded-2xl border border-transparent bg-zinc-50/70 p-3 transition duration-200 hover:-translate-y-0.5 hover:border-line hover:bg-white hover:shadow-[0_8px_20px_-12px_rgb(16_16_20/0.2)]"
              >
                <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-xl font-extrabold ${dep ? "bg-brand-soft text-brand" : "bg-zinc-100 text-ink"}`}>
                  {dep ? "↓" : "↑"}
                </span>
                <div className="grid min-w-0 flex-1">
                  <span className="font-semibold">{dep ? "Deposited" : "Withdrew"}</span>
                  <span className="truncate text-xs text-muted">{a.timestamp ? formatTime(a.timestamp) : `Block #${a.blockNumber}`}</span>
                </div>
                <div className="grid justify-items-end text-right">
                  <span className={`font-mono text-sm font-semibold ${dep ? "text-brand" : "text-ink"}`}>
                    {dep ? "+" : "−"}{formatEth(a.amount, 6)} ETH
                  </span>
                  <a className="text-xs text-muted no-underline hover:text-ink" href={txUrl(a.txHash)} target="_blank" rel="noreferrer">
                    Block #{a.blockNumber.toString()} ↗
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
