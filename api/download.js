// Vercel serverless proxy: download zip plugin từ GitHub Release.
// Validate tag/asset tránh bị abuse làm open proxy.
const REPO = 'ntdung6868/plugin-chatbotAI';
const TAG_RE = /^v[0-9]+\.[0-9]+\.[0-9]+$/;
const ASSET_RE = /^plugin-chatbotAI-v[0-9]+\.[0-9]+\.[0-9]+\.zip$/;

export default async function handler(req, res) {
  const tag = String(req.query.tag || '');
  const asset = String(req.query.asset || '');

  if (!TAG_RE.test(tag) || !ASSET_RE.test(asset)) {
    return res.status(400).json({ error: 'invalid tag or asset' });
  }

  const url = `https://github.com/${REPO}/releases/download/${tag}/${asset}`;

  try {
    const ghRes = await fetch(url, { redirect: 'follow' });
    if (!ghRes.ok) {
      return res.status(ghRes.status).json({ error: 'fetch failed', status: ghRes.status });
    }

    const buf = Buffer.from(await ghRes.arrayBuffer());
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${asset}"`);
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(200).send(buf);
  } catch (e) {
    return res.status(502).json({ error: 'Proxy fetch failed', detail: String(e) });
  }
}
