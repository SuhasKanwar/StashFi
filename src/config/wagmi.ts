import { createConfig, fallback, http } from "wagmi";
import { sepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";
import { RPC_URL } from "./env";

export const TARGET_CHAIN = sepolia;

/**
 * Custom RPC first, public Sepolia RPC as fallback. Free-tier providers (e.g. Alchemy: 10-block
 * eth_getLogs cap) reject wide log queries; viem's fallback retries those on the next transport.
 */
const transports = RPC_URL
  ? fallback([http(RPC_URL), http("https://ethereum-sepolia-rpc.publicnode.com"), http()])
  : fallback([http("https://ethereum-sepolia-rpc.publicnode.com"), http()]);

export const wagmiConfig = createConfig({
  chains: [sepolia],
  connectors: [injected()],
  transports: { [sepolia.id]: transports },
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
