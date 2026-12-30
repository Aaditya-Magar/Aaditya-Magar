// Sweep active weeks in alternating directions, skipping empty weeks horizontally.
export function contributionSnake(days, offset, step, { ink, bg, accent }) {
  const route = []
  const arrivals = new Map()
  let row = 0
  for (let start = -offset; start < days.length; start += 7) {
    const col = (start + offset) / 7
    const active = days.slice(Math.max(0, start), start + 7).some((day) => day.contributionCount)
    const visit = () => {
      arrivals.set(start + row, route.length)
      route.push(`translate(${40 + col * step}px,${141 + row * step}px)`)
    }
    visit()
    if (active) {
      const target = row === 0 ? 6 : 0
      while (row !== target) {
        row += Math.sign(target - row)
        visit()
      }
    }
  }

  const last = Math.max(1, route.length - 1)
  const frames = route.map((point, i) => `${((75 * i) / last).toFixed(3)}%{transform:${point}}`).join('')
  let body = `<style>
    #snake{display:none}
    @media (prefers-reduced-motion:no-preference){
      #snake{display:inline}
      #snake g{animation:slither 20s linear infinite}
      g.food{animation:eat 20s infinite}
    }
    @keyframes slither{${frames}0%,75%{opacity:1}76%,100%{opacity:0;transform:${route.at(-1)}}}
    @keyframes eat{0%,20%{opacity:0}24%,99.95%{opacity:1}}
  </style><g id="snake">`
  for (let i = 9; i >= 0; i--) {
    const size = i ? 14 - i * 0.65 : 18
    const inset = (step - 3 - size) / 2
    const eyes = '<circle cx="3" cy="4" r="1.8"/><circle cx="10" cy="4" r="1.8"/>'
    body += `<g style="animation-delay:${(i * 15) / last}s" opacity="0" fill="${bg}">
      <rect x="${inset}" y="${inset}" width="${size}" height="${size}" rx="4" fill="${i ? accent : ink}" stroke="${ink}" stroke-width="1.3"/>
      ${i ? '' : eyes}</g>`
  }
  return {
    body: body + '</g>',
    cell(index, content) {
      return `<g class="food" style="animation-delay:${(15 * arrivals.get(index)) / last}s">${content}</g>`
    },
  }
}
