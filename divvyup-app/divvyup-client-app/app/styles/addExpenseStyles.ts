// app/styles/addExpenseStyles.ts
import { StyleSheet } from "react-native";

export const addExpenseStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16 },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
  label: { marginTop: 10, marginBottom: 4, fontWeight: "600" },
  input: {
    borderWidth: 1, borderColor: "#ddd", borderRadius: 12, padding: 12, marginBottom: 4,
  },
  error: { color: "#d00", marginBottom: 8 },
  selectorBox: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, padding: 8, marginBottom: 4 },
  selectorItem: { padding: 10, borderRadius: 10, marginBottom: 6 },
  selectorItemActive: { backgroundColor: "#eee" },
  selectorText: { fontSize: 14 },
  preview: { marginTop: 16 },
  previewTitle: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  previewBox: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, padding: 10 },
  muted: { color: "#777" },
  previewRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  previewName: { fontSize: 14 },
  previewAmount: { fontWeight: "600" },
  submitBtn: { marginTop: 18, backgroundColor: "#000", borderRadius: 14, paddingVertical: 14 },
  submitDisabled: { opacity: 0.6 },
  submitText: { color: "#fff", textAlign: "center", fontWeight: "700" },

  // Split-type toggle row
  splitToggleRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  sumLine: { marginTop: 4, fontWeight: "600" },
  sumLineOk: { color: "#1a7f37" },
  sumLineBad: { color: "#d1242f" },
});
