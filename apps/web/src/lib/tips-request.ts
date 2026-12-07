import { createStore } from "./create-store";

export const tipsRequest = createStore(false);

export function showTips() {
  tipsRequest.set(true);
}

export function hideTips() {
  tipsRequest.set(false);
}
