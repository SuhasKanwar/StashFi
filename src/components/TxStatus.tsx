import type { TxState } from "../hooks/useVaultTx";
import { txUrl } from "../lib/constants";
import { formatEth, shortAddress } from "../lib/format";

const STEPS = ["Confirm in wallet", "Pending on-chain", "Confirmed"] as const;

function activeStep(s: TxState): number {
  if (s.status === "pending") return 1;
  if (s.status === "success") return 3;
  if (s.status === "failed" && s.hash) return 1;
  return 0;
}

const BORDER: Record<TxState["status"], string> = {
  idle: "", confirming: "border-line", pending: "border-line",
  success: "border-ok/40", failed: "border-err/45", rejected: "border-warn/40",
};

export function TxStatus({ state, onDismiss }: { state: TxState; onDismiss: () => void }) {
  if (state.status === "idle") return null;
  const step = activeStep(state);
  const failedAt = state.status === "failed" || state.status === "rejected" ? step : -1;
  const verb = state.kind === "deposit" ? "Deposit" : "Withdraw";
  const done = failedAt >= 0 || state.status === "success";
  const hash = "hash" in state ? state.hash : undefined;

  return (
    <div className={`mt-5 grid animate-pop gap-4 rounded-2xl border bg-zinc-50/70 p-4 ${BORDER[state.status]}`} role="status" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-sm">{verb} {formatEth(state.amount, 6)} ETH</strong>
        {done && <button className="link text-xs" onClick={onDismiss} aria-label="Dismiss transaction status">Dismiss</button>}
      </div>

      <ol className="grid grid-cols-3 gap-1">
        {STEPS.map((label, i) => {
          const s = i === failedAt ? "failed" : i < step ? "done" : i === step ? "active" : "todo";
          return (
            <li key={label} className="relative grid justify-items-center gap-1.5 text-center text-[11px] text-muted">
              {i < STEPS.length - 1 && (
                <span className={`absolute left-[calc(50%+16px)] right-[calc(-50%+16px)] top-2.75 h-0.5 transition-colors duration-500 ${s === "done" ? "bg-ok" : "bg-line"}`} aria-hidden />
              )}
              <span
                aria-hidden
                className={`grid size-6 place-items-center rounded-full border-2 text-xs font-extrabold ${
                  s === "done" ? "border-ok bg-ok text-white"
                  : s === "failed" ? "border-err bg-err text-white"
                  : s === "active" ? "animate-pulse-ring border-brand bg-white"
                  : "border-line bg-white"
                }`}
              >
                {s === "done" && (
                  <svg viewBox="0 0 16 16" className="size-3.5 animate-draw fill-none stroke-current stroke-[2.5] [stroke-dasharray:20] [stroke-dashoffset:20] [stroke-linecap:round]">
                    <path d="M3 8.5l3 3 7-7" />
                  </svg>
                )}
                {s === "failed" && "!"}
              </span>
              <span className={s === "active" ? "font-medium text-ink" : ""}>{label}</span>
            </li>
          );
        })}
      </ol>

      {state.status === "rejected" && <p className="text-sm text-muted">You rejected the request in your wallet. Nothing was sent.</p>}
      {state.status === "failed" && <p className="text-sm text-err">{state.error}</p>}
      {state.status === "success" && <p className="text-sm text-ok">{verb} confirmed. Balances refreshed.</p>}
      {hash && (
        <a className="font-mono text-xs text-brand no-underline hover:underline" href={txUrl(hash)} target="_blank" rel="noreferrer">
          View {shortAddress(hash)} on Etherscan ↗
        </a>
      )}
    </div>
  );
}
