import type { ZamaSDK } from "@zama-fhe/sdk";
import type { Address, Hex } from "viem";
import type { ReadBluff } from "./bluff-reads";

export function createDecryption({
  bluff,
  readBluff,
  signer,
  bankIndex,
}: {
  bluff: Address;
  readBluff: ReadBluff;
  signer: (index: number) => { account: { address: Address }; zama: ZamaSDK };
  bankIndex: number;
}) {
  return {
    async ownDice(
      index: number,
      id: bigint,
      timeoutMs: number,
      atBlock?: bigint
    ): Promise<readonly unknown[]> {
      const { account, zama } = signer(index);
      const handles = await readBluff("diceOf", [id, account.address], atBlock);
      if (handles.length === 0) return [];
      const clear = await zama.decryption.decryptValues(
        handles.map((handle) => ({ encryptedValue: handle, contractAddress: bluff })),
        { timeout: timeoutMs, signal: AbortSignal.timeout(timeoutMs) }
      );
      return handles.map((handle) => clear[handle]);
    },
    async revealProof(
      id: bigint,
      timeoutMs: number,
      atBlock?: bigint
    ): Promise<{ clearValues: Hex; proof: Hex }> {
      const handles = await readBluff("revealHandles", [id], atBlock);
      const result = await signer(bankIndex).zama.decryption.decryptPublicValues([...handles], {
        timeout: timeoutMs,
        signal: AbortSignal.timeout(timeoutMs),
      });
      return { clearValues: result.abiEncodedClearValues, proof: result.decryptionProof };
    },
  };
}
