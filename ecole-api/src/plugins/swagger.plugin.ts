import fp from 'fastify-plugin';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import type { FastifyInstance } from 'fastify';
import { env } from '../config/env.js';

/**
 * Registers Swagger / OpenAPI documentation.
 * Only available in development and staging — disabled in production.
 *
 * Access at: /documentation (SwaggerUI) or /documentation/json (OpenAPI spec)
 */
export const swaggerPlugin = fp(async (fastify: FastifyInstance) => {
  if (env.IS_PRODUCTION) return;

  await fastify.register(fastifySwagger, {
    openapi: {
      openapi: '3.0.3',
      info: {
        title: 'Lady Academy Platform API',
        description:
          'REST API for the Lady Academy multilingual training management platform.',
        version: '1.0.0',
        contact: {
          name: 'Lady Academy Dev Team',
        },
      },
      servers: [
        {
          url: env.API_URL,
          description: 'Current server',
        },
      ],
      components: {
        securitySchemes: {
          BearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'JWT access token. Obtain from POST /api/v1/auth/login',
          },
        },
      },
      tags: [
        { name: 'Auth', description: 'Authentication and session management' },
        { name: 'Categories', description: 'Course category management' },
        { name: 'Courses', description: 'Course content management' },
        { name: 'Sessions', description: 'Session scheduling' },
        { name: 'Groups', description: 'Student group management' },
        { name: 'Trainers', description: 'Trainer profile management' },
        { name: 'Applications', description: 'Student enrollment applications' },
        { name: 'Contact', description: 'Contact form submissions' },
      ],
    },
  });

  await fastify.register(fastifySwaggerUi, {
    routePrefix: '/documentation',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
      persistAuthorization: true,
    },
    staticCSP: false,
    transformStaticCSP: (header) => header,
    logLevel: 'silent',
  });
});
