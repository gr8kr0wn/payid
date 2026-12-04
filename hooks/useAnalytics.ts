"use client";

import { useMemo } from "react";
import { AnalyticsSummary, InvoiceRecord } from "@/types/payeid";

export function useAnalytics(invoices: InvoiceRecord[], daysRange: 7 | 30 | 90 = 30): AnalyticsSummary {
  return useMemo(() => {
    let totalReceived = 0n;
    let paidCount = 0;
    let pendingCount = 0;
    let expiredCount = 0;
    let cancelledCount = 0;

    const bucketMap = new Map<string, bigint>();
    const now = new Date();

    for (let i = daysRange - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setUTCDate(d.getUTCDate() - i);
      const key = d.toISOString().slice(0, 10);
      bucketMap.set(key, 0n);
    }

    for (const inv of invoices) {
      if (inv.status === "paid") {
        paidCount += 1;
        totalReceived += inv.amount;
        if (inv.paidAt > 0) {
          const paidDateKey = new Date(inv.paidAt * 1000).toISOString().slice(0, 10);
          if (bucketMap.has(paidDateKey)) {
            bucketMap.set(paidDateKey, (bucketMap.get(paidDateKey) ?? 0n) + inv.amount);
          }
        }
      } else if (inv.status === "pending") {
        pendingCount += 1;
      } else if (inv.status === "expired") {
        expiredCount += 1;
      } else if (inv.status === "cancelled") {
        cancelledCount += 1;
      }
    }

    const totalInvoices = invoices.length;
    const finalizedCount = paidCount + expiredCount;
    const successRate =
      finalizedCount > 0 ? Math.round((paidCount / finalizedCount) * 100) : 0;

    const dailyRevenue = Array.from(bucketMap.entries()).map(([dateKey, amount]) => {
      const date = new Date(`${dateKey}T00:00:00Z`);
      const label =
        daysRange <= 7
          ? date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })
          : date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
      return { dateKey, label, amount };
    });

    return {
      totalReceived,
      paidCount,
      pendingCount,
      expiredCount,
      cancelledCount,
      totalInvoices,
      successRate,
      dailyRevenue,
    };
  }, [invoices, daysRange]);
}
