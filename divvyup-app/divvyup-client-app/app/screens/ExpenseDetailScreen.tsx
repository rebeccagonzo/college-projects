// app/screens/ExpenseDetailScreen.tsx
import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { GroupsStackParamList } from "../navigation/GroupsStack";
import { useExpenses } from "../hooks/useExpenses";
import { useGroups } from "../hooks/useGroups";
import { centsToCurrency } from "../utils/splitting";
import { computeExpenseAllocations } from "../utils/balances";

type Route = RouteProp<GroupsStackParamList, "ExpenseDetail">;

export default function ExpenseDetailScreen() {
  const route = useRoute<Route>();
  const { groupId, expenseId } = route.params;

  // Load all expenses + splits for this group (Supabase-backed)
  const {
    data: expensesData,
    isLoading: isExpensesLoading,
    isError,
  } = useExpenses(groupId);

  // Load all groups (Supabase-backed), then find our group for members
  const { data: groupsData, isLoading: isGroupsLoading } = useGroups();
  const group = groupsData?.find((g) => g.id === groupId) ?? null;
  const members = group?.members ?? [];

  const expense = expensesData?.expenses.find((e) => e.id === expenseId);
  const splitsForExpense = (expensesData?.splits ?? []).filter(
    (s) => s.expense_id === expenseId
  );

  // Map user_id -> name for display
  const nameById = useMemo(() => {
    const m = new Map<string, string>();
    members.forEach((x) => m.set(x.user_id, x.name));
    return m;
  }, [members]);

  const allocations = useMemo(() => {
    if (!expense) return [];
    return computeExpenseAllocations(expense, splitsForExpense);
  }, [expense, splitsForExpense]);

  const totalAllocated = allocations.reduce((acc, a) => acc + a.amount_cents, 0);
  const payerName = expense
    ? nameById.get(expense.payer_id) ?? expense.payer_id
    : "";

  const splitLabel =
    expense?.split_type === "equal"
      ? "Equal"
      : expense?.split_type === "percent"
      ? "Percent (bps)"
      : "Custom";

  if (isExpensesLoading || isGroupsLoading) {
    return (
      <View style={styles.center}>
        <Text>Loading…</Text>
      </View>
    );
  }

  if (isError || !expense) {
    return (
      <View style={styles.center}>
        <Text>Expense not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <Text style={styles.title}>{expense.description}</Text>
      <Text style={styles.subtle}>
        Created: {new Date(expense.created_at).toLocaleString()}
      </Text>

      <View style={styles.headerBox}>
        <View style={styles.row}>
          <Text style={styles.label}>Total</Text>
          <Text style={styles.value}>
            {centsToCurrency(expense.amount_cents)}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Who paid</Text>
          <Text style={styles.value}>{payerName}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Split type</Text>
          <Text style={styles.value}>{splitLabel}</Text>
        </View>
      </View>

    {/* Allocations */}
    <Text style={styles.sectionTitle}>Allocations</Text>
    <View style={styles.allocBox}>
      {allocations.map((a, idx) => (
        <View key={`${a.user_id}-${idx}`} style={styles.allocRow}>
          <Text style={styles.allocName}>
            {nameById.get(a.user_id) ?? a.user_id}
          </Text>
          <Text style={styles.allocAmt}>
            {centsToCurrency(a.amount_cents)}
          </Text>
        </View>
      ))}
      <View style={styles.divider} />
      <View style={styles.allocRow}>
        <Text style={[styles.allocName, styles.totalLabel]}>
          Allocated Total
        </Text>
        <Text style={[styles.allocAmt, styles.totalValue]}>
          {centsToCurrency(totalAllocated)}
        </Text>
      </View>
      {totalAllocated !== expense.amount_cents && (
        <Text style={styles.warn}>
          ⚠️ Allocations don’t sum to total. Check bps/overrides.
        </Text>
      )}
    </View>


      {/* Explanation */}
      <View style={styles.noteBox}>
        <Text style={styles.note}>
          Balances are computed as: the payer is credited the full total, and
          each participant is debited their allocated amount.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 4 },
  subtle: { color: "#666", marginBottom: 12 },
  headerBox: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  label: { color: "#666" },
  value: { fontWeight: "700" },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8 },
  allocBox: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 10,
  },
  allocRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  allocName: { fontSize: 15 },
  allocAmt: { fontSize: 15, fontWeight: "700" },
  divider: { height: 1, backgroundColor: "#eee", marginVertical: 6 },
  totalLabel: { color: "#333", fontWeight: "700" },
  totalValue: { color: "#333" },
  warn: { color: "#b00020", marginTop: 6 },
  noteBox: {
    marginTop: 16,
    backgroundColor: "#F6F8FA",
    borderRadius: 10,
    padding: 10,
  },
  note: { color: "#555" },
});
