"use client";

import { Appear } from "@/components/shared/appear";
import type { Bid } from "@busted/game";
import { bidWords } from "../lib/face-words";
import { NoBid } from "./no-bid";
import { PlacedBid } from "./placed-bid";

interface CurrentBidProps {
  bid: Bid | null;
  bidderName: string | null;
}

export function CurrentBid({ bid, bidderName }: CurrentBidProps) {
  return (
    <>
      <span data-strip-bid className="inline-flex max-[40rem]:hidden">
        <Appear show swapKey={bid ? "bid" : "none"} inline>
          {bid ? <PlacedBid bid={bid} bidderName={bidderName} /> : <NoBid />}
        </Appear>
      </span>
      <span aria-live="polite" className="sr-only">
        {bid ? bidWords(bid) : ""}
      </span>
    </>
  );
}
