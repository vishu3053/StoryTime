import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  deleteChild,
  fetchChildren,
  fetchParentProfile,
  giveConsent,
  saveChild,
} from '@/services/profiles';
import { useAppStore } from '@/store/app';
import { useSession } from '@/store/session';

export function useParentProfile() {
  const userId = useSession((state) => state.userId);
  return useQuery({
    queryKey: ['parent', userId],
    queryFn: fetchParentProfile,
    enabled: Boolean(userId),
  });
}

export function useChildren() {
  const userId = useSession((state) => state.userId);
  return useQuery({
    queryKey: ['children', userId],
    queryFn: fetchChildren,
    enabled: Boolean(userId),
  });
}

/** The child who is listening now, or undefined when none is chosen. */
export function useSelectedChild() {
  const children = useChildren();
  const selectedId = useAppStore((state) => state.selectedChildId);
  return {
    isPending: children.isPending,
    child: children.data?.find(({ id }) => id === selectedId),
  };
}

/** A change that reloads the given list from Supabase once it is saved. */
function useChange(action, listToReload) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [listToReload] }),
  });
}

export const useGiveConsent = () => useChange(giveConsent, 'parent');
export const useSaveChild = () => useChange(saveChild, 'children');
export const useDeleteChild = () => useChange(deleteChild, 'children');
