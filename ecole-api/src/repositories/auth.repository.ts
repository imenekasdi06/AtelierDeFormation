import type { PrismaClient } from '@prisma/client';
import { toPrismaDelegateClient, type PrismaTransaction } from '../types/index.js';

/**
 * Data access layer for User and RefreshToken entities.
 * All Prisma queries for auth live exclusively here.
 */
export class AuthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findUserByEmail(email: string) {
    return this.prisma.user.findFirst({
      where: { email: email.toLowerCase(), deletedAt: null },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        role: true,
        firstName: true,
        lastName: true,
        isActive: true,
      },
    });
  }

  async findUserById(id: string) {
    return this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        isActive: true,
      },
    });
  }

  async createUser(
    data: { email: string; firstName: string; lastName: string; passwordHash: string; role: 'ADMIN' | 'TRAINER' },
    tx?: PrismaTransaction,
  ) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.user.create({
      data: {
        email: data.email.toLowerCase(),
        firstName: data.firstName,
        lastName: data.lastName,
        passwordHash: data.passwordHash,
        role: data.role,
      },
      select: { id: true, email: true },
    });
  }

  async createRefreshToken(
    data: { token: string; userId: string; expiresAt: Date },
    tx?: PrismaTransaction,
  ) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.refreshToken.create({ data });
  }

  async findRefreshToken(token: string) {
    return this.prisma.refreshToken.findUnique({
      where: { token },
      select: {
        id: true,
        token: true,
        userId: true,
        expiresAt: true,
      },
    });
  }

  async deleteRefreshToken(token: string, tx?: PrismaTransaction): Promise<void> {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    await client.refreshToken.delete({ where: { token } });
  }

  async deleteAllUserRefreshTokens(userId: string, tx?: PrismaTransaction): Promise<void> {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    await client.refreshToken.deleteMany({ where: { userId } });
  }

  async deleteExpiredRefreshTokens(): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }
}
