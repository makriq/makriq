// Live numbers from the GitHub API. Without a token, or when the API is down,
// the last snapshot is used, so a render never fails because of the network.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS, ORGS, USER } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT = path.join(here, 'snapshot.json');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

async function api(url, init = {}) {
  const res = await fetch(url.startsWith('http') ? url : `https://api.github.com/${url}`, {
    ...init,
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'profile-render',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function repo(full) {
  const [info, releases] = await Promise.all([api(`repos/${full}`), api(`repos/${full}/releases?per_page=100`)]);
  const published = releases.filter((r) => !r.draft);
  return {
    stars: info.stargazers_count,
    forks: info.forks_count,
    pushed: info.pushed_at,
    release: published[0]?.tag_name ?? null,
    released: published[0]?.published_at ?? null,
    downloads: published.reduce((s, r) => s + r.assets.reduce((a, x) => a + x.download_count, 0), 0),
  };
}

async function calendar() {
  const q = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}}}`;
  const res = await api('graphql', { method: 'POST', body: JSON.stringify({ query: q, variables: { login: USER } }) });
  if (res.errors) throw new Error(JSON.stringify(res.errors));
  const cal = res.data.user.contributionsCollection.contributionCalendar;
  return {
    total: cal.totalContributions,
    days: cal.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, n: d.contributionCount, wd: d.weekday }))),
  };
}

async function orgCount(org) {
  const info = await api(`orgs/${org}`);
  return { publicRepos: info.public_repos };
}

export async function load({ offline = false } = {}) {
  const prev = fs.existsSync(SNAPSHOT) ? JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8')) : { repos: {}, orgs: {} };
  if (offline) return prev;
  const out = { at: new Date().toISOString(), repos: {}, orgs: {}, calendar: prev.calendar };
  const tasks = [];
  for (const [key, p] of Object.entries(PROJECTS)) {
    tasks.push(repo(p.repo).then((v) => (out.repos[key] = v)).catch((e) => {
      console.warn(`! ${p.repo}: ${e.message}`);
      out.repos[key] = prev.repos?.[key];
    }));
  }
  for (const org of Object.keys(ORGS)) {
    tasks.push(orgCount(org).then((v) => (out.orgs[org] = v)).catch((e) => {
      console.warn(`! ${org}: ${e.message}`);
      out.orgs[org] = prev.orgs?.[org];
    }));
  }
  if (token) {
    tasks.push(calendar().then((v) => (out.calendar = v)).catch((e) => console.warn(`! calendar: ${e.message}`)));
  } else console.warn('! no token: contribution calendar kept from snapshot');
  await Promise.all(tasks);
  fs.writeFileSync(SNAPSHOT, `${JSON.stringify(out, null, 1)}\n`);
  return out;
}
