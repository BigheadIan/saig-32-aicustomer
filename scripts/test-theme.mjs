// Exercise the browser preference contract without a platform backend.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const theme = read('admin/public/bagong-theme.js');
const store = new Map();
const media = Object.assign(new EventTarget(), { matches: true });
const window = new EventTarget();
const root = { dataset: {} };
const button = Object.assign(new EventTarget(), { setAttribute(k, v) { this[k] = v; } });
const document = { documentElement: root, querySelector: () => null };
const localStorage = {
  getItem: key => store.get(key),
  setItem: (key, value) => store.set(key, value)
};
const mount = vm.runInNewContext(theme.replace('export function', 'function') + '\nmountTheme',
  { window, document, localStorage, matchMedia: () => media });
const mode = expected => assert.equal(root.dataset.bagongTheme, expected);
const click = () => button.dispatchEvent(new Event('click'));
const storage = (key, newValue) => window.dispatchEvent(Object.assign(new Event('storage'), { key, newValue }));

const dispose = mount(button);
mode('dark');
media.matches = false;
media.dispatchEvent(new Event('change'));
mode('light');
assert.match(button['aria-label'], /Dark mode/);
click();
mode('dark');
assert.equal(store.get('cs_bagong.theme'), 'dark');
assert.match(button['aria-label'], /Light mode/);
media.dispatchEvent(new Event('change'));
mode('dark');
storage('another-preference', 'light');
mode('dark');
dispose();
mode(undefined);
click();
mode(undefined);
const unmount = mount(button);
mode('dark');
storage('cs_bagong.theme', 'light');
mode('light');
storage('cs_bagong.theme', 'dark');
mode('dark');
storage(null, null);
mode('light');
unmount();
localStorage.getItem = localStorage.setItem = () => { throw Error('disabled'); };
const cleanup = mount(button);
mode('light');
click();
mode('dark');
cleanup();
mode(undefined);
for (const page of ['bagong.html', 'bagong-widget-test.html']) {
  const html = read('admin/public/' + page);
  assert.match(html, /bagong-theme\.css/);
  assert.match(html, /bagong-theme\.js/);
  assert.match(html, /class="bagong-theme"/);
}
console.log('PASS: system, explicit choice, persistence, sync, cleanup, disabled storage and both guest pages');
