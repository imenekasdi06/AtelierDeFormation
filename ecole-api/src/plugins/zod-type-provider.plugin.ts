import fp from 'fastify-plugin';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import type { FastifyInstance } from 'fastify';

/**
 * Registers the Zod type provider for Fastify.
 * This enables schema validation directly in route definitions using Zod schemas.
 *
 * Usage in routes:
 * ```typescript
 * fastify.withTypeProvider<ZodTypeProvider>().post('/', {
 *   schema: { body: createCourseSchema },
 * }, handler);
 * ```
 */
export const zodTypeProviderPlugin = fp(async (fastify: FastifyInstance) => {
  fastify.setValidatorCompiler(validatorCompiler);
  fastify.setSerializerCompiler(serializerCompiler);
});
