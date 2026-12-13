import test from 'node:test';
import assert from 'node:assert/strict';
import {assertCurrentMain, waitForPublicRelease} from './public-release-guards.mjs';

const current = 'a'.repeat(40), prior = 'b'.repeat(40);
test('only the exact current main commit can reach publication', () => {
  assert.equal(assertCurrentMain({commit: current, readRef: () => current + '\trefs/heads/main\n'}), current);
  assert.throws(() => assertCurrentMain({commit: prior, readRef: () => current + '\trefs/heads/main\n'}), /superseded/);
  for (const ref of ['', current + '\trefs/heads/another', current + '\trefs/heads/main\n' + prior + '\trefs/heads/main'])
    assert.throws(() => assertCurrentMain({commit: current, readRef: () => ref}), /Cannot verify/);
  assert.throws(() => assertCurrentMain({commit: 'main', readRef: () => { throw Error('must not run'); }}), /full expected/);
});

test('a valid prior edge revision is awaited without accepting the wrong commit', async () => {
  let calls = 0; const sleeps = [];
  const result = await waitForPublicRelease({commit: current, attempts: 3,
    fetcher: async (url, options) => {
      assert.equal(url, 'https://hephzibahbehulah.com/_hb/release.json');
      assert.equal(options.cache, 'no-store'); assert.equal(options.redirect, 'error');
      return Response.json({commitHash: ++calls === 1 ? prior : current});
    }, pause: async ms => sleeps.push(ms)});
  assert.equal(result.attempts, 2); assert.equal(calls, 2); assert.deepEqual(sleeps, [1500]);
});

test('a permanently incorrect revision fails after the exact bounded number of attempts', async () => {
  let calls = 0, sleeps = 0;
  await assert.rejects(waitForPublicRelease({commit: current, attempts: 3,
    fetcher: async () => { calls++; return Response.json({commitHash: prior}); }, pause: async () => { sleeps++; }}), /bounded wait/);
  assert.equal(calls, 3); assert.equal(sleeps, 2);
});

test('HTTP denial, redirects, malformed or oversized metadata do not get propagation retries', async () => {
  for (const source of [() => new Response('', {status: 403}), () => new Response('', {status: 302}),
    () => new Response('<html>error</html>'), () => Response.json({commitHash: 'not-a-commit'}),
    () => Response.json({commitHash: current, padding: 'x'.repeat(5000)})]) {
    let calls = 0;
    await assert.rejects(waitForPublicRelease({commit: current,
      fetcher: async () => { calls++; return source(); }, pause: async () => { throw Error('must not retry'); }}));
    assert.equal(calls, 1);
  }
});

test('invalid expected commit or wait bounds fail before any request', async () => {
  for (const options of [{commit: 'main'}, {commit: current, attempts: 13}, {commit: current, delayMs: 2000}])
    await assert.rejects(waitForPublicRelease({...options, fetcher: async () => { throw Error('must not fetch'); }}), /required|bounds/);
});
