import { defineChain } from "viem";

export const AEVUM_CHAIN_ID = Number(
  process.env.NEXT_PUBLIC_AEVUM_CHAIN_ID || 44005
);

export const AEVUM_RPC_URL =
  process.env.NEXT_PUBLIC_AEVUM_RPC_URL || "https://rpc-test.qday.info";

export const AEVUM_EXPLORER_URL =
  process.env.NEXT_PUBLIC_AEVUM_EXPLORER_URL || "https://explorer-test.qday.info";

export const AEVUM_FAUCET_URL = "https://faucet.qday.info/en";

export const TUSD8_ADDRESS = (
  process.env.NEXT_PUBLIC_TUSD8_ADDRESS ||
  "0x456569838f1d43009A91ebA4263147Afd7233483"
) as `0x${string}`;

export const TUSD8_DECIMALS = 6;
export const TUSD8_SYMBOL = "tUSD8";
export const TQDAY_SYMBOL = "tQDAY";

export const qdayAevumTestnet = defineChain({
  id: AEVUM_CHAIN_ID,
  name: "QDay Aevum",
  nativeCurrency: {
    name: "tQDAY",
    symbol: "tQDAY",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [AEVUM_RPC_URL],
    },
  },
  blockExplorers: {
    default: {
      name: "Aevum Explorer",
      url: AEVUM_EXPLORER_URL,
    },
  },
  testnet: true,
});

export function getExplorerTxUrl(txHash: string): string {
  return `${AEVUM_EXPLORER_URL.replace(/\/$/, "")}/tx/${txHash}`;
}

export function getExplorerAddressUrl(address: string): string {
  return `${AEVUM_EXPLORER_URL.replace(/\/$/, "")}/address/${address}`;
}
