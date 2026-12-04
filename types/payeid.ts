export type InvoiceStatus = "pending" | "paid" | "expired" | "cancelled";

export interface PayeeIdentity {
  wallet: `0x${string}`;
  handle: string;
  handleHash: `0x${string}`;
  registeredAt: number;
  registered: boolean;
}

export interface InvoiceRecord {
  id: bigint;
  creator: `0x${string}`;
  recipient: `0x${string}`;
  handleHash: `0x${string}`;
  handle: string;
  description: string;
  amount: bigint;
  createdAt: number;
  expiresAt: number;
  paid: boolean;
  cancelled: boolean;
  payer: `0x${string}`;
  paidAt: number;
  status: InvoiceStatus;
}

export type TransactionEventType =
  | "payment_received"
  | "payment_sent"
  | "invoice_created"
  | "invoice_cancelled";

export interface OnChainTransactionItem {
  id: string;
  type: TransactionEventType;
  invoiceId: bigint;
  description?: string;
  amount: bigint;
  status: "Confirmed" | "Active" | "Cancelled";
  timestamp: number;
  blockNumber: bigint;
  txHash: `0x${string}`;
  counterparty?: `0x${string}`;
}

export interface AnalyticsSummary {
  totalReceived: bigint;
  paidCount: number;
  pendingCount: number;
  expiredCount: number;
  cancelledCount: number;
  totalInvoices: number;
  successRate: number;
  dailyRevenue: Array<{
    dateKey: string;
    label: string;
    amount: bigint;
  }>;
}
