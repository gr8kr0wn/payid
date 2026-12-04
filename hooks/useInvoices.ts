"use client";

import { useCallback, useEffect, useState } from "react";
import { usePublicClient, useWriteContract } from "wagmi";
import { AEVUM_CHAIN_ID } from "@/lib/blockchain/aevum";
import { PAYEID_INVOICE_ABI } from "@/lib/contracts/abis";
import { INVOICE_CONTRACT_ADDRESS } from "@/lib/contracts/addresses";
import { InvoiceRecord, InvoiceStatus } from "@/types/payeid";

function computeStatus(
  paid: boolean,
  cancelled: boolean,
  expiresAt: number
): InvoiceStatus {
  if (paid) return "paid";
  if (cancelled) return "cancelled";
  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec > expiresAt) return "expired";
  return "pending";
}

export function mapRawInvoice(raw: {
  id: bigint;
  creator: `0x${string}`;
  recipient: `0x${string}`;
  handleHash: `0x${string}`;
  handle: string;
  description: string;
  amount: bigint;
  createdAt: bigint;
  expiresAt: bigint;
  paid: boolean;
  cancelled: boolean;
  payer: `0x${string}`;
  paidAt: bigint;
}): InvoiceRecord {
  const createdAt = Number(raw.createdAt);
  const expiresAt = Number(raw.expiresAt);
  const paidAt = Number(raw.paidAt);

  return {
    id: raw.id,
    creator: raw.creator,
    recipient: raw.recipient,
    handleHash: raw.handleHash,
    handle: raw.handle,
    description: raw.description,
    amount: raw.amount,
    createdAt,
    expiresAt,
    paid: raw.paid,
    cancelled: raw.cancelled,
    payer: raw.payer,
    paidAt,
    status: computeStatus(raw.paid, raw.cancelled, expiresAt),
  };
}

export function useCreatorInvoices(creatorAddress?: `0x${string}`) {
  const publicClient = usePublicClient({ chainId: AEVUM_CHAIN_ID });
  const { writeContractAsync } = useWriteContract();
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    if (!publicClient || !INVOICE_CONTRACT_ADDRESS || !creatorAddress) {
      setInvoices([]);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const ids = await publicClient.readContract({
        address: INVOICE_CONTRACT_ADDRESS,
        abi: PAYEID_INVOICE_ABI,
        functionName: "getInvoicesByCreator",
        args: [creatorAddress],
      });

      if (!ids.length) {
        setInvoices([]);
        return;
      }

      const records = await Promise.all(
        ids.map(async (id) => {
          const raw = await publicClient.readContract({
            address: INVOICE_CONTRACT_ADDRESS!,
            abi: PAYEID_INVOICE_ABI,
            functionName: "getInvoice",
            args: [id],
          });
          return mapRawInvoice(raw);
        })
      );

      // Most recent first
      records.sort((a, b) => Number(b.id - a.id));
      setInvoices(records);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch invoices from Aevum."
      );
    } finally {
      setIsLoading(false);
    }
  }, [publicClient, creatorAddress]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const cancelInvoice = async (invoiceId: bigint) => {
    if (!INVOICE_CONTRACT_ADDRESS || !publicClient) {
      throw new Error("Invoice contract is not configured.");
    }
    const hash = await writeContractAsync({
      address: INVOICE_CONTRACT_ADDRESS,
      abi: PAYEID_INVOICE_ABI,
      functionName: "cancelInvoice",
      args: [invoiceId],
      chainId: AEVUM_CHAIN_ID,
    });
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") {
      throw new Error("Cancellation transaction reverted.");
    }
    await fetchInvoices();
    return hash;
  };

  return {
    invoices,
    isLoading,
    error,
    refetch: fetchInvoices,
    cancelInvoice,
  };
}
