import { formatEther } from "viem";

export const shortAddress = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

/** Wei → human ETH string, trimmed to `max` fraction digits (truncates, never rounds up). */
export function formatEth(wei: bigint, max = 4): string {
  const [int, frac = ""] = formatEther(wei).split(".");
  const cut = frac.slice(0, max).replace(/0+$/, "");
  const intFmt = BigInt(int).toLocaleString("en-US");
  if (!cut && wei > 0n && int === "0") return `<0.${"0".repeat(max - 1)}1`;
  return cut ? `${intFmt}.${cut}` : intFmt;
}

export const formatTime = (unixSeconds: bigint) =>
  new Date(Number(unixSeconds) * 1000).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
