// app/navigation/GroupsStack.tsx
import React from "react";
import { TouchableOpacity } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import GroupsScreen from "../screens/GroupsScreen";
import GroupDetailScreen from "../screens/GroupDetailScreen";
import CreateGroupScreen from "../screens/CreateGroupScreen";
import JoinGroupScreen from "../screens/JoinGroupScreen";
import AddExpenseScreen from "../screens/AddExpenseScreen";
import ExpenseDetailScreen from "../screens/ExpenseDetailScreen";
import SettleUpScreen from "../screens/SettleUpScreen";
import { Ionicons } from "@expo/vector-icons";

export type GroupsStackParamList = {
  GroupsHome: undefined;
  GroupDetail: { groupId: string };
  CreateGroup: undefined;
  JoinGroup: undefined;
  AddExpense: { groupId: string };
  ExpenseDetail: { groupId: string; expenseId: string };
  SettleUp: { groupId: string };
};

const Stack = createNativeStackNavigator<GroupsStackParamList>();

function popToTopIfLeavingGroupsTab(navigation: any) {
  // Only run if we just switched AWAY from the Groups tab,
  // and only if this stack actually has something to pop.
  const parent = navigation.getParent?.(); // bottom tabs
  const state = navigation.getState?.();
  if (!parent || !state) return;

  const parentState = parent.getState();
  const activeTabName = parentState?.routes?.[parentState.index]?.name;

  // We only pop when the new active tab is NOT 'Groups'
  if (activeTabName === "Groups") return;

  // Only pop if this stack can go back (i.e., not already at root)
  if (!navigation.canGoBack()) return;
  const atRoot = state.index === 0 || state.routes.length <= 1;
  if (atRoot) return;

  try {
    navigation.popToTop();
  } catch {
    // no-op in dev if navigator already reset
  }
}

export default function GroupsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="GroupsHome"
        component={GroupsScreen}
        options={{ title: "Your Groups" }}
      />

      <Stack.Screen
        name="GroupDetail"
        component={GroupDetailScreen}
        options={{ title: "Group" }}
        listeners={({ navigation }) => ({
          blur: () => popToTopIfLeavingGroupsTab(navigation),
        })}
      />

      <Stack.Screen
        name="CreateGroup"
        component={CreateGroupScreen}
        options={{ title: "Create Group", presentation: "modal" }}
      />

      <Stack.Screen
        name="JoinGroup"
        component={JoinGroupScreen}
        options={{ title: "Join Group", presentation: "modal" }}
      />

      <Stack.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={({ navigation }) => ({
          title: "Add Expense",
          presentation: "modal",
          headerRight: () => (
            <TouchableOpacity
              onPress={() => {
                if (navigation.canGoBack()) navigation.goBack();
                else navigation.navigate("GroupsHome");
              }}
              style={{ paddingRight: 12 }}
            >
              <Ionicons name="close" size={26} color="#111" />
            </TouchableOpacity>
          ),
        })}
        listeners={({ navigation }) => ({
          blur: () => popToTopIfLeavingGroupsTab(navigation),
        })}
      />

      <Stack.Screen
        name="SettleUp"
        component={SettleUpScreen}
        options={({ navigation }) => ({
          title: "Settle Up",
          presentation: "modal",
          headerRight: () => (
            <TouchableOpacity
              onPress={() => {
                if (navigation.canGoBack()) navigation.goBack();
                else navigation.navigate("GroupsHome");
              }}
              style={{ paddingHorizontal: 12 }}
            >
              <Ionicons name="close" size={24} color="#111" />
            </TouchableOpacity>
          ),
        })}
        listeners={({ navigation }) => ({
          blur: () => popToTopIfLeavingGroupsTab(navigation),
        })}
      />

      <Stack.Screen
        name="ExpenseDetail"
        component={ExpenseDetailScreen}
        options={{ title: "Expense Detail" }}
        listeners={({ navigation }) => ({
          blur: () => popToTopIfLeavingGroupsTab(navigation),
        })}
      />
    </Stack.Navigator>
  );
}
