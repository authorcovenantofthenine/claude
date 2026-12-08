// Reads song info (title, artist, album, genre, track #, year, cover art)
// from MP3 (ID3v1/v2.2/v2.3/v2.4), M4A/AAC/ALAC (MP4 atoms) and FLAC files.

const GENRES = ['Blues','Classic Rock','Country','Dance','Disco','Funk','Grunge','Hip-Hop','Jazz','Metal','New Age','Oldies','Other','Pop','R&B','Rap','Reggae','Rock','Techno','Industrial','Alternative','Ska','Death Metal','Pranks','Soundtrack','Euro-Techno','Ambient','Trip-Hop','Vocal','Jazz+Funk','Fusion','Trance','Classical','Instrumental','Acid','House','Game','Sound Clip','Gospel','Noise','Alternative Rock','Bass','Soul','Punk','Space','Meditative','Instrumental Pop','Instrumental Rock','Ethnic','Gothic','Darkwave','Techno-Industrial','Electronic','Pop-Folk','Eurodance','Dream','Southern Rock','Comedy','Cult','Gangsta','Top 40','Christian Rap','Pop/Funk','Jungle','Native American','Cabaret','New Wave','Psychedelic','Rave','Showtunes','Trailer','Lo-Fi','Tribal','Acid Punk','Acid Jazz','Polka','Retro','Musical','Rock & Roll','Hard Rock'];

const str = (u8, p, n) => { let s = ''; for (let i = 0; i < n && p + i < u8.length; i++) s += String.fromCharCode(u8[p + i]); return s; };
const be32 = (u8, p) => ((u8[p] << 24) | (u8[p + 1] << 16) | (u8[p + 2] << 8) | u8[p + 3]) >>> 0;
const le32 = (u8, p) => (u8[p] | (u8[p + 1] << 8) | (u8[p + 2] << 16) | (u8[p + 3] << 24)) >>> 0;
const syncsafe = (u8, p) => ((u8[p] & 0x7f) << 21) | ((u8[p + 1] & 0x7f) << 14) | ((u8[p + 2] & 0x7f) << 7) | (u8[p + 3] & 0x7f);
const utf8 = (b) => new TextDecoder('utf-8').decode(b);

function decode(b, enc) {
  try {
    if (enc === 0) return new TextDecoder('windows-1252').decode(b);
    if (enc === 3) return utf8(b);
    if (enc === 2) return new TextDecoder('utf-16be').decode(b);
    if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b.subarray(2));
    if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b.subarray(2));
    return new TextDecoder('utf-16le').decode(b);
  } catch { return ''; }
}

function sniff(data, fallback) {
  if (data[0] === 0xff && data[1] === 0xd8) return 'image/jpeg';
  if (data[0] === 0x89 && data[1] === 0x50) return 'image/png';
  if (str(data, 0, 4) === 'RIFF' && str(data, 8, 4) === 'WEBP') return 'image/webp';
  if (str(data, 0, 3) === 'GIF') return 'image/gif';
  return fallback || 'image/jpeg';
}

function unsync(b) {
  const out = new Uint8Array(b.length);
  let j = 0;
  for (let i = 0; i < b.length; i++) {
    out[j++] = b[i];
    if (b[i] === 0xff && b[i + 1] === 0x00) i++;
  }
  return out.subarray(0, j);
}

function id3v2(u8) {
  const ver = u8[3], flags = u8[5];
  const size = syncsafe(u8, 6);
  let data = u8.subarray(0, Math.min(10 + size, u8.length));
  if ((flags & 0x80) && ver < 4) data = unsync(data);
  const end = data.length;
  let p = 10;
  if (flags & 0x40) p += ver === 3 ? be32(data, 10) + 4 : syncsafe(data, 10);
  const out = {};
  let bestPic = null;
  const idLen = ver === 2 ? 3 : 4, hdr = ver === 2 ? 6 : 10;
  while (p + hdr <= end) {
    const id = str(data, p, idLen);
    if (!/^[A-Z0-9]+$/.test(id)) break;
    const fsize = ver === 2 ? (data[p + 3] << 16) | (data[p + 4] << 8) | data[p + 5]
      : ver === 4 ? syncsafe(data, p + 4) : be32(data, p + 4);
    const fflags = ver === 2 ? 0 : data[p + 9];
    let fd = data.subarray(p + hdr, p + hdr + fsize);
    p += hdr + fsize;
    if (!fsize) continue;
    if (ver === 4 && (fflags & 0x01)) fd = fd.subarray(4);
    if (ver === 4 && (fflags & 0x02)) fd = unsync(fd);
    const text = () => decode(fd.subarray(1), fd[0]).split('\0').map((s) => s.trim()).filter(Boolean)[0] || '';
    switch (id) {
      case 'TIT2': case 'TT2': out.title = text(); break;
      case 'TPE1': case 'TP1': out.artist = text(); break;
      case 'TALB': case 'TAL': out.album = text(); break;
      case 'TPE2': case 'TP2': out.albumArtist = text(); break;
      case 'TCON': case 'TCO': out.genre = text(); break;
      case 'TRCK': case 'TRK': out.track = parseInt(text(), 10) || 0; break;
      case 'TPOS': case 'TPA': out.disc = parseInt(text(), 10) || 0; break;
      case 'TYER': case 'TYE': case 'TDRC': out.year = text().slice(0, 4); break;
      case 'APIC': case 'PIC': {
        const pic = apic(fd, ver === 2);
        if (pic && (!bestPic || (pic.picType === 3 && bestPic.picType !== 3))) bestPic = pic;
        break;
      }
    }
  }
  if (bestPic) { out.artBuf = bestPic.data.slice().buffer; out.artType = bestPic.type; }
  return out;
}

function apic(fd, v22) {
  const enc = fd[0];
  let p, mime = '';
  if (v22) { p = 4; } else {
    const z = fd.indexOf(0, 1);
    if (z < 0) return null;
    mime = str(fd, 1, z - 1);
    p = z + 1;
  }
  const picType = fd[p++];
  if (enc === 1 || enc === 2) { while (p + 1 < fd.length && !(fd[p] === 0 && fd[p + 1] === 0)) p += 2; p += 2; }
  else { while (p < fd.length && fd[p] !== 0) p++; p++; }
  const data = fd.subarray(p);
  if (data.length < 16) return null;
  return { data, picType, type: sniff(data, mime.includes('/') ? mime : null) };
}

function id3v1(u8) {
  const o = u8.length - 128;
  const t = (p, n) => new TextDecoder('windows-1252').decode(u8.subarray(o + p, o + p + n)).replace(/\0.*$/s, '').trim();
  const out = { title: t(3, 30), artist: t(33, 30), album: t(63, 30), year: t(93, 4) };
  if (u8[o + 125] === 0 && u8[o + 126]) out.track = u8[o + 126];
  if (GENRES[u8[o + 127]]) out.genre = GENRES[u8[o + 127]];
  return out;
}

function mp4(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const out = {};
  const atoms = (start, end, cb) => {
    let p = start;
    while (p + 8 <= end) {
      let size = dv.getUint32(p), hdr = 8;
      const type = str(u8, p + 4, 4);
      if (size === 1) { size = Number(dv.getBigUint64(p + 8)); hdr = 16; } else if (size === 0) size = end - p;
      if (size < hdr) return;
      if (cb(type, p + hdr, Math.min(p + size, end)) === false) return;
      p += size;
    }
  };
  const child = (s, e, name) => { let r = null; atoms(s, e, (t, a, b) => { if (t === name) { r = [a, b]; return false; } }); return r; };
  const moov = child(0, u8.length, 'moov');
  if (!moov) return out;
  const udta = child(moov[0], moov[1], 'udta');
  const meta = (udta && child(udta[0], udta[1], 'meta')) || child(moov[0], moov[1], 'meta');
  if (!meta) return out;
  let ms = meta[0];
  if (str(u8, ms + 4, 4) !== 'hdlr') ms += 4; // full box: skip version/flags
  const ilst = child(ms, meta[1], 'ilst');
  if (!ilst) return out;
  atoms(ilst[0], ilst[1], (type, s, e) => {
    const d = child(s, e, 'data');
    if (!d) return;
    const kind = dv.getUint32(d[0]) & 0xffffff;
    const payload = u8.subarray(d[0] + 8, d[1]);
    const txt = () => utf8(payload).trim();
    switch (type) {
      case '©nam': out.title = txt(); break;
      case '©ART': out.artist = txt(); break;
      case '©alb': out.album = txt(); break;
      case 'aART': out.albumArtist = txt(); break;
      case '©gen': out.genre = txt(); break;
      case 'gnre': if (payload.length >= 2) out.genre = GENRES[((payload[0] << 8) | payload[1]) - 1] || ''; break;
      case 'trkn': if (payload.length >= 4) out.track = (payload[2] << 8) | payload[3]; break;
      case 'disk': if (payload.length >= 4) out.disc = (payload[2] << 8) | payload[3]; break;
      case '©day': out.year = txt().slice(0, 4); break;
      case 'covr':
        if (!out.artBuf && payload.length > 16) {
          out.artBuf = payload.slice().buffer;
          out.artType = sniff(payload, kind === 14 ? 'image/png' : 'image/jpeg');
        }
        break;
    }
  });
  return out;
}

function flac(u8) {
  const out = {};
  let p = 4;
  while (p + 4 <= u8.length) {
    const h = u8[p], len = (u8[p + 1] << 16) | (u8[p + 2] << 8) | u8[p + 3];
    const s = p + 4, e = Math.min(s + len, u8.length);
    const b = u8.subarray(s, e);
    if ((h & 0x7f) === 4) {
      let q = 4 + le32(b, 0);
      const n = le32(b, q); q += 4;
      for (let i = 0; i < n && q + 4 <= b.length; i++) {
        const l = le32(b, q); q += 4;
        const kv = utf8(b.subarray(q, q + l)); q += l;
        const eq = kv.indexOf('=');
        const k = kv.slice(0, eq).toUpperCase(), v = kv.slice(eq + 1).trim();
        if (k === 'TITLE') out.title = v;
        else if (k === 'ARTIST' && !out.artist) out.artist = v;
        else if (k === 'ALBUM') out.album = v;
        else if (k === 'ALBUMARTIST' || k === 'ALBUM ARTIST') out.albumArtist = v;
        else if (k === 'GENRE' && !out.genre) out.genre = v;
        else if (k === 'TRACKNUMBER') out.track = parseInt(v, 10) || 0;
        else if (k === 'DISCNUMBER') out.disc = parseInt(v, 10) || 0;
        else if (k === 'DATE' || k === 'YEAR') out.year = v.slice(0, 4);
      }
    } else if ((h & 0x7f) === 6 && !out.artBuf) {
      let q = 4;
      const ml = be32(b, q); q += 4;
      const mime = str(b, q, ml); q += ml;
      const dl = be32(b, q); q += 4 + dl + 16;
      const n = be32(b, q); q += 4;
      const data = b.subarray(q, q + n);
      if (data.length > 16) { out.artBuf = data.slice().buffer; out.artType = sniff(data, mime); }
    }
    p = s + len;
    if (h & 0x80) break;
  }
  return out;
}

function cleanGenre(g) {
  if (!g) return '';
  const m = g.match(/^\((\d+)\)(.*)$/) || g.match(/^(\d+)()$/);
  if (m) return m[2].trim() || GENRES[+m[1]] || '';
  return g;
}

export function parseTags(buf, filename = '') {
  const u8 = new Uint8Array(buf);
  let t = {};
  try {
    if (str(u8, 0, 3) === 'ID3') {
      t = id3v2(u8);
      const after = 10 + syncsafe(u8, 6);
      if (str(u8, after, 4) === 'fLaC') t = { ...t, ...strip(flac(u8.subarray(after))) };
    } else if (str(u8, 4, 4) === 'ftyp') t = mp4(u8);
    else if (str(u8, 0, 4) === 'fLaC') t = flac(u8);
  } catch (e) { console.warn('Tag read failed', filename, e); }
  try {
    if (u8.length > 128 && str(u8, u8.length - 128, 3) === 'TAG') t = { ...strip(id3v1(u8)), ...strip(t) };
  } catch { /* ignore */ }

  // Fall back to the file name: "Artist - Title.mp3" or "01 Title.mp3"
  const base = filename.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim();
  if (!t.title) {
    const m = base.match(/^(?:\d+[\s.\-]+)?(.+?)\s+-\s+(.+)$/);
    if (m && !/^\d+$/.test(m[1])) { t.title = m[2]; if (!t.artist) t.artist = m[1]; }
    else t.title = base.replace(/^\d+[\s.\-]+/, '') || base || 'Untitled';
  }
  t.genre = cleanGenre(t.genre);
  return {
    title: t.title, artist: t.artist || '', album: t.album || '', albumArtist: t.albumArtist || '',
    genre: t.genre || '', track: t.track || 0, disc: t.disc || 0, year: t.year || '',
    artBuf: t.artBuf || null, artType: t.artType || null,
  };
}

function strip(o) {
  const r = {};
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '' && v !== 0) r[k] = v;
  return r;
}
