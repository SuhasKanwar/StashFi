import { isAddress, type Address } from "viem";

const rawVault = import.meta.env.VITE_VAULT_ADDRESS?.trim();
const rawDeployBlock = import.meta.env.VITE_VAULT_DEPLOY_BLOCK?.trim();

/** Vault address from env; `null` when missing/invalid so the UI can explain instead of crashing. */
export const VAULT_ADDRESS: Address | null =
  rawVault && isAddress(rawVault) && !/^0x0{40}$/i.test(rawVault) ? rawVault : null;

export const RPC_URL = import.meta.env.VITE_RPC_URL?.trim() || undefined;

/** Block the vault was deployed at; bounds event log queries. */
export const VAULT_DEPLOY_BLOCK =
  rawDeployBlock && /^\d+$/.test(rawDeployBlock) ? BigInt(rawDeployBlock) : null;
