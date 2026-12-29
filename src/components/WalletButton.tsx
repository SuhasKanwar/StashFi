import { useEffect, useState } from "react";
import { useBalance, useConnection } from "wagmi";
import { TARGET_CHAIN } from "../config/wagmi";
import { formatEth, shortAddress } from "../lib/format";
import { AccountModal } from "./AccountModal";
import { Avatar } from "./Avatar";
import { ConnectModal } from "./ConnectModal";

export function WalletButton({ size = "md" }: { size?: "md" | "lg" }) {
  const { address, status } = useConnection();
  const [open, setOpen] = useState(false);
  // Connect and account modals share `open`; close whichever was open when the account changes.
  useEffect(() => setOpen(false), [address]);
  const balance = useBalance({ address, chainId: TARGET_CHAIN.id, query: { enabled: !!address } });

  if (address) {
    return (
      <>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open account"
          className="group flex cursor-pointer items-center rounded-2xl border border-line bg-white p-1 text-sm font-semibold shadow-[0_1px_2px_rgb(16_16_20/0.05)] transition hover:-translate-y-px hover:shadow-[0_8px_20px_-10px_rgb(16_16_20/0.25)]"
        >
          <span className="hidden px-3 sm:inline" data-testid="wallet-balance">
            {balance.data ? `${formatEth(balance.data.value)} ETH` : <span className="skeleton h-4 w-16" />}
          </span>
          <span className="flex items-center gap-2 rounded-xl bg-zinc-100 py-1.5 pl-1.5 pr-3 font-mono text-[13px] transition group-hover:bg-zinc-200/70">
            <Avatar address={address} size={22} />
            {shortAddress(address)}
            <span className="text-[10px] text-muted transition group-hover:translate-y-0.5" aria-hidden>▼</span>
          </span>
        </button>
        <AccountModal open={open} onClose={() => setOpen(false)} />
      </>
    );
  }

  const busy = status === "connecting" || status === "reconnecting";
  const button = (
    <button className={`btn-primary group ${size === "lg" ? "px-7 py-4 text-base" : ""}`} disabled={busy} onClick={() => setOpen(true)}>
      {busy && <span className="spinner" aria-hidden />}
      {busy ? "Connecting…" : "Connect wallet"}
      {!busy && <span className="transition-transform group-hover:translate-x-1" aria-hidden>→</span>}
    </button>
  );
  return (
    <>
      {size === "lg" ? <span className="beam rounded-xl">{button}</span> : button}
      <ConnectModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
