import { TARGET_CHAIN } from "../config/wagmi";

export const EXPLORER_URL = TARGET_CHAIN.blockExplorers.default.url;
export const txUrl = (hash: string) => `${EXPLORER_URL}/tx/${hash}`;
export const addressUrl = (address: string) => `${EXPLORER_URL}/address/${address}`;

/** Public RPCs cap eth_getLogs ranges; used when VITE_VAULT_DEPLOY_BLOCK is unset. */
export const LOG_LOOKBACK_BLOCKS = 45_000n;
export const ACTIVITY_LIMIT = 25;
