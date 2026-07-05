import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { AuthService } from '../services/auth.service.js';
import type { LoginDto, RefreshTokenDto } from '../schemas/auth.schema.js';

/**
 * HTTP handler layer for authentication.
 * Extracts request data, calls the service, maps the response.
 * No business logic here.
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  login = async (
    request: FastifyRequest<{ Body: LoginDto }>,
    reply: FastifyReply,
  ) => {
    const tokens = await this.authService.login(request.body, request.ip);
    return reply.status(200).send(ApiResponse.success(tokens));
  };

  refresh = async (
    request: FastifyRequest<{ Body: RefreshTokenDto }>,
    reply: FastifyReply,
  ) => {
    const tokens = await this.authService.refreshTokens(request.body.refreshToken);
    return reply.status(200).send(ApiResponse.success(tokens));
  };

  logout = async (
    request: FastifyRequest<{ Body: RefreshTokenDto }>,
    reply: FastifyReply,
  ) => {
    await this.authService.logout(request.body.refreshToken);
    return reply.status(204).send();
  };

  me = async (request: FastifyRequest, reply: FastifyReply) => {
    const user = await this.authService.getMe(request.user.id);
    return reply.status(200).send(ApiResponse.success(user));
  };
}
