import * as z from 'zod';
import { VALIDATION } from '../config/validation.js';

// ─── Login ────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z
    .string()
    .email('Must be a valid email address.')
    .max(VALIDATION.EMAIL.MAX),
  password: z
    .string()
    .min(1, 'Password is required.')
    .max(VALIDATION.PASSWORD.MAX),
});

export type LoginDto = z.infer<typeof loginSchema>;

// ─── Refresh Token ────────────────────────────────────────────

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required.'),
});

export type RefreshTokenDto = z.infer<typeof refreshTokenSchema>;

// ─── Response Types ───────────────────────────────────────────

export interface AuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface MeResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}
