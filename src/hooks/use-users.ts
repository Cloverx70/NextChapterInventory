"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreateUser, GetUsers, ResetUserPassword, UpdateUser } from "@/app/(root)/users/action";
import type { CreateUserPayload, UpdateUserPayload } from "@/types/auth";
import { authKeys } from "./use-auth";

const USERS_KEY = ["users"] as const;

export function useUsers(search = "", page = 1, limit = 20) {
  return useQuery({
    queryKey: [...USERS_KEY, search, page, limit],
    queryFn: () => GetUsers(search, page, limit),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateUserPayload) => CreateUser(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: USERS_KEY }),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) => UpdateUser(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: USERS_KEY }),
        queryClient.invalidateQueries({ queryKey: authKeys.me }),
      ]);
    },
  });
}

export function useResetUserPassword() {
  return useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) => ResetUserPassword(id, password),
  });
}
