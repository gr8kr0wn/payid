"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { createPublicClient, http, parseAbiItem } from "viem";
import { AppShell } from "@/components/layout/AppShell";
import { mapRawInvoice, useCreatorInvoices } from "@/hooks/useInvoices";
import { useWallet } from "@/hooks/useWallet";
import {
  AEVUM_RPC_URL,
  getExplorerTxUrl,
  qdayAevumTestnet,
} from "@/lib/blockchain/aevum";
import { PAYEID_INVOICE_ABI } from "@/lib/contracts/abis";
import { INVOICE_CONTRACT_ADDRESS } from "@/lib/contracts/addresses";
import {
  formatDateTimeUTC,
  formatInvoiceCode,
  formatTUSD8,
  shortenAddress,
} from "@/lib/utils/token";
import { InvoiceRecord } from "@/types/payeid";

const INVOICE_PAID_EVENT = parseAbiItem(
  "event InvoicePaid(uint256 indexed invoiceId, address indexed payer, address indexed recipient, uint256 amount, uint256 paidAt)"
);

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const { address } = useWallet();
  const { cancelInvoice } = useCreatorInvoices(address);
  const [invoice, setInvoice] = useState<InvoiceRecord | null>(null);
  const [paidTxHash, setPaidTxHash] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadInvoice = useCallback(async () => {
    if (!INVOICE_CONTRACT_ADDRESS) {
      setError("Invoice contract address is not configured.");
      setLoading(false);
      return;
    }

    let invoiceId: bigint;
    try {
      invoiceId = BigInt(params.id);
    } catch {
      setError("Invalid invoice ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const client = createPublicClient({
        chain: qdayAevumTestnet,
        transport: http(AEVUM_RPC_URL),
      });

      const raw = await client.readContract({
        address: INVOICE_CONTRACT_ADDRESS,
        abi: PAYEID_INVOICE_ABI,
        functionName: "getInvoice",
        args: [invoiceId],
      });
      const mapped = mapRawInvoice(raw);
      setInvoice(mapped);

      if (mapped.paid) {
        const latest = await client.getBlockNumber();
        const fromBlock = latest > 100_000n ? latest - 100_000n : 0n;
        const logs = await client.getLogs({
          address: INVOICE_CONTRACT_ADDRESS,
          event: INVOICE_PAID_EVENT,
          args: { invoiceId },
          fromBlock,
          toBlock: latest,
        });
        if (logs.length > 0) {
          setPaidTxHash(logs[logs.length - 1].transactionHash);
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invoice not found on-chain.");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadInvoice();
  }, [loadInvoice]);

  const payUrl =
    typeof window !== "undefined" && invoice
      ? `${window.location.origin}/pay/${invoice.id.toString()}`
      : "";

  const handleCopyLink = () => {
    if (!payUrl) return;
    navigator.clipboard.writeText(payUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleShare = async () => {
    if (!payUrl || !invoice) return;
    if (navigator.share) {
      await navigator.share({
        title: `PAYEID Invoice ${formatInvoiceCode(invoice.id, invoice.createdAt)}`,
        text: `${invoice.description} — ${formatTUSD8(invoice.amount)} tUSD8`,
        url: payUrl,
      }).catch(() => undefined);
    } else {
      handleCopyLink();
    }
  };

  const handleCancel = async () => {
    if (!invoice) return;
    setCancelling(true);
    setError(null);
    try {
      await cancelInvoice(invoice.id);
      await loadInvoice();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to cancel invoice.");
    } finally {
      setCancelling(false);
    }
  };

  const isCreator =
    Boolean(address && invoice) &&
    address!.toLowerCase() === invoice!.creator.toLowerCase();

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <Link
              href="/invoices"
              className="inline-flex items-center gap-1.5 text-xs text-[#99A6A0] hover:text-[#F5F7F6]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </Link>
            <h1 className="mt-1 font-heading text-2xl font-bold text-[#F5F7F6]">
              Invoice Details
            </h1>
          </div>

          {invoice && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                invoice.status === "paid"
                  ? "bg-[#00D997]/15 text-[#00D997] border border-[#00D997]/30"
                  : invoice.status === "pending"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "bg-red-500/15 text-red-300 border border-red-500/30"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#1B3029] bg-[#0D1714] p-16">
            <Loader2 className="h-6 w-6 animate-spin text-[#00D997]" />
          </div>
        ) : error && !invoice ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-200">
            {error}
          </div>
        ) : invoice ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Main Card */}
            <div className="lg:col-span-7 rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-6">
              {invoice.paid ? (
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#00D997] text-[#050807]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-heading text-xl font-bold text-[#F5F7F6]">
                      Payment Successful!
                    </h2>
                    <p className="text-xs text-[#99A6A0]">
                      This invoice has been paid and verified on Aevum.
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-xs text-[#99A6A0]">{invoice.description}</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-[#F5F7F6]">
                    {formatTUSD8(invoice.amount)}{" "}
                    <span className="text-lg text-[#00D997]">tUSD8</span>
                  </p>
                </div>
              )}

              <div className="space-y-3 rounded-xl border border-[#1B3029] bg-[#050807] p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#99A6A0]">Invoice ID</span>
                  <span className="font-mono text-[#F5F7F6]">
                    {formatInvoiceCode(invoice.id, invoice.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#99A6A0]">Description</span>
                  <span className="text-right font-medium text-[#F5F7F6]">
                    {invoice.description}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#99A6A0]">Amount</span>
                  <span className="font-semibold text-[#F5F7F6]">
                    {formatTUSD8(invoice.amount)} tUSD8
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#99A6A0]">Created</span>
                  <span className="text-[#F5F7F6]">
                    {formatDateTimeUTC(invoice.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#99A6A0]">Expires</span>
                  <span className="text-[#F5F7F6]">
                    {formatDateTimeUTC(invoice.expiresAt)}
                  </span>
                </div>
                {invoice.paid && (
                  <>
                    <div className="flex items-center justify-between gap-2 border-t border-[#1B3029] pt-2.5">
                      <span className="text-[#99A6A0]">Paid By</span>
                      <span className="font-mono text-[#F5F7F6]">
                        {shortenAddress(invoice.payer, 6, 5)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#99A6A0]">Paid On</span>
                      <span className="text-[#F5F7F6]">
                        {formatDateTimeUTC(invoice.paidAt)}
                      </span>
                    </div>
                  </>
                )}
                {paidTxHash && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#99A6A0]">Transaction Hash</span>
                    <a
                      href={getExplorerTxUrl(paidTxHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[#00D997] hover:underline"
                    >
                      {shortenAddress(paidTxHash, 6, 5)}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* Payment Link Box */}
              <div className="space-y-2 no-print">
                <span className="block text-xs font-medium text-[#99A6A0]">
                  Customer Payment Link
                </span>
                <div className="flex items-center gap-2 rounded-xl border border-[#1B3029] bg-[#050807] p-2">
                  <input
                    type="text"
                    readOnly
                    value={payUrl}
                    className="w-full bg-transparent px-2 text-xs text-[#F5F7F6] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#00D997] px-3 py-1.5 text-xs font-semibold text-[#050807]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap gap-3 no-print">
                {paidTxHash && (
                  <a
                    href={getExplorerTxUrl(paidTxHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#00D997] px-4 py-2.5 text-xs font-semibold text-[#050807]"
                  >
                    View on Explorer <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#1B3029] bg-[#0B1210] px-4 py-2.5 text-xs font-semibold text-[#F5F7F6] hover:border-[#00D997]/50"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#00D997]" />
                  Share Invoice
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#1B3029] bg-[#0B1210] px-4 py-2.5 text-xs font-semibold text-[#F5F7F6] hover:border-[#00D997]/50"
                >
                  <Download className="h-3.5 w-3.5 text-[#00D997]" />
                  Download Receipt
                </button>

                {isCreator && invoice.status === "pending" && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={cancelling}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 disabled:opacity-50"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    {cancelling ? "Cancelling..." : "Cancel Invoice"}
                  </button>
                )}
              </div>
            </div>

            {/* Right Recipient & QR Card */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-4">
                <p className="text-xs font-medium text-[#99A6A0]">Recipient</p>
                <div className="flex items-center gap-3 rounded-xl border border-[#1B3029] bg-[#050807] p-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00D997]/15 font-bold text-[#00D997]">
                    {invoice.handle.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm text-[#F5F7F6]">
                        @{invoice.handle}
                      </span>
                      <CheckCircle2 className="h-4 w-4 text-[#00D997]" />
                    </div>
                    <p className="font-mono text-[11px] text-[#99A6A0]">
                      {shortenAddress(invoice.recipient, 8, 6)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-[#00D997]/30 bg-[#00D997]/10 p-3 text-xs text-[#00D997]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Network: QDay Aevum Testnet (Chain ID 44005)</span>
                </div>

                {payUrl && (
                  <div className="flex flex-col items-center pt-2 no-print">
                    <div className="rounded-xl bg-white p-3">
                      <QRCodeSVG
                        value={payUrl}
                        size={140}
                        bgColor="#FFFFFF"
                        fgColor="#050807"
                      />
                    </div>
                    <Link
                      href={`/pay/${invoice.id.toString()}`}
                      className="mt-3 text-xs font-medium text-[#00D997] hover:underline"
                    >
                      Open Public Checkout Page →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
