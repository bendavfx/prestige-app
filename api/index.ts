import type { IncomingMessage, ServerResponse } from 'http';
import { app, ensureStoreLoaded } from '../server/app.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const rawUrl = req.url || '/';
    const parsed = new URL(rawUrl, 'http://localhost');
    const pathParam = parsed.searchParams.get('__path');
    if (pathParam !== null) {
      parsed.searchParams.delete('__path');
      const qs = parsed.searchParams.toString();
      const cleanPath = pathParam.replace(/^\/+/, '');
      req.url = `/api/${cleanPath}${qs ? `?${qs}` : ''}`;
    } else if (!rawUrl.startsWith('/api/')) {
      req.url = `/api${rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`}`;
    }
  } catch {
    // Keep original req.url if URL parsing fails
  }

  await ensureStoreLoaded();
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
