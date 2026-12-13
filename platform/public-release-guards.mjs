import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const sha = /^[a-f0-9]{40}$/;
function expectedCommit(commit) {
  if (typeof commit !== 'string' || !sha.test(commit)) throw Error('A full expected public commit is required');
  return commit;
}

// Main jobs, including reruns, cannot publish a source revision that main has superseded.
// Explicit deploy tags retain their existing operator-controlled workflow behavior.
export function assertCurrentMain({commit = process.env.GITHUB_SHA,
  readRef = () => execFileSync('git', ['ls-remote', '--exit-code', 'origin', 'refs/heads/main'],
    {encoding: 'utf8', timeout: 15000, maxBuffer: 16384})} = {}) {
  expectedCommit(commit);
  const fields = readRef().trim().split(/\s+/);
  if (fields.length !== 2 || !sha.test(fields[0]) || fields[1] !== 'refs/heads/main') throw Error('Cannot verify current public main');
  if (fields[0] !== commit) throw Error('Refusing to publish a superseded public main commit');
  return commit;
}

async function releaseCommit(response) {
  if (response.status !== 200 || !response.headers.get('content-type')?.toLowerCase().startsWith('application/json') || !response.body)
    throw Error('Public release metadata is unavailable');
  const reader = response.body.getReader(), chunks = []; let size = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read(); if (done) break;
      size += value.byteLength; if (size > 4096) throw Error('Public release metadata is oversized');
      chunks.push(value);
    }
  } finally { await reader.cancel().catch(() => {}); }
  const data = JSON.parse(new TextDecoder().decode(Buffer.concat(chunks)));
  if (!data || Array.isArray(data) || !sha.test(data.commitHash || '')) throw Error('Invalid public release commit');
  return data.commitHash;
}

// Wrangler returns before every edge has necessarily observed the new version.
// Only an otherwise valid old commit is retried; existing full security checks still run.
export async function waitForPublicRelease({commit = process.env.GITHUB_SHA, fetcher = fetch,
  pause = ms => new Promise(resolve => setTimeout(resolve, ms)), attempts = 12, delayMs = 1500} = {}) {
  expectedCommit(commit);
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 12 || !Number.isInteger(delayMs) || delayMs < 0 || delayMs > 1500)
    throw Error('Invalid public release wait bounds');
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const response = await fetcher('https://hephzibahbehulah.com/_hb/release.json', {
      cache: 'no-store', redirect: 'error', headers: {Accept: 'application/json'}, signal: AbortSignal.timeout(3000)});
    if (await releaseCommit(response) === commit) return {commit, attempts: attempt};
    if (attempt < attempts) await pause(delayMs);
  }
  throw Error('Public release did not reach the expected commit within the bounded wait');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mode = process.argv[2];
  if (mode === 'before') console.log('Verified current public main: ' + assertCurrentMain());
  else if (mode === 'after') console.log('Public release observed: ' + JSON.stringify(await waitForPublicRelease()));
  else throw Error('Expected before or after public release guard');
}
