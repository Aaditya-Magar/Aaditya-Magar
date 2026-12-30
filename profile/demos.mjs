// Compact, illustrative replays. Each group of frames shows its final state at rest.
function frames(items) {
  const interval = 100 / items.length
  return items
    .map((content, i) => {
      const start = (i * interval).toFixed(3)
      const end = ((i + 1) * interval).toFixed(3)
      return `<style>
      @media (prefers-reduced-motion:no-preference){
        #frame${i}{animation:show${i} 8s step-end infinite}
      }
      @keyframes show${i}{0%{opacity:0}${start}%{opacity:1}${end}%,100%{opacity:0}}
    </style><g id="frame${i}" opacity="${Number(i === items.length - 1)}">${content}</g>`
    })
    .join('')
}

const paper = '#f9f8f5'
const ring = (x, y, radius, stroke, width) =>
  `<circle cx="${x}" cy="${y}" r="${radius}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`

function shorts({ text, block }) {
  const coral = '#ff635f'
  const peach = '#ffb49e'
  const cap = 25
  const counts = [20, 21, 22, 23, 24, 25, 25]
  const ticks = Array.from(
    { length: cap },
    (_, i) =>
      `<g transform="rotate(${(i * 360) / cap} 150 160)">${block(140, 39, 20, 31, i < 20 ? coral : '#543035', 6)}</g>`,
  ).join('')
  const title =
    block(301, 57, 44, 32, '#ff3544', 10) +
    '<path fill="white" d="M319 64l14 9-14 9Z"/>' +
    text(359, 82, 'YouTube Shorts', 22, paper)
  const buzz = `<g id="phone" stroke="${peach}" stroke-width="4" stroke-linecap="round" fill="none">
      <rect x="312" y="214" width="26" height="41" rx="5"/>
      <path d="M323 248h4M303 224v21M347 224v21M295 230v9M355 230v9"/>
    </g>`
  return (
    `<style>
    @media (prefers-reduced-motion:no-preference){
      #phone{animation:buzz 8s linear infinite}
    }
    @keyframes buzz{0%,71%,80%,85%,94%,100%{transform:none}
      72%,76%,86%,90%{transform:translateX(-5px)}
      74%,78%,88%,92%{transform:translateX(5px)}}
    </style>` +
    ticks +
    ring(150, 160, 80, '#42272d', 2) +
    text(150, 212, 'of 25', 25, peach, 'middle') +
    title +
    text(300, 139, 'Daily cap', 26, '#e4b8b3') +
    block(300, 196, 234, 2, '#523038') +
    buzz +
    text(370, 244, 'Vibration', 25, peach) +
    frames(
      counts.map((count) => {
        let progress = ''
        for (let i = 20; i < count; i++) {
          progress += `<g transform="rotate(${(i * 360) / cap} 150 160)">${block(140, 39, 20, 31, coral, 6)}</g>`
        }
        return (
          progress +
          text(150, 174, count, 82, paper, 'middle') +
          text(
            300,
            177,
            count === cap ? 'Limit reached' : cap - count + ' left today',
            29,
            count === cap ? coral : paper,
          )
        )
      }),
    )
  )
}

// Fool's mate, the four-ply PGN used by the project's review test.
function chess({ text, block }) {
  const gold = '#ffcf76'
  const moves = [
    ['f3', 5, 6, 5, 5],
    ['e5', 4, 1, 4, 3],
    ['g4', 6, 6, 6, 4],
    ['Qh4#', 3, 0, 7, 4],
  ]
  const pieces = {
    p: 'M5 20Q5 17 9 15L10 11A4.5 4.5 0 1 1 14 11L15 15Q19 17 19 20Z',
    r: 'M4 20v-2l3-3v-5L4 8V3h3v3h3V3h4v3h3V3h3v5l-3 2v5l3 3v2ZM7 10h10M7 16h10',
    n: 'M4 20Q4 17 11 13L13 9L7 13L3 11L8 5L7 2L11 4Q21 3 20 20Z M10 7h1',
    b: 'M4 20L9 15Q3 10 12 3Q21 10 15 15L20 20Z M9 15H15 M15 6L11 10',
    q: 'M5 20L2 6L8 11L12 3L16 11L22 6L19 20ZM5 16H19',
    k: 'M6 20V17C-3 5 7 6 12 10C17 6 27 5 18 17V20Z M12 1V10M9 4H15 M6 17H18',
  }
  const cell = (x, y, color) => block(18 + 36 * x, 16 + 36 * y, 36, 36, color, 0)
  let board = ''
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) board += cell(x, y, (x + y) % 2 ? '#926747' : '#f3dbb5')
  }
  const sheet =
    text(332, 60, "Fool's mate", 29, paper) +
    block(332, 83, 210, 2, '#544231') +
    text(334, 140, '1.', 22, '#c9b098') +
    text(334, 198, '2.', 22, '#c9b098') +
    block(332, 225, 210, 2, '#544231')
  const notation = moves
    .map(([label], i) => text(i % 2 ? 490 : 411, i < 2 ? 140 : 198, label, 26, paper, 'middle'))
    .join('')
  board +=
    sheet +
    frames(
      [0, 1, 2, 3, 4].map((i) => {
        const turn = text(334, 277, i % 2 ? 'Black to move' : 'White to move', 25, gold)
        if (!i) return turn
        const [, x, y, file, row] = moves[i - 1]
        const active = block(i % 2 ? 385 : 441, i < 3 ? 108 : 166, i % 2 ? 52 : 98, 45, '#85532b', 9)
        const highlights = cell(x, y, '#e1af4e') + cell(file, row, '#ffde58') + active
        if (i < 4) return highlights + turn
        return (
          highlights +
          cell(4, 7, '#ff7255') +
          text(334, 277, 'Checkmate', 32, gold) +
          '<path d="M267 191L205 253" stroke="#b72216" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M196 265l6-25 19 19Z" fill="#b72216"/>'
        )
      }),
    ) +
    notation
  const ranks = ['rnbqkbnr', 'pppppppp', '', '', '', '', 'pppppppp', 'rnbqkbnr']
  ranks.forEach((rank, y) =>
    [...rank].forEach((piece, x) => {
      const move = moves.findIndex(([, sx, sy]) => sx === x && sy === y)
      const file = move < 0 ? x : moves[move][3]
      const row = move < 0 ? y : moves[move][4]
      const glyph = `<path transform="translate(${20 + file * 36} ${18 + row * 36}) scale(1.34)"
      d="${pieces[piece]} M4 22H20" stroke="#211816" stroke-width="1.5"
      fill="${y > 4 ? '#fffdf6' : '#2d2320'}" stroke-linejoin="round" stroke-linecap="round"/>`
      if (move < 0) board += glyph
      else {
        board += `<style>@media (prefers-reduced-motion:no-preference){
        #piece${move}{animation:move${move} 8s ease-in-out infinite}
      }
      @keyframes move${move}{0%,${move * 20 + 14}%{transform:translate(${(x - file) * 36}px,${(y - row) * 36}px)}${move * 20 + 20}%,100%{transform:none}}</style>
      <g id="piece${move}">${glyph}</g>`
      }
    }),
  )
  return board
}

function gesture({ text, block }) {
  const blue = '#68ccff'
  const mint = '#69f6cf'
  const palm =
    'M132 245L83 205 57 163 60 121 83 95 M132 245L105 157 139 144 176 153 204 171 132 245 M139 144L146 97 149 62 149 33 M176 153L187 111 192 82 193 56 M204 171L223 142 232 117 237 96'
  const corners = 'M50 22H22V50 M246 22H274V50 M22 225V253H50 M274 225V253H246'
  const tracking = `<defs>
    <pattern id="mesh" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.6" fill="#31536c"/></pattern>
    <marker id="joint" markerWidth="4" markerHeight="4" refX="2" refY="2">
      <circle cx="2" cy="2" r="1.3" fill="#d7f0ff"/>
    </marker>
    <marker id="tip" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5">
      <circle cx="2.5" cy="2.5" r="1.75" fill="${mint}"/>
    </marker></defs>
    ${block(22, 22, 252, 232, 'url(#mesh)')}
    <path d="${corners}" stroke="${blue}" stroke-width="4" fill="none"/>
    <g fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"
      marker-start="url(#joint)" marker-mid="url(#joint)" marker-end="url(#joint)">
      <path d="${palm}" stroke="${blue}"/>
      <path id="finger" d="M105 157L121 109 109 90 83 95" stroke="${mint}" marker-end="url(#tip)"/>
    </g>
    <g id="pinch">${ring(83, 95, 18, mint, 3)}</g>`
  const player = `<defs>
    <clipPath id="screen"><rect x="306" y="46" width="235" height="181" rx="15"/></clipPath>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#304386"/><stop offset="1" stop-color="#f7ad91"/>
    </linearGradient>
    </defs><g clip-path="url(#screen)">
      ${block(306, 46, 235, 181, 'url(#sky)')}
      <circle cx="478" cy="106" r="31" fill="#ffdfab"/>
      <path d="M306 177L364 96L406 151L438 110L541 175V227H306Z" fill="#4b5182"/>
      <path id="hill" d="M290 143L355 178L410 146L462 176L536 117L600 166V230H290Z" fill="#28335e"/>
      <path d="M306 173Q363 150 407 179T541 169V227H306Z" fill="#141f3d"/>
      ${block(325, 205, 197, 5, '#485672')}
      <g id="elapsed">${block(325, 205, 197, 5, mint)}</g>
      <circle cx="424" cy="129" r="36" fill="#0d162b" fill-opacity=".86" stroke="#fbfdff" stroke-width="2"/>
      <path id="play" d="M415 112l26 17-26 17Z" fill="white" opacity="0"/>
      <path id="pause" d="M416 114v30m16-30v30" stroke="${mint}" stroke-width="9"/>
    </g>
    <g id="pulse">${ring(424, 129, 40, mint, 4)}</g>
    <path id="pointer" d="M434 139l4 47 11-11 12 19 10-6-12-19 17-4Z" fill="white" stroke="#10192a" stroke-width="3" stroke-linejoin="round"/>`
  return `<style>
    @media (prefers-reduced-motion:no-preference) {
      #finger{animation:pinch 6s ease-in-out infinite}
      #pointer{animation:point 6s ease-in-out infinite}
      #pinch{animation:contact 6s ease-out infinite}
      #pulse{transform-origin:424px 129px;animation:ripple 6s ease-out infinite}
      #play,#move{animation:beforeClick 6s step-end infinite}
      #pause,#clicked{animation:afterClick 6s step-end infinite}
      #elapsed{transform-origin:325px 205px;animation:playback 6s linear infinite}
      #hill{animation:pan 6s linear infinite}
    }
    @keyframes pinch{0%,31%,80%,100%{d:path("M105 157L98 106 94 74 92 46")}45%,63%{d:path("M105 157L121 109 109 90 83 95")}}
    @keyframes point{0%,100%{transform:translate(53px,38px)}32%,68%{transform:none}80%{transform:translate(35px,29px)}}
    @keyframes contact{0%,38%,74%,100%{opacity:0}45%,62%{opacity:1}}
    @keyframes ripple{0%,44%{opacity:0}45%{opacity:1;transform:scale(.75)}66%,100%{opacity:0;transform:scale(1.7)}}
    @keyframes beforeClick{0%,95%{opacity:1}45%{opacity:0}}
    @keyframes afterClick{0%,95%{opacity:0}45%{opacity:1}}
    @keyframes playback{0%,45%{transform:scaleX(.08)}94%{transform:scaleX(1)}100%{transform:scaleX(.08)}}
    @keyframes pan{0%,45%,100%{transform:none}94%{transform:translateX(-38px)}}
    </style>
    ${tracking}${player}
    <g id="move" opacity="0">${text(148, 294, 'Point', 25, blue, 'middle')}${text(424, 294, 'Move cursor', 25, blue, 'middle')}</g>
    <g id="clicked">${text(148, 294, 'Pinch', 25, mint, 'middle')}${text(424, 294, 'Left click', 25, mint, 'middle')}</g>`
}

function habits({ text, block }) {
  const mint = '#7be4b7'
  const rows = [
    ['Read', 'M1 4q6-2 12 2 6-4 12-2v19q-6-2-12 2-6-4-12-2ZM13 6v18', '111011'],
    ['Walk', 'M14 3h.5 M6 13l4-5 5 1 3 5 6 1 M14 10l-3 7-6 8 M11 17l7 2 2 6', '101111'],
    ['Journal', 'M3 24l2-7L19 3l5 5-14 14ZM15 7l5 5', '011101'],
  ]
  const check = (x, y, color) =>
    block(x, y, 40, 40, color, 11) +
    `<path d="M${x + 10} ${y + 20}l7 7 14-15" fill="none" stroke="#092e26" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`
  let panel =
    text(24, 51, 'Today', 31, paper) +
    block(24, 75, 514, 2, '#27453d') +
    block(485, 90, 58, 216, '#21473c', 15)
  for (let j = 0; j < 7; j++)
    panel += text(202 + j * 52, 120, 'MTWTFSS'[j], 22, j === 6 ? mint : '#adc9be', 'middle')
  rows.forEach(([label, path, week], i) => {
    const y = 139 + 56 * i
    panel +=
      `<path transform="translate(23 ${y + 6})" d="${path}" stroke="${mint}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
      text(62, y + 28, label, 24, paper)
    for (let j = 0; j < 7; j++) {
      const x = 182 + 52 * j
      panel += week[j] === '1' ? check(x, y, '#60bf9c') : block(x, y, 40, 40, '#29443d', 11)
    }
    const start = 25 * (i + 1)
    panel += `<style>
    @media (prefers-reduced-motion:no-preference){
      #check${i}{transform-origin:514px ${y + 20}px;animation:done${i} 8s ease-out infinite}
    }
    @keyframes done${i}{0%,${start - 1}%{transform:scale(0)}${start + 2}%{transform:scale(1.2)}${start + 5}%,96%{transform:scale(1)}100%{transform:scale(0)}}
    </style><g id="check${i}">${check(494, y, mint)}</g>`
  })
  return (
    panel +
    frames(
      [0, 1, 2, 3].map(
        (n) =>
          text(152, 51, n + '/3', 29, mint) +
          [0, 1, 2].map((i) => block(272 + 91 * i, 31, 83, 14, i < n ? mint : '#29443d', 7)).join(''),
      ),
    ) +
    `<style>
    #tap{opacity:0}
    @media (prefers-reduced-motion:no-preference){
      #tap{animation:tap 8s ease-in-out infinite}
    }
    @keyframes tap{
      0%,9%{opacity:0;transform:translate(-60px,-42px)}
      19%,28%{opacity:1;transform:none}
      44%,53%{opacity:1;transform:translateY(56px)}
      69%,78%{opacity:1;transform:translateY(112px)}
      86%,100%{opacity:0;transform:translateY(112px)}
    }
    </style><path id="tap" d="M522 166l3 33 8-8 8 13 7-4-8-14 12-3Z" stroke="#092e26" stroke-width="2" stroke-linejoin="round" fill="white"/>`
  )
}

export function projectDemo(icon, drawing) {
  const demos = {
    play: [shorts, '#3b1a20', '#170f16', '#583239'],
    rook: [chess, '#3a2c20', '#171514', '#523a26'],
    cursor: [gesture, '#112e44', '#0b1526', '#25475d'],
    check: [habits, '#14372d', '#0b1917', '#264e40'],
  }
  if (!demos[icon]) return ''
  const [draw, highlight, base, border] = demos[icon]
  return `<g transform="translate(33 273)">
    <defs><radialGradient id="backdrop" cx="20%" cy="25%" r="95%">
      <stop stop-color="${highlight}"/><stop offset="1" stop-color="${base}"/>
    </radialGradient></defs>
    <rect width="564" height="320" rx="19" stroke="${border}" stroke-width="2" fill="url(#backdrop)"/>
    ${draw(drawing)}
  </g>`
}
