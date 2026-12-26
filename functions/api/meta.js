// Pages Function: GET /api/meta
// 返回史料纪事元数据。无需任何绑定，部署即可用。
const META = {
  title: '五间厅之夜',
  chapters: 8,
  subtitle: '3D 史料纪事 · 八幕 · 考据',
  mode: '3d',
  event: '西安事变',
  date: '1936-12-12',
  startClock: '05:00',
  endClock: '约 09:00',
  route: '华清池五间厅 → 骊山虎斑石 → 西安新城大楼',
  sources: 16,
  quizzes: 8,
  archiveEntries: 30,
  runtime: 'cloudflare-pages-functions'
};

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  return Response.json(
    { ...META, edge: url.hostname, servedAt: new Date().toISOString() },
    { headers: { 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' } }
  );
}
