import http from 'http';
import path from 'path';
import crypto from 'crypto';
import express from 'express';
import { WebSocketServer, type WebSocket } from 'ws';
import { AuthoritativePartyHub, type PeerSocketLike } from './src/game/multiplayer/roomServer';
import type { ClientNetMessage } from './src/game/multiplayer/protocol';
import { APP_VERSION, COOP_PROTOCOL_VERSION } from './src/game/version';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const hub = new AuthoritativePartyHub();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Allow cross-origin API access so static frontends (e.g. GitHub Pages) can connect to a hosted server
  app.use('/api', (_req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (_req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Health & wake-up endpoint for Render / Railway / Fly and client server-check pings
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      appVersion: APP_VERSION,
      protocolVersion: COOP_PROTOCOL_VERSION,
      rooms: hub.listPublicRooms().length,
      uptime: Math.round(process.uptime())
    });
  });

  // Server-side Tester / Sandbox access verification (configured via TESTER_ACCESS_CODE env var)
  // Supports one code or comma-separated codes (e.g. "ALPHA-KEY,BETA-KEY") so individual testers can be revoked anytime.
  const testerAttempts = new Map<string, { count: number; resetAt: number }>();
  const sha256 = (val: string) => crypto.createHash('sha256').update(val, 'utf8').digest();

  app.post('/api/tester/verify', (req, res) => {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    const now = Date.now();
    const rec = testerAttempts.get(ip);
    if (rec && rec.resetAt > now && rec.count >= 12) {
      res.status(429).json({ ok: false, configured: true, message: 'Too many attempts. Wait a few minutes and try again.' });
      return;
    }

    const rawCodes = String(process.env.TESTER_ACCESS_CODE || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!rawCodes.length) {
      res.status(403).json({
        ok: false,
        configured: false,
        message: 'Tester access is locked. Add TESTER_ACCESS_CODE in Render → Environment to enable authorized testers.'
      });
      return;
    }

    const submitted = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
    if (!submitted || submitted.length > 128) {
      res.status(400).json({ ok: false, configured: true, message: 'Enter an access code.' });
      return;
    }

    const subHash = sha256(submitted);
    const matched = rawCodes.some((valid) => crypto.timingSafeEqual(subHash, sha256(valid)));
    if (matched) {
      testerAttempts.delete(ip);
      res.json({ ok: true });
      return;
    }

    if (!rec || rec.resetAt <= now) {
      testerAttempts.set(ip, { count: 1, resetAt: now + 5 * 60_000 });
    } else {
      rec.count += 1;
    }
    res.status(401).json({ ok: false, configured: true, message: 'Invalid tester access code.' });
  });

  // Public multiplayer room directory endpoint
  app.get('/api/mp/rooms', (_req, res) => {
    res.json({
      appVersion: APP_VERSION,
      protocolVersion: COOP_PROTOCOL_VERSION,
      rooms: hub.listPublicRooms()
    });
  });

  // WebSocket Multiplayer Party Server on /ws/party (noServer so other upgrade paths never collide)
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 32 * 1024, // 32KB max message cap
    perMessageDeflate: {
      zlibDeflateOptions: {
        chunkSize: 1024,
        memLevel: 7,
        level: 3
      },
      zlibInflateOptions: {
        chunkSize: 10 * 1024
      },
      clientNoContextTakeover: true,
      serverNoContextTakeover: true,
      serverMaxWindowBits: 10,
      concurrencyLimit: 10,
      threshold: 128
    }
  });

  server.on('upgrade', (req, socket, head) => {
    const pathname = (req.url || '').split('?')[0];
    if (pathname === '/ws/party') {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    } else {
      socket.destroy();
    }
  });

  const aliveMap = new WeakMap<WebSocket, boolean>();

  wss.on('connection', (ws) => {
    aliveMap.set(ws, true);
    ws.on('pong', () => {
      aliveMap.set(ws, true);
    });

    const peerId = `p_${crypto.randomBytes(8).toString('hex')}`;
    const peer: PeerSocketLike = {
      id: peerId,
      send: (payload: string) => {
        if (ws.readyState === ws.OPEN) ws.send(payload);
      }
    };

    ws.on('message', (raw) => {
      try {
        const text = typeof raw === 'string' ? raw : raw.toString('utf8');
        if (text.length > 32 * 1024) return;
        const msg = JSON.parse(text) as ClientNetMessage;
        hub.handleMessage(peer, msg);
      } catch {
        /* ignore invalid frames */
      }
    });

    ws.on('close', () => {
      if (peer.roomId) {
        hub.removePlayer(peer.roomId, peer.id);
      }
    });
  });

  // Keepalive ping every 25s so Render/Railway/Fly proxies do not drop idle party rooms
  const heartbeat = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (aliveMap.get(ws) === false) {
        ws.terminate();
        return;
      }
      aliveMap.set(ws, false);
      try {
        ws.ping();
      } catch {
        /* ignore closed socket */
      }
    });
  }, 25_000);
  server.on('close', () => clearInterval(heartbeat));

  if (!isProd) {
    // HMR is disabled in this environment; serve a clean no-WebSocket @vite/client shim
    // so CSS/module helpers work without triggering "WebSocket closed without opened." errors.
    const noHmrViteClient = `
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {}
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends HTMLElement {}
`;
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(noHmrViteClient);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Gear and Grave server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
