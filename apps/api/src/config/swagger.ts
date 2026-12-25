import { env } from './env';

export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Namaste Hiking Trek API',
    version: env.APP_VERSION,
    description:
      'Production REST API for the Namaste Hiking Trek public website and custom administrative CMS.',
  },
  servers: [
    {
      url: `${env.API_ORIGIN}/api/v1`,
      description: `${env.NODE_ENV} server`,
    },
  ],
  tags: [
    { name: 'System', description: 'Health, readiness, and API metadata' },
    { name: 'Public', description: 'Published content endpoints for the public website' },
    { name: 'Submissions', description: 'Rate-limited public inquiry and booking request submission' },
    { name: 'Admin Auth', description: 'Server-side session authentication and RBAC' },
    { name: 'Admin CMS', description: 'Protected administrative content and CRM management' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Liveness health check',
        responses: {
          '200': { description: 'API process is healthy' },
        },
      },
    },
    '/health/ready': {
      get: {
        tags: ['System'],
        summary: 'Readiness check (database and dependencies)',
        responses: {
          '200': { description: 'API is ready to serve traffic' },
          '503': { description: 'Dependency unavailable' },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      SessionCookie: {
        type: 'apiKey',
        in: 'cookie',
        name: env.COOKIE_NAME,
      },
      CsrfHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'X-CSRF-Token',
      },
    },
  },
};
