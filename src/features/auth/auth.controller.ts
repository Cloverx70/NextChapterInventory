import { Body, Controller, Get, Patch, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import * as cookie from 'cookie';

import { AuthService } from './auth.service';
import { AUTH_COOKIE_MAX_AGE_SECONDS, AUTH_COOKIE_NAME } from './auth.constants';
import { AuthUser } from './auth.types';
import { ChangePasswordDto } from './dto/change-password.dto';
import { Public } from './decorators/public.decorator';
import { LocalGuard } from './guards/local.guard';
import newResponse from 'src/utils/newResponse';

type LoginRequest = Request & { user: AuthUser };

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(LocalGuard)
  @Post('login')
  async login(@Req() req: LoginRequest, @Res() res: Response) {
    const user = req.user;
    const token = this.authService.createAccessToken(user);

    res.setHeader(
      'Set-Cookie',
      cookie.serialize(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: AUTH_COOKIE_MAX_AGE_SECONDS,
        path: '/',
      }),
    );

    return res.status(200).json(newResponse(200, 'Logged in successfully', { user }));
  }

  @Get('me')
  async me(@Req() req: Request & { user: AuthUser }) {
    return newResponse(200, 'Authenticated user retrieved successfully', { user: req.user });
  }

  @Public()
  @Post('logout')
  async logout(@Res() res: Response) {
    res.setHeader(
      'Set-Cookie',
      cookie.serialize(AUTH_COOKIE_NAME, '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        expires: new Date(0),
        maxAge: 0,
        path: '/',
      }),
    );

    return res.status(200).json(newResponse(200, 'Logged out successfully'));
  }

  @Patch('change-password')
  async changePassword(
    @Req() req: Request & { user: AuthUser },
    @Body() dto: ChangePasswordDto,
  ) {
    const data = await this.authService.changePassword(req.user.id, dto);
    return newResponse(200, 'Password changed successfully', data);
  }
}
