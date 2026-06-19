// app/hooks/useGroups.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { groupsRepo } from "../data/groupsRepo";
import type { Group } from "../types/domain";

export function useGroups() {
  return useQuery({
    queryKey: ["groups"],
    queryFn: () => groupsRepo.listMyGroups(),
  });
}

export function useCreateGroup() {
  const qc = useQueryClient();

  const baseMutation = useMutation({
    // Internal mutation accepts a single payload object
    mutationFn: (payload: { name: string; memberNames?: string[] }) =>
      groupsRepo.createGroup(payload.name, payload.memberNames ?? []),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["groups"] }),
  });

  // Expose a friendlier two-arg signature for your screens
  const mutateAsync = async (name: string, memberNames: string[] = []): Promise<Group> => {
    const result = await baseMutation.mutateAsync({ name, memberNames });
    return result as Group;
  };

  return {
    mutateAsync,
    isPending: baseMutation.isPending,
  };
}

export function useJoinGroup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (inviteCode: string) => groupsRepo.joinByCode(inviteCode),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["groups"] }),
  });
}
