export default async function handler(req, res) {
  // Allow CORS from your own site
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { text, sourceLang } = req.body;
  if (!text) return res.status(400).json({ error: 'No text provided' });

  const srcName = sourceLang === 'ml' ? 'Malayalam' : 'Telugu';
  const tgtName = sourceLang === 'ml' ? 'Telugu' : 'Malayalam';

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1000,
        system: `You are a translator. Translate the given ${srcName} text to ${tgtName}. Return ONLY the translated text. No explanation, no transliteration, no extra words.`,
        messages: [{ role: 'user', content: text }]
      })
    });

    const data = await response.json();
    const translated = data?.content?.[0]?.text?.trim();

    if (translated) {
      res.status(200).json({ translated });
    } else {
      res.status(500).json({ error: 'Translation failed', detail: data });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
