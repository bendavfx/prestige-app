import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import {
  app,
  ensureStoreLoaded,
  getAuthUserByToken,
  getStorageMode,
  getStore,
  processInvestmentAccruals,
  saveStore,
  setRealtimeHooks,
  updateHttpTypingStatus,
  type ChatMessageRecord,
  type WithdrawalRequestRecord,
} from './server/app.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const userSockets = new Map<string, Set<WebSocket>>();
const adminSockets = new Set<WebSocket>();

function sendWsPayload(ws: WebSocket, data: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcastToUser(userId: string, data: unknown) {
  const set = userSockets.get(userId);
  if (!set) return;
  for (const ws of set) {
    sendWsPayload(ws, data);
  }
}

function broadcastToAdmins(data: unknown) {
  for (const ws of adminSockets) {
    sendWsPayload(ws, data);
  }
}

function broadcastChatMessage(record: ChatMessageRecord) {
  const event = { type: 'chat:message', payload: record };
  broadcastToUser(record.userId, event);
  broadcastToAdmins(event);
}

function broadcastTypingStatus(payload: {
  userId: string;
  userName: string;
  sender: 'user' | 'admin';
  isTyping: boolean;
}) {
  const event = { type: 'chat:typing', payload };
  if (payload.sender === 'user') {
    broadcastToAdmins(event);
  } else {
    broadcastToUser(payload.userId, event);
  }
}

function broadcastWithdrawalEvent(
  type: 'withdrawal:created' | 'withdrawal:updated',
  record: WithdrawalRequestRecord
) {
  const event = { type, payload: record };
  broadcastToUser(record.userId, event);
  broadcastToAdmins(event);
}

function broadcastUserEvent(
  type: 'user:registered' | 'user:updated' | 'user:deleted',
  payload: unknown
) {
  const event = { type, payload };
  broadcastToAdmins(event);
  if (
    type === 'user:updated' &&
    payload &&
    typeof payload === 'object' &&
    'id' in payload &&
    typeof (payload as { id?: unknown }).id === 'string'
  ) {
    broadcastToUser((payload as { id: string }).id, event);
  }
}

setRealtimeHooks({
  broadcastToUser,
  broadcastChatMessage,
  broadcastTypingStatus,
  broadcastWithdrawalEvent,
  broadcastUserEvent,
});

function attachWebSocketServer(httpServer: http.Server) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', async (ws, req) => {
    try {
      await ensureStoreLoaded();
      const reqUrl = new URL(req.url || '/ws', `http://${req.headers.host || 'localhost'}`);
      const token = reqUrl.searchParams.get('token') || '';
      const user = getAuthUserByToken(token);

      if (!user) {
        ws.close(4001, 'Unauthorized');
        return;
      }

      if (!userSockets.has(user.id)) userSockets.set(user.id, new Set());
      userSockets.get(user.id)!.add(ws);
      if (user.isAdmin) {
        adminSockets.add(ws);
      }

      sendWsPayload(ws, {
        type: 'ws:ready',
        payload: { userId: user.id, isAdmin: user.isAdmin },
      });

      ws.on('message', async (raw) => {
        try {
          const parsed = JSON.parse(String(raw || '{}'));
          if (parsed?.type === 'ping') {
            sendWsPayload(ws, { type: 'pong' });
            return;
          }
          await ensureStoreLoaded();
          const store = getStore();

          if (parsed?.type === 'chat:send') {
            const text = String(parsed.message || '').trim();
            if (!text) return;
            const record: ChatMessageRecord = {
              id: `chat-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
              userId: user.id,
              user_name: user.name,
              user_email: user.email,
              sender: 'user',
              message: text,
              created_at: new Date().toISOString(),
            };
            store.chats.push(record);
            await saveStore(store);
            updateHttpTypingStatus(user.id, user.name, 'user', false);
            broadcastTypingStatus({
              userId: user.id,
              userName: user.name,
              sender: 'user',
              isTyping: false,
            });
            broadcastChatMessage(record);
          } else if (parsed?.type === 'chat:admin_reply' && user.isAdmin) {
            const targetId = String(parsed.userId || '');
            const text = String(parsed.message || '').trim();
            const target = store.users.find((u) => u.id === targetId);
            if (!target || !text) return;
            const record: ChatMessageRecord = {
              id: `chat-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
              userId: target.id,
              user_name: target.name,
              user_email: target.email,
              sender: 'admin',
              message: text,
              created_at: new Date().toISOString(),
            };
            store.chats.push(record);
            await saveStore(store);
            updateHttpTypingStatus(target.id, user.name, 'admin', false);
            broadcastTypingStatus({
              userId: target.id,
              userName: user.name,
              sender: 'admin',
              isTyping: false,
            });
            broadcastChatMessage(record);
          } else if (parsed?.type === 'chat:typing') {
            const isTyping = Boolean(parsed.isTyping);
            if (user.isAdmin && parsed.userId) {
              const targetId = String(parsed.userId);
              updateHttpTypingStatus(targetId, user.name, 'admin', isTyping);
              broadcastTypingStatus({
                userId: targetId,
                userName: user.name,
                sender: 'admin',
                isTyping,
              });
            } else {
              updateHttpTypingStatus(user.id, user.name, 'user', isTyping);
              broadcastTypingStatus({
                userId: user.id,
                userName: user.name,
                sender: 'user',
                isTyping,
              });
            }
          }
        } catch {
          // ignore malformed WS frames
        }
      });

      ws.on('close', () => {
        const set = userSockets.get(user.id);
        if (set) {
          set.delete(ws);
          if (set.size === 0) {
            userSockets.delete(user.id);
            if (!user.isAdmin) {
              updateHttpTypingStatus(user.id, user.name, 'user', false);
              broadcastTypingStatus({
                userId: user.id,
                userName: user.name,
                sender: 'user',
                isTyping: false,
              });
            }
          }
        }
        adminSockets.delete(ws);
      });
    } catch {
      ws.close();
    }
  });
}

async function startServer() {
  await ensureStoreLoaded();
  await processInvestmentAccruals();

  setInterval(() => {
    processInvestmentAccruals().catch((err) => {
      console.warn('Investment accrual check skipped:', err);
    });
  }, 60_000);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  attachWebSocketServer(httpServer);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Security Finance Bank of New York running at http://0.0.0.0:${PORT} (storage: ${getStorageMode()})`
    );
  });
}

startServer();
