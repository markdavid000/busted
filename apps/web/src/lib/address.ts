import { type Address, isAddress } from "viem";

export function asAddress(value: string | null | undefined): Address | undefined {
  return value && isAddress(value, { strict: false }) ? value : undefined;
}
