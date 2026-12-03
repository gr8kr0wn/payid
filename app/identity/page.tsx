"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useWallet } from "@/hooks/useWallet";
import { useNetwork } from "@/hooks/useNetwork";
import { useIdentity } from "@/hooks/useIdentity";
import { useCreatorInvoices } from "@/hooks/useInvoices";
import { useAnalytics } from "@/hooks/useAnalytics";
import { getExplorerAddressUrl, getExplorerTxUrl } from "@/lib/blockchain/aevum";
import { CONTRACTS_CONFIGURED } from "@/lib/contracts/addresses";
import { formatDateTimeUTC, formatTUSD8, shortenAddress } from "@/lib/utils/token";
import { validateHandle } from "@/lib/validation/payeid";

const STEP_LABELS: Record<string, string> = {
  preparing: "1. Preparing registration...",
  awaiting_wallet: "2. Waiting for wallet approval...",
  submitted: "3. Transaction submitted...",
  confirming: "4. Confirming on Aevum Testnet...",
  success: "5. Registration successful!",
};

export default function IdentityPage() {
  const { address, isConnected, connectInjected } = useWallet();
  const { isWrongNetwork, switchToAevum } = useNetwork();
  const {
    identity,
    isRegistered,
    isLoading,
    checkHandleAvailable,
    registerHandle,
    step,
    txHash,
    error,
    resetStatus,
  } = useIdentity(address);
  const { invoices } = useCreatorInvoices(address);
  const analytics = useAnalytics(invoices, 30);

  const [rawHandle, setRawHandle] = useState("");
  const [availability, setAvailability] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [copiedField, setCopiedField] = useState<"wallet" | "handle" | null>(null);

  const validation = validateHandle(rawHandle);

  const handleCheckAvailability = async () => {
    if (!validation.valid) return;
    setAvailability("checking");
    const ok = await checkHandleAvailable(validation.normalized);
    if (ok === true) setAvailability("available");
    else if (ok === false) setAvailability("taken");
    else setAvailability("idle");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.valid) return;
    if (isWrongNetwork) {
      const switched = await switchToAevum();
      if (!switched) return;
    }
    await registerHandle(validation.normalized);
  };

  const copyText = (value: string, field: "wallet" | "handle") => {
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#F5F7F6]">
            PAYEID Identity
          </h1>
          <p className="mt-1 text-sm text-[#99A6A0]">
            Bind a unique lowercase handle to your wallet address on QDay Aevum Testnet.
          </p>
        </div>

        {!isConnected ? (
          <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-8 text-center space-y-4">
            <ShieldCheck className="mx-auto h-10 w-10 text-[#00D997]" />
            <h2 className="font-heading text-lg font-bold">Connect Wallet to Continue</h2>
            <p className="text-sm text-[#99A6A0]">
              Connect your EVM wallet to view or register your on-chain PAYEID identity.
            </p>
            <button
              type="button"
              onClick={connectInjected}
              className="rounded-full bg-[#00D997] px-6 py-2.5 text-xs font-semibold text-[#050807] hover:bg-[#20E6A0]"
            >
              Connect Wallet
            </button>
          </div>
        ) : isLoading ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#1B3029] bg-[#0D1714] p-12">
            <Loader2 className="h-6 w-6 animate-spin text-[#00D997]" />
          </div>
        ) : isRegistered && identity ? (
          <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#00D997] bg-[#050807] text-2xl font-bold text-[#00D997] payeid-glow">
                {identity.handle.slice(0, 2).toUpperCase()}
                <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#00D997] text-[#050807]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>

              <div>
                <div className="flex items-center justify-center gap-1.5">
                  <h2 className="font-heading text-2xl font-bold text-[#F5F7F6]">
                    @{identity.handle}
                  </h2>
                  <CheckCircle2 className="h-5 w-5 text-[#00D997]" />
                </div>
                <p className="text-xs font-medium text-[#00D997]">
                  Verified Payee • Registered On-Chain
                </p>
                <p className="mt-1 text-xs text-[#99A6A0]">
                  Registered {formatDateTimeUTC(identity.registeredAt)}
                </p>
              </div>
            </div>

            {/* 3 Metrics Matching Mobile Identity Reference */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#1B3029] bg-[#0B1210] p-3.5 text-center">
                <p className="text-[11px] text-[#99A6A0]">Total Invoices</p>
                <p className="mt-1 font-heading text-lg font-bold text-[#F5F7F6]">
                  {analytics.totalInvoices}
                </p>
              </div>
              <div className="rounded-xl border border-[#1B3029] bg-[#0B1210] p-3.5 text-center">
                <p className="text-[11px] text-[#99A6A0]">Total Received</p>
                <p className="mt-1 font-heading text-lg font-bold text-[#F5F7F6]">
                  {formatTUSD8(analytics.totalReceived)}
                </p>
              </div>
              <div className="rounded-xl border border-[#1B3029] bg-[#0B1210] p-3.5 text-center">
                <p className="text-[11px] text-[#99A6A0]">Success Rate</p>
                <p className="mt-1 font-heading text-lg font-bold text-[#00D997]">
                  {analytics.successRate}%
                </p>
              </div>
            </div>

            {/* Wallet & Handle Actions */}
            <div className="space-y-3 rounded-xl border border-[#1B3029] bg-[#0B1210] p-4 text-xs">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[#99A6A0]">Connected Wallet</p>
                  <p className="mt-0.5 font-mono text-[#F5F7F6]">
                    {shortenAddress(identity.wallet, 8, 6)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(identity.wallet, "wallet")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B3029] bg-[#050807] px-3 py-1.5 font-medium text-[#F5F7F6] hover:border-[#00D997]/50"
                >
                  <Copy className="h-3.5 w-3.5 text-[#00D997]" />
                  {copiedField === "wallet" ? "Copied" : "Copy Wallet"}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#1B3029] pt-3">
                <div>
                  <p className="text-[#99A6A0]">PAYEID Identity</p>
                  <p className="mt-0.5 font-medium text-[#F5F7F6]">@{identity.handle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(`@${identity.handle}`, "handle")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B3029] bg-[#050807] px-3 py-1.5 font-medium text-[#F5F7F6] hover:border-[#00D997]/50"
                >
                  <Copy className="h-3.5 w-3.5 text-[#00D997]" />
                  {copiedField === "handle" ? "Copied" : "Copy Handle"}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={getExplorerAddressUrl(identity.wallet)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#1B3029] bg-[#0B1210] px-4 py-2.5 text-xs font-semibold text-[#F5F7F6] hover:border-[#00D997]/50"
              >
                View Verification Proof <ExternalLink className="h-3.5 w-3.5 text-[#00D997]" />
              </a>
              <Link
                href="/invoices/new"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#00D997] px-4 py-2.5 text-xs font-semibold text-[#050807] hover:bg-[#20E6A0]"
              >
                Create Invoice
              </Link>
            </div>

            <p className="rounded-xl border border-[#1B3029] bg-[#050807] p-3 text-[11px] leading-relaxed text-[#99A6A0]">
              Verification Note: A verified badge confirms cryptographic wallet control of{" "}
              <code className="text-[#F5F7F6]">@{identity.handle}</code> established via
              an on-chain transaction on PayeeIdentityRegistry. It does not represent KYC
              or government ID verification.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleRegister}
            className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-5"
          >
            <div>
              <h2 className="font-heading text-lg font-bold text-[#F5F7F6]">
                Register Your PAYEID Handle
              </h2>
              <p className="mt-1 text-xs text-[#99A6A0]">
                Choose a unique lowercase handle (3–24 chars: letters, numbers, underscores).
                One handle per wallet.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="payeid-handle"
                className="block text-xs font-medium text-[#F5F7F6]"
              >
                Desired Handle
              </label>
              <div className="flex gap-2">
                <div className="flex flex-1 items-center rounded-xl border border-[#1B3029] bg-[#050807] px-3.5 focus-within:border-[#00D997]">
                  <span className="text-sm font-semibold text-[#00D997]">@</span>
                  <input
                    id="payeid-handle"
                    type="text"
                    value={rawHandle}
                    onChange={(e) => {
                      setRawHandle(e.target.value);
                      setAvailability("idle");
                      if (step !== "idle") resetStatus();
                    }}
                    placeholder="greatdesign"
                    className="w-full bg-transparent px-2 py-3 text-sm text-[#F5F7F6] placeholder-[#99A6A0]/60 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCheckAvailability}
                  disabled={!validation.valid || !CONTRACTS_CONFIGURED || availability === "checking"}
                  className="rounded-xl border border-[#1B3029] bg-[#0B1210] px-4 text-xs font-semibold text-[#F5F7F6] transition hover:border-[#00D997]/50 disabled:opacity-50"
                >
                  {availability === "checking" ? "Checking..." : "Check"}
                </button>
              </div>

              {rawHandle.trim().length > 0 && (
                <p className="text-xs text-[#99A6A0]">
                  Preview:{" "}
                  <span className="font-semibold text-[#F5F7F6]">
                    @{validation.normalized || "..."}
                  </span>
                </p>
              )}

              {rawHandle.trim().length > 0 && !validation.valid && (
                <p className="text-xs text-amber-400">{validation.error}</p>
              )}

              {availability === "available" && (
                <p className="text-xs text-[#00D997]">
                  @{validation.normalized} is available on Aevum Testnet.
                </p>
              )}
              {availability === "taken" && (
                <p className="text-xs text-red-400">
                  @{validation.normalized} is already registered to another wallet.
                </p>
              )}
            </div>

            {/* Transaction Progress */}
            {step !== "idle" && (
              <div className="rounded-xl border border-[#1B3029] bg-[#050807] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium">
                  {step === "error" ? (
                    <AlertCircle className="h-4 w-4 text-red-400" />
                  ) : step === "success" ? (
                    <CheckCircle2 className="h-4 w-4 text-[#00D997]" />
                  ) : (
                    <Loader2 className="h-4 w-4 animate-spin text-[#00D997]" />
                  )}
                  <span className={step === "error" ? "text-red-300" : "text-[#F5F7F6]"}>
                    {step === "error" ? error : STEP_LABELS[step]}
                  </span>
                </div>
                {txHash && (
                  <a
                    href={getExplorerTxUrl(txHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#00D997] hover:underline"
                  >
                    View transaction on Aevum Explorer <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={
                !validation.valid ||
                !CONTRACTS_CONFIGURED ||
                availability === "taken" ||
                (step !== "idle" && step !== "error")
              }
              className="w-full rounded-xl bg-[#00D997] py-3 text-sm font-semibold text-[#050807] transition hover:bg-[#20E6A0] disabled:opacity-50"
            >
              {step !== "idle" && step !== "error"
                ? "Registering on Aevum..."
                : "Register Handle On-Chain"}
            </button>
          </form>
        )}
      </div>
    </AppShell>
  );
}
