"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { createPublicClient, http } from "viem";
import { usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { BrandLogo } from "@/components/BrandLogo";
import { mapRawInvoice } from "@/hooks/useInvoices";
import { useWallet } from "@/hooks/useWallet";
import { useNetwork } from "@/hooks/useNetwork";
import {
  AEVUM_CHAIN_ID,
  AEVUM_FAUCET_URL,
  AEVUM_RPC_URL,
  getExplorerTxUrl,
  qdayAevumTestnet,
  TUSD8_ADDRESS,
} from "@/lib/blockchain/aevum";
import {
  ERC20_ABI,
  PAYEE_IDENTITY_REGISTRY_ABI,
  PAYEID_INVOICE_ABI,
} from "@/lib/contracts/abis";
import {
  IDENTITY_REGISTRY_ADDRESS,
  INVOICE_CONTRACT_ADDRESS,
} from "@/lib/contracts/addresses";
import {
  formatDateTimeUTC,
  formatInvoiceCode,
  formatTQDAY,
  formatTUSD8,
  shortenAddress,
} from "@/lib/utils/token";
import { InvoiceRecord } from "@/types/payeid";

export default function PublicCheckoutPage() {
  const params = useParams<{ id: string }>();
  const wagmiPublicClient = usePublicClient({ chainId: AEVUM_CHAIN_ID });
  const { writeContractAsync } = useWriteContract();
  const {
    address,
    isConnected,
    isConnecting,
    connectInjected,
    tqdayBalance,
    tusd8Balance,
    refetchBalances,
  } = useWallet();
  const { isWrongNetwork, isSwitching, switchToAevum } = useNetwork();

  const [invoice, setInvoice] = useState<InvoiceRecord | null>(null);
  const [registeredHandleWallet, setRegisteredHandleWallet] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [approving, setApproving] = useState(false);
  const [paying, setPaying] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const [confirmedTxHash, setConfirmedTxHash] = useState<`0x${string}` | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  const fetchPublicInvoice = useCallback(async () => {
    if (!INVOICE_CONTRACT_ADDRESS) {
      setError("Invoice contract address is not configured.");
      setLoading(false);
      return;
    }

    let invoiceId: bigint;
    try {
      invoiceId = BigInt(params.id);
    } catch {
      setError("Invalid invoice link.");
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

      if (IDENTITY_REGISTRY_ADDRESS && mapped.handle) {
        const currentOwner = await client.readContract({
          address: IDENTITY_REGISTRY_ADDRESS,
          abi: PAYEE_IDENTITY_REGISTRY_ABI,
          functionName: "getWalletByHandle",
          args: [mapped.handle],
        });
        setRegisteredHandleWallet(currentOwner);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Invoice could not be found on Aevum."
      );
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchPublicInvoice();
  }, [fetchPublicInvoice]);

  const { data: allowanceRaw, refetch: refetchAllowance } = useReadContract({
    address: TUSD8_ADDRESS,
    abi: ERC20_ABI,
    functionName: "allowance",
    args:
      address && INVOICE_CONTRACT_ADDRESS
        ? [address, INVOICE_CONTRACT_ADDRESS]
        : undefined,
    chainId: AEVUM_CHAIN_ID,
    query: {
      enabled: Boolean(address && INVOICE_CONTRACT_ADDRESS),
    },
  });

  const allowance = (allowanceRaw as bigint | undefined) ?? 0n;
  const needsApproval = Boolean(invoice && allowance < invoice.amount);
  const insufficientTusd8 = Boolean(invoice && tusd8Balance < invoice.amount);
  const insufficientGas = tqdayBalance === 0n;

  const recipientMatchesIdentity = Boolean(
    invoice &&
      registeredHandleWallet &&
      invoice.recipient.toLowerCase() === registeredHandleWallet.toLowerCase()
  );

  const handleApprove = async () => {
    if (!invoice || !INVOICE_CONTRACT_ADDRESS || !wagmiPublicClient) return;
    setTxError(null);
    setApproving(true);
    try {
      const hash = await writeContractAsync({
        address: TUSD8_ADDRESS,
        abi: ERC20_ABI,
        functionName: "approve",
        args: [INVOICE_CONTRACT_ADDRESS, invoice.amount],
        chainId: AEVUM_CHAIN_ID,
      });
      const receipt = await wagmiPublicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        throw new Error("Token approval reverted.");
      }
      await refetchAllowance();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Approval failed.";
      setTxError(msg.includes("User rejected") ? "Approval cancelled in wallet." : msg);
    } finally {
      setApproving(false);
    }
  };

  const handlePay = async () => {
    if (!invoice || !INVOICE_CONTRACT_ADDRESS || !wagmiPublicClient) return;
    if (paying || invoice.status !== "pending") return;

    setTxError(null);
    setPaying(true);
    try {
      const hash = await writeContractAsync({
        address: INVOICE_CONTRACT_ADDRESS,
        abi: PAYEID_INVOICE_ABI,
        functionName: "payInvoice",
        args: [invoice.id],
        chainId: AEVUM_CHAIN_ID,
      });
      const receipt = await wagmiPublicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        throw new Error("Payment transaction reverted on Aevum.");
      }
      setConfirmedTxHash(hash);
      await Promise.all([fetchPublicInvoice(), refetchBalances(), refetchAllowance()]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Payment failed.";
      setTxError(msg.includes("User rejected") ? "Payment cancelled in wallet." : msg);
    } finally {
      setPaying(false);
    }
  };

  const copyHash = () => {
    if (!confirmedTxHash) return;
    navigator.clipboard.writeText(confirmedTxHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1500);
  };

  return (
    <div className="min-h-screen bg-[#050807] text-[#F5F7F6]">
      <header className="border-b border-[#1B3029] bg-[#0B1210] no-print">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/">
            <BrandLogo size="md" />
          </Link>
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#1B3029] bg-[#050807] px-3 py-1 text-[11px] text-[#99A6A0]">
              <span className="h-2 w-2 rounded-full bg-[#00D997]" />
              QDay Aevum Testnet — Test Tokens Only
            </span>
            {isConnected && address ? (
              <span className="rounded-xl border border-[#1B3029] bg-[#0D1714] px-3 py-1.5 text-xs font-mono text-[#F5F7F6]">
                {shortenAddress(address)}
              </span>
            ) : (
              <button
                type="button"
                onClick={connectInjected}
                disabled={isConnecting}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00D997] px-4 py-2 text-xs font-semibold text-[#050807]"
              >
                <Wallet className="h-3.5 w-3.5" />
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#1B3029] bg-[#0D1714] p-16">
            <Loader2 className="h-6 w-6 animate-spin text-[#00D997]" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center space-y-3">
            <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
            <h1 className="font-heading text-xl font-bold">Invoice Unavailable</h1>
            <p className="text-sm text-red-200">{error}</p>
            <Link
              href="/"
              className="inline-block rounded-full border border-[#1B3029] bg-[#0B1210] px-5 py-2 text-xs font-semibold"
            >
              Return to PAYEID
            </Link>
          </div>
        ) : invoice ? (
          confirmedTxHash || invoice.paid ? (
            /* Confirmed On-Chain Receipt */
            <div className="mx-auto max-w-2xl rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 sm:p-8 space-y-6 payeid-glow">
              <div className="text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#00D997] text-[#050807]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h1 className="font-heading text-2xl font-bold text-[#F5F7F6]">
                  Payment Successful!
                </h1>
                <p className="text-xs text-[#99A6A0]">
                  Your invoice has been paid and verified on QDay Aevum Testnet.
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-[#1B3029] bg-[#050807] p-4 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#99A6A0]">Invoice ID</span>
                  <span className="font-mono text-[#F5F7F6]">
                    {formatInvoiceCode(invoice.id, invoice.createdAt)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#99A6A0]">Amount Paid</span>
                  <span className="font-semibold text-[#00D997]">
                    {formatTUSD8(invoice.amount)} tUSD8
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#99A6A0]">Merchant Handle</span>
                  <span className="font-medium text-[#F5F7F6]">@{invoice.handle}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#99A6A0]">Recipient Wallet</span>
                  <span className="font-mono text-[#F5F7F6]">
                    {shortenAddress(invoice.recipient, 7, 5)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#99A6A0]">Payer Wallet</span>
                  <span className="font-mono text-[#F5F7F6]">
                    {shortenAddress(invoice.payer, 7, 5)}
                  </span>
                </div>
                {confirmedTxHash && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#99A6A0]">Transaction Hash</span>
                    <button
                      type="button"
                      onClick={copyHash}
                      className="inline-flex items-center gap-1 font-mono text-[#00D997]"
                    >
                      {shortenAddress(confirmedTxHash, 7, 5)}
                      <Copy className="h-3 w-3" />
                      {copiedHash && <span className="text-[10px]">Copied</span>}
                    </button>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#99A6A0]">Network</span>
                  <span className="text-[#F5F7F6]">QDay Aevum Testnet</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#99A6A0]">Payment Timestamp</span>
                  <span className="text-[#F5F7F6]">
                    {formatDateTimeUTC(invoice.paidAt)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 no-print">
                {confirmedTxHash && (
                  <a
                    href={getExplorerTxUrl(confirmedTxHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#00D997] px-4 py-3 text-xs font-semibold text-[#050807]"
                  >
                    View on Aevum Explorer <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#1B3029] bg-[#0B1210] px-4 py-3 text-xs font-semibold text-[#F5F7F6]"
                >
                  <Download className="h-3.5 w-3.5 text-[#00D997]" />
                  Download Receipt
                </button>
              </div>

              <div className="text-center no-print">
                <Link
                  href="/dashboard"
                  className="text-xs text-[#99A6A0] hover:text-[#F5F7F6]"
                >
                  Return to PAYEID →
                </Link>
              </div>
            </div>
          ) : (
            /* Checkout Screen (Matches Desktop & Mobile Checkout References) */
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left: Verified Recipient */}
              <div className="lg:col-span-6 rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00D997]/30 bg-[#00D997]/10 text-[#00D997] payeid-glow">
                    <ShieldCheck className="h-8 w-8" />
                  </div>
                  <div>
                    <h1 className="font-heading text-xl font-bold text-[#F5F7F6]">
                      Verified Recipient
                    </h1>
                    <p className="mt-1 text-xs text-[#99A6A0]">
                      Verify who will receive your funds before signing.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#1B3029] bg-[#050807] p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#00D997]/15 font-bold text-[#00D997]">
                      {invoice.handle.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-sm text-[#F5F7F6]">
                          @{invoice.handle}
                        </span>
                        <CheckCircle2 className="h-4 w-4 text-[#00D997]" />
                      </div>
                      <p className="text-[11px] text-[#99A6A0]">
                        Registered on PAYEID (On-Chain Wallet Control)
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[#1B3029] pt-3 text-xs space-y-1.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#99A6A0]">Snapshotted Recipient</span>
                      <span className="font-mono text-[#F5F7F6]">
                        {shortenAddress(invoice.recipient, 7, 5)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#99A6A0]">Invoice ID</span>
                      <span className="font-mono text-[#F5F7F6]">
                        {formatInvoiceCode(invoice.id, invoice.createdAt)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#99A6A0]">Description</span>
                      <span className="text-right font-medium text-[#F5F7F6]">
                        {invoice.description}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#99A6A0]">Expires</span>
                      <span className="text-[#F5F7F6]">
                        {formatDateTimeUTC(invoice.expiresAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {recipientMatchesIdentity ? (
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#00D997]/30 bg-[#00D997]/10 p-3.5 text-xs font-medium text-[#00D997]">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>Recipient matches registered wallet.</span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      Warning: Current handle lookup does not match the snapshotted
                      invoice address. Payment still transfers strictly to the original
                      snapshotted address ({shortenAddress(invoice.recipient)}).
                    </span>
                  </div>
                )}
              </div>

              {/* Right: Complete Payment */}
              <div className="lg:col-span-6 rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div>
                    <h2 className="font-heading text-xl font-bold text-[#F5F7F6]">
                      Complete Payment
                    </h2>
                    <p className="mt-1 text-xs text-[#99A6A0]">
                      Send the exact amount to confirm your payment on Aevum.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#1B3029] bg-[#050807] p-6 text-center">
                    <p className="font-heading text-3xl font-bold text-[#F5F7F6]">
                      {formatTUSD8(invoice.amount)}{" "}
                      <span className="text-[#00D997]">tUSD8</span>
                    </p>
                    <p className="mt-1 text-xs text-[#99A6A0]">
                      Exact 6-decimal ERC-20 transfer
                    </p>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#1B3029] bg-[#050807] px-4 py-3 text-xs">
                    <span className="text-[#99A6A0]">Network</span>
                    <span className="font-medium text-[#F5F7F6]">
                      Aevum Testnet (Chain ID: 44005)
                    </span>
                  </div>

                  {invoice.status !== "pending" && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">
                      This invoice is <strong>{invoice.status}</strong> and cannot be
                      paid.
                    </div>
                  )}

                  {isConnected && (
                    <div className="rounded-xl border border-[#1B3029] bg-[#050807] p-3.5 text-xs space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-[#99A6A0]">Your tUSD8 Balance</span>
                        <span
                          className={
                            insufficientTusd8 ? "text-red-400 font-semibold" : "text-[#F5F7F6]"
                          }
                        >
                          {formatTUSD8(tusd8Balance)} tUSD8
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#99A6A0]">Your Gas (tQDAY)</span>
                        <span
                          className={
                            insufficientGas ? "text-amber-400 font-semibold" : "text-[#F5F7F6]"
                          }
                        >
                          {formatTQDAY(tqdayBalance)} tQDAY
                        </span>
                      </div>
                      {(insufficientTusd8 || insufficientGas) && (
                        <div className="pt-1.5">
                          <a
                            href={AEVUM_FAUCET_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#00D997] underline"
                          >
                            Get Test Tokens <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {txError && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                      {txError}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {!isConnected ? (
                    <button
                      type="button"
                      onClick={connectInjected}
                      disabled={isConnecting}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00D997] py-3.5 text-sm font-semibold text-[#050807] transition hover:bg-[#20E6A0]"
                    >
                      <Wallet className="h-4 w-4" />
                      {isConnecting ? "Connecting Wallet..." : "Connect Wallet to Pay"}
                    </button>
                  ) : isWrongNetwork ? (
                    <button
                      type="button"
                      onClick={switchToAevum}
                      disabled={isSwitching}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-sm font-semibold text-[#050807]"
                    >
                      {isSwitching ? "Switching Network..." : "Switch to QDay Aevum"}
                    </button>
                  ) : invoice.status !== "pending" ? null : needsApproval ? (
                    <div className="space-y-2">
                      <p className="text-[11px] text-[#99A6A0]">
                        Step 1 of 2: Authorize the invoice contract to transfer exactly{" "}
                        {formatTUSD8(invoice.amount)} tUSD8.
                      </p>
                      <button
                        type="button"
                        onClick={handleApprove}
                        disabled={approving || insufficientTusd8 || insufficientGas}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00D997] py-3.5 text-sm font-semibold text-[#050807] transition hover:bg-[#20E6A0] disabled:opacity-50"
                      >
                        {approving ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Approving tUSD8...
                          </>
                        ) : (
                          `Approve ${formatTUSD8(invoice.amount)} tUSD8`
                        )}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePay}
                      disabled={paying || insufficientTusd8 || insufficientGas}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00D997] py-3.5 text-sm font-semibold text-[#050807] transition hover:bg-[#20E6A0] disabled:opacity-50"
                    >
                      {paying ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Confirming Payment...
                        </>
                      ) : (
                        <>
                          <Wallet className="h-4 w-4" />
                          Pay with Wallet
                        </>
                      )}
                    </button>
                  )}

                  <p className="text-center text-[11px] text-[#99A6A0]">
                    Make sure you&apos;re on QDay Aevum Testnet (Chain ID: 44005).
                  </p>
                </div>
              </div>
            </div>
          )
        ) : null}
      </main>
    </div>
  );
}
