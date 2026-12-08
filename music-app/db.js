// Tiny IndexedDB wrapper. Audio is stored as {buf: ArrayBuffer, type} for
// broad Safari compatibility (older iOS versions had trouble with stored Blobs).
const DB_NAME = 'crate';
const DB_VERSION = 1;
let dbp;

function open() {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      const r = indexedDB.open(DB_NAME, DB_VERSION);
      r.onupgradeneeded = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains('tracks')) db.createObjectStore('tracks', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('audio')) db.createObjectStore('audio');
        if (!db.objectStoreNames.contains('playlists')) db.createObjectStore('playlists', { keyPath: 'id' });
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  return dbp;
}

const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const done = (t) => new Promise((res, rej) => { t.oncomplete = () => res(); t.onerror = t.onabort = () => rej(t.error); });

export async function getAll(store) {
  const db = await open();
  return req(db.transaction(store).objectStore(store).getAll());
}
export async function get(store, key) {
  const db = await open();
  return req(db.transaction(store).objectStore(store).get(key));
}
export async function put(store, value, key) {
  const db = await open();
  const t = db.transaction(store, 'readwrite');
  key === undefined ? t.objectStore(store).put(value) : t.objectStore(store).put(value, key);
  return done(t);
}
export async function del(store, key) {
  const db = await open();
  const t = db.transaction(store, 'readwrite');
  t.objectStore(store).delete(key);
  return done(t);
}
export async function addTrack(track, audio) {
  const db = await open();
  const t = db.transaction(['tracks', 'audio'], 'readwrite');
  t.objectStore('audio').put(audio, track.id);
  t.objectStore('tracks').put(track);
  return done(t);
}
export async function deleteTrack(id) {
  const db = await open();
  const t = db.transaction(['tracks', 'audio'], 'readwrite');
  t.objectStore('tracks').delete(id);
  t.objectStore('audio').delete(id);
  return done(t);
}
export async function clearAll() {
  const db = await open();
  const t = db.transaction(['tracks', 'audio', 'playlists'], 'readwrite');
  for (const s of ['tracks', 'audio', 'playlists']) t.objectStore(s).clear();
  return done(t);
}
