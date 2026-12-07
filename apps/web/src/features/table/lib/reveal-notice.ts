import { tableCopy } from "../copy";
import { sameAddress } from "@/lib/address";

interface CalledBid {
  bidder: string | null;
  caller: string | null;
}

export function revealNotice(
  call: CalledBid | null,
  me: string | undefined,
  nameOf: (player: string) => string
): string {
  if (!call?.bidder || !call.caller) return tableCopy.revealing;
  if (sameAddress(call.caller, me)) return tableCopy.youCalledBluff(nameOf(call.bidder));
  if (sameAddress(call.bidder, me)) return tableCopy.calledYourBluff(nameOf(call.caller));
  return tableCopy.calledBluff(nameOf(call.caller), nameOf(call.bidder));
}
