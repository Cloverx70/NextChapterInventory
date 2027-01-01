import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-jwt';
import * as cookie from 'cookie';

import { AuthService } from '../auth.service';
import { AUTH_COOKIE_NAME } from '../auth.constants';
import { JwtPayload } from '../auth.types';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    const secret = configService.get<string>('JWT_SECRET');
    if (!secret) throw new Error('JWT_SECRET is required');

    super({
      jwtFromRequest: (request: Request) => {
        const rawCookieHeader = request.headers.cookie;
        if (rawCookieHeader) {
          const parsedCookies = cookie.parse(rawCookieHeader);
          const cookieToken = parsedCookies[AUTH_COOKIE_NAME];
          if (cookieToken) return cookieToken;
        }

        const authorization = request.headers.authorization;
        if (authorization?.startsWith('Bearer ')) return authorization.slice(7);
        return null;
      },
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.authService.getUserById(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Authentication required');
    }
    return user;
  }
}
