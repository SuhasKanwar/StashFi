import { BaseError, ContractFunctionRevertedError, UserRejectedRequestError } from "viem";

const REVERT_COPY: Record<string, string> = {
  "amount=0": "Amount must be greater than 0.",
  insufficient: "Withdrawal exceeds your vault balance.",
  "transfer failed": "The vault could not send ETH to your address.",
};

export function isUserRejection(err: unknown): boolean {
  if (err instanceof BaseError) {
    return !!err.walk((e) => e instanceof UserRejectedRequestError || (e as { code?: number }).code === 4001);
  }
  return (err as { code?: number } | null)?.code === 4001;
}

/** Turns viem / wallet errors into one readable sentence (revert reason when available). */
export function readableError(err: unknown): string {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      const reason = revert.data?.errorName === "Error" ? String(revert.data.args?.[0]) : revert.reason;
      if (reason) return REVERT_COPY[reason] ?? `Reverted: ${reason}`;
    }
    if (/insufficient funds/i.test(err.message)) return "Not enough ETH to cover amount + gas.";
    return err.shortMessage || err.message;
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong.";
}
