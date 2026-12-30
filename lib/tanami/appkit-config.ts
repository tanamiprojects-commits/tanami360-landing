import { cookieStorage, createStorage } from "wagmi";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { mainnet, base, polygon, arbitrum, optimism } from "@reown/appkit/networks";
import type { AppKitNetwork } from "@reown/appkit/networks";

export const REOWN_PROJECT_ID =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "dbda0f70059e16bda8cf0152353bc7ad";

export const REOWN_NETWORKS: [AppKitNetwork, ...AppKitNetwork[]] = [
  mainnet,
  base,
  polygon,
  arbitrum,
  optimism,
];

export const wagmiAdapter = new WagmiAdapter({
  storage: createStorage({ storage: cookieStorage }),
  ssr: true,
  projectId: REOWN_PROJECT_ID,
  networks: REOWN_NETWORKS,
});

export const wagmiConfig = wagmiAdapter.wagmiConfig;