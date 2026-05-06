// Vercel serverless proxy: lấy thông tin release latest từ GitHub Atom feed
// (không bị anon-rate-limit như api.github.com) và rewrite asset URLs về proxy.
const REPO = 'ntdung6868/plugin-chatbotAI';
const ASSET_NAME = (tag) => `plugin-chatbotAI-${tag}.zip`;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1800');

  try {
    // 1) Lấy tag latest qua Atom feed (public, không rate-limit)
    const atomRes = await fetch(`https://github.com/${REPO}/releases.atom`, {
      headers: { 'User-Agent': 'ai-chat-bot-plugin-vercel-proxy' },
    });
    if (!atomRes.ok) {
      return res.status(atomRes.status).json({ error: 'Atom fetch failed', status: atomRes.status });
    }
    const xml = await atomRes.text();
    // <id>tag:github.com,2008:Repository/<repo-id>/v1.3.0</id>
    const idMatch = xml.match(/<entry>[\s\S]*?<id>[^<]*\/(v[0-9]+\.[0-9]+\.[0-9]+)<\/id>/);
    if (!idMatch) {
      return res.status(502).json({ error: 'Cannot parse latest tag from atom feed' });
    }
    const tag = idMatch[1];

    // 2) Parse title + updated + content (changelog) cho entry mới nhất
    const entryMatch = xml.match(/<entry>([\s\S]*?)<\/entry>/);
    const entry = entryMatch ? entryMatch[1] : '';
    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
    const updatedMatch = entry.match(/<updated>([^<]+)<\/updated>/);
    const contentMatch = entry.match(/<content[^>]*>([\s\S]*?)<\/content>/);

    // 3) Build asset URL chuẩn convention: <asset>-<tag>.zip ở /releases/download/<tag>/<asset>
    const assetName = ASSET_NAME(tag);
    const proxyOrigin = `https://${req.headers.host}`;

    return res.status(200).json({
      tag_name: tag,
      name: titleMatch ? decodeXml(titleMatch[1]) : tag,
      published_at: updatedMatch ? updatedMatch[1] : '',
      body: contentMatch ? stripHtml(decodeXml(contentMatch[1])) : '',
      assets: [
        {
          name: assetName,
          browser_download_url: `${proxyOrigin}/api/download?tag=${encodeURIComponent(tag)}&asset=${encodeURIComponent(assetName)}`,
        },
      ],
      _proxy: true,
      _via: 'atom-feed',
    });
  } catch (e) {
    return res.status(502).json({ error: 'Proxy fetch failed', detail: String(e) });
  }
}

function decodeXml(s) {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function stripHtml(s) {
  return s
    .replace(/<\/(p|div|li|h[1-6]|br)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
