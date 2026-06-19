// app/hooks/useSettlements.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settlementsRepo } from "../data/settlementsRepo";
import type { UUID, Settlement } from "../types/domain";

const key = (groupId: UUID) => ["settlements", groupId] as const;

export function useSettlements(groupId: UUID) {
  return useQuery<Settlement[]>({
    queryKey: key(groupId),
    queryFn: async () => {
      const raw = await settlementsRepo.list(groupId); // { settlements: [...] }
      return raw.settlements;
    },
  });
}


export function useCreateSettlement(groupId: UUID) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      payer_id: UUID;
      payee_id: UUID;
      amount_cents: number;
    }) =>
      settlementsRepo.create({
        group_id: groupId,
        ...payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(groupId) });
    },
  });
}
