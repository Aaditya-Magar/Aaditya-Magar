import { readFile, writeFile } from 'node:fs/promises'

const readme = await readFile('README.md', 'utf8')
await writeFile(
  'profile/data/preview.html',
  `<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GitHub profile preview</title>
<style>
body{margin:0;display:flex;justify-content:center;flex-wrap:wrap;background:#747474}
main{background:#fff;padding:16px;max-width:864px;width:100%;box-sizing:border-box}
.dark{background:#0d1117}
p{margin:0 0 12px}
img{vertical-align:middle}
</style>
${['dark', 'light']
  .map(
    (theme) =>
      `<main class="${theme}">${readme
        .replaceAll('profile/cards/', '../cards/')
        .replaceAll(/<source [^>]+>/g, '')
        .replaceAll('-light.svg', '-' + theme + '.svg')}</main>`,
  )
  .join('')}`,
)
