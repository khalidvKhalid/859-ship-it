const LETTER_RE = /^[a-z0-9:]$/

function cleanNumber(value, fallback = 0, max = 100000) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(0, Math.min(max, Math.round(number)))
}

function cleanKey(value, fallback = 'b') {
  const key = String(value || '').toLowerCase().slice(0, 1)
  return LETTER_RE.test(key) ? key : fallback
}

function cleanList(value, count = 5) {
  return Array.isArray(value)
    ? value
        .slice(0, count)
        .map((item) => {
          if (typeof item === 'string') return item.replace(/[^a-z0-9: >]/gi, '').slice(0, 42)
          if (!item || typeof item !== 'object') return ''
          return String(item.label || item.key || item.bigram || '').replace(/[^a-z0-9: >]/gi, '').slice(0, 42)
        })
        .filter(Boolean)
    : []
}

function cleanPayload(body = {}) {
  const summary = body.summary || {}
  return {
    mode: String(body.mode || 'Normal').replace(/[^a-z ]/gi, '').slice(0, 20) || 'Normal',
    won: Boolean(body.won),
    score: cleanNumber(body.score, 0, 999999),
    wpm: cleanNumber(body.wpm, 0, 260),
    accuracy: cleanNumber(body.accuracy || summary.accuracy, 100, 100),
    combo: cleanNumber(body.combo || body.maxCombo, 0, 999),
    nemesisKey: cleanKey(summary.nemesisKey || body.nemesisKey),
    weakLetters: cleanList(summary.weakLetters),
    fastestCleanLetters: cleanList(summary.fastestCleanLetters),
    slowestLetters: cleanList(summary.slowestLetters),
    weakBigrams: cleanList(summary.weakBigrams),
    confusions: cleanList(summary.confusions),
  }
}

function fallbackCoach(run) {
  const nemesis = run.nemesisKey.toUpperCase()
  const weak = run.weakLetters.length ? run.weakLetters.join(', ') : nemesis
  const slow = run.slowestLetters.length ? run.slowestLetters[0].toUpperCase() : nemesis
  return {
    source: 'fallback',
    tip: `Slow down for ${nemesis} until it is clean twice in a row, then rebuild speed.`,
    recommendation: `Your next drill should alternate ${weak} with fast clean keys so the weak motion gets rhythm instead of panic.`,
    nextChallenge: `${nemesis} ladder: type five short words containing ${run.nemesisKey}, then repeat the cleanest one at full speed.`,
    headline: `Train ${nemesis} under pressure`,
    focusKey: run.nemesisKey,
    slowKey: slow.toLowerCase(),
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Use POST with a compact typing summary.' })
  }

  const run = cleanPayload(typeof req.body === 'object' && req.body ? req.body : {})
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    return res.status(200).json(fallbackCoach(run))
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
        max_output_tokens: 260,
        input: [
          {
            role: 'system',
            content:
              'You are a concise typing coach for a game. Use only the supplied aggregate stats. Return JSON only. No personal data, secrets, brands, lyrics, copyrighted melodies, or claims of medical diagnosis.',
          },
          {
            role: 'user',
            content: JSON.stringify(run),
          },
        ],
        text: {
          format: {
            type: 'json_schema',
            name: 'typing_coach',
            schema: {
              type: 'object',
              additionalProperties: false,
              properties: {
                headline: { type: 'string', maxLength: 70 },
                tip: { type: 'string', maxLength: 150 },
                recommendation: { type: 'string', maxLength: 180 },
                nextChallenge: { type: 'string', maxLength: 160 },
                focusKey: { type: 'string', maxLength: 1 },
                slowKey: { type: 'string', maxLength: 1 },
              },
              required: ['headline', 'tip', 'recommendation', 'nextChallenge', 'focusKey', 'slowKey'],
            },
          },
        },
      }),
    })

    if (!response.ok) {
      return res.status(200).json(fallbackCoach(run))
    }

    const data = await response.json()
    const text = data.output_text || data.output?.[0]?.content?.[0]?.text
    const parsed = JSON.parse(text)
    return res.status(200).json({
      source: 'openai',
      headline: String(parsed.headline || '').trim().slice(0, 70) || fallbackCoach(run).headline,
      tip: String(parsed.tip || '').trim().slice(0, 150) || fallbackCoach(run).tip,
      recommendation: String(parsed.recommendation || '').trim().slice(0, 180) || fallbackCoach(run).recommendation,
      nextChallenge: String(parsed.nextChallenge || '').trim().slice(0, 160) || fallbackCoach(run).nextChallenge,
      focusKey: cleanKey(parsed.focusKey, run.nemesisKey),
      slowKey: cleanKey(parsed.slowKey, run.nemesisKey),
    })
  } catch {
    return res.status(200).json(fallbackCoach(run))
  }
}

