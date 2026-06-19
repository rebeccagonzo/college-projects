// app/navigation/MainTabs.tsx
import React from "react";
import {
  getFocusedRouteNameFromRoute,
  NavigatorScreenParams,
} from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import type { ViewStyle } from "react-native";

import HomeScreen from "../screens/HomeScreen";
import SettingsScreen from "../screens/SettingsScreen";
import GroupsStack, { type GroupsStackParamList } from "./GroupsStack";

export type MainTabsParamList = {
  Home: undefined;
  Groups: NavigatorScreenParams<GroupsStackParamList>;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<MainTabsParamList>();

// 🔹 Explicitly type as ViewStyle so we can extend it with `display`
const baseTabBarStyle: ViewStyle = {
  backgroundColor: "#fff",
  borderTopWidth: 1,
  borderTopColor: "#E5E7EB",
  height: 78,
  paddingBottom: 16,
  paddingTop: 10,
};

// Decide if we should hide the tab bar for a given route inside GroupsStack
function shouldHideTabBarForGroups(routeName: string | undefined) {
  if (!routeName) return false;

  const hideOnScreens: string[] = [
    "GroupDetail",
    "CreateGroup",
    "JoinGroup",
    "AddExpense",
    "ExpenseDetail",
    "SettleUp",
  ];

  return hideOnScreens.includes(routeName);
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => {
        let tabBarStyle: ViewStyle | undefined = baseTabBarStyle;

        if (route.name === "Groups") {
          const routeName =
            getFocusedRouteNameFromRoute(route) ?? "GroupsHome";

          if (shouldHideTabBarForGroups(routeName)) {
            tabBarStyle = {
              ...baseTabBarStyle,
              // 👇 This is now type-safe because baseTabBarStyle is ViewStyle
              display: "none",
            };
          }
        }

        return {
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle,
          tabBarIcon: ({ focused }) => {
            const iconColor = focused ? "#111" : "#9CA3AF";

            switch (route.name) {
              case "Home":
                return (
                  <Ionicons
                    name="home-outline"
                    size={22}
                    color={iconColor}
                  />
                );
              case "Groups":
                return (
                  <Ionicons
                    name="people-outline"
                    size={22}
                    color={iconColor}
                  />
                );
              case "Settings":
                return (
                  <Ionicons
                    name="settings-outline"
                    size={22}
                    color={iconColor}
                  />
                );
              default:
                return null;
            }
          },
          tabBarActiveTintColor: "#111",
          tabBarInactiveTintColor: "#9CA3AF",
        };
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Groups" component={GroupsStack} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
