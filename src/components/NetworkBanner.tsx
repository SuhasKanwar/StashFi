import { useSwitchChain } from "wagmi";
import { TARGET_CHAIN } from "../config/wagmi";
import { readableError } from "../lib/errors";

export function NetworkBanner() {
  const switchChain = useSwitchChain();
  return (
    <div role="alert" className="flex animate-pop flex-wrap items-center justify-between gap-4 rounded-2xl border border-warn/35 bg-warn/10 px-5 py-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-warn/20 font-bold text-warn" aria-hidden>!</span>
        <div>
          <p className="font-semibold">Wrong network</p>
          <p className="text-sm text-muted">This vault lives on {TARGET_CHAIN.name}. Switch networks to deposit or withdraw.</p>
          {switchChain.error && <p className="mt-1 text-sm text-err">{readableError(switchChain.error)}</p>}
        </div>
      </div>
      <button className="btn-primary" disabled={switchChain.isPending} onClick={() => switchChain.mutate({ chainId: TARGET_CHAIN.id })}>
        {switchChain.isPending && <span className="spinner" aria-hidden />}
        {switchChain.isPending ? "Check wallet…" : `Switch to ${TARGET_CHAIN.name}`}
      </button>
    </div>
  );
}
