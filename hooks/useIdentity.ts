"use client";

import { useState } from "react";
import { usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { zeroAddress } from "viem";
import { AEVUM_CHAIN_ID } from "@/lib/blockchain/aevum";
import { PAYEE_IDENTITY_REGISTRY_ABI } from "@/lib/contracts/abis";
import { IDENTITY_REGISTRY_ADDRESS } from "@/lib/contracts/addresses";
import { PayeeIdentity } from "@/types/payeid";

export type RegistrationStep =
  | "idle"
  | "preparing"
  | "awaiting_wallet"
  | "submitted"
  | "confirming"
  | "success"
  | "error";

export function useIdentity(walletAddress?: `0x${string}`) {
  const publicClient = usePublicClient({ chainId: AEVUM_CHAIN_ID });
  const { writeContractAsync } = useWriteContract();
  const [step, setStep] = useState<RegistrationStep>("idle");
  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    data: rawIdentity,
    isLoading,
    refetch,
  } = useReadContract({
    address: IDENTITY_REGISTRY_ADDRESS,
    abi: PAYEE_IDENTITY_REGISTRY_ABI,
    functionName: "getIdentity",
    args: walletAddress ? [walletAddress] : undefined,
    chainId: AEVUM_CHAIN_ID,
    query: {
      enabled: Boolean(walletAddress && IDENTITY_REGISTRY_ADDRESS),
    },
  });

  const identity: PayeeIdentity | null =
    walletAddress && rawIdentity
      ? {
          wallet: walletAddress,
          handle: rawIdentity[0],
          handleHash: rawIdentity[1],
          registeredAt: Number(rawIdentity[2]),
          registered: rawIdentity[3],
        }
      : null;

  const checkHandleAvailable = async (handle: string): Promise<boolean | null> => {
    if (!publicClient || !IDENTITY_REGISTRY_ADDRESS) return null;
    try {
      const owner = await publicClient.readContract({
        address: IDENTITY_REGISTRY_ADDRESS,
        abi: PAYEE_IDENTITY_REGISTRY_ABI,
        functionName: "getWalletByHandle",
        args: [handle],
      });
      return owner === zeroAddress;
    } catch {
      return null;
    }
  };

  const registerHandle = async (handle: string) => {
    if (!IDENTITY_REGISTRY_ADDRESS || !publicClient) {
      setError("Identity registry contract address is not configured.");
      setStep("error");
      return null;
    }

    setError(null);
    setTxHash(null);
    setStep("preparing");

    try {
      setStep("awaiting_wallet");
      const hash = await writeContractAsync({
        address: IDENTITY_REGISTRY_ADDRESS,
        abi: PAYEE_IDENTITY_REGISTRY_ABI,
        functionName: "registerHandle",
        args: [handle],
        chainId: AEVUM_CHAIN_ID,
      });

      setTxHash(hash);
      setStep("submitted");
      setStep("confirming");

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        throw new Error("Identity registration transaction reverted on Aevum.");
      }

      await refetch();
      setStep("success");
      return hash;
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to register PAYEID handle.";
      setError(msg.includes("User rejected") ? "Transaction cancelled in wallet." : msg);
      setStep("error");
      return null;
    }
  };

  const resetStatus = () => {
    setStep("idle");
    setError(null);
    setTxHash(null);
  };

  return {
    identity,
    isRegistered: Boolean(identity?.registered),
    isLoading,
    refetch,
    checkHandleAvailable,
    registerHandle,
    step,
    txHash,
    error,
    resetStatus,
  };
}
