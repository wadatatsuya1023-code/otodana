// おとだな service worker: アプリ本体をキャッシュしてオフライン起動 + 共有された曲の受け取り
const VER = 'otodana-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png'];
const scoped = p => new URL(p, self.registration.scope).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method === 'POST' && u.pathname.endsWith('/share')) {
    e.respondWith(handleShare(r));
    return;
  }
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const key = r.mode === 'navigate' ? scoped('./index.html') : r;
  e.respondWith((async () => {
    const c = await caches.open(VER);
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(r).then(res => {
      if (res && res.ok) c.put(key, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    return res || Response.error();
  })());
});

// ---- 共有ターゲット: 他のアプリから「共有」された音声ファイルを保存 ----
const AUDIO_EXT = /\.(mp3|m4a|mp4|aac|opus|ogg|oga|webm|weba|flac|wav)$/i;
const isAudio = f => (f.type && /^(audio|video)\//.test(f.type)) || AUDIO_EXT.test(f.name || '');
const reqP = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const txDone = t => new Promise((res, rej) => { t.oncomplete = () => res(); t.onerror = t.onabort = () => rej(t.error); });

function openDB() {
  const r = indexedDB.open('otodana', 1);
  r.onupgradeneeded = () => {
    const d = r.result;
    if (!d.objectStoreNames.contains('tracks')) d.createObjectStore('tracks', { keyPath: 'id' });
    if (!d.objectStoreNames.contains('blobs')) d.createObjectStore('blobs');
    if (!d.objectStoreNames.contains('playlists')) d.createObjectStore('playlists', { keyPath: 'id' });
  };
  return reqP(r);
}

async function handleShare(req) {
  let n = 0;
  try {
    const fd = await req.formData();
    const files = fd.getAll('audio').filter(f => f && typeof f !== 'string');
    const db = await openDB();
    const base = Date.now();
    for (const f of files) {
      if (!isAudio(f)) continue;
      const id = (base + n).toString(36) + Math.random().toString(36).slice(2, 8);
      const title = (f.name || '').replace(/\.[^.]+$/, '') || '共有された曲';
      const t = db.transaction(['tracks', 'blobs'], 'readwrite');
      t.objectStore('blobs').put(f, id);
      t.objectStore('tracks').put({ id, title, artist: '', duration: 0, size: f.size, type: f.type || '', added: base + n });
      await txDone(t);
      n++;
    }
    db.close();
  } catch (e) {
    return Response.redirect(scoped('./?shared=err'), 303);
  }
  return Response.redirect(scoped('./?shared=' + n), 303);
}
