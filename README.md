# Type to Survive: 8:59

A modern daily-playable typing survival game with keystroke analytics, an AI typing coach, heatmaps, custom drills, procedural music, Daily Challenge, settings, and polished result sharing.

The game does not just call an AI. It measures exactly how you fail at the keystroke level, the model turns that into coaching, and then the game generates a challenge that drills your specific weakness. The AI does something a static game cannot.

## Play

```bash
npm install
npm run dev
```

Open the local Vite URL and press `Enter` to start. The game works without API access and remains fully playable offline with local waves, local coaching, local boss drills, local daily challenges, and local result cards.

## Main Actions

- `Start`: begin the selected difficulty.
- `Daily Challenge`: play the date-seeded daily run, same words and difficulty for everyone that day.
- `AI Coach`: check the server-side coach route and see how AI drills unlock after 3 saved runs.
- `Settings`: tune volume, music intensity, screen shake, reduced motion, font size, tone preset, and reset progress.

## Modes And Replay

- Easy, Normal, Hard, and Very Hard change monster speed, timer pressure, word length, mistake penalty, and wave count.
- Daily Challenge uses today's date as a seed and saves a local daily streak.
- Nemesis Boss creates a focused challenge for the weakest key.
- Coach Lab runs short tests, aggregates weak spots, and generates a custom drill.

## AI Coach

- Records every keypress: expected key, typed key, previous character, correctness, and latency.
- Reports weak letters, fastest clean letters, slowest letters, weak bigrams, confusions, and nemesis key.
- Shows the compact coach chain: `Finds weak letters -> Coaches you -> Generates drills -> Tracks progress`.
- Result screen includes AI status: `Local Coach Demo` or `OpenAI Coach Active`.
- API calls fail gracefully and local coach/demo mode remains playable.

## Music And Feel

Correct keys build original procedural melodies. Combos add richer harmony, completed words play chords, wave changes play a larger sting, and wrong keys play a short glitch. Sound uses generated Web Audio only: no copyrighted songs, melodies, lyrics, or artist references.

Settings include volume, music intensity (`Calm`, `Normal`, `Hype`), screen shake (`Off`, `Low`, `Normal`), reduced motion, font size, and tone preset (`Piano`, `Chiptune`, `Soft`).

## Sharing

- `Copy Result` copies mode, score, WPM, accuracy, rank, nemesis key, and a link placeholder.
- `Save Result Card` downloads a polished PNG social card with title, mode, score, WPM, accuracy, rank, nemesis key, mini keyboard heatmap, and "Can you beat my run?"
- Progress is saved locally: total runs, best score per mode, best WPM, best accuracy, nemesis history, daily streak, and improvement per key.

## Serverless APIs

- `POST /api/generate-waves`: optionally generates normal waves, nemesis boss waves, or lab drills.
- `POST /api/coach`: optionally turns compact aggregate typing stats into coaching.
- `POST /api/judge`: optionally creates a short run review.

`OPENAI_API_KEY` is only read inside Vercel serverless API files through `process.env.OPENAI_API_KEY`. The frontend never reads or exposes API keys, and the game intentionally does not provide a browser text box for raw OpenAI keys because browser-entered keys can leak. Set the key in Vercel environment variables; players and judges do not need their own API key.

## Safety

- `.env`, `.env.local`, and `.env.*.local` are ignored.
- API inputs are compact, sanitized run summaries or difficulty/focus-key settings.
- API outputs are capped and sanitized before gameplay uses them.
- The game remains playable offline.

## Build

```bash
npm run build
```
