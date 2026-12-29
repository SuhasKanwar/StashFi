import { useState } from "react";
import { useBalance, useConnection, useDisconnect } from "wagmi";
import { TARGET_CHAIN } from "../config/wagmi";
import { addressUrl } from "../lib/constants";
import { formatEth, shortAddress } from "../lib/format";
import { Avatar } from "./Avatar";
import { Modal } from "./Modal";

export function AccountModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { address, connector } = useConnection();
  const disconnect = useDisconnect();
  const balance = useBalance({ address, chainId: TARGET_CHAIN.id, query: { enabled: !!address } });
  const [copied, setCopied] = useState(false);
  if (!address) return null;

  const copy = () => navigator.clipboard?.writeText(address).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); });
  const action = "group grid cursor-pointer justify-items-center gap-1.5 rounded-2xl border border-line bg-white p-3 text-xs font-semibold no-underline transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-12px_rgb(16_16_20/0.3)]";

  return (
    <Modal open={open} onClose={onClose} title="Account">
      <div className="relative grid justify-items-center gap-3 overflow-hidden px-6 pb-6 pt-10 text-center">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(70%_100%_at_50%_0%,var(--color-brand-soft),transparent)]" aria-hidden />
        <div className="relative animate-pop"><Avatar address={address} size={76} /></div>
        <p className="relative font-mono text-lg font-semibold" title={address}>{shortAddress(address)}</p>
        <p className="relative text-sm text-muted">
          {balance.data ? `${formatEth(balance.data.value)} ETH` : "…"} · {connector?.name ?? "Wallet"} · {TARGET_CHAIN.name}
        </p>
        <div className="relative mt-2 grid w-full grid-cols-3 gap-2">
          <button className={action} onClick={copy}>
            <span className="text-lg transition group-hover:scale-110" aria-hidden>{copied ? "✓" : "⧉"}</span>{copied ? "Copied!" : "Copy address"}
          </button>
          <a className={action} href={addressUrl(address)} target="_blank" rel="noreferrer">
            <span className="text-lg transition group-hover:scale-110" aria-hidden>↗</span>Explorer
          </a>
          <button className={`${action} hover:border-err/40 hover:text-err`} onClick={() => { disconnect.mutate(); onClose(); }}>
            <span className="text-lg transition group-hover:scale-110" aria-hidden>⏻</span>Disconnect
          </button>
        </div>
      </div>
    </Modal>
  );
}
