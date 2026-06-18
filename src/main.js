import './style.css'
import { Midi } from '@tonejs/midi'

const VIEW_WIDTH = 1280
const VIEW_HEIGHT = 720
const SONGS_URL = '/songs/songs.json'
const SAMPLE_ROOT = '/samples/piano'
const RUN_PROGRESS_KEY = 'ship-it-combined-progress-v1'
const TEST_DURATION = 60
const QUEUE_SIZE = 12
const LANE_COUNT = 12
const LANE_LEFT = 112
const LANE_RIGHT = VIEW_WIDTH - 112
const HIT_Y = VIEW_HEIGHT - 164
const NOTE_GAP = 68
const MIDI_PIXELS_PER_SECOND = 155
const SPAWN_Y = -120
const PARTICLE_GRAVITY = 220
const PHRASE_WORD_COUNTS = [5, 6, 5, 7, 4, 6]
const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('')
const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const BLACK_KEYS = new Set([1, 3, 6, 8, 10])
const DEFAULT_SONG = {
  title: "Death Note - L's Theme",
  midi: "/songs/Death Note - L's Theme.mid",
  mp3: '',
}
const RANDOM_SONG = {
  title: 'Random',
  midi: '',
  mp3: '',
  random: true,
}
const PIANO_SAMPLE_DEFS = [
  {
    name: 'C4',
    midi: 60,
    urls: [`${SAMPLE_ROOT}/C4.wav`, `${SAMPLE_ROOT}/c4.wav`],
  },
]

const GAME_MODES = [
  {
    id: 'monster',
    name: 'Monsters',
    kicker: 'Mode',
  },
  {
    id: 'piano',
    name: 'Piano',
    kicker: 'Mode',
  },
  {
    id: 'lab',
    name: 'AI Coach Lab',
    kicker: 'Mode',
  },
]

const DIFFICULTIES = [
  {
    name: 'Easy',
    correctPush: 0.048,
    mistakeDanger: 0.075,
    wordBoost: 0.05,
    drift: 0.004,
    startDanger: 0.28,
    scoreMultiplier: 0.85,
    timeLimit: 60,
    noteLimit: 110,
    monsterLetterTarget: 820,
    monsterStartDanger: 0.2,
    monsterSpeed: 0.011,
    monsterCorrectPush: 0.03,
    monsterWordBoost: 0.11,
    mistakePenalty: 45,
    wordDifficulty: 'Short survival words',
    phraseCounts: [3, 4, 3, 5],
    rankOffset: 8,
  },
  {
    name: 'Normal',
    correctPush: 0.038,
    mistakeDanger: 0.12,
    wordBoost: 0.038,
    drift: 0.008,
    startDanger: 0.34,
    scoreMultiplier: 1,
    timeLimit: 60,
    noteLimit: 140,
    monsterLetterTarget: 940,
    monsterStartDanger: 0.28,
    monsterSpeed: 0.018,
    monsterCorrectPush: 0.026,
    monsterWordBoost: 0.074,
    mistakePenalty: 70,
    wordDifficulty: 'Mixed launch words',
    phraseCounts: [4, 5, 5, 6],
    rankOffset: 0,
  },
  {
    name: 'Hard',
    correctPush: 0.03,
    mistakeDanger: 0.16,
    wordBoost: 0.028,
    drift: 0.014,
    startDanger: 0.42,
    scoreMultiplier: 1.18,
    timeLimit: 60,
    noteLimit: 170,
    monsterLetterTarget: 1080,
    monsterStartDanger: 0.36,
    monsterSpeed: 0.028,
    monsterCorrectPush: 0.021,
    monsterWordBoost: 0.06,
    mistakePenalty: 105,
    wordDifficulty: 'Longer pressure words',
    phraseCounts: [5, 6, 6, 7],
    rankOffset: -8,
  },
  {
    name: 'Very Hard',
    correctPush: 0.024,
    mistakeDanger: 0.29,
    wordBoost: 0.02,
    drift: 0.02,
    startDanger: 0.5,
    scoreMultiplier: 1.4,
    timeLimit: 60,
    noteLimit: 210,
    monsterLetterTarget: 1240,
    monsterStartDanger: 0.44,
    monsterSpeed: 0.042,
    monsterCorrectPush: 0.016,
    monsterWordBoost: 0.052,
    mistakePenalty: 150,
    wordDifficulty: 'Dense boss words',
    phraseCounts: [6, 7, 7, 8],
    rankOffset: -16,
  },
]

const TYPE_WORD_BANKS = {
  Easy: 'calm light note song flow key play tone soft clear hand music bright simple melody gentle quiet warm tap smooth easy chord piano sweet clean focus glow'.split(' '),
  Normal: 'letters unlock melody type falling song correct keys make color music waits hands rhythm pattern silver echo pulse tempo stream note names soft sustain measure harmony'.split(' '),
  Hard: 'syncopated phrases shimmer pressure precise fingers cadence octave sustain measure timing interval velvet resonance flowing practice accuracy reaction keyboard lantern crystal movement'.split(' '),
  'Very Hard': 'polyphonic velocity labyrinth cascading arpeggio relentless chromatic pressure precision resonance counterpoint modulation nocturne sonata overtone glissando tremolo progression expression'.split(' '),
}

const MONSTER_WORD_BANKS = {
  Easy: 'run dash ship safe bug test build green clean type brave sprint quick escape demo code'.split(' '),
  Normal: 'scope deadline merge conflict deploy branch review cursor sprint rhythm survive pressure'.split(' '),
  Hard: 'rollback telemetry incident refactor checkpoint migration bottleneck regression observability'.split(' '),
  'Very Hard': 'environmental cascading synchronization authorization initialization nondeterministic production'.split(' '),
}

const MONSTER_TYPES = [
  {
    id: 'scope',
    name: 'Scope Creep',
    color: '#46d9ff',
    role: 'steady chase',
  },
  {
    id: 'deadline',
    name: 'Deadline Demon',
    color: '#ff5f8f',
    role: 'late rush',
  },
  {
    id: 'merge',
    name: 'Merge Conflict',
    color: '#f7d354',
    role: 'screen shake',
  },
  {
    id: 'env',
    name: 'Env Leaker',
    color: '#65f09a',
    role: 'mistake surge',
  },
]

const NOTE_COLORS = [
  '#46d9ff',
  '#65f09a',
  '#f7d354',
  '#ff8b5c',
  '#ff5f8f',
  '#b782ff',
  '#7db0ff',
  '#4ce0c6',
  '#d6f75b',
  '#ffbd66',
  '#f77ab8',
  '#9fe8ff',
]

const FALLBACK_NOTES = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79].map((midi, index) =>
  makeNote({
    midi,
    duration: 0.22 + (index % 4) * 0.06,
    time: index * 0.24,
    velocity: 0.8,
  }),
)

const app = document.querySelector('#app')

app.innerHTML = `
  <main class="shell">
    <section class="game-wrap" aria-label="Type to Survive game">
      <canvas id="game" aria-label="Type to Survive"></canvas>
      <div class="sound-toggle" role="group" aria-label="Sound mode">
        <button type="button" class="active" data-sound-mode="piano" aria-pressed="true">Piano</button>
        <button type="button" data-sound-mode="synth" aria-pressed="false">Synth</button>
      </div>
      <div class="menu-overlay" id="menuOverlay" hidden>
        <div class="menu-panel" role="dialog" aria-labelledby="menuTitle" aria-modal="false">
          <div class="menu-header">
            <span class="menu-kicker" id="menuKicker">Type to Survive</span>
            <h1 id="menuTitle">Monster Run Mode</h1>
          </div>

          <div class="menu-grid">
            <section class="menu-section mode-section" aria-labelledby="modeMenuTitle">
              <h2 id="modeMenuTitle">Mode</h2>
              <div class="main-mode-grid" id="modeChoices"></div>
            </section>

            <section class="menu-section song-section" id="songSection" aria-labelledby="songMenuTitle">
              <h2 id="songMenuTitle">Song</h2>
              <div class="choice-list" id="songChoices"></div>
            </section>

            <section class="menu-section" aria-labelledby="difficultyMenuTitle">
              <h2 id="difficultyMenuTitle">Difficulty</h2>
              <div class="mode-grid" id="difficultyChoices"></div>
            </section>
          </div>

          <div class="menu-footer">
            <p class="menu-meta" id="menuMeta"></p>
            <button type="button" class="start-button" id="startButton">Start Test</button>
          </div>
        </div>
      </div>
    </section>
  </main>
`

const canvas = document.querySelector('#game')
const wrap = document.querySelector('.game-wrap')
const ctx = canvas.getContext('2d')
const soundButtons = [...document.querySelectorAll('[data-sound-mode]')]
const menuOverlay = document.querySelector('#menuOverlay')
const menuKicker = document.querySelector('#menuKicker')
const menuTitle = document.querySelector('#menuTitle')
const modeChoices = document.querySelector('#modeChoices')
const songSection = document.querySelector('#songSection')
const songChoices = document.querySelector('#songChoices')
const difficultyChoices = document.querySelector('#difficultyChoices')
const menuMeta = document.querySelector('#menuMeta')
const startButton = document.querySelector('#startButton')

canvas.tabIndex = 0

let audioContext = null
let masterGain = null
let instrumentBus = null
let pianoSamples = []
let pianoStatus = 'Generated Piano'
let soundMode = 'piano'
let heldChordVoices = []
let pianoSampleLoadAttempted = false

let state = 'loading'
let midiStatusText = 'Loading songs'
let songCatalog = [DEFAULT_SONG]
let selectedGameModeIndex = 0
let selectedSongIndex = 0
let selectedDifficultyIndex = 1
let selectedSong = DEFAULT_SONG
let songNotes = []
let songDurationSeconds = 0
let runNotes = []
let typingPhrases = []
let activeNotes = []
let particles = []
let ripples = []
let floatingTexts = []
let noteIndex = 0
let phraseIndex = 0
let wordIndex = 0
let letterIndex = 0
let waitingForSpace = false
let wordHadMistake = false
let score = 0
let combo = 0
let bestCombo = 0
let mistakes = 0
let correctLetters = 0
let totalLetterAttempts = 0
let completedWords = 0
let timeLimit = TEST_DURATION
let timeRemaining = TEST_DURATION
let danger = 0.34
let dangerPulse = 0
let resultTitle = 'Run Complete'
let goodPulse = 0
let errorPulse = 0
let chordPulse = 0
let streakPulse = 0
let shake = 0
let warningText = ''
let warningTimer = 0
let startAt = performance.now()
let lastTime = performance.now()
let loadedFromMidi = false
let playedNotes = []
let keyGlows = Array(LANE_COUNT).fill(0)
let keyStats = makeEmptyKeyStats()
let confusions = {}
let lastInputAt = performance.now()
let lastResultSummary = null
let selectedResultKey = 'a'
let resultButtons = []
let pauseButtons = []
let coachRequestId = 0
let runnerSpeed = 0
let runnerLead = 0
let runnerStride = 0
let monsterActors = []
let soundEnabled = true
let runVariant = 'normal'
let labWordBank = []
let labFocusKey = 'a'
let savedProgress = loadRunProgress()

function isLetter(value) {
  return /^[a-z]$/i.test(value)
}

function makeEmptyKeyStats() {
  const stats = {}
  for (const key of LETTERS) {
    stats[key] = {
      key,
      attempts: 0,
      correct: 0,
      errors: 0,
      latencySum: 0,
      avgLatency: 0,
      errorRate: 0,
    }
  }
  return stats
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function lerp(from, to, amount) {
  return from + (to - from) * amount
}

function shuffleWords(words) {
  const shuffled = [...words]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

function getRandomPianoWordPool() {
  const words = Object.values(TYPE_WORD_BANKS).flat()
  return shuffleWords([...new Set(words)])
}

function noteName(midi) {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const clean = Math.round(Number(midi) || 60)
  return `${names[((clean % 12) + 12) % 12]}${Math.floor(clean / 12) - 1}`
}

function midiToFrequency(midi) {
  return 440 * 2 ** ((midi - 69) / 12)
}

function noteLane(midi) {
  return ((Math.round(midi) % LANE_COUNT) + LANE_COUNT) % LANE_COUNT
}

function laneX(lane) {
  const laneWidth = (LANE_RIGHT - LANE_LEFT) / LANE_COUNT
  return LANE_LEFT + laneWidth * (lane + 0.5)
}

function makeNote(note) {
  const midi = Number(note.midi)
  const lane = noteLane(midi)
  return {
    midi,
    name: note.name || noteName(midi),
    duration: clamp(Number(note.duration) || 0.18, 0.08, 1.6),
    velocity: clamp(Number(note.velocity) || 0.75, 0.25, 1),
    time: Number(note.time) || 0,
    lane,
    color: NOTE_COLORS[lane],
  }
}

function makeVisualNote(absoluteIndex, queuePosition) {
  const note = runNotes[absoluteIndex]
  const targetY = isPianoMode() ? getPianoNoteTargetY(note) : HIT_Y - queuePosition * NOTE_GAP
  return {
    id: absoluteIndex,
    note,
    x: laneX(note.lane),
    y: Math.min(SPAWN_Y - queuePosition * 24, targetY - 96),
    targetY,
    alpha: 0,
    wobble: Math.random() * Math.PI * 2,
  }
}

function getSongCursorTime() {
  const note = runNotes[noteIndex]
  if (note) return note.time
  const last = runNotes[runNotes.length - 1]
  return last ? last.time + last.duration : 0
}

function getPianoNoteTargetY(note, cursorTime = getSongCursorTime()) {
  const delta = Math.max(0, (note?.time || 0) - cursorTime)
  return clamp(HIT_Y - delta * MIDI_PIXELS_PER_SECOND, SPAWN_Y, HIT_Y)
}

function getCurrentPhrase() {
  return typingPhrases[phraseIndex] || { words: [], text: '' }
}

function getCurrentPhraseWords() {
  return getCurrentPhrase().words
}

function getCurrentWord() {
  return getCurrentPhraseWords()[wordIndex] || ''
}

function getExpectedChar() {
  const word = getCurrentWord()
  return word[letterIndex] || ''
}

function getVisibleSoundStatus() {
  return soundMode === 'piano' ? pianoStatus : 'Synth'
}

function getSelectedDifficulty() {
  return DIFFICULTIES[selectedDifficultyIndex] || DIFFICULTIES[1]
}

function getSelectedGameMode() {
  return GAME_MODES[selectedGameModeIndex] || GAME_MODES[0]
}

function isPianoMode() {
  return getSelectedGameMode().id === 'piano'
}

function isMonsterMode() {
  return getSelectedGameMode().id === 'monster'
}

function isLabMode() {
  return getSelectedGameMode().id === 'lab'
}

function isChaseMode() {
  return isMonsterMode() || isLabMode()
}

function isLabUnlocked() {
  return (savedProgress.totalRuns || 0) >= 3
}

function loadRunProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RUN_PROGRESS_KEY) || '{}') || {}
    return {
      totalRuns: Number(parsed.totalRuns || 0),
      keyStats: parsed.keyStats || {},
      lastCoachSource: parsed.lastCoachSource || 'fallback',
    }
  } catch {
    return { totalRuns: 0, keyStats: {}, lastCoachSource: 'fallback' }
  }
}

function saveRunProgress() {
  try {
    localStorage.setItem(RUN_PROGRESS_KEY, JSON.stringify(savedProgress))
  } catch {
    // Progress unlocks are optional; the game still works without storage.
  }
}

function recordRunProgress(summary) {
  savedProgress.totalRuns = Number(savedProgress.totalRuns || 0) + 1
  savedProgress.lastCoachSource = summary.coachSource || savedProgress.lastCoachSource || 'fallback'
  savedProgress.keyStats = savedProgress.keyStats || {}

  for (const stats of Object.values(keyStats)) {
    if (!stats.attempts) continue
    const aggregate = savedProgress.keyStats[stats.key] || {
      key: stats.key,
      attempts: 0,
      errors: 0,
      latencySum: 0,
    }
    aggregate.attempts += stats.attempts
    aggregate.errors += stats.errors
    aggregate.latencySum += stats.latencySum
    savedProgress.keyStats[stats.key] = aggregate
  }

  saveRunProgress()
}

function getWorstSavedKey() {
  const entries = Object.values(savedProgress.keyStats || {})
  if (!entries.length) return 'e'
  const worst = entries
    .map((stats) => ({
      ...stats,
      errorRate: stats.attempts ? stats.errors / stats.attempts : 0,
      avgLatency: stats.attempts ? stats.latencySum / stats.attempts : 0,
      score: (stats.attempts ? stats.errors / stats.attempts : 0) * 100 + (stats.attempts ? stats.latencySum / stats.attempts : 0) / 70,
    }))
    .sort((a, b) => b.score - a.score || b.errors - a.errors)[0]
  return worst?.key || 'e'
}

function syncModeChrome() {
  const mode = getSelectedGameMode()
  wrap.dataset.mode = mode.id
  wrap.classList.toggle('monster-mode', mode.id === 'monster')
  wrap.classList.toggle('piano-mode', mode.id === 'piano')
  wrap.classList.toggle('lab-mode', mode.id === 'lab')
  wrap.setAttribute('aria-label', `${mode.name} game`)
  canvas.setAttribute('aria-label', mode.name)
}

function renderMenu() {
  if (!menuOverlay || !modeChoices || !songChoices || !difficultyChoices || !menuMeta) return

  syncModeChrome()

  const visible = state === 'select'
  menuOverlay.hidden = !visible
  if (!visible) return

  const mode = getSelectedGameMode()

  if (menuKicker) menuKicker.textContent = 'Ship It'
  if (menuTitle) menuTitle.textContent = 'Choose Mode'
  if (songSection) songSection.hidden = !isPianoMode()
  difficultyChoices.closest('.menu-section').hidden = !isMonsterMode()

  modeChoices.replaceChildren(
    ...GAME_MODES.map((item, index) => {
      const active = index === selectedGameModeIndex
      const locked = item.id === 'lab' && !isLabUnlocked()
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `main-mode-choice${active ? ' active' : ''}${locked ? ' locked' : ''}`
      button.setAttribute('aria-pressed', String(active))
      button.disabled = locked

      const title = document.createElement('span')
      title.className = 'mode-title'
      title.textContent = item.name

      button.append(title)
      if (locked) {
        const lock = document.createElement('span')
        lock.className = 'mode-lock'
        lock.textContent = 'Unlocks after 3 games'
        button.append(lock)
      }
      button.addEventListener('click', () => {
        if (locked) return
        selectedGameModeIndex = index
        if (item.id === 'lab') {
          selectedDifficultyIndex = Math.max(selectedDifficultyIndex, 2)
        }
        runVariant = item.id === 'lab' ? 'lab' : 'normal'
        renderMenu()
        canvas.focus()
      })
      return button
    }),
  )

  const menuSongs = isPianoMode() ? [RANDOM_SONG, ...songCatalog] : []
  songChoices.replaceChildren(
    ...menuSongs.map((song, choiceIndex) => {
      const index = song.random ? -1 : choiceIndex - 1
      const active = index === selectedSongIndex
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `menu-choice${active ? ' active' : ''}`
      button.setAttribute('aria-pressed', String(active))

      const marker = document.createElement('span')
      marker.className = 'choice-marker'
      marker.textContent = active ? '>' : ''

      const labelWrap = document.createElement('span')
      labelWrap.className = 'choice-main'

      const title = document.createElement('span')
      title.className = 'choice-title'
      title.textContent = song.title

      labelWrap.append(title)
      button.append(marker, labelWrap)
      button.addEventListener('click', () => {
        selectedSongIndex = index
        selectedSong = song.random ? RANDOM_SONG : song
        renderMenu()
        canvas.focus()
      })
      return button
    }),
  )

  difficultyChoices.replaceChildren(
    ...DIFFICULTIES.map((item, index) => {
      const active = index === selectedDifficultyIndex
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `mode-choice${active ? ' active' : ''}`
      button.setAttribute('aria-pressed', String(active))

      const title = document.createElement('span')
      title.className = 'mode-title'
      title.textContent = item.name

      button.append(title)
      button.addEventListener('click', () => {
        selectedDifficultyIndex = index
        renderMenu()
        canvas.focus()
      })
      return button
    }),
  )

  const selectedMode = getSelectedGameMode()
  const selectedLocked = selectedMode.id === 'lab' && !isLabUnlocked()
  if (isPianoMode()) {
    menuMeta.textContent = selectedSongIndex < 0
      ? 'Random song'
      : `Song: ${(songCatalog[selectedSongIndex] || DEFAULT_SONG).title}`
  } else {
    menuMeta.textContent = isLabUnlocked() ? `${savedProgress.totalRuns} games played` : `${Math.max(0, 3 - savedProgress.totalRuns)} games to unlock lab`
  }
  startButton.hidden = selectedLocked
  startButton.textContent = `Start ${selectedMode.name}`
}

function songAssetUrl(value, fallback) {
  const clean = String(value || '').trim()
  if (!clean) return fallback
  if (clean.startsWith('/')) return clean
  if (/^https?:\/\//i.test(clean)) return clean
  return `/songs/${clean}`
}

function normalizeSongEntry(entry, index) {
  if (typeof entry === 'string') {
    const midi = songAssetUrl(entry, DEFAULT_SONG.midi)
    return {
      title: entry.replace(/\.[^.]+$/, '') || `Song ${index + 1}`,
      midi,
      mp3: '',
    }
  }

  if (!entry || typeof entry !== 'object') return null

  const title = entry.title || entry.name || entry.label || `Song ${index + 1}`
  const midi = songAssetUrl(entry.midi || entry.file || entry.src || entry.url, DEFAULT_SONG.midi)
  const mp3 = songAssetUrl(entry.mp3 || entry.preview || entry.audio || '', '')
  return { title, midi, mp3 }
}

async function loadSongCatalog() {
  try {
    const response = await fetch(SONGS_URL, { cache: 'no-store' })
    if (!response.ok) throw new Error('songs.json missing')

    const json = await response.json()
    const source = Array.isArray(json) ? json : json.songs
    const parsed = (Array.isArray(source) ? source : [])
      .map(normalizeSongEntry)
      .filter(Boolean)

    return parsed.length ? parsed : [DEFAULT_SONG]
  } catch {
    return [DEFAULT_SONG]
  }
}

function buildTypingPhrases(targetLetters, sourceOverride = null) {
  const difficulty = getSelectedDifficulty()
  const sourceWords = sourceOverride || getRandomPianoWordPool()
  const phraseCounts = difficulty.phraseCounts || PHRASE_WORD_COUNTS
  const words = []
  let letters = 0
  let index = 0

  while (letters < targetLetters) {
    const base = sourceWords[index % sourceWords.length]
    const remaining = targetLetters - letters
    const word = base.length <= remaining ? base : base.slice(0, remaining)
    words.push(word)
    letters += word.length
    index += 1
  }

  const phrases = []
  let cursor = 0
  let phraseSizeIndex = 0

  while (cursor < words.length) {
    const remaining = words.length - cursor
    let count = phraseCounts[phraseSizeIndex % phraseCounts.length]
    if (remaining <= count + 2) count = remaining

    const phraseWords = words.slice(cursor, cursor + count)
    phrases.push({
      words: phraseWords,
      text: phraseWords.join(' '),
    })
    cursor += count
    phraseSizeIndex += 1
  }

  return phrases
}

function prepareRun() {
  if (isChaseMode()) {
    prepareMonsterRun()
    return
  }

  const noteLimit = getPianoNoteTargetCount(TEST_DURATION)
  runNotes = []
  typingPhrases = []
  extendRunStream(noteLimit)
  resetRun()
}

function prepareMonsterRun() {
  const difficulty = getSelectedDifficulty()
  runNotes = []
  typingPhrases = []
  extendMonsterStream(difficulty.monsterLetterTarget || 940)
  resetRun()
  danger = runVariant === 'nemesis'
    ? 0.58
    : runVariant === 'lab'
      ? 0.46
      : difficulty.monsterStartDanger ?? difficulty.startDanger
  runnerSpeed = runVariant === 'nemesis' ? 0.1 : 0.22
  runnerLead = runVariant === 'nemesis' ? 0.03 : runVariant === 'lab' ? 0.08 : 0.18
  runnerStride = 0
  monsterActors = createMonsterActors()
}

async function setupLabFromSavedStats() {
  labFocusKey = getWorstSavedKey()
  labWordBank = buildFocusWordBank(labFocusKey)

  try {
    const response = await fetch('/api/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'AI Coach Lab',
        won: false,
        score: 0,
        wpm: 0,
        accuracy: 100,
        combo: 0,
        nemesisKey: labFocusKey,
        summary: {
          nemesisKey: labFocusKey,
          weakLetters: [labFocusKey],
          slowestLetters: [labFocusKey],
          fastestCleanLetters: [],
          confusions: [],
        },
      }),
    })
    if (!response.ok) throw new Error('coach unavailable')
    const coach = await response.json()
    if (coach?.source === 'openai' && isLetter(coach.focusKey)) {
      labFocusKey = coach.focusKey.toLowerCase()
      labWordBank = buildFocusWordBank(labFocusKey)
      savedProgress.lastCoachSource = 'openai'
    } else {
      savedProgress.lastCoachSource = 'fallback'
    }
    saveRunProgress()
  } catch {
    savedProgress.lastCoachSource = 'fallback'
    saveRunProgress()
  }
}

function getSelectedSongForRun() {
  if (!songCatalog.length) return DEFAULT_SONG
  if (selectedSongIndex < 0) {
    return songCatalog[Math.floor(Math.random() * songCatalog.length)] || DEFAULT_SONG
  }
  return songCatalog[selectedSongIndex] || DEFAULT_SONG
}

function buildFocusWordBank(key) {
  const focus = String(key || 'e').toLowerCase().slice(0, 1)
  const baseWords = [
    'press',
    'repeat',
    'target',
    'steady',
    'letter',
    'better',
    'center',
    'reset',
    'streak',
    'recover',
    'perfect',
    'pressure',
    'pattern',
    'practice',
    'accuracy',
    'reaction',
    'survive',
    'control',
  ]
  const focusWords = baseWords
    .map((word) => (word.includes(focus) ? word : `${focus}${word}`))
    .map((word) => word.replace(/[^a-z]/g, '').slice(0, 12))
    .filter((word) => word.length >= 3)
  return [...new Set([...focusWords, `${focus}rush`, `${focus}focus`, `${focus}streak`, `${focus}boost`])]
}

function getUsableSongNotes() {
  return songNotes.length ? songNotes : FALLBACK_NOTES
}

function getSongLoopDuration() {
  if (songDurationSeconds > 0) return songDurationSeconds
  const notes = getUsableSongNotes()
  return Math.max(1, ...notes.map((note) => note.time + note.duration))
}

function getPianoNoteTargetCount(seconds = TEST_DURATION) {
  const notes = getUsableSongNotes()
  if (!notes.length) return 180
  const visibleWindow = 3.2
  const count = notes.filter((note) => note.time <= seconds + visibleWindow).length
  return clamp(count + QUEUE_SIZE + 24, 180, Math.max(220, notes.length))
}

function extendRunStream(noteCount) {
  const usableNotes = getUsableSongNotes()
  if (!usableNotes.length) return

  const safeCount = Math.max(0, Math.ceil(noteCount))
  const start = runNotes.length
  const loopDuration = getSongLoopDuration()
  for (let i = 0; i < safeCount; i += 1) {
    const absoluteIndex = start + i
    const sourceIndex = absoluteIndex % usableNotes.length
    const source = usableNotes[sourceIndex]
    const loopOffset = Math.floor(absoluteIndex / usableNotes.length) * loopDuration
    runNotes.push({ ...source, time: source.time + loopOffset })
  }

  typingPhrases.push(...buildTypingPhrases(safeCount))
}

function extendMonsterStream(letterCount) {
  const safeCount = Math.max(0, Math.ceil(letterCount))
  const start = runNotes.length

  for (let i = 0; i < safeCount; i += 1) {
    const source = FALLBACK_NOTES[(start + i) % FALLBACK_NOTES.length]
    runNotes.push({ ...source })
  }

  const sourceWords = runVariant === 'lab' || runVariant === 'nemesis'
    ? labWordBank
    : MONSTER_WORD_BANKS[getSelectedDifficulty().name] || MONSTER_WORD_BANKS.Normal
  typingPhrases.push(...buildTypingPhrases(safeCount, sourceWords))
}

function ensureStreamAhead() {
  if (state === 'done') return

  if (isChaseMode()) {
    const minimumLetters = noteIndex + 160
    if (runNotes.length < minimumLetters) {
      extendMonsterStream(Math.max(360, minimumLetters - runNotes.length))
    }
    return
  }

  const minimumNotes = noteIndex + QUEUE_SIZE + 48
  if (runNotes.length < minimumNotes) {
    extendRunStream(Math.max(96, minimumNotes - runNotes.length))
  }
}

function resetRun() {
  const difficulty = getSelectedDifficulty()
  releaseHeldChord()
  noteIndex = 0
  phraseIndex = 0
  wordIndex = 0
  letterIndex = 0
  waitingForSpace = false
  wordHadMistake = false
  activeNotes = []
  particles = []
  ripples = []
  floatingTexts = []
  playedNotes = []
  keyGlows = Array(LANE_COUNT).fill(0)
  keyStats = makeEmptyKeyStats()
  confusions = {}
  lastInputAt = performance.now()
  lastResultSummary = null
  selectedResultKey = 'a'
  resultButtons = []
  score = 0
  combo = 0
  bestCombo = 0
  mistakes = 0
  correctLetters = 0
  totalLetterAttempts = 0
  completedWords = 0
  timeLimit = difficulty.timeLimit || TEST_DURATION
  timeRemaining = timeLimit
  danger = difficulty.startDanger
  dangerPulse = 0
  resultTitle = 'Run Complete'
  goodPulse = 0
  errorPulse = 0
  chordPulse = 0
  streakPulse = 0
  shake = 0
  warningText = ''
  warningTimer = 0
  startAt = performance.now()
  syncActiveNotes()
}

function createMonsterActors() {
  return MONSTER_TYPES.map((monster, index) => ({
    ...monster,
    offset: index * 58,
    lane: index,
    wobble: Math.random() * Math.PI * 2,
    hit: 0,
    bite: 0,
    surge: 0,
  }))
}

async function loadSong(song = selectedSong) {
  selectedSong = song || DEFAULT_SONG
  midiStatusText = `Loading ${selectedSong.title}`
  try {
    const response = await fetch(selectedSong.midi, { cache: 'no-store' })
    if (!response.ok) throw new Error(`Could not load ${selectedSong.midi}`)

    const buffer = await response.arrayBuffer()
    const midi = new Midi(buffer)
    const parsedNotes = midi.tracks
      .flatMap((track) => track.notes || [])
      .map(makeNote)
      .filter((note) => Number.isFinite(note.midi))
      .sort((a, b) => a.time - b.time || a.midi - b.midi)

    if (!parsedNotes.length) throw new Error('No note events found')

    songNotes = parsedNotes
    songDurationSeconds = Math.max(...parsedNotes.map((note) => note.time + note.duration))
    loadedFromMidi = true
    midiStatusText = `Loaded ${parsedNotes.length} MIDI notes`
  } catch (error) {
    songNotes = [...FALLBACK_NOTES]
    songDurationSeconds = Math.max(...songNotes.map((note) => note.time + note.duration))
    loadedFromMidi = false
    midiStatusText = 'Using fallback notes'
    console.warn(error)
  }
}

async function loadPianoSamples() {
  const audio = ensureAudio()
  const loaded = []

  for (const sampleDef of PIANO_SAMPLE_DEFS) {
    const sample = await loadPianoSample(audio, sampleDef)
    if (sample) loaded.push(sample)
  }

  pianoSamples = loaded.sort((a, b) => a.midi - b.midi)
  pianoStatus = pianoSamples.length > 0 ? 'Sample Piano Loaded' : 'Generated Piano'
}

async function ensurePianoSamplesLoaded() {
  if (pianoSampleLoadAttempted) return
  pianoSampleLoadAttempted = true
  pianoStatus = 'Generated Piano'
  await loadPianoSamples()
}

async function loadPianoSample(audio, sampleDef) {
  for (const url of sampleDef.urls) {
    try {
      const response = await fetch(url)
      if (!response.ok) continue

      const buffer = await response.arrayBuffer()
      if (!isWaveBuffer(buffer)) continue

      return {
        ...sampleDef,
        buffer: await audio.decodeAudioData(buffer),
        url,
      }
    } catch {
      // Try the next casing or sample.
    }
  }

  return null
}

function isWaveBuffer(buffer) {
  if (buffer.byteLength < 12) return false
  const bytes = new Uint8Array(buffer, 0, 12)
  const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3])
  const wave = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11])
  return riff === 'RIFF' && wave === 'WAVE'
}

async function loadAssets() {
  songCatalog = await loadSongCatalog()
  selectedSongIndex = 0
  selectedSong = songCatalog[selectedSongIndex] || DEFAULT_SONG
  songNotes = []
  pianoSamples = []
  pianoStatus = 'Generated Piano'
  midiStatusText = 'Choose a song'
  state = 'select'
  syncModeChrome()
  renderMenu()
}

async function startRun() {
  if (state !== 'select' && state !== 'done') return
  if (isLabMode() && !isLabUnlocked()) return
  state = 'loading'
  renderMenu()
  await unlockAudio()

  if (isPianoMode()) {
    runVariant = 'normal'
    await ensurePianoSamplesLoaded()
    selectedSong = getSelectedSongForRun()
    await loadSong(selectedSong)
  } else {
    releaseHeldChord()
    songNotes = [...FALLBACK_NOTES]
    loadedFromMidi = false
    if (isLabMode()) {
      runVariant = 'lab'
      selectedDifficultyIndex = Math.max(selectedDifficultyIndex, 2)
      midiStatusText = 'Preparing coach lab'
      await setupLabFromSavedStats()
    } else if (runVariant === 'nemesis') {
      selectedDifficultyIndex = 3
      midiStatusText = 'Preparing nemesis boss'
    } else {
      runVariant = 'normal'
      midiStatusText = 'Preparing monster chase'
    }
  }

  prepareRun()
  state = 'playing'
  renderMenu()
  canvas.focus()
  playStartTone()
}

function finishRun(title = 'Run Complete') {
  if (state === 'done') return
  resultTitle = title
  releaseHeldChord()
  lastResultSummary = buildResultSummary()
  recordRunProgress(lastResultSummary)
  selectedResultKey = lastResultSummary.nemesisKey || 'a'
  resultButtons = []
  state = 'done'
  renderMenu()
  playFinishTone()
  requestCoachFeedback(lastResultSummary)
}

function advanceWordCursor() {
  const difficulty = getSelectedDifficulty()

  if (isPianoMode()) {
    danger = Math.max(0, danger - difficulty.wordBoost)
    dangerPulse = Math.max(dangerPulse, 0.45)
  }

  const words = getCurrentPhraseWords()
  if (wordIndex < words.length - 1) {
    wordIndex += 1
  } else {
    phraseIndex += 1
    wordIndex = 0
  }

  letterIndex = 0
  waitingForSpace = false
  wordHadMistake = false
  warningText = ''
  warningTimer = 0

  ensureStreamAhead()
  if (isPianoMode()) syncActiveNotes()
}

function completeWord() {
  if (isChaseMode()) {
    completeMonsterWord()
    return
  }

  const difficulty = getSelectedDifficulty()
  const clean = !wordHadMistake
  const word = getCurrentWord()
  waitingForSpace = false
  completedWords += 1
  chordPulse = 1
  goodPulse = 1
  streakPulse = 1
  shake = Math.max(shake, 0.34)
  score += Math.round((wordHadMistake ? 20 : 80 + Math.min(combo, 40)) * difficulty.scoreMultiplier)
  addChordFlash()
  addWordCompleteFeedback(word, clean)
  advanceWordCursor()
}

function handleTypedKey(key) {
  if (state !== 'playing') return

  if (key === ' ') return
  if (!isLetter(key)) return

  ensureStreamAhead()
  const expected = getExpectedChar()
  if (!expected) return

  if (key.toLowerCase() === expected.toLowerCase()) {
    recordTypingAttempt(expected, key, true)
    handleCorrectLetter()
  } else {
    recordTypingAttempt(expected, key, false)
    handleWrongLetter()
  }
}

function handleCorrectLetter() {
  if (isChaseMode()) {
    handleMonsterCorrectLetter()
    return
  }

  const difficulty = getSelectedDifficulty()
  ensureStreamAhead()
  const note = runNotes[noteIndex]
  const visual = activeNotes[0]
  if (!note || !visual) return

  combo += 1
  bestCombo = Math.max(bestCombo, combo)
  correctLetters += 1
  totalLetterAttempts += 1
  score += Math.round((20 + Math.min(combo * 2, 80)) * difficulty.scoreMultiplier)
  danger = Math.max(0, danger - difficulty.correctPush)
  if (combo >= 12) {
    danger = Math.max(0, danger - difficulty.correctPush * 0.35)
  }
  dangerPulse = Math.max(dangerPulse, 0.3)
  goodPulse = 1
  streakPulse = Math.max(streakPulse, combo % 8 === 0 ? 1 : 0.34)
  keyGlows[note.lane] = 1
  playedNotes.push(note)
  if (playedNotes.length > 12) playedNotes.shift()

  playMidiNote(note)
  addHitFeedback(visual)
  if (combo > 0 && combo % 10 === 0) {
    addFloatingText(`${combo} COMBO`, visual.x, HIT_Y - 112, '#f7d354', 1.1)
  }

  noteIndex += 1
  letterIndex += 1
  syncActiveNotes()

  if (letterIndex >= getCurrentWord().length) {
    completeWord()
  }
}

function handleWrongLetter() {
  if (isChaseMode()) {
    handleMonsterWrongLetter()
    return
  }

  const difficulty = getSelectedDifficulty()
  mistakes += 1
  totalLetterAttempts += 1
  combo = 0
  wordHadMistake = true
  danger = Math.min(1, danger + difficulty.mistakeDanger)
  dangerPulse = 1
  errorPulse = 0.75
  streakPulse = 0
  shake = Math.max(shake, 0.38)

  const target = activeNotes[0]
  addParticles(target?.x ?? VIEW_WIDTH / 2, HIT_Y, '#ff5f8f', 12, 135, 'glitch')
  addFloatingText('MISS', target?.x ?? VIEW_WIDTH / 2, HIT_Y - 96, '#ff5f8f', 0.9)
  playWrongTone(0.75)
}

function handleMonsterCorrectLetter() {
  const difficulty = getSelectedDifficulty()
  ensureStreamAhead()
  const note = runNotes[noteIndex] || FALLBACK_NOTES[noteIndex % FALLBACK_NOTES.length]
  const comboBoost = clamp(combo / 30, 0, 1)

  combo += 1
  bestCombo = Math.max(bestCombo, combo)
  correctLetters += 1
  totalLetterAttempts += 1
  score += Math.round((18 + Math.min(combo * 2.4, 95)) * difficulty.scoreMultiplier)
  runnerSpeed = clamp(runnerSpeed + 0.068 + comboBoost * 0.024, 0, 1)
  runnerLead = clamp(runnerLead + 0.018 + comboBoost * 0.01, 0, 1)
  danger = Math.max(0, danger - difficulty.monsterCorrectPush - comboBoost * 0.007)
  dangerPulse = Math.max(dangerPulse, 0.36)
  goodPulse = 1
  streakPulse = Math.max(streakPulse, combo % 8 === 0 ? 1 : 0.34)
  keyGlows[note.lane] = 1
  playedNotes.push(note)
  if (playedNotes.length > 12) playedNotes.shift()

  playMonsterBlip(note, combo)
  addRunnerHitFeedback(note)
  if (combo > 0 && combo % 10 === 0) {
    const runner = getRunnerVisual()
    addFloatingText(`${combo} COMBO`, runner.x + 40, runner.y - 112, '#f7d354', 1.05)
  }

  noteIndex += 1
  letterIndex += 1

  if (letterIndex >= getCurrentWord().length) {
    completeWord()
  }
}

function handleMonsterWrongLetter() {
  const difficulty = getSelectedDifficulty()
  const runner = getRunnerVisual()
  const envPressure = monsterActors.some((monster) => monster.id === 'env') ? 0.018 : 0

  mistakes += 1
  totalLetterAttempts += 1
  combo = 0
  wordHadMistake = true
  score = Math.max(0, score - Math.round(difficulty.mistakePenalty * difficulty.scoreMultiplier))
  runnerSpeed = clamp(runnerSpeed - 0.28, 0, 1)
  runnerLead = clamp(runnerLead - 0.12, 0, 1)
  const bossPenalty = runVariant === 'nemesis' ? 0.14 : runVariant === 'lab' ? 0.07 : 0
  danger = Math.min(1, danger + difficulty.mistakeDanger + envPressure + bossPenalty)
  dangerPulse = 1
  errorPulse = 0.75
  streakPulse = 0
  shake = Math.max(shake, 0.24)

  for (const monster of monsterActors) {
    monster.bite = Math.max(monster.bite, 0.42)
    monster.surge = Math.max(monster.surge, 1)
    monster.offset = Math.max(0, monster.offset - 28 - selectedDifficultyIndex * 8 - (runVariant === 'nemesis' ? 34 : 0))
  }

  addParticles(runner.x - 42, runner.y - 34, '#ff5f8f', 16, 190, 'glitch')
  addFloatingText('SLOWED', runner.x, runner.y - 116, '#ff5f8f', 0.92)
  playMonsterWrongTone()
}

function completeMonsterWord() {
  const difficulty = getSelectedDifficulty()
  const clean = !wordHadMistake
  const word = getCurrentWord()
  const runner = getRunnerVisual()
  const comboBoost = clamp(combo / 36, 0, 1)
  const boost = difficulty.monsterWordBoost + comboBoost * 0.032

  completedWords += 1
  danger = Math.max(0, danger - boost)
  dangerPulse = Math.max(dangerPulse, 0.6)
  runnerSpeed = clamp(runnerSpeed + 0.36 + comboBoost * 0.16, 0, 1)
  runnerLead = clamp(runnerLead + 0.2 + comboBoost * 0.15, 0, 1)
  chordPulse = 1
  goodPulse = 1
  streakPulse = 1
  shake = Math.max(shake, clean ? 0.46 : 0.3)
  score += Math.round((clean ? 130 + word.length * 12 + Math.min(combo * 3, 140) : 48 + word.length * 8) * difficulty.scoreMultiplier)

  playMonsterBoostTone(clean)
  addMonsterWordCompleteFeedback(word, clean)
  for (const monster of monsterActors) {
    monster.hit = Math.max(monster.hit, 0.3)
    monster.surge = Math.max(0, monster.surge - 0.35)
    monster.offset = Math.min(300, monster.offset + 58 + comboBoost * 58)
  }
  addParticles(runner.x + 18, runner.y - 44, clean ? '#65f09a' : '#f7d354', clean ? 42 : 28, clean ? 340 : 250, 'sparkle')
  advanceWordCursor()
}

function showWarning(text) {
  warningText = text
  warningTimer = 1.2
}

function syncActiveNotes() {
  const previous = new Map(activeNotes.map((note) => [note.id, note]))
  const next = []
  const end = Math.min(noteIndex + QUEUE_SIZE, runNotes.length)
  const useMidiTiming = isPianoMode()
  const cursorTime = getSongCursorTime()

  for (let id = noteIndex; id < end; id += 1) {
    const queuePosition = id - noteIndex
    const existing = previous.get(id) || makeVisualNote(id, queuePosition)
    existing.targetY = useMidiTiming
      ? getPianoNoteTargetY(existing.note, cursorTime)
      : HIT_Y - queuePosition * NOTE_GAP
    existing.x = laneX(existing.note.lane)
    next.push(existing)
  }

  activeNotes = next
}

function addHitFeedback(visual) {
  const noteHeight = visualHeight(visual.note)
  const x = visual.x
  const y = HIT_Y - noteHeight / 2
  const comboBoost = clamp(combo / 24, 0, 1)

  ripples.push({
    x,
    y: HIT_Y,
    color: visual.note.color,
    life: 0.42 + comboBoost * 0.12,
    maxLife: 0.42 + comboBoost * 0.12,
    size: 18 + comboBoost * 12,
  })
  addParticles(x, y, visual.note.color, 18 + Math.round(comboBoost * 10), 245 + comboBoost * 95, 'dot')
  addParticles(x, y, '#ffffff', 12 + Math.round(comboBoost * 8), 180 + comboBoost * 70, 'sparkle')
}

function addRunnerHitFeedback(note) {
  const runner = getRunnerVisual()
  const comboBoost = clamp(combo / 28, 0, 1)
  const x = runner.x + 32
  const y = runner.y - 58

  ripples.push({
    x,
    y,
    color: note.color,
    life: 0.36 + comboBoost * 0.1,
    maxLife: 0.36 + comboBoost * 0.1,
    size: 14 + comboBoost * 14,
  })
  addParticles(x, y, note.color, 10 + Math.round(comboBoost * 8), 190 + comboBoost * 90, 'dot')
}

function addChordFlash() {
  const notes = playedNotes.slice(-4)
  ripples.push({
    x: VIEW_WIDTH / 2,
    y: HIT_Y,
    color: '#f7d354',
    life: 0.82,
    maxLife: 0.82,
    size: 62,
  })
  for (const note of notes) {
    keyGlows[note.lane] = 1
    ripples.push({
      x: laneX(note.lane),
      y: HIT_Y,
      color: note.color,
      life: 0.66,
      maxLife: 0.66,
      size: 30,
    })
    addParticles(laneX(note.lane), HIT_Y - 20, note.color, 10, 210, 'sparkle')
  }
}

function addWordCompleteFeedback(word, clean) {
  const label = clean ? getCleanWordLabel() : 'RECOVERED'
  const color = clean ? '#65f09a' : '#f7d354'
  addFloatingText(label, VIEW_WIDTH / 2, HIT_Y - 158, color, 1.22)
  addFloatingText(`+${word.length} LETTERS`, VIEW_WIDTH / 2, HIT_Y - 118, '#ecf6ff', 0.82)
  addParticles(VIEW_WIDTH / 2, HIT_Y - 44, color, clean ? 32 : 20, clean ? 285 : 215, 'sparkle')
  addParticles(VIEW_WIDTH / 2, HIT_Y - 36, '#ffffff', clean ? 18 : 10, 180, 'dot')

  if (combo >= 10) {
    addFloatingText(`${combo} COMBO`, VIEW_WIDTH / 2, HIT_Y - 198, '#f7d354', 1.14)
  }

  if (combo >= 20) {
    addFloatingText('FEVER', VIEW_WIDTH / 2, HIT_Y - 238, '#fff1a6', 1.36)
  }
}

function addMonsterWordCompleteFeedback(word, clean) {
  const runner = getRunnerVisual()
  const label = clean ? getCleanWordLabel() : 'RECOVERED'
  const color = clean ? '#65f09a' : '#f7d354'
  addFloatingText(label, runner.x + 18, runner.y - 142, color, 1.18)
  addFloatingText(`+${word.length} LETTER BOOST`, runner.x + 18, runner.y - 104, '#ecf6ff', 0.76)
  addParticles(runner.x + 20, runner.y - 50, color, clean ? 32 : 20, clean ? 300 : 220, 'sparkle')

  if (combo >= 10) {
    addFloatingText(`${combo} COMBO`, runner.x + 18, runner.y - 182, '#f7d354', 1.12)
  }

  if (combo >= 20) {
    addFloatingText('SPEED BURST', runner.x + 18, runner.y - 222, '#fff1a6', 1.25)
  }
}

function getCleanWordLabel() {
  if (combo >= 30) return 'PERFECT'
  if (combo >= 18) return 'GREAT'
  if (combo >= 10) return 'NICE'
  return 'CLEAN'
}

function addFloatingText(text, x, y, color, scale = 1) {
  floatingTexts.push({
    text,
    x,
    y,
    color,
    scale,
    vy: -44 - Math.random() * 22,
    life: 0.82,
    maxLife: 0.82,
  })
}

function addParticles(x, y, color, count, speed, kind = 'dot') {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const power = speed * (0.45 + Math.random() * 0.75)
    const life = 0.45 + Math.random() * 0.38
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * power,
      vy: Math.sin(angle) * power - 40,
      color,
      kind,
      spin: Math.random() * Math.PI,
      size: 2 + Math.random() * 4,
      life,
      maxLife: life,
    })
  }
}

function update(dt, now) {
  if (state === 'paused') {
    lastTime = now
    return
  }

  if (state === 'playing') {
    if (isChaseMode()) {
      updateMonsterRun(dt)
    } else {
      const difficulty = getSelectedDifficulty()
      timeRemaining = Math.max(0, timeRemaining - dt)
      danger = clamp(danger + difficulty.drift * dt, 0, 1)

      if (timeRemaining <= 0) {
        finishRun(danger < 0.96 ? 'Win' : 'Lose')
      } else if (danger >= 1) {
        finishRun('Lose')
      }
    }
  }

  goodPulse = Math.max(0, goodPulse - dt * 3)
  errorPulse = Math.max(0, errorPulse - dt * 2.7)
  chordPulse = Math.max(0, chordPulse - dt * 1.9)
  streakPulse = Math.max(0, streakPulse - dt * 2.8)
  dangerPulse = Math.max(0, dangerPulse - dt * 2.4)
  shake = Math.max(0, shake - dt * 5)
  warningTimer = Math.max(0, warningTimer - dt)
  if (warningTimer === 0) warningText = ''

  for (let i = 0; i < keyGlows.length; i += 1) {
    keyGlows[i] = Math.max(0, keyGlows[i] - dt * 2.8)
  }

  for (const note of activeNotes) {
    const settle = clamp(dt * 7, 0, 1)
    note.y = lerp(note.y, note.targetY, settle)
    note.alpha = Math.min(1, note.alpha + dt * 4)
    note.wobble += dt * 1.6
  }

  for (const particle of particles) {
    particle.x += particle.vx * dt
    particle.y += particle.vy * dt
    particle.vy += PARTICLE_GRAVITY * dt
    particle.vx *= 0.985
    particle.vy *= 0.985
    particle.spin += dt * 8
    particle.life -= dt
  }
  particles = particles.filter((particle) => particle.life > 0)

  for (const text of floatingTexts) {
    text.y += text.vy * dt
    text.vy *= 0.97
    text.life -= dt
  }
  floatingTexts = floatingTexts.filter((text) => text.life > 0)

  for (const ripple of ripples) {
    ripple.life -= dt
  }
  ripples = ripples.filter((ripple) => ripple.life > 0)

  lastTime = now
}

function updateMonsterRun(dt) {
  const difficulty = getSelectedDifficulty()
  const elapsed = getElapsedSeconds()
  const progress = timeLimit ? clamp(elapsed / timeLimit, 0, 1) : 0
  const endRush = clamp((elapsed - 42) / 18, 0, 1)
  const comboRelief = clamp(combo / 45, 0, 0.62)
  const slowPressure = clamp(1 - runnerSpeed, 0, 1)
  const difficultyPressure = 1 + selectedDifficultyIndex * 0.24
  const variantPressure = runVariant === 'nemesis' ? 1.75 : runVariant === 'lab' ? 1.36 : 1
  const timeRamp = 1 + progress * (0.9 + selectedDifficultyIndex * 0.38)
  const pressure = difficulty.monsterSpeed
    * difficultyPressure
    * variantPressure
    * timeRamp
    * (1 + endRush * 1.15)
    * (1 + slowPressure * 0.22)
    * (1 - comboRelief * 0.32)

  timeRemaining = Math.max(0, timeRemaining - dt)
  danger = clamp(danger + pressure * dt, 0, 1)
  runnerSpeed = Math.max(0, runnerSpeed - dt * (0.42 + danger * 0.22 + endRush * 0.08))
  runnerLead = clamp(runnerLead - dt * pressure * (0.56 + selectedDifficultyIndex * 0.08), 0, 1)
  runnerStride += dt * (4.8 + runnerSpeed * 11 + endRush * 1.2)

  for (const monster of monsterActors) {
    monster.wobble += dt * (4.4 + selectedDifficultyIndex * 0.7 + monster.lane * 0.34 + danger * 3.8 + endRush * 1.2)
    monster.hit = Math.max(0, monster.hit - dt * 1.8)
    monster.bite = Math.max(0, monster.bite - dt * 1.9)
    monster.surge = Math.max(0, monster.surge - dt * 3.2)
  }

  if (danger > 0.68) {
    dangerPulse = Math.max(dangerPulse, (danger - 0.62) * 1.8)
    if (danger > 0.82) shake = Math.max(shake, (danger - 0.78) * 0.42)
  }

  const runner = getRunnerVisual()
  const dangerLineX = getDangerLineX(runner)
  for (const monster of monsterActors) {
    const visual = getMonsterVisual(monster, monster.lane)
    if (visual.frontX > dangerLineX - 4) {
      addFloatingText(`${monster.name} got you`, runner.x, runner.y - 124, '#ff5f8f', 0.92)
      finishRun('Lose')
      return
    }
  }

  if (danger >= 1) {
    finishRun('Lose')
  } else if (timeRemaining <= 0) {
    finishRun('Win')
  }
}

function draw() {
  ctx.save()
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)

  const shakeAmount = shake * shake * 7
  if (shakeAmount > 0) {
    ctx.translate((Math.random() - 0.5) * shakeAmount, (Math.random() - 0.5) * shakeAmount)
  }

  drawBackground()
  if (isPianoMode()) {
    drawLanes()
    drawHitRail()
    drawPianoKeys()
  } else {
    drawMonsterStage()
  }

  if (state === 'loading') {
    drawLoading()
  } else if (state === 'select') {
    drawMenuBackdrop()
  } else if (isPianoMode()) {
    drawNotes()
    drawRipples()
    drawParticles()
    drawMonsterChallenge()
    drawPhrasePanel()
    drawHud()
    drawFloatingTexts()

    if (state === 'done') drawDoneOverlay()
  } else {
    drawRipples()
    drawParticles()
    drawMonsterTypingPanel()
    drawMonsterPack()
    drawRunner()
    drawHud()
    drawFloatingTexts()

    if (state === 'done') drawDoneOverlay()
  }

  if (state === 'paused') drawPauseOverlay()

  drawScreenPulse()
  ctx.restore()
}

function drawMenuBackdrop() {
  ctx.save()
  ctx.fillStyle = 'rgba(6, 8, 12, 0.16)'
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  ctx.restore()
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT)
  gradient.addColorStop(0, '#13151c')
  gradient.addColorStop(0.5, '#111a21')
  gradient.addColorStop(1, '#181610')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)

  const time = lastTime * 0.001
  ctx.save()
  ctx.globalAlpha = 0.18
  for (let i = 0; i < 8; i += 1) {
    const x = 124 + i * 150
    const y = 82 + Math.sin(time * 0.7 + i) * 8
    const radius = 48 + Math.sin(time + i) * 8
    const glow = ctx.createRadialGradient(x, y, 4, x, y, radius)
    glow.addColorStop(0, NOTE_COLORS[(i * 2) % NOTE_COLORS.length])
    glow.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawLanes() {
  const laneWidth = (LANE_RIGHT - LANE_LEFT) / LANE_COUNT
  const comboGlow = clamp((combo - 10) / 28, 0, 1)

  ctx.save()
  for (let i = 0; i < LANE_COUNT; i += 1) {
    const x = LANE_LEFT + i * laneWidth
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.032)' : 'rgba(255,255,255,0.018)'
    ctx.fillRect(x, 0, laneWidth, VIEW_HEIGHT)

    if (keyGlows[i] > 0) {
      const glow = ctx.createLinearGradient(0, HIT_Y - 240, 0, HIT_Y + 88)
      glow.addColorStop(0, 'rgba(255,255,255,0)')
      glow.addColorStop(0.82, NOTE_COLORS[i])
      glow.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.globalAlpha = keyGlows[i] * 0.24
      ctx.fillStyle = glow
      ctx.fillRect(x, HIT_Y - 260, laneWidth, 360)
      ctx.globalAlpha = 1
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.075)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, HIT_Y + 126)
    ctx.stroke()
  }

  if (comboGlow > 0) {
    ctx.shadowColor = '#f7d354'
    ctx.shadowBlur = 34 * comboGlow
    ctx.strokeStyle = `rgba(247, 211, 84, ${0.32 * comboGlow})`
    ctx.lineWidth = 3
    roundRect(ctx, LANE_LEFT - 22, 16, LANE_RIGHT - LANE_LEFT + 44, HIT_Y + 118, 8)
    ctx.stroke()
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.beginPath()
  ctx.moveTo(LANE_RIGHT, 0)
  ctx.lineTo(LANE_RIGHT, HIT_Y + 126)
  ctx.stroke()
  ctx.restore()
}

function drawHitRail() {
  ctx.save()
  ctx.fillStyle = 'rgba(8, 10, 16, 0.62)'
  roundRect(ctx, LANE_LEFT - 16, HIT_Y - 36, LANE_RIGHT - LANE_LEFT + 32, 72, 8)
  ctx.fill()

  const rail = ctx.createLinearGradient(LANE_LEFT, HIT_Y, LANE_RIGHT, HIT_Y)
  rail.addColorStop(0, '#46d9ff')
  rail.addColorStop(0.33, '#65f09a')
  rail.addColorStop(0.66, '#f7d354')
  rail.addColorStop(1, '#ff5f8f')
  ctx.strokeStyle = rail
  ctx.lineWidth = 4 + chordPulse * 4
  ctx.beginPath()
  ctx.moveTo(LANE_LEFT - 10, HIT_Y)
  ctx.lineTo(LANE_RIGHT + 10, HIT_Y)
  ctx.stroke()
  ctx.restore()
}

function drawPianoKeys() {
  const laneWidth = (LANE_RIGHT - LANE_LEFT) / LANE_COUNT
  const whiteY = HIT_Y + 42
  const whiteH = 78
  const blackH = 50

  ctx.save()
  for (let i = 0; i < LANE_COUNT; i += 1) {
    if (BLACK_KEYS.has(i)) continue
    const x = LANE_LEFT + i * laneWidth + 4
    const glow = keyGlows[i]
    ctx.fillStyle = glow > 0 ? mixColor('#f8fbff', NOTE_COLORS[i], glow * 0.55) : '#f4f1e8'
    ctx.shadowColor = NOTE_COLORS[i]
    ctx.shadowBlur = glow * 30
    roundRect(ctx, x, whiteY, laneWidth - 8, whiteH, 5)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.strokeStyle = 'rgba(17,19,24,0.42)'
    ctx.stroke()
  }

  for (let i = 0; i < LANE_COUNT; i += 1) {
    if (!BLACK_KEYS.has(i)) continue
    const x = LANE_LEFT + i * laneWidth + 8
    const glow = keyGlows[i]
    ctx.fillStyle = glow > 0 ? mixColor('#15171d', NOTE_COLORS[i], glow * 0.78) : '#111318'
    ctx.shadowColor = NOTE_COLORS[i]
    ctx.shadowBlur = glow * 34
    roundRect(ctx, x, whiteY, laneWidth - 16, blackH, 5)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'
    ctx.stroke()
  }
  ctx.restore()
}

function mixColor(a, b, amount) {
  const ax = parseInt(a.slice(1), 16)
  const bx = parseInt(b.slice(1), 16)
  const ar = (ax >> 16) & 255
  const ag = (ax >> 8) & 255
  const ab = ax & 255
  const br = (bx >> 16) & 255
  const bg = (bx >> 8) & 255
  const bb = bx & 255
  const r = Math.round(lerp(ar, br, amount))
  const g = Math.round(lerp(ag, bg, amount))
  const bl = Math.round(lerp(ab, bb, amount))
  return `rgb(${r}, ${g}, ${bl})`
}

function visualHeight(note) {
  return clamp(38 + note.duration * 56, 44, 116)
}

function drawNotes() {
  const laneWidth = (LANE_RIGHT - LANE_LEFT) / LANE_COUNT

  ctx.save()
  for (let i = activeNotes.length - 1; i >= 0; i -= 1) {
    const visual = activeNotes[i]
    const note = visual.note
    const width = laneWidth * 0.72
    const height = visualHeight(note)
    const x = visual.x - width / 2
    const y = visual.y - height
    const current = i === 0
    const pulse = current && state === 'playing' ? 1 + Math.sin(lastTime * 0.012) * 0.08 : 1

    ctx.globalAlpha = visual.alpha
    ctx.shadowColor = note.color
    ctx.shadowBlur = current ? 28 : 12
    ctx.fillStyle = note.color
    roundRect(ctx, x, y, width * pulse, height, 8)
    ctx.fill()

    ctx.shadowBlur = 0
    ctx.strokeStyle = current ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.24)'
    ctx.lineWidth = current ? 3 : 1.5
    roundRect(ctx, x, y, width * pulse, height, 8)
    ctx.stroke()

    ctx.fillStyle = '#111318'
    ctx.globalAlpha = visual.alpha * 0.82
    ctx.font = '800 20px ui-monospace, Consolas, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(note.name, visual.x, y + height / 2)

    if (current) {
      ctx.globalAlpha = 0.2 + goodPulse * 0.2
      ctx.fillStyle = '#ffffff'
      roundRect(ctx, x - 8, HIT_Y - 42, width + 16, 84, 8)
      ctx.fill()
    }
  }
  ctx.restore()
}

function drawRipples() {
  ctx.save()
  for (const ripple of ripples) {
    const t = 1 - ripple.life / ripple.maxLife
    ctx.globalAlpha = (1 - t) * 0.75
    ctx.strokeStyle = ripple.color
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(ripple.x, ripple.y, ripple.size + t * 62, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawParticles() {
  ctx.save()
  for (const particle of particles) {
    const t = particle.life / particle.maxLife
    ctx.globalAlpha = clamp(t, 0, 1)
    ctx.fillStyle = particle.color
    ctx.strokeStyle = particle.color

    if (particle.kind === 'sparkle') {
      ctx.save()
      ctx.translate(particle.x, particle.y)
      ctx.rotate(particle.spin)
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(-particle.size * 1.8, 0)
      ctx.lineTo(particle.size * 1.8, 0)
      ctx.moveTo(0, -particle.size * 1.8)
      ctx.lineTo(0, particle.size * 1.8)
      ctx.stroke()
      ctx.restore()
    } else if (particle.kind === 'glitch') {
      ctx.globalAlpha = clamp(t * 0.7, 0, 0.7)
      ctx.fillRect(particle.x - particle.size * 3, particle.y - 1, particle.size * 6, 2)
    } else {
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size * (0.7 + t), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()
}

function drawFloatingTexts() {
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (const item of floatingTexts) {
    const t = clamp(item.life / item.maxLife, 0, 1)
    const pop = 1 + (1 - t) * 0.18
    ctx.globalAlpha = Math.min(1, t * 1.8)
    ctx.font = `900 ${Math.round(30 * item.scale * pop)}px Inter, ui-sans-serif, system-ui, sans-serif`
    ctx.shadowColor = item.color
    ctx.shadowBlur = 22 * t
    ctx.lineWidth = 5
    ctx.strokeStyle = 'rgba(8, 10, 14, 0.82)'
    ctx.strokeText(item.text, item.x, item.y)
    ctx.fillStyle = item.color
    ctx.fillText(item.text, item.x, item.y)
  }

  ctx.restore()
}

function drawMonsterChallenge() {
  const pull = clamp(danger, 0, 1)
  const pulse = 1 + dangerPulse * 0.22
  const leftX = lerp(-72, 54, pull)
  const rightX = lerp(VIEW_WIDTH + 72, VIEW_WIDTH - 54, pull)
  const y = HIT_Y - 118
  const color = pull > 0.72 ? '#ff5f8f' : '#ff8b5c'

  ctx.save()
  drawMonsterShape(leftX, y, color, pulse, 1)
  drawMonsterShape(rightX, y + 26, color, pulse, -1)

  const shield = clamp((combo - 10) / 24, 0, 1)
  if (shield > 0) {
    ctx.globalAlpha = 0.18 + shield * 0.22
    ctx.strokeStyle = '#65f09a'
    ctx.lineWidth = 4
    ctx.shadowColor = '#65f09a'
    ctx.shadowBlur = 24
    roundRect(ctx, LANE_LEFT - 28, HIT_Y - 62, LANE_RIGHT - LANE_LEFT + 56, 190, 8)
    ctx.stroke()
    ctx.shadowBlur = 0
    ctx.globalAlpha = 1
  }

  ctx.fillStyle = 'rgba(12, 14, 20, 0.72)'
  roundRect(ctx, VIEW_WIDTH / 2 - 156, 142, 312, 18, 8)
  ctx.fill()
  ctx.fillStyle = pull > 0.72 ? '#ff5f8f' : '#f7d354'
  roundRect(ctx, VIEW_WIDTH / 2 - 154, 144, 308 * pull, 14, 7)
  ctx.fill()
  ctx.fillStyle = 'rgba(236,246,255,0.76)'
  ctx.font = '800 13px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('DANGER', VIEW_WIDTH / 2, 132)
  ctx.restore()
}

function drawMonsterShape(x, y, color, scale, side) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(side * scale, scale)
  ctx.shadowColor = color
  ctx.shadowBlur = 24
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, -42)
  ctx.lineTo(42, -14)
  ctx.lineTo(30, 38)
  ctx.lineTo(0, 24)
  ctx.lineTo(-30, 38)
  ctx.lineTo(-42, -14)
  ctx.closePath()
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.fillStyle = '#141414'
  ctx.beginPath()
  ctx.arc(-14, -8, 5, 0, Math.PI * 2)
  ctx.arc(14, -8, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(20,20,20,0.72)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(-16, 14)
  ctx.lineTo(0, 22)
  ctx.lineTo(16, 14)
  ctx.stroke()
  ctx.restore()
}

function drawPhrasePanel() {
  const panelX = 46
  const panelY = VIEW_HEIGHT - 170
  const panelW = VIEW_WIDTH - 92
  const panelH = 146
  const comboGlow = clamp((combo - 10) / 28, 0, 1)

  ctx.save()
  ctx.fillStyle = 'rgba(6, 8, 13, 0.98)'
  ctx.shadowColor = '#f7d354'
  ctx.shadowBlur = comboGlow * 28
  roundRect(ctx, panelX, panelY, panelW, panelH, 8)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'
  ctx.lineWidth = 1
  roundRect(ctx, panelX, panelY, panelW, panelH, 8)
  ctx.stroke()

  const currentX = panelX + 44
  drawTypingPhrase(currentX, panelY + 82, panelW - 88)
  drawWarning(panelX + panelW / 2, panelY + 24)
  drawTypingMeter(currentX, panelY + 126, panelW - 88)
  ctx.restore()
}

function drawMonsterTypingPanel() {
  const panelX = 68
  const panelY = 122
  const panelW = 1144
  const panelH = 246
  const comboGlow = clamp(combo / 32, 0, 1)

  ctx.save()
  ctx.fillStyle = 'rgba(6, 10, 18, 0.82)'
  ctx.strokeStyle = errorPulse > 0.15 ? '#ff5f8f' : goodPulse > 0.15 ? '#65f09a' : 'rgba(255,255,255,0.15)'
  ctx.lineWidth = errorPulse > 0.15 || goodPulse > 0.15 ? 4 : 1
  ctx.shadowColor = combo >= 10 ? '#f7d354' : '#46d9ff'
  ctx.shadowBlur = 10 + comboGlow * 24 + goodPulse * 18
  roundRect(ctx, panelX, panelY, panelW, panelH, 8)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.stroke()

  drawMonsterPhraseTrail(panelY)
  drawMonsterCurrentWord(panelY)
  drawWarning(VIEW_WIDTH / 2, panelY + 22)
  ctx.restore()
}

function drawMonsterPhraseTrail(panelY) {
  const words = getCurrentPhraseWords()
  const completed = words.slice(0, wordIndex).join(' ')
  const phrase = getCurrentPhrase().text || getCurrentWord()

  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '800 18px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillStyle = completed ? '#7890a5' : '#566b7d'
  ctx.fillText(fitText(completed || phrase, 940, '800 18px Inter, ui-sans-serif, system-ui, sans-serif'), VIEW_WIDTH / 2, panelY + 44)
  ctx.restore()
}

function drawMonsterCurrentWord(panelY) {
  const word = getCurrentWord()
  let fontSize = word.length > 13 ? 52 : word.length > 9 ? 60 : 68
  ctx.font = `950 ${fontSize}px ui-monospace, Consolas, monospace`

  while (ctx.measureText(word).width > 930 && fontSize > 44) {
    fontSize -= 2
    ctx.font = `950 ${fontSize}px ui-monospace, Consolas, monospace`
  }

  const letterGap = fontSize * 0.62
  const wordWidth = Math.max(1, word.length) * letterGap
  const startX = VIEW_WIDTH / 2 - wordWidth / 2
  const baseline = panelY + 138

  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.font = `950 ${fontSize}px ui-monospace, Consolas, monospace`

  for (let i = 0; i < word.length; i += 1) {
    const x = startX + i * letterGap
    const char = word[i]
    const typed = i < letterIndex
    const current = i === letterIndex

    if (current) {
      const pulse = 0.78 + Math.sin(lastTime * 0.012) * 0.12
      ctx.shadowColor = '#f7d354'
      ctx.shadowBlur = 22 + streakPulse * 26
      ctx.fillStyle = `rgba(247, 211, 84, ${pulse})`
      roundRect(ctx, x - 8, baseline - fontSize / 2 - 9, letterGap - 4, fontSize + 18, 7)
      ctx.fill()
      ctx.shadowBlur = 0
    }

    ctx.globalAlpha = typed || current ? 1 : 0.78
    ctx.fillStyle = typed ? '#65f09a' : current ? '#111318' : '#ecf6ff'
    ctx.fillText(char, x, baseline)
  }

  ctx.globalAlpha = 1
  drawWordProgress(VIEW_WIDTH / 2 - 220, panelY + 190, 440, letterIndex / Math.max(1, word.length))

  ctx.globalAlpha = 1
  ctx.restore()
}

function drawTypingPhrase(x, y, maxWidth) {
  const word = getCurrentWord()
  let fontSize = 68
  ctx.font = `900 ${fontSize}px ui-monospace, Consolas, monospace`

  while (ctx.measureText(word).width > maxWidth && fontSize > 44) {
    fontSize -= 2
    ctx.font = `900 ${fontSize}px ui-monospace, Consolas, monospace`
  }

  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'

  ctx.font = `900 ${fontSize}px ui-monospace, Consolas, monospace`
  const wordWidth = ctx.measureText(word).width
  let cursorX = x + Math.max(0, (maxWidth - wordWidth) / 2)

  for (let i = 0; i < word.length; i += 1) {
    const char = word[i]
    const charWidth = ctx.measureText(char).width
    const typed = i < letterIndex
    const current = i === letterIndex

    if (current) {
      ctx.shadowColor = '#f7d354'
      ctx.shadowBlur = 34 + streakPulse * 24
      ctx.fillStyle = '#f7d354'
      roundRect(ctx, cursorX - 7, y - fontSize / 2 - 8, Math.max(charWidth + 14, 34), fontSize + 16, 7)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.strokeStyle = '#fff1a6'
      ctx.lineWidth = 3
      roundRect(ctx, cursorX - 7, y - fontSize / 2 - 8, Math.max(charWidth + 14, 34), fontSize + 16, 7)
      ctx.stroke()
    }

    ctx.fillStyle = typed ? '#65f09a' : current ? '#101318' : '#ecf6ff'
    ctx.globalAlpha = typed || current ? 1 : 0.72
    ctx.fillText(char, cursorX, y)

    if (current) {
      ctx.globalAlpha = 1
      ctx.fillStyle = '#fff1a6'
      roundRect(ctx, cursorX - 5, y + fontSize / 2 + 10, Math.max(charWidth + 10, 30), 6, 3)
      ctx.fill()
    }

    cursorX += charWidth
  }

  ctx.globalAlpha = 1
  drawWordProgress(x, y + 45, maxWidth, word.length ? letterIndex / word.length : 0)
  ctx.restore()
}

function drawNextKeycap(x, y, expected) {
  const label = expected ? expected.toUpperCase() : '-'
  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(255,255,255,0.12)'
  roundRect(ctx, x, y - 16, 112, 32, 6)
  ctx.fill()
  ctx.fillStyle = 'rgba(236,246,255,0.68)'
  ctx.font = '900 12px ui-monospace, Consolas, monospace'
  ctx.fillText('NEXT', x + 10, y)
  ctx.fillStyle = '#f7d354'
  ctx.font = '900 22px ui-monospace, Consolas, monospace'
  ctx.fillText(label, x + 68, y)
  ctx.restore()
}

function drawWordProgress(x, y, width, progress) {
  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.1)'
  roundRect(ctx, x, y, width, 7, 4)
  ctx.fill()
  ctx.fillStyle = '#65f09a'
  roundRect(ctx, x, y, width * clamp(progress, 0, 1), 7, 4)
  ctx.fill()
  ctx.restore()
}

function getRunnerVisual() {
  const lane = getChaseLane()
  const speedLift = runnerSpeed * 32 + runnerLead * 180
  const dangerDrag = danger * 42
  return {
    x: clamp(856 + speedLift - dangerDrag, 830, 1086),
    y: lane.roadY - 48 + Math.sin(runnerStride * 1.25) * (2 + runnerSpeed * 4),
  }
}

function getChaseLane() {
  return {
    x: 58,
    y: 394,
    width: VIEW_WIDTH - 116,
    height: 238,
    roadY: 528,
    roadHeight: 126,
  }
}

function getDangerLineX(runner = getRunnerVisual()) {
  return runner.x - 116 - danger * 10
}

function getMonsterDistancePixels() {
  const safeDistance = 500 + runnerLead * 220
  return lerp(safeDistance, 20, clamp(danger, 0, 1))
}

function getDangerDistance() {
  return Math.max(0, Math.round(clamp((getMonsterDistancePixels() - 20) / 700, 0, 1) * 100))
}

function drawMonsterStage() {
  const time = lastTime * 0.001
  const lane = getChaseLane()
  const runner = getRunnerVisual()
  const dangerLineX = getDangerLineX(runner)
  const distanceGlow = clamp(1 - danger, 0, 1)
  const threatGlow = clamp((danger - 0.52) / 0.48, 0, 1)
  const laneColor = threatGlow > 0.4 ? '#ff5f8f' : goodPulse > 0.05 || distanceGlow > 0.68 ? '#65f09a' : '#46d9ff'

  ctx.save()
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT)
  sky.addColorStop(0, '#0c1421')
  sky.addColorStop(0.54, '#111927')
  sky.addColorStop(1, '#102019')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)

  ctx.globalAlpha = 0.18
  ctx.strokeStyle = '#395168'
  ctx.lineWidth = 1
  for (let x = -120 + (time * 26) % 120; x < VIEW_WIDTH + 160; x += 120) {
    ctx.beginPath()
    ctx.moveTo(x, 108)
    ctx.lineTo(x - 210, VIEW_HEIGHT)
    ctx.stroke()
  }
  for (let y = 120; y < VIEW_HEIGHT; y += 58) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(VIEW_WIDTH, y)
    ctx.stroke()
  }

  ctx.globalAlpha = 1
  ctx.fillStyle = 'rgba(5, 8, 14, 0.74)'
  roundRect(ctx, lane.x, lane.y, lane.width, lane.height, 8)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'
  ctx.lineWidth = 2
  roundRect(ctx, lane.x, lane.y, lane.width, lane.height, 8)
  ctx.stroke()

  const road = ctx.createLinearGradient(0, lane.roadY - lane.roadHeight / 2, 0, lane.roadY + lane.roadHeight / 2)
  road.addColorStop(0, 'rgba(19, 28, 38, 0.98)')
  road.addColorStop(0.52, 'rgba(12, 18, 27, 0.98)')
  road.addColorStop(1, 'rgba(8, 12, 18, 0.98)')
  ctx.fillStyle = road
  roundRect(ctx, lane.x + 20, lane.roadY - lane.roadHeight / 2, lane.width - 40, lane.roadHeight, 8)
  ctx.fill()

  ctx.globalAlpha = 0.2 + distanceGlow * 0.2 + goodPulse * 0.32
  ctx.strokeStyle = laneColor
  ctx.shadowColor = laneColor
  ctx.shadowBlur = 20 + goodPulse * 30 + threatGlow * 22
  ctx.lineWidth = 3
  roundRect(ctx, lane.x + 20, lane.roadY - lane.roadHeight / 2, lane.width - 40, lane.roadHeight, 8)
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1

  ctx.strokeStyle = threatGlow > 0.45 ? 'rgba(255,95,143,0.42)' : 'rgba(101,240,154,0.28)'
  ctx.lineWidth = 10
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(Math.max(lane.x + 48, dangerLineX - getMonsterDistancePixels()), lane.roadY + 50)
  ctx.lineTo(dangerLineX - 12, lane.roadY + 50)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(247,211,84,0.42)'
  ctx.lineWidth = 5
  ctx.setLineDash([32, 28])
  ctx.lineDashOffset = -time * (112 + runnerSpeed * 300 + runnerLead * 180)
  ctx.beginPath()
  ctx.moveTo(lane.x + 56, lane.roadY + 26)
  ctx.lineTo(lane.x + lane.width - 56, lane.roadY + 26)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.lineCap = 'butt'

  const trailPower = clamp(runnerSpeed + goodPulse * 0.9 + runnerLead * 0.4, 0, 1.35)
  if (trailPower > 0.04) {
    const trail = ctx.createLinearGradient(runner.x - 340, 0, runner.x + 16, 0)
    trail.addColorStop(0, 'rgba(70,217,255,0)')
    trail.addColorStop(0.48, `rgba(70,217,255,${0.08 * trailPower})`)
    trail.addColorStop(1, `rgba(101,240,154,${0.34 * trailPower})`)
    ctx.globalAlpha = 0.9
    ctx.fillStyle = trail
    roundRect(ctx, runner.x - 338, runner.y - 26, 306, 20 + trailPower * 20, 8)
    ctx.fill()
    ctx.globalAlpha = 0.34 + goodPulse * 0.28
    ctx.fillStyle = '#ffffff'
    for (let i = 0; i < 4; i += 1) {
      roundRect(ctx, runner.x - 122 - i * 58 - runnerSpeed * 30, runner.y - 18 + i * 10, 42, 5, 3)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  const lineColor = threatGlow > 0 ? '#ff5f8f' : '#46d9ff'
  ctx.fillStyle = `rgba(255,95,143,${0.12 + threatGlow * 0.3})`
  roundRect(ctx, dangerLineX - 9, lane.roadY - 82, 18, 170, 6)
  ctx.fill()
  ctx.strokeStyle = lineColor
  ctx.shadowColor = lineColor
  ctx.shadowBlur = 18 + threatGlow * 34 + dangerPulse * 16
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(dangerLineX, lane.roadY - 84)
  ctx.lineTo(dangerLineX, lane.roadY + 88)
  ctx.stroke()
  ctx.shadowBlur = 0

  drawMonsterRoster(lane.x + 30, lane.y + 24)

  ctx.restore()
}

function drawMonsterRoster(x, y) {
  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(12,18,27,0.74)'
  roundRect(ctx, x, y, 488, 34, 8)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'
  roundRect(ctx, x, y, 488, 34, 8)
  ctx.stroke()

  let cursor = x + 16
  for (const monster of MONSTER_TYPES) {
    ctx.fillStyle = monster.color
    ctx.beginPath()
    ctx.arc(cursor, y + 17, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(236,246,255,0.82)'
    ctx.font = '800 11px Inter, ui-sans-serif, system-ui, sans-serif'
    ctx.fillText(monster.name, cursor + 12, y + 17)
    cursor += ctx.measureText(monster.name).width + 34
  }

  ctx.restore()
}

function drawDangerDistanceMeter() {
  const pct = clamp(1 - danger, 0, 1)
  const x = VIEW_WIDTH / 2 - 210
  const y = 152
  const width = 420
  const fillColor = danger > 0.72 ? '#ff5f8f' : danger > 0.48 ? '#f7d354' : '#65f09a'

  ctx.save()
  ctx.fillStyle = 'rgba(12,14,20,0.72)'
  roundRect(ctx, x, y, width, 44, 8)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.11)'
  roundRect(ctx, x + 16, y + 24, width - 32, 8, 4)
  ctx.fill()
  ctx.fillStyle = fillColor
  ctx.shadowColor = fillColor
  ctx.shadowBlur = 16 + dangerPulse * 18
  roundRect(ctx, x + 16, y + 24, (width - 32) * pct, 8, 4)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '900 14px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`DANGER DISTANCE ${getDangerDistance()}m`, x + width / 2, y + 14)
  ctx.restore()
}

function getMonsterVisual(monster, index) {
  const runner = getRunnerVisual()
  const dangerLineX = getDangerLineX(runner)
  const slots = [
    { x: -8, y: -22, scale: 0.58 },
    { x: -78, y: 18, scale: 0.52 },
    { x: -142, y: -2, scale: 0.54 },
    { x: -206, y: 28, scale: 0.5 },
  ]
  const slot = slots[index % slots.length]
  const rush = monster.id === 'deadline' ? clamp((22 - timeRemaining) / 22, 0, 1) * 28 : 0
  const surge = monster.surge * (38 + selectedDifficultyIndex * 6)
  const pushback = monster.hit * 26
  const centerX = dangerLineX
    - getMonsterDistancePixels()
    + slot.x
    - monster.offset * 0.34
    + rush
    + surge
    - pushback
    + Math.sin(monster.wobble * 0.7) * 4
  const centerY = getChaseLane().roadY + slot.y + Math.sin(monster.wobble) * (4 + danger * 5)
  return {
    x: centerX,
    y: centerY,
    scale: slot.scale + clamp(danger, 0, 1) * 0.08,
    frontX: centerX + 48 * (slot.scale + clamp(danger, 0, 1) * 0.08),
  }
}

function drawMonsterPack() {
  if (!monsterActors.length) monsterActors = createMonsterActors()

  ctx.save()
  const visuals = monsterActors
    .map((monster) => ({ monster, visual: getMonsterVisual(monster, monster.lane) }))
    .sort((a, b) => a.visual.y - b.visual.y)
  visuals.forEach(({ monster, visual }, index) => drawChaseMonster(monster, visual, index))
  ctx.restore()
}

function drawChaseMonster(monster, visual, index) {
  const close = clamp(danger * 1.2 - index * 0.08, 0, 1)
  const squashX = monster.hit > 0 ? 0.9 : monster.bite > 0 ? 1.12 : 1
  const squashY = monster.hit > 0 ? 1.1 : monster.bite > 0 ? 0.92 : 1
  const scale = visual.scale
  const legSwing = Math.sin(monster.wobble * 2)

  ctx.save()
  ctx.globalAlpha = 0.36
  ctx.fillStyle = '#000000'
  ctx.beginPath()
  ctx.ellipse(visual.x, visual.y + 46, 52 * scale, 10, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.translate(visual.x, visual.y)
  ctx.scale(scale * squashX, scale * squashY)
  ctx.shadowColor = monster.color
  ctx.shadowBlur = 10 + close * 26 + monster.surge * 16 + monster.hit * 18
  ctx.fillStyle = '#14111b'
  ctx.strokeStyle = monster.color
  ctx.lineWidth = 5

  ctx.beginPath()
  if (monster.id === 'scope') {
    ctx.moveTo(-44, 8)
    ctx.bezierCurveTo(-54, -42, -18, -62, 14, -48)
    ctx.bezierCurveTo(48, -34, 50, 24, 20, 44)
    ctx.lineTo(0, 32)
    ctx.lineTo(-22, 45)
    ctx.bezierCurveTo(-44, 34, -40, 18, -44, 8)
  } else if (monster.id === 'deadline') {
    ctx.moveTo(0, -54)
    ctx.lineTo(48, -12)
    ctx.lineTo(26, 42)
    ctx.lineTo(-26, 42)
    ctx.lineTo(-48, -12)
    ctx.closePath()
  } else if (monster.id === 'merge') {
    roundRect(ctx, -46, -36, 92, 72, 8)
  } else if (monster.id === 'env') {
    ctx.moveTo(0, -54)
    ctx.bezierCurveTo(42, -34, 50, 20, 18, 44)
    ctx.bezierCurveTo(-16, 54, -50, 26, -40, -14)
    ctx.bezierCurveTo(-32, -42, -14, -50, 0, -54)
    ctx.closePath()
  }
  ctx.fill()
  ctx.stroke()
  ctx.shadowBlur = 0

  ctx.globalAlpha = 0.2
  ctx.fillStyle = monster.color
  roundRect(ctx, -28, -28, 56, 13, 6)
  ctx.fill()
  ctx.globalAlpha = 1

  if (monster.id === 'scope') {
    ctx.strokeStyle = monster.color
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(-30, -38)
    ctx.lineTo(-48, -60)
    ctx.moveTo(20, -42)
    ctx.lineTo(38, -66)
    ctx.stroke()
  } else if (monster.id === 'merge') {
    ctx.strokeStyle = monster.color
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(-18, -4)
    ctx.lineTo(18, -4)
    ctx.moveTo(-18, 18)
    ctx.lineTo(18, 18)
    ctx.stroke()
  } else if (monster.id === 'env') {
    ctx.fillStyle = monster.color
    ctx.globalAlpha = 0.82
    ctx.beginPath()
    ctx.arc(24, -32, 10, 0, Math.PI * 2)
    ctx.arc(-30, 16, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
  }

  ctx.fillStyle = '#ecf6ff'
  ctx.beginPath()
  ctx.arc(-15, -12, 6, 0, Math.PI * 2)
  ctx.arc(15, -12, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = monster.color
  ctx.beginPath()
  ctx.arc(-13, -11, 2.5, 0, Math.PI * 2)
  ctx.arc(17, -11, 2.5, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#ecf6ff'
  ctx.lineWidth = 5
  ctx.beginPath()
  if (monster.bite > 0) {
    ctx.moveTo(-22, 12)
    ctx.lineTo(-10, 26)
    ctx.lineTo(0, 12)
    ctx.lineTo(10, 26)
    ctx.lineTo(22, 12)
  } else {
    ctx.moveTo(-20, 13)
    ctx.lineTo(0, 22)
    ctx.lineTo(20, 13)
  }
  ctx.stroke()

  ctx.strokeStyle = monster.color
  ctx.lineWidth = 7
  ctx.globalAlpha = 0.86
  ctx.beginPath()
  ctx.moveTo(-36, 26)
  ctx.lineTo(-56, 48 + legSwing * 8)
  ctx.moveTo(36, 26)
  ctx.lineTo(58, 48 - legSwing * 8)
  ctx.stroke()
  ctx.globalAlpha = 1
  ctx.restore()
}

function drawRunner() {
  const runner = getRunnerVisual()
  const step = Math.sin(runnerStride)
  const lean = runnerSpeed * 0.12 - danger * 0.03

  ctx.save()
  ctx.globalAlpha = 0.34
  ctx.fillStyle = '#000000'
  ctx.beginPath()
  ctx.ellipse(runner.x + 2, runner.y + 58, 44 + runnerSpeed * 12, 9, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.translate(runner.x, runner.y)
  ctx.rotate(lean)
  ctx.shadowColor = '#65f09a'
  ctx.shadowBlur = 14 + runnerSpeed * 30 + goodPulse * 20

  ctx.strokeStyle = '#46d9ff'
  ctx.lineWidth = 8
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(10, -12)
  ctx.lineTo(44, -28 + step * 9)
  ctx.moveTo(-6, -12)
  ctx.lineTo(-38, -30 - step * 8)
  ctx.moveTo(6, 22)
  ctx.lineTo(40, 58 - step * 18)
  ctx.moveTo(-8, 22)
  ctx.lineTo(-42, 56 + step * 18)
  ctx.stroke()

  ctx.shadowBlur = 0
  ctx.fillStyle = '#ecf6ff'
  roundRect(ctx, -24, -48, 48, 72, 12)
  ctx.fill()
  ctx.strokeStyle = '#65f09a'
  ctx.lineWidth = 3.5
  roundRect(ctx, -24, -48, 48, 72, 12)
  ctx.stroke()

  ctx.fillStyle = '#46d9ff'
  roundRect(ctx, -18, -28, 36, 24, 7)
  ctx.fill()

  ctx.fillStyle = '#f7d354'
  ctx.beginPath()
  ctx.arc(-6, -68, 21, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#111318'
  ctx.beginPath()
  ctx.arc(-14, -72, 3.5, 0, Math.PI * 2)
  ctx.arc(2, -72, 3.5, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#111318'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-15, -60)
  ctx.quadraticCurveTo(-6, -55, 5, -61)
  ctx.stroke()

  ctx.fillStyle = '#ff8b5c'
  ctx.beginPath()
  ctx.moveTo(-27, -83)
  ctx.lineTo(2, -92)
  ctx.lineTo(18, -75)
  ctx.lineTo(-12, -78)
  ctx.closePath()
  ctx.fill()

  if (runnerSpeed > 0.12 || goodPulse > 0.05) {
    ctx.globalAlpha = 0.22 + runnerSpeed * 0.24 + goodPulse * 0.18
    ctx.fillStyle = '#65f09a'
    for (let i = 0; i < 3; i += 1) {
      roundRect(ctx, -86 - i * 42 - runnerSpeed * 24, -24 + i * 10, 48, 7, 4)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  ctx.restore()
}

function getDisplayWords() {
  const visible = []
  const words = getCurrentPhraseWords()

  if (wordIndex > 0) {
    visible.push({
      word: words[wordIndex - 1],
      status: 'done',
    })
  }

  for (let index = wordIndex; index < words.length && visible.length < 6; index += 1) {
    visible.push({
      word: words[index],
      status: index === wordIndex ? 'current' : 'upcoming',
    })
  }

  let nextPhraseIndex = phraseIndex + 1
  while (visible.length < 6 && nextPhraseIndex < typingPhrases.length) {
    const nextWords = typingPhrases[nextPhraseIndex]?.words || []
    for (const word of nextWords) {
      if (visible.length >= 6) break
      visible.push({ word, status: 'upcoming' })
    }
    nextPhraseIndex += 1
  }

  return visible.filter((item) => item.word)
}

function fitText(text, maxWidth, font) {
  ctx.save()
  ctx.font = font
  const source = String(text || '')
  if (ctx.measureText(source).width <= maxWidth) {
    ctx.restore()
    return source
  }

  let clipped = source
  while (clipped.length > 1 && ctx.measureText(`${clipped}...`).width > maxWidth) {
    clipped = clipped.slice(0, -1)
  }
  ctx.restore()
  return `${clipped}...`
}

function measureWordQueue(words, fontSize, maxWidth) {
  const gap = 14
  ctx.font = `900 ${fontSize}px ui-monospace, Consolas, monospace`
  const widths = words.map((item) => ctx.measureText(item.word).width)
  const totalWidth = widths.reduce((sum, width) => sum + width + 24, 0) + Math.max(0, words.length - 1) * gap
  return { widths, totalWidth: Math.min(totalWidth, maxWidth + 9999), gap }
}

function drawTypingMeter(x, y, width) {
  const fill = clamp(combo / 30, 0, 1)
  const meterGlow = clamp((combo - 8) / 20, 0, 1)

  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  roundRect(ctx, x, y - 5, width, 10, 5)
  ctx.fill()

  const gradient = ctx.createLinearGradient(x, y, x + width, y)
  gradient.addColorStop(0, '#46d9ff')
  gradient.addColorStop(0.45, '#65f09a')
  gradient.addColorStop(0.75, '#f7d354')
  gradient.addColorStop(1, '#ff5f8f')
  ctx.shadowColor = '#f7d354'
  ctx.shadowBlur = 18 * meterGlow + 18 * streakPulse
  ctx.fillStyle = gradient
  roundRect(ctx, x, y - 5, width * fill, 10, 5)
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.fillStyle = combo >= 10 ? '#f7d354' : 'rgba(236,246,255,0.58)'
  ctx.font = '900 13px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.fillText(combo >= 10 ? `STREAK ${combo}` : `COMBO ${combo}`, x + width, y - 18)
  ctx.restore()
}

function drawSpacePrompt(x, y) {
  const active = waitingForSpace
  ctx.save()
  ctx.fillStyle = active ? '#f7d354' : 'rgba(255,255,255,0.08)'
  ctx.strokeStyle = active ? '#fff1a6' : 'rgba(255,255,255,0.2)'
  ctx.lineWidth = 2
  roundRect(ctx, x, y - 26, 160, 52, 8)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = active ? '#141414' : 'rgba(236,246,255,0.58)'
  ctx.font = '900 20px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('SPACE', x + 80, y)
  ctx.restore()
}

function drawWarning(x, y) {
  if (!warningText) return
  ctx.save()
  ctx.globalAlpha = clamp(warningTimer, 0, 1)
  ctx.fillStyle = '#ffb0bf'
  ctx.font = '800 17px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(warningText, x, y)
  ctx.restore()
}

function drawUpcomingPhrase(x, y) {
  const upcoming = typingPhrases[phraseIndex + 1]?.text || ''
  ctx.save()
  ctx.fillStyle = 'rgba(236,246,255,0.42)'
  ctx.font = '700 15px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(upcoming, x, y)
  ctx.restore()
}

function getElapsedSeconds() {
  return clamp(timeLimit - timeRemaining, 0, timeLimit)
}

function getWpm() {
  const minutes = Math.max(getElapsedSeconds() / 60, 1 / 60)
  return Math.round(correctLetters / 5 / minutes)
}

function getAccuracy() {
  return totalLetterAttempts ? Math.round((correctLetters / totalLetterAttempts) * 100) : 100
}

function recordTypingAttempt(expected, typed, correct) {
  const now = performance.now()
  const key = String(expected || '').toLowerCase()
  const pressed = String(typed || '').toLowerCase()
  const stats = keyStats[key]
  if (!stats) return

  const latency = clamp(now - lastInputAt, 0, 2500)
  stats.attempts += 1
  stats.latencySum += latency
  stats.avgLatency = Math.round(stats.latencySum / stats.attempts)

  if (correct) {
    stats.correct += 1
  } else {
    stats.errors += 1
    const confusionKey = `${pressed || '?'}>${key}`
    confusions[confusionKey] = (confusions[confusionKey] || 0) + 1
  }

  stats.errorRate = stats.attempts ? stats.errors / stats.attempts : 0
  lastInputAt = now
}

function topBy(items, selector, count, direction = 'desc') {
  const sign = direction === 'asc' ? 1 : -1
  return [...items]
    .sort((a, b) => {
      const primary = (selector(a) - selector(b)) * sign
      if (primary !== 0) return primary
      return a.key.localeCompare(b.key)
    })
    .slice(0, count)
}

function getAttemptedKeyStats() {
  return Object.values(keyStats).filter((stats) => stats.attempts > 0)
}

function buildResultSummary() {
  const attempted = getAttemptedKeyStats()
  const weakLetters = topBy(
    attempted.map((stats) => ({
      ...stats,
      value: stats.errorRate * 100 + stats.avgLatency / 65,
    })),
    (stats) => stats.value,
    5,
  )
  const fastestCleanLetters = topBy(
    attempted.filter((stats) => stats.errors === 0),
    (stats) => stats.avgLatency,
    5,
    'asc',
  )
  const slowestLetters = topBy(attempted, (stats) => stats.avgLatency, 5)
  const confusionList = Object.entries(confusions)
    .map(([pair, count]) => {
      const [typed, expected] = pair.split('>')
      return { typed, expected, count, label: `${typed} -> ${expected}` }
    })
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, 5)
  const nemesis = weakLetters[0] || slowestLetters[0] || { key: 'a', attempts: 0, errors: 0, errorRate: 0, avgLatency: 0 }
  const rank = getRank()
  const coachTip = getCoachTip(nemesis, slowestLetters[0], confusionList[0])

  return {
    title: resultTitle === 'Lose' ? 'Lose' : 'Win',
    rank,
    coachStatus: 'Local Coach Demo',
    coachSource: 'fallback',
    missedLetters: weakLetters.filter((stats) => stats.errors > 0),
    fastestCleanLetters,
    slowestLetters,
    nemesisKey: nemesis.key,
    nemesis,
    confusions: confusionList,
    nextChallenge: `Nemesis Boss: ${String(nemesis.key || 'a').toUpperCase()} streak`,
    coachTip,
    judgeSentence: getJudgeSentence(rank, nemesis, confusionList[0]),
  }
}

function buildCoachPayload(summary) {
  return {
    mode: getSelectedGameMode().name,
    difficulty: getSelectedDifficulty().name,
    won: summary.title === 'Win',
    score,
    wpm: getWpm(),
    accuracy: getAccuracy(),
    combo,
    maxCombo: bestCombo,
    nemesisKey: summary.nemesisKey,
    summary: {
      accuracy: getAccuracy(),
      nemesisKey: summary.nemesisKey,
      weakLetters: summary.missedLetters.map((item) => item.key),
      fastestCleanLetters: summary.fastestCleanLetters.map((item) => item.key),
      slowestLetters: summary.slowestLetters.map((item) => item.key),
      confusions: summary.confusions.map((item) => item.label),
    },
  }
}

async function requestCoachFeedback(summary) {
  const requestId = ++coachRequestId
  try {
    const response = await fetch('/api/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildCoachPayload(summary)),
    })
    if (!response.ok) throw new Error('coach unavailable')

    const coach = await response.json()
    applyCoachFeedback(coach, requestId)
  } catch {
    applyCoachFeedback({ source: 'fallback' }, requestId)
  }
}

function applyCoachFeedback(coach, requestId) {
  if (requestId !== coachRequestId || state !== 'done' || !lastResultSummary) return

  const openAiActive = coach?.source === 'openai'
  const fallbackTip = getCoachTip(lastResultSummary.nemesis, lastResultSummary.slowestLetters[0], lastResultSummary.confusions[0])
  const fallbackChallenge = `Nemesis Boss: ${String(lastResultSummary.nemesisKey || 'a').toUpperCase()} streak`
  const tip = cleanCoachText(coach?.tip, fallbackTip)
  const nextChallenge = cleanCoachText(coach?.nextChallenge, fallbackChallenge)
  const recommendation = cleanCoachText(coach?.recommendation, '')

  lastResultSummary = {
    ...lastResultSummary,
    coachStatus: openAiActive ? 'OpenAI Coach Active' : 'Local Coach Demo',
    coachSource: openAiActive ? 'openai' : 'fallback',
    coachTip: tip,
    nextChallenge,
    judgeSentence: openAiActive && recommendation
      ? `AI Coach: ${recommendation}`
      : getJudgeSentence(lastResultSummary.rank, lastResultSummary.nemesis, lastResultSummary.confusions[0]),
  }
}

function cleanCoachText(value, fallback) {
  const clean = String(value || '').replace(/\s+/g, ' ').trim()
  return clean ? clean.slice(0, 180) : fallback
}

function getRank() {
  const difficulty = getSelectedDifficulty()
  let value = getAccuracy() * 0.58 + Math.min(getWpm(), 90) * 0.34 + Math.min(bestCombo, 80) * 0.22
  value -= mistakes * 1.8
  value -= danger * 12
  value += difficulty.rankOffset || 0

  if (resultTitle === 'Lose') value -= 18
  if (value >= 118) return 'S'
  if (value >= 102) return 'A'
  if (value >= 88) return 'B'
  if (value >= 74) return 'C'
  if (value >= 60) return 'D'
  return 'F'
}

function getCoachTip(nemesis, slowest, confusion) {
  if (confusion) return `Slow down on ${confusion.expected.toUpperCase()}; you pressed ${confusion.typed.toUpperCase()} most often.`
  if (nemesis?.errors) return `Drill ${nemesis.key.toUpperCase()} in short bursts before raising difficulty.`
  if (slowest?.avgLatency) return `${slowest.key.toUpperCase()} is clean but slow; aim for relaxed repeat hits.`
  return 'Clean run. Raise the mode or chase a longer combo.'
}

function getJudgeSentence(rank, nemesis, confusion) {
  if (resultTitle === 'Lose') return isChaseMode()
    ? `Local Judge: the monsters caught the run; stabilize ${String(nemesis.key).toUpperCase()} before pushing speed.`
    : `Local Judge: danger overwhelmed the run; stabilize ${String(nemesis.key).toUpperCase()} before pushing speed.`
  if (rank === 'S' || rank === 'A') return isChaseMode()
    ? 'Local Judge: clean escape. The monsters never found your rhythm.'
    : 'Local Judge: strong control. The melody stayed locked to your hands.'
  if (confusion) return `AI Coach: your main confusion was ${confusion.label}; isolate that pair next.`
  return `AI Coach: ${String(nemesis.key).toUpperCase()} is the best key to train next.`
}

function formatClock(secondsValue) {
  const clean = Math.max(0, Math.ceil(secondsValue))
  const minutes = Math.floor(clean / 60)
  const seconds = String(clean % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

function drawHud() {
  if (isChaseMode()) {
    drawMonsterHud()
    return
  }

  const progress = timeLimit ? 1 - timeRemaining / timeLimit : 0
  const difficulty = getSelectedDifficulty()
  const mode = soundMode === 'piano' ? getVisibleSoundStatus() : 'Synth'

  ctx.save()
  ctx.fillStyle = 'rgba(12, 14, 20, 0.78)'
  roundRect(ctx, 34, 24, 430, 132, 8)
  ctx.fill()
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '900 25px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('Synthesia Typing Mode', 54, 58)
  ctx.font = '700 15px ui-monospace, Consolas, monospace'
  ctx.fillStyle = loadedFromMidi ? '#65f09a' : '#f7d354'
  ctx.fillText(selectedSong.title, 55, 86)
  ctx.fillStyle = '#9fe8ff'
  ctx.fillText(`${difficulty.name}  ${mode}`, 55, 110)
  ctx.fillStyle = '#f7d354'
  ctx.fillText(`Timer ${formatClock(timeRemaining)}`, 55, 134)

  ctx.fillStyle = 'rgba(255,255,255,0.16)'
  roundRect(ctx, 54, 144, 350, 7, 4)
  ctx.fill()
  ctx.fillStyle = '#46d9ff'
  roundRect(ctx, 54, 144, 350 * progress, 7, 4)
  ctx.fill()

  ctx.fillStyle = 'rgba(12, 14, 20, 0.78)'
  roundRect(ctx, VIEW_WIDTH - 372, 78, 338, 126, 8)
  ctx.fill()
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '800 18px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'right'
  ctx.fillText(`Score ${score}`, VIEW_WIDTH - 54, 108)
  ctx.fillStyle = '#9fe8ff'
  ctx.fillText(`WPM ${getWpm()}  ACC ${getAccuracy()}%`, VIEW_WIDTH - 54, 136)
  ctx.fillStyle = '#ff8b5c'
  ctx.fillText(`Miss ${mistakes}`, VIEW_WIDTH - 54, 164)
  ctx.fillStyle = combo >= 12 ? '#f7d354' : '#ecf6ff'
  ctx.fillText(`Combo ${combo}`, VIEW_WIDTH - 54, 192)

  ctx.fillStyle = 'rgba(12, 14, 20, 0.66)'
  roundRect(ctx, 476, 80, 328, 54, 8)
  ctx.fill()
  ctx.font = '800 17px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#9fe8ff'
  const nextNotes = activeNotes
    .slice(0, 5)
    .map((visual) => visual.note.name)
    .join('  ')
  ctx.fillText(nextNotes || 'Done', 640, 114)
  ctx.restore()
}

function drawSelectOverlay() {
  drawOverlayFrame(860, 440, '#46d9ff')

  const selected = songCatalog[selectedSongIndex] || DEFAULT_SONG
  const difficulty = getSelectedDifficulty()
  const x = (VIEW_WIDTH - 860) / 2
  const y = (VIEW_HEIGHT - 440) / 2

  ctx.save()
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '900 48px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText('Synthesia Typing Mode', VIEW_WIDTH / 2, y + 72)

  ctx.fillStyle = '#aebcd0'
  ctx.font = '700 18px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText('Choose song and challenge', VIEW_WIDTH / 2, y + 112)

  ctx.textAlign = 'left'
  ctx.font = '800 16px ui-monospace, Consolas, monospace'
  ctx.fillStyle = '#9fe8ff'
  ctx.fillText('SONG', x + 64, y + 156)
  ctx.fillText('DIFFICULTY', x + 64, y + 270)

  const firstVisibleSong = clamp(selectedSongIndex - 2, 0, Math.max(0, songCatalog.length - 5))
  const visibleSongs = songCatalog.slice(firstVisibleSong, firstVisibleSong + 5)
  visibleSongs.forEach((song, index) => {
    const rowY = y + 186 + index * 28
    const songIndex = firstVisibleSong + index
    const active = songIndex === selectedSongIndex
    ctx.fillStyle = active ? '#f7d354' : 'rgba(236,246,255,0.64)'
    ctx.font = active ? '900 21px ui-monospace, Consolas, monospace' : '800 18px ui-monospace, Consolas, monospace'
    ctx.fillText(`${active ? '>' : ' '} ${song.title}`, x + 76, rowY)
  })

  DIFFICULTIES.forEach((item, index) => {
    const active = index === selectedDifficultyIndex
    const itemX = x + 76 + index * 180
    ctx.fillStyle = active ? '#f7d354' : 'rgba(255,255,255,0.08)'
    ctx.strokeStyle = active ? '#fff1a6' : 'rgba(255,255,255,0.18)'
    ctx.lineWidth = 2
    roundRect(ctx, itemX, y + 292, 148, 46, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = active ? '#141414' : 'rgba(236,246,255,0.7)'
    ctx.font = '900 16px Inter, ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(item.name, itemX + 74, y + 315)
  })

  ctx.textAlign = 'center'
  ctx.fillStyle = '#65f09a'
  ctx.font = '800 18px ui-monospace, Consolas, monospace'
  ctx.fillText(`${selected.title} | ${difficulty.name} | ${getVisibleSoundStatus()}`, VIEW_WIDTH / 2, y + 378)
  drawKeycap('Enter', VIEW_WIDTH / 2, y + 414, 168, '#65f09a')
  ctx.restore()
}

function drawStartOverlay() {
  drawOverlayFrame(760, 292, '#46d9ff')

  ctx.save()
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '900 48px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText('Synthesia Typing Mode', VIEW_WIDTH / 2, 268)
  ctx.fillStyle = '#aebcd0'
  ctx.font = '700 20px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText(`${runNotes.length} note test segment | ${getVisibleSoundStatus()}`, VIEW_WIDTH / 2, 316)
  drawKeycap('Enter', VIEW_WIDTH / 2, 382, 168, '#65f09a')
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '800 20px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText('Start', VIEW_WIDTH / 2, 446)
  ctx.restore()
}

function drawDoneOverlay() {
  const summary = lastResultSummary || buildResultSummary()
  resultButtons = []
  ctx.save()
  ctx.fillStyle = 'rgba(8, 9, 13, 0.96)'
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)

  const titleColor = summary.title === 'Win' ? '#65f09a' : '#ff5f8f'
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '900 54px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(summary.title, VIEW_WIDTH / 2, 66)
  ctx.font = '800 18px ui-monospace, Consolas, monospace'
  ctx.fillStyle = titleColor
  ctx.fillText(
    fitText(`${getSelectedGameMode().name} | ${getSelectedDifficulty().name} | Rank ${summary.rank} | ${summary.coachStatus}`, 1080, '800 18px ui-monospace, Consolas, monospace'),
    VIEW_WIDTH / 2,
    98,
  )

  drawResultStatCard(82, 124, 'Score', String(score), '#46d9ff')
  drawResultStatCard(326, 124, 'WPM', String(getWpm()), '#65f09a')
  drawResultStatCard(570, 124, 'Accuracy', `${getAccuracy()}%`, '#f7d354')
  drawResultStatCard(814, 124, 'Max Combo', String(bestCombo), '#ff8b5c')

  drawCoachCard(82, 230, 548, 308, summary)
  drawKeyboardHeatmap(662, 230, 536, 308, summary)

  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  roundRect(ctx, 82, 556, 1116, 42, 8)
  ctx.fill()
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '800 16px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(fitText(summary.judgeSentence, 1050, '800 16px Inter, ui-sans-serif, system-ui, sans-serif'), VIEW_WIDTH / 2, 577)

  const buttons = [
    ['Copy Result', 'copy'],
    ['Save Result Card', 'save'],
    ['Nemesis Boss', 'nemesis'],
    ['Restart', 'restart'],
    ['Modes', 'modes'],
  ]
  buttons.forEach(([label, action], index) => {
    drawResultButton(92 + index * 222, 618, 198, 48, label, action)
  })
  ctx.restore()
}

function drawMonsterHud() {
  const progress = timeLimit ? 1 - timeRemaining / timeLimit : 0
  const difficulty = getSelectedDifficulty()
  const dangerPct = clamp(danger, 0, 1)
  const title = runVariant === 'nemesis'
    ? `Nemesis Boss: ${labFocusKey.toUpperCase()}`
    : isLabMode()
      ? `AI Coach Lab: ${labFocusKey.toUpperCase()}`
      : 'Type to Survive: 8:59'

  ctx.save()
  ctx.fillStyle = 'rgba(7, 12, 20, 0.84)'
  roundRect(ctx, 20, 18, 1240, 78, 8)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.13)'
  ctx.lineWidth = 1
  roundRect(ctx, 20, 18, 1240, 78, 8)
  ctx.stroke()

  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '900 23px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText(title, 42, 50)
  ctx.fillStyle = '#98a9b9'
  ctx.font = '800 12px Inter, ui-sans-serif, system-ui, sans-serif'
  const subtitle = runVariant === 'nemesis'
    ? 'Very Hard | Worst-key boss'
    : isLabMode()
      ? `${savedProgress.lastCoachSource === 'openai' ? 'OpenAI Coach Active' : 'Local Coach Demo'} | Focus drill`
      : `${difficulty.name} | Monster Run`
  ctx.fillText(subtitle, 43, 72)

  drawTopMeter(324, 38, 250, 18, progress, '#65f09a', 'SHIP METER')
  drawTopMeter(324, 66, 178, 10, dangerPct, danger > 0.7 ? '#ff5f8f' : '#f7d354', `DANGER ${getDangerDistance()}m`)

  ctx.fillStyle = '#ecf6ff'
  ctx.font = '900 17px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'left'
  ctx.fillText(`Score ${score}`, 620, 47)
  ctx.fillStyle = '#98a9b9'
  ctx.font = '800 12px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText(`Combo ${combo}`, 621, 70)

  drawTopStat('ACC', `${getAccuracy()}%`, 784)
  drawTopStat('WPM', String(getWpm()), 876)
  drawTopStat('WORDS', String(completedWords), 968)

  ctx.textAlign = 'right'
  ctx.font = '900 30px ui-monospace, Consolas, monospace'
  ctx.fillStyle = timeRemaining <= 12 ? '#ff5f8f' : '#ecf6ff'
  ctx.fillText(formatClock(timeRemaining), 1228, 52)
  ctx.fillStyle = '#98a9b9'
  ctx.font = '800 12px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText('DEADLINE', 1228, 72)
  ctx.restore()
}

function drawTopStat(label, value, x) {
  ctx.textAlign = 'center'
  ctx.fillStyle = '#98a9b9'
  ctx.font = '800 10px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText(label, x, 42)
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '900 19px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText(value, x, 67)
}

function drawTopMeter(x, y, width, height, pct, color, label) {
  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.1)'
  roundRect(ctx, x, y, width, height, height / 2)
  ctx.fill()
  ctx.fillStyle = color
  roundRect(ctx, x, y, Math.max(height, width * clamp(pct, 0, 1)), height, height / 2)
  ctx.fill()
  ctx.fillStyle = '#07111d'
  ctx.font = '900 9px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, x + width / 2, y + height / 2 + 0.5)
  ctx.restore()
}

function drawResultStatCard(x, y, label, value, color) {
  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  roundRect(ctx, x, y, 210, 82, 8)
  ctx.fill()
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  roundRect(ctx, x, y, 210, 82, 8)
  ctx.stroke()
  ctx.fillStyle = 'rgba(236,246,255,0.68)'
  ctx.font = '800 14px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'left'
  ctx.fillText(label.toUpperCase(), x + 18, y + 28)
  ctx.fillStyle = color
  ctx.font = '900 34px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText(value, x + 18, y + 65)
  ctx.restore()
}

function drawCoachCard(x, y, width, height, summary) {
  const missed = summary.missedLetters.map((item) => item.key.toUpperCase()).join(' ') || 'None'
  const fastest = summary.fastestCleanLetters.map((item) => item.key.toUpperCase()).join(' ') || '-'
  const slowest = summary.slowestLetters.map((item) => item.key.toUpperCase()).join(' ') || '-'
  const confusion = summary.confusions[0]?.label || 'None'

  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  roundRect(ctx, x, y, width, height, 8)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'
  roundRect(ctx, x, y, width, height, 8)
  ctx.stroke()
  ctx.fillStyle = '#9fe8ff'
  ctx.font = '900 22px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('Coach Card', x + 22, y + 36)

  const rows = [
    ['Missed letters', missed],
    ['Fastest clean', fastest],
    ['Slowest letters', slowest],
    ['Nemesis key', summary.nemesisKey.toUpperCase()],
    ['Confusion', confusion],
    ['Next challenge', summary.nextChallenge],
    ['Improvement tip', summary.coachTip],
  ]
  ctx.font = '800 15px Inter, ui-sans-serif, system-ui, sans-serif'
  rows.forEach(([label, value], index) => {
    const rowY = y + 72 + index * 32
    ctx.fillStyle = 'rgba(236,246,255,0.58)'
    ctx.fillText(label, x + 22, rowY)
    ctx.fillStyle = '#ecf6ff'
    ctx.fillText(fitText(String(value), width - 206, '800 15px Inter, ui-sans-serif, system-ui, sans-serif'), x + 178, rowY)
  })
  ctx.restore()
}

function drawKeyboardHeatmap(x, y, width, height, summary) {
  const worstKey = summary.nemesisKey || selectedResultKey || 'a'
  const selected = keyStats[worstKey] || summary.nemesis

  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  roundRect(ctx, x, y, width, height, 8)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'
  roundRect(ctx, x, y, width, height, 8)
  ctx.stroke()
  ctx.fillStyle = '#9fe8ff'
  ctx.font = '900 22px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('Keyboard Heatmap', x + 22, y + 36)
  drawHeatLegend(x + 276, y + 20)

  const keyW = 42
  const keyH = 38
  KEYBOARD_ROWS.forEach((row, rowIndex) => {
    const rowX = x + 34 + rowIndex * 24
    const rowY = y + 70 + rowIndex * 48
    row.split('').forEach((key, index) => {
      const stats = keyStats[key]
      const keyX = rowX + index * 47
      const active = key === worstKey
      ctx.fillStyle = getHeatColor(stats)
      roundRect(ctx, keyX, rowY, keyW, keyH, 7)
      ctx.fill()
      ctx.strokeStyle = active ? '#ffffff' : 'rgba(0,0,0,0.35)'
      ctx.lineWidth = active ? 3 : 1
      ctx.stroke()
      ctx.fillStyle = '#111318'
      ctx.font = '900 17px ui-monospace, Consolas, monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(key.toUpperCase(), keyX + keyW / 2, rowY + keyH / 2)
    })
  })

  ctx.fillStyle = 'rgba(12,14,20,0.64)'
  roundRect(ctx, x + 24, y + 226, width - 48, 56, 8)
  ctx.fill()
  ctx.fillStyle = '#f7d354'
  ctx.font = '900 18px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'left'
  ctx.fillText(`Worst Key ${String(worstKey).toUpperCase()}`, x + 44, y + 250)
  ctx.fillStyle = '#ecf6ff'
  ctx.font = '800 15px ui-monospace, Consolas, monospace'
  ctx.fillText(
    `Attempts ${selected.attempts || 0}   Error ${Math.round((selected.errorRate || 0) * 100)}%   Latency ${selected.avgLatency || 0}ms`,
    x + 44,
    y + 274,
  )
  ctx.restore()
}

function drawHeatLegend(x, y) {
  const items = [
    ['#65f09a', 'mastered'],
    ['#f7d354', 'shaky'],
    ['#ff5f8f', 'problem'],
  ]

  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.font = '800 10px ui-monospace, Consolas, monospace'
  items.forEach(([color, label], index) => {
    const itemX = x + index * 78
    ctx.fillStyle = color
    roundRect(ctx, itemX, y, 14, 14, 4)
    ctx.fill()
    ctx.fillStyle = 'rgba(236,246,255,0.66)'
    ctx.fillText(label.toUpperCase(), itemX + 19, y + 8)
  })
  ctx.restore()
}

function getHeatColor(stats) {
  if (!stats || !stats.attempts) return 'rgba(236,246,255,0.22)'
  if (stats.errorRate >= 0.25 || stats.avgLatency > 900) return '#ff5f8f'
  if (stats.errorRate >= 0.1 || stats.avgLatency > 520) return '#f7d354'
  return '#65f09a'
}

function drawResultButton(x, y, width, height, label, action) {
  resultButtons.push({ x, y, width, height, action })
  ctx.save()
  ctx.fillStyle = action === 'restart' ? '#65f09a' : 'rgba(255,255,255,0.1)'
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 1
  roundRect(ctx, x, y, width, height, 8)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = action === 'restart' ? '#111318' : '#ecf6ff'
  ctx.font = '900 14px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, x + width / 2, y + height / 2)
  ctx.restore()
}

function drawPauseOverlay() {
  pauseButtons = []
  ctx.save()
  ctx.fillStyle = 'rgba(5, 7, 12, 0.72)'
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  drawOverlayFrame(520, 430, '#f7d354')

  ctx.fillStyle = '#ecf6ff'
  ctx.font = '900 46px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('Paused', VIEW_WIDTH / 2, 206)

  const buttons = [
    ['Resume', 'resume'],
    ['Restart', 'restart'],
    ['Back to Modes', 'modes'],
    [soundEnabled ? 'Sound On' : 'Sound Off', 'sound'],
  ]
  buttons.forEach(([label, action], index) => {
    drawPauseButton(VIEW_WIDTH / 2 - 170, 244 + index * 62, 340, 48, label, action)
  })

  ctx.fillStyle = 'rgba(236,246,255,0.56)'
  ctx.font = '800 13px ui-monospace, Consolas, monospace'
  ctx.fillText('ESC resumes', VIEW_WIDTH / 2, 520)
  ctx.restore()
}

function drawPauseButton(x, y, width, height, label, action) {
  pauseButtons.push({ x, y, width, height, action })
  ctx.save()
  const primary = action === 'resume'
  ctx.fillStyle = primary ? '#65f09a' : 'rgba(255,255,255,0.1)'
  ctx.strokeStyle = primary ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 1
  roundRect(ctx, x, y, width, height, 8)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = primary ? '#111318' : '#ecf6ff'
  ctx.font = '900 17px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, x + width / 2, y + height / 2)
  ctx.restore()
}

function drawOverlayFrame(width, height, color) {
  const x = (VIEW_WIDTH - width) / 2
  const y = (VIEW_HEIGHT - height) / 2

  ctx.save()
  ctx.fillStyle = 'rgba(9, 10, 15, 0.94)'
  roundRect(ctx, x, y, width, height, 8)
  ctx.fill()
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  roundRect(ctx, x, y, width, height, 8)
  ctx.stroke()
  ctx.restore()
}

function drawKeycap(label, x, y, width, color) {
  ctx.save()
  ctx.fillStyle = color
  roundRect(ctx, x - width / 2, y - 28, width, 56, 8)
  ctx.fill()
  ctx.fillStyle = '#101318'
  ctx.font = '900 23px ui-monospace, Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, x, y)
  ctx.restore()
}

function drawLoading() {
  drawOverlayFrame(720, 220, '#f7d354')

  ctx.save()
  ctx.fillStyle = '#ecf6ff'
  ctx.textAlign = 'center'
  ctx.font = '900 42px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText(isPianoMode() ? 'Loading MIDI' : 'Preparing Run', VIEW_WIDTH / 2, 322)
  ctx.fillStyle = '#aebcd0'
  ctx.font = '700 20px Inter, ui-sans-serif, system-ui, sans-serif'
  ctx.fillText(isPianoMode() ? midiStatusText : 'Monster Run Mode', VIEW_WIDTH / 2, 368)
  ctx.restore()
}

function drawScreenPulse() {
  ctx.save()
  if (isChaseMode() && (state === 'playing' || state === 'paused')) {
    const threat = clamp((danger - 0.58) / 0.42, 0, 1)
    if (threat > 0) {
      const gradient = ctx.createRadialGradient(VIEW_WIDTH / 2, VIEW_HEIGHT / 2, 220, VIEW_WIDTH / 2, VIEW_HEIGHT / 2, 720)
      gradient.addColorStop(0, 'rgba(255,95,143,0)')
      gradient.addColorStop(1, `rgba(255,95,143,${0.08 + threat * 0.18})`)
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)
      if (threat > 0.65) {
        ctx.globalAlpha = (threat - 0.65) / 0.35
        ctx.strokeStyle = '#ff5f8f'
        ctx.lineWidth = 8
        roundRect(ctx, 14, 14, VIEW_WIDTH - 28, VIEW_HEIGHT - 28, 8)
        ctx.stroke()
        ctx.globalAlpha = 1
      }
    }
  }
  if (chordPulse > 0) {
    ctx.globalAlpha = chordPulse * 0.14
    ctx.fillStyle = '#f7d354'
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  }
  if (goodPulse > 0) {
    ctx.globalAlpha = goodPulse * 0.055
    ctx.fillStyle = '#65f09a'
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  }
  if (errorPulse > 0) {
    ctx.globalAlpha = errorPulse * 0.09
    ctx.fillStyle = '#ff5f8f'
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)

    ctx.globalAlpha = errorPulse * 0.22
    ctx.fillStyle = '#ff5f8f'
    for (let i = 0; i < 6; i += 1) {
      const y = 80 + Math.random() * (VIEW_HEIGHT - 190)
      const x = Math.random() * 90
      ctx.fillRect(x, y, VIEW_WIDTH - x * 2, 2 + Math.random() * 3)
    }
  }
  ctx.restore()
}

function roundRect(target, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  target.beginPath()
  target.moveTo(x + r, y)
  target.arcTo(x + width, y, x + width, y + height, r)
  target.arcTo(x + width, y + height, x, y + height, r)
  target.arcTo(x, y + height, x, y, r)
  target.arcTo(x, y, x + width, y, r)
  target.closePath()
}

function ensureAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)()
    masterGain = audioContext.createGain()
    masterGain.gain.value = 0.82
    masterGain.connect(audioContext.destination)

    instrumentBus = audioContext.createGain()
    instrumentBus.gain.value = 0.92
    instrumentBus.connect(masterGain)

    const delay = audioContext.createDelay(1)
    const delayGain = audioContext.createGain()
    const delayFeedback = audioContext.createGain()
    delay.delayTime.value = 0.18
    delayGain.gain.value = 0.075
    delayFeedback.gain.value = 0.18
    instrumentBus.connect(delay)
    delay.connect(delayGain)
    delay.connect(delayFeedback)
    delayFeedback.connect(delay)
    delayGain.connect(masterGain)

    const convolver = audioContext.createConvolver()
    const reverbGain = audioContext.createGain()
    convolver.buffer = makeImpulseResponse(audioContext)
    reverbGain.gain.value = 0.12
    instrumentBus.connect(convolver)
    convolver.connect(reverbGain)
    reverbGain.connect(masterGain)
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {})
  }

  return audioContext
}

async function unlockAudio() {
  const audio = ensureAudio()
  if (audio.state === 'suspended') {
    try {
      await audio.resume()
    } catch {
      // The next key press can try again; visuals remain playable.
    }
  }
  return audio
}

function makeImpulseResponse(audio) {
  const duration = 1.4
  const decay = 2.7
  const length = Math.floor(audio.sampleRate * duration)
  const impulse = audio.createBuffer(2, length, audio.sampleRate)

  for (let channel = 0; channel < impulse.numberOfChannels; channel += 1) {
    const data = impulse.getChannelData(channel)
    for (let i = 0; i < length; i += 1) {
      const n = i / length
      data[i] = (Math.random() * 2 - 1) * (1 - n) ** decay
    }
  }

  return impulse
}

function makeLowPass(audio, midi) {
  const now = audio.currentTime
  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.Q.value = 0.58
  filter.frequency.setValueAtTime(9200, now)
  filter.frequency.exponentialRampToValueAtTime(clamp(2400 + (midi - 48) * 85, 1900, 7600), now + 0.24)
  return filter
}

function hasPianoSamples() {
  return pianoSamples.length > 0
}

function getBestPianoSample(midi) {
  if (!pianoSamples.length) return null

  return pianoSamples.reduce((best, sample) => {
    const bestDistance = Math.abs(best.midi - midi)
    const sampleDistance = Math.abs(sample.midi - midi)
    return sampleDistance < bestDistance ? sample : best
  }, pianoSamples[0])
}

function getSamplePlaybackRate(midi, sample) {
  return 2 ** ((midi - sample.midi) / 12)
}

function playMidiNote(note) {
  if (!soundEnabled) return
  if (soundMode === 'synth') {
    playSynthNote(note)
  } else if (hasPianoSamples()) {
    playSampleNote(note)
  } else {
    playGeneratedPianoNote(note)
  }
}

function playSampleNote(note) {
  const sample = getBestPianoSample(note.midi)
  if (!sample) {
    playGeneratedPianoNote(note)
    return
  }

  const audio = ensureAudio()
  const now = audio.currentTime
  const source = audio.createBufferSource()
  const filter = makeLowPass(audio, note.midi)
  const gain = audio.createGain()
  const rate = getSamplePlaybackRate(note.midi, sample)
  const volume = 0.11 + note.velocity * 0.11

  source.buffer = sample.buffer
  source.playbackRate.setValueAtTime(rate, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.006)
  gain.gain.setTargetAtTime(0.0001, now + 0.06, 0.58)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(instrumentBus)
  source.start(now)
  source.stop(now + clamp(sample.buffer.duration / Math.max(rate, 0.2), 0.45, 3.8))
}

function playGeneratedPianoNote(note) {
  const audio = ensureAudio()
  const now = audio.currentTime
  const filter = makeLowPass(audio, note.midi)
  const output = audio.createGain()
  const base = midiToFrequency(note.midi)
  const baseVolume = 0.1 + note.velocity * 0.08
  const layers = [
    { ratio: 1, gain: 1, type: 'triangle', decay: 0.52, detune: -4 },
    { ratio: 2.002, gain: 0.34, type: 'sine', decay: 0.36, detune: 3 },
    { ratio: 3.01, gain: 0.15, type: 'sine', decay: 0.22, detune: -2 },
    { ratio: 4.02, gain: 0.07, type: 'sine', decay: 0.16, detune: 5 },
  ]

  output.connect(filter)
  filter.connect(instrumentBus)

  for (const layer of layers) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = layer.type
    osc.frequency.setValueAtTime(base * layer.ratio, now)
    osc.detune.setValueAtTime(layer.detune, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(baseVolume * layer.gain, now + 0.005)
    gain.gain.setTargetAtTime(0.0001, now + 0.045, layer.decay)
    osc.connect(gain)
    gain.connect(output)
    osc.start(now)
    osc.stop(now + 1.7)
  }
}

function playSynthNote(note) {
  const audio = ensureAudio()
  const now = audio.currentTime
  const osc = audio.createOscillator()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  const freq = midiToFrequency(note.midi)

  osc.type = 'square'
  osc.frequency.setValueAtTime(freq, now)
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(2200, now)
  filter.frequency.exponentialRampToValueAtTime(950, now + 0.18)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.11, now + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
  osc.connect(filter)
  filter.connect(gain)
  gain.connect(instrumentBus)
  osc.start(now)
  osc.stop(now + 0.2)
}

function startHeldChord() {
  if (!soundEnabled) return
  releaseHeldChord()

  const chordNotes = getChordNotes()
  if (soundMode === 'synth') {
    heldChordVoices = chordNotes.map((note, index) => createHeldSynthVoice(note.midi, 0.018 - index * 0.003))
  } else {
    heldChordVoices = chordNotes.flatMap((note, index) => createHeldVoice(note.midi, 0.022 - index * 0.003))
  }
}

function getChordNotes() {
  const unique = []
  for (let i = playedNotes.length - 1; i >= 0 && unique.length < 4; i -= 1) {
    const note = playedNotes[i]
    if (!unique.some((item) => item.midi === note.midi)) {
      unique.push(note)
    }
  }
  return unique.length ? unique : playedNotes.slice(-1)
}

function createHeldVoice(midi, volume) {
  if (hasPianoSamples()) {
    return [createHeldSampleVoice(midi, volume)]
  }
  return [createHeldGeneratedVoice(midi, volume)]
}

function createHeldSynthVoice(midi, volume) {
  const audio = ensureAudio()
  const now = audio.currentTime
  const osc = audio.createOscillator()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()

  osc.type = 'square'
  osc.frequency.setValueAtTime(midiToFrequency(midi), now)
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1200, now)
  filter.Q.value = 0.55
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.045)
  osc.connect(filter)
  filter.connect(gain)
  gain.connect(instrumentBus)
  osc.start(now)

  return {
    release() {
      const releaseAt = audio.currentTime
      gain.gain.cancelScheduledValues(releaseAt)
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), releaseAt)
      gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt + 0.22)
      osc.stop(releaseAt + 0.26)
    },
  }
}

function createHeldSampleVoice(midi, volume) {
  const sample = getBestPianoSample(midi)
  if (!sample) return createHeldGeneratedVoice(midi, volume)

  const audio = ensureAudio()
  const now = audio.currentTime
  const source = audio.createBufferSource()
  const filter = makeLowPass(audio, midi)
  const gain = audio.createGain()
  const rate = getSamplePlaybackRate(midi, sample)

  source.buffer = sample.buffer
  source.playbackRate.setValueAtTime(rate, now)
  source.loop = true
  if (sample.buffer.duration > 0.18) {
    source.loopStart = Math.min(0.08, sample.buffer.duration * 0.2)
    source.loopEnd = Math.max(source.loopStart + 0.05, sample.buffer.duration * 0.82)
  }
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.05)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(instrumentBus)
  source.start(now)

  return {
    release() {
      const releaseAt = audio.currentTime
      gain.gain.cancelScheduledValues(releaseAt)
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), releaseAt)
      gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt + 0.28)
      source.stop(releaseAt + 0.34)
    },
  }
}

function createHeldGeneratedVoice(midi, volume) {
  const audio = ensureAudio()
  const now = audio.currentTime
  const filter = audio.createBiquadFilter()
  const output = audio.createGain()
  const base = midiToFrequency(midi)
  const oscs = [
    { ratio: 1, type: 'triangle', gain: 1, detune: -2 },
    { ratio: 2.002, type: 'sine', gain: 0.38, detune: 3 },
  ]

  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1800 + noteLane(midi) * 90, now)
  filter.Q.value = 0.45
  output.gain.setValueAtTime(0.0001, now)
  output.gain.exponentialRampToValueAtTime(volume, now + 0.055)
  output.connect(filter)
  filter.connect(instrumentBus)

  const nodes = oscs.map((layer) => {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = layer.type
    osc.frequency.setValueAtTime(base * layer.ratio, now)
    osc.detune.setValueAtTime(layer.detune, now)
    gain.gain.value = layer.gain
    osc.connect(gain)
    gain.connect(output)
    osc.start(now)
    return osc
  })

  return {
    release() {
      const releaseAt = audio.currentTime
      output.gain.cancelScheduledValues(releaseAt)
      output.gain.setValueAtTime(Math.max(output.gain.value, 0.0001), releaseAt)
      output.gain.exponentialRampToValueAtTime(0.0001, releaseAt + 0.32)
      for (const osc of nodes) {
        osc.stop(releaseAt + 0.36)
      }
    },
  }
}

function releaseHeldChord() {
  for (const voice of heldChordVoices) {
    voice.release()
  }
  heldChordVoices = []
}

function playWrongTone(strength = 1) {
  if (!soundEnabled) return
  const audio = ensureAudio()
  const now = audio.currentTime
  const osc = audio.createOscillator()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  const volume = 0.035 + 0.035 * strength

  osc.type = 'sine'
  osc.frequency.setValueAtTime(92, now)
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.13)
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(260, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
  osc.connect(filter)
  filter.connect(gain)
  gain.connect(masterGain)
  osc.start(now)
  osc.stop(now + 0.2)
}

function playBoostTone(clean = true) {
  const notes = playedNotes.slice(-3)
  const fallback = [60, 67, 72].map((midi) => makeNote({ midi, duration: 0.18, velocity: 0.72 }))
  const boostNotes = notes.length ? notes : fallback
  const lift = clean ? 12 : 7

  boostNotes.forEach((note, index) => {
    const boosted = makeNote({
      midi: note.midi + lift,
      duration: 0.16 + index * 0.025,
      velocity: clean ? 0.82 : 0.62,
    })
    setTimeout(() => playMidiNote(boosted), index * 42)
  })
}

function playPixelTone(freq, duration = 0.08, volume = 0.055, type = 'square', delay = 0) {
  if (!soundEnabled) return
  const audio = ensureAudio()
  const now = audio.currentTime + delay
  const osc = audio.createOscillator()
  const gain = audio.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(masterGain || audio.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

function playMonsterBlip(note, streak = combo) {
  const lane = noteLane(note?.midi || 60)
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 987.77]
  const freq = scale[(lane + Math.floor(streak / 8)) % scale.length]
  playPixelTone(freq, 0.055, 0.035, 'square')
  if (streak >= 12) playPixelTone(freq * 1.5, 0.045, 0.018, 'triangle', 0.014)
}

function playMonsterBoostTone(clean = true) {
  const notes = clean ? [659.25, 783.99, 987.77, 1174.66] : [523.25, 659.25, 783.99]
  notes.forEach((freq, index) => {
    playPixelTone(freq, 0.075, clean ? 0.046 : 0.034, index % 2 ? 'triangle' : 'square', index * 0.038)
  })
}

function playMonsterWrongTone() {
  playPixelTone(146.83, 0.07, 0.028, 'square')
  playPixelTone(98, 0.08, 0.02, 'triangle', 0.022)
}

function playMonsterStartTone() {
  ;[392, 523.25, 659.25].forEach((freq, index) => {
    playPixelTone(freq, 0.07, 0.04, 'square', index * 0.055)
  })
}

function playMonsterFinishTone(win = true) {
  const notes = win ? [523.25, 659.25, 783.99, 1046.5] : [392, 293.66, 220]
  notes.forEach((freq, index) => {
    playPixelTone(freq, 0.095, 0.042, index % 2 ? 'triangle' : 'square', index * 0.06)
  })
}

function playStartTone() {
  if (isChaseMode()) {
    playMonsterStartTone()
    return
  }

  const notes = [60, 64, 67]
  notes.forEach((midi, index) => {
    setTimeout(() => playMidiNote(makeNote({ midi, duration: 0.18, velocity: 0.6 })), index * 58)
  })
}

function playFinishTone() {
  if (isChaseMode()) {
    playMonsterFinishTone(resultTitle !== 'Lose')
    return
  }

  const notes = [60, 64, 67, 72]
  notes.forEach((midi, index) => {
    setTimeout(() => playMidiNote(makeNote({ midi, duration: 0.26, velocity: 0.65 })), index * 70)
  })
}

function setSoundMode(mode) {
  soundMode = mode === 'synth' ? 'synth' : 'piano'
  releaseHeldChord()
  for (const button of soundButtons) {
    const active = button.dataset.soundMode === soundMode
    button.classList.toggle('active', active)
    button.setAttribute('aria-pressed', String(active))
  }
  renderMenu()
}

function cycleSong(delta) {
  if (!songCatalog.length) return
  const totalChoices = songCatalog.length + 1
  const currentChoice = selectedSongIndex + 1
  const nextChoice = (currentChoice + delta + totalChoices) % totalChoices
  selectedSongIndex = nextChoice - 1
  selectedSong = selectedSongIndex < 0 ? RANDOM_SONG : songCatalog[selectedSongIndex] || DEFAULT_SONG
  renderMenu()
}

function cycleGameMode(delta) {
  selectedGameModeIndex = (selectedGameModeIndex + delta + GAME_MODES.length) % GAME_MODES.length
  renderMenu()
}

function cycleDifficulty(delta) {
  selectedDifficultyIndex = (selectedDifficultyIndex + delta + DIFFICULTIES.length) % DIFFICULTIES.length
  renderMenu()
}

function handleMenuKey(event) {
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    cycleGameMode(-1)
    return true
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    cycleGameMode(1)
    return true
  }
  if (event.key.toLowerCase() === 'm') {
    event.preventDefault()
    cycleGameMode(1)
    return true
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    if (isMonsterMode()) cycleDifficulty(-1)
    else if (isPianoMode()) cycleSong(-1)
    else cycleGameMode(-1)
    return true
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    if (isMonsterMode()) cycleDifficulty(1)
    else if (isPianoMode()) cycleSong(1)
    else cycleGameMode(1)
    return true
  }

  const numeric = Number(event.key)
  if (isMonsterMode() && Number.isInteger(numeric) && numeric >= 1 && numeric <= DIFFICULTIES.length) {
    event.preventDefault()
    selectedDifficultyIndex = numeric - 1
    renderMenu()
    return true
  }

  return false
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect()
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  }
}

function handleResultPointer(event) {
  const point = getCanvasPoint(event)

  for (const button of resultButtons) {
    if (
      point.x >= button.x &&
      point.x <= button.x + button.width &&
      point.y >= button.y &&
      point.y <= button.y + button.height
    ) {
      handleResultAction(button.action)
      return true
    }
  }

  const heatmap = { x: 662, y: 230 }
  const keyW = 42
  const keyH = 38
  for (let rowIndex = 0; rowIndex < KEYBOARD_ROWS.length; rowIndex += 1) {
    const row = KEYBOARD_ROWS[rowIndex]
    const rowX = heatmap.x + 34 + rowIndex * 24
    const rowY = heatmap.y + 70 + rowIndex * 48
    for (let index = 0; index < row.length; index += 1) {
      const keyX = rowX + index * 47
      if (point.x >= keyX && point.x <= keyX + keyW && point.y >= rowY && point.y <= rowY + keyH) {
        selectedResultKey = row[index]
        return true
      }
    }
  }

  return false
}

function handlePausePointer(event) {
  const point = getCanvasPoint(event)
  for (const button of pauseButtons) {
    if (
      point.x >= button.x &&
      point.x <= button.x + button.width &&
      point.y >= button.y &&
      point.y <= button.y + button.height
    ) {
      handlePauseAction(button.action)
      return true
    }
  }
  return false
}

function handlePauseAction(action) {
  if (action === 'resume') {
    state = 'playing'
  } else if (action === 'restart') {
    restartActiveRun()
  } else if (action === 'modes') {
    releaseHeldChord()
    runVariant = 'normal'
    state = 'select'
    renderMenu()
  } else if (action === 'sound') {
    soundEnabled = !soundEnabled
    if (!soundEnabled) releaseHeldChord()
  }
}

async function restartActiveRun() {
  releaseHeldChord()
  state = 'loading'
  renderMenu()
  await unlockAudio()

  if (isPianoMode()) {
    await ensurePianoSamplesLoaded()
    await loadSong(selectedSong)
  } else if (isLabMode()) {
    await setupLabFromSavedStats()
  }

  prepareRun()
  state = 'playing'
  renderMenu()
  canvas.focus()
  playStartTone()
}

function handleResultAction(action) {
  if (action === 'copy') {
    copyResultText()
  } else if (action === 'save') {
    saveResultCard()
  } else if (action === 'nemesis') {
    selectedGameModeIndex = 0
    selectedDifficultyIndex = DIFFICULTIES.length - 1
    runVariant = 'nemesis'
    labFocusKey = lastResultSummary?.nemesisKey || getWorstSavedKey()
    labWordBank = buildFocusWordBank(labFocusKey)
    startRun()
  } else if (action === 'next') {
    cycleDifficulty(1)
    startRun()
  } else if (action === 'restart') {
    startRun()
  } else if (action === 'modes') {
    releaseHeldChord()
    runVariant = 'normal'
    state = 'select'
    renderMenu()
  }
}

function getResultText() {
  const summary = lastResultSummary || buildResultSummary()
  const mode = getSelectedGameMode()
  const lines = [
    `${mode.name} - ${summary.title}`,
    `Difficulty: ${getSelectedDifficulty().name}`,
    `Rank: ${summary.rank}`,
    `Coach: ${summary.coachStatus}`,
    `Score: ${score}`,
    `WPM: ${getWpm()}`,
    `Accuracy: ${getAccuracy()}%`,
    `Max Combo: ${bestCombo}`,
    `Nemesis: ${summary.nemesisKey.toUpperCase()}`,
    summary.judgeSentence,
  ]

  if (isPianoMode()) {
    lines.splice(1, 0, `Song: ${selectedSong.title}`)
  } else {
    lines.splice(1, 0, `Danger Distance: ${getDangerDistance()}m`)
  }

  return lines.join('\n')
}

function copyResultText() {
  const text = getResultText()
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {})
  }
}

function saveResultCard() {
  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'type-to-survive-result.png'
    link.click()
    URL.revokeObjectURL(url)
  })
}

function resize() {
  const rect = wrap.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.floor(rect.width * dpr))
  canvas.height = Math.max(1, Math.floor(rect.height * dpr))
  ctx.setTransform(canvas.width / VIEW_WIDTH, 0, 0, canvas.height / VIEW_HEIGHT, 0, 0)
}

function frame(now) {
  const dt = clamp((now - lastTime) / 1000, 0, 0.05)
  update(dt, now)
  draw()
  requestAnimationFrame(frame)
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (state === 'playing') {
      event.preventDefault()
      state = 'paused'
      releaseHeldChord()
      return
    }
    if (state === 'paused') {
      event.preventDefault()
      state = 'playing'
      return
    }
  }

  if (state === 'select' && handleMenuKey(event)) {
    return
  }

  if (event.key === 'Enter') {
    if (state === 'select' || state === 'done') {
      event.preventDefault()
      if (state === 'select') {
        runVariant = isLabMode() ? 'lab' : 'normal'
      }
      startRun()
    }
    return
  }

  if (event.repeat) return

  if (state === 'playing' && (isLetter(event.key) || event.key === ' ')) {
    event.preventDefault()
    handleTypedKey(event.key)
  }
})

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus()
  if (state === 'paused') {
    handlePausePointer(event)
    return
  }
  if (state === 'done') {
    handleResultPointer(event)
    return
  }
})

startButton.addEventListener('click', () => {
  runVariant = isLabMode() ? 'lab' : 'normal'
  startRun()
})

for (const button of soundButtons) {
  button.addEventListener('pointerdown', (event) => {
    event.stopPropagation()
  })
  button.addEventListener('click', () => {
    setSoundMode(button.dataset.soundMode)
    canvas.focus()
  })
}

window.addEventListener('resize', resize)

resize()
setSoundMode('piano')
loadAssets()
requestAnimationFrame(frame)
