import type { Address } from "viem";
import { useReadContract } from "wagmi";
import { stashFiAbi } from "../abi/stashFi";
import { VAULT_ADDRESS } from "../config/env";
import { TARGET_CHAIN } from "../config/wagmi";

/** Reads `balances(account)`; the query key includes account + chain, so switching either refetches. */
export function useVaultBalance(account: Address | undefined) {
  return useReadContract({
    address: VAULT_ADDRESS ?? undefined,
    abi: stashFiAbi,
    functionName: "balances",
    args: account ? [account] : undefined,
    chainId: TARGET_CHAIN.id,
    query: { enabled: !!account && !!VAULT_ADDRESS },
  });
}
