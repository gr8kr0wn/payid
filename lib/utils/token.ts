import { formatUnits, parseUnits } from "viem";
import { TUSD8_DECIMALS } from "@/lib/blockchain/aevum";

/**
 * Formats a 6-decimal tUSD8 BigInt amount into a human-readable string
 * without using floating-point arithmetic.
 */
export function formatTUSD8(amount: bigint, fixedDecimals = 2): string {
  const formatted = formatUnits(amount, TUSD8_DECIMALS);
  const [wholePart, fracPart = ""] = formatted.split(".");
  const withCommas = wholePart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  if (fixedDecimals === 0) return withCommas;

  // Preserve extra precision if the value has meaningful sub-cent digits
  const trimmedFrac = fracPart.replace(/0+$/, "");
  const targetLen = Math.max(fixedDecimals, trimmedFrac.length);
  const paddedFrac = fracPart.padEnd(targetLen, "0").slice(0, targetLen);
  return `${withCommas}.${paddedFrac}`;
}

/**
 * Formats an 18-decimal native tQDAY BigInt balance cleanly.
 */
export function formatTQDAY(amount: bigint, displayDecimals = 4): string {
  const formatted = formatUnits(amount, 18);
  const [wholePart, fracPart = ""] = formatted.split(".");
  const withCommas = wholePart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const paddedFrac = fracPart.padEnd(displayDecimals, "0").slice(0, displayDecimals);
  return `${withCommas}.${paddedFrac}`;
}

/**
 * Parses a decimal string into 6-decimal tUSD8 BigInt base units.
 * Returns null if the input is invalid or exceeds 6 decimal places.
 */
export function parseTUSD8(input: string): bigint | null {
  const cleaned = input.trim();
  if (!/^\d+(\.\d{1,6})?$/.test(cleaned)) {
    return null;
  }
  try {
    const value = parseUnits(cleaned, TUSD8_DECIMALS);
    return value > 0n ? value : null;
  } catch {
    return null;
  }
}

export function shortenAddress(address?: string, start = 5, end = 4): string {
  if (!address) return "";
  if (address.length <= start + end + 3) return address;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

export function formatDateUTC(unixSeconds: number): string {
  if (!unixSeconds) return "—";
  const date = new Date(unixSeconds * 1000);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateTimeUTC(unixSeconds: number): string {
  if (!unixSeconds) return "—";
  const date = new Date(unixSeconds * 1000);
  const d = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  const t = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
  return `${d} • ${t} UTC`;
}

export function formatInvoiceCode(id: bigint, createdAt?: number): string {
  const datePart = createdAt
    ? new Date(createdAt * 1000).toISOString().slice(0, 10).replace(/-/g, "")
    : "AEVUM";
  return `#INV-${datePart}-${id.toString().padStart(3, "0")}`;
}
