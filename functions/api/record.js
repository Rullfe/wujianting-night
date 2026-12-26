// Pages Function: /api/record
// GET  -> 最近若干条通关记录
// POST -> 记录一局结算
//
// 绑定 KV namespace「GAME_KV」后写入边缘存储；未绑定时自动降级为「仅本地存档」，
// 接口仍返回 200/202，保证 clone 下来直接部署也能跑通。
const KEY = 'records';
const LIMIT = 20;

function json(data, status = 200, extra = {}) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extra
    }
  });
}

async function readAll(env) {
  if (!env.GAME_KV) return null;
  const raw = await env.GAME_KV.get(KEY);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch (e) { return []; }
}

export async function onRequestGet({ env }) {
  const list = await readAll(env);
  if (list === null) return json({ ok: true, stored: false, source: 'local', records: [] });
  return json({ ok: true, stored: true, source: 'kv', records: list });
}

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'invalid json' }, 400); }

  const entry = {
    id: crypto.randomUUID(),
    at: typeof body.at === 'string' ? body.at.slice(0, 40) : new Date().toISOString(),
    event: String(body.event || '').slice(0, 16),
    mode: String(body.mode || '').slice(0, 12),
    chapters: Number(body.chapters) || 0,
    sources: Number(body.sources) || 0,
    quiz: Number(body.quiz) || 0,
    score: Number(body.score) || 0,
    bestStreak: Number(body.bestStreak) || 0,
    unlocked: Number(body.unlocked) || 0,
    finishedChapter: String(body.finishedChapter || '').slice(0, 40)
  };

  const list = await readAll(env);
  if (list === null) return json({ ok: true, stored: false, source: 'local', entry }, 202);

  const next = [entry, ...list].slice(0, LIMIT);
  await env.GAME_KV.put(KEY, JSON.stringify(next));
  return json({ ok: true, stored: true, source: 'kv', entry }, 201);
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400'
    }
  });
}
