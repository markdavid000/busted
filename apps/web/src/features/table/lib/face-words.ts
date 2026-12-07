import { tableCopy } from "../copy";

interface SpokenBid {
  quantity: number;
  face: number;
}

export function faceWord(face: number): string {
  return tableCopy.faceWords[face - 1] ?? String(face);
}

export function bidWords(bid: SpokenBid): string {
  return tableCopy.bid(bid.quantity, faceWord(bid.face));
}
