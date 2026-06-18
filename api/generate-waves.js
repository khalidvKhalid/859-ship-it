const MODE_CONFIG = {
  easy: { waveCount: 3, phrasesPerWave: 2, maxWords: 4, maxChars: 30 },
  normal: { waveCount: 4, phrasesPerWave: 3, maxWords: 6, maxChars: 42 },
  hard: { waveCount: 5, phrasesPerWave: 3, maxWords: 7, maxChars: 54 },
  veryhard: { waveCount: 6, phrasesPerWave: 4, maxWords: 8, maxChars: 62 },
}

const FALLBACK = {
  easy: [
    'ship before 8:59',
    'readme saves the run',
    'codex fixed the bug',
    'tests pass first try',
    'tiny commit big win',
    'save the demo',
    'type calm ship fast',
    'bugs hate clean code',
  ],
  normal: [
    'do not commit env files',
    'npm run build must pass',
    'codex fixed the bug',
    'readme saves the run',
    'ship before 8:59',
    'merge when the demo sings',
    'tiny tests catch big bugs',
    'keyboard hero dodges scope',
    'local fallback saved the run',
    'review comments fear rhythm',
    'the ship meter wants polish',
    'feature freeze means snacks',
  ],
  hard: [
    'do not commit environment secrets',
    'deadline demons accelerate near zero',
    'merge conflict shakes the sentence',
    'contest polish rewards accurate typing',
    'fallback sentence banks keep games playable',
    'web audio chiptune notes build original melodies',
    'vercel functions guard secrets server side',
    'readme saves the run when judges arrive',
    'codex fixed the bug before 8:59',
    'scope creep negotiates with suspicious confidence',
    'production bugs dislike confident keystrokes',
    'refactor carefully before the final deploy',
    'ship meter overflows with disciplined rhythm',
    'observability found the sneaky regression',
  ],
  veryhard: [
    'suspicious production telemetry exposes brittle keyboard rhythm',
    'deadline demons accelerate whenever confidence gets noisy',
    'observability dashboards reveal every inaccurate keystroke',
    'contest judges reward precise adaptive coaching systems',
    'serverless fallbacks protect the playable offline experience',
    'keyboard heatmaps convert mistakes into targeted practice',
    'procedural chiptune harmony celebrates clean word streaks',
    'nemesis key bosses punish panic and reward deliberate rhythm',
    'the custom drill adapts faster than a static typing test',
    'ship the 8:59 build before the monsters renegotiate scope',
  ],
}

function cleanKey(value) {
  const key = String(value || '').toLowerCase().replace(/[^a-z0-9:]/g, '').slice(0, 1)
  return key || 'b'
}

function cleanSentence(value, mode, customConfig) {
  const config = customConfig || MODE_CONFIG[mode]
  const sentence = String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9: ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, config.maxChars)
  if (!sentence) return ''
  const words = sentence.split(' ').slice(0, config.maxWords)
  return words.join(' ')
}

function fallbackWaves(mode, options = {}) {
  if (options.challenge === 'boss') return fallbackBossWaves(options.focusKey)
  if (options.challenge === 'lab-drill') return fallbackDrillWaves(options.focusKey)

  const config = MODE_CONFIG[mode]
  const bank = FALLBACK[mode]
  const waves = []
  let cursor = 0
  for (let i = 0; i < config.waveCount; i += 1) {
    const phrases = []
    for (let j = 0; j < config.phrasesPerWave; j += 1) {
      phrases.push(bank[(cursor + i + j) % bank.length])
    }
    cursor += config.phrasesPerWave
    waves.push({ phrases })
  }
  return waves
}

function fallbackBossWaves(focusKey = 'b') {
  const key = cleanKey(focusKey)
  const words = focusWords(key)
  return [
    {
      name: `THE LETTER ${key.toUpperCase()} AWAKENS`,
      phrases: [
        `${words[0]} ${words[1]} ${words[2]}`,
        `${words[3]} ${words[4]} ${words[5]}`,
        `${words[6]} ${words[7]} ${words[8]}`,
        `beat the ${key} boss`,
      ].map((phrase) => cleanSentence(phrase, 'normal', { maxWords: 5, maxChars: 44 })),
    },
  ]
}

function fallbackDrillWaves(focusKey = 'b') {
  const key = cleanKey(focusKey)
  const words = focusWords(key)
  return [
    {
      name: `${key.toUpperCase()} Coach Drill`,
      phrases: [
        `${words[0]} ${words[3]} ${words[6]}`,
        `${words[1]} ${words[4]} ${words[7]}`,
        `${words[2]} ${words[5]} ${words[8]}`,
      ].map((phrase) => cleanSentence(phrase, 'normal', { maxWords: 5, maxChars: 44 })),
    },
  ]
}

function focusWords(key) {
  const bank = {
    b: ['bubble', 'brave', 'binary', 'build', 'brief', 'backup', 'debug', 'button', 'bloom'],
    v: ['vivid', 'verify', 'vector', 'vapor', 'valve', 'revive', 'vault', 'verdict', 'velocity'],
    n: ['neon', 'narrow', 'engine', 'tunnel', 'kernel', 'button', 'signal', 'normal', 'winning'],
    m: ['memo', 'mimic', 'merge', 'moment', 'commit', 'monitor', 'maximum', 'rhythm', 'medium'],
    c: ['cache', 'codec', 'crisp', 'circle', 'control', 'compile', 'correct', 'cursor', 'contest'],
    t: ['test', 'typed', 'tight', 'target', 'ticket', 'static', 'letter', 'better', 'timeout'],
    r: ['retry', 'error', 'runner', 'rapid', 'render', 'server', 'correct', 'report', 'rhythm'],
    s: ['ship', 'scope', 'system', 'stress', 'signal', 'assets', 'success', 'session', 'survive'],
    l: ['local', 'level', 'letter', 'cleanly', 'fallback', 'parallel', 'little', 'lab', 'latency'],
  }
  if (bank[key]) return bank[key]
  return [
    `${key}tap`,
    `${key}code`,
    `${key}dash`,
    `fix${key}`,
    `ship${key}`,
    `test${key}`,
    `${key}meter`,
    `${key}stack`,
    `${key}run`,
  ]
}

function normalizeWaves(mode, rawWaves, options = {}) {
  const fallback = fallbackWaves(mode, options)
  const config =
    options.challenge === 'boss'
      ? { waveCount: 1, phrasesPerWave: 4, maxWords: 5, maxChars: 44 }
      : options.challenge === 'lab-drill'
        ? { waveCount: 1, phrasesPerWave: 3, maxWords: 5, maxChars: 44 }
        : MODE_CONFIG[mode]
  const output = []

  for (let i = 0; i < config.waveCount; i += 1) {
    const rawWave = Array.isArray(rawWaves) ? rawWaves[i] : null
    const rawPhrases = Array.isArray(rawWave) ? rawWave : rawWave?.phrases
    const phrases = Array.isArray(rawPhrases)
      ? rawPhrases
          .map((phrase) => cleanSentence(phrase, mode, config))
          .filter(Boolean)
          .slice(0, config.phrasesPerWave)
      : []
    while (phrases.length < config.phrasesPerWave) {
      phrases.push(fallback[i].phrases[phrases.length % fallback[i].phrases.length])
    }
    output.push({ name: rawWave?.name || fallback[i].name, phrases })
  }
  return output
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Use POST with { "difficulty": "easy|normal|hard|veryhard" }.' })
  }

  const requested = String(req.body?.difficulty || 'normal').toLowerCase().replace(/\s+/g, '')
  const difficulty = MODE_CONFIG[requested] ? requested : 'normal'
  const challenge = ['boss', 'lab-drill'].includes(req.body?.challenge) ? req.body.challenge : 'run'
  const options = { challenge, focusKey: cleanKey(req.body?.focusKey) }
  const config =
    challenge === 'boss'
      ? { waveCount: 1, phrasesPerWave: 4, maxWords: 5, maxChars: 44 }
      : challenge === 'lab-drill'
        ? { waveCount: 1, phrasesPerWave: 3, maxWords: 5, maxChars: 44 }
        : MODE_CONFIG[difficulty]
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    return res.status(200).json({ source: 'fallback', waves: fallbackWaves(difficulty, options) })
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
        max_output_tokens: challenge === 'run' ? 720 : 360,
        input: [
          {
            role: 'system',
            content:
              'Generate safe typing-game phrases. Use lowercase ASCII only. Return JSON only. No personal data, secrets, API keys, profanity, copyrighted lyrics, copyrighted melodies, or real credentials.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              difficulty,
              challenge,
              focusKey: options.focusKey,
              waves: config.waveCount,
              phrasesPerWave: config.phrasesPerWave,
              maxWordsPerPhrase: config.maxWords,
              maxCharsPerPhrase: config.maxChars,
              instruction:
                challenge === 'boss'
                  ? `Make every phrase loaded with the letter ${options.focusKey}.`
                  : challenge === 'lab-drill'
                    ? `Make a focused drill that repeats the letter ${options.focusKey} without becoming nonsense.`
                    : 'Make funny software shipping phrases for a typing survival game.',
            }),
          },
        ],
        text: {
          format: {
            type: 'json_schema',
            name: 'typing_waves',
            schema: {
              type: 'object',
              additionalProperties: false,
              properties: {
                waves: {
                  type: 'array',
                  minItems: config.waveCount,
                  maxItems: config.waveCount,
                  items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                      name: { type: 'string', maxLength: 48 },
                      phrases: {
                        type: 'array',
                        minItems: config.phrasesPerWave,
                        maxItems: config.phrasesPerWave,
                        items: { type: 'string', maxLength: config.maxChars },
                      },
                    },
                    required: ['phrases'],
                  },
                },
              },
              required: ['waves'],
            },
          },
        },
      }),
    })

    if (!response.ok) {
      return res.status(200).json({ source: 'fallback', waves: fallbackWaves(difficulty, options) })
    }

    const data = await response.json()
    const text = data.output_text || data.output?.[0]?.content?.[0]?.text
    const parsed = JSON.parse(text)
    return res.status(200).json({ source: 'openai', waves: normalizeWaves(difficulty, parsed.waves, options) })
  } catch {
    return res.status(200).json({ source: 'fallback', waves: fallbackWaves(difficulty, options) })
  }
}

