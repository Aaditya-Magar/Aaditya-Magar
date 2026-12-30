import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import subsetFont from 'subset-font'
import * as icons from 'simple-icons'
import { projectDemo } from './demos.mjs'
import { contributionSnake } from './snake.mjs'

const config = JSON.parse(await readFile('profile/config.json'))
const data = JSON.parse(
  await readFile('profile/data/github.json').catch((error) => {
    if (error.code !== 'ENOENT') throw error
    return 'null'
  }),
)
const sample = !data || data.username !== config.username
const { stats, languages, total, days } = sample
  ? {
      stats: { Commits: 120, PRs: 12, Issues: 4, Stars: 8, Repos: 6 },
      languages: { TypeScript: 55, Python: 30, Kotlin: 15 },
      total: 365,
      days: Array.from({ length: 365 }, (_, i) => ({
        date: new Date(Date.UTC(2025, 0, i + 1)).toISOString().slice(0, 10),
        contributionCount: 1,
      })),
    }
  : data

const font = await readFile(
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2',
)
const avatar = sharp('profile/avatar.jpg')
const { width, height } = await avatar.metadata()
const side = Math.round(Math.min(width, height) * 0.62)
const portrait = await avatar
  .extract({ left: Math.round(width * 0.51 - side / 2), top: 0, width: side, height: side })
  .resize(360, 360)
  .greyscale()
  .sharpen({ sigma: 1.2 })
  .jpeg({ quality: 94 })
  .toBuffer()
await mkdir('profile/cards', { recursive: true })

const themes = {
  dark: [
    '#140A0B',
    '#2E1A1C',
    '#FBF3EC',
    '#C1A4A0',
    '#24100F',
    '#5A0D12',
    '#9A1218',
    '#E1141A',
    '#FF5A5E',
  ],
  light: [
    '#FBF3EC',
    '#EAD3CC',
    '#1E0B0C',
    '#7A5E5A',
    '#F1E2DD',
    '#F7C6BF',
    '#F08A80',
    '#E1141A',
    '#9A0B10',
  ],
}
const colors = {
  TypeScript: '#3178c6',
  Python: '#18aa89',
  Kotlin: '#dc54aa',
  JavaScript: '#e3b700',
  CSS: '#8e66ca',
  HTML: '#e34c26',
  Java: '#b07219',
  Shell: '#72af45',
}
const escape = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const block = (x, y, w, h, color, r = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const square = (x, y, size, color) => block(x, y, size, size, color, Math.min(4, size / 5))
const anim = (body, delay = 0, type = 'pop') =>
  `<g class="${type}" style="animation-delay:${Math.round(delay)}ms">${body}</g>`
const projectIcons = {
  play: ['0100000', '0110000', '0111100', '0111111', '0111100', '0110000', '0100000'],
  rook: ['1101011', '1111111', '0111110', '0011100', '0011100', '0111110', '1111111'],
  cursor: ['1000000', '1100000', '1110000', '1111000', '1111100', '1011000', '0001100'],
  check: ['0000000', '0000001', '0000011', '1000110', '1101100', '0111000', '0010000'],
}
const css = `
g.noise,g.tiles{opacity:0}
@media (prefers-reduced-motion:no-preference){
  g[class]{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite both}
  g.flip{animation-name:flip}
  g.drop{animation-name:drop}
  g.shine{animation-name:shine}
  g.noise{animation-name:noise}
  g.tiles{animation-name:tiles}
}
@keyframes pop{0%,100%{opacity:0;transform:scale(.3)}3%,94%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,100%{opacity:0;transform:scaleX(0)}4%,94%{opacity:1;transform:scaleX(1)}}
@keyframes drop{0%,100%{opacity:0;transform:translateY(-42px)}4%,94%{opacity:1;transform:translateY(0)}}
@keyframes shine{0%,100%{opacity:0}5%,94%{opacity:1}9%{filter:brightness(1.8)}14%{filter:brightness(1)}}
@keyframes noise{0%,5%,100%{opacity:1}10%,95%{opacity:0}}
@keyframes tiles{0%,100%{opacity:.68}5%,96%{opacity:0}}
`

const cards = []
const add = (id, alt, width = 100, url = '') => cards.push({ id, alt, width, url })
add('header', config.name + ' · ' + config.role + ' · ' + config.location)
add('portfolio', 'Visit my portfolio at ' + config.portfolio, 100, config.portfolio)
add('about', config.about.map((row) => row.join(' — ')).join('. '))
Object.entries(config.links).forEach(([label, url], i) => add('link-' + i, label, 23, url))
add('stack', Object.keys(config.stack).join(', '))
add(
  'projects',
  'Selected projects · Browse all repositories',
  100,
  `https://github.com/${config.username}?tab=repositories`,
)
config.projects.forEach((p, i) => add('project-' + i, p.name + ' — ' + p.lines.join(' '), 49, p.url))
add(
  'stats',
  Object.entries(stats)
    .map(([key, value]) => value + ' ' + key)
    .join(', '),
  49,
)
add(
  'languages',
  'Languages by code size in original public repositories: ' + Object.keys(languages).join(', '),
  49,
)
add('streak', total + ' contributions over the past year, animated as a snake')
add('footer', 'git push origin main — Everything up-to-date')

for (const [theme, [bg, border, ink, muted, empty, low, mid, red, accent]] of Object.entries(themes)) {
  const dark = theme === 'dark'
  const text = (x, y, s, size = 26, color = ink, anchor = 'start') =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${escape(s)}</text>`
  const title = (label) => square(40, 37, 20, red) + text(78, 59, label, 34)
  function terminal(command, y, size) {
    const width = command.length * size * 0.6
    return `<style>
      @media (prefers-reduced-motion:no-preference) {
        #command {animation:type 12s steps(${command.length}) infinite}
        #caret {animation:move 12s steps(${command.length}) infinite,blink 1s steps(1) infinite}
      }
      @keyframes type {0%,100%{clip-path:inset(0 100% 0 0)}15%,94%{clip-path:inset(0)}}
      @keyframes move {0%,100%{transform:translateX(-${width}px)}15%,94%{transform:none}}
      @keyframes blink {50%{opacity:0}}
    </style>
    ${text(40, y, '$', size, accent)}
    <g id="command" style="transform-box:fill-box">${text(78, y, command, size)}</g>
    <g id="caret">${block(83 + width, y - size * 0.8, size * 0.43, size, accent, 1)}</g>`
  }
  async function save(id, w, h, body) {
    const alt = cards.find((card) => card.id === id).alt
    const chars = [...body.matchAll(/<text [^>]+>(.*?)<\/text>/g)]
      .map((m) => m[1])
      .join('')
      .replaceAll('&amp;', '&')
      .replaceAll('&gt;', '>')
      .replaceAll('&lt;', '<')
    const bytes = await subsetFont(font, chars, { targetFormat: 'woff2' })
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<title>${escape(alt)}</title>
<style>@font-face{font-family:Mono;src:url(data:font/woff2;base64,${bytes.toString('base64')})}text{font-family:Mono,monospace}${css}</style>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="24" fill="${bg}" stroke="${border}" stroke-width="2"/>
${body}</svg>\n`
    await writeFile(`profile/cards/${id}-${theme}.svg`, svg)
  }

  // Keep facial detail between sweeps by tinting the full crop under a fine grid.
  let header = `<defs>
    <filter id="tint" color-interpolation-filters="sRGB">
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.04 0.35 0.75 0.98 1 1"/>
        <feFuncG type="table" tableValues="0.02 0.08 0.19 0.40 0.71 0.96"/>
        <feFuncB type="table" tableValues="0.03 0.11 0.20 0.36 0.61 0.87"/>
      </feComponentTransfer>
    </filter>
    <pattern id="grid" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 6V0H6" fill="none" stroke="#190407" stroke-width="1.4" opacity=".42"/>
    </pattern>
    <linearGradient id="edge">
      <stop stop-color="#180709" stop-opacity=".95"/>
      <stop offset=".2" stop-color="#180709" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="crop"><rect width="360" height="360" rx="16"/></clipPath>
  </defs>
  <g transform="translate(30 30)" clip-path="url(#crop)">
    <image width="360" height="360" href="data:image/jpeg;base64,${portrait.toString('base64')}" filter="url(#tint)"/>
    <rect width="360" height="360" fill="url(#edge)"/>
    <rect width="360" height="360" fill="url(#grid)"/>`
  const diagonals = Array(39).fill('')
  for (let y = 0; y < 20; y++) {
    for (let x = 0; x < 20; x++) {
      diagonals[x + y] += square(x * 18, y * 18, 17, (x * 3 + y) % 5 ? bg : mid)
    }
  }
  header += diagonals.map((cells, i) => anim(cells, i * 27, 'tiles')).join('') + '</g>'
  const letters = {
    A: [14, 17, 17, 31, 17, 17, 17],
    D: [30, 17, 17, 17, 17, 17, 30],
    I: [31, 4, 4, 4, 4, 4, 31],
    T: [31, 4, 4, 4, 4, 4, 4],
    Y: [17, 17, 10, 4, 4, 4, 4],
    M: [17, 27, 21, 21, 17, 17, 17],
    G: [14, 17, 16, 23, 17, 17, 14],
    R: [30, 17, 17, 30, 20, 18, 17],
  }
  const name = config.name.toUpperCase()
  if (!/^[A-Z]{1,8}$/.test(name)) throw Error('The header needs 1 to 8 letters')
  for (const ch of name) {
    if (letters[ch]) continue
    const svg = `<svg width="50" height="70" xmlns="http://www.w3.org/2000/svg"><text x="25" y="63" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="78">${ch}</text></svg>`
    const pixels = await sharp(Buffer.from(svg)).resize(5, 7).extractChannel('alpha').raw().toBuffer()
    letters[ch] = Array.from({ length: 7 }, (_, y) =>
      pixels.slice(y * 5, y * 5 + 5).reduce((row, v) => row * 2 + Number(v > 72), 0),
    )
  }
  const pitch = Math.min(23, Math.floor(800 / (name.length * 6 - 1)))
  const cols = Math.floor(800 / pitch)
  const offset = Math.floor((cols - name.length * 6 + 1) / 2)
  let seed = 173
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < 7; y++) {
      const col = x - offset
      const glyph = letters[name[Math.floor(col / 6)]]
      const on = col >= 0 && glyph && col % 6 < 5 && glyph[y] & (16 >> (col % 6))
      const px = 439 + x * pitch,
        py = 89 + y * pitch
      header += square(px, py, pitch - 3, empty)
      seed = (seed * 16807) % 2147483647
      if (seed % 3 === 0)
        header += anim(square(px, py, pitch - 3, [low, mid, red][(seed % 7) % 3]), x * 25, 'noise')
      if (on) header += anim(square(px, py, pitch - 3, dark ? accent : red), 240 + x * 35, 'shine')
    }
  }
  header +=
    text(439, 59, '@' + config.username, 27, muted) +
    text(439, 319, config.role, 39) +
    `<path transform="translate(439 348)" fill="none" stroke="${accent}" stroke-width="3"
       d="M12 25Q2 15 2 10a10 10 0 0 1 20 0Q22 15 12 25Z M16 10a4 4 0 1 1-8 0a4 4 0 1 1 8 0"/>` +
    text(480, 372, config.location, 29, muted)
  await save('header', 1280, 420, header)

  await save(
    'portfolio',
    1280,
    96,
    terminal('open ' + config.portfolio, 59, 31) + text(1240, 59, 'Portfolio ↗', 28, accent, 'end'),
  )
  let log = terminal('git log --graph', 59, 34)
  config.about.forEach(([date, message], i) => {
    const y = 121 + i * 62
    const hash = createHash('sha1').update(message).digest('hex').slice(0, 7)
    const delay = 450 + i * 260
    if (i) log += anim(block(51, y - 62, 5, 60, mid), delay - 150)
    log += anim(
      square(41, y - 20, 25, i ? red : accent) +
        text(90, y, hash, 26, accent) +
        text(232, y, message, 28) +
        text(1240, y, date, 24, muted, 'end') +
        (i ? '' : text(1240, 57, '(HEAD -> main)', 25, accent, 'end')),
      delay,
    )
  })
  await save('about', 1280, config.about.length * 62 + 97, log)

  const logoColors = dark
    ? {
        css: '#ac7cdd',
        opencv: '#8570ff',
        electron: '#81bcc8',
        python: '#5298ce',
        typescript: '#5299e6',
      }
    : { react: '#087ea4', android: '#0a8d50', linux: '#392619', javascript: '#392619' }
  function logo(slug, x, y, size, brand = false) {
    const icon = icons['si' + slug[0].toUpperCase() + slug.slice(1)]
    const path = icon?.path || 'M3 3H21V21H3ZM7 10V17M7 7V7.5M11 10V17M11 13Q17 6 17 13V17'
    const color = brand && icon && icon.hex !== '000000' ? (logoColors[slug] ?? '#' + icon.hex) : ink
    return `<path transform="translate(${x} ${y}) scale(${size / 24})" fill="${icon ? color : 'none'}" stroke="${icon ? 'none' : ink}" stroke-width="2" d="${path}"/>`
  }
  let stack = title('Tech stack')
  Object.entries(config.stack).forEach(([label, slug], i) => {
    const x = 40 + (i % 8) * 152,
      y = 92 + Math.floor(i / 8) * 152
    stack += anim(
      block(x, y, 136, 136, empty, 14) +
        logo(slug, x + 41, y + 22, 54, true) +
        text(x + 68, y + 112, label, 21, ink, 'middle'),
      i * 95,
      'flip',
    )
  })
  await save('stack', 1280, 92 + Math.ceil(Object.keys(config.stack).length / 8) * 152 + 24, stack)
  let towers = title('GitHub stats') + text(590, 57, sample ? 'Sample data' : 'Public', 22, muted, 'end')
  const max = Math.max(1, ...Object.values(stats))
  Object.entries(stats).forEach(([label, value], i) => {
    const x = 91 + 112 * i
    const height = Math.ceil((10 * Math.log1p(value)) / Math.log1p(max))
    for (let j = 0; j < 10; j++) {
      const bar = block(
        x - 35,
        350 - 23 * j,
        70,
        18,
        j < height ? [mid, red, accent][Math.floor(j / 4)] : empty,
        4,
      )
      towers += j < height ? anim(bar, i * 110 + j * 95, 'drop') : bar
    }
    towers +=
      anim(text(x, 346 - height * 23, value, 32, ink, 'middle'), i * 110 + height * 95) +
      text(x, 412, label, 23, muted, 'middle')
  })
  await save('stats', 630, 458, towers)

  const sorted = Object.entries(languages).sort((a, b) => b[1] - a[1])
  const bytes = sorted.reduce((n, [, size]) => n + size, 0)
  const rows = sorted.slice(0, 4)
  if (sorted.length > 4) rows.push(['Other', sorted.slice(4).reduce((n, [, size]) => n + size, 0)])
  let grid = title('Languages') + text(590, 57, sample ? 'Sample data' : '', 21, muted, 'end')
  let filled = 0,
    cumulative = 0
  rows.forEach(([label, size], i) => {
    const color = colors[label] || muted
    const percent = (100 * size) / bytes
    cumulative += percent
    while (filled < Math.round(cumulative)) {
      grid += anim(
        square(40 + (filled % 10) * 26, 117 + Math.floor(filled / 10) * 26, 22, color),
        filled * 15,
      )
      filled++
    }
    const y = 149 + i * 54
    grid +=
      square(324, y - 17, 17, color) +
      text(354, y, label, 22) +
      text(596, y, percent.toFixed(1) + '%', 22, muted, 'end')
  })
  await save('languages', 630, 458, grid)

  let longest = 0,
    end = -1,
    run = 0
  days.forEach(({ contributionCount }, i) => {
    run = contributionCount ? run + 1 : 0
    if (run > longest) {
      longest = run
      end = i
    }
  })
  let current = run
  if (!run) {
    for (let i = days.length - 2; i >= 0 && days[i].contributionCount; i--) current++
  }
  const first = end - longest + 1
  const format = (i) =>
    new Date(days[i].date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    })
  const range = (a, b) => (a === b ? format(a) : format(a) + ' – ' + format(b))

  let calendar =
    title('Contribution streak') +
    text(1240, 57, sample ? 'Sample data' : 'Last 12 months', 24, muted, 'end')
  const dayOffset = new Date(days[0].date).getUTCDay()
  const step = 16
  const snake = contributionSnake(days, dayOffset, step, { ink, bg, accent })
  days.forEach(({ date, contributionCount: n }, i) => {
    const col = Math.floor((i + dayOffset) / 7),
      row = (i + dayOffset) % 7
    const x = 40 + col * step,
      y = 141 + row * step
    if (date.endsWith('-01') && col > 0 && col < 51)
      calendar += text(x, 122, format(i).split(' ')[0], 19, muted)
    const shade = n === 0 ? empty : n < 3 ? low : n < 6 ? mid : red
    calendar += square(x, y, step - 3, empty)
    if (n) {
      const cell = square(x, y, step - 3, i >= first && i <= end ? accent : shade)
      calendar += snake.cell(i, cell)
    }
  })
  calendar += snake.body
  calendar +=
    text(40, 316, total + ' contributions', 31) +
    text(
      884,
      315,
      format(0) +
        ', ' +
        days[0].date.slice(0, 4) +
        ' – ' +
        format(days.length - 1) +
        ', ' +
        days.at(-1).date.slice(0, 4),
      23,
      muted,
      'end',
    )
  const last = days.length - 1 - (run ? 0 : 1)
  for (const [y, label, count, dates] of [
    [120, 'Current', current, current > 0 ? range(last - current + 1, last) : ''],
    [248, 'Longest', longest, longest ? range(first, end) : ''],
  ]) {
    calendar +=
      text(937, y, label, 24, muted) +
      text(937, y + 42, count + (count === 1 ? ' day' : ' days'), 34) +
      text(937, y + 74, dates, 22, accent)
  }
  await save('streak', 1280, 360, calendar)
  await save(
    'projects',
    1280,
    94,
    title('Selected projects') + text(1240, 58, 'All repositories ↗', 25, accent, 'end'),
  )
  for (const [i, p] of config.projects.entries()) {
    let icon = ''
    projectIcons[p.icon]?.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '1') icon += square(34 + x * 7, 30 + y * 7, 6, accent)
      }
    })
    let project =
      anim(icon, 100 * i, 'shine') +
      text(icon ? 100 : 34, 65, p.name, 33) +
      text(593, 65, '↗', 38, accent, 'end') +
      text(34, 121, p.lines[0], 26, muted) +
      text(34, 157, p.lines[1], 26, muted) +
      square(34, 212, 18, colors[p.language] || red) +
      text(65, 230, p.language, 24)
    let right = 596
    for (const [j, tag] of [...p.tags].reverse().entries()) {
      const width = tag.length * 13 + 30
      project += anim(
        block(right - width, 195, width, 50, empty, 9) +
          text(right - width / 2, 228, tag, 21, ink, 'middle'),
        300 + j * 160,
        'flip',
      )
      right -= width + 12
    }
    const demo = projectDemo(p.icon, { text, block })
    await save('project-' + i, 630, demo ? 566 : 278, project + demo)
  }

  for (const [i, label] of Object.keys(config.links).entries()) {
    const slug = { Email: 'gmail', X: 'x', LinkedIn: 'linkedin', GitHub: 'github' }[label]
    const left = (300 - 60 - label.length * 18) / 2
    await save(
      'link-' + i,
      300,
      102,
      anim(logo(slug, left, 32, 38), i * 120, 'flip') + text(left + 56, 61, label, 30),
    )
  }
  let footer = terminal('git push origin main', 58, 29)
  for (let i = 0; i < 48; i++)
    footer += square(41 + i * 25, 90, 20, empty) + anim(square(41 + i * 25, 90, 20, red), 1800 + i * 32)
  footer += anim(text(1240, 57, 'Everything up-to-date', 27, muted, 'end'), 3350)
  await save('footer', 1280, 148, footer)
}

let readme = ''
let widthUsed = 0
for (const { id, alt, width, url } of cards) {
  const src = 'profile/cards/' + id
  const picture = `<picture><source media="(prefers-color-scheme: dark)" srcset="${src}-dark.svg"><img width="${width}%" src="${src}-light.svg" alt="${escape(alt).replaceAll('"', '&quot;')}"></picture>`
  if (!widthUsed) readme += '<p align="center">\n'
  readme += (url ? `<a href="${escape(url)}">${picture}</a>` : picture) + '\n'
  widthUsed += width
  if (widthUsed >= 92) {
    readme += '</p>\n\n'
    widthUsed = 0
  }
}
await writeFile('README.md', readme.trimEnd() + '\n')
console.log('Rendered', cards.length * 2, 'cards', sample ? 'with sample data' : 'with GitHub data')
