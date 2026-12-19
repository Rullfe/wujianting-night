// Pages Function: GET /api/meta
// 返回叙事元数据。无需任何绑定，部署即可用。
const META = {
  title: '五间厅之夜',
  chapters: 8,
  startClock: '05:00',
  subtitle: '八幕纪事 · 从枪声到下山',
  runtime: 'cloudflare-pages-functions'
};

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  return Response.json(
    { ...META, edge: url.hostname, servedAt: new Date().toISOString() },
    { headers: { 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' } }
  );
}
