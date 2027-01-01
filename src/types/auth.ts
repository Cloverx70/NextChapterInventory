export type UserRole = "admin" | "staff";

export interface AuthUser {
  id: string;
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  birthdate: string | null;
  role: UserRole;
  isActive: boolean;
  isLocked: boolean;
  lockedUntil: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CreateUserPayload {
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  password: string;
  birthdate?: string;
  role?: UserRole;
}

export interface UpdateUserPayload {
  firstname?: string;
  lastname?: string;
  username?: string;
  email?: string;
  birthdate?: string | null;
  role?: UserRole;
  isActive?: boolean;
}

export interface PaginatedUsers {
  items: AuthUser[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
