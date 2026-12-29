import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { Address, Hash } from "viem";
import { useConfig } from "wagmi";
import { simulateContract, waitForTransactionReceipt, writeContract } from "wagmi/actions";
import { stashFiAbi } from "../abi/stashFi";
import { VAULT_ADDRESS } from "../config/env";
import { TARGET_CHAIN } from "../config/wagmi";
import { isUserRejection, readableError } from "../lib/errors";

export type TxKind = "deposit" | "withdraw";

export type TxState =
  | { status: "idle" }
  | { status: "confirming"; kind: TxKind; amount: bigint }
  | { status: "pending"; kind: TxKind; amount: bigint; hash: Hash }
  | { status: "success"; kind: TxKind; amount: bigint; hash: Hash }
  | { status: "rejected"; kind: TxKind; amount: bigint }
  | { status: "failed"; kind: TxKind; amount: bigint; error: string; hash?: Hash };

export const isBusy = (s: TxState) => s.status === "confirming" || s.status === "pending";

/**
 * Drives one vault write through idle → confirming (wallet) → pending (mined?) → success | failed | rejected.
 * Simulates first so reverts surface with their reason before the wallet ever opens.
 */
export function useVaultTx(account: Address | undefined) {
  const config = useConfig();
  const queryClient = useQueryClient();
  const [state, setState] = useState<TxState>({ status: "idle" });

  async function send(kind: TxKind, amount: bigint) {
    if (!account || !VAULT_ADDRESS || isBusy(state)) return;
    setState({ status: "confirming", kind, amount });
    let hash: Hash | undefined;
    try {
      const base = { account, address: VAULT_ADDRESS, abi: stashFiAbi, chainId: TARGET_CHAIN.id } as const;
      if (kind === "deposit") {
        const { request } = await simulateContract(config, { ...base, functionName: "deposit", value: amount });
        hash = await writeContract(config, request);
      } else {
        const { request } = await simulateContract(config, { ...base, functionName: "withdraw", args: [amount] });
        hash = await writeContract(config, request);
      }
      setState({ status: "pending", kind, amount, hash });
      const receipt = await waitForTransactionReceipt(config, { hash, chainId: TARGET_CHAIN.id });
      if (receipt.status !== "success") throw new Error("Transaction reverted on-chain.");
      setState({ status: "success", kind, amount, hash });
    } catch (err) {
      setState(
        isUserRejection(err)
          ? { status: "rejected", kind, amount }
          : { status: "failed", kind, amount, error: readableError(err), hash },
      );
    } finally {
      // Wallet ETH, vault balance and activity all change after a tx.
      void queryClient.invalidateQueries();
    }
  }

  return { state, send, reset: () => setState({ status: "idle" }) };
}
