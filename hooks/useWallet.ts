"use client";

import { useAccount, useBalance, useConnect, useDisconnect, useReadContract } from "wagmi";
import { AEVUM_CHAIN_ID, TUSD8_ADDRESS } from "@/lib/blockchain/aevum";
import { ERC20_ABI } from "@/lib/contracts/abis";

export function useWallet() {
  const { address, isConnected, isConnecting, chainId, connector } = useAccount();
  const { connect, connectors, isPending: isConnectPending, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();

  const {
    data: tqdayBalance,
    isLoading: isTqdayLoading,
    refetch: refetchTqday,
  } = useBalance({
    address,
    chainId: AEVUM_CHAIN_ID,
    query: {
      enabled: Boolean(address),
    },
  });

  const {
    data: tusd8Raw,
    isLoading: isTusd8Loading,
    refetch: refetchTusd8,
  } = useReadContract({
    address: TUSD8_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: AEVUM_CHAIN_ID,
    query: {
      enabled: Boolean(address),
    },
  });

  const connectInjected = () => {
    const target = connectors[0];
    if (target) {
      connect({ connector: target });
    }
  };

  const refetchBalances = async () => {
    await Promise.all([refetchTqday(), refetchTusd8()]);
  };

  return {
    address,
    isConnected,
    isConnecting: isConnecting || isConnectPending,
    chainId,
    connector,
    connectors,
    connect,
    connectInjected,
    disconnect,
    connectError,
    tqdayBalance: tqdayBalance?.value ?? 0n,
    tusd8Balance: (tusd8Raw as bigint | undefined) ?? 0n,
    isBalancesLoading: isTqdayLoading || isTusd8Loading,
    refetchBalances,
  };
}
