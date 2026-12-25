import { z } from 'zod';

export const renderHtmlBodySchema = z.object({
  entityType: z.enum(['trek', 'tour', 'blog', 'page']),
  entityId: z.string().uuid(),
  writeToDisk: z.boolean().optional().default(false),
});
