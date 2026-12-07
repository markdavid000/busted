"use client";

import { useEffect, useEffectEvent } from "react";
import { useForgetMyTable } from "@/hooks/use-my-table-id";

export function useForgetWhenOver(id: bigint, over: boolean) {
  const forgetMyTable = useForgetMyTable();
  const forgetSeat = useEffectEvent(() => forgetMyTable(id));
  useEffect(() => {
    if (over) forgetSeat();
  }, [over]);
}
