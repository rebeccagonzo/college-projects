// app/screens/GroupDetailScreen.tsx
import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { GroupsStackParamList } from "../navigation/GroupsStack";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { centsToCurrency } from "../utils/splitting";
import { useExpenses } from "../hooks/useExpenses";
import { computeGroupBalances } from "../utils/balances";
import { useSettlements } from "../hooks/useSettlements";
import { useGroups } from "../hooks/useGroups";



type Route = RouteProp<GroupsStackParamList, "GroupDetail">;
type Nav = NativeStackNavigationProp<GroupsStackParamList, "GroupDetail">;

//turns on layout for android
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
export default function GroupDetailScreen() {
  const route = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const { groupId } = route.params;

  // Group & members (Supabase-backed via React Query)
  const {
    data: groups,
    isLoading: groupsLoading,
    isError: groupsError,
  } = useGroups();

  const group = groups?.find((g) => g.id === groupId) ?? null;
  const [showInviteCode, setShowInviteCode] = React.useState(false);

  // For now, just trust members on the group object
  const members = group?.members ?? [];

  // Data
  const { data, isLoading, isError, refetch } = useExpenses(groupId);
  const expenses = data?.expenses ?? [];
  const splits = data?.splits ?? [];
  const { data: txData } = useSettlements(groupId);
  const {
    data: settlements = [],
    isLoading: settlementsLoading,
    isError: settlementsError,
  } = useSettlements(groupId);


  // Balances
  const balances = useMemo(() => {
    return computeGroupBalances({ groupId, expenses, splits, members, settlements });
  }, [groupId, expenses, splits, members, settlements]);

  // Guard: group not found (should be rare)
  if (!group) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator />
        <Text style={{ marginTop: 8, color: "#6B7280" }}>Loading group…</Text>
      </View>
    );
  }
    //Invite Code
    const onInvitePress = async () => {
    if (!group) return;
    try {
      await Share.share({
        message: `Join my DivvyUp group "${group.name}" with this invite code! 💸: ${group.invite_code}`,
      });
    } catch (e) {
      console.warn("Error sharing invite code", e);
    }
  };
  const toggleInviteCode = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowInviteCode((prev) => !prev);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView
        style={styles.container}
    
        contentContainerStyle={[styles.content, { paddingBottom: 100 }]} // extra space for FAB
      >
        {/* Header */}
        <View style={styles.headerBlock}>
          <View style={{ flex: 1 }}>
            <Text style={styles.header}>{group.name}</Text>
            <Text style={styles.subheader}>Track expenses & settle up with your group</Text>
          </View>
          {/* (Removed header Add Expense button to match Home’s FAB pattern) */}
        </View>

        {/* Members */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Members</Text>
            <Ionicons name="people-outline" size={18} color="#6B7280" />
          </View>
          {members.length === 0 ? (
            <Text style={styles.muted}>No members yet.</Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.membersRow}
            >
              {members.map((m) => (
                <View key={m.user_id} style={styles.memberChip}>
                  <Ionicons name="person-circle-outline" size={20} color="#4B5563" />
                  <Text style={styles.memberChipText}>{m.name}</Text>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
        {/* Group Invite Code */}
        <View style={styles.sectionCard}>
          <TouchableOpacity
            onPress={toggleInviteCode}
            activeOpacity={0.8}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="qr-code-outline" size={18} color="#6B7280" />
              <Text style={[styles.sectionTitle, { marginLeft: 8 }]}>
                Group Invite Code
              </Text>
            </View>
            <Ionicons
              name={showInviteCode ? "chevron-up" : "chevron-down"}
              size={18}
              color="#6B7280"
            />
          </TouchableOpacity>

          {showInviteCode && (
            <View style={{ marginTop: 12, alignItems: "center" }}>
              <Text style={{ fontSize: 12, color: "#6B7280", marginBottom: 4 }}>
                Share this code with friends:
              </Text>
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "700",
                  letterSpacing: 2,
                  marginBottom: 12,
                }}
              >
                {group.invite_code}
              </Text>

              <TouchableOpacity
                onPress={onInvitePress}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#2E3A59",
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 999,
                }}
                activeOpacity={0.9}
              >
                <Ionicons name="share-outline" size={16} color="#fff" />
                <Text
                  style={{
                    color: "#fff",
                    marginLeft: 6,
                    fontWeight: "600",
                    fontSize: 14,
                  }}
                >
                  Share Code
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Balances */}
        <View style={styles.sectionCard}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <Text style={styles.sectionTitle}>Balances</Text>

            {/* Settle Up button */}
            <TouchableOpacity
              onPress={() => navigation.navigate("SettleUp", { groupId })}
              activeOpacity={0.9}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#2E3A59",
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 12,
              }}
            >
              <Ionicons name="checkmark-done-outline" size={16} color="#fff" />
              <Text style={{ color: "#fff", fontWeight: "700", marginLeft: 6 }}>Settle Up</Text>
            </TouchableOpacity>
          </View>

          {balances.length === 0 ? (
            <Text style={styles.muted}>No balances yet.</Text>
          ) : (
            <View style={styles.balanceBox}>
              {balances.map((b) => (
                <View key={b.user_id} style={styles.balanceRow}>
                  <Text style={styles.balanceName}>{b.name}</Text>
                  <Text
                    style={[
                      styles.balanceAmount,
                      b.balance_cents > 0
                        ? styles.balancePos
                        : b.balance_cents < 0
                        ? styles.balanceNeg
                        : styles.balanceZero,
                    ]}
                  >
                    {centsToCurrency(b.balance_cents)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Expenses */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Group Expenses</Text>
            <MaterialCommunityIcons name="cash-multiple" size={18} color="#6B7280" />
          </View>

          {isLoading ? (
            <View style={styles.centerRow}>
              <ActivityIndicator />
              <Text style={styles.loadingText}>Loading…</Text>
            </View>
          ) : isError ? (
            <TouchableOpacity style={styles.centerRow} onPress={() => refetch()}>
              <Text style={styles.errorText}>Could not load expenses. Tap to retry.</Text>
            </TouchableOpacity>
          ) : expenses.length > 0 ? (
            expenses.map((expense) => (
              <TouchableOpacity
                key={expense.id}
                style={styles.expenseCard}
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate("ExpenseDetail", { groupId, expenseId: expense.id })
                }
              >
                <View style={styles.expenseLeft}>
                  <MaterialCommunityIcons name="cash-multiple" size={22} color="#2E3A59" />
                  <View>
                    <Text style={styles.expenseName}>{expense.description}</Text>
                    <Text style={styles.expenseMeta}>
                      {new Date(expense.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.expenseTotal}>{centsToCurrency(expense.amount_cents)}</Text>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.muted}>No expenses yet.</Text>
          )}
        </View>
      </ScrollView>

      {/* ✅ Floating Add Expense button — matches Home */}
      <TouchableOpacity
        onPress={() => navigation.navigate("AddExpense", { groupId })}
        activeOpacity={0.9}
        style={{
          position: "absolute",
          right: 18,
          bottom: 22,
          backgroundColor: "#2E3A59",
          borderRadius: 28,
          paddingHorizontal: 16,
          height: 56,
          flexDirection: "row",
          alignItems: "center",
          shadowColor: "#000",
          shadowOpacity: 0.15,
          shadowRadius: 6,
          elevation: 4,
        }}
      >
        <Ionicons name="add" size={22} color="#fff" />
        <Text style={{ color: "#fff", marginLeft: 8, fontWeight: "700" }}>
          Add Expense
        </Text>
      </TouchableOpacity>
    </View>
    
  );
}

const styles = StyleSheet.create({
  // Layout
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingHorizontal: 16, paddingBottom: 28, paddingTop: 20 },

  // Header
  headerBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  header: { fontSize: 22, fontWeight: "700", color: "#111" },
  subheader: { fontSize: 12, color: "#6B7280", marginTop: 2 },

  // Section Card
  sectionCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#111" },

  // Members
  membersRow: { flexDirection: "row", gap: 10 },
  memberChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  memberChipText: { fontSize: 13, color: "#111" },

  // Balances
  balanceBox: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 6,
    backgroundColor: "#fff",
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  balanceName: { fontSize: 14, color: "#111" },
  balanceAmount: { fontSize: 14, fontWeight: "700" },
  balancePos: { color: "#1a7f37" },
  balanceNeg: { color: "#d1242f" },
  balanceZero: { color: "#6B7280" },

  // Expenses
  expenseCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F6F8FA",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  expenseLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  expenseName: { fontSize: 15, fontWeight: "600", color: "#111" },
  expenseMeta: { fontSize: 11, color: "#6B7280" },
  expenseTotal: { fontSize: 16, fontWeight: "700", color: "#2E3A59" },

  // States
  centerRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  loadingText: { fontSize: 12, color: "#666" },
  errorText: { fontSize: 14, color: "#B00020", textAlign: "center" },
  muted: { color: "#6B7280", fontSize: 13 },
});
