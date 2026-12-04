"use client";

import { useState } from "react";
import { useAccount, useSwitchChain } from "wagmi";
import {
  AEVUM_CHAIN_ID,
  AEVUM_EXPLORER_URL,
  AEVUM_RPC_URL,
  qdayAevumTestnet,
} from "@/lib/blockchain/aevum";

export function useNetwork() {
  const { chainId, isConnected } = useAccount();
  const { switchChainAsync, isPending } = useSwitchChain();
  const [networkError, setNetworkError] = useState<string | null>(null);

  const isCorrectNetwork = !isConnected || chainId === AEVUM_CHAIN_ID;
  const isWrongNetwork = isConnected && chainId !== AEVUM_CHAIN_ID;

  const switchToAevum = async () => {
    setNetworkError(null);
    try {
      await switchChainAsync({ chainId: AEVUM_CHAIN_ID });
      return true;
    } catch (err: unknown) {
      // Fallback: explicitly request wallet_addEthereumChain if the wallet does not know Chain 44005 yet
      const ethereum =
        typeof window !== "undefined"
          ? (window as unknown as { ethereum?: { request: (args: { method: string; params: unknown[] }) => Promise<unknown> } }).ethereum
          : undefined;

      if (ethereum) {
        try {
          await ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: `0x${AEVUM_CHAIN_ID.toString(16).toUpperCase()}`,
                chainName: qdayAevumTestnet.name,
                nativeCurrency: qdayAevumTestnet.nativeCurrency,
                rpcUrls: [AEVUM_RPC_URL],
                blockExplorerUrls: [AEVUM_EXPLORER_URL],
              },
            ],
          });
          return true;
        } catch (addErr: unknown) {
          const message =
            addErr instanceof Error ? addErr.message : "Failed to add QDay Aevum network.";
          setNetworkError(message);
          return false;
        }
      }

      const message =
        err instanceof Error ? err.message : "Failed to switch to QDay Aevum Testnet.";
      setNetworkError(message);
      return false;
    }
  };

  return {
    chainId,
    isCorrectNetwork,
    isWrongNetwork,
    isSwitching: isPending,
    networkError,
    switchToAevum,
  };
}
