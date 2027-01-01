import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { Request } from 'express';

import { UserRole } from 'src/database/entities/user.entity';
import newResponse from 'src/utils/newResponse';
import { AuthUser } from './auth.types';
import { Roles } from './decorators/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { ResetUserPasswordDto } from './dto/reset-user-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('auth/users')
@Roles(UserRole.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async getUsers(
    @Query('q') query = '',
    @Query('p') page = 1,
    @Query('l') limit = 20,
  ) {
    const data = await this.usersService.getUsers(
      query,
      Number(page),
      Number(limit),
    );
    return newResponse(200, 'Users retrieved successfully', data);
  }

  @Post()
  async createUser(@Body() dto: CreateUserDto) {
    const data = await this.usersService.createUser(dto);
    return newResponse(201, 'User created successfully', data);
  }

  @Patch(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @Req() req: Request & { user: AuthUser },
  ) {
    const data = await this.usersService.updateUser(id, dto, req.user.id);
    return newResponse(200, 'User updated successfully', data);
  }

  @Patch(':id/password')
  async resetPassword(
    @Param('id') id: string,
    @Body() dto: ResetUserPasswordDto,
  ) {
    const data = await this.usersService.resetPassword(id, dto);
    return newResponse(200, 'Password reset successfully', data);
  }
}
