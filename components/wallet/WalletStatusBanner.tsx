"use client";

import React from "react";
import { AlertTriangle, ExternalLink, RefreshCw, ShieldAlert } from "lucide-react";
import { AEVUM_FAUCET_URL } from "@/lib/blockchain/aevum";
import { CONTRACTS_CONFIGURED } from "@/lib/contracts/addresses";
import { useWallet } from "@/hooks/useWallet";
import { useNetwork } from "@/hooks/useNetwork";

export function WalletStatusBanner() {
  const { isConnected, connectInjected, isConnecting } = useWallet();
  const { isWrongNetwork, isSwitching, switchToAevum, networkError } = useNetwork();

  return (
    <div className="space-y-3">
      {!CONTRACTS_CONFIGURED && (
        <div className="flex flex-col gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold text-amber-100">
                Smart Contract Addresses Not Configured
              </p>
              <p className="text-amber-200/80">
                Set <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_IDENTITY_REGISTRY_ADDRESS</code> and{" "}
                <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_INVOICE_CONTRACT_ADDRESS</code> in{" "}
                <code className="rounded bg-black/30 px-1">.env.local</code> after deploying to QDay Aevum Testnet.
              </p>
            </div>
          </div>
          <a
            href={AEVUM_FAUCET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-400/30 bg-black/30 px-3 py-1.5 font-medium text-amber-100 transition hover:bg-black/50"
          >
            Get Test Tokens <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {isConnected && isWrongNetwork && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-100 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold">Wrong Network Detected</p>
              <p className="text-amber-200/80">
                PAYEID settles exclusively on QDay Aevum Testnet (Chain ID: 44005).
                {networkError ? ` ${networkError}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={switchToAevum}
            disabled={isSwitching}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#00D997] px-4 py-2 font-semibold text-[#050807] transition hover:bg-[#20E6A0] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSwitching ? "animate-spin" : ""}`} />
            {isSwitching ? "Switching..." : "Switch to QDay Aevum"}
          </button>
        </div>
      )}

      {!isConnected && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#1B3029] bg-[#0D1714] px-4 py-3 text-xs text-[#99A6A0] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-[#F5F7F6]">
              QDay Aevum Testnet — Test Tokens Only
            </p>
            <p>
              Connect your EVM wallet to register a PAYEID handle, create invoices, and view live on-chain data.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={AEVUM_FAUCET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3029] bg-[#0B1210] px-3.5 py-2 font-medium text-[#F5F7F6] transition hover:border-[#00D997]/50"
            >
              Get Test Tokens <ExternalLink className="h-3.5 w-3.5 text-[#00D997]" />
            </a>
            <button
              type="button"
              onClick={connectInjected}
              disabled={isConnecting}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00D997] px-4 py-2 font-semibold text-[#050807] transition hover:bg-[#20E6A0] disabled:opacity-60"
            >
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
