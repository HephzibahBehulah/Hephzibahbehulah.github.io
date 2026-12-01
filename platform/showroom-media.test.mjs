import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => fs.readFileSync(new URL(path, root), 'utf8');
const showroom = read('apps/public/assets/phase0-showroom.js');

test('Cabin Lighting campaign uses the current product recording first', () => {
  assert.ok(showroom.includes("const webmFirst = new Set(['AdigunCabinLighting']);"));
  assert.ok(showroom.includes(": webmFirst.has(title) ? '.webm' : '-film.mp4');"));
  assert.ok(fs.existsSync(new URL('apps/public/assets/showroom/adiguncabinlighting.webm', root)));
});

test('Cabin Lighting recording fallback and extended quality choices remain available', () => {
  assert.ok(showroom.includes("currentSource.endsWith('.webm') ? '-film.mp4' : '.webm'"));
  assert.ok(showroom.includes('if (!fallbackTried && currentSource && currentSource !== fallback)'));
  assert.ok(showroom.includes("highResolution ? '-4k.mp4' : '-demo.mp4'"));
  assert.match(showroom, /webmFirst\.has\(title\) \? '\.webm' : '-film\.mp4'/);
  assert.ok(fs.existsSync(new URL('apps/public/assets/showroom/adiguncabinlighting-film.mp4', root)));
});

