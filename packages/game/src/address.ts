import { isAddress, isAddressEqual } from "viem";

export function sameAddress(a?: string | null, b?: string | null): boolean {
  if (!a || !b || !isAddress(a, { strict: false }) || !isAddress(b, { strict: false })) {
    return false;
  }
  return isAddressEqual(a, b);
}
