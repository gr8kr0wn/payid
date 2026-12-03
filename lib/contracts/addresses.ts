import { isAddress } from "viem";

const rawRegistry = process.env.NEXT_PUBLIC_IDENTITY_REGISTRY_ADDRESS || "";
const rawInvoice = process.env.NEXT_PUBLIC_INVOICE_CONTRACT_ADDRESS || "";

export const IDENTITY_REGISTRY_ADDRESS: `0x${string}` | undefined = isAddress(rawRegistry)
  ? (rawRegistry as `0x${string}`)
  : undefined;

export const INVOICE_CONTRACT_ADDRESS: `0x${string}` | undefined = isAddress(rawInvoice)
  ? (rawInvoice as `0x${string}`)
  : undefined;

export const CONTRACTS_CONFIGURED = Boolean(
  IDENTITY_REGISTRY_ADDRESS && INVOICE_CONTRACT_ADDRESS
);
