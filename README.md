# PAYEID — Verified Payments. Zero Guesswork.

[![Contracts CI](https://github.com/gr8kr0wn/payid/actions/workflows/contracts.yml/badge.svg)](https://github.com/gr8kr0wn/payid/actions/workflows/contracts.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

On-chain stablecoin invoicing, recipient handle verification, and direct `tUSD8` settlement built for **QDay Aevum Testnet** (Aevum Builder Challenge #1).

> **Testnet Notice:** PAYEID runs exclusively on **QDay Aevum Testnet** using test tokens (`tQDAY` and `tUSD8`) with no real monetary value.

---

## Features

- **Public Website (`/`, `/docs`, `/faq`):** Product overview, feature highlights, interactive 5-step flow, and native PWA installation.
- **On-Chain Recipient Identity (`/identity`):** Register a unique lowercase `@handle` (3–24 chars: `a-z`, `0-9`, `_`) bound to your wallet via `PayeeIdentityRegistry`.
- **Invoice Creation & Live Preview (`/invoices/new`):** Create exact 6-decimal `tUSD8` invoices with expiry timestamps and scannable QR payment links.
- **Public Verification Checkout (`/pay/[id]`):** Accessible without connecting a wallet first; verifies the invoice's snapshotted recipient against the current registered `@handle` owner before approving and paying.
- **Confirmed Receipts & History (`/invoices/[id]`, `/transactions`, `/analytics`):** Real on-chain receipts, Aevum Explorer links, printable/downloadable receipts, and live event-derived analytics.
- **Installable PWA:** Standalone web app manifest, custom SVG icons, offline app-shell caching, and `beforeinstallprompt` / iOS installation support.

---

## QDay Aevum Testnet Configuration

| Property | Value |
|---|---|
| Network Name | QDay Aevum |
| Chain ID | `44005` (`0xABE5`) |
| RPC URL | `https://rpc-test.qday.info` |
| Block Explorer | `https://explorer-test.qday.info` |
| Native Gas Token | `tQDAY` (18 decimals) |
| Test Stablecoin | `tUSD8` (`0x456569838f1d43009A91ebA4263147Afd7233483`, 6 decimals) |
| Testnet Faucet | `https://faucet.qday.info/en` |

---

## Architecture & Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, `qrcode.react`
- **Web3:** `wagmi`, `viem`, `@tanstack/react-query` (`BigInt`-only token math)
- **Smart Contracts:** Solidity `^0.8.24`, Foundry, OpenZeppelin (`SafeERC20`, `ReentrancyGuard`)

### Smart Contracts (`contracts/src/`)
1. `PayeeIdentityRegistry.sol` — Maps unique lowercase handles to wallet addresses (one handle per wallet, one wallet per handle).
2. `PayEIDInvoice.sol` — Snapshots recipient address at invoice creation, enforces expiry/cancellation/non-reentrancy, and transfers `tUSD8` directly from payer to recipient via `SafeERC20.safeTransferFrom`.

---

## Local Setup

1. **Install frontend dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Populate `NEXT_PUBLIC_IDENTITY_REGISTRY_ADDRESS` and `NEXT_PUBLIC_INVOICE_CONTRACT_ADDRESS` after deploying contracts.
3. **Run development server:**
   ```bash
   npm run dev
   ```

---

## Smart Contract Testing & Deployment (Foundry)

1. **Install OpenZeppelin & forge-std inside `contracts/`:**
   ```bash
   cd contracts
   forge install OpenZeppelin/openzeppelin-contracts foundry-rs/forge-std --no-commit
   ```
2. **Run unit tests:**
   ```bash
   forge test -vvv
   ```
3. **Deploy to QDay Aevum Testnet:**
   ```bash
   # Fund deployer address with tQDAY from https://faucet.qday.info/en
   export DEPLOYER_PRIVATE_KEY=0xYOUR_TESTNET_PRIVATE_KEY
   export AEVUM_RPC_URL=https://rpc-test.qday.info
   forge script script/Deploy.s.sol:DeployPayEID --rpc-url $AEVUM_RPC_URL --broadcast
   ```
4. Copy the logged `PayeeIdentityRegistry` and `PayEIDInvoice` addresses into `.env.local`.

Contract tests also run automatically on every push and pull request via GitHub Actions (see `.github/workflows/contracts.yml`).

---

## Roadmap

Planned work is tracked in [GitHub Issues](https://github.com/gr8kr0wn/payid/issues). Highlights:

- Fuzz and invariant tests for the registry and invoice contracts
- Handle transfer and release in `PayeeIdentityRegistry`
- Partial payments and multi-token invoice support
- Frontend CI (lint, type-check, build)
- Published testnet contract addresses

Contributions and feedback are welcome — open an issue to get started.

---

## Security Assumptions & Known Limitations

- **On-Chain Wallet Control Only:** A verified `@handle` badge proves cryptographic control of the wallet at registration time; it does not represent KYC or government ID verification.
- **Direct Settlement (No Escrow):** `PayEIDInvoice` transfers `tUSD8` directly to the snapshotted recipient wallet and does not custody funds.
- **Online Requirement:** Wallet connections, balances, and transactions require an internet connection to QDay Aevum RPC.

## License

MIT — see [LICENSE](./LICENSE) and [NOTICE](./NOTICE).
