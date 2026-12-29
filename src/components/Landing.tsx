import type { ReactNode } from "react";
import { VAULT_ADDRESS } from "../config/env";
import { TARGET_CHAIN } from "../config/wagmi";
import { addressUrl } from "../lib/constants";
import { AnimatedEth } from "./AnimatedEth";
import { VaultArt } from "./VaultArt";
import { WalletButton } from "./WalletButton";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]" aria-hidden>
    <path d={d} />
  </svg>
);
const I = {
  deposit: "M12 4v12m0 0l-5-5m5 5l5-5M5 20h14",
  withdraw: "M12 20V8m0 0l-5 5m5-5l5 5M5 4h14",
  activity: "M4 12h4l3 7 4-14 3 7h2",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z",
};

const DECK = [
  { icon: I.activity, title: "On-chain activity", body: "Every deposit and withdrawal, straight from contract events." },
  { icon: I.withdraw, title: "Instant withdrawals", body: "No lockups, no queues. Take back any amount, any time." },
  { icon: I.deposit, title: "StashFi", body: "The simplest way to set ETH aside on Sepolia." },
];

/** Decorative preview of the dashboard inside browser chrome; shows the live TVL. */
function AppPreview({ tvl }: { tvl: bigint | undefined }) {
  const actions: [string, string, boolean][] = [["Deposit", I.deposit, true], ["Withdraw", I.withdraw, false], ["Activity", I.activity, false]];
  return (
    <div className="tilt-in overflow-hidden rounded-xl border border-line bg-white shadow-[0_30px_60px_-30px_rgb(23_48_62/0.35)]" aria-hidden>
      <div className="flex items-center gap-2 border-b border-line bg-slate-50 px-3 py-2">
        <span className="flex gap-1.5">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}</span>
        <span className="mx-auto w-1/2 truncate rounded-md bg-white px-3 py-1 text-center text-[11px] text-muted">🔒 stashfi.app</span>
      </div>
      <div className="grid gap-4 bg-[linear-gradient(180deg,var(--color-canvas),#fff)] p-5 sm:grid-cols-[1.1fr_1fr] sm:p-8">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <span className="size-7 rounded-full bg-[radial-gradient(circle_at_30%_25%,#7dd3fc,#0369a1)]" />
            <span className="h-2 w-24 rounded-full bg-slate-200" />
          </div>
          <p className="text-[11px] text-muted">Vault TVL</p>
          <p className="font-mono text-3xl font-bold tracking-tight">
            {tvl === undefined ? "—" : <AnimatedEth wei={tvl} digits={3} />} <span className="text-base text-muted">ETH</span>
          </p>
          <div className="mt-5 flex justify-between gap-2">
            {actions.map(([label, d, primary]) => (
              <span key={label} className="grid justify-items-center gap-1.5 text-[11px] font-semibold text-brand">
                <span className={`grid size-11 place-items-center rounded-full ${primary ? "bg-brand text-white" : "bg-brand-soft"}`}><Icon d={d} /></span>
                {label}
              </span>
            ))}
          </div>
        </div>
        <div className="hidden gap-3 rounded-2xl border border-line bg-white p-5 shadow-sm sm:grid">
          <div className="flex gap-4 border-b border-line pb-2 text-[11px] font-semibold"><span className="border-b-2 border-brand pb-1.5">Activity</span><span className="text-muted">All</span></div>
          {[["+0.50", true], ["−0.20", false], ["+1.25", true]].map(([amt, dep], i) => (
            <div key={i} className="flex items-center gap-3">
              <span className={`grid size-8 place-items-center rounded-full ${dep ? "bg-brand-soft text-brand" : "bg-slate-100 text-ink"}`}><Icon d={dep ? I.deposit : I.withdraw} /></span>
              <span className="grid flex-1 gap-1.5"><i className="h-2 w-20 rounded-full bg-slate-200" /><i className="h-1.5 w-12 rounded-full bg-slate-100" /></span>
              <span className={`font-mono text-xs font-semibold ${dep ? "text-brand" : ""}`}>{amt as string} ETH</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`mx-auto w-full max-w-6xl px-4 sm:px-8 ${className}`}>{children}</section>;
}

export function Landing({ tvl }: { tvl: bigint | undefined }) {
  return (
    <>
      <Section className="relative grid justify-items-center gap-6 pb-14 pt-[clamp(3rem,9vh,6rem)] text-center">
        <span className="pill animate-rise text-xs text-muted">
          <span className="size-2 animate-ping-soft rounded-full bg-ok" aria-hidden /> Live on {TARGET_CHAIN.name}
        </span>
        <h1 className="max-w-4xl animate-rise text-[clamp(2.4rem,6.6vw,4.4rem)] font-bold leading-[1.05] tracking-[-0.035em] [animation-delay:80ms]">
          The savings vault of tomorrow, <span className="text-brand">today</span>
        </h1>
        <p className="max-w-2xl animate-rise text-[clamp(1.05rem,2vw,1.3rem)] text-muted [animation-delay:160ms]">
          Deposit ETH, watch every move on-chain, and withdraw whenever you want. No lockups, no fees.
        </p>
        <div className="flex animate-rise flex-wrap items-center justify-center gap-3 [animation-delay:240ms]">
          <WalletButton size="lg" />
          {VAULT_ADDRESS && (
            <a className="btn-ghost px-6 py-4 text-base" href={addressUrl(VAULT_ADDRESS)} target="_blank" rel="noreferrer">View contract ↗</a>
          )}
        </div>
      </Section>

      {/* Stacked deck: narrower cards peek out above the front card, which holds the app preview. */}
      <Section className="pb-24">
        <div className="mx-auto grid max-w-5xl grid-cols-1">
          {DECK.map((c, i) => {
            const front = i === DECK.length - 1;
            const inset = (DECK.length - 1 - i) * 2.5;
            return (
              <div
                key={c.title}
                className={`deck spot relative min-w-0 rounded-2xl border border-line bg-white/85 backdrop-blur ${front ? "" : "-mb-3"} shadow-[0_-8px_30px_-18px_rgb(23_48_62/0.25)]`}
                style={{ marginInline: `calc(${inset} * min(1rem, 2.5vw))`, zIndex: i, ["--deck-y" as string]: `${(DECK.length - i) * 24}px` }}
              >
                <div className="flex items-center gap-4 p-4 sm:p-5">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-lg text-white ${front ? "bg-brand" : "bg-brand/70"}`}><Icon d={c.icon} /></span>
                  <div className="text-left">
                    <p className="font-semibold text-ink">{c.title}</p>
                    <p className="text-sm text-muted">{c.body}</p>
                  </div>
                </div>
                {front && <div className="px-4 pb-4 sm:px-10 sm:pb-10"><AppPreview tvl={tvl} /></div>}
              </div>
            );
          })}
        </div>
      </Section>

      {/* Full-bleed blue band; grows from an inset rounded card as it scrolls in. */}
      <section className="bleed relative overflow-hidden rounded-t-[48px] bg-brand text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.12)_1px,transparent_1px)] bg-size-[22px_22px] mask-[linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div className="reveal"><VaultArt /></div>
          <div className="reveal grid justify-items-start gap-6">
            <span className="inline-flex items-center gap-2 rounded-md bg-white/20 px-3 py-1.5 text-sm font-semibold tracking-wide">
              <Icon d={I.shield} /> STASHFI
            </span>
            <h2 className="text-[clamp(2rem,4.5vw,3.2rem)] font-bold leading-[1.08] tracking-tight">The world's simplest savings vault</h2>
            <p className="text-lg text-white/85">Connect a wallet, deposit, done. Your balance and history are read straight from the contract — nothing custodial in between.</p>
            <dl className="grid w-full grid-cols-3 gap-3">
              {[["TVL", tvl === undefined ? "—" : <><AnimatedEth wei={tvl} digits={3} /> ETH</>], ["Lockup", "None"], ["Fee", "0%"]].map(([k, v]) => (
                <div key={k as string} className="rounded-xl bg-white/12 p-4 ring-1 ring-white/20 backdrop-blur transition hover:-translate-y-1 hover:bg-white/18">
                  <dt className="text-xs text-white/70">{k}</dt>
                  <dd className="mt-1 truncate font-mono text-lg font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-4 px-4 pb-24 sm:px-8 md:grid-cols-3">
          {[
            ["01", "Connect", "Pick any browser wallet. We'll make sure you're on Sepolia."],
            ["02", "Deposit", "Move ETH into the vault. Your balance updates the moment it's mined."],
            ["03", "Withdraw", "Take any amount back, any time. Every move lands in your activity."],
          ].map(([n, t, b], i) => (
            <div key={n} className="reveal group rounded-2xl bg-white p-6 text-ink transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-20px_rgb(0_0_0/0.4)]" style={{ animationRangeStart: `entry ${i * 8}%` }}>
              <span className="font-mono text-sm font-semibold text-brand">{n}</span>
              <h3 className="mt-3 text-lg font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted">{b}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
