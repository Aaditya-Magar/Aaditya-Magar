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

function shorts({ text, block }) {
  const mint = '#96e9c2'
  const ink = '#101b2a'
  return (
    block(0, 0, 564, 260, ink, 16) +
    text(28, 49, 'Today', 30, '#f5f1e8') +
    text(535, 48, 'YouTube Shorts', 22, mint, 'end') +
    block(28, 154, 508, 12, '#334459', 6) +
    text(28, 221, 'Daily limit', 22, '#f5f1e8') +
    [25, 50, 100, 150]
      .map(
        (limit, i) =>
          block(199 + 87 * i, 190, 77, 44, i ? '#243448' : mint, 12) +
          text(237 + 87 * i, 220, limit, 23, i ? '#f5f1e8' : ink, 'middle'),
      )
      .join('') +
    frames(
      [21, 22, 23, 24, 25].map(
        (count) =>
          text(28, 127, count, 66, mint) +
          text(132, 120, count === 25 ? 'Daily cap reached' : 'Shorts watched', 26, '#f5f1e8') +
          block(28, 154, (508 * count) / 25, 12, mint, 6) +
          (count === 25
            ? `<g stroke="${mint}" stroke-width="5" stroke-linecap="round">
        <path d="M477 95v20m12-31v42m12-51v60m12-51v42m12-31v20"/>
      </g>`
            : ''),
      ),
    )
  )
}

// Replay the four plies from the chess project's PGN test.
function chess({ text, block }) {
  const pieces = {
    p: 'M7 19h10l-3-7a5 5 0 1 0-4 0Z',
    r: 'M5 19h14l-2-9 3-2V3h-4v3h-2V3h-4v3H8V3H4v5l3 2Z',
    n: 'M5 19h14Q20 6 10 4L7 2v5l-5 7 3 2 7-4Z',
    b: 'M6 19h12l-3-5Q22 9 12 2Q2 9 9 14Z M11 6l3 5',
    q: 'M6 19h12L22 5l-6 6-4-9-4 9-6-6Z',
    k: 'M6 19h12L20 9H4Z M12 9V1 M8 4H16',
  }
  const moves = [
    ['f3', 5, 6, 5, 5],
    ['e5', 4, 1, 4, 3],
    ['g4', 6, 6, 6, 4],
    ['Qh4#', 3, 0, 7, 4],
  ]
  let board = block(0, 0, 564, 260, '#1b202b', 16)
  for (let i = 0; i < 64; i++) {
    const x = i % 8,
      y = Math.floor(i / 8)
    board += block(14 + x * 29, 14 + y * 29, 29, 29, (x + y) % 2 ? '#8098ae' : '#e2e7ea', 0)
  }
  const ranks = ['rnbqkbnr', 'pppppppp', '', '', '', '', 'pppppppp', 'rnbqkbnr']
  ranks.forEach((rank, y) =>
    [...rank].forEach((piece, x) => {
      const move = moves.findIndex(([, sx, sy]) => sx === x && sy === y)
      const white = y > 4
      const glyph = `<path d="${pieces[piece]} M4 21H20" fill="${white ? '#fff' : '#19212c'}" stroke="#101722" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`
      const place = (file, row) =>
        `<g transform="translate(${17 + file * 29} ${16 + row * 29})">${glyph}</g>`
      if (move < 0) board += place(x, y)
      else {
        const [, , , file, row] = moves[move]
        board += `<style>@media (prefers-reduced-motion:no-preference){
        #piece${move}{animation:move${move} 8s ease-in-out infinite}
      }
      @keyframes move${move}{0%,${move * 20 + 14}%{transform:translate(${(x - file) * 29}px,${(y - row) * 29}px)}${move * 20 + 20}%,100%{transform:none}}</style>
      <g id="piece${move}">${place(file, row)}</g>`
      }
    }),
  )
  return (
    board +
    text(280, 55, 'Game review', 28, '#f1f5f9') +
    frames(
      ['Start', '1. f3', '1... e5', '2. g4', '2... Qh4#'].map(
        (move, i) =>
          text(280, 121, move, 37, '#a9d7ff') +
          text(
            280,
            172,
            i === 4 ? 'Checkmate' : i % 2 ? 'Black to move' : 'White to move',
            23,
            '#d2dce6',
          ) +
          block(280, 208, 246, 9, '#3d4c5c') +
          block(280, 208, Math.max(9, i * 61.5), 9, '#a9d7ff'),
      ),
    )
  )
}

function gesture({ text, block }) {
  const blue = '#69d6ff'
  const hand = [
    [133, 227],
    [84, 189],
    [58, 147],
    [67, 106],
    [92, 83],
    [114, 138],
    [129, 93],
    [118, 72],
    [92, 83],
    [139, 126],
    [160, 84],
    [165, 55],
    [165, 23],
    [172, 137],
    [198, 103],
    [209, 72],
    [215, 48],
    [198, 156],
    [230, 138],
    [245, 117],
    [258, 98],
  ]
  const joints = [
    [0, 1, 2, 3, 4],
    [0, 5],
    [5, 9, 10, 11, 12],
    [9, 13, 14, 15, 16],
    [13, 17, 18, 19, 20],
    [17, 0],
  ]
  const tracking = joints
    .map(
      (chain) =>
        `<polyline points="${chain.map((i) => hand[i].join(',')).join(' ')}" fill="none" stroke="${blue}" stroke-width="4"/>`,
    )
    .join('')
  const nodes = hand
    .map(([x, y], i) =>
      i >= 6 && i <= 8
        ? ''
        : `<circle cx="${x}" cy="${y}" r="6" fill="${i === 4 ? '#5af4be' : '#e0f2fe'}"/>`,
    )
    .join('')
  return (
    block(0, 0, 564, 260, '#10192a', 16) +
    block(286, 22, 2, 216, '#2d3d55') +
    `<style>
    @media (prefers-reduced-motion:no-preference) {
      #finger{animation:pinch 4s ease-in-out infinite}
      #pointer{animation:point 4s ease-in-out infinite}
      #click{animation:click 4s ease-out infinite}
    }
    @keyframes pinch{0%,36%,98%,100%{d:path("M114 138 L107 89 L102 58 L98 29")}53%,78%{d:path("M114 138 L129 93 L118 72 L92 83")}}
    @keyframes point{0%,100%{transform:translate(-62px,30px)}38%,80%{transform:none}}
    @keyframes click{0%,49%,92%,100%{opacity:0}54%,80%{opacity:1}}
    </style>
    <defs><marker id="joint" markerWidth="4" markerHeight="4" refX="2" refY="2"><circle cx="2" cy="2" r="1.6" fill="#5af4be"/></marker></defs>
    ${tracking}${nodes}
    <path id="finger" d="M114 138 L129 93 L118 72 L92 83" stroke="${blue}" stroke-width="4" fill="none" marker-mid="url(#joint)" marker-end="url(#joint)"/>
    <g id="pointer"><path d="M411 76l5 53 13-12 12 21 11-6-12-21 19-4Z" fill="#f8fafc"/></g>
    <g id="click"><circle cx="411" cy="76" r="34" fill="none" stroke="#5af4be" stroke-width="4"/>
    ${text(426, 211, 'Left click', 27, '#5af4be', 'middle')}</g>`
  )
}

function habits({ text, block }) {
  const green = '#73dcad'
  const labels = ['Read', 'Walk', 'Journal']
  let panel = block(0, 0, 564, 260, '#10241f', 16) + text(26, 45, 'Today', 29, '#f1f9f6')
  for (let i = 0; i < 7; i++) panel += text(208 + i * 51, 90, 'MTWTFSS'[i], 21, green, 'middle')
  const check = (x, y) =>
    block(x, y, 37, 37, '#208458', 9) +
    `<path d="M${x + 9} ${y + 19}l7 7 13-15" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
  labels.forEach((label, i) => {
    const y = 107 + i * 47
    panel += text(26, y + 26, label, 24, '#e1f4eb')
    for (let j = 0; j < 7; j++) {
      const x = 190 + j * 51
      panel += j < 6 && (i + j * 2) % 5 !== 1 ? check(x, y) : block(x, y, 37, 37, '#29413b', 9)
    }
  })
  return (
    panel +
    frames(
      [0, 1, 2, 3].map(
        (n) =>
          text(532, 45, n + '/3', 29, green, 'end') +
          labels
            .slice(0, n)
            .map((_, i) => check(496, 107 + i * 47))
            .join(''),
      ),
    )
  )
}

export function projectDemo(icon, drawing) {
  const draw = { play: shorts, rook: chess, cursor: gesture, check: habits }[icon]
  return draw ? `<g transform="translate(33 273)">${draw(drawing)}</g>` : ''
}
