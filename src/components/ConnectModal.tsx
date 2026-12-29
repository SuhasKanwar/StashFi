import { useState } from "react";
import { useConnect, useConnectors, type Connector } from "wagmi";
import { isUserRejection, readableError } from "../lib/errors";
import { Modal } from "./Modal";

const WalletGlyph = () => (
  <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]" aria-hidden>
    <rect x="3" y="6" width="18" height="13" rx="3" />
    <path d="M16 12.5h2M3 9h15a3 3 0 0 0-3-3H6" strokeLinecap="round" />
  </svg>
);

function WalletIcon({ connector, size = "size-9" }: { connector: Connector; size?: string }) {
  return connector.icon ? (
    <img src={connector.icon} alt="" className={`${size} rounded-xl`} />
  ) : (
    <span className={`${size} grid place-items-center rounded-xl bg-ink text-white`}><WalletGlyph /></span>
  );
}

const INFO = [
  ["A home for your digital assets", "Wallets send, receive and store assets like ETH and NFTs.", "M4 7h16v12H4zM4 7l2-3h12l2 3M15 13h2"],
  ["A new way to log in", "No accounts or passwords — your wallet signs you in.", "M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6zM12 15v2"],
] as const;

/** Wallet picker in the spirit of RainbowKit/ConnectKit: EIP-6963 wallets listed with their own icons. */
export function ConnectModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const all = useConnectors();
  const connect = useConnect();
  const [picked, setPicked] = useState<Connector | null>(null);

  // EIP-6963 discovered wallets carry their own id/icon; the generic `injected` one is only a fallback.
  const discovered = all.filter((c) => c.id !== "injected");
  const wallets = discovered.length ? discovered : all;

  const pick = (c: Connector) => {
    setPicked(c);
    connect.mutate({ connector: c }, { onSuccess: () => { setPicked(null); onClose(); } });
  };
  const close = () => { setPicked(null); connect.reset(); onClose(); };
  const name = (c: Connector) => (c.id === "injected" ? "Browser wallet" : c.name);

  return (
    <Modal open={open} onClose={close} title="Connect a wallet" className="max-w-3xl">
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="border-line p-6 md:border-r">
          <h2 className="mb-1 text-lg font-semibold">Connect a wallet</h2>
          <p className="mb-5 text-sm text-muted">Installed in this browser</p>
          {wallets.length === 0 ? (
            <a className="btn-primary w-full" href="https://ethereum.org/wallets/find-wallet/" target="_blank" rel="noreferrer">Get a wallet</a>
          ) : (
            <ul className="grid gap-1.5">
              {wallets.map((c, i) => (
                <li key={c.uid} className="animate-rise" style={{ animationDelay: `${i * 50}ms` }}>
                  <button
                    onClick={() => pick(c)}
                    disabled={connect.isPending}
                    className={`group flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left font-semibold transition duration-200 hover:-translate-y-px hover:border-line hover:bg-zinc-50 hover:shadow-[0_8px_20px_-12px_rgb(16_16_20/0.25)] disabled:cursor-wait ${picked?.uid === c.uid ? "border-brand/40 bg-brand-soft" : "border-transparent"}`}
                  >
                    <WalletIcon connector={c} />
                    <span className="flex-1">{name(c)}</span>
                    <span className="text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden>→</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="relative grid min-h-72 place-items-center overflow-hidden bg-zinc-50/80 p-8 text-center">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(16_16_20/0.06)_1px,transparent_1px)] bg-size-[18px_18px] mask-[radial-gradient(circle_at_center,black,transparent_75%)]" aria-hidden />
          {picked ? (
            <div className="relative grid animate-pop justify-items-center gap-4" role="status">
              <span className="relative grid place-items-center">
                {connect.isPending && <span className="absolute -inset-2.5 animate-spin rounded-[22px] border-2 border-brand/15 border-t-brand" aria-hidden />}
                <WalletIcon connector={picked} size="size-16" />
              </span>
              {connect.isPending ? (
                <>
                  <p className="text-lg font-semibold">Opening {name(picked)}…</p>
                  <p className="max-w-60 text-sm text-muted">Confirm the connection in your wallet.</p>
                </>
              ) : connect.error ? (
                <>
                  <p className="text-lg font-semibold">{isUserRejection(connect.error) ? "Request cancelled" : "Couldn't connect"}</p>
                  <p className="max-w-64 text-sm text-err" role="alert">{isUserRejection(connect.error) ? "You declined the connection." : readableError(connect.error)}</p>
                  <button className="btn-primary" onClick={() => pick(picked)}>Retry</button>
                </>
              ) : null}
            </div>
          ) : (
            <div className="relative grid gap-6 text-left">
              <h3 className="text-center font-semibold">What is a wallet?</h3>
              {INFO.map(([t, d, icon], i) => (
                <div key={t} className="flex animate-rise gap-4" style={{ animationDelay: `${120 + i * 80}ms` }}>
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
                    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]" aria-hidden><path d={icon} /></svg>
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{t}</p>
                    <p className="text-sm text-muted">{d}</p>
                  </div>
                </div>
              ))}
              <a className="link text-center" href="https://ethereum.org/wallets/" target="_blank" rel="noreferrer">Learn more →</a>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
