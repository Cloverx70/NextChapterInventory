import { UserRole } from 'src/database/entities/user.entity';

export interface AuthUser {
  id: string;
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  birthdate: Date | null;
  role: UserRole;
  isActive: boolean;
  isLocked: boolean;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface JwtPayload {
  sub: string;
  role: UserRole;
}
