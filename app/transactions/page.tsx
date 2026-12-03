"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Ban,
  ExternalLink,
  FilePlus2,
  RefreshCw,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useWallet } from "@/hooks/useWallet";
import { useTransactions } from "@/hooks/useTransactions";
import { getExplorerTxUrl } from "@/lib/blockchain/aevum";
import {
  formatDateTimeUTC,
  formatTUSD8,
  shortenAddress,
} from "@/lib/utils/token";
import { TransactionEventType } from "@/types/payeid";

const FILTERS: Array<{ key: "all" | TransactionEventType; label: string }> = [
  { key: "all", label: "All" },
  { key: "payment_received", label: "Received" },
  { key: "payment_sent", label: "Payments" },
  { key: "invoice_created", label: "Created" },
  { key: "invoice_cancelled", label: "Cancelled" },
];

export default function TransactionsPage() {
  const { address, isConnected } = useWallet();
  const { transactions, isLoading, error, refetch } = useTransactions(address);
  const [filter, setFilter] = useState<"all" | TransactionEventType>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return transactions;
    return transactions.filter((tx) => tx.type === filter);
  }, [transactions, filter]);

  const labelForType = (type: TransactionEventType) => {
    switch (type) {
      case "payment_received":
        return "Payment Received";
      case "payment_sent":
        return "Payment Sent";
      case "invoice_created":
        return "Invoice Created";
      case "invoice_cancelled":
        return "Invoice Cancelled";
    }
  };

  const iconForType = (type: TransactionEventType) => {
    switch (type) {
      case "payment_received":
        return <ArrowDownLeft className="h-4 w-4 text-[#00D997]" />;
      case "payment_sent":
        return <ArrowUpRight className="h-4 w-4 text-sky-400" />;
      case "invoice_created":
        return <FilePlus2 className="h-4 w-4 text-[#99A6A0]" />;
      case "invoice_cancelled":
        return <Ban className="h-4 w-4 text-red-400" />;
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold text-[#F5F7F6]">
              Transaction History
            </h1>
            <p className="mt-1 text-sm text-[#99A6A0]">
              Live on-chain events read directly from PayEIDInvoice on Aevum Testnet.
            </p>
          </div>
          <button
            type="button"
            onClick={refetch}
            disabled={isLoading || !isConnected}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B3029] bg-[#0D1714] px-3.5 py-2 text-xs font-medium text-[#F5F7F6] hover:border-[#00D997]/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                filter === f.key
                  ? "bg-[#00D997] text-[#050807]"
                  : "border border-[#1B3029] bg-[#0D1714] text-[#99A6A0] hover:text-[#F5F7F6]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">
            {error}
          </div>
        )}

        {!isConnected ? (
          <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-10 text-center text-sm text-[#99A6A0]">
            Connect your wallet to load your on-chain transaction history.
          </div>
        ) : isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="h-16 animate-pulse rounded-2xl border border-[#1B3029] bg-[#0D1714]"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#1B3029] bg-[#0D1714] p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#F5F7F6]">
              No on-chain events found
            </p>
            <p className="text-xs text-[#99A6A0]">
              Invoice creation, cancellation, and tUSD8 payment events will appear here
              once confirmed on Aevum Testnet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#1B3029] bg-[#0D1714]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#1B3029] bg-[#0B1210] text-[#99A6A0]">
                <tr>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">TX Hash</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1B3029]">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#0B1210]/60">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B3029] bg-[#050807]">
                          {iconForType(tx.type)}
                        </span>
                        <div>
                          <p className="font-medium text-[#F5F7F6]">
                            {labelForType(tx.type)}
                          </p>
                          <p className="text-[11px] text-[#99A6A0]">
                            Invoice #{tx.invoiceId.toString()}
                            {tx.counterparty
                              ? ` • ${shortenAddress(tx.counterparty)}`
                              : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#F5F7F6]">
                      {tx.amount > 0n
                        ? `${tx.type === "payment_received" ? "+" : tx.type === "payment_sent" ? "-" : ""}${formatTUSD8(tx.amount)} tUSD8`
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          tx.status === "Confirmed"
                            ? "bg-[#00D997]/15 text-[#00D997]"
                            : tx.status === "Active"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-red-500/15 text-red-300"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[#99A6A0]">
                      {formatDateTimeUTC(tx.timestamp)}
                    </td>
                    <td className="px-4 py-3.5">
                      <a
                        href={getExplorerTxUrl(tx.txHash)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[#00D997] hover:underline"
                      >
                        {shortenAddress(tx.txHash, 6, 4)}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/invoices/${tx.invoiceId.toString()}`}
                        className="font-medium text-[#00D997] hover:underline"
                      >
                        View ↗
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
