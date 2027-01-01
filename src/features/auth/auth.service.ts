import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User, UserRole } from 'src/database/entities/user.entity';
import { LOGIN_LOCK_MINUTES, MAX_LOGIN_ATTEMPTS } from './auth.constants';
import { AuthUser } from './auth.types';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async validateCredentials(
    email: string,
    password: string,
  ): Promise<AuthUser> {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('LOWER(user.email) = :email', { email: normalizedEmail })
      .getOne();

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.releaseExpiredLock(user);

    if (user.isLocked && user.lockedUntil && user.lockedUntil > new Date()) {
      const seconds = Math.max(
        1,
        Math.ceil((user.lockedUntil.getTime() - Date.now()) / 1000),
      );

      throw new HttpException(
        `Too many login attempts. Try again in ${seconds} seconds.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      await this.recordFailedLogin(user);
      throw new UnauthorizedException('Invalid email or password');
    }

    user.loginAttempts = 0;
    user.isLocked = false;
    user.lockedUntil = null;
    user.lastLoginAt = new Date();
    await this.userRepo.save(user);

    return this.toAuthUser(user);
  }

  createAccessToken(user: AuthUser) {
    return this.jwtService.sign({ sub: user.id, role: user.role });
  }

  async getUserById(id: string): Promise<AuthUser | null> {
    const user = await this.userRepo.findOne({ where: { id } });
    return user ? this.toAuthUser(user) : null;
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.id = :id', { id: userId })
      .getOne();

    if (!user) throw new UnauthorizedException('Authentication required');

    const validCurrentPassword = await bcrypt.compare(
      dto.currentPassword,
      user.password,
    );

    if (!validCurrentPassword) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.password = await bcrypt.hash(dto.newPassword, 12);
    user.loginAttempts = 0;
    user.isLocked = false;
    user.lockedUntil = null;
    await this.userRepo.save(user);

    return { changed: true };
  }

  private async releaseExpiredLock(user: User) {
    if (!user.isLocked || !user.lockedUntil) return;

    if (user.lockedUntil <= new Date()) {
      user.isLocked = false;
      user.lockedUntil = null;
      user.loginAttempts = 0;
      await this.userRepo.save(user);
    }
  }

  private async recordFailedLogin(user: User) {
    user.loginAttempts += 1;

    if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
      const lockedUntil = new Date();
      lockedUntil.setMinutes(lockedUntil.getMinutes() + LOGIN_LOCK_MINUTES);
      user.isLocked = true;
      user.lockedUntil = lockedUntil;
    }

    await this.userRepo.save(user);
  }

  toAuthUser(user: User): AuthUser {
    return {
      id: user.id,
      firstname: user.firstname,
      lastname: user.lastname,
      username: user.username,
      email: user.email,
      birthdate: user.birthdate,
      role: user.role,
      isActive: user.isActive,
      isLocked: user.isLocked,
      lockedUntil: user.lockedUntil,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
