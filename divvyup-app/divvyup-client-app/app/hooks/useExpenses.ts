// app/hooks/useExpenses.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { expensesRepo } from "../data/expensesRepo";
import type {
  UUID,
  ExpensesWithSplits,
  CreateExpenseInput,
  CreateExpenseInputEqual,
  CreateExpenseInputPercent,
  CreateExpenseInputCustom,
} from "../types/domain";

// Query key helper
const key = (groupId: UUID) => ["expenses", groupId] as const;

/**
 * Fetch expenses + splits for a group
 */
export function useExpenses(groupId: UUID) {
  return useQuery<ExpensesWithSplits>({
    queryKey: key(groupId),
    queryFn: () => expensesRepo.listByGroup(groupId),
  });
}

/**
 * Generic create (accepts any split mode payload)
 */
export function useCreateExpense(groupId: UUID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateExpenseInput) => expensesRepo.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(groupId) });
    },
  });
}

/**
 * Equal split create
 */
export function useCreateExpenseEqual(groupId: UUID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateExpenseInputEqual) => expensesRepo.createEqual(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(groupId) });
    },
  });
}

/**
 * Percent split create
 */
export function useCreateExpensePercent(groupId: UUID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateExpenseInputPercent) => expensesRepo.createPercent(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(groupId) });
    },
  });
}

/**
 * Custom shares create
 */
export function useCreateExpenseCustom(groupId: UUID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateExpenseInputCustom) => expensesRepo.createCustom(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(groupId) });
    },
  });
}
