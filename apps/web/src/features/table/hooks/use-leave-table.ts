"use client";

import { bluffAbi } from "@busted/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateBalanceQueries } from "@zama-fhe/sdk/query";
import { contracts } from "@/config/chain";
import { useAction } from "@/hooks/use-action";
import { useForgetMyTable } from "@/hooks/use-my-table-id";
import { useSendMove } from "@/hooks/use-send-move";
import { tableCopy } from "../copy";

interface LeaveTableOptions {
  departWith?: (send: () => Promise<unknown>) => Promise<unknown>;
  onDone: () => void;
}

export function useLeaveTable(
  id: bigint,
  { departWith = (send) => send(), onDone }: LeaveTableOptions
) {
  const sendMove = useSendMove();
  const forgetMyTable = useForgetMyTable();
  const queryClient = useQueryClient();
  return useAction({
    id: "leave",
    working: tableCopy.leaving,
    done: tableCopy.leftTable,
    run: (report) =>
      departWith(() =>
        sendMove(
          { address: contracts.bluff, abi: bluffAbi, functionName: "leaveTable", args: [id] },
          report
        )
      ),
    onDone: () => {
      onDone();
      forgetMyTable(id);
      invalidateBalanceQueries(queryClient, contracts.chips);
    },
  });
}
