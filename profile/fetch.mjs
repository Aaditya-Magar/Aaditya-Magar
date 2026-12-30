import { readFile, writeFile, mkdir } from 'node:fs/promises'

const token = process.env.GITHUB_TOKEN
if (!token) {
  console.log('No GITHUB_TOKEN. Keeping the last snapshot.')
  process.exit(0)
}

const { username } = JSON.parse(await readFile('profile/config.json'))
const query = `query($username:String!, $after:String) {
  user(login:$username) {
    followers { totalCount }
    contributionsCollection {
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar {
        totalContributions weeks { contributionDays { date contributionCount } }
      }
    }
    repositories(first:100, after:$after, privacy:PUBLIC, ownerAffiliations:OWNER) {
      totalCount pageInfo { endCursor hasNextPage }
      nodes {
        isFork stargazerCount
        languages(first:100) { edges { size node { name } } }
      }
    }
  }
}`

let after = null
let user
let stars = 0
const languages = {}
do {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { username, after } }),
  })
  if (!response.ok) throw Error('GitHub returned ' + response.status)
  const { data, errors } = await response.json()
  if (errors || !data?.user) throw Error(JSON.stringify(errors) || 'GitHub user missing')
  user = data.user
  for (const repo of user.repositories.nodes) {
    if (repo.isFork) continue
    stars += repo.stargazerCount
    for (const { node, size } of repo.languages.edges) {
      languages[node.name] = (languages[node.name] || 0) + size
    }
  }
  const page = user.repositories.pageInfo
  after = page.hasNextPage ? page.endCursor : null
} while (after)

const c = user.contributionsCollection
const snapshot = {
  username,
  followers: user.followers.totalCount,
  languages,
  stats: {
    Commits: c.totalCommitContributions,
    PRs: c.totalPullRequestContributions,
    Issues: c.totalIssueContributions,
    Stars: stars,
    Repos: user.repositories.totalCount,
  },
  total: c.contributionCalendar.totalContributions,
  days: c.contributionCalendar.weeks.flatMap((week) => week.contributionDays),
}
await mkdir('profile/data', { recursive: true })
await writeFile('profile/data/github.json', JSON.stringify(snapshot))
console.log('Fetched', snapshot.stats, snapshot.total, 'contributions')
