"use client";

import { useCallback, useEffect, useState } from "react";
import { usePublicClient } from "wagmi";
import { parseAbiItem } from "viem";
import { AEVUM_CHAIN_ID } from "@/lib/blockchain/aevum";
import { INVOICE_CONTRACT_ADDRESS } from "@/lib/contracts/addresses";
import { OnChainTransactionItem } from "@/types/payeid";

const INVOICE_CREATED_EVENT = parseAbiItem(
  "event InvoiceCreated(uint256 indexed invoiceId, address indexed creator, address indexed recipient, bytes32 handleHash, string handle, string description, uint256 amount, uint256 createdAt, uint256 expiresAt)"
);

const INVOICE_PAID_EVENT = parseAbiItem(
  "event InvoicePaid(uint256 indexed invoiceId, address indexed payer, address indexed recipient, uint256 amount, uint256 paidAt)"
);

const INVOICE_CANCELLED_EVENT = parseAbiItem(
  "event InvoiceCancelled(uint256 indexed invoiceId, address indexed creator, uint256 cancelledAt)"
);

export function useTransactions(walletAddress?: `0x${string}`) {
  const publicClient = usePublicClient({ chainId: AEVUM_CHAIN_ID });
  const [transactions, setTransactions] = useState<OnChainTransactionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    if (!publicClient || !INVOICE_CONTRACT_ADDRESS || !walletAddress) {
      setTransactions([]);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const latestBlock = await publicClient.getBlockNumber();
      const fromBlock = latestBlock > 100_000n ? latestBlock - 100_000n : 0n;

      const [createdLogs, paidReceivedLogs, paidSentLogs, cancelledLogs] =
        await Promise.all([
          publicClient.getLogs({
            address: INVOICE_CONTRACT_ADDRESS,
            event: INVOICE_CREATED_EVENT,
            args: { creator: walletAddress },
            fromBlock,
            toBlock: latestBlock,
          }),
          publicClient.getLogs({
            address: INVOICE_CONTRACT_ADDRESS,
            event: INVOICE_PAID_EVENT,
            args: { recipient: walletAddress },
            fromBlock,
            toBlock: latestBlock,
          }),
          publicClient.getLogs({
            address: INVOICE_CONTRACT_ADDRESS,
            event: INVOICE_PAID_EVENT,
            args: { payer: walletAddress },
            fromBlock,
            toBlock: latestBlock,
          }),
          publicClient.getLogs({
            address: INVOICE_CONTRACT_ADDRESS,
            event: INVOICE_CANCELLED_EVENT,
            args: { creator: walletAddress },
            fromBlock,
            toBlock: latestBlock,
          }),
        ]);

      const items: OnChainTransactionItem[] = [];

      for (const log of createdLogs) {
        if (!log.args.invoiceId) continue;
        items.push({
          id: `created-${log.transactionHash}-${log.logIndex}`,
          type: "invoice_created",
          invoiceId: log.args.invoiceId,
          description: log.args.description,
          amount: log.args.amount ?? 0n,
          status: "Active",
          timestamp: Number(log.args.createdAt ?? 0n),
          blockNumber: log.blockNumber,
          txHash: log.transactionHash,
        });
      }

      for (const log of paidReceivedLogs) {
        if (!log.args.invoiceId) continue;
        items.push({
          id: `received-${log.transactionHash}-${log.logIndex}`,
          type: "payment_received",
          invoiceId: log.args.invoiceId,
          amount: log.args.amount ?? 0n,
          status: "Confirmed",
          timestamp: Number(log.args.paidAt ?? 0n),
          blockNumber: log.blockNumber,
          txHash: log.transactionHash,
          counterparty: log.args.payer,
        });
      }

      for (const log of paidSentLogs) {
        if (!log.args.invoiceId) continue;
        items.push({
          id: `sent-${log.transactionHash}-${log.logIndex}`,
          type: "payment_sent",
          invoiceId: log.args.invoiceId,
          amount: log.args.amount ?? 0n,
          status: "Confirmed",
          timestamp: Number(log.args.paidAt ?? 0n),
          blockNumber: log.blockNumber,
          txHash: log.transactionHash,
          counterparty: log.args.recipient,
        });
      }

      for (const log of cancelledLogs) {
        if (!log.args.invoiceId) continue;
        items.push({
          id: `cancelled-${log.transactionHash}-${log.logIndex}`,
          type: "invoice_cancelled",
          invoiceId: log.args.invoiceId,
          amount: 0n,
          status: "Cancelled",
          timestamp: Number(log.args.cancelledAt ?? 0n),
          blockNumber: log.blockNumber,
          txHash: log.transactionHash,
        });
      }

      items.sort((a, b) => b.timestamp - a.timestamp);
      setTransactions(items);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load on-chain events."
      );
    } finally {
      setIsLoading(false);
    }
  }, [publicClient, walletAddress]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return {
    transactions,
    isLoading,
    error,
    refetch: fetchTransactions,
  };
}
