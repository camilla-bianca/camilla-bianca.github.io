import { projects } from './projects'

// start/end are 'YYYY-MM'; end: null means ongoing
export const workExperience = [
  {
    id: 'one-o-one-games',
    engine: 'unreal',
    company: 'One-O-One Games',
    companyUrl: 'https://oneoonegames.com',
    start: '2026-05',
    end: null,
  },
  {
    id: 'miniclip',
    engine: 'unity',
    company: 'Miniclip',
    companyUrl: 'https://www.miniclip.com',
    start: '2024-09',
    end: '2026-05',
  },
  {
    id: 'red-hog-studio',
    engine: 'unreal',
    company: 'Red Hog Studio',
    companyUrl: 'https://www.redhogstudio.com',
    start: '2023-12',
    end: '2024-05',
  },
  {
    id: 'leonardo',
    company: 'Leonardo (Cybersecurity)',
    companyUrl: 'https://www.leonardo.com/en/',
    start: '2021-10',
    end: '2022-11',
  },
  {
    id: 'cluster-reply',
    company: 'Cluster Reply',
    companyUrl: 'https://www.reply.com/cluster-reply-italy/en',
    start: '2020-04',
    end: '2021-09',
  },
]

export const education = [
  { id: 'its-game-dev', company: 'ITS Academy Lazio Digital' },
  { id: 'roma-tre-magistrale', company: 'Università degli Studi Roma Tre' },
  { id: 'roma-tre-triennale', company: 'Università degli Studi Roma Tre' },
]

// Rounding step in months: 6 = half years ("2.5+"), 12 = whole years ("2+")
const STEP = 12

const toIndex = (ym) => {
  const [y, m] = ym.split('-').map(Number)
  return y * 12 + m - 1
}

// Months covered by the given items, counted inclusively, overlaps counted once
function countMonths(items) {
  const now = new Date()
  const nowIndex = now.getFullYear() * 12 + now.getMonth()
  const intervals = items
    .map((i) => [toIndex(i.start), i.end ? toIndex(i.end) : nowIndex])
    .sort((a, b) => a[0] - b[0])

  let total = 0
  let covered = -Infinity
  for (const [start, end] of intervals) {
    const from = Math.max(start, covered + 1)
    if (end >= from) total += end - from + 1
    covered = Math.max(covered, end)
  }
  return total
}

function formatYears(months, locale) {
  const years = (Math.floor(months / STEP) * STEP) / 12
  return `${new Intl.NumberFormat(locale).format(years)}+`
}

// Engine badge = game dev, no badge = general IT
export function getStats(locale) {
  const gameDev = workExperience.filter((e) => e.engine)
  const it = workExperience.filter((e) => !e.engine)
  return [
    { id: 'gamedevYears', value: formatYears(countMonths(gameDev), locale) },
    { id: 'itYears', value: formatYears(countMonths(it), locale) },
    { id: 'projects', value: String(projects.length) },
  ]
}