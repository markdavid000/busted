import { sameAddress } from "@busted/game";

interface WalletLike {
  address: string;
}

export function activeWalletFor<Wallet extends WalletLike>({
  wallets,
  user,
}: {
  wallets: Wallet[];
  user: { wallet?: WalletLike } | null;
}): Wallet | undefined {
  return wallets.find((wallet) => sameAddress(wallet.address, user?.wallet?.address));
}

export function isSponsoredWallet(wallet: { walletClientType: string } | undefined): boolean {
  return wallet?.walletClientType === "privy";
}
