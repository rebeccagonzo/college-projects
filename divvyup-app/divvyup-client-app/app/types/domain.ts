// app/types/domain.ts

// --- Core primitives ---
export type UUID = string;
export type Cents = number; // always integer (e.g., $12.34 -> 1234)
export type Bps = number;   // basis points (0..10_000), 10_000 = 100%

// --- Split types (keep your lowercase values for consistency) ---
export type SplitType = "equal" | "percent" | "custom_shares";

// --- Domain models ---
export type GroupMember = {
  user_id: UUID;
  name: string;
  group_id: UUID;      // keep this; we’ll set it when creating members
};

export type Group = {
  id: UUID;
  name: string;
  invite_code: string;
  members: GroupMember[]; // ✅ add members to the Group
  created_at?: string;    // optional but handy
};


export type Expense = {
  id: UUID;
  group_id: UUID;
  payer_id: UUID;
  description: string;
  amount_cents: Cents;
  split_type: SplitType;
  created_at: string; // ISO string
};

export type ExpenseSplit = {
  expense_id: UUID;
  user_id: UUID;
  share_bps?: Bps | null;
  amount_override_cents?: Cents | null;
  amount_cents?: Cents;
};

// --- Repo DTOs ---
export type ExpensesWithSplits = {
  expenses: Expense[];
  splits: ExpenseSplit[]; // all splits for the returned expenses
};

// --- Creation payloads ---
// Base fields common to all split types
type CreateExpenseBase = {
  group_id: UUID;
  payer_id: UUID;
  description: string;
  amount_cents: Cents;
  participant_ids: UUID[]; // may include or exclude payer
};

// Equal split: deterministic floor + remainder allocation over participant_ids
export type CreateExpenseInputEqual = CreateExpenseBase & {
  split_type: "equal";
};

// Percent split: supply per-user shares in bps; must sum exactly to 10,000
// Only participants listed in participant_ids are considered.
export type CreateExpenseInputPercent = CreateExpenseBase & {
  split_type: "percent";
  share_bps_by_user: Record<UUID, Bps>; // sum = 10_000
};

// Custom: optional overrides in cents; optional bps for proportional fallback.
// Rules you defined:
// - If overrides present: sum(overrides) <= amount; leftover distributed by bps
// - If no bps provided, leftover distributes equally (repo can implement this)
export type CreateExpenseInputCustom = CreateExpenseBase & {
  split_type: "custom_shares";
  amount_override_cents_by_user?: Record<UUID, Cents>; // can be partial
  share_bps_by_user?: Record<UUID, Bps>;               // optional fallback
};

// Union of all creation payloads
export type CreateExpenseInput =
  | CreateExpenseInputEqual
  | CreateExpenseInputPercent
  | CreateExpenseInputCustom;

  export type Settlement = {
  id: UUID;
  group_id: UUID;
  payer_id: UUID;     // person who pays money now
  payee_id: UUID;     // person who receives money now
  amount_cents: Cents;
  created_at: string;
};
