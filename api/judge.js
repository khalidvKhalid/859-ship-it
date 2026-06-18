const MODES = new Set(['Easy', 'Normal', 'Hard', 'Very Hard'])

function cleanNumber(value, fallback = 0, max = 100000) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(0, Math.min(max, Math.round(number)))
}

function cleanRun(body = {}) {
  const mode = MODES.has(body.mode) ? body.mode : 'Normal'
  const rank = String(body.rank || 'C').replace(/[^A-Z+]/g, '').slice(0, 2) || 'C'
  return {
    mode,
    won: Boolean(body.won),
    score: cleanNumber(body.score, 0, 999999),
    wpm: cleanNumber(body.wpm, 0, 240),
    accuracy: cleanNumber(body.accuracy, 100, 100),
    maxCombo: cleanNumber(body.maxCombo, 0, 999),
    mistakes: cleanNumber(body.mistakes, 0, 999),
    words: cleanNumber(body.words, 0, 200),
    totalWords: cleanNumber(body.totalWords, 1, 200),
    rank,
  }
}

function fallbackReview(run) {
  if (run.won && run.rank.startsWith('S')) {
    return 'That run had release-manager jazz hands: fast, clean, and somehow still under the deadline. The monsters are filing a very respectful incident report.'
  }
  if (run.won) {
    return `You shipped ${run.mode} mode with ${run.wpm} WPM and a ${run.rank} rank. Not flawless, but the keyboard absolutely looked employed.`
  }
  if (run.mistakes > 8) {
    return 'The typo counter briefly became a stakeholder. Regroup, stretch the fingers, and make the next run less haunted.'
  }
  return 'A close almost-ship: the monsters won by inches and bad calendar management. The next run has strong comeback energy.'
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Use POST with a small JSON run summary.' })
  }

  const run = cleanRun(typeof req.body === 'object' && req.body ? req.body : {})
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    return res.status(200).json({ source: 'fallback', review: fallbackReview(run) })
  }

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        max_output_tokens: 120,
        input: [
          {
            role: 'system',
            content:
              'Write a funny, kind 1-2 sentence review for a typing survival game run. Do not mention secrets, API keys, personal data, brands, song lyrics, or copyrighted melodies. Return JSON only.',
          },
          {
            role: 'user',
            content: JSON.stringify(run),
          },
        ],
        text: {
          format: {
            type: 'json_schema',
            name: 'typing_run_review',
            schema: {
              type: 'object',
              additionalProperties: false,
              properties: {
                review: { type: 'string', maxLength: 220 },
              },
              required: ['review'],
            },
          },
        },
      }),
    })

    if (!response.ok) {
      return res.status(200).json({ source: 'fallback', review: fallbackReview(run) })
    }

    const data = await response.json()
    const text = data.output_text || data.output?.[0]?.content?.[0]?.text
    const parsed = JSON.parse(text)
    const review = String(parsed.review || '').trim().slice(0, 220)
    return res.status(200).json({ source: 'openai', review: review || fallbackReview(run) })
  } catch {
    return res.status(200).json({ source: 'fallback', review: fallbackReview(run) })
  }
}
