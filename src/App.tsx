import { useState } from "react";
import { useBalance, useConnection } from "wagmi";
import { ActionPanel } from "./components/ActionPanel";
import { ActivityFeed } from "./components/ActivityFeed";
import { BalanceCard } from "./components/BalanceCard";
import { NetworkBanner } from "./components/NetworkBanner";
import { Landing } from "./components/Landing";
import { Logo } from "./components/Logo";
import { WalletButton } from "./components/WalletButton";
import { useSpotlight } from "./hooks/useSpotlight";
import { VAULT_ADDRESS } from "./config/env";
import { TARGET_CHAIN } from "./config/wagmi";
import { useVaultActivity } from "./hooks/useVaultActivity";
import { useVaultBalance } from "./hooks/useVaultBalance";
import { useVaultTx, type TxKind } from "./hooks/useVaultTx";
import { addressUrl } from "./lib/constants";
import { shortAddress } from "./lib/format";

export default function App() {
  const { address, chainId, isConnected } = useConnection();
  const wrongNetwork = isConnected && chainId !== TARGET_CHAIN.id;

  const wallet = useBalance({ address, chainId: TARGET_CHAIN.id, query: { enabled: !!address } });
  const tvl = useBalance({ address: VAULT_ADDRESS ?? undefined, chainId: TARGET_CHAIN.id, query: { enabled: !!VAULT_ADDRESS } });
  const vault = useVaultBalance(address);
  const activity = useVaultActivity(address);
  const tx = useVaultTx(address);
  useSpotlight();
  const [kind, setKind] = useState<TxKind>("deposit");

  // Round action buttons on the balance card (TipLink-style): pick a tab, or jump to activity.
  const pickAction = (a: TxKind | "activity") => {
    if (a === "activity") return document.getElementById("activity-title")?.scrollIntoView({ behavior: "smooth", block: "center" });
    setKind(a);
    requestAnimationFrame(() => document.getElementById("amount")?.focus());
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
        <div className="absolute inset-0 animate-grid bg-[radial-gradient(rgb(0_124_191/0.08)_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black,transparent)]" />
        <svg viewBox="0 0 200 200" className="absolute left-1/2 top-[-18vmax] size-[110vmax] -translate-x-1/2 animate-[spin_160s_linear_infinite] text-brand opacity-[0.035]">
          <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="10" />
          <circle cx="100" cy="100" r="46" fill="none" stroke="currentColor" strokeWidth="6" />
          <path d="M100 66v68M66 100h68" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
        </svg>
      </div>

      <header className="sticky top-0 z-20 border-b border-line/80 bg-canvas/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="group flex items-center gap-2.5 font-semibold tracking-tight">
            <Logo />
            <span>StashFi</span>
            <span className="rounded-md border border-line bg-white px-1.5 py-0.5 text-[11px] font-medium text-muted">{TARGET_CHAIN.name}</span>
          </div>
          <WalletButton />
        </div>
      </header>

      {(!VAULT_ADDRESS || wrongNetwork) && (
        <div className="mx-auto grid max-w-6xl gap-3 px-4 pt-6 sm:px-8">
        {!VAULT_ADDRESS && (
          <div role="alert" className="rounded-2xl border border-err/35 bg-err/10 px-5 py-4">
            <strong>Vault not configured.</strong> Set <code className="font-mono">VITE_VAULT_ADDRESS</code> in <code className="font-mono">.env</code> and restart the dev server.
          </div>
        )}
        {wrongNetwork && <NetworkBanner />}

        </div>
      )}

      {!isConnected ? (
        <main><Landing tvl={tvl.data?.value} /></main>
      ) : (
        <main className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-8 sm:px-8">
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
            <div className="grid min-w-0 grid-cols-1 gap-5">
              <BalanceCard
                wei={vault.data}
                isLoading={vault.isLoading}
                error={vault.error}
                onRetry={() => void vault.refetch()}
                onAction={pickAction}
                stats={[
                  { label: "Total deposited", wei: activity.error ? null : activity.data?.totalIn },
                  { label: "Total withdrawn", wei: activity.error ? null : activity.data?.totalOut },
                  { label: "Vault TVL", wei: tvl.error ? null : tvl.data?.value },
                ]}
              />
              <ActionPanel
                kind={kind}
                onKindChange={setKind}
                walletWei={wallet.data?.value}
                vaultWei={vault.data}
                disabled={wrongNetwork || !VAULT_ADDRESS}
                tx={tx.state}
                onSubmit={tx.send}
                onDismiss={tx.reset}
              />
            </div>
            <div className="min-w-0 [&>section]:[animation-delay:120ms]">
              <ActivityFeed
                data={activity.data}
                isLoading={activity.isLoading}
                isFetching={activity.isFetching}
                error={activity.error}
                onRetry={() => void activity.refetch()}
              />
            </div>
          </div>
        </main>
      )}

      {VAULT_ADDRESS && (
        <footer className="px-4 pb-8 text-center text-xs text-muted">
          Vault contract{" "}
          <a className="font-mono hover:text-ink" href={addressUrl(VAULT_ADDRESS)} target="_blank" rel="noreferrer">{shortAddress(VAULT_ADDRESS)}</a>
        </footer>
      )}
    </>
  );
}
