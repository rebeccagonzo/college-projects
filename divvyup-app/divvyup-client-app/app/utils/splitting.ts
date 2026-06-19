// app/utils/splitting.ts
// Deterministic, integer-cent splitting utilities for UI previews.
// Rounding rule: floor first, then distribute remainders deterministically.

/** $12.34 -> "12.34" cents */
export function centsToCurrency(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}$${(abs / 100).toFixed(2)}`;
}

/** "12.34" | "12" -> 1234 cents. Throws on invalid. */
export function currencyToCents(input: string): number {
  const v = (input ?? "").trim();
  if (!/^\d+(\.\d{0,2})?$/.test(v)) {
    throw new Error("Enter a valid amount (e.g., 12.34)");
  }
  return Math.round(parseFloat(v) * 100);
}

/** Sum values in a record (treats undefined/null as 0). */
export function sum(record: Record<string, number> | undefined | null): number {
  if (!record) return 0;
  return Object.values(record).reduce((s, v) => s + (v ?? 0), 0);
}

/** Pretty print bps: 1234 -> "12.34%" */
export function prettyBps(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

/** Equal split (preview): floor then remainder by ascending user_id. */
export function splitEqualPreview(
  amount_cents: number,
  participant_ids: string[]
): { user_id: string; amount_cents: number }[] {
  if (!participant_ids?.length) return [];
  const n = Math.max(1, participant_ids.length);
  const base = Math.floor(amount_cents / n);
  const remainder = amount_cents - base * n;
  const sorted = [...participant_ids].sort((a, b) => a.localeCompare(b));

  return sorted.map((uid, idx) => ({
    user_id: uid,
    amount_cents: base + (idx < remainder ? 1 : 0),
  }));
}

/**
 * Percent (bps) split (preview).
 * Deterministic: floor each share; leftover by highest residual, then ascending user_id.
 */
export function splitPercentPreview(
  amount_cents: number,
  participant_ids: string[],
  share_bps_by_user: Record<string, number>
): { user_id: string; amount_cents: number }[] {
  if (!participant_ids?.length) return [];
  const raws = participant_ids.map((id) => {
    const bps = clampBps(share_bps_by_user[id] ?? 0);
    const exact = (amount_cents * bps) / 10_000;
    const floored = Math.floor(exact);
    const residual = exact - floored;
    return { id, floored, residual };
  });

  const allocated = raws.reduce((s, r) => s + r.floored, 0);
  let leftover = amount_cents - allocated;

  // Sort by residual desc, then id asc
  raws.sort((a, b) => {
    if (b.residual !== a.residual) return b.residual - a.residual;
    return a.id.localeCompare(b.id);
  });

  const out: Record<string, number> = {};
  raws.forEach((r) => (out[r.id] = r.floored));
  for (let i = 0; i < leftover; i++) {
    const bucket = raws[i % raws.length];
    out[bucket.id] += 1;
  }

  // Return in ascending id for stable UI
  return Object.keys(out)
    .sort((a, b) => a.localeCompare(b))
    .map((user_id) => ({ user_id, amount_cents: out[user_id] }));
}

/**
 * Custom split (preview).
 * Rules:
 *  - Apply overrides first (sum(overrides) <= amount).
 *  - Leftover goes only to participants WITHOUT overrides.
 *  - If bps provided for leftover receivers, distribute by bps; else equal.
 */
export function splitCustomPreview(
  amount_cents: number,
  participant_ids: string[],
  amount_override_cents_by_user?: Record<string, number>,
  share_bps_by_user?: Record<string, number>
): { user_id: string; amount_cents: number }[] {
  if (!participant_ids?.length) return [];

  // Normalize overrides
  const overrides: Record<string, number> = {};
  participant_ids.forEach((uid) => {
    const v = amount_override_cents_by_user?.[uid];
    overrides[uid] = v != null ? Math.max(0, Math.floor(v)) : 0;
  });

  const overrideSum = sum(overrides);
  if (overrideSum > amount_cents) {
    // Return empty allocation on invalid input; caller can show validation error
    return [];
  }

  const leftover = amount_cents - overrideSum;
  const receivers = participant_ids.filter((uid) => (overrides[uid] ?? 0) === 0);

  let leftoverAlloc: { user_id: string; amount_cents: number }[] = [];
  if (leftover > 0 && receivers.length > 0) {
    if (share_bps_by_user && Object.values(share_bps_by_user).some((x) => (x ?? 0) > 0)) {
      // Bps only for receivers. If all bps zero among receivers, we’ll fall back to equal.
      const subsetBps: Record<string, number> = {};
      let bpsSum = 0;
      receivers.forEach((uid) => {
        const b = clampBps(share_bps_by_user[uid] ?? 0);
        subsetBps[uid] = b;
        bpsSum += b;
      });

      if (bpsSum > 0) {
        // Rescale to sum=10_000 to preserve ratios
        const scaled: Record<string, number> = {};
        receivers.forEach((uid) => {
          scaled[uid] = Math.round((subsetBps[uid] * 10_000) / bpsSum);
        });
        // Fix rounding drift on bps sum
        fixBpsDrift(scaled, 10_000);

        leftoverAlloc = splitPercentPreview(leftover, receivers, scaled);
      } else {
        leftoverAlloc = splitEqualPreview(leftover, receivers);
      }
    } else {
      leftoverAlloc = splitEqualPreview(leftover, receivers);
    }
  }

  // Combine overrides + leftover
  const leftoverMap = Object.fromEntries(leftoverAlloc.map((x) => [x.user_id, x.amount_cents]));
  const result = participant_ids
    .slice()
    .sort((a, b) => a.localeCompare(b))
    .map((uid) => ({
      user_id: uid,
      amount_cents: (overrides[uid] ?? 0) + (leftoverMap[uid] ?? 0),
    }));

  return result;
}

/** Validate that bps for the given participants sums EXACTLY to 10,000. */
export function assertBpsSumExact(
  participant_ids: string[],
  share_bps_by_user: Record<string, number>
): { ok: true } | { ok: false; got: number } {
  const got = participant_ids.reduce((s, uid) => s + clampBps(share_bps_by_user[uid] ?? 0), 0);
  return got === 10_000 ? { ok: true } : { ok: false, got };
}

// ---------- internals ----------

function clampBps(bps: number): number {
  if (!Number.isFinite(bps)) return 0;
  return Math.max(0, Math.min(10_000, Math.floor(bps)));
}

/** Adjusts a record of bps values so that sum(bps) equals target, deterministically. */
function fixBpsDrift(bpsMap: Record<string, number>, target: number) {
  const keys = Object.keys(bpsMap).sort((a, b) => a.localeCompare(b));
  const current = keys.reduce((s, k) => s + (bpsMap[k] ?? 0), 0);
  let drift = target - current;
  if (drift === 0 || keys.length === 0) return;

  // Add/subtract one bps at a time in id order (deterministic)
  for (let i = 0; i < Math.abs(drift); i++) {
    const idx = i % keys.length;
    const k = keys[idx];
    bpsMap[k] += drift > 0 ? 1 : -1;
    // keep within [0, 10_000] while adjusting
    bpsMap[k] = clampBps(bpsMap[k]);
  }
}
