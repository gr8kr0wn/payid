"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, FilePlus2, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useWallet } from "@/hooks/useWallet";
import { useCreatorInvoices } from "@/hooks/useInvoices";
import { formatDateUTC, formatInvoiceCode, formatTUSD8 } from "@/lib/utils/token";
import { InvoiceStatus } from "@/types/payeid";

const FILTERS: Array<{ key: "all" | InvoiceStatus; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "paid", label: "Paid" },
  { key: "expired", label: "Expired" },
  { key: "cancelled", label: "Cancelled" },
];

function InvoicesListContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [filter, setFilter] = useState<"all" | InvoiceStatus>("all");
  const [query, setQuery] = useState(initialQuery);
  const { address, isConnected } = useWallet();
  const { invoices, isLoading, error } = useCreatorInvoices(address);

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      if (filter !== "all" && inv.status !== filter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const code = formatInvoiceCode(inv.id, inv.createdAt).toLowerCase();
        return (
          inv.description.toLowerCase().includes(q) ||
          inv.id.toString().includes(q) ||
          code.includes(q)
        );
      }
      return true;
    });
  }, [invoices, filter, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#F5F7F6]">Invoices</h1>
          <p className="mt-1 text-sm text-[#99A6A0]">
            All on-chain tUSD8 invoices created by your connected wallet.
          </p>
        </div>

        <Link
          href="/invoices/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#00D997] px-5 py-2.5 text-xs font-semibold text-[#050807] transition hover:bg-[#20E6A0]"
        >
          <FilePlus2 className="h-4 w-4" />
          Create Invoice
        </Link>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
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

        <div className="flex items-center gap-2 rounded-xl border border-[#1B3029] bg-[#0B1210] px-3 py-2 sm:w-64">
          <Search className="h-4 w-4 text-[#99A6A0]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID or description..."
            className="w-full bg-transparent text-xs text-[#F5F7F6] placeholder-[#99A6A0] focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">
          {error}
        </div>
      )}

      {!isConnected ? (
        <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-10 text-center text-sm text-[#99A6A0]">
          Connect your wallet to load your invoices from Aevum Testnet.
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-20 animate-pulse rounded-2xl border border-[#1B3029] bg-[#0D1714]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#1B3029] bg-[#0D1714] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#F5F7F6]">No matching invoices</p>
          <p className="text-xs text-[#99A6A0]">
            Create a new on-chain invoice or clear your active filter.
          </p>
          <Link
            href="/invoices/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#00D997] px-5 py-2 text-xs font-semibold text-[#050807]"
          >
            Create Invoice
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inv) => (
            <Link
              key={inv.id.toString()}
              href={`/invoices/${inv.id.toString()}`}
              className="flex flex-col gap-3 rounded-2xl border border-[#1B3029] bg-[#0D1714] p-4 transition hover:border-[#00D997]/40 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[#00D997]">
                    {formatInvoiceCode(inv.id, inv.createdAt)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      inv.status === "paid"
                        ? "bg-[#00D997]/15 text-[#00D997]"
                        : inv.status === "pending"
                        ? "bg-amber-500/15 text-amber-300"
                        : inv.status === "cancelled"
                        ? "bg-red-500/15 text-red-300"
                        : "bg-white/10 text-[#99A6A0]"
                    }`}
                  >
                    {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#F5F7F6]">
                  {inv.description}
                </p>
                <p className="text-xs text-[#99A6A0]">
                  Created {formatDateUTC(inv.createdAt)} • Expires{" "}
                  {formatDateUTC(inv.expiresAt)}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="text-left sm:text-right">
                  <p className="font-heading text-lg font-bold text-[#F5F7F6]">
                    {formatTUSD8(inv.amount)} tUSD8
                  </p>
                  <p className="text-[11px] text-[#99A6A0]">
                    to @{inv.handle}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#99A6A0]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function InvoicesPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-2xl border border-[#1B3029] bg-[#0D1714]" />
        }
      >
        <InvoicesListContent />
      </Suspense>
    </AppShell>
  );
}
