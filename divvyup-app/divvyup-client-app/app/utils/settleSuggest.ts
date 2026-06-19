import { UUID } from "../types/domain";

export type Suggestion = { from: UUID; to: UUID; amount_cents: number };

export function suggestSettlements(balances: Record<UUID, number>): Suggestion[] {
  const debtors: { id: UUID; amt: number }[] = [];
  const creditors: { id: UUID; amt: number }[] = [];
  for (const [id, cents] of Object.entries(balances)) {
    if (cents < 0) debtors.push({ id, amt: -cents });   // owes
    else if (cents > 0) creditors.push({ id, amt: cents }); // is owed
  }
  debtors.sort((a,b)=>b.amt-a.amt);
  creditors.sort((a,b)=>b.amt-a.amt);

  const out: Suggestion[] = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amt, creditors[j].amt);
    out.push({ from: debtors[i].id, to: creditors[j].id, amount_cents: pay });
    debtors[i].amt -= pay;
    creditors[j].amt -= pay;
    if (debtors[i].amt === 0) i++;
    if (creditors[j].amt === 0) j++;
  }
  return out;
}
