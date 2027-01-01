import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User, UserRole } from 'src/database/entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ResetUserPasswordDto } from './dto/reset-user-password.dto';
import { AuthService } from './auth.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly authService: AuthService,
  ) {}

  async getUsers(search = '', page = 1, limit = 20) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const trimmedSearch = search.trim();
    const qb = this.userRepo.createQueryBuilder('user');

    if (trimmedSearch) {
      qb.andWhere(
        new Brackets((where) => {
          where
            .where('user.firstname LIKE :search', { search: `%${trimmedSearch}%` })
            .orWhere('user.lastname LIKE :search', { search: `%${trimmedSearch}%` })
            .orWhere('user.username LIKE :search', { search: `%${trimmedSearch}%` })
            .orWhere('user.email LIKE :search', { search: `%${trimmedSearch}%` });
        }),
      );
    }

    qb.orderBy('user.createdAt', 'DESC')
      .skip((safePage - 1) * safeLimit)
      .take(safeLimit);

    const [users, total] = await qb.getManyAndCount();

    return {
      items: users.map((user) => this.authService.toAuthUser(user)),
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    };
  }

  async createUser(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim();

    if (await this.userRepo.findOne({ where: { email } })) {
      throw new BadRequestException('An account with this email already exists');
    }

    if (await this.userRepo.findOne({ where: { username } })) {
      throw new BadRequestException('This username is already in use');
    }

    const user = this.userRepo.create({
      firstname: dto.firstname.trim(),
      lastname: dto.lastname.trim(),
      username,
      email,
      password: await bcrypt.hash(dto.password, 12),
      birthdate: dto.birthdate ? new Date(dto.birthdate) : null,
      role: dto.role ?? UserRole.STAFF,
      isActive: true,
    });

    const saved = await this.userRepo.save(user);
    return this.authService.toAuthUser(saved);
  }

  async updateUser(id: string, dto: UpdateUserDto, actorId: string) {
    const user = await this.requireUser(id);

    if (dto.email && dto.email.trim().toLowerCase() !== user.email) {
      const email = dto.email.trim().toLowerCase();
      const duplicate = await this.userRepo.findOne({ where: { email } });
      if (duplicate && duplicate.id !== id) {
        throw new BadRequestException('An account with this email already exists');
      }
      user.email = email;
    }

    if (dto.username && dto.username.trim() !== user.username) {
      const username = dto.username.trim();
      const duplicate = await this.userRepo.findOne({ where: { username } });
      if (duplicate && duplicate.id !== id) {
        throw new BadRequestException('This username is already in use');
      }
      user.username = username;
    }

    if (dto.firstname !== undefined) user.firstname = dto.firstname.trim();
    if (dto.lastname !== undefined) user.lastname = dto.lastname.trim();
    if (dto.birthdate !== undefined) {
      user.birthdate = dto.birthdate ? new Date(dto.birthdate) : null;
    }

    if (dto.role !== undefined && dto.role !== user.role) {
      if (actorId === id && dto.role !== UserRole.ADMIN) {
        throw new BadRequestException('You cannot demote your own admin account');
      }
      if (user.role === UserRole.ADMIN && dto.role !== UserRole.ADMIN) {
        await this.assertAnotherActiveAdmin(id);
      }
      user.role = dto.role;
    }

    if (dto.isActive !== undefined && dto.isActive !== user.isActive) {
      if (actorId === id && dto.isActive === false) {
        throw new BadRequestException('You cannot deactivate your own account');
      }
      if (user.role === UserRole.ADMIN && dto.isActive === false) {
        await this.assertAnotherActiveAdmin(id);
      }
      user.isActive = dto.isActive;
      if (!dto.isActive) {
        user.loginAttempts = 0;
        user.isLocked = false;
        user.lockedUntil = null;
      }
    }

    const saved = await this.userRepo.save(user);
    return this.authService.toAuthUser(saved);
  }

  async resetPassword(id: string, dto: ResetUserPasswordDto) {
    const user = await this.requireUser(id);
    user.password = await bcrypt.hash(dto.password, 12);
    user.loginAttempts = 0;
    user.isLocked = false;
    user.lockedUntil = null;
    await this.userRepo.save(user);
    return { reset: true };
  }

  private async requireUser(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private async assertAnotherActiveAdmin(excludedId: string) {
    const count = await this.userRepo
      .createQueryBuilder('user')
      .where('user.role = :role', { role: UserRole.ADMIN })
      .andWhere('user.isActive = :active', { active: true })
      .andWhere('user.id != :excludedId', { excludedId })
      .getCount();

    if (count === 0) {
      throw new BadRequestException('At least one active administrator must remain');
    }
  }
}
