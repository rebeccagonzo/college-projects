// app/styles/homeStyles.ts
import { StyleSheet } from "react-native";

export const homeStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 28 },

  headerBlock: { marginBottom: 14 },
  header: { fontSize: 22, fontWeight: "700", color: "#111" },
  subheader: { fontSize: 12, color: "#6B7280", marginTop: 2 },

  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  btnPrimary: { backgroundColor: "#111", borderColor: "#111" },
  btnGhost: { backgroundColor: "#fff", borderColor: "#E5E7EB" },
  btnText: { fontSize: 14, fontWeight: "700" },
  btnTextPrimary: { color: "#fff" },
  btnTextGhost: { color: "#2E3A59" },

  kpiCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 14,
  },
  kpiLabel: { fontSize: 12, color: "#6B7280" },
  kpiValue: { fontSize: 22, fontWeight: "800", color: "#111", marginTop: 4 },

  sectionCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#111" },
  muted: { color: "#6B7280", fontSize: 13 },

  chartLegendRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  legendPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  legendDot: { width: 8, height: 8, borderRadius: 9999 },
  legendText: { fontSize: 12, color: "#111" },

  activityItem: {
    backgroundColor: "#F6F8FA",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activityLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  activityTitle: { fontSize: 14, fontWeight: "600", color: "#111" },
  activityMeta: { fontSize: 11, color: "#6B7280" },
  activityAmount: { fontSize: 14, fontWeight: "700", color: "#2E3A59" },
});
