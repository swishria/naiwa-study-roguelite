/**
 * 奶蛙陪读 · 排行榜服务端（Cloudflare Worker）
 * ------------------------------------------------------------------
 * 作用：把 JsonStorage 的写入密钥藏在服务端，前端不再持有。
 * 玩家仍是一点就上榜、无需登录；但别人拿不到写密钥，
 * 无法直接清空榜单或写入任意结构，只能走本接口的校验通道。
 *
 * 部署步骤见 DEPLOY_WORKER.md。代码可直接粘贴到 Cloudflare
 * Workers 的「Quick Edit」里，再添加一个 secret 环境变量 JS_KEY。
 */

const USER_ID = '92424be8-599d-4631-b085-ccfde54485ca';
const ITEM_ID = '2a792df2-c552-4b8c-a07d-74cb1edea952';
const ITEM_URL = `https://api.jsonstorage.net/v1/json/${USER_ID}/${ITEM_ID}`;
const MAX_ENTRIES = 100;
const ALLOWED_ORIGIN = 'https://swishria.github.io';
const COOLDOWN_MS = 60 * 1000;

// best-effort 的 IP 频率限制（Worker 隔离体会重启，仅作基础防护）
const recent = new Map();

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin === ALLOWED_ORIGIN || !origin ? (origin || '*') : 'null',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function reply(body, status, headers) {
  return new Response(JSON.stringify(body), { status, headers });
}

const clamp = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));

function sanitize(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = String(raw.name || '').replace(/[<>\n\r\t]/g, '').trim().slice(0, 16);
  if (!name) return null;
  const at = /^\d{4}-\d{2}-\d{2}$/.test(String(raw.at || '')) ? String(raw.at) : new Date().toISOString().slice(0, 10);
  return {
    name,
    floor: clamp(raw.floor, 999),
    minutes: clamp(raw.minutes, 100000),
    kills: clamp(raw.kills, 100000),
    combo: clamp(raw.combo, 100000),
    at,
    ts: clamp(raw.ts, 9999999999999) || Date.now()
  };
}

async function readEntries() {
  const res = await fetch(ITEM_URL, { cf: { cacheTtl: 0 } });
  if (!res.ok) throw new Error('READ_FAILED_' + res.status);
  const data = await res.json();
  return Array.isArray(data.entries) ? data.entries : [];
}

async function writeEntries(entries, apiKey) {
  const res = await fetch(`${ITEM_URL}?apiKey=${encodeURIComponent(apiKey)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ v: 1, entries })
  });
  if (!res.ok) throw new Error('WRITE_FAILED_' + res.status);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const h = cors(origin);
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });

    // 读取榜单：JsonStorage item 本身公开可读，这里做一层转发便于统一入口
    if (request.method === 'GET' && url.pathname === '/') {
      try {
        return reply({ ok: true, entries: await readEntries() }, 200, h);
      } catch (e) {
        return reply({ ok: false, error: String(e.message || e) }, 502, h);
      }
    }

    // 提交成绩：唯一写入通道
    if (request.method === 'POST' && url.pathname === '/submit') {
      // 来源校验：带 Origin 且不是本站的直接拒绝（curl 可不带 Origin，保留调试能力）
      if (origin && origin !== ALLOWED_ORIGIN) return reply({ ok: false, error: 'BAD_ORIGIN' }, 403, h);

      const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
      const now = Date.now();
      const last = recent.get(ip) || 0;
      if (now - last < COOLDOWN_MS) {
        return reply({ ok: false, error: 'TOO_FAST', wait: Math.ceil((COOLDOWN_MS - (now - last)) / 1000) }, 429, h);
      }

      if (!env.JS_KEY) return reply({ ok: false, error: 'SERVER_NOT_CONFIGURED' }, 500, h);

      let raw;
      try { raw = await request.json(); } catch (_) { return reply({ ok: false, error: 'BAD_JSON' }, 400, h); }

      // 时间戳新鲜度：拒绝超过 5 分钟的请求，防止重放旧数据
      const ts = Number(raw && raw.ts) || 0;
      if (Math.abs(now - ts) > 5 * 60 * 1000) return reply({ ok: false, error: 'STALE' }, 400, h);

      const entry = sanitize(raw);
      if (!entry) return reply({ ok: false, error: 'BAD_ENTRY' }, 400, h);

      try {
        for (let attempt = 0; attempt < 4; attempt++) {
          const current = await readEntries();
          const seen = new Set();
          const unique = [entry, ...current].filter(e => {
            const k = `${e.name}|${e.at}|${e.floor}|${e.minutes}|${e.kills}|${e.combo}`;
            if (seen.has(k)) return false;
            seen.add(k); return true;
          });
          unique.sort((a, b) => b.ts - a.ts || b.floor - a.floor);
          const payload = unique.slice(0, MAX_ENTRIES);
          await writeEntries(payload, env.JS_KEY);

          const check = await readEntries();
          const mine = check.some(e => e && e.name === entry.name && e.at === entry.at && e.floor === entry.floor && e.minutes === entry.minutes);
          if (mine) {
            recent.set(ip, now);
            return reply({ ok: true, count: payload.length }, 200, h);
          }
          await new Promise(r => setTimeout(r, 250 + attempt * 250));
        }
        return reply({ ok: false, error: 'BUSY' }, 503, h);
      } catch (e) {
        return reply({ ok: false, error: String(e.message || e) }, 502, h);
      }
    }

    return reply({ ok: false, error: 'NOT_FOUND' }, 404, h);
  }
};
