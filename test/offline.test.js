// Run with node --test. All network and Cache Storage operations are simulated.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');

const root = resolve(__dirname, '..');
const games = ['brick-bash', 'bubble-pop', 'count-it', 'little-band', 'magic-paint', 'memory-match', 'trim-the-tree', 'web-hero'];

for (const game of ['', ...games]) {
  const name = game || 'home';
  test(name + ' installs, serves offline and refreshes its own cache', async () => {
    const dir = resolve(root, game);
    const events = {};
    const entries = new Map();
    const deleted = [];
    let cacheName;
    const cache = {
      async addAll(files) {
        for (const file of files) {
          const asset = resolve(dir, file.endsWith('/') ? file + 'index.html' : file);
          assert.ok(statSync(asset).isFile(), asset);
          entries.set(file, new Response(file));
        }
      },
      async match(request, options) {
        const url = request.url || request;
        return entries.get(options?.ignoreSearch ? url.split('?')[0] : url)?.clone();
      }
    };
    const worker = vm.createContext({
      Response, console,
      self: {
        addEventListener(type, handler) { events[type] = handler; },
        skipWaiting() {}, clients: { claim() {} }
      },
      caches: {
        async open(key) { cacheName = key; return cache; },
        async keys() { return [cacheName, name + '-old', 'other-v1']; },
        async delete(key) { deleted.push(key); }
      },
      async fetch() { throw new Error('offline'); },
      importScripts(file) {
        const path = resolve(dir, file);
        vm.runInContext(readFileSync(path, 'utf8'), worker, { filename: path });
      }
    });
    worker.importScripts('./sw.js');

    function dispatch(type, request) {
      const tasks = [];
      let response;
      events[type]({
        request,
        waitUntil(task) { tasks.push(task); },
        respondWith(result) { response = result; }
      });
      return { response, done: Promise.all(tasks) };
    }
    await dispatch('install').done;
    assert.ok(cacheName.startsWith(name + '-'));
    await dispatch('activate').done;
    assert.deepEqual(deleted, [name + '-old']);

    async function offline(url, mode) {
      const { response, done } = dispatch('fetch', { method: 'GET', url, mode });
      await done;
      return response;
    }
    assert.equal(await (await offline('./', 'navigate')).text(), './');
    assert.equal(await (await offline('./missing', 'navigate')).text(), './index.html');
    assert.equal(await (await offline('./icon-192.png?v=1', 'no-cors')).text(), './icon-192.png');
    for (const url of ['./missing.png', './missing.mp3', './missing.js']) {
      assert.equal((await offline(url, 'no-cors')).type, 'error', url);
    }
    assert.equal(dispatch('fetch', { method: 'POST' }).response, undefined);

    // A cache hit must be available before the fetch, and waitUntil must outlast the write.
    let finishFetch, finishWrite;
    worker.fetch = () => new Promise(resolve => { finishFetch = resolve; });
    cache.put = (request, copy) => new Promise(resolve => {
      finishWrite = () => { entries.set(request.url, copy); resolve(); };
    });
    const { response, done } = dispatch('fetch', { method: 'GET', url: './index.html', mode: 'navigate' });
    let finished = false;
    done.then(() => { finished = true; });
    assert.equal(await (await response).text(), './index.html');
    finishFetch(new Response('updated'));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(finished, false);
    finishWrite();
    await done;
    assert.equal(await entries.get('./index.html').text(), 'updated');
  });
}

test('registration failures are logged for home, game scopes and standalone launches', async () => {
  const pages = games.filter(g => !['count-it', 'memory-match', 'trim-the-tree'].includes(g)).map(g => g + '/index.html');
  for (const file of ['index.html', ...pages, 'shared/kidkit.js']) {
    const source = readFileSync(resolve(root, file), 'utf8');
    const block = source.match(/^( +)if \('serviceWorker' in navigator.*?\n\1\}/ms);
    assert.ok(block, file);
    const calls = [], warnings = [];
    const failure = new Error('registration failed');
    vm.runInNewContext(block[0], {
      window: { isSecureContext: true },
      addEventListener(type, handler) { if (type === 'load') handler(); },
      navigator: { serviceWorker: { async register(url, options) {
        calls.push([url, options?.scope]);
        throw failure;
      } } },
      console: { warn(message, err) { warnings.push(err); } }
    });
    await new Promise(resolve => setImmediate(resolve));
    const expected = [['sw.js', undefined]];
    if (file === 'index.html') expected.push(...games.map(g => [g + '/sw.js', g + '/']));
    assert.deepEqual(calls.sort(), expected.sort(), file);
    assert.deepEqual(warnings, expected.map(() => failure), file);
  }
});
