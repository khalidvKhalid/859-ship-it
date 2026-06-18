const PROFILE_KEY = 'type-survive-859-rolling-profile-v1'
const TRACKED_KEYS = 'abcdefghijklmnopqrstuvwxyz0123456789:'.split('')

let events = []
let lastAt = 0

function normalizeChar(value) {
  return String(value || '').toLowerCase().slice(0, 1)
}

function cleanLatency(value) {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(2500, value))
}

function keyLabel(key) {
  return key ? key.toUpperCase() : '-'
}

function loadProfile() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}')
    return parsed && typeof parsed === 'object' ? { keys: parsed.keys || {}, runs: parsed.runs || 0 } : { keys: {}, runs: 0 }
  } catch {
    return { keys: {}, runs: 0 }
  }
}

function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  } catch {
    // Storage may be unavailable in private/offline contexts. The game still works.
  }
}

function ratio(part, total) {
  return total > 0 ? part / total : 0
}

function makeEmptyStats() {
  const stats = {}
  for (const key of TRACKED_KEYS) {
    stats[key] = {
      key,
      attempts: 0,
      correct: 0,
      errors: 0,
      avgLatency: 0,
      latencySum: 0,
      errorRate: 0,
    }
  }
  return stats
}

function topKeys(items, count, direction = 'desc') {
  const sign = direction === 'asc' ? 1 : -1
  return items
    .sort((a, b) => {
      const primary = (a.value - b.value) * sign
      if (primary !== 0) return primary
      return a.key.localeCompare(b.key)
    })
    .slice(0, count)
}

export function reset() {
  events = []
  lastAt = performance.now()
}

export function record({ expected, typed, prevChar }) {
  const now = performance.now()
  const cleanExpected = normalizeChar(expected)
  const cleanTyped = normalizeChar(typed)
  if (!cleanExpected) return

  events.push({
    expected: cleanExpected,
    typed: cleanTyped,
    prevChar: normalizeChar(prevChar),
    correct: cleanExpected === cleanTyped,
    latency: cleanLatency(now - lastAt),
    at: now,
  })
  lastAt = now
}

export function summarize() {
  const perKeyStats = makeEmptyStats()
  const bigrams = {}
  const confusions = {}
  let correct = 0
  let latencySum = 0

  for (const event of events) {
    const key = event.expected
    if (!perKeyStats[key]) continue
    const stats = perKeyStats[key]
    stats.attempts += 1
    stats.latencySum += event.latency
    latencySum += event.latency

    if (event.correct) {
      stats.correct += 1
      correct += 1
    } else {
      stats.errors += 1
      const confusionKey = `${event.typed || '?'}>${event.expected}`
      confusions[confusionKey] = (confusions[confusionKey] || 0) + 1
      if (event.prevChar) {
        const bigram = `${event.prevChar}${event.expected}`
        bigrams[bigram] = (bigrams[bigram] || 0) + 1
      }
    }
  }

  for (const stats of Object.values(perKeyStats)) {
    stats.avgLatency = stats.attempts ? Math.round(stats.latencySum / stats.attempts) : 0
    stats.errorRate = ratio(stats.errors, stats.attempts)
    delete stats.latencySum
  }

  const attempted = Object.values(perKeyStats).filter((stats) => stats.attempts > 0)
  const weakLetters = topKeys(
    attempted.map((stats) => ({
      key: stats.key,
      label: keyLabel(stats.key),
      value: stats.errorRate * 100 + stats.avgLatency / 60,
      attempts: stats.attempts,
      errors: stats.errors,
      errorRate: stats.errorRate,
      avgLatency: stats.avgLatency,
    })),
    5,
  )
  const fastestCleanLetters = topKeys(
    attempted
      .filter((stats) => stats.errors === 0)
      .map((stats) => ({
        key: stats.key,
        label: keyLabel(stats.key),
        value: stats.avgLatency,
        attempts: stats.attempts,
        errors: stats.errors,
        errorRate: stats.errorRate,
        avgLatency: stats.avgLatency,
      })),
    5,
    'asc',
  )
  const slowestLetters = topKeys(
    attempted.map((stats) => ({
      key: stats.key,
      label: keyLabel(stats.key),
      value: stats.avgLatency,
      attempts: stats.attempts,
      errors: stats.errors,
      errorRate: stats.errorRate,
      avgLatency: stats.avgLatency,
    })),
    5,
  )
  const weakBigrams = Object.entries(bigrams)
    .map(([bigram, count]) => ({ bigram, count }))
    .sort((a, b) => b.count - a.count || a.bigram.localeCompare(b.bigram))
    .slice(0, 5)
  const confusionList = Object.entries(confusions)
    .map(([pair, count]) => {
      const [typed, expected] = pair.split('>')
      return { typed, expected, count, label: `pressed ${typed} instead of ${expected}` }
    })
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, 5)

  const nemesis = weakLetters[0] || slowestLetters[0] || { key: 'b', label: 'B', errorRate: 0, avgLatency: 0, errors: 0, attempts: 0 }

  return {
    totalKeypresses: events.length,
    correctKeypresses: correct,
    errors: events.length - correct,
    accuracy: events.length ? Math.round((correct / events.length) * 100) : 100,
    avgLatency: events.length ? Math.round(latencySum / events.length) : 0,
    perKeyStats,
    weakLetters,
    fastestCleanLetters,
    slowestLetters,
    weakBigrams,
    confusions: confusionList,
    nemesisKey: nemesis.key,
    nemesisLabel: keyLabel(nemesis.key),
  }
}

export function updateRollingProfile(summary) {
  const previous = loadProfile()
  const improved = {}
  const next = { keys: { ...previous.keys }, runs: (previous.runs || 0) + 1 }

  for (const [key, stats] of Object.entries(summary.perKeyStats || {})) {
    if (!stats.attempts) continue
    const old = previous.keys[key]
    const current = {
      attempts: stats.attempts,
      errorRate: stats.errorRate,
      avgLatency: stats.avgLatency,
    }

    if (old) {
      const betterErrors = current.errorRate <= Math.max(0, old.errorRate - 0.08)
      const betterSpeed = current.avgLatency > 0 && old.avgLatency > 0 && current.avgLatency <= old.avgLatency - 25
      improved[key] = Boolean(betterErrors || betterSpeed)
      next.keys[key] = {
        attempts: Math.round(old.attempts * 0.65 + current.attempts * 0.35),
        errorRate: old.errorRate * 0.65 + current.errorRate * 0.35,
        avgLatency: Math.round(old.avgLatency * 0.65 + current.avgLatency * 0.35),
      }
    } else {
      next.keys[key] = current
    }
  }

  saveProfile(next)
  return { ...next, improved }
}

export function aggregateSummaries(summaries) {
  const perKeyStats = makeEmptyStats()
  const weakBigrams = {}
  const confusions = {}
  let totalKeypresses = 0
  let correctKeypresses = 0
  let latencySum = 0

  for (const summary of summaries) {
    totalKeypresses += summary.totalKeypresses || 0
    correctKeypresses += summary.correctKeypresses || 0
    latencySum += (summary.avgLatency || 0) * (summary.totalKeypresses || 0)

    for (const [key, stats] of Object.entries(summary.perKeyStats || {})) {
      if (!perKeyStats[key]) continue
      const target = perKeyStats[key]
      target.attempts += stats.attempts || 0
      target.correct += stats.correct || 0
      target.errors += stats.errors || 0
      target.latencySum = (target.latencySum || 0) + (stats.avgLatency || 0) * (stats.attempts || 0)
    }
    for (const bigram of summary.weakBigrams || []) {
      weakBigrams[bigram.bigram] = (weakBigrams[bigram.bigram] || 0) + bigram.count
    }
    for (const item of summary.confusions || []) {
      const key = `${item.typed}>${item.expected}`
      confusions[key] = (confusions[key] || 0) + item.count
    }
  }

  for (const stats of Object.values(perKeyStats)) {
    stats.avgLatency = stats.attempts ? Math.round((stats.latencySum || 0) / stats.attempts) : 0
    stats.errorRate = ratio(stats.errors, stats.attempts)
    delete stats.latencySum
  }

  const syntheticEvents = totalKeypresses
  const base = {
    totalKeypresses,
    correctKeypresses,
    errors: totalKeypresses - correctKeypresses,
    accuracy: syntheticEvents ? Math.round((correctKeypresses / syntheticEvents) * 100) : 100,
    avgLatency: syntheticEvents ? Math.round(latencySum / syntheticEvents) : 0,
    perKeyStats,
    weakBigrams: Object.entries(weakBigrams)
      .map(([bigram, count]) => ({ bigram, count }))
      .sort((a, b) => b.count - a.count || a.bigram.localeCompare(b.bigram))
      .slice(0, 5),
    confusions: Object.entries(confusions)
      .map(([pair, count]) => {
        const [typed, expected] = pair.split('>')
        return { typed, expected, count, label: `pressed ${typed} instead of ${expected}` }
      })
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 5),
  }

  return { ...base, ...summarizeFromPerKey(base) }
}

function summarizeFromPerKey(base) {
  const attempted = Object.values(base.perKeyStats).filter((stats) => stats.attempts > 0)
  const weakLetters = topKeys(
    attempted.map((stats) => ({
      key: stats.key,
      label: keyLabel(stats.key),
      value: stats.errorRate * 100 + stats.avgLatency / 60,
      attempts: stats.attempts,
      errors: stats.errors,
      errorRate: stats.errorRate,
      avgLatency: stats.avgLatency,
    })),
    5,
  )
  const fastestCleanLetters = topKeys(
    attempted
      .filter((stats) => stats.errors === 0)
      .map((stats) => ({
        key: stats.key,
        label: keyLabel(stats.key),
        value: stats.avgLatency,
        attempts: stats.attempts,
        errors: stats.errors,
        errorRate: stats.errorRate,
        avgLatency: stats.avgLatency,
      })),
    5,
    'asc',
  )
  const slowestLetters = topKeys(
    attempted.map((stats) => ({
      key: stats.key,
      label: keyLabel(stats.key),
      value: stats.avgLatency,
      attempts: stats.attempts,
      errors: stats.errors,
      errorRate: stats.errorRate,
      avgLatency: stats.avgLatency,
    })),
    5,
  )
  const nemesis = weakLetters[0] || slowestLetters[0] || { key: 'b', label: 'B' }
  return {
    weakLetters,
    fastestCleanLetters,
    slowestLetters,
    nemesisKey: nemesis.key,
    nemesisLabel: keyLabel(nemesis.key),
  }
}

