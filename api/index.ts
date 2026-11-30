import type { IncomingMessage, ServerResponse } from 'http';
import { app, ensureStoreLoaded } from '../server/app.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await ensureStoreLoaded();
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
