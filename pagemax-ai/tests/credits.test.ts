import { describe, expect, it } from "vitest";
import {
  applyCommit,
  applyRefund,
  applyReserve,
  createCreditState,
  CreditError,
} from "@/lib/credits/service";

describe("credit state machine", () => {
  it("reserves then commits", () => {
    let state = createCreditState(200);
    state = applyReserve(state, "gen-1", 100);
    expect(state.available).toBe(100);
    expect(state.reserved).toBe(100);
    state = applyCommit(state, "gen-1");
    expect(state.available).toBe(100);
    expect(state.reserved).toBe(0);
    expect(state.lifetimeSpent).toBe(100);
  });

  it("reserves then refunds", () => {
    let state = createCreditState(100);
    state = applyReserve(state, "gen-2", 100);
    state = applyRefund(state, "gen-2");
    expect(state.available).toBe(100);
    expect(state.reserved).toBe(0);
  });

  it("does not double refund", () => {
    let state = createCreditState(100);
    state = applyReserve(state, "gen-3", 50);
    state = applyRefund(state, "gen-3");
    const again = applyRefund(state, "gen-3");
    expect(again.available).toBe(100);
    expect(again.txs.filter((tx) => tx.type === "refund")).toHaveLength(1);
  });

  it("rejects insufficient stars", () => {
    expect(() => applyReserve(createCreditState(10), "gen-4", 100)).toThrow(CreditError);
  });

  it("rejects refund after commit", () => {
    let state = createCreditState(100);
    state = applyReserve(state, "gen-5", 40);
    state = applyCommit(state, "gen-5");
    expect(() => applyRefund(state, "gen-5")).toThrow(/ALREADY_COMMITTED/);
  });
});
