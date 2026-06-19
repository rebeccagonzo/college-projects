// app/screens/AddExpenseScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useCreateExpenseEqual,
  useCreateExpensePercent,
} from "../hooks/useExpenses";
import {
  centsToCurrency,
  splitEqualPreview,
  currencyToCents,
  splitPercentPreview,
} from "../utils/splitting";
import { addExpenseStyles as styles } from "../styles/addExpenseStyles";
import { useGroups } from "../hooks/useGroups";
import { supabase } from "../../services/supabaseClient";

// ---- Schema & Types ----
const formSchema = z
  .object({
    description: z.string().min(1, "Required").max(140),
    amount: z
      .string()
      .refine((v) => /^\d+(\.\d{0,2})?$/.test(v), "Enter valid amount"),
    payerId: z.string().min(1, "Select a payer"),
    participantIds: z.array(z.string()).min(1, "Select at least one participant"),
    splitType: z.enum(["equal", "percent"]),
    share_percent_by_user: z
      .record(z.string(), z.number().min(0).max(100))
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.splitType === "percent") {
      const map = val.share_percent_by_user || {};
      const sum = (val.participantIds || []).reduce(
        (acc, id) => acc + (map[id] ?? 0),
        0
      );
      if (Math.abs(sum - 100) > 0.01) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["share_percent_by_user"],
          message: "Percent split must total 100%",
        });
      }
    }
  });

type FormValues = z.infer<typeof formSchema>;

export default function AddExpenseScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { groupId } = route.params as { groupId: string };

  // 🔹 Current Supabase auth user
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (error) {
          console.error("getUser error", error);
          setAuthError("Failed to load current user.");
          return;
        }
        setCurrentUserId(data.user?.id ?? null);
      })
      .catch((e) => {
        console.error("getUser exception", e);
        setAuthError("Failed to load current user.");
      });
  }, []);

  // 🔹 Groups (for members) from Supabase
  const {
    data: groups,
    isLoading: groupsLoading,
    isError: groupsError,
  } = useGroups();
  const group = groups?.find((g) => g.id === groupId) ?? null;

  // Me + members (no hooks here, just plain logic)
  const me = currentUserId ? { id: currentUserId, name: "You" } : null;

  const members = group?.members && group.members.length > 0
    ? group.members.map((m) => ({
        id: m.user_id,
        name: m.name || (m.user_id === me?.id ? "You" : "Member"),
      }))
    : me
    ? [me]
    : [];

  const defaultParticipants = members.length ? members.map((m) => m.id) : [];

  const createEqual = useCreateExpenseEqual(groupId);
  const createPercent = useCreateExpensePercent(groupId);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      amount: "",
      payerId: me?.id ?? "",
      participantIds: defaultParticipants,
      splitType: "equal",
      share_percent_by_user: {},
    },
  });

  // keep payerId/participants in sync once we know me/members
  useEffect(() => {
    if (me?.id) {
      setValue("payerId", me.id, { shouldValidate: true });
    }
    if (defaultParticipants.length) {
      setValue("participantIds", defaultParticipants, { shouldValidate: true });
    }
  }, [me?.id, defaultParticipants.join(","), setValue]);

  // --- helpers for percent input ---
  const sanitizePercent = (txt: string): string => {
    let s = txt.replace(/[^0-9.]/g, "");
    const parts = s.split(".");
    if (parts.length > 2) s = `${parts[0]}.${parts.slice(1).join("")}`;
    const [int, dec = ""] = s.split(".");
    const clampedDec = dec.slice(0, 2);
    return dec.length ? `${int}.${clampedDec}` : int;
  };

  // Watches (hooks already set up above, this is just reading)
  const amountStr = watch("amount") || "";
  const splitType = watch("splitType");
  const participantIds = (watch("participantIds") || []) as string[];
  const percentMap = watch("share_percent_by_user") || {};

  // --- derived values (NO hooks, just plain calculations) ---

  // cents
  let amount_cents = 0;
  try {
    amount_cents = amountStr ? currencyToCents(amountStr) : 0;
  } catch {
    amount_cents = 0;
  }

  // percent sum
  const percentSum = participantIds.reduce(
    (acc, id) => acc + (percentMap[id] ?? 0),
    0
  );

  // bps map
  const bpsFromPercentMap: Record<string, number> = {};
  for (const id of participantIds) {
    const pct = percentMap[id] ?? 0;
    bpsFromPercentMap[id] = Math.round(pct * 100);
  }

  // previews
  const equalPreview =
    splitType === "equal" && amount_cents && participantIds.length
      ? splitEqualPreview(amount_cents, participantIds)
      : [];

  const percentPreview =
    splitType === "percent" && amount_cents && participantIds.length
      ? splitPercentPreview(amount_cents, participantIds, bpsFromPercentMap)
      : [];

  // Submit
  const onSubmit = (values: FormValues) => {
    if (!currentUserId) return;

    const base = {
      group_id: groupId,
      payer_id: currentUserId, // must match auth.uid() for RLS
      description: values.description.trim(),
      amount_cents: currencyToCents(values.amount),
      participant_ids: values.participantIds,
    };

    if (values.splitType === "equal") {
      return createEqual.mutate(
        {
          ...base,
          split_type: "equal",
        } as Parameters<typeof createEqual.mutate>[0],
        {
          onSuccess: () => {
            navigation.reset({
              index: 1,
              routes: [
                { name: "GroupsHome" },
                { name: "GroupDetail", params: { groupId } },
              ],
            });
          },
        }
      );
    }

    const pctMap = values.share_percent_by_user || {};
    const asBps: Record<string, number> = {};
    for (const id of values.participantIds) {
      asBps[id] = Math.round((pctMap[id] ?? 0) * 100);
    }

    return createPercent.mutate(
      {
        ...base,
        split_type: "percent",
        share_bps_by_user: asBps,
      } as Parameters<typeof createPercent.mutate>[0],
      {
        onSuccess: () => {
          navigation.reset({
            index: 1,
            routes: [
              { name: "GroupsHome" },
              { name: "GroupDetail", params: { groupId } },
            ],
          });
        },
      }
    );
  };

  // Derived UI flags (no hook calls here)
  const isLoadingScreen =
    (!currentUserId && !authError) || groupsLoading || !groups;
  const errorMessage =
    authError ||
    (groupsError ? "Failed to load group." : null) ||
    (!group ? "Group not found." : null);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {isLoadingScreen ? (
        <View style={{ alignItems: "center", marginTop: 40 }}>
          <ActivityIndicator />
          <Text style={{ marginTop: 8 }}>Loading…</Text>
        </View>
      ) : errorMessage ? (
        <View style={{ alignItems: "center", marginTop: 40 }}>
          <Text style={styles.error}>{errorMessage}</Text>
        </View>
      ) : (
        <>
          <Text style={styles.title}>Add Expense</Text>

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <TextInput
                style={styles.input}
                placeholder="e.g., Groceries"
                value={field.value}
                onChangeText={field.onChange}
              />
            )}
          />
          {errors.description && (
            <Text style={styles.error}>{errors.description.message}</Text>
          )}

          {/* Amount */}
          <Text style={styles.label}>Amount ($)</Text>
          <Controller
            control={control}
            name="amount"
            render={({ field }) => (
              <TextInput
                style={styles.input}
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={field.value as unknown as string}
                onChangeText={field.onChange}
              />
            )}
          />
          {errors.amount && (
            <Text style={styles.error}>{String(errors.amount.message)}</Text>
          )}

          {/* Payer (locked to current user for RLS) */}
          <Text style={styles.label}>Who Paid?</Text>
          <Controller
            control={control}
            name="payerId"
            render={({ field }) => (
              <View style={styles.selectorBox}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[styles.selectorItem, styles.selectorItemActive]}
                  onPress={() => field.onChange(currentUserId!)}
                >
                  <Text style={styles.selectorText}>You</Text>
                </TouchableOpacity>
              </View>
            )}
          />
          {errors.payerId && (
            <Text style={styles.error}>{errors.payerId.message}</Text>
          )}

          {/* Participants */}
          <Text style={styles.label}>Who is splitting this?</Text>
          <Controller
            control={control}
            name="participantIds"
            render={({ field }) => {
              const current = field.value ?? [];
              return (
                <View style={styles.selectorBox}>
                  {members.map((m) => {
                    const selected = current.includes(m.id);
                    return (
                      <TouchableOpacity
                        key={m.id}
                        activeOpacity={0.8}
                        onPress={() =>
                          selected
                            ? field.onChange(
                                current.filter((id: string) => id !== m.id)
                              )
                            : field.onChange([...current, m.id])
                        }
                        style={[
                          styles.selectorItem,
                          selected && styles.selectorItemActive,
                        ]}
                      >
                        <Text style={styles.selectorText}>{m.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            }}
          />
          {errors.participantIds && (
            <Text style={styles.error}>
              {String(errors.participantIds.message)}
            </Text>
          )}

          {/* Split Type Toggle */}
          <View style={styles.splitToggleRow}>
            {(["equal", "percent"] as const).map((opt) => (
              <TouchableOpacity
                key={opt}
                onPress={() => setValue("splitType", opt)}
                activeOpacity={0.8}
                style={[
                  styles.selectorItem,
                  splitType === opt && styles.selectorItemActive,
                ]}
              >
                <Text style={styles.selectorText}>
                  {opt === "equal" ? "Equal" : "Percent"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Percent inputs */}
          {splitType === "percent" && (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.label}>
                Percent shares — must total 100%
              </Text>
              {members
                .filter((m) => participantIds.includes(m.id))
                .map((m) => (
                  <View
                    key={m.id}
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <Text style={{ flex: 1 }}>{m.name}</Text>
                    <TextInput
                      style={[styles.input, { width: 110, textAlign: "right" }]}
                      placeholder="0"
                      keyboardType="decimal-pad"
                      value={
                        percentMap[m.id] != null ? String(percentMap[m.id]) : ""
                      }
                      onChangeText={(txt) => {
                        const cleaned = sanitizePercent(txt);
                        setValue(
                          "share_percent_by_user",
                          {
                            ...(percentMap || {}),
                            [m.id]: cleaned === "" ? 0 : Number(cleaned),
                          },
                          { shouldValidate: true }
                        );
                      }}
                    />
                    <Text style={{ marginLeft: 6, color: "#666" }}>%</Text>
                  </View>
                ))}
              <Text
                style={[
                  styles.sumLine,
                  Math.abs(percentSum - 100) <= 0.01
                    ? styles.sumLineOk
                    : styles.sumLineBad,
                ]}
              >
                Σ = {percentSum.toFixed(2)}%
                {Math.abs(percentSum - 100) > 0.01 ? " (must be 100%)" : ""}
              </Text>
              {errors.share_percent_by_user && (
                <Text style={styles.error}>
                  {String(errors.share_percent_by_user.message)}
                </Text>
              )}
            </View>
          )}

          {/* Preview */}
          <View style={styles.preview}>
            <Text style={styles.previewTitle}>
              {splitType === "equal"
                ? "Equal Split Preview"
                : "Percent Split Preview"}
            </Text>
            <View style={styles.previewBox}>
              {(splitType === "equal" ? equalPreview : percentPreview).length ===
              0 ? (
                <Text style={styles.muted}>
                  Enter an amount and participants to preview
                </Text>
              ) : (
                (splitType === "equal" ? equalPreview : percentPreview).map(
                  (row) => {
                    const m = members.find((x) => x.id === row.user_id);
                    return (
                      <View key={row.user_id} style={styles.previewRow}>
                        <Text style={styles.previewName}>
                          {m?.name ?? row.user_id}
                        </Text>
                        <Text style={styles.previewAmount}>
                          {centsToCurrency(row.amount_cents)}
                        </Text>
                      </View>
                    );
                  }
                )
              )}
            </View>
          </View>

          {/* Submit */}
          <TouchableOpacity
            disabled={
              isSubmitting || createEqual.isPending || createPercent.isPending
            }
            onPress={handleSubmit(onSubmit)}
            activeOpacity={0.9}
            style={[
              styles.submitBtn,
              (isSubmitting ||
                createEqual.isPending ||
                createPercent.isPending) &&
                styles.submitDisabled,
            ]}
          >
            <Text style={styles.submitText}>
              {createEqual.isPending || createPercent.isPending
                ? "Creating..."
                : "Create Expense"}
            </Text>
          </TouchableOpacity>

          {(createEqual.isError || createPercent.isError) && (
            <Text style={styles.error}>
              Failed to create expense. Please try again.
            </Text>
          )}
        </>
      )}
    </ScrollView>
  );
}
