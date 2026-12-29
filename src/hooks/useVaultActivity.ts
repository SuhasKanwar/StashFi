import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Address, Hash } from "viem";
import { usePublicClient, useWatchContractEvent } from "wagmi";
import { stashFiAbi } from "../abi/stashFi";
import { VAULT_ADDRESS, VAULT_DEPLOY_BLOCK } from "../config/env";
import { TARGET_CHAIN } from "../config/wagmi";
import { ACTIVITY_LIMIT, LOG_LOOKBACK_BLOCKS } from "../lib/constants";

export type Activity = {
  id: string;
  kind: "deposit" | "withdraw";
  amount: bigint;
  newBalance: bigint;
  blockNumber: bigint;
  timestamp: bigint | null;
  txHash: Hash;
};

export type ActivityData = { items: Activity[]; totalIn: bigint; totalOut: bigint };

export const activityKey = (account?: Address) => ["vault-activity", TARGET_CHAIN.id, account] as const;

export function useVaultActivity(account: Address | undefined) {
  const client = usePublicClient({ chainId: TARGET_CHAIN.id });
  const queryClient = useQueryClient();

  // Live updates: any vault event for this account refreshes the feed + balances.
  useWatchContractEvent({
    address: VAULT_ADDRESS ?? undefined,
    abi: stashFiAbi,
    chainId: TARGET_CHAIN.id,
    enabled: !!account && !!VAULT_ADDRESS,
    onLogs: (logs) => {
      if (logs.some((l) => l.args.account?.toLowerCase() === account?.toLowerCase())) {
        void queryClient.invalidateQueries();
      }
    },
  });

  return useQuery({
    queryKey: activityKey(account),
    enabled: !!account && !!VAULT_ADDRESS && !!client,
    queryFn: async (): Promise<ActivityData> => {
      if (!client || !account || !VAULT_ADDRESS) return { items: [], totalIn: 0n, totalOut: 0n };
      const latest = await client.getBlockNumber({ cacheTime: 0 }); // viem caches this; stale = missed fresh txs
      const fromBlock =
        VAULT_DEPLOY_BLOCK ?? (latest > LOG_LOOKBACK_BLOCKS ? latest - LOG_LOOKBACK_BLOCKS : 0n);
      const common = { address: VAULT_ADDRESS, abi: stashFiAbi, args: { account }, fromBlock, toBlock: latest } as const;
      const [deposits, withdrawals] = await Promise.all([
        client.getContractEvents({ ...common, eventName: "Deposited" }),
        client.getContractEvents({ ...common, eventName: "Withdrawn" }),
      ]);

      const sum = (logs: typeof deposits | typeof withdrawals) => logs.reduce((t, l) => t + (l.args.amount ?? 0n), 0n);
      const rows = [...deposits, ...withdrawals]
        .sort((a, b) => Number(b.blockNumber - a.blockNumber) || b.logIndex - a.logIndex)
        .slice(0, ACTIVITY_LIMIT);

      // One getBlock per unique block for timestamps; a failure just falls back to block number.
      const blocks = [...new Set(rows.map((r) => r.blockNumber))];
      const times = new Map(
        await Promise.all(
          blocks.map(async (n) => [n, await client.getBlock({ blockNumber: n }).then((b) => b.timestamp, () => null)] as const),
        ),
      );

      const items = rows.map((r): Activity => ({
        id: `${r.transactionHash}-${r.logIndex}`,
        kind: r.eventName === "Deposited" ? "deposit" : "withdraw",
        amount: r.args.amount ?? 0n,
        newBalance: r.args.newBalance ?? 0n,
        blockNumber: r.blockNumber,
        timestamp: times.get(r.blockNumber) ?? null,
        txHash: r.transactionHash,
      }));
      return { items, totalIn: sum(deposits), totalOut: sum(withdrawals) };
    },
  });
}
