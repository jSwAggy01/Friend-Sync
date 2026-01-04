import { z } from 'zod';
import { insertEventSchema, insertAvailabilitySchema, events, availabilities } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  events: {
    create: {
      method: 'POST' as const,
      path: '/api/events',
      input: insertEventSchema,
      responses: {
        201: z.custom<typeof events.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/events/:id',
      responses: {
        200: z.custom<typeof events.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/events/:id',
      input: z.object({
        title: z.string().optional(),
        description: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof events.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/events/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    // Endpoints for availabilities
    addAvailability: {
      method: 'POST' as const,
      path: '/api/events/:id/availability',
      input: insertAvailabilitySchema.omit({ eventId: true }), // Event ID comes from URL
      responses: {
        201: z.custom<typeof availabilities.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    removeAvailability: {
      method: 'DELETE' as const,
      path: '/api/events/:id/availability/:availabilityId',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    listAvailabilities: {
      method: 'GET' as const,
      path: '/api/events/:id/availability',
      responses: {
        200: z.array(z.custom<typeof availabilities.$inferSelect>()),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/events/:id',
      input: insertEventSchema.partial(),
      responses: {
        200: z.custom<typeof events.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    deleteEvent: {
      method: 'DELETE' as const,
      path: '/api/events/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    removeAvailability: {
      method: 'DELETE' as const,
      path: '/api/events/:id/availability/:availabilityId',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE HELPERS
// ============================================
export type CreateEventInput = z.infer<typeof api.events.create.input>;
export type AddAvailabilityInput = z.infer<typeof api.events.addAvailability.input>;
export type EventResult = z.infer<typeof api.events.get.responses[200]>;
export type AvailabilityListResult = z.infer<typeof api.events.listAvailabilities.responses[200]>;
