// app/utils/homeMetrics.ts
import { Expense } from "../types/domain";
import { computeGroupBalances } from "./balances";

type Member = { user_id: string; name: string };

export function groupTotalsLastNDays(
  expenses: Expense[],
  nDays: number,
): Record<string, number> {
  const now = Date.now();
  const cutoff = now - nDays * 24 * 60 * 60 * 1000;
  const out: Record<string, number> = {};
  for (const e of expenses) {
    const t = new Date(e.created_at).getTime();
    if (isNaN(t) || t < cutoff) continue;
    out[e.group_id] = (out[e.group_id] ?? 0) + e.amount_cents;
  }
  return out;
}

export function netBalanceAcrossGroups(params: {
  groups: { id: string; name: string }[];
  allExpenses: Expense[];
  allSplits: { expense_id: string; user_id: string; share_bps?: number | null; amount_override_cents?: number | null }[];
  getMembers: (groupId: string) => Member[];
  meId: string;
}): number {
  let net = 0;
  for (const g of params.groups) {
    const expenses = params.allExpenses.filter(e => e.group_id === g.id);
    const splits = params.allSplits.filter(s => expenses.some(e => e.id === s.expense_id));
    const balances = computeGroupBalances({
      groupId: g.id,
      expenses,
      splits,
      members: params.getMembers(g.id),
    });
    const mine = balances.find(b => b.user_id === params.meId);
    net += mine?.balance_cents ?? 0;
  }
  return net;
}
