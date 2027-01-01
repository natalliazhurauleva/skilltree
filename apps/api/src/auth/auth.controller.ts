import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { User } from '@skilltree/domain';
import type { Request, Response } from 'express';
import type { Env } from '../config/env.js';
import { CurrentUser, Public } from './auth.decorators.js';
import { SignInDto, SignUpDto, UserDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { readSessionToken, SESSION_COOKIE, sessionCookieOptions } from './session-cookie.js';
import { SessionService } from './session.service.js';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  private readonly cookieOptions;

  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
    config: ConfigService<Env, true>,
  ) {
    const isProduction = config.get('NODE_ENV', { infer: true }) === 'production';
    this.cookieOptions = sessionCookieOptions(isProduction);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('sign-up')
  @ApiCreatedResponse({ type: UserDto })
  @ApiConflictResponse({ description: 'The email is already in use' })
  @ApiTooManyRequestsResponse()
  async signUp(
    @Body() body: SignUpDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<User> {
    const user = await this.auth.signUp(body);
    await this.startSession(user, response);
    return user;
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('sign-in')
  @HttpCode(200)
  @ApiOkResponse({ type: UserDto })
  @ApiUnauthorizedResponse({ description: 'Wrong email or password' })
  @ApiTooManyRequestsResponse()
  async signIn(
    @Body() body: SignInDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<User> {
    const user = await this.auth.signIn(body);
    await this.startSession(user, response);
    return user;
  }

  /** Public, so that signing out also works after the session has expired. */
  @Public()
  @Post('sign-out')
  @HttpCode(204)
  @ApiNoContentResponse()
  async signOut(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const token = readSessionToken(request);
    if (token) await this.sessions.revoke(token);
    response.clearCookie(SESSION_COOKIE, this.cookieOptions);
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOkResponse({ type: UserDto })
  @ApiUnauthorizedResponse({ description: 'No valid session' })
  me(@CurrentUser() user: User): User {
    return user;
  }

  private async startSession(user: User, response: Response): Promise<void> {
    const { token, expiresAt } = await this.sessions.create(user.id);
    response.cookie(SESSION_COOKIE, token, { ...this.cookieOptions, expires: expiresAt });
  }
}
