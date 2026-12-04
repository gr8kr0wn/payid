import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  AEVUM_CHAIN_ID,
  AEVUM_EXPLORER_URL,
  AEVUM_FAUCET_URL,
  AEVUM_RPC_URL,
  TUSD8_ADDRESS,
} from "@/lib/blockchain/aevum";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#050807] text-[#F5F7F6]">
      <header className="border-b border-[#1B3029] bg-[#0B1210]">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/">
            <BrandLogo size="md" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#00D997] px-4 py-2 text-xs font-semibold text-[#050807]"
          >
            Open Web App
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-10 px-4 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#99A6A0] hover:text-[#F5F7F6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>

        <section id="about" className="space-y-3">
          <h1 className="font-heading text-3xl font-bold">PAYEID Documentation</h1>
          <p className="text-sm leading-relaxed text-[#99A6A0]">
            PAYEID is an on-chain stablecoin invoicing, recipient identity, and payment
            verification application built on QDay Aevum Testnet for Aevum Builder
            Challenge #1.
          </p>
        </section>

        <section className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold text-[#F5F7F6]">
            QDay Aevum Testnet Configuration
          </h2>
          <div className="grid gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-xl border border-[#1B3029] bg-[#050807] p-3">
              <p className="text-[#99A6A0]">Network Name</p>
              <p className="mt-1 font-medium">QDay Aevum (Chain ID {AEVUM_CHAIN_ID} / 0xABE5)</p>
            </div>
            <div className="rounded-xl border border-[#1B3029] bg-[#050807] p-3">
              <p className="text-[#99A6A0]">RPC URL</p>
              <p className="mt-1 font-mono">{AEVUM_RPC_URL}</p>
            </div>
            <div className="rounded-xl border border-[#1B3029] bg-[#050807] p-3">
              <p className="text-[#99A6A0]">Block Explorer</p>
              <a
                href={AEVUM_EXPLORER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-mono text-[#00D997] hover:underline"
              >
                {AEVUM_EXPLORER_URL} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="rounded-xl border border-[#1B3029] bg-[#050807] p-3">
              <p className="text-[#99A6A0]">tUSD8 Token Contract (6 Decimals)</p>
              <p className="mt-1 break-all font-mono">{TUSD8_ADDRESS}</p>
            </div>
          </div>
          <p className="text-xs text-[#99A6A0]">
            Need gas (`tQDAY`) or test stablecoins (`tUSD8`)? Visit the{" "}
            <a
              href={AEVUM_FAUCET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#00D997] underline"
            >
              Get Test Tokens faucet
            </a>
            . Testnet tokens have no real monetary value.
          </p>
        </section>

        <section className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#00D997]">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="font-heading text-lg font-bold text-[#F5F7F6]">
              What the Verified Badge Means
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#99A6A0]">
            A verified PAYEID badge indicates that wallet control of the registered{" "}
            <code className="text-[#F5F7F6]">@handle</code> was established via an
            on-chain transaction on{" "}
            <code className="text-[#F5F7F6]">PayeeIdentityRegistry</code>. It does not
            represent government ID or KYC verification.
          </p>
        </section>

        <section id="terms" className="space-y-2 border-t border-[#1B3029] pt-6">
          <h2 className="font-heading text-lg font-bold">Terms of Use (Testnet MVP)</h2>
          <p className="text-xs leading-relaxed text-[#99A6A0]">
            PAYEID operates exclusively on QDay Aevum Testnet using test tokens (tQDAY
            and tUSD8) for demonstration and hackathon evaluation. Do not send real
            mainnet assets to testnet addresses.
          </p>
        </section>

        <section id="privacy" className="space-y-2 border-t border-[#1B3029] pt-6">
          <h2 className="font-heading text-lg font-bold">Privacy Notice</h2>
          <p className="text-xs leading-relaxed text-[#99A6A0]">
            PAYEID does not collect personal data, passwords, or private keys. Wallet
            addresses, PAYEID handles, invoice descriptions, and payment events are
            stored publicly on the QDay Aevum Testnet blockchain.
          </p>
        </section>
      </main>
    </div>
  );
}
