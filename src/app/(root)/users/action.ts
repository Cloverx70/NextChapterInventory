import { AxiosInstance } from "@/lib/constants";
import { handleError } from "@/lib/utils";
import type { AuthUser, CreateUserPayload, PaginatedUsers, UpdateUserPayload } from "@/types/auth";

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export async function GetUsers(search = "", page = 1, limit = 20) {
  try {
    const res = await AxiosInstance.get<ApiResponse<PaginatedUsers>>("/auth/users", {
      params: { q: search || undefined, p: page, l: limit },
      withCredentials: true,
    });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function CreateUser(payload: CreateUserPayload) {
  try {
    const res = await AxiosInstance.post<ApiResponse<AuthUser>>("/auth/users", payload, {
      withCredentials: true,
    });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function UpdateUser(id: string, payload: UpdateUserPayload) {
  try {
    const res = await AxiosInstance.patch<ApiResponse<AuthUser>>(`/auth/users/${id}`, payload, {
      withCredentials: true,
    });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function ResetUserPassword(id: string, password: string) {
  try {
    const res = await AxiosInstance.patch<ApiResponse<{ reset: true }>>(
      `/auth/users/${id}/password`,
      { password },
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}
