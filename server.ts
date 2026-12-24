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
  app.use(express.json({
    limit: '32kb',
    reviver: (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
      return value;
    }
  }));

  // Global security headers (keeps AI Studio preview iframe compatibility intact while blocking sniffing/XSS/leakage)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' ws: wss: https:; object-src 'none'; base-uri 'self'; form-action 'self'"
    );
    const xfProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    if (isProd || xfProto === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Explicit origin allowlist helper (same-origin always allowed; optional comma-separated ALLOWED_ORIGINS env var)
  const extraAllowedOrigins = new Set(
    String(process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase().replace(/\/+$/, ''))
      .filter(Boolean)
  );

  const isAllowedOrigin = (req: http.IncomingMessage): boolean => {
    const rawOrigin = req.headers.origin;
    if (!rawOrigin) return true; // Non-browser clients / same-origin requests without Origin header
    if (typeof rawOrigin !== 'string') return false;
    let originUrl: URL;
    try {
      originUrl = new URL(rawOrigin);
    } catch {
      return false;
    }
    const normalized = originUrl.origin.toLowerCase();
    if (extraAllowedOrigins.has(normalized)) return true;
    const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    if (reqHost && originUrl.host.toLowerCase() === reqHost) return true;
    return false;
  };

  const IP_REGEX = /^[a-fA-F0-9:.]{3,45}$/;
  const getClientIp = (req: http.IncomingMessage): string => {
    const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (xf && IP_REGEX.test(xf)) return xf;
    const ra = String(req.socket.remoteAddress || '').trim();
    if (ra && IP_REGEX.test(ra)) return ra;
    return 'unknown';
  };

  // Bounded per-IP HTTP rate limiter (evicts expired records & caps map size to prevent memory exhaustion)
  const apiRateMap = new Map<string, { count: number; resetAt: number }>();
  const MAX_RATE_KEYS = 5000;
  const checkRateLimit = (map: Map<string, { count: number; resetAt: number }>, key: string, max: number, windowMs: number): boolean => {
    const now = Date.now();
    const rec = map.get(key);
    if (!rec || rec.resetAt <= now) {
      if (map.size >= MAX_RATE_KEYS) {
        for (const [k, v] of map) {
          if (v.resetAt <= now) map.delete(k);
          if (map.size < MAX_RATE_KEYS * 0.9) break;
        }
        if (map.size >= MAX_RATE_KEYS) {
          const oldest = map.keys().next().value;
          if (oldest) map.delete(oldest);
        }
      }
      map.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (rec.count >= max) return false;
    rec.count += 1;
    return true;
  };

  // Public read-only API CORS vs strict same-origin/allowlisted CORS on auth endpoints
  app.use('/api', (req, res, next) => {
    const isAuthRoute = req.path.startsWith('/tester/');
    const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin : '';
    if (isAuthRoute) {
      res.setHeader('Cache-Control', 'no-store');
      if (originHeader && !isAllowedOrigin(req)) {
        res.status(403).json({ ok: false, message: 'Origin not allowed.' });
        return;
      }
      if (originHeader) {
        res.setHeader('Access-Control-Allow-Origin', originHeader);
        res.setHeader('Vary', 'Origin');
      }
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    const ip = getClientIp(req);
    if (!isAuthRoute && !checkRateLimit(apiRateMap, ip, 90, 60_000)) {
      res.status(429).json({ ok: false, message: 'Too many requests. Please slow down.' });
      return;
    }
    next();
  });

  // Health & wake-up endpoint for Render / Railway / Fly and client server-check pings
  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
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
    const ip = getClientIp(req);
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

    checkRateLimit(testerAttempts, ip, 12, 5 * 60_000);
    res.status(401).json({ ok: false, configured: true, message: 'Invalid tester access code.' });
  });

  // Public multiplayer room directory endpoint (never exposes IPs, socket IDs, or private rooms)
  app.get('/api/mp/rooms', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      appVersion: APP_VERSION,
      protocolVersion: COOP_PROTOCOL_VERSION,
      rooms: hub.listPublicRooms()
    });
  });

  // Periodically sweep expired rate-limit entries so memory stays flat under attack
  const rateCleanup = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of apiRateMap) {
      if (v.resetAt <= now) apiRateMap.delete(k);
    }
    for (const [k, v] of testerAttempts) {
      if (v.resetAt <= now) testerAttempts.delete(k);
    }
  }, 120_000);
  rateCleanup.unref();

  // WebSocket Multiplayer Party Server on /ws/party (noServer so other upgrade paths never collide)
  const MAX_SOCKETS_PER_IP = 8;
  const MAX_TOTAL_SOCKETS = 300;
  const MAX_WS_PAYLOAD_BYTES = 32 * 1024;
  const IDLE_TIMEOUT_MS = 240_000; // 4-minute idle disconnect
  const RATE_REFILL_PER_SEC = 60;
  const RATE_BURST = 90;
  const DROP_REFILL_PER_SEC = 6;
  const DROP_BURST = 10;

  const socketsPerIp = new Map<string, number>();
  const bwStats = new Map<string, { inBytes: number; inCount: number; outBytes: number; outCount: number }>();
  const MAX_BW_KEYS = 64;

  const recordBw = (rawType: string, dir: 'in' | 'out', bytes: number) => {
    const safeType = /^[a-z0-9:_-]{1,32}$/i.test(rawType) ? rawType : 'other';
    const key = bwStats.has(safeType) || bwStats.size < MAX_BW_KEYS ? safeType : 'other';
    let rec = bwStats.get(key);
    if (!rec) {
      rec = { inBytes: 0, inCount: 0, outBytes: 0, outCount: 0 };
      bwStats.set(key, rec);
    }
    if (dir === 'in') {
      rec.inBytes += bytes;
      rec.inCount += 1;
    } else {
      rec.outBytes += bytes;
      rec.outCount += 1;
    }
  };

  const extractWireType = (payload: string): string => {
    const m = /"type":"([^"]{1,32})"/.exec(payload);
    return m ? m[1] : 'unknown';
  };

  const safeJsonParse = (text: string): any => {
    return JSON.parse(text, (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
      return value;
    });
  };

  // Disable perMessageDeflate to prevent zlib decompression-bomb DoS & compression side-channel leaks
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_WS_PAYLOAD_BYTES,
    perMessageDeflate: false
  });

  server.on('upgrade', (req, socket, head) => {
    const pathname = (req.url || '').split('?')[0];
    if (pathname !== '/ws/party') {
      socket.destroy();
      return;
    }
    // Reject cross-site WebSocket hijack attempts
    if (!isAllowedOrigin(req)) {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }
    if (wss.clients.size >= MAX_TOTAL_SOCKETS) {
      socket.write('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }
    const ip = getClientIp(req);
    const curCount = socketsPerIp.get(ip) || 0;
    if (curCount >= MAX_SOCKETS_PER_IP) {
      socket.write('HTTP/1.1 429 Too Many Requests\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  });

  const aliveMap = new WeakMap<WebSocket, boolean>();
  const lastActivityMap = new WeakMap<WebSocket, number>();

  wss.on('connection', (ws, req) => {
    const ip = getClientIp(req);
    socketsPerIp.set(ip, (socketsPerIp.get(ip) || 0) + 1);
    let ipReleased = false;
    const releaseIp = () => {
      if (ipReleased) return;
      ipReleased = true;
      const next = (socketsPerIp.get(ip) || 1) - 1;
      if (next <= 0) socketsPerIp.delete(ip);
      else socketsPerIp.set(ip, next);
    };

    const nowInit = Date.now();
    aliveMap.set(ws, true);
    lastActivityMap.set(ws, nowInit);
    ws.on('pong', () => {
      aliveMap.set(ws, true);
    });

    // Per-client token-bucket rate limiter (60 msg/s burst 90; drop:spawn 6/s burst 10)
    let tokens = RATE_BURST;
    let lastRefillAt = nowInit;
    let dropTokens = DROP_BURST;
    let lastDropRefillAt = nowInit;
    let violationCount = 0;
    let violationWindowStart = nowInit;

    const consumeRateToken = (cost: number, isDrop: boolean): boolean => {
      const now = Date.now();
      const elapsedSec = Math.max(0, (now - lastRefillAt) / 1000);
      if (elapsedSec > 0) {
        tokens = Math.min(RATE_BURST, tokens + elapsedSec * RATE_REFILL_PER_SEC);
        lastRefillAt = now;
      }
      if (tokens < cost) return false;
      if (isDrop) {
        const dropElapsed = Math.max(0, (now - lastDropRefillAt) / 1000);
        if (dropElapsed > 0) {
          dropTokens = Math.min(DROP_BURST, dropTokens + dropElapsed * DROP_REFILL_PER_SEC);
          lastDropRefillAt = now;
        }
        if (dropTokens < 1) return false;
        dropTokens -= 1;
      }
      tokens -= cost;
      return true;
    };

    const noteViolation = (): boolean => {
      const now = Date.now();
      if (now - violationWindowStart > 10_000) {
        violationWindowStart = now;
        violationCount = 1;
      } else {
        violationCount += 1;
      }
      if (violationCount > 25) {
        try {
          ws.close(4008, 'Rate limit exceeded');
        } catch {
          ws.terminate();
        }
        return true;
      }
      return false;
    };

    const peerId = `p_${crypto.randomBytes(12).toString('hex')}`;
    const peer: PeerSocketLike = {
      id: peerId,
      ip,
      send: (payload: string) => {
        if (ws.readyState === ws.OPEN) {
          recordBw(extractWireType(payload), 'out', Buffer.byteLength(payload, 'utf8'));
          ws.send(payload);
        }
      }
    };

    ws.on('message', (raw, isBinary) => {
      try {
        if (isBinary) {
          noteViolation();
          return;
        }
        const text = typeof raw === 'string' ? raw : raw.toString('utf8');
        const byteLen = Buffer.byteLength(text, 'utf8');
        if (byteLen > MAX_WS_PAYLOAD_BYTES) return;
        const msg = safeJsonParse(text) as ClientNetMessage;
        if (!msg || typeof msg !== 'object' || Array.isArray(msg) || typeof msg.type !== 'string' || msg.type.length > 40) return;

        lastActivityMap.set(ws, Date.now());
        recordBw(msg.type, 'in', byteLen);

        if (msg.type === 'batch' && Array.isArray(msg.msgs)) {
          const subMsgs = msg.msgs.slice(0, 24);
          for (let i = 0; i < subMsgs.length; i++) {
            const sub = subMsgs[i];
            if (!sub || typeof sub !== 'object' || Array.isArray(sub) || typeof sub.type !== 'string' || sub.type.length > 40 || sub.type === 'batch') continue;
            if (!consumeRateToken(1, sub.type === 'drop:spawn')) {
              if (noteViolation()) return;
              continue;
            }
            hub.handleMessage(peer, sub);
          }
          return;
        }

        if (!consumeRateToken(1, msg.type === 'drop:spawn')) {
          noteViolation();
          return;
        }
        hub.handleMessage(peer, msg);
      } catch {
        /* ignore invalid frames */
      }
    });

    ws.on('error', () => {
      releaseIp();
      if (peer.roomId) {
        hub.removePlayer(peer.roomId, peer.id);
      }
    });

    ws.on('close', () => {
      releaseIp();
      if (peer.roomId) {
        hub.removePlayer(peer.roomId, peer.id);
      }
    });
  });

  // Keepalive ping every 25s + 4-minute idle disconnect so stale sockets never leak resources
  const heartbeat = setInterval(() => {
    const now = Date.now();
    wss.clients.forEach((ws) => {
      const lastAct = lastActivityMap.get(ws) || now;
      if (now - lastAct > IDLE_TIMEOUT_MS) {
        try {
          ws.close(4000, 'Idle timeout');
        } catch {
          ws.terminate();
        }
        return;
      }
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

  // 60-second per-message-type bandwidth monitor (only logs when multiplayer traffic occurred)
  const bwLogger = setInterval(() => {
    if (bwStats.size === 0) return;
    const rows = Array.from(bwStats.entries())
      .map(([type, s]) => ({ type, total: s.inBytes + s.outBytes, ...s }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8)
      .map((r) => `${r.type}:in=${r.inCount}(${r.inBytes}B)/out=${r.outCount}(${r.outBytes}B)`);
    console.log(`[WS-BW 60s] ${rows.join(' | ')}`);
    bwStats.clear();
  }, 60_000);
  bwLogger.unref();

  server.on('close', () => {
    clearInterval(heartbeat);
    clearInterval(bwLogger);
    clearInterval(rateCleanup);
    hub.dispose();
  });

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
    app.use(express.static(distDir, { dotfiles: 'deny', maxAge: '1h', index: false }));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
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
