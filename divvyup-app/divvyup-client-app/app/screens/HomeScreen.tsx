// app/screens/HomeScreen.tsx
import React, { useMemo, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Platform, Dimensions, Modal, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs"; // ← use bottom-tabs type
import type { MainTabsParamList } from "../navigation/MainTabs"; // ← import the tab param list
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { homeStyles as styles } from "../styles/homeStyles";
import { useMemory } from "../data/inMemoryStore";
import { centsToCurrency } from "../utils/splitting";
import { netBalanceAcrossGroups } from "../utils/homeMetrics";
import { computeGroupBalances } from "../utils/balances"; // ✅ use same math as Group Detail
// import type { GroupsStackParamList } from "../navigation/GroupsStack";

// ---- Donut (kept from our working version) ----
import Svg, { Path } from "react-native-svg";

function deg2rad(deg: number) {
  return (deg * Math.PI) / 180;
}
function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const a = deg2rad(angleDeg);
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}
function describeDonutSlice(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startAngle: number,
  endAngle: number
) {
  const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p3 = polarToCartesian(cx, cy, rInner, endAngle);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
    "Z",
  ].join(" ");
}

function CenteredDonut({
  size,
  thickness = 48, // default to thicker ring
  data,
  centerLabelTop,
  centerLabelValue,
}: {
  size: number;
  thickness?: number;
  data: { name: string; value: number; color: string }[];
  centerLabelTop?: string;
  centerLabelValue?: string;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2;
  const rInner = rOuter - thickness;

  const total = Math.max(1, data.reduce((a, d) => a + Math.max(0, d.value), 0));
  let cursor = -90;
  const EPS = 0.75;

  const slices = data
    .filter((d) => d.value > 0)
    .map((d, i, arr) => {
      let sweep = (d.value / total) * 360;
      if (i < arr.length - 1) sweep += EPS;
      const start = cursor;
      const end = cursor + sweep;
      cursor = end;
      return { color: d.color, dPath: describeDonutSlice(cx, cy, rOuter, rInner, start, end) };
    });

  return (
    <View
      style={{
        width: size,
        height: size,
        alignSelf: "center",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 6,
      }}
    >
      <Svg width={size} height={size}>
        {slices.map((s, idx) => (
          <Path key={idx} d={s.dPath} fill={s.color} />
        ))}
      </Svg>

      {/* Center label */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          width: size * 0.56,
          height: size * 0.56,
          borderRadius: (size * 0.56) / 2,
          backgroundColor: "#FAFAFA", // matches card bg more closely than pure white
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {centerLabelTop ? (
          <Text style={{ color: "#6B7280", fontSize: 12, marginBottom: 2 }}>{centerLabelTop}</Text>
        ) : null}
        <Text style={{ fontSize: 20, fontWeight: "700" }}>{centerLabelValue ?? ""}</Text>
      </View>
    </View>
  );
}

// ------------------------------------------------

type Nav = BottomTabNavigationProp<MainTabsParamList, "Home">;

// type Nav = NativeStackNavigationProp<GroupsStackParamList, "GroupsHome">;
const COLOR_SCALE = ["#4F46E5", "#06B6D4", "#84CC16", "#F59E0B", "#EF4444", "#A855F7", "#14B8A6"];
const SCREEN_WIDTH = Dimensions.get("window").width;
const CHART_SIZE = Math.min(SCREEN_WIDTH - 48, 320);

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();

  const [pickerOpen, setPickerOpen] = useState(false);

  // dev store
  const me = useMemory((s) => s.me);
  const groups = useMemory((s) => s.groups);
  const expenses = useMemory((s) => s.expenses);
  const splits = useMemory((s) => s.splits);
  const getMembers = useMemory((s) => s.getGroupMembers);
  const settlements = useMemory((s) => s.settlements);

const handleAddExpensePress = () => {
  if (groups.length === 0) {
    // No groups yet → prompt to create or join
    setPickerOpen(true);
    return;
  }
  if (groups.length === 1) {
    // ✅ Navigate to the Groups tab, then into AddExpense
    navigation.navigate("Groups", {
      screen: "AddExpense",
      params: { groupId: groups[0].id },
    });
    return;
  }
  // multiple groups → show picker
  setPickerOpen(true);
};

const goAddForGroup = (groupId: string) => {
  setPickerOpen(false);
  navigation.navigate("Groups", {
    screen: "AddExpense",
    params: { groupId },
  });
};

  // Net (existing KPI calculation)
  const netCents = useMemo(
    () =>
      netBalanceAcrossGroups({
        groups,
        allExpenses: expenses,
        allSplits: splits,
        getMembers,
        meId: me,
      }),
    [groups, expenses, splits, getMembers, me]
  );

  const { totalIOweCents, totalOwedToMeCents } = useMemo(() => {
    let owe = 0;
    let owed = 0;

    for (const g of groups) {
      const groupMembers = getMembers(g.id);

      const groupExpenses = expenses.filter((e) => e.group_id === g.id);
      const groupSplits = splits.filter((s) => {
        const exp = expenses.find((e) => e.id === s.expense_id);
        return exp?.group_id === g.id;
      });

      // 🔹 NEW: include settlements for this group
      const groupSettlements = settlements.filter((t) => t.group_id === g.id);

      const groupBalances = computeGroupBalances({
        groupId: g.id,
        expenses: groupExpenses,
        splits: groupSplits,
        members: groupMembers, // [{ user_id, name }]
        settlements: groupSettlements,
      });

      const mine = groupBalances.find((b) => b.user_id === me)?.balance_cents ?? 0;
      if (mine > 0) {
        owed += mine;
      } else if (mine < 0) {
        owe += mine; // negative
      }
    }

    return { totalIOweCents: owe, totalOwedToMeCents: owed };
  }, [groups, expenses, splits, settlements, getMembers, me]);

  // Donut data (all-time spend by group)
  const totalsByGroup = useMemo(() => {
    const out: Record<string, number> = {};
    for (const e of expenses) out[e.group_id] = (out[e.group_id] ?? 0) + e.amount_cents;
    return out;
  }, [expenses]);

  const pieData = useMemo(() => {
    const entries = Object.entries(totalsByGroup);
    if (entries.length === 0) return [];
    return entries.map(([groupId, cents], i) => {
      const name = groups.find((g) => g.id === groupId)?.name ?? "Group";
      return { name, value: Math.max(cents, 0), color: COLOR_SCALE[i % COLOR_SCALE.length] };
    });
  }, [totalsByGroup, groups]);

  const totalSpendCents = useMemo(
    () => expenses.reduce((acc, e) => acc + e.amount_cents, 0),
    [expenses]
  );

  // Recent activity: combine expenses + settlements
  const recent = useMemo(() => {
    // Normalize expenses
    const expenseItems = expenses.map((e) => ({
      kind: "expense" as const,
      id: e.id,
      group_id: e.group_id,
      created_at: e.created_at,
      description: e.description,
      amount_cents: e.amount_cents,
      payer_id: e.payer_id,
    }));

    // Normalize settlements
    const settlementItems = settlements.map((t) => ({
      kind: "settlement" as const,
      id: t.id,
      group_id: t.group_id,
      created_at: t.created_at,
      amount_cents: t.amount_cents,
      payer_id: t.payer_id,
      payee_id: t.payee_id,
    }));

    const combined = [...expenseItems, ...settlementItems];

    combined.sort(
      (a, b) => +new Date(b.created_at) - +new Date(a.created_at)
    );

    return combined.slice(0, 5);
  }, [expenses, settlements]);


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          Platform.OS === "android" ? { paddingTop: 12 } : null,
        ]}
      >
        {/* Header + quick actions */}
        <View style={styles.headerBlock}>
          <Text style={styles.header}>Welcome back</Text>
          <Text style={styles.subheader}>Track your balances and recent activity</Text>

          <View style={styles.heroRow}>
            <TouchableOpacity
              style={[styles.btn, styles.btnPrimary]}
              onPress={() => navigation.navigate("Groups", { screen: "CreateGroup" })}
            >
              <Ionicons name="add-circle-outline" size={18} color="#fff" />
              <Text style={[styles.btnText, styles.btnTextPrimary]}>Create Group</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.btnGhost]}
              onPress={() => navigation.navigate("Groups", { screen: "JoinGroup" })}
            >
              <Ionicons name="key-outline" size={18} color="#2E3A59" />
              <Text style={[styles.btnText, styles.btnTextGhost]}>Join Group</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 🔷 Your Balances  */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Your Balances</Text>

          <View
            style={{
              marginTop: 6,
              borderWidth: 1,
              borderColor: "#eee",
              borderRadius: 12,
              paddingVertical: 8,
              paddingHorizontal: 12,
            }}
          >
            <RowKV
              k="You owe"
              v={centsToCurrency(totalIOweCents)}
              vStyle={{ color: totalIOweCents < 0 ? "#d1242f" : "#6B7280" }}
            />
            <RowKV
              k="You’re owed"
              v={centsToCurrency(totalOwedToMeCents)}
              vStyle={{ color: totalOwedToMeCents > 0 ? "#1a7f37" : "#6B7280" }}
            />

            {/* Divider line */}
            <View
              style={{
                marginVertical: 6,
                height: 1,
                backgroundColor: "#E5E7EB",
                width: "100%",
              }}
            />

            <RowKV
              k="Net"
              v={centsToCurrency(
                netBalanceAcross({
                  owe: totalIOweCents,
                  owed: totalOwedToMeCents,
                })
              )}
              vStyle={{
                color:
                  netBalanceAcross({ owe: totalIOweCents, owed: totalOwedToMeCents }) > 0
                    ? "#1a7f37"
                    : netBalanceAcross({ owe: totalIOweCents, owed: totalOwedToMeCents }) < 0
                    ? "#d1242f"
                    : "#6B7280",
                fontWeight: "700",
              }}
            />

          </View>
        </View>

        {/* Donut (all-time) */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Spending by Group</Text>
          </View>

          {pieData.length === 0 ? (
            <View style={{ alignItems: "center", paddingVertical: 40 }}>
              <Text style={styles.muted}>Add an expense to get started</Text>
            </View>
          ) : (
            <>
              <CenteredDonut
                size={CHART_SIZE}
                thickness={48}
                data={pieData}
                centerLabelTop="Total spend"
                centerLabelValue={centsToCurrency(totalSpendCents)}
              />
              {/* Legend */}
              <View style={styles.chartLegendRow}>
                {pieData.map((d, i) => (
                  <View key={`${d.name}-${i}`} style={styles.legendPill}>
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        marginRight: 8,
                        backgroundColor: d.color,
                      }}
                    />
                    <Text style={styles.legendText}>
                      {d.name} • {centsToCurrency(d.value)}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
        {/* Recent activity */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
          </View>

          {recent.length === 0 ? (
            <Text style={styles.muted}>No activity yet.</Text>
          ) : (
            recent.map((item) => {
              const gName =
                groups.find((g) => g.id === item.group_id)?.name ?? "Group";

              // For settlements we want names of both sides
              const members = getMembers(item.group_id);
              const payerName =
                members.find((m) => m.user_id === item.payer_id)?.name ??
                "Someone";
              const payeeName =
                item.kind === "settlement"
                  ? members.find((m) => m.user_id === item.payee_id)?.name ??
                    "Someone"
                  : null;

              const dateLabel = new Date(item.created_at).toLocaleDateString();

              return (
                <TouchableOpacity
                  key={`${item.kind}-${item.id}`}
                  style={styles.activityItem}
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate("Groups", {
                      screen: "GroupDetail",
                      params: { groupId: item.group_id },
                    })
                  }
                >
                  <View style={styles.activityLeft}>
                    <Ionicons
                      name={
                        item.kind === "expense"
                          ? "cash-outline"
                          : "swap-horizontal-outline"
                      }
                      size={18}
                      color="#2E3A59"
                    />
                    <View>
                      {item.kind === "expense" ? (
                        <>
                          <Text style={styles.activityTitle}>
                            {item.description}
                          </Text>
                          <Text style={styles.activityMeta}>
                            {gName} • {dateLabel}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text style={styles.activityTitle}>
                            {payerName} paid {payeeName}
                          </Text>
                          <Text style={styles.activityMeta}>
                            {gName} • {dateLabel}
                          </Text>
                        </>
                      )}
                    </View>
                  </View>

                  <Text style={styles.activityAmount}>
                    {centsToCurrency(item.amount_cents)}
                  </Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>

      </ScrollView>
<TouchableOpacity
        onPress={handleAddExpensePress}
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

      {/* ✅ Group picker modal */}
      <Modal
        visible={pickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerOpen(false)}
      >
        <Pressable
          onPress={() => setPickerOpen(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.25)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: "#fff",
              paddingTop: 14,
              paddingBottom: 12,
              paddingHorizontal: 16,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700", marginBottom: 10 }}>
              Add expense to…
            </Text>

            {groups.length === 0 ? (
              <View style={{ paddingVertical: 16 }}>
                <Text style={{ color: "#666", marginBottom: 12 }}>
                  You don’t have any groups yet.
                </Text>
                <View style={{ flexDirection: "row", gap: 10 }}>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor: "#2E3A59",
                      paddingVertical: 12,
                      borderRadius: 10,
                      alignItems: "center",
                    }}
                      onPress={() => {
                        setPickerOpen(false);
                        navigation.navigate("Groups", {
                          screen: "CreateGroup",
                        });
                      }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700" }}>
                      Create Group
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor: "#eef2f7",
                      paddingVertical: 12,
                      borderRadius: 10,
                      alignItems: "center",
                    }}
                    onPress={() => {
                      setPickerOpen(false);
                      navigation.navigate("Groups", {
                        screen: "JoinGroup",
                      });
                    }}
                  >
                    <Text style={{ color: "#2E3A59", fontWeight: "700" }}>
                      Join Group
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              groups.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  onPress={() => goAddForGroup(g.id)}
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: "#eee",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontSize: 15 }}>{g.name}</Text>
                  <Ionicons name="chevron-forward" size={18} color="#888" />
                </TouchableOpacity>
              ))
            )}

            <TouchableOpacity
              onPress={() => setPickerOpen(false)}
              style={{
                marginTop: 10,
                paddingVertical: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#2E3A59", fontWeight: "700" }}>Cancel</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// small helper for the card rows
function RowKV({
  k,
  v,
  vStyle,
}: {
  k: string;
  v: string;
  vStyle?: any;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 6,
      }}
    >
      <Text style={{ fontSize: 14, color: "#374151" }}>{k}</Text>
      <Text style={[{ fontSize: 14, fontWeight: "600" }, vStyle]}>{v}</Text>
    </View>
  );
}

// derive net from owes/owed (keeps it consistent with card rows)
function netBalanceAcross({
  owe,
  owed,
}: {
  owe: number; // negative or zero
  owed: number; // positive or zero
}) {
  return (owed || 0) + (owe || 0);
}
