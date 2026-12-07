import { bluffAbi } from "@busted/contracts";
import { type Address, RawContractError, decodeFunctionData, encodeErrorResult } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { describe, expect, it } from "vitest";
import { MoveRefused } from "./chain-errors";
import { GAS_FLOOR } from "./gas";
import { type MoveClient, type MoveWallet, createMoves } from "./moves";
import { createQueues } from "./transactions";

const BLUFF: Address = "0x0000000000000000000000000000000000000b1f";
const ACCOUNT = privateKeyToAccount(generatePrivateKey());

interface Sent {
  functionName: string;
  args: readonly unknown[];
  nonce: number | undefined;
  gas: bigint;
}

function fake({
  pendingNonce = 7,
  head = 120n,
  check,
}: { pendingNonce?: number; head?: bigint; check?: () => Promise<unknown> } = {}) {
  const sent: Sent[] = [];
  const checkedAt: bigint[] = [];
  let mined = 200n;
  const client: MoveClient = {
    getBlockNumber: async () => head,
    call: async ({ blockNumber }) => {
      checkedAt.push(blockNumber);
      return check ? check() : { data: "0x" };
    },
    estimateGas: async () => 100_000n,
    getTransactionCount: async () => pendingNonce,
    waitForTransactionReceipt: async () => {
      mined += 1n;
      return { status: "success", blockNumber: mined };
    },
  };
  const wallet: MoveWallet = {
    sendTransaction: async ({ data, nonce, gas }) => {
      const { functionName, args } = decodeFunctionData({ abi: bluffAbi, data });
      sent.push({ functionName, args: args ?? [], nonce, gas });
      return `0x${sent.length.toString(16).padStart(64, "0")}`;
    },
  };
  const moves = createMoves({
    bluff: BLUFF,
    chain: sepolia,
    client,
    signer: () => ({ account: ACCOUNT, wallet }),
    oneAtATime: createQueues(),
    sleep: async () => undefined,
  });
  return { moves, sent, checkedAt };
}

describe("moves", () => {
  it("joins and gets ready as two transactions with back-to-back nonces", async () => {
    const f = fake({ pendingNonce: 7 });
    const seated = await f.moves.joinAndReady(1, 12n, 110n);
    expect(f.sent).toEqual([
      { functionName: "joinFreeTable", args: [12n], nonce: 7, gas: GAS_FLOOR },
      { functionName: "setReady", args: [12n, true], nonce: 8, gas: GAS_FLOOR },
    ]);
    expect(seated).toEqual({ joinedBlock: 201n, readyBlock: 202n });
  });

  it("checks the join at the newest block either side has seen", async () => {
    const f = fake({ head: 120n });
    await f.moves.joinAndReady(1, 12n, 130n);
    expect(f.checkedAt).toEqual([130n]);
  });

  it("checks a move at the chain's newest block and sends nothing when the game would refuse it", async () => {
    const refusal = encodeErrorResult({
      abi: bluffAbi,
      errorName: "WrongStatus",
      args: [12n, 3],
    });
    const f = fake({
      head: 150n,
      check: async () => {
        throw new RawContractError({ data: refusal });
      },
    });
    const sending = f.moves.send(1, { functionName: "claimTimeout", args: [12n] }, 140n);
    await expect(sending).rejects.toBeInstanceOf(MoveRefused);
    await expect(sending).rejects.toMatchObject({ errorName: "WrongStatus" });
    expect(f.checkedAt).toEqual([150n]);
    expect(f.sent).toEqual([]);
  });
});
