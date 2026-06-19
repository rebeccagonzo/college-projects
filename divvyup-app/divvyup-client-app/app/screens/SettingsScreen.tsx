import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../services/supabaseClient";

export default function SettingsScreen() {
  const [signingOut, setSigningOut] = useState(false);
  const queryClient = useQueryClient();

  const handleSignOut = async () => {
    try {
      setSigningOut(true);

      // 1) Supabase sign out
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      // 2) Clear React Query cache so next login doesn't reuse old data
      queryClient.clear();

      // 3) No navigation needed —
      // AppNavigator will switch to Auth/Welcome automatically
    } catch (err: any) {
      console.error("Error signing out:", err);
      Alert.alert("Sign out failed", err?.message ?? "Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerBlock}>
        <Text style={styles.header}>Settings</Text>
        <Text style={styles.subheader}>
          Manage your account and app preferences.
        </Text>
      </View>

      {/* Account section */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.row}>
          <Ionicons name="person-circle-outline" size={22} color="#4B5563" />
          <View style={styles.rowTextContainer}>
            <Text style={styles.rowTitle}>Signed in</Text>
            <Text style={styles.rowSubtitle}>
              Your account is connected to this device.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.row, styles.dangerRow]}
          onPress={handleSignOut}
          disabled={signingOut}
        >
          <Ionicons name="log-out-outline" size={22} color="#B91C1C" />
          <View style={styles.rowTextContainer}>
            <Text style={[styles.rowTitle, { color: "#B91C1C" }]}>
              {signingOut ? "Signing out..." : "Sign out"}
            </Text>
            <Text style={styles.rowSubtitle}>
              You will return to the login screen.
            </Text>
          </View>

          {signingOut && <ActivityIndicator size="small" color="#B91C1C" />}
        </TouchableOpacity>
      </View>

      {/* About section */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.row}>
          <Ionicons name="information-circle-outline" size={22} color="#4B5563" />
          <View style={styles.rowTextContainer}>
            <Text style={styles.rowTitle}>DivvyUp</Text>
            <Text style={styles.rowSubtitle}>
              Version 1.0 · Class project for splitting group expenses.
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 16 },
  headerBlock: { paddingTop: 8, paddingBottom: 16 },
  header: { fontSize: 22, fontWeight: "700", color: "#111827" },
  subheader: { marginTop: 4, color: "#6B7280", fontSize: 14 },

  card: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  rowTextContainer: { marginLeft: 10, flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: "600", color: "#111827" },
  rowSubtitle: { fontSize: 13, color: "#6B7280", marginTop: 2 },
  dangerRow: {
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
});
