import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { AEVUM_RPC_URL, qdayAevumTestnet } from "@/lib/blockchain/aevum";

export const wagmiConfig = createConfig({
  chains: [qdayAevumTestnet],
  connectors: [
    injected({
      shimDisconnect: true,
    }),
  ],
  transports: {
    [qdayAevumTestnet.id]: http(AEVUM_RPC_URL),
  },
  ssr: true,
});
