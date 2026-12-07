import { setStorageAt } from "@nomicfoundation/hardhat-network-helpers";
import { ethers } from "hardhat";

const FAUCET_STORAGE = 0x0e050407d3d414cfacdc6be26afb1d6afead96e5025155e10212f610e9bebe00n;
const NICKNAMES_FIELD = 2n;
const AVATAR_IMAGES_FIELD = 5n;

type Faucet = { getAddress(): Promise<string> };

async function writeShortString(faucet: Faucet, field: bigint, player: string, value: string) {
  const text = ethers.toUtf8Bytes(value);
  if (text.length > 31) throw new Error("Only short text fits in one storage slot.");
  const slot = ethers.keccak256(
    ethers.AbiCoder.defaultAbiCoder().encode(
      ["address", "uint256"],
      [player, FAUCET_STORAGE + field]
    )
  );
  const packed = new Uint8Array(32);
  packed.set(text);
  packed[31] = text.length * 2;
  await setStorageAt(await faucet.getAddress(), slot, ethers.hexlify(packed));
}

export function writeLegacyNickname(faucet: Faucet, player: string, nickname: string) {
  return writeShortString(faucet, NICKNAMES_FIELD, player, nickname);
}

export function writeLegacyAvatarImage(faucet: Faucet, player: string, image: string) {
  return writeShortString(faucet, AVATAR_IMAGES_FIELD, player, image);
}
