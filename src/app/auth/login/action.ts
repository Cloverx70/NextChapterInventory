import { AxiosInstance } from "@/lib/constants";
import { handleError } from "@/lib/utils";
import type { AuthUser, LoginPayload } from "@/types/auth";

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export async function Login(payload: LoginPayload) {
  try {
    const res = await AxiosInstance.post<ApiResponse<{ user: AuthUser }>>(
      "/auth/login",
      payload,
      { withCredentials: true },
    );

    return res.data.data.user;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function GetCurrentUser() {
  try {
    const res = await AxiosInstance.get<ApiResponse<{ user: AuthUser }>>(
      "/auth/me",
      { withCredentials: true },
    );

    return res.data.data.user;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function Logout() {
  try {
    await AxiosInstance.post(
      "/auth/logout",
      {},
      { withCredentials: true },
    );

    return true;
  } catch (error) {
    handleError(error);
    throw error;
  }
}
