// app/screens/JoinGroupScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { GroupsStackParamList } from "../navigation/GroupsStack";
import { useJoinGroup } from "../hooks/useGroups";

type Nav = NativeStackNavigationProp<GroupsStackParamList, "JoinGroup">;

export default function JoinGroupScreen() {
  const navigation = useNavigation<Nav>();

  // local state
  const [code, setCode] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  // React Query mutation hook for joining a group (Supabase-backed)
  const { mutateAsync: joinByCode, isPending } = useJoinGroup();

  const onSubmit = async () => {
    // Normalize to lowercase since your invite codes are lowercase in Supabase
    const trimmed = code.trim().toLowerCase();

    if (trimmed.length < 4) {
      setLocalError("Enter a valid invite code.");
      return;
    }

    try {
      setLocalError(null);
      const g = await joinByCode(trimmed); // Supabase lookup + join
      navigation.replace("GroupDetail", { groupId: g.id });
    } catch (e: any) {
      setLocalError(e?.message ?? "That code does not match any group.");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: undefined })}
      style={styles.container}
      testID="join-group-screen"
    >
      <Text style={styles.header}>Join a Group</Text>

      <Text style={styles.label}>Invite code</Text>
      <TextInput
        style={styles.input}
        value={code}
        onChangeText={setCode}            // ✅ allow lowercase input
        placeholder="e.g., abcd1234"
        autoCapitalize="none"             // ✅ don't force uppercase
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={onSubmit}
        accessibilityLabel="Invite code input"
        testID="join-group-code"
      />

      {localError ? <Text style={styles.errorText}>{localError}</Text> : null}

      <TouchableOpacity
        style={[styles.primaryBtn, isPending && styles.btnDisabled]}
        onPress={onSubmit}
        disabled={isPending}
        accessibilityRole="button"
        accessibilityLabel="Join group"
        testID="join-group-submit"
        activeOpacity={0.7}
      >
        {isPending ? <ActivityIndicator /> : <Text style={styles.primaryBtnText}>Join</Text>}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryBtn}
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Text style={styles.secondaryBtnText}>Cancel</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  header: { fontSize: 22, fontWeight: "700", marginBottom: 16 },
  label: { fontSize: 14, color: "#333", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#DADADA",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    letterSpacing: 1,
    marginBottom: 8,
  },
  errorText: { color: "#B00020", marginTop: 4, marginBottom: 8 },
  primaryBtn: {
    backgroundColor: "#111827",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 8,
  },
  btnDisabled: { opacity: 0.7 },
  primaryBtnText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  secondaryBtn: { paddingVertical: 12, alignItems: "center" },
  secondaryBtnText: { color: "#111827", fontWeight: "500", fontSize: 15 },
});
