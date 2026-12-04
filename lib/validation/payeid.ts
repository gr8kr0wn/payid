export const HANDLE_REGEX = /^[a-z0-9_]{3,24}$/;

export function normalizeHandleInput(raw: string): string {
  return raw.trim().replace(/^@+/, "").toLowerCase();
}

export function validateHandle(raw: string): { valid: boolean; error?: string; normalized: string } {
  const normalized = normalizeHandleInput(raw);
  if (normalized.length < 3 || normalized.length > 24) {
    return {
      valid: false,
      normalized,
      error: "Handle must be between 3 and 24 characters.",
    };
  }
  if (!HANDLE_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: "Only lowercase letters (a-z), numbers (0-9), and underscores (_) are allowed.",
    };
  }
  return { valid: true, normalized };
}

export function validateInvoiceForm(params: {
  description: string;
  amount: bigint | null;
  expiresAtTimestamp: number;
  nowSeconds: number;
}): { valid: boolean; error?: string } {
  const desc = params.description.trim();
  if (!desc) {
    return { valid: false, error: "Please enter a service or invoice description." };
  }
  if (desc.length > 200) {
    return { valid: false, error: "Description must be 200 characters or fewer." };
  }
  if (!params.amount || params.amount <= 0n) {
    return { valid: false, error: "Enter a valid tUSD8 amount greater than 0 (up to 6 decimals)." };
  }
  if (params.expiresAtTimestamp <= params.nowSeconds) {
    return { valid: false, error: "Expiry date must be in the future." };
  }
  return { valid: true };
}
