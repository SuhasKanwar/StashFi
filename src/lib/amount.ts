import { parseEther } from "viem";

export type AmountCheck = { ok: true; wei: bigint } | { ok: false; error: string | null };

/**
 * Validates a user-entered ETH amount. `error: null` means "empty, nothing to say yet".
 * Comparison is done in wei (bigint) so there is no float rounding.
 */
export function checkAmount(input: string, available: bigint | undefined, label: string): AmountCheck {
  const v = input.trim();
  if (!v) return { ok: false, error: null };
  if (!/^\d*\.?\d*$/.test(v) || v === ".") return { ok: false, error: "Enter a valid number" };
  if ((v.split(".")[1] ?? "").length > 18) return { ok: false, error: "Max 18 decimal places" };
  const wei = parseEther(v);
  if (wei === 0n) return { ok: false, error: "Amount must be greater than 0" };
  if (available !== undefined && wei > available) return { ok: false, error: `Exceeds ${label}` };
  return { ok: true, wei };
}
