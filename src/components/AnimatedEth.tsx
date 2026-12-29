import { formatEther } from "viem";
import { useCountUp } from "../hooks/useCountUp";
import { formatEth } from "../lib/format";

/** ETH amount that counts up/down to its new value; settles on the exact (truncated) figure. */
export function AnimatedEth({ wei, digits = 6 }: { wei: bigint; digits?: number }) {
  const animated = useCountUp(Number(formatEther(wei)));
  return <>{animated === null ? formatEth(wei, digits) : animated.toFixed(digits).replace(/\.?0+$/, "")}</>;
}
