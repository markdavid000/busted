import { chipFaucetAbi } from "@busted/contracts";
import type { Address, Chain, HDAccount, WalletClient } from "viem";
import { type OneAtATime, type Receipts, confirmed, refused } from "./transactions";

export function createProfileWrites({
  faucet,
  chain,
  receipts,
  signer,
  oneAtATime,
  bankIndex,
}: {
  faucet: Address;
  chain: Chain;
  receipts: Receipts;
  signer: (index: number) => { account: HDAccount; wallet: WalletClient };
  oneAtATime: OneAtATime;
  bankIndex: number;
}) {
  return {
    fund(to: Address, amount: bigint): Promise<void> {
      return oneAtATime(bankIndex, async () => {
        const { account, wallet } = signer(bankIndex);
        await confirmed(
          receipts,
          await wallet.sendTransaction({ account, chain, to, value: amount })
        );
      });
    },
    setProfile(index: number, name: string, avatar: number): Promise<void> {
      return oneAtATime(index, async () => {
        const { account, wallet } = signer(index);
        const write = { address: faucet, abi: chipFaucetAbi, account, chain } as const;
        await confirmed(
          receipts,
          await wallet
            .writeContract({ ...write, functionName: "setNickname", args: [name] })
            .catch(refused)
        );
        await confirmed(
          receipts,
          await wallet
            .writeContract({ ...write, functionName: "setAvatar", args: [avatar] })
            .catch(refused)
        );
      });
    },
  };
}
