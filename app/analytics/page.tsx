"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { RevenueChart } from "@/components/charts/RevenueChart";
import { useWallet } from "@/hooks/useWallet";
import { useCreatorInvoices } from "@/hooks/useInvoices";
import { useAnalytics } from "@/hooks/useAnalytics";
import { formatTUSD8 } from "@/lib/utils/token";

export default function AnalyticsPage() {
  const [range, setRange] = useState<7 | 30 | 90>(30);
  const { address, isConnected } = useWallet();
  const { invoices, isLoading } = useCreatorInvoices(address);
  const analytics = useAnalytics(invoices, range);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#F5F7F6]">Analytics</h1>
          <p className="mt-1 text-sm text-[#99A6A0]">
            Real-time invoice performance and settlement metrics derived from Aevum
            Testnet.
          </p>
        </div>

        {!isConnected ? (
          <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-10 text-center text-sm text-[#99A6A0]">
            Connect your wallet to calculate analytics from your on-chain invoices.
          </div>
        ) : isLoading ? (
          <div className="h-64 animate-pulse rounded-2xl border border-[#1B3029] bg-[#0D1714]" />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-4">
                <p className="text-xs text-[#99A6A0]">Total Received</p>
                <p className="mt-1.5 font-heading text-xl font-bold text-[#00D997]">
                  {formatTUSD8(analytics.totalReceived)} tUSD8
                </p>
              </div>
              <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-4">
                <p className="text-xs text-[#99A6A0]">Paid Invoices</p>
                <p className="mt-1.5 font-heading text-xl font-bold text-[#F5F7F6]">
                  {analytics.paidCount}
                </p>
              </div>
              <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-4">
                <p className="text-xs text-[#99A6A0]">Pending</p>
                <p className="mt-1.5 font-heading text-xl font-bold text-amber-300">
                  {analytics.pendingCount}
                </p>
              </div>
              <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-4">
                <p className="text-xs text-[#99A6A0]">Expired</p>
                <p className="mt-1.5 font-heading text-xl font-bold text-[#F5F7F6]">
                  {analytics.expiredCount}
                </p>
              </div>
              <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-4">
                <p className="text-xs text-[#99A6A0]">Success Rate</p>
                <p className="mt-1.5 font-heading text-xl font-bold text-[#00D997]">
                  {analytics.successRate}%
                </p>
              </div>
            </div>

            <RevenueChart
              data={analytics.dailyRevenue}
              range={range}
              onRangeChange={setRange}
            />
          </>
        )}
      </div>
    </AppShell>
  );
}
