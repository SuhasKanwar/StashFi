# StashFi

A savings vault dApp on Ethereum Sepolia. Connect a wallet, deposit ETH, withdraw it any time, and follow every move in an on-chain activity feed.

Demo: [`proof-of-work/demo-video.mp4`](proof-of-work/demo-video.mp4)

**Stack:** React 19, Vite, TypeScript, wagmi + viem, Tailwind CSS v4.

## Quick start

```bash
cp .env.example .env
npm install
npm run dev
```

| Variable | Purpose |
|----------|---------|
| `VITE_VAULT_ADDRESS` | Deployed `StashFi` address on Sepolia (required) |
| `VITE_VAULT_DEPLOY_BLOCK` | Vault deploy block, bounds the activity log query (recommended) |
| `VITE_RPC_URL` | Custom Sepolia RPC; public RPCs are used as fallback (optional) |

`npm test` runs the unit tests and `npm run build` type-checks and builds for production.

## Project structure

| Path | Purpose |
|------|---------|
| `contracts/StashFi.sol` | Vault contract |
| `src/abi/` | Typed contract ABI |
| `src/config/` | Env parsing and wagmi config |
| `src/hooks/` | Vault balance, transactions and activity |
| `src/lib/` | Amount validation, error mapping, formatting |
| `src/components/` | UI |

## Deploy the vault

Using Foundry:

```bash
forge create contracts/StashFi.sol:StashFi --rpc-url $SEPOLIA_RPC --private-key $PK --broadcast
```

Or paste `contracts/StashFi.sol` into Remix, compile, and deploy to Sepolia. Then copy the address into `.env`.
