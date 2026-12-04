"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { decodeEventLog } from "viem";
import { usePublicClient, useWriteContract } from "wagmi";
import { AppShell } from "@/components/layout/AppShell";
import { BrandLogo } from "@/components/BrandLogo";
import { useWallet } from "@/hooks/useWallet";
import { useNetwork } from "@/hooks/useNetwork";
import { useIdentity } from "@/hooks/useIdentity";
import { AEVUM_CHAIN_ID } from "@/lib/blockchain/aevum";
import { PAYEID_INVOICE_ABI } from "@/lib/contracts/abis";
import {
  CONTRACTS_CONFIGURED,
  INVOICE_CONTRACT_ADDRESS,
} from "@/lib/contracts/addresses";
import { formatTUSD8, parseTUSD8 } from "@/lib/utils/token";
import { validateInvoiceForm } from "@/lib/validation/payeid";

const QUICK_TEMPLATES = [
  { label: "Website Design Package", amount: "150" },
  { label: "Smart Contract Audit", amount: "500" },
  { label: "Consultation Fee", amount: "75" },
];

function defaultDateInput(): string {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export default function NewInvoicePage() {
  const router = useRouter();
  const publicClient = usePublicClient({ chainId: AEVUM_CHAIN_ID });
  const { writeContractAsync } = useWriteContract();
  const { address, isConnected, connectInjected } = useWallet();
  const { isWrongNetwork, switchToAevum } = useNetwork();
  const { identity, isRegistered } = useIdentity(address);

  const [description, setDescription] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [expiryDate, setExpiryDate] = useState(defaultDateInput);
  const [showTemplates, setShowTemplates] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parsedAmount = useMemo(() => parseTUSD8(amountInput), [amountInput]);
  const expiresAtTimestamp = useMemo(() => {
    if (!expiryDate) return Math.floor(Date.now() / 1000) + 7 * 86400;
    return Math.floor(new Date(`${expiryDate}T23:59:59Z`).getTime() / 1000);
  }, [expiryDate]);

  const previewUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/pay/preview`
      : "https://payeid.app/pay/preview";

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isConnected || !address) {
      setError("Connect your wallet before creating an invoice.");
      return;
    }
    if (!isRegistered) {
      setError("Register your PAYEID handle before creating an invoice.");
      return;
    }
    if (!CONTRACTS_CONFIGURED || !INVOICE_CONTRACT_ADDRESS || !publicClient) {
      setError("Invoice smart contract address is not configured.");
      return;
    }
    if (isWrongNetwork) {
      const switched = await switchToAevum();
      if (!switched) return;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const check = validateInvoiceForm({
      description,
      amount: parsedAmount,
      expiresAtTimestamp,
      nowSeconds: nowSec,
    });
    if (!check.valid || !parsedAmount) {
      setError(check.error || "Invalid invoice inputs.");
      return;
    }

    setSubmitting(true);
    setStatusText("Waiting for wallet signature...");
    try {
      const hash = await writeContractAsync({
        address: INVOICE_CONTRACT_ADDRESS,
        abi: PAYEID_INVOICE_ABI,
        functionName: "createInvoice",
        args: [description.trim(), parsedAmount, BigInt(expiresAtTimestamp)],
        chainId: AEVUM_CHAIN_ID,
      });

      setStatusText("Confirming invoice on QDay Aevum...");
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        throw new Error("Invoice creation transaction reverted.");
      }

      let createdId: bigint | null = null;
      for (const log of receipt.logs) {
        try {
          const decoded = decodeEventLog({
            abi: PAYEID_INVOICE_ABI,
            data: log.data,
            topics: log.topics,
          });
          if (decoded.eventName === "InvoiceCreated") {
            createdId = decoded.args.invoiceId;
            break;
          }
        } catch {
          // Ignore non-matching logs
        }
      }

      if (createdId !== null) {
        router.push(`/invoices/${createdId.toString()}`);
      } else {
        router.push("/invoices");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to create invoice.";
      setError(msg.includes("User rejected") ? "Transaction rejected in wallet." : msg);
    } finally {
      setSubmitting(false);
      setStatusText(null);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/invoices"
              className="inline-flex items-center gap-1.5 text-xs text-[#99A6A0] hover:text-[#F5F7F6]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </Link>
            <h1 className="mt-1 font-heading text-2xl font-bold text-[#F5F7F6]">
              Create Invoice
            </h1>
            <p className="text-sm text-[#99A6A0]">
              Generate a verifiable on-chain payment link in seconds.
            </p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTemplates((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B3029] bg-[#0D1714] px-3.5 py-2 text-xs font-medium text-[#F5F7F6] hover:border-[#00D997]/50"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#00D997]" />
              Quick Templates
            </button>

            {showTemplates && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#1B3029] bg-[#0B1210] p-1.5 shadow-2xl z-20">
                {QUICK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => {
                      setDescription(tpl.label);
                      setAmountInput(tpl.amount);
                      setShowTemplates(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs text-[#F5F7F6] hover:bg-[#0D1714]"
                  >
                    <span className="truncate">{tpl.label}</span>
                    <span className="text-[#00D997]">{tpl.amount}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Gate: Disconnected or Unregistered */}
        {!isConnected ? (
          <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-8 text-center space-y-4">
            <ShieldCheck className="mx-auto h-10 w-10 text-[#00D997]" />
            <h2 className="font-heading text-lg font-bold">Wallet Required</h2>
            <p className="text-sm text-[#99A6A0]">
              Connect your wallet to create an on-chain PAYEID invoice.
            </p>
            <button
              type="button"
              onClick={connectInjected}
              className="rounded-full bg-[#00D997] px-6 py-2.5 text-xs font-semibold text-[#050807]"
            >
              Connect Wallet
            </button>
          </div>
        ) : !isRegistered ? (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 space-y-3">
            <h2 className="font-heading text-base font-bold text-amber-100">
              Register a PAYEID Handle First
            </h2>
            <p className="text-xs text-amber-200/80">
              Every invoice is bound to a registered PAYEID handle so customers can
              verify who they are paying.
            </p>
            <Link
              href="/identity"
              className="inline-flex items-center gap-2 rounded-full bg-[#00D997] px-5 py-2 text-xs font-semibold text-[#050807]"
            >
              Register PAYEID Handle <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Invoice Details Form */}
            <form
              onSubmit={handleCreate}
              className="lg:col-span-7 rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-5"
            >
              <h2 className="font-heading text-base font-bold text-[#F5F7F6]">
                Invoice Details
              </h2>

              <div className="space-y-1.5">
                <label
                  htmlFor="invoice-desc"
                  className="block text-xs font-medium text-[#99A6A0]"
                >
                  Service / Description
                </label>
                <input
                  id="invoice-desc"
                  type="text"
                  maxLength={200}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Website Design Package"
                  className="w-full rounded-xl border border-[#1B3029] bg-[#050807] px-3.5 py-3 text-sm text-[#F5F7F6] placeholder-[#99A6A0]/50 focus:border-[#00D997] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="invoice-amount"
                  className="block text-xs font-medium text-[#99A6A0]"
                >
                  Amount (tUSD8)
                </label>
                <div className="flex items-center justify-between rounded-xl border border-[#1B3029] bg-[#050807] px-3.5 focus-within:border-[#00D997]">
                  <input
                    id="invoice-amount"
                    type="text"
                    inputMode="decimal"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="150"
                    className="w-full bg-transparent py-3 text-sm text-[#F5F7F6] placeholder-[#99A6A0]/50 focus:outline-none"
                  />
                  <span className="shrink-0 text-xs text-[#99A6A0]">
                    {parsedAmount ? `≈ ${formatTUSD8(parsedAmount)} tUSD8` : "6 decimals"}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[#99A6A0]">
                  Recipient Identity
                </span>
                <div className="flex items-center justify-between rounded-xl border border-[#1B3029] bg-[#050807] px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#00D997]/15 text-[11px] font-bold text-[#00D997]">
                      {identity?.handle.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-[#F5F7F6]">
                      @{identity?.handle}
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-[#00D997]" />
                  </div>
                  <span className="text-[11px] text-[#00D997]">Verified Wallet</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="invoice-expiry"
                  className="block text-xs font-medium text-[#99A6A0]"
                >
                  Expiry Date (Optional)
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-[#1B3029] bg-[#050807] px-3.5 focus-within:border-[#00D997]">
                  <Calendar className="h-4 w-4 text-[#99A6A0]" />
                  <input
                    id="invoice-expiry"
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full bg-transparent py-3 text-sm text-[#F5F7F6] focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              {statusText && (
                <div className="flex items-center gap-2 rounded-xl border border-[#1B3029] bg-[#050807] p-3 text-xs text-[#00D997]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{statusText}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !CONTRACTS_CONFIGURED}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00D997] py-3.5 text-sm font-semibold text-[#050807] transition hover:bg-[#20E6A0] disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Invoice...
                  </>
                ) : (
                  <>
                    Create Invoice <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Live Invoice Preview Card */}
            <div className="lg:col-span-5 rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 flex flex-col items-center justify-between text-center">
              <div className="w-full space-y-4">
                <p className="text-xs font-medium text-[#99A6A0]">Invoice Preview</p>

                <div className="rounded-2xl border border-[#1B3029] bg-[#050807] p-6 space-y-4">
                  <div className="flex justify-center">
                    <BrandLogo size="sm" />
                  </div>

                  <div>
                    <p className="text-xs text-[#99A6A0]">
                      {description.trim() || "Service / Description"}
                    </p>
                    <p className="mt-1 font-heading text-2xl font-bold text-[#00D997]">
                      {parsedAmount ? formatTUSD8(parsedAmount) : "0.00"} tUSD8
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#F5F7F6]">
                      to @{identity?.handle}
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#00D997]" />
                    </p>
                  </div>

                  <div className="mx-auto inline-flex rounded-xl bg-white p-3">
                    <QRCodeSVG
                      value={previewUrl}
                      size={120}
                      bgColor="#FFFFFF"
                      fgColor="#050807"
                    />
                  </div>

                  <div>
                    <span className="inline-block rounded-full border border-[#00D997]/30 bg-[#00D997]/10 px-3 py-1 text-[11px] font-medium text-[#00D997]">
                      Expires: {expiryDate}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
