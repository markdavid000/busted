import { setTimeout as sleep } from "node:timers/promises";
import { bluffAbi, chipFaucetAbi, sepoliaDeployment } from "@busted/contracts";
import { type Table, toTable } from "@busted/game";
import { ZamaSDK } from "@zama-fhe/sdk";
import { node, sepolia as sepoliaFhe } from "@zama-fhe/sdk/node";
import { createConfig } from "@zama-fhe/sdk/viem";
import {
  type Address,
  type WalletClient,
  createPublicClient,
  createWalletClient,
  http,
  parseEventLogs,
} from "viem";
import { type HDAccount, mnemonicToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { createBluffReads } from "./bluff-reads";
import { TableMissing } from "./chain-errors";
import type { WatchChain } from "./chain-watch";
import type { BotConfig } from "./config";
import { createDecryption } from "./decryption";
import { createMoves } from "./moves";
import type { PoolChain } from "./player-pool";
import { createProfileWrites } from "./profile-writes";
import { revertName } from "./revert";
import type { SeatChain } from "./seat-runner";
import type { ServiceChain } from "./seat-service";
import { createQueues } from "./transactions";

const BLUFF = sepoliaDeployment.bluff;
const FAUCET = sepoliaDeployment.faucet;
const BANK_INDEX = 0;

interface Signer {
  account: HDAccount;
  wallet: WalletClient;
  zama: ZamaSDK;
}

export function createChain(config: Pick<BotConfig, "mnemonic" | "rpcUrl" | "maxPlayers">) {
  const transport = http(config.rpcUrl, { retryCount: 3, timeout: 20_000 });
  const publicClient = createPublicClient({ chain: sepolia, transport, pollingInterval: 1_000 });
  const signers = new Map<number, Signer>();
  const oneAtATime = createQueues();
  const readBluff = createBluffReads(publicClient, BLUFF, sleep);

  function signer(index: number): Signer {
    const existing = signers.get(index);
    if (existing) return existing;
    const account = mnemonicToAccount(config.mnemonic, { addressIndex: index });
    const wallet = createWalletClient({ account, chain: sepolia, transport });
    const zama = new ZamaSDK(
      createConfig({
        chains: [sepoliaFhe],
        publicClient,
        walletClient: wallet,
        relayers: { [sepoliaFhe.id]: node() },
      })
    );
    const created = { account, wallet, zama };
    signers.set(index, created);
    return created;
  }

  async function readTable(id: bigint, atBlock?: bigint): Promise<Table> {
    try {
      const [view, seats] = await readBluff("getTable", [id], atBlock);
      return toTable(view, seats);
    } catch (error) {
      if (revertName(error) === "TableNotFound") throw new TableMissing(id);
      throw error;
    }
  }

  const chain: SeatChain & ServiceChain & PoolChain & WatchChain = {
    readTable,
    ...createMoves({
      bluff: BLUFF,
      chain: sepolia,
      client: publicClient,
      signer,
      oneAtATime,
      sleep,
    }),
    ...createDecryption({ bluff: BLUFF, readBluff, signer, bankIndex: BANK_INDEX }),
    ...createProfileWrites({
      faucet: FAUCET,
      chain: sepolia,
      receipts: publicClient,
      signer,
      oneAtATime,
      bankIndex: BANK_INDEX,
    }),
    balanceOf: (address) => publicClient.getBalance({ address }),
    nicknameOf: (address) =>
      publicClient.readContract({
        address: FAUCET,
        abi: chipFaucetAbi,
        functionName: "nicknameOf",
        args: [address],
      }),
    isNicknameTaken: (name, asker) =>
      publicClient.readContract({
        address: FAUCET,
        abi: chipFaucetAbi,
        functionName: "isNicknameTaken",
        args: [name, asker],
      }),
    tableOf: (address) => readBluff("tableOf", [address]),
    blockNumber: () => publicClient.getBlockNumber(),
    async touchedTables(fromBlock, toBlock) {
      const logs = await publicClient.getLogs({ address: BLUFF, fromBlock, toBlock });
      return parseEventLogs({ abi: bluffAbi, logs }).flatMap((log) => {
        const id = "id" in log.args ? log.args.id : undefined;
        return typeof id === "bigint" ? [id] : [];
      });
    },
  };

  return {
    chain,
    bank: signer(BANK_INDEX).account.address,
    players: Array.from(
      { length: config.maxPlayers },
      (_, i): Address => mnemonicToAccount(config.mnemonic, { addressIndex: i + 1 }).address
    ),
  };
}
