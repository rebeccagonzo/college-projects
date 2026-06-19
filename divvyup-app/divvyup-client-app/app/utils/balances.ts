// app/utils/balances.ts
import type { Expense, ExpenseSplit, UUID, Settlement } from "../types/domain";
import {
  splitEqualPreview,
  splitPercentPreview,
  splitCustomPreview,
} from "./splitting";

/**
 * Compute net balances for a group.
 * +balance => user should receive money
 * -balance => user owes money
 */
export function computeGroupBalances(params: {
  groupId: UUID;
  expenses: Expense[];
  splits: ExpenseSplit[];
  members: { user_id: UUID; name: string }[];
  settlements?: Settlement[];
}): { user_id: UUID; name: string; balance_cents: number }[] {
  const { groupId, expenses, splits, members, settlements = [] } = params;

  // Start all members at 0
  const nameById = new Map(members.map(m => [m.user_id, m.name]));
  const balance: Record<UUID, number> = {};
  members.forEach((m) => (balance[m.user_id] = 0));

  const groupExpenses = expenses.filter((e) => e.group_id === groupId);

  for (const exp of groupExpenses) {
    const expSplits = splits.filter((s) => s.expense_id === exp.id);

    // Participants are those present in splits
    const participantIds = expSplits.map((s) => s.user_id);

    // Compute final allocations by split_type
    let alloc:
      | { user_id: UUID; amount_cents: number }[]
      | undefined;

    if (exp.split_type === "equal") {
      alloc = splitEqualPreview(exp.amount_cents, participantIds);
    } else if (exp.split_type === "percent") {
      const bpsMap: Record<string, number> = {};
      expSplits.forEach((s) => (bpsMap[s.user_id] = s.share_bps ?? 0));
      alloc = splitPercentPreview(exp.amount_cents, participantIds, bpsMap);
    } else {
      // custom_shares
      const overrides: Record<string, number> = {};
      const bpsMap: Record<string, number> = {};
      expSplits.forEach((s) => {
        if (s.amount_override_cents != null)
          overrides[s.user_id] = s.amount_override_cents;
        if (s.share_bps != null) bpsMap[s.user_id] = s.share_bps;
      });
      alloc = splitCustomPreview(
        exp.amount_cents,
        participantIds,
        overrides,
        bpsMap
      );
    }

    if (!alloc) continue;

    // Payer fronted the total
    balance[exp.payer_id] = (balance[exp.payer_id] ?? 0) + exp.amount_cents;

    // Each participant owes their share
    for (const a of alloc) {
      balance[a.user_id] = (balance[a.user_id] ?? 0) - a.amount_cents;
    }
  }

    for (const t of settlements) {
        if (t.group_id !== groupId) continue;
        balance[t.payer_id] = (balance[t.payer_id] ?? 0) + t.amount_cents;
        balance[t.payee_id] = (balance[t.payee_id] ?? 0) - t.amount_cents;
      }

      // Return list aligned with members; include any unknown ids referenced by splits/settlements
      const referencedIds = new Set(Object.keys(balance));
      const unknownIds = [...referencedIds].filter((id) => !nameById.has(id));
      const results: { user_id: UUID; name: string; balance_cents: number }[] = [
        ...members.map((m) => ({ user_id: m.user_id, name: m.name, balance_cents: balance[m.user_id] ?? 0 })),
        ...unknownIds.map((id) => ({ user_id: id, name: id, balance_cents: balance[id] })),
      ];

      // Stable order: receivers first (desc), then owers (asc by magnitude)
      results.sort((a, b) => b.balance_cents - a.balance_cents);
      return results;
    }

/** Return final per-user allocations for one expense */
export function computeExpenseAllocations(
  expense: Expense,
  splits: ExpenseSplit[]
): { user_id: UUID; amount_cents: number }[] {
  const participantIds = splits.map((s) => s.user_id);

  if (expense.split_type === "equal") {
    return splitEqualPreview(expense.amount_cents, participantIds);
  }

  if (expense.split_type === "percent") {
    const bps: Record<UUID, number> = {};
    splits.forEach((s) => { bps[s.user_id] = s.share_bps ?? 0; });
    return splitPercentPreview(expense.amount_cents, participantIds, bps);
  }

  // custom_shares
  const overrides: Record<UUID, number> = {};
  const bps: Record<UUID, number> = {};
  splits.forEach((s) => {
    if (s.amount_override_cents != null) overrides[s.user_id] = s.amount_override_cents;
    if (s.share_bps != null) bps[s.user_id] = s.share_bps;
  });
  return splitCustomPreview(expense.amount_cents, participantIds, overrides, bps);
}