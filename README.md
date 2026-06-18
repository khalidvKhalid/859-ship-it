# Type to Survive: 8:59

Playable link: [https://859-ship-it.vercel.app/](https://859-ship-it.vercel.app/)

GitHub repo: [https://github.com/khalidvKhalid/859-ship-it](https://github.com/khalidvKhalid/859-ship-it)

Type to Survive: 8:59 is an arcade typing game with two main play styles and a coach mode. It combines a monster chase typing survival game with a MIDI-powered Synthesia-style piano typing mode, then turns typing stats into local or AI-assisted practice.

## Modes

- **Monsters**: type faster to outrun monsters before the 8:59 deadline. Correct typing builds distance, completed words give boosts, and mistakes let the monsters close in.
- **Piano**: type correctly to play MIDI notes like a Synthesia typing game. One correct letter plays one MIDI note, wrong letters do not advance the song, and the selected MIDI file drives the falling notes.
- **AI Coach Lab**: unlocks after 3 games and creates drills based on weak letters, missed keys, slow keys, and mistakes.

## Controls

- Type letters to play.
- Press `ESC` during a run to open pause/options.
- Choose a mode, choose a song or difficulty when shown, then press Start.

## AI Coach

The game works without an API key. Local fallback coaching is always available and uses saved typing stats to produce feedback, weak-key analysis, heatmaps, and drills.

OpenAI coaching can be enabled server-side on Vercel by setting `OPENAI_API_KEY` in the project environment variables. The API key is read only by serverless API routes. No API key is stored in or exposed to the frontend.

## Codex Collaboration

Codex helped build, refactor, and polish the combined prototype, including:

- Monster Run gameplay tuning, chase visuals, feedback, stats, and result flow.
- Piano Typing mode with MIDI-driven note playback, song selection, C4.wav sample support, and generated piano fallback.
- Shared result screen, keyboard heatmap, coach summaries, Nemesis Boss, AI Coach Lab unlocks, and local progress storage.
- Public submission cleanup and deployment readiness.

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
