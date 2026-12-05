import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {injectSitewideTheme} from './sitewide-theme.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the shared brand theme is injected into nested pages once', () => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'hb-theme-'));
  try {
    fs.mkdirSync(path.join(fixture, '_apps/cyber'), {recursive:true});
    fs.writeFileSync(path.join(fixture, 'index.html'), '<html><head><title>Main</title></head><body></body></html>');
    fs.writeFileSync(path.join(fixture, '_apps/cyber/tool.html'), '<html><head></head><body></body></html>');
    fs.writeFileSync(path.join(fixture, 'fragment.html'), '<section>Not a page head</section>');
    assert.deepEqual(injectSitewideTheme(fixture), {pages:3, themed:2, injected:2});
    assert.deepEqual(injectSitewideTheme(fixture), {pages:3, themed:2, injected:0});
    for (const file of ['index.html', '_apps/cyber/tool.html']) {
      const html = fs.readFileSync(path.join(fixture, file), 'utf8');
      assert.equal((html.match(/data-hb-sitewide-theme/g) || []).length, 1);
      assert.ok(html.indexOf('sitewide-osint-theme.css') < html.indexOf('</head>'));
      assert.ok(html.includes('sitewide-osint-theme.css?v=2'));
    }
  } finally {
    fs.rmSync(fixture, {recursive:true, force:true});
  }
});

test('shared brand theme matches the product template and supports both colour modes', () => {
  const css = fs.readFileSync(path.join(root, 'packages/shared-ui/css/sitewide-osint-theme.css'), 'utf8');
  const chrome = fs.readFileSync(path.join(root, 'platform/experience.css'), 'utf8');
  assert.match(css, /--bg:#0b1220/);
  assert.match(css, /--panel:#111d30/);
  assert.match(css, /--accent:#2563eb/);
  assert.match(css, /html\[data-hb-theme="light"\]/);
  assert.match(css, /--bg:#f8fafc/);
  assert.match(css, /--accent:#2563eb/);
  assert.doesNotMatch(css, /#ff8a3d/);
  assert.match(css, /\.nav-item/);
  assert.match(css, /:focus-visible/);
  assert.ok(css.includes('html[data-hb-theme="dark"]'));
  assert.ok(css.includes('body.hb-unified'));
  assert.ok(css.includes('button[type="submit"]'));
  assert.ok(css.includes('html[data-hb-theme] body.hb-unified button[type="submit"]'));
  assert.match(css, /--hb-text:#f8fafc/);
  assert.match(css, /color-scheme:dark/);
  assert.match(css, /color-scheme:light/);
  assert.match(chrome, /--hb-surface:#111d30/);
  assert.match(chrome, /--bg:#0b1220/);
  assert.match(chrome, /--hb-glow:#22d3ee/);
  assert.match(chrome, /--bg:#f8fafc/);
  assert.match(chrome, /--accent:#2563eb/);
});

test('public account status distinguishes active, signed-out and unverified states', () => {
  const preferences = fs.readFileSync(path.join(root, 'apps/public/assets/phase0-preferences.js'), 'utf8');
  const styles = fs.readFileSync(path.join(root, 'apps/public/assets/phase0-preferences.css'), 'utf8');
  assert.match(preferences, /link\.dataset\.accountState = !verified \? 'unknown' : authenticated \? 'active' : 'signed-out'/);
  assert.match(preferences, /'Account status unavailable'/);
  assert.match(styles, /\.account-indicator\[data-authenticated="true"\] i \{ background: #3ddc97/);
  assert.match(styles, /\.account-indicator\[data-account-state="unknown"\] i \{ background: #f2b84b/);
});

test('shared navigation omits the retired engineering workspaces', () => {
  const platform = fs.readFileSync(path.join(root, 'platform/platform.js'), 'utf8');
  assert.ok(platform.includes("link('Cyber Learning','https://cyber.'+domain+'/')"), 'public website must have a learning link');
  assert.doesNotMatch(platform, /Engineering overview|VoltPro Academy|VoltPro Simulator|VoltPro PLC|VoltPro ElectCAD|VoltPro Breadboard|VoltPro Oscilloscope|BuildingCAD/);
});

test('public homepage uses the approved company logo and product wordmarks', () => {
  const home = fs.readFileSync(path.join(root, 'apps/public/index.html'), 'utf8');
  assert.match(home, /assets\/corporate\/hephzibah-behulah-mark\.png/);
  assert.match(home, /id="home-title"/);
  assert.match(home, /href="#intelligence-tree"/);
  assert.match(home, /href="\/films"/);
  assert.doesNotMatch(home, /id="productGrid"|id="productShowcase"/);
  const pages = ['apps/public/profile-tools.html'];
  for (const file of pages) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(html, /src="\/_hb\/hephzibah-behulah-official\.jpg"/i, file);
    assert.match(html, /hb-product-wordmark|INTELLIGENCE PORTFOLIO/, file);
  }
  const shared = fs.readFileSync(path.join(root, 'platform/platform.js'), 'utf8');
  assert.match(shared, /hephzibah-behulah-official\.jpg/);
  assert.match(shared, /hb-platform-product-wordmark/);
  assert.match(shared, /hb-footer-attribution/);
});

