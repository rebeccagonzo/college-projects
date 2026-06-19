// app/screens/GroupsScreen.tsx
import React, { useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { GroupsStackParamList } from "../navigation/GroupsStack";
import { useGroups } from "../hooks/useGroups";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

type Nav = NativeStackNavigationProp<GroupsStackParamList, "GroupsHome">;

export default function GroupsScreen() {
  const navigation = useNavigation<Nav>();
  const { data: groups = [], isLoading, isError, refetch } = useGroups();

  const labels = useMemo(
    () => ({
      header: "Your Groups",
      sub: "Create or join a group to start splitting expenses",
      create: "Create Group",
      join: "Join Group",
      emptyTitle: "No groups yet",
      emptyBody: "Create or join one to get started.",
      loading: "Loading groups…",
      error: "Could not load groups. Tap to retry.",
    }),
    []
  );

  const handleCreateGroup = () => navigation.navigate("CreateGroup");
  const handleJoinGroup = () => navigation.navigate("JoinGroup");

  const renderGroupItem = ({ item }: { item: { id: string; name: string } }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => navigation.navigate("GroupDetail", { groupId: item.id })}
    >
      <View style={styles.cardLeft}>
        <Ionicons name="people-circle-outline" size={28} color="#2E3A59" />
        <Text style={styles.groupName}>{item.name}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#9AA3AF" />
    </TouchableOpacity>
  );

  const keyExtractor = (item: { id: string }) => item.id;

  const EmptyState = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyCard}>
        <MaterialCommunityIcons name="account-group-outline" size={36} color="#2E3A59" />
        <Text style={styles.emptyTitle}>{labels.emptyTitle}</Text>
        <Text style={styles.emptyText}>{labels.emptyBody}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container} testID="groups-screen">
      {/* Header */}
      <View style={styles.headerBlock}>
        <Text style={styles.header}>{labels.header}</Text>
        <Text style={styles.subheader}>{labels.sub}</Text>

        {/* Moved here ✅ */}
        <View style={styles.heroBtnRow}>
          <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={handleCreateGroup}>
            <Ionicons name="add-circle-outline" size={18} color="#fff" />
            <Text style={[styles.btnText, styles.btnTextPrimary]}>{labels.create}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={handleJoinGroup}>
            <Ionicons name="key-outline" size={18} color="#2E3A59" />
            <Text style={[styles.btnText, styles.btnTextGhost]}>{labels.join}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Body */}
      {isLoading ? (
        <View style={styles.centerWrap} testID="groups-loading">
          <ActivityIndicator />
          <Text style={styles.loadingText}>{labels.loading}</Text>
        </View>
      ) : isError ? (
        <TouchableOpacity style={styles.centerWrap} onPress={() => refetch()} testID="groups-error">
          <Text style={styles.errorText}>{labels.error}</Text>
        </TouchableOpacity>
      ) : (
        <FlatList
          data={groups}
          keyExtractor={keyExtractor}
          renderItem={renderGroupItem}
          contentContainerStyle={[
            styles.listContent,
            groups.length === 0 && styles.emptyListContainer,
          ]}
          ListEmptyComponent={<EmptyState />}
          testID="groups-list"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 16, paddingTop: 24 },

  // Header block
  headerBlock: { marginBottom: 14 },
  header: { fontSize: 24, fontWeight: "700", color: "#111" },
  subheader: { fontSize: 13, color: "#6B7280", marginTop: 4 },

  heroBtnRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },

  // Universal buttons
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  btnPrimary: { backgroundColor: "#111", borderColor: "#111" },
  btnGhost: { backgroundColor: "#fff", borderColor: "#E5E7EB" },
  btnText: { fontSize: 14, fontWeight: "700" },
  btnTextPrimary: { color: "#fff" },
  btnTextGhost: { color: "#2E3A59" },

  listContent: { paddingBottom: 20 },

  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F6F8FA",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  groupName: { fontSize: 16, fontWeight: "600", color: "#111" },

  emptyListContainer: { flexGrow: 1, justifyContent: "center" },
  emptyWrap: { alignItems: "center" },
  emptyCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    paddingVertical: 24,
    paddingHorizontal: 16,
    width: "100%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#111", marginTop: 8 },
  emptyText: { fontSize: 13, color: "#6B7280", textAlign: "center", marginTop: 4 },

  // Loading & Error
  centerWrap: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 8, fontSize: 12, color: "#666" },
  errorText: {
    fontSize: 14,
    color: "#B00020",
    textAlign: "center",
    paddingHorizontal: 16,
  },
});
