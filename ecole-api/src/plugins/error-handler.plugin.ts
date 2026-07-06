import type { FastifyInstance, FastifyRequest, FastifyReply, FastifyError } from 'fastify';
import { AppError } from '../utils/app-error.js';
import { ZodError } from 'zod';

/**
 * Registers the global error handler.
 *
 * Handles:
 * 1. AppError → returns the typed error code and message
 * 2. ZodError (from Zod schemas outside route validation) → 400 VALIDATION_ERROR
 * 3. Fastify validation errors (from route schema) → 400 VALIDATION_ERROR
 * 4. Unknown errors → 500 INTERNAL_SERVER_ERROR (never expose internals)
 *
 * Security:
 * - Stack traces are NEVER sent to clients
 * - Prisma/SQL error messages are NEVER sent to clients
 */
export function registerErrorHandler(fastify: FastifyInstance): void {
  fastify.setErrorHandler(
    (error: FastifyError | AppError | ZodError | Error, request: FastifyRequest, reply: FastifyReply) => {
      const requestId = request.id;

      // ── 1. Known application error ────────────────────────────────────────
      if (error instanceof AppError) {
        fastify.log.warn(
          { requestId, code: error.code, statusCode: error.statusCode, url: request.url },
          `AppError: ${error.message}`,
        );

        return reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            ...(error.details && { details: error.details }),
          },
        });
      }

      // ── 2. Fastify schema validation error (from zod type provider) ───────
      if ((error as FastifyError).validation) {
        const fastifyErr = error as FastifyError;
        const details: Record<string, string> = {};

        if (fastifyErr.validation) {
          for (const v of fastifyErr.validation) {
            const params = v.params as { missingProperty?: string } | undefined;
            const field = v.instancePath?.replace(/^\//, '') || params?.missingProperty || 'unknown';
            details[field] = v.message ?? 'Invalid value';
          }
        }

        fastify.log.info(
          { requestId, url: request.url, validationErrors: fastifyErr.validation },
          'Validation error',
        );

        return reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed.',
            details,
          },
        });
      }

      // ── 3. Zod error thrown manually in services ──────────────────────────
      if (error instanceof ZodError) {
        const details: Record<string, string> = {};
        for (const issue of error.issues) {
          const field = issue.path.join('.') || 'unknown';
          details[field] = issue.message;
        }

        fastify.log.info({ requestId, url: request.url }, 'ZodError caught in handler');

        return reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed.',
            details,
          },
        });
      }

      // ── 4. Rate limit error (from @fastify/rate-limit) ────────────────────
      if ((error as FastifyError).statusCode === 429) {
        return reply.status(429).send({
          success: false,
          error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Too many requests. Please try again later.',
          },
        });
      }

      // ── 5. Unexpected / unhandled error ───────────────────────────────────
      // Log full details internally but NEVER expose to client
      fastify.log.error(
        {
          requestId,
          url: request.url,
          method: request.method,
          err: {
            name: error.name,
            message: error.message,
            stack: error.stack,
          },
        },
        'Unhandled error',
      );

      return reply.status(500).send({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'An unexpected error occurred. Please try again later.',
        },
      });
    },
  );
}
