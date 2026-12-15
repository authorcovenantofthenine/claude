import * as db from './db.js';
import { parseTags } from './tags.js';

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const fmt = (s) => { if (!isFinite(s) || s < 0) s = 0; s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const fmtLong = (s) => { const m = Math.max(1, Math.round(s / 60)); return m >= 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m} min`; };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });
const sortKey = (s) => (s || '').replace(/^the\s+/i, '');
const cmp = (a, b) => collator.compare(sortKey(a), sortKey(b));
const shuffleArr = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const AUDIO_RE = /\.(mp3|m4a|m4b|aac|alac|wav|wave|flac|ogg|oga|opus|aif|aiff|caf|webm)$/i;
const MIME = { mp3: 'audio/mpeg', m4a: 'audio/mp4', m4b: 'audio/mp4', aac: 'audio/aac', alac: 'audio/mp4', wav: 'audio/wav', wave: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', aif: 'audio/aiff', aiff: 'audio/aiff', caf: 'audio/x-caf', webm: 'audio/webm' };
const guessType = (name) => MIME[(name.split('.').pop() || '').toLowerCase()] || 'audio/mpeg';
const UNKNOWN_ARTIST = 'Unknown Artist', UNKNOWN_ALBUM = 'Unknown Album';

const sv = (d, fill) => fill
  ? `<svg viewBox="0 0 24 24" fill="currentColor">${d}</svg>`
  : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  play: sv('<path d="M7 4.5v15l12.5-7.5z"/>', 1),
  pause: sv('<path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/>', 1),
  next: sv('<path d="M4 5.5l9 6.5-9 6.5zM12 5.5l9 6.5-9 6.5z"/>', 1),
  prev: sv('<path d="M20 5.5l-9 6.5 9 6.5zM12 5.5l-9 6.5 9 6.5z"/>', 1),
  shuffle: sv('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'),
  repeat: sv('<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>'),
  repeat1: sv('<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><path d="M11 10h1v5"/>'),
  more: sv('<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>', 1),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  back: sv('<path d="M15 18l-6-6 6-6"/>'),
  chev: sv('<path d="M9 18l6-6-6-6"/>'),
  down: sv('<path d="M6 9l6 6 6-6"/>'),
  gear: sv('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'),
  search: sv('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>'),
  note: sv('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  list: sv('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
  next1: sv('<path d="M3 6h12M3 12h12M3 18h7M17 14l4 4-4 4"/>'),
  later: sv('<path d="M3 6h18M3 12h18M3 18h10M19 15v6M16 18h6"/>'),
  addpl: sv('<path d="M3 6h12M3 12h12M3 18h8M18 12v8M14 16h8"/>'),
  album: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>'),
  user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  edit: sv('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  trash: sv('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
  minus: sv('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'),
  file: sv('<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>'),
  folder: sv('<path d="M3 6h6l2 2h10v11H3z"/>'),
  link: sv('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'),
  volLo: sv('<path d="M11 5L6 9H2v6h4l5 4z"/>'),
  volHi: sv('<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
};

/* ---------- state ---------- */
const S = {
  tracks: new Map(), playlists: [],
  tab: 'library', libTab: 'songs', stack: [], query: '', listIds: [], listCtx: null,
  queue: [], qi: -1, orig: null, shuffle: false, repeat: 'off', loadedId: null, counted: false,
};
const audio = new Audio();
audio.preload = 'auto';

/* ---------- artwork ---------- */
const artCache = new Map();
function artURL(t) {
  if (!t || !t.artBuf) return null;
  let u = artCache.get(t.id);
  if (!u) { u = URL.createObjectURL(new Blob([t.artBuf], { type: t.artType || 'image/jpeg' })); artCache.set(t.id, u); }
  return u;
}
function dropArt(id) { const u = artCache.get(id); if (u) { URL.revokeObjectURL(u); artCache.delete(id); } }
const hue = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
function art(t, size, label, extra = '') {
  const u = artURL(t);
  if (u) return `<img class="art ${size} ${extra}" src="${u}" alt="" loading="lazy">`;
  const name = (label ?? (t ? t.album || t.title : '')) || '♪';
  return `<div class="art ${size} ph ${extra}" style="--h:${hue(name)}">${esc(name.trim().charAt(0) || '♪')}</div>`;
}

/* ---------- library grouping ---------- */
const trackOrder = (a, b) => (a.disc || 1) - (b.disc || 1) || (a.track || 0) - (b.track || 0) || cmp(a.title, b.title);
const albumArtistOf = (t) => t.albumArtist || t.artist || UNKNOWN_ARTIST;
const albumKey = (t) => albumArtistOf(t) + '␟' + (t.album || UNKNOWN_ALBUM);
const artistOf = (t) => t.artist || UNKNOWN_ARTIST;

function allSongIds() { return [...S.tracks.values()].sort((a, b) => cmp(a.title, b.title)).map((t) => t.id); }
function albums(filter) {
  const m = new Map();
  for (const t of S.tracks.values()) {
    if (filter && !filter(t)) continue;
    const key = albumKey(t);
    let a = m.get(key);
    if (!a) m.set(key, (a = { key, name: t.album || UNKNOWN_ALBUM, artist: albumArtistOf(t), tracks: [], art: null, year: '' }));
    a.tracks.push(t);
    if (!a.art && t.artBuf) a.art = t;
    if (!a.year && t.year) a.year = t.year;
  }
  for (const a of m.values()) { a.tracks.sort(trackOrder); a.ids = a.tracks.map((t) => t.id); }
  return [...m.values()].sort((a, b) => cmp(a.name, b.name));
}
function groupBy(fn) {
  const m = new Map();
  for (const t of S.tracks.values()) {
    const k = fn(t);
    let g = m.get(k);
    if (!g) m.set(k, (g = { key: k, tracks: [], art: null }));
    g.tracks.push(t);
    if (!g.art && t.artBuf) g.art = t;
  }
  return [...m.values()].sort((a, b) => cmp(a.key, b.key));
}

/* ---------- rendering ---------- */
function songList(ids, opts = {}) {
  S.listIds = ids;
  S.listCtx = opts.ctx || null;
  if (!ids.length) return '';
  return `<ul class="list">${ids.map((id, i) => songRow(S.tracks.get(id), i, opts)).join('')}</ul>`;
}
function songRow(t, i, opts) {
  const lead = opts.num ? `<span class="num">${t.track || i + 1}</span>` : art(t, 'sm');
  const sub = opts.sub ? opts.sub(t) : [artistOf(t), t.album].filter(Boolean).join(' · ');
  return `<li class="row song" data-i="${i}" data-id="${t.id}">${lead}<div class="meta"><div class="t1">${esc(t.title)}</div><div class="t2">${esc(sub)}</div></div><button class="icon-btn more" data-act="more" data-id="${t.id}" data-i="${i}" aria-label="More">${I.more}</button></li>`;
}
const playBtns = () => `<div class="btn-row"><button class="btn" data-act="playall">${I.play} Play</button><button class="btn" data-act="shuffleall">${I.shuffle} Shuffle</button></div>`;
const albumCard = (a) => `<div class="card" data-act="open" data-type="album" data-key="${esc(a.key)}">${art(a.art, 'md', a.name)}<div class="t1">${esc(a.name)}</div><div class="t2">${esc(a.artist)}</div></div>`;
const navRow = (type, key, thumb, t1, t2) => `<button class="row" data-act="open" data-type="${type}" data-key="${esc(key)}">${thumb}<div class="meta"><div class="t1">${esc(t1)}</div>${t2 ? `<div class="t2">${esc(t2)}</div>` : ''}</div><span class="chev">${I.chev}</span></button>`;

function emptyState() {
  return `<div class="empty">${art(null, 'md', 'C')}<h2>Your crate is empty</h2>
  <p>Add songs from your phone or computer. They're saved on this device, so they play offline.</p>
  <button class="btn primary" data-act="add">${I.plus} Add Music</button><br><button class="btn" data-act="demo">${I.play} Try Demo Songs</button></div>`;
}

function viewLibrary() {
  if (!S.tracks.size) { S.listIds = []; return { title: 'Library', html: emptyState() }; }
  const seg = `<div class="seg">${['songs', 'albums', 'artists', 'genres'].map((k) => `<button data-act="lib" data-k="${k}" class="${S.libTab === k ? 'on' : ''}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>`;
  let body = '';
  if (S.libTab === 'songs') {
    const ids = allSongIds();
    body = playBtns() + `<p class="count">${plural(ids.length, 'song')}</p>` + songList(ids);
  } else if (S.libTab === 'albums') {
    body = `<div class="grid">${albums().map(albumCard).join('')}</div>`;
  } else if (S.libTab === 'artists') {
    body = groupBy(artistOf).map((g) => navRow('artist', g.key, art(g.art, 'sm', g.key, 'round'), g.key, plural(g.tracks.length, 'song'))).join('');
  } else {
    body = groupBy((t) => t.genre || 'Unknown Genre').map((g) => navRow('genre', g.key, art(g.art, 'sm', g.key), g.key, plural(g.tracks.length, 'song'))).join('');
  }
  return { title: 'Library', html: seg + body };
}

const SMART = {
  recent: { name: 'Recently Added', ids: () => [...S.tracks.values()].sort((a, b) => (b.added || 0) - (a.added || 0)).slice(0, 100) },
  top: { name: 'Most Played', ids: () => [...S.tracks.values()].filter((t) => t.playCount).sort((a, b) => b.playCount - a.playCount || (b.lastPlayed || 0) - (a.lastPlayed || 0)).slice(0, 100) },
  played: { name: 'Recently Played', ids: () => [...S.tracks.values()].filter((t) => t.lastPlayed).sort((a, b) => b.lastPlayed - a.lastPlayed).slice(0, 100) },
};
function viewPlaylists() {
  S.listIds = [];
  const smart = S.tracks.size ? Object.entries(SMART).map(([k, v]) => {
    const list = v.ids();
    return navRow('smart', k, `<div class="art sm plus">${k === 'recent' ? I.plus : k === 'top' ? I.note : I.repeat}</div>`, v.name, list.length ? plural(list.length, 'song') : 'Nothing yet');
  }).join('') : '';
  const rows = S.playlists.slice().sort((a, b) => cmp(a.name, b.name)).map((p) => {
    const first = p.ids.map((id) => S.tracks.get(id)).find((t) => t && t.artBuf);
    return navRow('playlist', p.id, art(first, 'sm', p.name), p.name, plural(p.ids.length, 'song'));
  }).join('');
  return { title: 'Playlists', html: smart + `<h3 class="sec">My Playlists</h3><button class="row" data-act="newpl"><div class="art sm plus">${I.plus}</div><div class="meta"><div class="t1 acc">New Playlist</div></div></button>${rows}` };
}

function viewSearch() {
  return { title: 'Search', html: `<div class="searchbox">${I.search}<input id="q" type="search" placeholder="Songs, artists, albums, genres" value="${esc(S.query)}" autocomplete="off" autocapitalize="off" enterkeyhint="search"></div><div id="results">${searchResults()}</div>` };
}
function searchResults() {
  const q = S.query.trim().toLowerCase();
  if (!q) {
    S.listIds = [];
    const genres = groupBy((t) => t.genre || 'Unknown Genre');
    if (!genres.length) return `<p class="count">Add music to search your library.</p>`;
    return `<h3 class="sec">Browse genres</h3><div class="chips">${genres.map((g) => `<button class="chip" data-act="open" data-type="genre" data-key="${esc(g.key)}">${esc(g.key)}</button>`).join('')}</div>`;
  }
  const has = (s) => (s || '').toLowerCase().includes(q);
  const songs = [...S.tracks.values()].filter((t) => has(t.title) || has(t.artist) || has(t.album) || has(t.genre)).sort((a, b) => cmp(a.title, b.title));
  const arts = groupBy(artistOf).filter((g) => has(g.key)).slice(0, 12);
  const albs = albums().filter((a) => has(a.name) || has(a.artist)).slice(0, 12);
  if (!songs.length && !arts.length && !albs.length) { S.listIds = []; return `<p class="count">No results for “${esc(S.query)}”.</p>`; }
  let h = '';
  if (arts.length) h += `<h3 class="sec">Artists</h3>` + arts.map((g) => navRow('artist', g.key, art(g.art, 'sm', g.key, 'round'), g.key, '')).join('');
  if (albs.length) h += `<h3 class="sec">Albums</h3><div class="hscroll">${albs.map(albumCard).join('')}</div>`;
  if (songs.length) h += `<h3 class="sec">Songs</h3>` + songList(songs.map((t) => t.id));
  else S.listIds = [];
  return h;
}

function viewDetail(v) {
  const gone = { title: '', html: `<div class="empty"><h2>Nothing here</h2><p>This item was removed.</p></div>` };
  if (v.type === 'album') {
    const a = albums().find((x) => x.key === v.key);
    if (!a) return gone;
    const total = a.tracks.reduce((s, t) => s + (t.duration || 0), 0);
    return {
      title: a.name,
      html: `<div class="hero">${art(a.art, 'hero', a.name)}<h2>${esc(a.name)}</h2><a class="sub" href="#" data-act="open" data-type="artist" data-key="${esc(a.artist)}">${esc(a.artist)}</a><div class="t2">${[a.year, plural(a.ids.length, 'song'), fmtLong(total)].filter(Boolean).join(' · ')}</div></div>${playBtns()}${songList(a.ids, { num: true, sub: (t) => (artistOf(t) !== a.artist ? artistOf(t) + ' · ' : '') + fmt(t.duration) })}`,
    };
  }
  if (v.type === 'artist') {
    const match = (t) => artistOf(t) === v.key || t.albumArtist === v.key;
    const tracks = [...S.tracks.values()].filter(match);
    if (!tracks.length) return gone;
    const albs = albums((t) => match(t));
    const ids = tracks.sort((a, b) => cmp(a.title, b.title)).map((t) => t.id);
    return {
      title: v.key,
      html: `<div class="hero">${art(tracks.find((t) => t.artBuf), 'hero', v.key, 'round')}<h2>${esc(v.key)}</h2><div class="t2">${plural(albs.length, 'album')} · ${plural(ids.length, 'song')}</div></div>${playBtns()}
        <h3 class="sec">Albums</h3><div class="hscroll">${albs.map(albumCard).join('')}</div><h3 class="sec">Songs</h3>${songList(ids)}`,
    };
  }
  if (v.type === 'genre') {
    const ids = [...S.tracks.values()].filter((t) => (t.genre || 'Unknown Genre') === v.key).sort((a, b) => cmp(artistOf(a), artistOf(b)) || cmp(a.title, b.title)).map((t) => t.id);
    if (!ids.length) return gone;
    return { title: v.key, html: `<p class="count">${plural(ids.length, 'song')}</p>${playBtns()}${songList(ids)}` };
  }
  if (v.type === 'smart') {
    const sm = SMART[v.key];
    if (!sm) return gone;
    const tracks = sm.ids();
    const sub = v.key === 'top' ? (t) => `${artistOf(t)} · ${plural(t.playCount, 'play')}` : undefined;
    return { title: sm.name, html: tracks.length ? `<p class="count">Updates automatically</p>${playBtns()}${songList(tracks.map((t) => t.id), { sub })}` : `<div class="empty"><p>${v.key === 'recent' ? 'Add some music to see it here.' : 'Play some music and it will show up here.'}</p></div>` };
  }
  if (v.type === 'playlist') {
    const p = S.playlists.find((x) => x.id === v.key);
    if (!p) return gone;
    const tracks = p.ids.map((id) => S.tracks.get(id));
    const total = tracks.reduce((s, t) => s + (t?.duration || 0), 0);
    const first = tracks.find((t) => t && t.artBuf);
    return {
      title: p.name,
      html: `<div class="hero">${art(first, 'hero', p.name)}<h2>${esc(p.name)}</h2><div class="t2">${plural(p.ids.length, 'song')}${total ? ' · ' + fmtLong(total) : ''}</div>
        <button class="icon-btn" data-act="plmenu" data-key="${p.id}" aria-label="Playlist options">${I.more}</button></div>
        ${p.ids.length ? playBtns() + songList(p.ids, { ctx: { pl: p.id } }) : `<div class="empty"><p>No songs yet. In your library, tap ⋯ next to a song, then “Add to Playlist”.</p></div>`}`,
    };
  }
  return gone;
}

function render(keepScroll) {
  const v = S.stack[S.stack.length - 1];
  const { title, html } = v ? viewDetail(v) : S.tab === 'library' ? viewLibrary() : S.tab === 'playlists' ? viewPlaylists() : viewSearch();
  $('#title').textContent = title;
  $('#back').hidden = !v;
  const y = scrollY;
  $('#main').innerHTML = html;
  if (keepScroll) scrollTo(0, y);
  document.querySelectorAll('#tabs .tab').forEach((b) => b.classList.toggle('on', b.dataset.k === S.tab));
  markPlaying();
}
function go(view) { S.stack.push(view); render(); scrollTo(0, 0); }

function markPlaying() {
  const id = S.queue[S.qi];
  document.querySelectorAll('.row.song').forEach((r) => r.classList.toggle('playing', r.dataset.id === id));
}

/* ---------- playback ---------- */
let curURL = null;
let unlocked = false;
// iOS only lets audio start from a tap. Playing a tiny silent clip on the first tap
// "unlocks" our single audio element so later track changes can play on their own.
function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  if (audio.src) return;
  const silent = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  audio.src = silent;
  audio.play().then(() => audio.pause()).catch(() => {});
}
document.addEventListener('pointerdown', unlockAudio, { once: true, capture: true });

async function loadIndex(i, autoplay = true, startAt = 0) {
  if (i < 0 || i >= S.queue.length) return;
  S.qi = i;
  const id = S.queue[i];
  const t = S.tracks.get(id);
  if (!t) { S.queue.splice(i, 1); return loadIndex(Math.min(i, S.queue.length - 1), autoplay); }
  if (S.loadedId !== id) {
    const rec = await db.get('audio', id);
    if (!rec) { toast(`Couldn't find the file for “${t.title}”.`); return; }
    if (S.queue[S.qi] !== id) return; // user skipped again while loading
    if (curURL) URL.revokeObjectURL(curURL);
    curURL = URL.createObjectURL(new Blob([rec.buf], { type: rec.type || t.type || 'audio/mpeg' }));
    audio.src = curURL;
    S.loadedId = id;
    S.counted = false;
    if (startAt) audio.addEventListener('loadedmetadata', () => { audio.currentTime = startAt; }, { once: true });
  } else if (!autoplay) {
    audio.currentTime = startAt;
  }
  if (autoplay) {
    if (S.loadedId === id && audio.ended) audio.currentTime = 0;
    audio.play().catch((e) => { if (e.name !== 'AbortError') console.warn(e); });
  }
  updateNowPlaying();
  saveState();
}

function playList(ids, start = 0, shuffle = false) {
  if (!ids.length) return;
  S.orig = ids.slice();
  if (shuffle) {
    S.shuffle = true;
    S.queue = shuffleArr(ids);
    start = 0;
  } else if (S.shuffle) {
    const first = ids[start];
    S.queue = [first, ...shuffleArr(ids.filter((_, i) => i !== start))];
    start = 0;
  } else {
    S.queue = ids.slice();
  }
  S.loadedId = null;
  loadIndex(start, true);
}

function toggle() {
  if (S.qi < 0) { if (S.listIds.length) playList(S.listIds, 0); return; }
  if (S.loadedId !== S.queue[S.qi]) { loadIndex(S.qi, true, audio.currentTime); return; }
  audio.paused ? audio.play().catch(() => {}) : audio.pause();
}
function next(auto = false) {
  if (S.qi < 0) return;
  if (auto && S.repeat === 'one') { S.counted = false; audio.currentTime = 0; audio.play(); return; }
  if (S.qi + 1 < S.queue.length) loadIndex(S.qi + 1, true);
  else if (S.repeat === 'all' || !auto) {
    if (S.repeat === 'all') { if (S.shuffle) { S.queue = shuffleArr(S.queue); S.loadedId = null; } loadIndex(0, true); }
    else { loadIndex(0, false); audio.pause(); }
  } else { audio.pause(); audio.currentTime = 0; updateNowPlaying(); }
}
function prev() {
  if (S.qi < 0) return;
  if (audio.currentTime > 3 || S.qi === 0) { audio.currentTime = 0; return; }
  loadIndex(S.qi - 1, true);
}
function setShuffle(on) {
  const cur = S.queue[S.qi];
  if (on) {
    S.orig = S.orig && S.orig.length ? S.orig : S.queue.slice();
    S.queue = cur ? [cur, ...shuffleArr(S.queue.filter((_, i) => i !== S.qi))] : shuffleArr(S.queue);
    S.qi = cur ? 0 : -1;
  } else {
    const base = S.orig && S.orig.length ? S.orig : S.queue;
    // keep anything added to the queue while shuffled
    const extra = S.queue.filter((id) => !base.includes(id));
    S.queue = [...base, ...extra];
    S.qi = cur ? Math.max(0, S.queue.indexOf(cur)) : -1;
  }
  S.shuffle = on;
  updateNowPlaying(); saveState();
}
function cycleRepeat() { S.repeat = { off: 'all', all: 'one', one: 'off' }[S.repeat]; updateNowPlaying(); saveState(); }
function playNext(id) {
  if (S.qi < 0) return playList([id]);
  S.queue.splice(S.qi + 1, 0, id);
  if (S.orig) S.orig.push(id);
  toast('Playing next'); updateNowPlaying(); saveState();
}
function playLater(id) {
  if (S.qi < 0) return playList([id]);
  S.queue.push(id);
  if (S.orig) S.orig.push(id);
  toast('Added to the end of Up Next'); updateNowPlaying(); saveState();
}

audio.addEventListener('ended', () => next(true));
audio.addEventListener('play', updatePlayState);
audio.addEventListener('pause', updatePlayState);
audio.addEventListener('error', () => {
  if (!S.loadedId) return;
  const t = S.tracks.get(S.loadedId);
  toast(`Can't play “${t ? t.title : 'this song'}” — this device may not support its format.`, 4500);
  if (S.qi + 1 < S.queue.length) setTimeout(() => loadIndex(S.qi + 1, true), 800);
});
let lastSave = 0;
audio.addEventListener('timeupdate', () => {
  updateProgress();
  // Count a play once someone has listened to half the song (or 30 seconds).
  if (!S.counted && S.loadedId && audio.currentTime >= Math.min(30, (audio.duration || 60) / 2)) {
    S.counted = true;
    const t = S.tracks.get(S.loadedId);
    if (t) { t.playCount = (t.playCount || 0) + 1; t.lastPlayed = Date.now(); db.put('tracks', t).catch(() => {}); }
  }
  const now = Date.now();
  if (now - lastSave > 5000) { lastSave = now; saveState(); }
});
audio.addEventListener('loadedmetadata', updateProgress);

/* lock screen / headphones / car controls */
if ('mediaSession' in navigator) {
  const ms = navigator.mediaSession;
  const h = (a, fn) => { try { ms.setActionHandler(a, fn); } catch { /* unsupported */ } };
  h('play', () => toggle());
  h('pause', () => audio.pause());
  h('nexttrack', () => next());
  h('previoustrack', () => prev());
  h('seekto', (d) => { if (d.seekTime != null) audio.currentTime = d.seekTime; });
  h('seekbackward', (d) => { audio.currentTime = Math.max(0, audio.currentTime - (d.seekOffset || 10)); });
  h('seekforward', (d) => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + (d.seekOffset || 10)); });
}

/* ---------- now playing UI ---------- */
const current = () => S.tracks.get(S.queue[S.qi]);

function updateNowPlaying() {
  const t = current();
  $('#mini').hidden = !t;
  document.body.classList.toggle('no-mini', !t);
  if (t) {
    $('#miniArt').innerHTML = art(t, 'sm');
    $('#miniTitle').textContent = t.title;
    $('#miniArtist').textContent = artistOf(t);
    document.title = `${t.title} · Crate`;
  } else document.title = 'Crate';
  if ('mediaSession' in navigator && t) {
    const u = artURL(t);
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.title, artist: artistOf(t), album: t.album || '',
      artwork: u ? [{ src: u, sizes: '512x512', type: t.artType || 'image/jpeg' }] : [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
    });
  }
  if (!$('#np').hidden) renderNP();
  updatePlayState();
  markPlaying();
}
function updatePlayState() {
  const playing = !audio.paused;
  $('#miniPlay').innerHTML = playing ? I.pause : I.play;
  const big = $('#npPlay');
  if (big) big.innerHTML = playing ? I.pause : I.play;
  const np = $('#np .np-in');
  if (np) np.classList.toggle('paused', !playing);
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = S.qi < 0 ? 'none' : playing ? 'playing' : 'paused';
}
let seeking = false;
let lastPos = 0;
function updateProgress() {
  const d = audio.duration || current()?.duration || 0, c = audio.currentTime || 0;
  const p = d ? (c / d) * 100 : 0;
  $('#miniProg i').style.width = p + '%';
  const seek = $('#seek');
  if (seek && !seeking) { seek.value = d ? Math.round((c / d) * 1000) : 0; seek.style.setProperty('--p', p + '%'); $('#cur').textContent = fmt(c); $('#rem').textContent = '-' + fmt(d - c); }
  const now = Date.now();
  if ('mediaSession' in navigator && navigator.mediaSession.setPositionState && isFinite(audio.duration) && now - lastPos > 1000) {
    lastPos = now;
    try { navigator.mediaSession.setPositionState({ duration: audio.duration, position: Math.min(c, audio.duration), playbackRate: audio.playbackRate || 1 }); } catch { /* ignore */ }
  }
}

function renderNP() {
  const t = current();
  if (!t) { closeNP(); return; }
  const u = artURL(t);
  const upNext = S.queue.slice(S.qi + 1);
  const shown = upNext.slice(0, 100);
  $('#np').innerHTML = `
    <div class="np-bg ${u ? '' : 'ph'}" style="${u ? `background-image:url('${u}')` : `--h:${hue(t.album || t.title)}`}"></div>
    <div class="np-in ${audio.paused ? 'paused' : ''}">
      <div class="np-top"><button class="icon-btn" data-act="np-close" aria-label="Close">${I.down}</button><div class="grab"></div><button class="icon-btn" data-act="more" data-id="${t.id}" aria-label="More">${I.more}</button></div>
      ${u ? `<img class="np-art" src="${u}" alt="">` : `<div class="art ph np-art" style="--h:${hue(t.album || t.title)}">${esc((t.album || t.title).charAt(0))}</div>`}
      <div class="np-meta"><div class="meta"><div class="t1">${esc(t.title)}</div><div class="t2" data-act="open" data-type="artist" data-key="${esc(artistOf(t))}">${esc(artistOf(t))}${t.album ? ' — ' + esc(t.album) : ''}</div></div></div>
      <input type="range" id="seek" min="0" max="1000" value="0" aria-label="Seek">
      <div class="times"><span id="cur">0:00</span><span id="rem">-0:00</span></div>
      <div class="controls">
        <button class="ctl tg ${S.shuffle ? 'on' : ''}" data-act="shuffle" aria-label="Shuffle">${I.shuffle}</button>
        <button class="ctl" data-act="prev" aria-label="Previous">${I.prev}</button>
        <button class="ctl big" data-act="toggle" id="npPlay" aria-label="Play or pause">${audio.paused ? I.play : I.pause}</button>
        <button class="ctl" data-act="next" aria-label="Next">${I.next}</button>
        <button class="ctl tg ${S.repeat !== 'off' ? 'on' : ''}" data-act="repeat" aria-label="Repeat: ${S.repeat}">${S.repeat === 'one' ? I.repeat1 : I.repeat}</button>
      </div>
      ${isIOS ? '' : `<div class="vol">${I.volLo}<input type="range" id="vol" min="0" max="100" value="${Math.round(audio.volume * 100)}" style="--p:${audio.volume * 100}%" aria-label="Volume">${I.volHi}</div>`}
      <div class="np-q"><h3>Up Next ${upNext.length ? `<button data-act="clearq">Clear</button>` : ''}</h3>
        ${upNext.length ? `<ul class="list">${shown.map((id, k) => { const q = S.tracks.get(id); return q ? `<li class="row qrow" data-act="jump" data-i="${S.qi + 1 + k}">${art(q, 'sm')}<div class="meta"><div class="t1">${esc(q.title)}</div><div class="t2">${esc(artistOf(q))}</div></div><button class="icon-btn more" data-act="qremove" data-i="${S.qi + 1 + k}" aria-label="Remove from Up Next">${I.minus}</button></li>` : ''; }).join('')}</ul>${upNext.length > shown.length ? `<p class="empty-q">+ ${upNext.length - shown.length} more</p>` : ''}`
          : `<p class="empty-q">${S.repeat === 'all' ? 'The queue will start over.' : 'Nothing queued. Use ⋯ → Play Next on any song.'}</p>`}
      </div>
    </div>`;
  const seek = $('#seek');
  seek.addEventListener('input', () => {
    seeking = true;
    const d = audio.duration || t.duration || 0;
    seek.style.setProperty('--p', seek.value / 10 + '%');
    $('#cur').textContent = fmt((seek.value / 1000) * d);
    $('#rem').textContent = '-' + fmt(d - (seek.value / 1000) * d);
  });
  seek.addEventListener('change', () => {
    const d = audio.duration || 0;
    if (d) audio.currentTime = (seek.value / 1000) * d;
    seeking = false;
  });
  const vol = $('#vol');
  if (vol) vol.addEventListener('input', () => { audio.volume = vol.value / 100; vol.style.setProperty('--p', vol.value + '%'); localStorage.setItem('crate-vol', audio.volume); });
  updateProgress();
}
function openNP() { if (!current()) return; $('#np').hidden = false; renderNP(); document.body.style.overflow = 'hidden'; }
function closeNP() { $('#np').hidden = true; $('#np').innerHTML = ''; document.body.style.overflow = ''; }

/* ---------- sheets, modals, toast ---------- */
let toastTimer;
function toast(msg, ms = 2200) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  if (ms) toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
function progress(msg) { if (msg) toast(msg, 0); else $('#toast').classList.remove('show'); }

function closeSheet() { const el = $('#sheet'); el.hidden = true; el.innerHTML = ''; el.onclick = null; el.onsubmit = null; }
function sheet(head, items) {
  const el = $('#sheet');
  el.innerHTML = `<div class="sheet-bd"></div><div class="sheet-p">${head ? `<div class="sheet-h">${head}</div>` : ''}${items.map((it, i) => `<button class="si ${it.danger ? 'danger' : ''}" data-si="${i}">${it.icon || ''}${esc(it.label)}</button>`).join('')}<button class="si cancel" data-close>Cancel</button></div>`;
  el.hidden = false;
  el.onclick = (e) => {
    const b = e.target.closest('[data-si]');
    if (b) { closeSheet(); items[+b.dataset.si].fn(); }
    else if (e.target.closest('[data-close]') || e.target.classList.contains('sheet-bd')) closeSheet();
  };
}
function modal(html, onSubmit, onOpen) {
  const el = $('#sheet');
  el.innerHTML = `<div class="sheet-bd"></div><div class="sheet-p"><form class="form">${html}</form></div>`;
  el.hidden = false;
  const form = el.querySelector('form');
  el.onclick = (e) => { if (e.target.closest('[data-close]') || e.target.classList.contains('sheet-bd')) { e.preventDefault(); closeSheet(); } };
  form.onsubmit = async (e) => { e.preventDefault(); const ok = await onSubmit(form); if (ok !== false) closeSheet(); };
  if (onOpen) onOpen(form);
  const first = form.querySelector('input[type=text],input[type=url]');
  if (first && !isIOS) first.focus();
}
const confirmSheet = (head, label, fn) => sheet(head, [{ label, danger: true, icon: I.trash, fn }]);

/* ---------- song & playlist menus ---------- */
function songMenu(id, ctx, i) {
  const t = S.tracks.get(id);
  if (!t) return;
  const items = [
    { label: 'Play Next', icon: I.next1, fn: () => playNext(id) },
    { label: 'Play Last', icon: I.later, fn: () => playLater(id) },
    { label: 'Add to Playlist…', icon: I.addpl, fn: () => pickPlaylist([id]) },
    { label: 'Go to Album', icon: I.album, fn: () => { closeNP(); goFromAnywhere({ type: 'album', key: albumKey(t) }); } },
    { label: 'Go to Artist', icon: I.user, fn: () => { closeNP(); goFromAnywhere({ type: 'artist', key: artistOf(t) }); } },
    { label: 'Edit Info', icon: I.edit, fn: () => editTrack(id) },
  ];
  if (ctx && ctx.pl) items.push({ label: 'Remove from Playlist', icon: I.minus, danger: true, fn: () => removeFromPlaylist(ctx.pl, i) });
  items.push({ label: 'Delete from Library', icon: I.trash, danger: true, fn: () => confirmSheet(`Delete “${esc(t.title)}” from this device?`, 'Delete Song', () => deleteTracks([id])) });
  sheet(`<b>${esc(t.title)}</b>${esc(artistOf(t))}`, items);
}
function goFromAnywhere(view) {
  if (S.tab === 'search' || S.tab === 'playlists') S.tab = 'library';
  const top = S.stack[S.stack.length - 1];
  if (top && top.type === view.type && top.key === view.key) return render();
  go(view);
}

function pickPlaylist(ids) {
  const items = S.playlists.slice().sort((a, b) => cmp(a.name, b.name)).map((p) => ({ label: p.name, icon: I.list, fn: () => addToPlaylist(p.id, ids) }));
  items.unshift({ label: 'New Playlist…', icon: I.plus, fn: () => newPlaylist(ids) });
  sheet('Add to Playlist', items);
}
async function addToPlaylist(pid, ids) {
  const p = S.playlists.find((x) => x.id === pid);
  p.ids.push(...ids);
  await db.put('playlists', p);
  toast(`Added to “${p.name}”`);
  render(true);
}
function newPlaylist(ids = []) {
  modal(`<h3>New Playlist</h3><label>Name</label><input type="text" name="name" required maxlength="100" placeholder="My Playlist">
    <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary">Create</button></div>`,
  async (f) => {
    const name = f.name.value.trim();
    if (!name) return false;
    const p = { id: uid(), name, ids: ids.slice(), created: Date.now() };
    S.playlists.push(p);
    await db.put('playlists', p);
    toast(ids.length ? `Added to “${name}”` : 'Playlist created');
    if (S.tab === 'playlists' && !S.stack.length) render(); else render(true);
  });
}
function playlistMenu(pid) {
  const p = S.playlists.find((x) => x.id === pid);
  if (!p) return;
  sheet(`<b>${esc(p.name)}</b>`, [
    { label: 'Play Next', icon: I.next1, fn: () => p.ids.slice().reverse().forEach((id) => (S.qi < 0 ? playList(p.ids) : S.queue.splice(S.qi + 1, 0, id))) || toast('Playing next') },
    { label: 'Rename', icon: I.edit, fn: () => modal(`<h3>Rename Playlist</h3><label>Name</label><input type="text" name="name" required maxlength="100" value="${esc(p.name)}">
        <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary">Save</button></div>`,
      async (f) => { const n = f.name.value.trim(); if (!n) return false; p.name = n; await db.put('playlists', p); render(true); }) },
    { label: 'Delete Playlist', icon: I.trash, danger: true, fn: () => confirmSheet(`Delete “${esc(p.name)}”? The songs stay in your library.`, 'Delete Playlist', async () => {
      S.playlists = S.playlists.filter((x) => x.id !== pid);
      await db.del('playlists', pid);
      S.stack.pop(); render();
    }) },
  ]);
}
async function removeFromPlaylist(pid, i) {
  const p = S.playlists.find((x) => x.id === pid);
  if (!p) return;
  p.ids.splice(i, 1);
  await db.put('playlists', p);
  render(true);
}

async function deleteTracks(ids) {
  const set = new Set(ids);
  const cur = S.queue[S.qi];
  for (const id of ids) { await db.deleteTrack(id); S.tracks.delete(id); dropArt(id); }
  for (const p of S.playlists) {
    const before = p.ids.length;
    p.ids = p.ids.filter((id) => !set.has(id));
    if (p.ids.length !== before) await db.put('playlists', p);
  }
  if (S.orig) S.orig = S.orig.filter((id) => !set.has(id));
  if (set.has(cur)) {
    audio.pause(); audio.removeAttribute('src'); S.loadedId = null;
    const remaining = S.queue.slice(S.qi + 1).filter((id) => !set.has(id));
    S.queue = S.queue.filter((id) => !set.has(id));
    S.qi = remaining.length ? S.queue.indexOf(remaining[0]) : -1;
    if (S.qi < 0) S.queue = [];
    else loadIndex(S.qi, false);
  } else {
    S.queue = S.queue.filter((id) => !set.has(id));
    S.qi = cur ? S.queue.indexOf(cur) : -1;
  }
  toast(ids.length === 1 ? 'Song deleted' : `${ids.length} songs deleted`);
  updateNowPlaying(); saveState(); render(true);
}

function editTrack(id) {
  const t = S.tracks.get(id);
  let newArt = null;
  const f = (label, name, val, type = 'text') => `<label>${label}</label><input type="${type}" name="${name}" value="${esc(val)}" ${type === 'number' ? 'min="0" inputmode="numeric"' : ''}>`;
  modal(`<h3>Edit Info</h3>
    <div class="art-edit"><span id="editArt">${art(t, 'sm')}</span><button type="button" class="btn" id="chArt">Change Artwork</button></div>
    ${f('Title', 'title', t.title)}${f('Artist', 'artist', t.artist)}${f('Album', 'album', t.album)}${f('Album Artist', 'albumArtist', t.albumArtist)}${f('Genre', 'genre', t.genre)}
    <div class="two"><div>${f('Track #', 'track', t.track || '', 'number')}</div><div>${f('Year', 'year', t.year || '', 'number')}</div></div>
    <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary">Save</button></div>`,
  async (form) => {
    for (const k of ['title', 'artist', 'album', 'albumArtist', 'genre', 'year']) t[k] = form[k].value.trim();
    if (!t.title) t.title = 'Untitled';
    t.track = parseInt(form.track.value, 10) || 0;
    if (newArt) { t.artBuf = newArt.buf; t.artType = newArt.type; dropArt(id); }
    await db.put('tracks', t);
    toast('Saved');
    updateNowPlaying(); render(true);
  },
  (form) => {
    form.querySelector('#chArt').onclick = () => {
      const pick = $('#artPick');
      pick.value = '';
      pick.onchange = async () => {
        const file = pick.files[0];
        if (!file) return;
        newArt = { buf: await file.arrayBuffer(), type: file.type || 'image/jpeg' };
        const u = URL.createObjectURL(file);
        form.querySelector('#editArt').innerHTML = `<img class="art sm" src="${u}" alt="">`;
      };
      pick.click();
    };
  });
}

/* ---------- adding music ---------- */
function addMenu() {
  const items = [{ label: 'Choose Files', icon: I.file, fn: () => { $('#filePick').value = ''; $('#filePick').click(); } }];
  if (!isIOS && 'webkitdirectory' in $('#folderPick')) items.push({ label: 'Choose a Folder', icon: I.folder, fn: () => { $('#folderPick').value = ''; $('#folderPick').click(); } });
  items.push({ label: 'Download from a Link', icon: I.link, fn: urlModal });
  sheet(`<b>Add Music</b>MP3, M4A/AAC, FLAC, WAV${isIOS ? '' : ', OGG'} · saved on this device`, items);
}
function urlModal() {
  modal(`<h3>Download from a Link</h3><p>Paste a direct link to an audio file you have the rights to (for example, from your own cloud storage).</p>
    <label>Link</label><input type="url" name="url" required placeholder="https://…/song.mp3" inputmode="url" autocapitalize="off">
    <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary">Download</button></div>`,
  (f) => { importURL(f.url.value.trim()); });
}

function getDuration(blob) {
  return new Promise((resolve) => {
    const a = new Audio();
    const u = URL.createObjectURL(blob);
    const finish = (d) => { clearTimeout(timer); URL.revokeObjectURL(u); a.removeAttribute('src'); resolve(isFinite(d) ? d : 0); };
    const timer = setTimeout(() => finish(0), 8000);
    a.preload = 'metadata';
    a.onloadedmetadata = () => finish(a.duration);
    a.onerror = () => finish(0);
    a.src = u;
  });
}

let importing = false;
async function importFiles(fileList) {
  const files = [...fileList].filter((f) => (f.type && f.type.startsWith('audio/')) || AUDIO_RE.test(f.name));
  if (!files.length) { toast('No audio files found.'); return; }
  if (importing) { toast('Still adding the last batch…'); return; }
  importing = true;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  const existing = new Set([...S.tracks.values()].map((t) => t.srcName + '|' + t.size));
  let added = 0, skipped = 0, failed = 0, full = false;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    progress(files.length > 1 ? `Adding ${i + 1} of ${files.length}…` : 'Adding…');
    if (existing.has(f.name + '|' + f.size)) { skipped++; continue; }
    try {
      const buf = await f.arrayBuffer();
      const tags = parseTags(buf, f.name);
      const type = (f.type && f.type.startsWith('audio/') ? f.type : '') || guessType(f.name);
      const duration = await getDuration(new Blob([buf], { type }));
      const t = { id: uid(), ...tags, duration, srcName: f.name, size: f.size, type, added: Date.now() };
      await db.addTrack(t, { buf, type });
      S.tracks.set(t.id, t);
      existing.add(f.name + '|' + f.size);
      added++;
    } catch (e) {
      console.error('Import failed', f.name, e);
      if (e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message))) { full = true; break; }
      failed++;
    }
  }
  importing = false;
  progress(null);
  render(true);
  const parts = [];
  if (added) parts.push(`Added ${plural(added, 'song')}`);
  if (skipped) parts.push(`${skipped} already in your library`);
  if (failed) parts.push(`${failed} couldn't be read`);
  if (full) parts.push('your device storage is full');
  toast(parts.join(' · ') || 'Nothing added', 4000);
}
async function importURL(url) {
  progress('Downloading…');
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const blob = await r.blob();
    let name = '';
    const cd = r.headers.get('content-disposition');
    const m = cd && cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)/i);
    if (m) name = decodeURIComponent(m[1]);
    if (!name) { try { name = decodeURIComponent(new URL(r.url || url).pathname.split('/').pop()); } catch { /* ignore */ } }
    if (!name) name = 'Downloaded song';
    if (!AUDIO_RE.test(name)) {
      const ext = Object.keys(MIME).find((k) => MIME[k] === blob.type);
      if (ext) name += '.' + ext;
    }
    progress(null);
    await importFiles([new File([blob], name, { type: blob.type })]);
  } catch (e) {
    console.warn(e);
    progress(null);
    toast("Couldn't download that link. Some sites block downloads from other apps — save the file to your device first, then use Choose Files.", 6500);
  }
}

$('#filePick').addEventListener('change', (e) => importFiles(e.target.files));
$('#folderPick').addEventListener('change', (e) => importFiles(e.target.files));

// drag & drop on desktop
let dragDepth = 0;
addEventListener('dragenter', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { dragDepth++; $('#drop').hidden = false; } });
addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; $('#drop').hidden = true; } });
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => { e.preventDefault(); dragDepth = 0; $('#drop').hidden = true; if (e.dataTransfer.files.length) importFiles(e.dataTransfer.files); });

/* ---------- demo songs (generated tunes, so the app can be tried right away) ---------- */
function wavFromSamples(ch, rate) {
  const n = ch.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, ch[i])) * 0x7fff, true);
  return buf;
}
function demoArt(h1, h2, label) {
  const c = document.createElement('canvas'); c.width = c.height = 300;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 300, 300);
  gr.addColorStop(0, `hsl(${h1} 70% 55%)`); gr.addColorStop(1, `hsl(${h2} 60% 22%)`);
  g.fillStyle = gr; g.fillRect(0, 0, 300, 300);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(150, 150, 90, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 34px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(label, 150, 162);
  return new Promise((r) => c.toBlob((b) => b.arrayBuffer().then(r), 'image/png'));
}
async function loadDemo() {
  const rate = 22050;
  const songs = [
    { title: 'Velvet Hours', artist: 'Demo Band', album: 'Night Drive', genre: 'R&B', track: 1, notes: [57, 60, 64, 67, 64, 60], bpm: 84, h: [330, 270] },
    { title: 'Corner Light', artist: 'Demo Band', album: 'Night Drive', genre: 'R&B', track: 2, notes: [55, 59, 62, 66, 62, 59], bpm: 90, h: [330, 270] },
    { title: 'Block Party', artist: 'Sample Crew', album: 'Summer Tapes', genre: 'Hip-Hop', track: 1, notes: [48, 48, 51, 53, 51, 46], bpm: 96, h: [30, 350] },
    { title: 'Quiet Lake', artist: 'Test Trio', album: 'Still Water', genre: 'Jazz', track: 1, notes: [62, 65, 69, 72, 69, 67], bpm: 70, h: [190, 230] },
  ];
  progress('Making demo songs…');
  const arts = {};
  for (const sg of songs) {
    const beat = 60 / sg.bpm, len = Math.floor(rate * beat * 16), out = new Float32Array(len);
    for (let b = 0; b < 16; b++) {
      const f = 440 * 2 ** ((sg.notes[b % sg.notes.length] - 69) / 12), s0 = Math.floor(b * beat * rate), dur = Math.floor(beat * rate);
      for (let i = 0; i < dur && s0 + i < len; i++) {
        const t = i / rate, env = Math.exp(-3 * t / beat);
        out[s0 + i] += 0.25 * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t));
        if (b % 2 === 0) out[s0 + i] += 0.35 * Math.exp(-30 * t) * Math.sin(2 * Math.PI * 55 * t); // kick
      }
    }
    arts[sg.album] = arts[sg.album] || { buf: await demoArt(sg.h[0], sg.h[1], sg.album.split(' ')[0]) };
    const buf = wavFromSamples(out, rate);
    const t = { id: uid(), title: sg.title, artist: sg.artist, album: sg.album, albumArtist: '', genre: sg.genre, track: sg.track, disc: 0, year: '2026',
      artBuf: arts[sg.album].buf, artType: 'image/png', duration: len / rate, srcName: 'demo-' + sg.title, size: buf.byteLength, type: 'audio/wav', added: Date.now() };
    try { await db.addTrack(t, { buf, type: 'audio/wav' }); } catch (e) { console.warn(e); }
    S.tracks.set(t.id, t);
  }
  progress(null); render(); toast('Added 4 demo songs. Tap one to play.');
}

/* ---------- settings ---------- */
async function settings() {
  let used = 0, quota = 0, persisted = false;
  try { const est = await navigator.storage.estimate(); used = est.usage || 0; quota = est.quota || 0; } catch { /* ignore */ }
  try { persisted = await navigator.storage.persisted(); } catch { /* ignore */ }
  const mb = (b) => (b > 1e9 ? (b / 1e9).toFixed(2) + ' GB' : Math.round(b / 1e6) + ' MB');
  const total = [...S.tracks.values()].reduce((s, t) => s + (t.duration || 0), 0);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  modal(`<h3>Crate</h3>
    <div class="stat"><span>Songs</span><span>${S.tracks.size}</span></div>
    <div class="stat"><span>Playlists</span><span>${S.playlists.length}</span></div>
    <div class="stat"><span>Listening time</span><span>${fmtLong(total)}</span></div>
    <div class="stat"><span>Storage used</span><span>${mb(used)}${quota ? ' of ' + mb(quota) : ''}</span></div>
    <div class="stat"><span>Protected from cleanup</span><span>${persisted ? 'Yes' : 'No'}</span></div>
    ${persisted ? '' : `<button type="button" class="btn" id="persist">Keep My Music Safe</button>`}
    ${standalone ? '' : `<p>${isIOS ? 'Tip: tap Share → “Add to Home Screen” to install Crate like an app. On iPhone, music you add in Safari and in the Home Screen app are stored separately, so install first, then add music.' : 'Tip: use your browser’s “Install app” option to put Crate on your home screen.'}</p>`}
    <button type="button" class="btn danger" id="wipe">Delete All Music</button>
    <div class="actions" style="grid-template-columns:1fr"><button type="button" class="btn" data-close>Done</button></div>`,
  () => {},
  (form) => {
    const p = form.querySelector('#persist');
    if (p) p.onclick = async () => { const ok = await navigator.storage?.persist?.(); toast(ok ? 'Your music is protected from automatic cleanup' : 'Your browser decides this automatically — installing the app usually helps', 4000); closeSheet(); };
    form.querySelector('#wipe').onclick = () => confirmSheet('Delete every song and playlist from this device? This can’t be undone.', 'Delete Everything', async () => {
      audio.pause(); audio.removeAttribute('src');
      await db.clearAll();
      for (const id of artCache.keys()) dropArt(id);
      S.tracks.clear(); S.playlists = []; S.queue = []; S.qi = -1; S.orig = null; S.loadedId = null; S.stack = [];
      localStorage.removeItem('crate-state');
      updateNowPlaying(); render(); toast('Library cleared');
    });
  });
}

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  if (e.target.closest('#sheet')) return;
  const el = e.target.closest('[data-act]');
  if (!el) {
    const row = e.target.closest('.row.song');
    if (row) playList(S.listIds, +row.dataset.i);
    return;
  }
  const d = el.dataset;
  switch (d.act) {
    case 'tab':
      if (S.tab === d.k && !S.stack.length) { scrollTo({ top: 0, behavior: 'smooth' }); break; }
      S.tab = d.k; S.stack = []; render(); scrollTo(0, 0);
      if (d.k === 'search' && !isIOS) $('#q')?.focus();
      break;
    case 'lib': S.libTab = d.k; localStorage.setItem('crate-libtab', d.k); render(); break;
    case 'open': e.preventDefault(); if (!$('#np').hidden) closeNP(); goFromAnywhere({ type: d.type, key: d.key }); break;
    case 'back': S.stack.pop(); render(); break;
    case 'more': e.stopPropagation(); songMenu(d.id, el.closest('#np') ? null : S.listCtx, +d.i); break;
    case 'playall': playList(S.listIds, 0); if (S.shuffle) setShuffle(false); break;
    case 'shuffleall': playList(S.listIds, 0, true); break;
    case 'add': addMenu(); break;
    case 'demo': loadDemo(); break;
    case 'settings': settings(); break;
    case 'newpl': newPlaylist(); break;
    case 'plmenu': playlistMenu(d.key); break;
    case 'toggle': toggle(); break;
    case 'next': next(); break;
    case 'prev': prev(); break;
    case 'shuffle': setShuffle(!S.shuffle); break;
    case 'repeat': cycleRepeat(); break;
    case 'np-open': openNP(); break;
    case 'np-close': closeNP(); break;
    case 'jump': if (!e.target.closest('[data-act="qremove"]')) loadIndex(+d.i, true); break;
    case 'qremove': {
      e.stopPropagation();
      const i = +d.i;
      S.queue.splice(i, 1);
      updateNowPlaying(); saveState();
      break;
    }
    case 'clearq': S.queue = S.queue.slice(0, S.qi + 1); S.orig = S.queue.slice(); updateNowPlaying(); saveState(); break;
  }
});
$('#mini').addEventListener('click', (e) => { if (!e.target.closest('button')) openNP(); });
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { S.query = e.target.value; $('#results').innerHTML = searchResults(); markPlaying(); }
});
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea')) return;
  if (e.key === ' ') { e.preventDefault(); toggle(); }
  else if (e.key === 'ArrowRight' && e.shiftKey) next();
  else if (e.key === 'ArrowLeft' && e.shiftKey) prev();
  else if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); else if (!$('#np').hidden) closeNP(); }
});

/* ---------- persistence ---------- */
function saveState() {
  try {
    localStorage.setItem('crate-state', JSON.stringify({
      queue: S.queue, qi: S.qi, orig: S.orig, shuffle: S.shuffle, repeat: S.repeat, time: audio.currentTime || 0,
    }));
  } catch { /* storage full or private mode */ }
}
addEventListener('pagehide', saveState);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveState(); });

async function init() {
  // fill static icons
  $('#back').innerHTML = I.back;
  $('#settingsBtn').innerHTML = I.gear;
  $('#addBtn').innerHTML = I.plus;
  $('#miniNext').innerHTML = I.next;
  document.querySelectorAll('[data-icon]').forEach((s) => { s.outerHTML = I[s.dataset.icon]; });
  const vol = parseFloat(localStorage.getItem('crate-vol'));
  if (vol >= 0 && vol <= 1) audio.volume = vol;
  S.libTab = localStorage.getItem('crate-libtab') || 'songs';

  try {
    const [tracks, pls] = await Promise.all([db.getAll('tracks'), db.getAll('playlists')]);
    for (const t of tracks) S.tracks.set(t.id, t);
    S.playlists = pls.map((p) => ({ ...p, ids: p.ids.filter((id) => S.tracks.has(id)) }));
  } catch (e) {
    console.error(e);
    toast("Couldn't open your library. Private browsing can block storage.", 6000);
  }

  try {
    const st = JSON.parse(localStorage.getItem('crate-state') || 'null');
    if (st && Array.isArray(st.queue)) {
      const cur = st.queue[st.qi];
      S.queue = st.queue.filter((id) => S.tracks.has(id));
      S.orig = Array.isArray(st.orig) ? st.orig.filter((id) => S.tracks.has(id)) : null;
      S.shuffle = !!st.shuffle;
      S.repeat = ['off', 'all', 'one'].includes(st.repeat) ? st.repeat : 'off';
      S.qi = S.queue.indexOf(cur);
      if (S.qi >= 0) await loadIndex(S.qi, false, st.time || 0);
    }
  } catch (e) { console.warn(e); }

  render();
  updateNowPlaying();

  try {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch((e) => console.warn('SW failed', e));
    }
  } catch { /* not allowed here (e.g. embedded preview) */ }
}
init();

// exposed for automated tests
window.__crate = { S, audio, importFiles };
