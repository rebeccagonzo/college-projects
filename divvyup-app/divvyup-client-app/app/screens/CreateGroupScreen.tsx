import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { GroupsStackParamList } from "../navigation/GroupsStack";
import { useCreateGroup } from "../hooks/useGroups";
import { useMemory } from "../data/inMemoryStore";


type Nav = NativeStackNavigationProp<GroupsStackParamList, "CreateGroup">;

export default function CreateGroupScreen() {
  const navigation = useNavigation<Nav>();

  // form state
  const [name, setName] = useState("");
  const [memberInput, setMemberInput] = useState("");
  const [memberNames, setMemberNames] = useState<string[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);

  // mutation
  const { mutateAsync: createGroup, isPending } = useCreateGroup();

  // ✅ get raw groups only
  const groups = useMemory((s) => s.groups);

  // ✅ derive allPeople with React memoization
  const allPeople = useMemo(() => {
    const pairs = groups
      .flatMap((g) => g.members ?? [])
      .map((m) => [m.name.trim().toLowerCase(), m.name.trim()] as const)
      .filter(([k, v]) => k.length > 0 && v.length > 0);
    return Array.from(new Map(pairs).values()); // unique, keep original casing
  }, [groups]);


  // --- NEW: compute suggestions based on input
  const suggestions = useMemo(() => {
    const q = memberInput.trim().toLowerCase();
    if (!q) return [];
    const chosen = new Set(memberNames.map((n) => n.toLowerCase()));
    return allPeople
      .filter((n) => n.toLowerCase().startsWith(q) && !chosen.has(n.toLowerCase()))
      .slice(0, 5);
  }, [memberInput, memberNames, allPeople]);

  const addMember = (nameToAdd?: string) => {
    const raw = (nameToAdd ?? memberInput).trim();
    if (!raw) return;

    const exists = memberNames.some((m) => m.toLowerCase() === raw.toLowerCase());
    if (exists) {
      setLocalError(`"${raw}" is already in the list.`);
      return;
    }
    setMemberNames((prev) => [...prev, raw]);
    setMemberInput("");
    setLocalError(null);
  };

  const removeMember = (nameToRemove: string) => {
    setMemberNames((prev) => prev.filter((m) => m !== nameToRemove));
  };

  const onSubmit = async () => {
    const trimmedGroup = name.trim();

    if (trimmedGroup.length < 2) {
      setLocalError("Group name must be at least 2 characters.");
      return;
    }
    if (memberNames.length < 2) {
      setLocalError("Please add at least 2 members for the demo.");
      return;
    }

    try {
      setLocalError(null);
      // const g = await createGroup(trimmedGroup, memberNames);
      // navigation.replace("GroupDetail", { groupId: g.id });
      const g = await createGroup(trimmedGroup, memberNames);
      // TEMP: just go back instead of opening GroupDetail
      navigation.goBack();

    } catch (e: any) {
      setLocalError(e?.message ?? "Failed to create group.");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: undefined })}
      style={styles.container}
      testID="create-group-screen"
    >
      <Text style={styles.header}>Create a Group</Text>

      <Text style={styles.label}>Group name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g., Roomies 1162"
        autoFocus
        autoCapitalize="words"
        returnKeyType="next"
        accessibilityLabel="Group name input"
        testID="create-group-name"
      />

      <View style={styles.divider} />

      <Text style={styles.label}>Members (demo — no friend check)</Text>

      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={memberInput}
          onChangeText={setMemberInput}
          placeholder="Add member name"
          returnKeyType="done"
          onSubmitEditing={() => addMember()}
          accessibilityLabel="Member name input"
        />
        <TouchableOpacity
          style={[styles.addBtn, !memberInput.trim() && styles.btnDisabled]}
          onPress={() => addMember()}
          disabled={!memberInput.trim()}
          accessibilityRole="button"
        >
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* --- NEW: suggestions dropdown --- */}
      {suggestions.length > 0 && (
        <View style={styles.suggestBox}>
          {suggestions.map((sug) => (
            <TouchableOpacity
              key={sug}
              style={styles.suggestRow}
              onPress={() => addMember(sug)}
              activeOpacity={0.8}
            >
              <Text style={styles.suggestText}>{sug}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {memberNames.length > 0 && (
        <FlatList
          data={memberNames}
          keyExtractor={(item) => item}
          style={{ marginTop: 8, maxHeight: 160 }}
          renderItem={({ item }) => (
            <View style={styles.memberRow}>
              <Text style={styles.memberName}>{item}</Text>
              <TouchableOpacity onPress={() => removeMember(item)} accessibilityRole="button">
                <Text style={styles.remove}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {localError ? <Text style={styles.errorText}>{localError}</Text> : null}

      <TouchableOpacity
        style={[styles.primaryBtn, isPending && styles.btnDisabled]}
        onPress={onSubmit}
        disabled={isPending}
        accessibilityRole="button"
        testID="create-group-submit"
        activeOpacity={0.7}
      >
        {isPending ? <ActivityIndicator /> : <Text style={styles.primaryBtnText}>Create</Text>}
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
    marginBottom: 8,
  },
  row: { flexDirection: "row", gap: 8, alignItems: "center" },
  addBtn: {
    backgroundColor: "#111827",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addBtnText: { color: "#fff", fontWeight: "600" },
  btnDisabled: { opacity: 0.6 },
  divider: { height: 12 },

  // Member list
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#EFEFEF",
    borderRadius: 8,
    marginBottom: 6,
    justifyContent: "space-between",
  },
  memberName: { fontSize: 15, color: "#111" },
  remove: { fontSize: 16, color: "#9CA3AF", paddingHorizontal: 8 },

  // Suggestions dropdown
  suggestBox: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  suggestRow: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  suggestText: { fontSize: 14, color: "#111" },

  // Buttons
  primaryBtn: {
    backgroundColor: "#111827",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 8,
  },
  primaryBtnText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  secondaryBtn: { paddingVertical: 12, alignItems: "center" },
  secondaryBtnText: { color: "#111827", fontWeight: "500", fontSize: 15 },

  errorText: { color: "#B00020", marginTop: 6, marginBottom: 8 },
});
