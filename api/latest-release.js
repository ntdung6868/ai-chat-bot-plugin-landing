// Vercel serverless proxy: gọi GitHub Releases API và rewrite download URLs
// về chính proxy này, để các site WordPress bị hosting chặn api.github.com
// vẫn check + tải update được qua vercel.app.
const REPO = 'ntdung6868/plugin-chatbotAI';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1800');

  try {
    const ghRes = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'ai-chat-bot-plugin-vercel-proxy',
      },
    });

    if (!ghRes.ok) {
      return res.status(ghRes.status).json({ error: 'GitHub API error', status: ghRes.status });
    }

    const data = await ghRes.json();
    const proxyOrigin = `https://${req.headers.host}`;
    const tag = data.tag_name || '';

    const assets = (data.assets || []).map((a) => ({
      name: a.name,
      size: a.size,
      content_type: a.content_type,
      browser_download_url: `${proxyOrigin}/api/download?tag=${encodeURIComponent(tag)}&asset=${encodeURIComponent(a.name)}`,
    }));

    return res.status(200).json({
      tag_name: tag,
      name: data.name,
      published_at: data.published_at,
      body: data.body,
      assets,
      _proxy: true,
    });
  } catch (e) {
    return res.status(502).json({ error: 'Proxy fetch failed', detail: String(e) });
  }
}
