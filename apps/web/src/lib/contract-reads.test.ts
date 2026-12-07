import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import {
  contractReadOf,
  invalidateSeatReads,
  invalidateSeatReadsBesideTable,
  isNotTableRead,
} from "./contract-reads";

describe("contractReadOf", () => {
  it("reads the function and arguments of a chain read", () => {
    expect(contractReadOf(["readContract", { functionName: "tableOf", args: ["0xabc"] }])).toEqual({
      functionName: "tableOf",
      args: ["0xabc"],
    });
    expect(contractReadOf(["readContract", { functionName: "getTable" }])).toEqual({
      functionName: "getTable",
      args: [],
    });
  });

  it("ignores anything that is not a chain read", () => {
    expect(contractReadOf(["readContract"])).toBeNull();
    expect(contractReadOf(["readContract", { args: [] }])).toBeNull();
    expect(contractReadOf(["table", { functionName: "getTable" }])).toBeNull();
  });
});

describe("isNotTableRead", () => {
  it("picks every chain read except the table itself, for refreshing after leaving", () => {
    expect(isNotTableRead({ queryKey: ["readContract", { functionName: "getTable" }] })).toBe(
      false
    );
    expect(isNotTableRead({ queryKey: ["readContract", { functionName: "tableOf" }] })).toBe(true);
    expect(isNotTableRead({ queryKey: ["readContract"] })).toBe(true);
  });
});

describe("seat read refreshes", () => {
  function seededClient() {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["readContract", { functionName: "getTable", args: ["1"] }], "table");
    queryClient.setQueryData(["readContract", { functionName: "tableOf", args: [] }], 1n);
    queryClient.setQueryData(["lobby", "games-in-play"], []);
    return queryClient;
  }

  function staleKeys(queryClient: QueryClient) {
    return queryClient
      .getQueryCache()
      .findAll({ stale: true, predicate: (query) => query.state.isInvalidated })
      .map((query) => contractReadOf(query.queryKey)?.functionName ?? query.queryKey[0]);
  }

  it("refreshes every chain read", async () => {
    const queryClient = seededClient();
    vi.spyOn(queryClient, "refetchQueries").mockResolvedValue();
    await invalidateSeatReads(queryClient);
    expect(staleKeys(queryClient).sort()).toEqual(["getTable", "tableOf"]);
  });

  it("can leave the table read alone", async () => {
    const queryClient = seededClient();
    vi.spyOn(queryClient, "refetchQueries").mockResolvedValue();
    await invalidateSeatReadsBesideTable(queryClient);
    expect(staleKeys(queryClient)).toEqual(["tableOf"]);
  });
});
