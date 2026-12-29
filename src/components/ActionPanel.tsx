import { useState, type FormEvent } from "react";
import { formatEther } from "viem";
import { isBusy, type TxKind, type TxState } from "../hooks/useVaultTx";
import { checkAmount } from "../lib/amount";
import { formatEth } from "../lib/format";
import { TxStatus } from "./TxStatus";

type Props = {
  kind: TxKind;
  onKindChange: (k: TxKind) => void;
  walletWei: bigint | undefined;
  vaultWei: bigint | undefined;
  disabled: boolean;
  tx: TxState;
  onSubmit: (kind: TxKind, wei: bigint) => Promise<void>;
  onDismiss: () => void;
};

const LABEL = { deposit: "Deposit", withdraw: "Withdraw" } as const;

export function ActionPanel({ kind, onKindChange, walletWei, vaultWei, disabled, tx, onSubmit, onDismiss }: Props) {
  const [input, setInput] = useState("");
  const busy = isBusy(tx);

  const available = kind === "deposit" ? walletWei : vaultWei;
  const check = checkAmount(input, available, kind === "deposit" ? "wallet balance" : "vault balance");
  const error = check.ok ? null : check.error;
  const canSubmit = check.ok && !disabled && !busy;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!check.ok || !canSubmit) return;
    await onSubmit(kind, check.wei);
    setInput("");
  }

  return (
    <section className="card" aria-label="Deposit or withdraw">
      <div className="relative mb-5 grid grid-cols-2 rounded-xl bg-zinc-100 p-1" role="tablist">
        <span
          aria-hidden
          className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-[0_1px_3px_rgb(16_16_20/0.12)] transition-transform duration-300 ease-pop ${kind === "withdraw" ? "translate-x-full" : ""}`}
        />
        {(["deposit", "withdraw"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={kind === k}
            disabled={busy}
            onClick={() => { onKindChange(k); setInput(""); }}
            className={`relative z-10 cursor-pointer rounded-lg py-2 font-semibold transition-colors disabled:cursor-not-allowed ${kind === k ? "text-ink" : "text-muted hover:text-ink"}`}
          >
            {LABEL[k]}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-2">
        <label htmlFor="amount" className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
          <span>Amount</span>
          <span className="font-normal text-muted">
            {kind === "deposit" ? "Wallet" : "Vault"}: {available === undefined ? "—" : `${formatEth(available, 6)} ETH`}
          </span>
        </label>
        <div
          className={`flex items-center gap-3 rounded-xl border bg-zinc-50 px-4 py-3.5 transition focus-within:border-brand/50 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand/10 ${
            error ? "animate-shake border-err/70" : "border-line"
          }`}
        >
          <input
            id="amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.0"
            value={input}
            disabled={busy || disabled}
            aria-invalid={!!error}
            aria-describedby="amount-error"
            onChange={(e) => setInput(e.target.value.replace(",", "."))}
            className="w-0 min-w-0 flex-1 bg-transparent font-mono text-2xl font-semibold outline-none placeholder:text-zinc-300 disabled:opacity-50"
          />
          <span className="font-bold text-muted">ETH</span>
          {kind === "withdraw" && !!vaultWei && (
            <button
              type="button"
              disabled={busy || disabled}
              onClick={() => setInput(formatEther(vaultWei))}
              className="cursor-pointer rounded-full border border-line bg-white px-2.5 py-1 text-xs font-bold text-brand transition hover:border-brand/40 hover:bg-brand-soft disabled:opacity-40"
            >
              Max
            </button>
          )}
        </div>
        <p id="amount-error" role="alert" className="min-h-5 text-xs text-err">{error}</p>
        {kind === "deposit" && <p className="-mt-1 text-xs text-muted">Keep a little ETH in your wallet for gas.</p>}

        <button
          type="submit"
          disabled={!canSubmit}
          className={`btn-primary mt-2 w-full py-3.5 text-base`}
        >
          {busy && <span className="spinner" aria-hidden />}
          {tx.status === "confirming" ? "Confirm in wallet…" : tx.status === "pending" ? "Waiting for block…" : `${LABEL[kind]} ETH`}
        </button>
      </form>

      <TxStatus state={tx} onDismiss={onDismiss} />
    </section>
  );
}
