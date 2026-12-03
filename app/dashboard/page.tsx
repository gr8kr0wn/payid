"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Download,
  FilePlus2,
  Link2,
  ListOrdered,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { RevenueChart } from "@/components/charts/RevenueChart";
import { InstallPromptModal } from "@/components/pwa/InstallPromptModal";
import { useWallet } from "@/hooks/useWallet";
import { useIdentity } from "@/hooks/useIdentity";
import { useCreatorInvoices } from "@/hooks/useInvoices";
import { useAnalytics } from "@/hooks/useAnalytics";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { formatDateUTC, formatInvoiceCode, formatTQDAY, formatTUSD8 } from "@/lib/utils/token";

export default function DashboardPage() {
  const [range, setRange] = useState<7 | 30 | 90>(30);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const { address, isConnected, tqdayBalance, tusd8Balance } = useWallet();
  const { identity, isRegistered } = useIdentity(address);
  const { invoices, isLoading } = useCreatorInvoices(address);
  const analytics = useAnalytics(invoices, range);
  const pwa = usePWAInstall();

  const recentInvoices = invoices.slice(0, 4);
  const latestPendingInvoice = invoices.find((i) => i.status === "pending");

  return (
    <AppShell>
      {/* Header Greeting */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold text-[#F5F7F6] sm:text-3xl">
              {isRegistered && identity?.handle
                ? `Welcome back, @${identity.handle}`
                : "Welcome to PAYEID"}
            </h1>
            {isRegistered && (
              <CheckCircle2
                className="h-5 w-5 text-[#00D997]"
                aria-label="Verified PAYEID Handle"
              />
            )}
          </div>
          <p className="mt-1 text-sm text-[#99A6A0]">
            {isConnected
              ? "Live on-chain invoicing and payment status on QDay Aevum Testnet."
              : "Connect your wallet to manage invoices and verify your PAYEID handle."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isConnected && !isRegistered && (
            <Link
              href="/identity"
              className="inline-flex items-center gap-2 rounded-full border border-[#00D997]/50 bg-[#00D997]/10 px-4 py-2.5 text-xs font-semibold text-[#00D997] transition hover:bg-[#00D997]/20"
            >
              <ShieldCheck className="h-4 w-4" />
              Register PAYEID Handle
            </Link>
          )}
          <Link
            href="/invoices/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#00D997] px-5 py-2.5 text-xs font-semibold text-[#050807] transition hover:bg-[#20E6A0]"
          >
            <FilePlus2 className="h-4 w-4" />
            Create Invoice
          </Link>
        </div>
      </div>

      {/* Mobile-First Wallet & Revenue Hero Card */}
      <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5 sm:hidden">
        <div className="flex items-center justify-between text-xs text-[#99A6A0]">
          <span>Total Revenue</span>
          <span>Aevum Testnet</span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-heading text-3xl font-bold text-[#F5F7F6]">
            {formatTUSD8(analytics.totalReceived)}
          </span>
          <span className="text-sm font-medium text-[#00D997]">tUSD8</span>
        </div>
        {isConnected && (
          <div className="mt-3 flex items-center justify-between border-t border-[#1B3029] pt-3 text-xs text-[#99A6A0]">
            <span>Wallet: {formatTUSD8(tusd8Balance)} tUSD8</span>
            <span>{formatTQDAY(tqdayBalance)} tQDAY</span>
          </div>
        )}
      </div>

      {/* Mobile 4 Quick Actions (Matches Mobile Reference) */}
      <div className="grid grid-cols-4 gap-2 sm:hidden">
        <Link
          href="/invoices/new"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-[#1B3029] bg-[#0D1714] p-3 text-center"
        >
          <FilePlus2 className="h-4 w-4 text-[#00D997]" />
          <span className="text-[11px] font-medium leading-tight text-[#F5F7F6]">
            Create Invoice
          </span>
        </Link>
        <Link
          href={latestPendingInvoice ? `/invoices/${latestPendingInvoice.id}` : "/invoices"}
          className="flex flex-col items-center gap-1.5 rounded-xl border border-[#1B3029] bg-[#0D1714] p-3 text-center"
        >
          <Link2 className="h-4 w-4 text-[#00D997]" />
          <span className="text-[11px] font-medium leading-tight text-[#F5F7F6]">
            Share Link
          </span>
        </Link>
        <Link
          href="/transactions"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-[#1B3029] bg-[#0D1714] p-3 text-center"
        >
          <ListOrdered className="h-4 w-4 text-[#00D997]" />
          <span className="text-[11px] font-medium leading-tight text-[#F5F7F6]">
            Transactions
          </span>
        </Link>
        <Link
          href="/identity"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-[#1B3029] bg-[#0D1714] p-3 text-center"
        >
          <ShieldCheck className="h-4 w-4 text-[#00D997]" />
          <span className="text-[11px] font-medium leading-tight text-[#F5F7F6]">
            Verify ID
          </span>
        </Link>
      </div>

      {/* Desktop Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5">
          <div className="flex items-center justify-between text-xs text-[#99A6A0]">
            <span>Total Revenue</span>
            <TrendingUp className="h-4 w-4 text-[#00D997]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#F5F7F6]">
            {formatTUSD8(analytics.totalReceived)}{" "}
            <span className="text-sm font-medium text-[#00D997]">tUSD8</span>
          </p>
          <p className="mt-1 text-xs text-[#99A6A0]">
            Wallet balance: {isConnected ? `${formatTUSD8(tusd8Balance)} tUSD8` : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5">
          <div className="flex items-center justify-between text-xs text-[#99A6A0]">
            <span>Paid Invoices</span>
            <CheckCircle2 className="h-4 w-4 text-[#00D997]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#F5F7F6]">
            {analytics.paidCount}
          </p>
          <p className="mt-1 text-xs text-[#00D997]">Confirmed on-chain</p>
        </div>

        <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5">
          <div className="flex items-center justify-between text-xs text-[#99A6A0]">
            <span>Pending</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#F5F7F6]">
            {analytics.pendingCount}
          </p>
          <p className="mt-1 text-xs text-[#99A6A0]">Awaiting customer payment</p>
        </div>

        <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5">
          <div className="flex items-center justify-between text-xs text-[#99A6A0]">
            <span>Expired</span>
            <XCircle className="h-4 w-4 text-[#99A6A0]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#F5F7F6]">
            {analytics.expiredCount}
          </p>
          <p className="mt-1 text-xs text-[#99A6A0]">
            Gas: {isConnected ? `${formatTQDAY(tqdayBalance, 3)} tQDAY` : "—"}
          </p>
        </div>
      </div>

      {/* Main Grid: Revenue Overview + Recent Invoices */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RevenueChart
            data={analytics.dailyRevenue}
            range={range}
            onRangeChange={setRange}
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5 flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-[#F5F7F6]">
              Recent Invoices
            </h2>
            <Link
              href="/invoices"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#00D997] hover:underline"
            >
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 flex-1 space-y-2.5">
            {isLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((k) => (
                  <div
                    key={k}
                    className="h-16 animate-pulse rounded-xl border border-[#1B3029] bg-[#0B1210]"
                  />
                ))}
              </div>
            ) : recentInvoices.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[#1B3029] bg-[#0B1210]/60 p-4 text-center">
                <p className="text-sm font-medium text-[#F5F7F6]">No invoices yet</p>
                <p className="mt-1 text-xs text-[#99A6A0]">
                  {isRegistered
                    ? "Create your first tUSD8 invoice to generate a shareable link."
                    : "Register a PAYEID handle first, then create your first invoice."}
                </p>
                <Link
                  href={isRegistered ? "/invoices/new" : "/identity"}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#00D997] px-4 py-1.5 text-xs font-semibold text-[#050807]"
                >
                  {isRegistered ? "Create Invoice" : "Register Handle"}
                </Link>
              </div>
            ) : (
              recentInvoices.map((inv) => (
                <Link
                  key={inv.id.toString()}
                  href={`/invoices/${inv.id.toString()}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#1B3029] bg-[#0B1210] p-3.5 transition hover:border-[#00D997]/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F5F7F6]">
                      {inv.description}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#99A6A0]">
                      {formatInvoiceCode(inv.id, inv.createdAt)} •{" "}
                      <span
                        className={
                          inv.status === "paid"
                            ? "text-[#00D997]"
                            : inv.status === "pending"
                            ? "text-amber-400"
                            : "text-[#99A6A0]"
                        }
                      >
                        {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                      </span>{" "}
                      • {formatDateUTC(inv.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-sm font-semibold text-[#F5F7F6]">
                      {inv.status === "paid" ? "+" : ""}
                      {formatTUSD8(inv.amount)} tUSD8
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#99A6A0]" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Mobile PWA Install Banner */}
      {!pwa.isInstalled && !bannerDismissed && (
        <div className="relative rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5 sm:hidden">
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            className="absolute right-3 top-3 text-xs text-[#99A6A0]"
            aria-label="Dismiss install banner"
          >
            ✕
          </button>
          <p className="font-heading text-base font-bold text-[#F5F7F6]">
            Install PAYEID App
          </p>
          <p className="mt-1 text-xs text-[#99A6A0]">
            Get a smoother standalone experience on your phone.
          </p>
          <button
            type="button"
            onClick={() => pwa.triggerInstall()}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#F5F7F6] px-4 py-2 text-xs font-semibold text-[#050807]"
          >
            <Download className="h-3.5 w-3.5" />
            Install Now
          </button>
        </div>
      )}

      <InstallPromptModal
        open={pwa.showInstructions}
        onClose={() => pwa.setShowInstructions(false)}
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        canNativeInstall={pwa.canNativeInstall}
        onInstallClick={pwa.triggerInstall}
      />
    </AppShell>
  );
}
