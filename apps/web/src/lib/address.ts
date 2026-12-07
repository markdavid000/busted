import { type Address, isAddress, isAddressEqual } from "viem";

export function asAddress(value: string | null | undefined): Address | undefined {
  return value && isAddress(value, { strict: false }) ? value : undefined;
}

export function sameAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  const first = asAddress(a);
  const second = asAddress(b);
  return first !== undefined && second !== undefined && isAddressEqual(first, second);
}
