import { bluffAbi } from "@busted/contracts";
import { type Account, type Address, type Chain, type Hex, encodeFunctionData } from "viem";
import { gasLimit } from "./gas";
import { checkBlock, untilCaughtUp } from "./lagging";
import type { Sleep } from "./retry";
import type { BluffCall } from "./seat-runner";
import type { Seated } from "./seat-service";
import { type OneAtATime, type Receipts, confirmed, refused } from "./transactions";

interface CheckedCall {
  account: Account;
  to: Address;
  data: Hex;
  blockNumber: bigint;
}

export interface MoveClient extends Receipts {
  getBlockNumber(): Promise<bigint>;
  call(args: CheckedCall): Promise<unknown>;
  estimateGas(args: CheckedCall): Promise<bigint>;
  getTransactionCount(args: { address: Address; blockTag: "pending" }): Promise<number>;
}

export interface MoveWallet {
  sendTransaction(args: {
    account: Account;
    chain: Chain;
    to: Address;
    data: Hex;
    gas: bigint;
    nonce?: number;
  }): Promise<Hex>;
}

export interface MoveSigner {
  account: Account;
  wallet: MoveWallet;
}

function encode(call: BluffCall): Hex {
  return encodeFunctionData({ abi: bluffAbi, functionName: call.functionName, args: call.args });
}

export function createMoves({
  bluff,
  chain,
  client,
  signer,
  oneAtATime,
  sleep,
}: {
  bluff: Address;
  chain: Chain;
  client: MoveClient;
  signer: (index: number) => MoveSigner;
  oneAtATime: OneAtATime;
  sleep: Sleep;
}) {
  async function checked(account: Account, data: Hex, atBlock?: bigint): Promise<bigint> {
    const blockNumber = checkBlock(atBlock, await client.getBlockNumber());
    const call = { account, to: bluff, data, blockNumber };
    const [tried, estimated] = await Promise.allSettled([
      untilCaughtUp(() => client.call(call), sleep),
      untilCaughtUp(() => client.estimateGas(call), sleep),
    ]);
    if (tried.status === "rejected") refused(tried.reason);
    if (estimated.status === "rejected") throw estimated.reason;
    return gasLimit(estimated.value);
  }

  function send(
    index: number,
    move: BluffCall,
    atBlock?: bigint
  ): Promise<{ blockNumber: bigint }> {
    return oneAtATime(index, async () => {
      const { account, wallet } = signer(index);
      const data = encode(move);
      const gas = await checked(account, data, atBlock);
      const hash = await wallet
        .sendTransaction({ account, chain, to: bluff, data, gas })
        .catch(refused);
      return confirmed(client, hash);
    });
  }

  function joinAndReady(index: number, tableId: bigint, atBlock: bigint): Promise<Seated> {
    return oneAtATime(index, async () => {
      const { account, wallet } = signer(index);
      const join = encode({ functionName: "joinFreeTable", args: [tableId] });
      const ready = encode({ functionName: "setReady", args: [tableId, true] });
      const gas = await checked(account, join, atBlock);
      const nonce = await client.getTransactionCount({
        address: account.address,
        blockTag: "pending",
      });
      const joinHash = await wallet
        .sendTransaction({ account, chain, to: bluff, data: join, gas, nonce })
        .catch(refused);
      const readying = wallet
        .sendTransaction({
          account,
          chain,
          to: bluff,
          data: ready,
          gas: gasLimit(undefined),
          nonce: nonce + 1,
        })
        .then((hash) => client.waitForTransactionReceipt({ hash }));
      const [joined, readied] = await Promise.all([
        confirmed(client, joinHash),
        readying.then(
          (receipt) => ({ ok: true as const, receipt }),
          (problem: unknown) => ({ ok: false as const, problem })
        ),
      ]);
      if (!readied.ok)
        return { joinedBlock: joined.blockNumber, readyBlock: null, readyProblem: readied.problem };
      return {
        joinedBlock: joined.blockNumber,
        readyBlock: readied.receipt.status === "success" ? readied.receipt.blockNumber : null,
      };
    });
  }

  return { send, joinAndReady };
}
