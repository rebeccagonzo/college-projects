// app/screens/SettleUpScreen.tsx
import React, { useMemo, useEffect } from "react";
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";

import type { GroupsStackParamList } from "../navigation/GroupsStack";
import { useGroups } from "../hooks/useGroups";
import { useExpenses } from "../hooks/useExpenses";
import { useSettlements, useCreateSettlement } from "../hooks/useSettlements";
import { computeGroupBalances } from "../utils/balances";
import { centsToCurrency, currencyToCents } from "../utils/splitting";

type Nav = NativeStackNavigationProp<GroupsStackParamList, "SettleUp">;

const formSchema = z
  .object({
    payerId: z.string().min(1, "Select who pays"),
    payeeId: z.string().min(1, "Select who receives"),
    amount: z
      .string()
      .refine((v) => /^\d+(\.\d{0,2})?$/.test(v), "Enter valid amount"),
  })
  .refine((v) => v.payerId !== v.payeeId, {
    path: ["payeeId"],
    message: "Payer and payee must be different",
  });

type FormValues = z.infer<typeof formSchema>;

export default function SettleUpScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<Nav>();
  const { groupId } = route.params as { groupId: string };

  // Load groups (Supabase-backed) and find this group
  const { data: groupsData } = useGroups();
  const group = groupsData?.find((g) => g.id === groupId) ?? null;
  const members = group?.members ?? []; // GroupMember[]

  const lessThanTwoMembers = members.length < 2;

  // Map members for UI (id + name)
  const memberOptions = useMemo(
    () => members.map((m) => ({ id: m.user_id, name: m.name })),
    [members]
  );

  // Live expense/split data
  const { data: expData } = useExpenses(groupId);
  const expenses = expData?.expenses ?? [];
  const splits = expData?.splits ?? [];

  // Live settlements (history) – now a plain Settlement[] from useSettlements
  const { data: settlementsData } = useSettlements(groupId);
  const settlements = settlementsData ?? [];

  // Compute balances with Supabase members
  const balances = useMemo(() => {
    if (!group) return [];
    return computeGroupBalances({
      groupId,
      expenses,
      splits,
      members: members.map((m) => ({ user_id: m.user_id, name: m.name })),
      settlements,
    });
  }, [groupId, expenses, splits, members, settlements, group]);

  // Suggest biggest debtor -> biggest creditor
  const suggestion = useMemo(() => {
    if (balances.length === 0) return null;
    const creditors = balances
      .filter((b) => b.balance_cents > 0)
      .sort((a, b) => b.balance_cents - a.balance_cents);
    const debtors = balances
      .filter((b) => b.balance_cents < 0)
      .sort((a, b) => a.balance_cents - b.balance_cents); // most negative first
    if (creditors.length === 0 || debtors.length === 0) return null;
    const c = creditors[0];
    const d = debtors[0];
    const amt = Math.min(c.balance_cents, -d.balance_cents);
    return { payerId: d.user_id, payeeId: c.user_id, amount_cents: amt };
  }, [balances]);

  const createSettlement = useCreateSettlement(groupId);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      payerId: "",
      payeeId: "",
      amount: "",
    },
  });

  // Keep form defaults in sync with suggestion / members
  useEffect(() => {
    if (!memberOptions.length) return;

    if (suggestion) {
      setValue("payerId", suggestion.payerId);
      setValue("payeeId", suggestion.payeeId);
      setValue("amount", (suggestion.amount_cents / 100).toFixed(2));
    } else if (memberOptions.length >= 2) {
      // Fallback: first two members if available
      setValue("payerId", memberOptions[0].id);
      setValue("payeeId", memberOptions[1].id);
      setValue("amount", "");
    } else if (memberOptions.length === 1) {
      // Single member, form will be blocked by lessThanTwoMembers guard
      setValue("payerId", memberOptions[0].id);
      setValue("payeeId", memberOptions[0].id);
      setValue("amount", "");
    }
  }, [suggestion, memberOptions, setValue]);

  const onSubmit = (values: FormValues) => {
    const amount_cents = currencyToCents(values.amount);
    createSettlement.mutate(
      {
        payer_id: values.payerId,
        payee_id: values.payeeId,
        amount_cents,
      },
      {
        onSuccess: () => {
          navigation.goBack(); // Back to group detail so the user sees updated balances
        },
      }
    );
  };

  if (!group) {
    return (
      <View
        style={[
          styles.container,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <Text style={{ color: "#666" }}>Loading group…</Text>
      </View>
    );
  }

  if (lessThanTwoMembers) {
    return (
      <View style={[styles.container, { padding: 16 }]}>
        <Text style={styles.title}>Settle Up</Text>
        <Text style={{ color: "#666", marginTop: 8 }}>
          You need at least two members in this group to record a payment.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settle Up</Text>

      {suggestion ? (
        <View style={styles.suggestBox}>
          <Text style={styles.suggestTitle}>Suggested</Text>
          <Text style={styles.suggestLine}>
            <Text style={styles.bold}>
              {memberOptions.find((m) => m.id === suggestion.payerId)?.name ??
                "Someone"}
            </Text>{" "}
            →{" "}
            <Text style={styles.bold}>
              {memberOptions.find((m) => m.id === suggestion.payeeId)?.name ??
                "Someone"}
            </Text>{" "}
            {centsToCurrency(suggestion.amount_cents)}
          </Text>
        </View>
      ) : (
        <Text style={styles.muted}>
          Everyone looks settled. You can still record a payment below.
        </Text>
      )}

      {/* Payer */}
      <Text style={styles.label}>Who pays?</Text>
      <Controller
        control={control}
        name="payerId"
        render={({ field }) => (
          <View style={styles.selectorBox}>
            {memberOptions.map((m) => (
              <TouchableOpacity
                key={m.id}
                activeOpacity={0.8}
                style={[
                  styles.selectorItem,
                  field.value === m.id && styles.selectorItemActive,
                ]}
                onPress={() => field.onChange(m.id)}
              >
                <Text style={styles.selectorText}>{m.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      />
      {errors.payerId && (
        <Text style={styles.error}>{errors.payerId.message}</Text>
      )}

      {/* Payee */}
      <Text style={styles.label}>Who receives?</Text>
      <Controller
        control={control}
        name="payeeId"
        render={({ field }) => (
          <View style={styles.selectorBox}>
            {memberOptions.map((m) => (
              <TouchableOpacity
                key={m.id}
                activeOpacity={0.8}
                style={[
                  styles.selectorItem,
                  field.value === m.id && styles.selectorItemActive,
                ]}
                onPress={() => field.onChange(m.id)}
              >
                <Text style={styles.selectorText}>{m.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      />
      {errors.payeeId && (
        <Text style={styles.error}>{errors.payeeId.message}</Text>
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
            value={field.value}
            onChangeText={field.onChange}
          />
        )}
      />
      {errors.amount && (
        <Text style={styles.error}>{String(errors.amount.message)}</Text>
      )}

      {/* Submit */}
      <TouchableOpacity
        disabled={isSubmitting || createSettlement.isPending}
        onPress={handleSubmit(onSubmit)}
        activeOpacity={0.9}
        style={[
          styles.submitBtn,
          (isSubmitting || createSettlement.isPending) && styles.submitDisabled,
        ]}
      >
        <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
        <Text style={styles.submitText}>
          {createSettlement.isPending ? "Recording..." : "Record Payment"}
        </Text>
      </TouchableOpacity>

      {createSettlement.isError && (
        <Text style={styles.error}>
          Failed to record settlement. Please try again.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 12 },

  label: { marginTop: 14, marginBottom: 6, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 12,
    marginBottom: 4,
  },
  error: { color: "#d00", marginTop: 4 },

  selectorBox: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 8,
    marginBottom: 4,
  },
  selectorItem: { padding: 10, borderRadius: 10, marginBottom: 6 },
  selectorItemActive: { backgroundColor: "#f0f2f5" },
  selectorText: { fontSize: 14 },

  suggestBox: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#F8FAFC",
  },
  suggestTitle: { fontWeight: "700", marginBottom: 6 },
  suggestLine: { fontSize: 14 },
  bold: { fontWeight: "700" },
  muted: { color: "#777" },

  submitBtn: {
    marginTop: 18,
    backgroundColor: "#2E3A59",
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitDisabled: { opacity: 0.6 },
  submitText: { color: "#fff", textAlign: "center", fontWeight: "700" },
});
