import argon2 from 'argon2';
import { randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { AppError } from '../utils/app-error.js';
import { maskEmail } from '../utils/mask-pii.js';
import type { AuthRepository } from '../repositories/auth.repository.js';
import type {
  LoginDto,
  AuthTokensResponse,
  MeResponse,
} from '../schemas/auth.schema.js';
import { env } from '../config/env.js';
import type { AuthUser } from '../types/index.js';

/**
 * Parses a duration string like "7d", "15m", "1h" into milliseconds.
 */
function parseDurationMs(duration: string): number {
  const match = /^(\d+)([smhd])$/.exec(duration);
  if (!match) throw new Error(`Invalid duration format: ${duration}`);
  const [, value, unit] = match;
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return parseInt(value!, 10) * (multipliers[unit!] ?? 0);
}

/**
 * Business logic for authentication.
 * Handles login, token refresh, logout, and user retrieval.
 */
export class AuthService {
  constructor(
    private readonly authRepo: AuthRepository,
    private readonly fastify: FastifyInstance,
  ) {}

  /**
   * Authenticates a user with email and password.
   * Returns access + refresh tokens on success.
   *
   * Security:
   * - Always takes constant time (argon2 timing)
   * - Never reveals whether email or password was wrong
   */
  async login(dto: LoginDto, ipAddress?: string): Promise<AuthTokensResponse> {
    const normalizedEmail = dto.email.toLowerCase();
    const user = await this.authRepo.findUserByEmail(normalizedEmail);

    // Constant-time failure: always verify even if user not found
    const dummyHash =
      '$argon2id$v=19$m=65536,t=3,p=4$invalidsalt$invalidsecret';
    const passwordToVerify = user?.passwordHash ?? dummyHash;

    let isValid = false;
    try {
      isValid = await argon2.verify(passwordToVerify, dto.password);
    } catch {
      isValid = false;
    }

    if (!user || !isValid) {
      this.fastify.log.warn(
        { email: maskEmail(normalizedEmail), ip: ipAddress },
        'Failed login attempt',
      );
      throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    if (!user.isActive) {
      throw new AppError('ACCOUNT_DISABLED', 'This account has been disabled. Please contact support.');
    }

    this.fastify.log.info(
      { userId: user.id, ip: ipAddress },
      'User logged in',
    );

    return this.generateTokens(user.id, user.role);
  }

  /**
   * Rotates a refresh token — issues a new access + refresh token pair
   * and revokes the old refresh token (one-time use pattern).
   */
  async refreshTokens(token: string): Promise<AuthTokensResponse> {
    const stored = await this.authRepo.findRefreshToken(token);

    if (!stored) {
      throw new AppError('REFRESH_TOKEN_INVALID', 'Refresh token is invalid or has been revoked.');
    }

    if (stored.expiresAt < new Date()) {
      // Clean up expired token
      await this.authRepo.deleteRefreshToken(token).catch(() => {});
      throw new AppError('REFRESH_TOKEN_EXPIRED', 'Refresh token has expired. Please log in again.');
    }

    const user = await this.authRepo.findUserById(stored.userId);
    if (!user || !user.isActive) {
      await this.authRepo.deleteRefreshToken(token).catch(() => {});
      throw new AppError('ACCOUNT_DISABLED', 'This account has been disabled.');
    }

    // Rotate: delete old, issue new
    await this.authRepo.deleteRefreshToken(token);

    return this.generateTokens(user.id, user.role);
  }

  /**
   * Logs out a user by revoking their refresh token.
   */
  async logout(token: string): Promise<void> {
    const stored = await this.authRepo.findRefreshToken(token);
    if (stored) {
      await this.authRepo.deleteRefreshToken(token);
    }
    // If not found, it's already revoked — silent success
  }

  /**
   * Returns the profile of the authenticated user.
   */
  async getMe(userId: string): Promise<MeResponse> {
    const user = await this.authRepo.findUserById(userId);
    if (!user) {
      throw new AppError('USER_NOT_FOUND', 'User not found.');
    }
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    };
  }

  /**
   * Generates an access token + refresh token pair and stores the refresh token.
   */
  private async generateTokens(
    userId: string,
    role: AuthUser['role'],
  ): Promise<AuthTokensResponse> {
    const accessToken = this.fastify.jwt.sign(
      { sub: userId, role },
      { expiresIn: env.JWT_ACCESS_EXPIRES_IN },
    );

    const refreshToken = randomUUID();
    const refreshExpiresMs = parseDurationMs(env.JWT_REFRESH_EXPIRES_IN);
    const expiresAt = new Date(Date.now() + refreshExpiresMs);

    await this.authRepo.createRefreshToken({
      token: refreshToken,
      userId,
      expiresAt,
    });

    // Access token expiry in seconds
    const expiresInMs = parseDurationMs(env.JWT_ACCESS_EXPIRES_IN);

    return {
      accessToken,
      refreshToken,
      expiresIn: Math.floor(expiresInMs / 1000),
    };
  }
}
