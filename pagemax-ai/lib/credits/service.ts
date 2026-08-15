import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";

export type CreditBalance = {
  available: number;
  reserved: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
};

export type CreditTx = {
  type: "generation" | "refund" | "purchase" | "subscription_bonus" | "commit";
  amount: number;
  referenceId: string;
};

export type CreditMachineState = {
  available: number;
  reserved: number;
  lifetimeSpent: number;
  txs: CreditTx[];
};

export class CreditError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CreditError";
  }
}

export function createCreditState(available = 0): CreditMachineState {
  return { available, reserved: 0, lifetimeSpent: 0, txs: [] };
}

export function applyReserve(
  state: CreditMachineState,
  generationId: string,
  amount: number,
): CreditMachineState {
  if (amount <= 0) throw new CreditError("INVALID_AMOUNT");
  const already = state.txs.find(
    (tx) => tx.type === "generation" && tx.referenceId === generationId,
  );
  if (already) return state;
  if (state.available < amount) throw new CreditError("INSUFFICIENT_STARS");
  return {
    ...state,
    available: state.available - amount,
    reserved: state.reserved + amount,
    txs: [...state.txs, { type: "generation", amount: -amount, referenceId: generationId }],
  };
}

export function applyCommit(state: CreditMachineState, generationId: string): CreditMachineState {
  const reservation = state.txs.find(
    (tx) => tx.type === "generation" && tx.referenceId === generationId,
  );
  if (!reservation) throw new CreditError("NO_RESERVATION");
  const committed = state.txs.find(
    (tx) => tx.type === "commit" && tx.referenceId === generationId,
  );
  if (committed) return state;
  const refunded = state.txs.find(
    (tx) => tx.type === "refund" && tx.referenceId === generationId,
  );
  if (refunded) throw new CreditError("ALREADY_REFUNDED");
  const amount = Math.abs(reservation.amount);
  return {
    ...state,
    reserved: Math.max(state.reserved - amount, 0),
    lifetimeSpent: state.lifetimeSpent + amount,
    txs: [...state.txs, { type: "commit", amount: 0, referenceId: generationId }],
  };
}

export function applyRefund(state: CreditMachineState, generationId: string): CreditMachineState {
  const reservation = state.txs.find(
    (tx) => tx.type === "generation" && tx.referenceId === generationId,
  );
  if (!reservation) throw new CreditError("NO_RESERVATION");
  const already = state.txs.find(
    (tx) => tx.type === "refund" && tx.referenceId === generationId,
  );
  if (already) return state;
  const committed = state.txs.find(
    (tx) => tx.type === "commit" && tx.referenceId === generationId,
  );
  if (committed) throw new CreditError("ALREADY_COMMITTED");
  const amount = Math.abs(reservation.amount);
  return {
    ...state,
    reserved: Math.max(state.reserved - amount, 0),
    available: state.available + amount,
    txs: [...state.txs, { type: "refund", amount, referenceId: generationId }],
  };
}

function asAdmin(client?: SupabaseClient) {
  return client ?? createAdminClient();
}

function parseJsonNumber(value: unknown, fallback: number) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

export async function getCost(client?: SupabaseClient, toolSlug = "landing_page") {
  const db = asAdmin(client);
  const { data: setting } = await db
    .from("app_settings")
    .select("value")
    .eq("key", "generation_cost_stars")
    .maybeSingle();
  if (setting?.value != null) return parseJsonNumber(setting.value, 100);

  const { data: tool } = await db
    .from("ai_tools")
    .select("cost_stars")
    .eq("slug", toolSlug)
    .maybeSingle();
  return tool?.cost_stars ?? 100;
}

export async function getBalance(workspaceId: string, client?: SupabaseClient): Promise<CreditBalance> {
  const db = asAdmin(client);
  const { data, error } = await db
    .from("credit_balances")
    .select("available, reserved, lifetime_earned, lifetime_spent")
    .eq("workspace_id", workspaceId)
    .maybeSingle();
  if (error) throw error;
  return {
    available: data?.available ?? 0,
    reserved: data?.reserved ?? 0,
    lifetimeEarned: data?.lifetime_earned ?? 0,
    lifetimeSpent: data?.lifetime_spent ?? 0,
  };
}

export async function reserveCredits(
  workspaceId: string,
  generationId: string,
  amount: number,
  client?: SupabaseClient,
) {
  const db = asAdmin(client);
  const { data, error } = await db.rpc("reserve_generation_credits", {
    p_workspace_id: workspaceId,
    p_generation_id: generationId,
    p_amount: amount,
  });
  if (error) throw new CreditError(error.message);
  return data as number;
}

export async function commitCredits(
  workspaceId: string,
  generationId: string,
  client?: SupabaseClient,
) {
  const db = asAdmin(client);
  const { error } = await db.rpc("commit_generation_credits", {
    p_workspace_id: workspaceId,
    p_generation_id: generationId,
  });
  if (error) throw new CreditError(error.message);
}

export async function refundCredits(
  workspaceId: string,
  generationId: string,
  client?: SupabaseClient,
) {
  const db = asAdmin(client);
  const { data, error } = await db.rpc("refund_generation_credits", {
    p_workspace_id: workspaceId,
    p_generation_id: generationId,
  });
  if (error) throw new CreditError(error.message);
  return data as number;
}

export async function grantCredits(options: {
  workspaceId: string;
  amount: number;
  type: string;
  referenceType: string;
  referenceId: string;
  metadata?: Record<string, unknown>;
  client?: SupabaseClient;
}) {
  const db = asAdmin(options.client);
  const { data, error } = await db.rpc("grant_credits", {
    p_workspace_id: options.workspaceId,
    p_amount: options.amount,
    p_type: options.type,
    p_reference_type: options.referenceType,
    p_reference_id: options.referenceId,
    p_metadata: options.metadata ?? {},
  });
  if (error) throw new CreditError(error.message);
  return data as number;
}
