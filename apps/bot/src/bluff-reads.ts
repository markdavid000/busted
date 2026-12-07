import { bluffAbi } from "@busted/contracts";
import type {
  Address,
  ContractFunctionArgs,
  ContractFunctionName,
  PublicClient,
  ReadContractReturnType,
} from "viem";
import { untilCaughtUp } from "./lagging";
import type { Sleep } from "./retry";

type BluffView = ContractFunctionName<typeof bluffAbi, "view">;

export type ReadBluff = <
  const F extends BluffView,
  const A extends ContractFunctionArgs<typeof bluffAbi, "view", F>,
>(
  functionName: F,
  args: A,
  atBlock?: bigint
) => Promise<ReadContractReturnType<typeof bluffAbi, F, A>>;

export function createBluffReads(client: PublicClient, bluff: Address, sleep: Sleep): ReadBluff {
  return (functionName, args, atBlock) =>
    untilCaughtUp(
      () =>
        client.readContract<typeof bluffAbi, typeof functionName, typeof args>({
          address: bluff,
          abi: bluffAbi,
          functionName,
          args,
          blockNumber: atBlock,
        }),
      sleep
    );
}
