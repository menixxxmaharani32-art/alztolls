// BACKEND INTI: database, sesi login, dan fungsi yang dipakai bersama.
const express = require('express');
const crypto = require('crypto');
const tampilan = require('./tampilan');

const getCap = async () => { const c = (await kvGet('captcha', null)) || {}; return { site: c.site || '', secret: c.secret ? decPw(c.secret) : '', off: !!c.off }; };
async function gatePage() {
  const [cfg, cap] = await Promise.all([getCfg(), getCap()]);
  return tampilan.gerbang(cfg, cap);
}
function sniff(b) {
  if (b.length < 12) return null;
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'image/png';
  if (b.toString('ascii', 0, 3) === 'GIF') return 'image/gif';
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (b.toString('ascii', 4, 12) === 'ftypavif') return 'image/avif';
  return null;
}
const MEME_FONTS = ['Anton', 'Archivo Black', 'Oswald', 'Comic Neue', 'Impact', 'Arial Black'];
const hesc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// --- Penyimpanan ---
const SB_URL = () => String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const SB_KEY = () => String(process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || '').trim();
const hasDb = () => !!(SB_URL() && SB_KEY());
const MEM = { kv: new Map(), img: new Map() };
async function sb(path, opt = {}) {
  const r = await fetch(SB_URL() + '/rest/v1/' + path, { ...opt, headers: { apikey: SB_KEY(), Authorization: 'Bearer ' + SB_KEY(), 'Content-Type': 'application/json', ...(opt.headers || {}) }, signal: AbortSignal.timeout(9000) });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
  if (!r.ok) throw new Error((d && (d.message || d.hint)) || 'Supabase kode ' + r.status);
  return d;
}
const kvGet = async (k, def) => {
  if (!hasDb()) return MEM.kv.has(k) ? MEM.kv.get(k) : def;
  const d = await sb('alz_kv?k=eq.' + encodeURIComponent(k) + '&select=v');
  return d && d[0] && d[0].v != null ? d[0].v : def;
};
const kvSet = async (k, v) => {
  if (!hasDb()) { MEM.kv.set(k, v); return; }
  await sb('alz_kv?on_conflict=k', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ k, v, updated_at: new Date().toISOString() }) });
};
const imgGet = async id => {
  if (!hasDb()) return MEM.img.get(id) || null;
  const d = await sb('alz_img?id=eq.' + encodeURIComponent(id) + '&select=mime,data');
  return d && d[0] ? d[0] : null;
};
const imgPut = async (id, mime, data) => {
  if (!hasDb()) { MEM.img.set(id, { mime, data }); return; }
  await sb('alz_img', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ id, mime, data }) });
};
const imgDel = async ids => {
  ids = ids.filter(x => /^[a-f0-9]{16}$/.test(x));
  if (!ids.length) return;
  if (!hasDb()) { ids.forEach(i => MEM.img.delete(i)); return; }
  await sb('alz_img?id=in.(' + ids.join(',') + ')', { method: 'DELETE' });
};
// --- Pembersihan data (apa pun dari peramban dianggap tidak tepercaya) ---
const rid = () => crypto.randomBytes(8).toString('hex');
const isId = v => typeof v === 'string' && /^[a-f0-9]{16}$/.test(v);
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const num = (v, a, b, d) => { v = +v; return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
const hex6 = (v, d) => (/^#[0-9a-fA-F]{6}$/.test(String(v)) ? String(v).toLowerCase() : d);
const cleanMemes = list => (Array.isArray(list) ? list : []).slice(0, 60).filter(m => m && isId(m.id)).map(m => ({
  id: m.id, name: txt(m.name, 60) || 'Template', active: m.active !== false,
  font: MEME_FONTS.includes(m.font) ? m.font : 'Anton', size: num(m.size, 3, 20, 9),
  color: hex6(m.color, '#ffffff'), stroke: hex6(m.stroke, '#000000'), sw: num(m.sw, 0, 25, 12),
  upper: m.upper !== false, topY: num(m.topY, 0, 60, 3), botY: num(m.botY, 0, 60, 3),
}));
const VIP_DEF = { plans: [], methods: [] };
const cleanVip = v => {
  v = v && typeof v === 'object' ? v : {};
  const plans = (Array.isArray(v.plans) ? v.plans : []).slice(0, 30).map(p => ({
    id: isId(p && p.id) ? p.id : rid(), name: txt(p && p.name, 40) || 'Paket', price: Math.round(num(p && p.price, 0, 1e9, 0)),
    perm: !!(p && p.perm), days: p && p.perm ? 36500 : Math.round(num(p && p.days, 1, 3650, 30)), note: txt(p && p.note, 120), active: !(p && p.active === false),
  }));
  const methods = (Array.isArray(v.methods) ? v.methods : []).slice(0, 30).map(m => {
    const kind = ['bank', 'ewallet', 'qris'].includes(m && m.kind) ? m.kind : 'bank';
    return {
      id: isId(m && m.id) ? m.id : rid(), kind, name: txt(m && m.name, 40) || 'Metode', account: txt(m && m.account, 60), holder: txt(m && m.holder, 60),
      note: txt(m && m.note, 160), qris: kind === 'qris' && isId(m && m.qris) ? m.qris : null, active: !(m && m.active === false),
    };
  });
  return { plans, methods };
};
// --- Sesi: cookie bertanda tangan HMAC, HttpOnly, berlaku 12 jam ---
const admOn = () => !!(process.env.ADMIN_USER && process.env.ADMIN_PASS);
const admSecret = () => process.env.ADMIN_SECRET || crypto.createHash('sha256').update('alz|' + (process.env.ADMIN_USER || '') + '|' + (process.env.ADMIN_PASS || '')).digest('hex');
const sign = s => crypto.createHmac('sha256', admSecret()).update(s).digest('hex');
const safeEq = (a, b) => crypto.timingSafeEqual(crypto.createHash('sha256').update(String(a)).digest(), crypto.createHash('sha256').update(String(b)).digest());
const cookieOf = req => { const m = /(?:^|;\s*)alz_adm=([^;]+)/.exec(req.headers.cookie || ''); return m ? m[1] : ''; };
const authed = req => {
  if (!admOn()) return false;
  const t = cookieOf(req), i = t.indexOf('.');
  if (i < 1) return false;
  const exp = +t.slice(0, i);
  return exp > Date.now() && safeEq(t.slice(i + 1), sign('adm:' + exp));
};
// Studio Admin: sesi admin yang sah + header X-Alz (hanya dikirim halaman /admin/studio) = tanpa batas harian, tanpa watermark, tetap bisa dipakai saat fitur 'perbaikan'. Beranda biasa tetap memakai batas normal.
const studio = req => authed(req) && req.headers['x-alz'] === '1';
const isHttps = req => req.secure || String(req.headers['x-forwarded-proto'] || '').split(',')[0] === 'https';
const secHdr = res => { res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex, nofollow'); res.setHeader('X-Frame-Options', 'DENY'); res.setHeader('Referrer-Policy', 'no-referrer'); };
const ipOf = req => String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim() || 'x';
const fail = (res, e) => res.status(500).json({ ok: false, error: String((e && e.message) || e) });
// --- Foto profil (pengganti huruf A di logo) ---
let LOGO_C = { t: 0, id: null };
async function logoId(fresh) {
  if (!fresh && Date.now() - LOGO_C.t < 15000) return LOGO_C.id;
  try { const l = await kvGet('logo', null); LOGO_C = { t: Date.now(), id: l && isId(l.id) ? l.id : null }; }
  catch (e) { if (fresh) throw e; LOGO_C.t = Date.now() - 10000; }
  return LOGO_C.id;
}
const MARK_RE = /<span class="mark"><svg[\s\S]*?<\/svg><\/span>/;
async function withLogo(h) {
  const id = await logoId();
  if (!id) return h;
  return h.replace(MARK_RE, () => '<span class="mark" style="background:none;padding:0;overflow:hidden;border-radius:50%;box-shadow:0 0 0 2px var(--ac)"><img src="/mi/' + id + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></span>');
}
// ===== VIP: pesanan, akun acak, login, dan batas pemakaian gratis =====
const LIM_DEF = { jj: 2, lain: 2 }; // bawaan jatah gratis per hari PER KATEGORI, dipakai bersama semua fitur di kategori itu (reset 00:00 WIB), bisa diubah dari dasbor admin
const FEATS = [
  { id: 'tanyaustaz', n: 'Ustad Meme', c: 'jj' }, { id: 'wmp', n: 'Windows Media Player', c: 'jj' }, { id: 'teksputih', n: 'Foto Background Putih', c: 'jj' },
  { id: 'teksputihvideo', n: 'Video Background Putih', c: 'jj' }, { id: 'chatwa', n: 'Fake Chat WA', c: 'jj' }, { id: 'chatwa2', n: 'Fake Chat WA V2', c: 'jj' }, { id: 'chatwaprofil', n: 'Fake Notif WA', c: 'jj' }, { id: 'lobbyml', n: 'Fake Loby ML', c: 'jj' }, { id: 'lobiff', n: 'Fake Loby FF', c: 'jj' }, { id: 'gameplayml', n: 'Fake Gameplay ML', c: 'jj' },
  { id: 'stiker', n: 'Brat Stiker WA', c: 'lain' }, { id: 'mp4mp3', n: 'MP4 ke MP3', c: 'lain' }, { id: 'qrisjb', n: 'QRIS JB', c: 'lain' }, { id: 'logojb', n: 'Logo JB', c: 'lain' }, { id: 'ssxml', n: 'SS ke XML', c: 'lain' }, { id: 'lirik', n: 'Lirik Lagu Tema Coding', c: 'lain' },
];
const FEAT_IDS = new Set(FEATS.map(f => f.id));
const LIMF = FEATS; // fitur yang punya batas harian sendiri-sendiri
const featName = id => (CFG_C.v && CFG_C.v.nm && CFG_C.v.nm[id]) || (FEATS.find(f => f.id === id) || {}).n || id;
let STAT_ERR = null; // error terakhir saat menyimpan statistik (ditampilkan di dasbor admin)
const statErr = e => { STAT_ERR = { t: Date.now(), m: String((e && e.message) || e).slice(0, 200) }; console.error('stat:', STAT_ERR.m); };
const CATN = { jj: 'Bahan JJ', lain: 'Lainnya' };
const limText = (g, fid) => g.isVip ? 'Batas harian VIP untuk ' + CATN[g.cat] + ' (' + g.lim + 'x per hari) sudah habis. Reset pukul 00:00 WIB.' : limMsg(CATN[g.cat] || featName(fid), g.lim);
const limMsg = (name, n) => n > 0 ? 'Jatah gratis ' + name + ' ' + n + 'x per hari sudah habis (dipakai bersama semua fitur ' + name + '). Reset pukul 00:00 WIB. Daftar VIP untuk unlimited.' : 'Pemakaian gratis ' + name + ' sedang ditutup. Daftar VIP untuk memakainya.';
const cleanCfg = v => {
  v = v && typeof v === 'object' ? v : {};
  const lim = {}; for (const k of ['jj', 'lain']) lim[k] = Math.round(num(v.cl && v.cl[k], 0, 9999, LIM_DEF[k]));
  const fl = {}; LIMF.forEach(f => { fl[f.id] = lim[f.c]; }); // tiap fitur ikut jatah kategorinya
  const off = [...new Set((Array.isArray(v.off) ? v.off : []).filter(x => FEAT_IDS.has(x)))];
  const nm = {}; FEATS.forEach(f => { const x = txt(v.nm && v.nm[f.id], 40); if (x && x !== f.n) nm[f.id] = x; });
  let wa = String(v.wa == null ? '' : v.wa).replace(/\D/g, ''); if (wa[0] === '0') wa = '62' + wa.slice(1); if (wa.length < 8 || wa.length > 15) wa = '';
  let ch = txt(v.ch, 300).replace(/\s+/g, ''); if (ch && !/^https?:\/\//i.test(ch) && /^(www\.)?(chat\.)?whatsapp\.com\//i.test(ch)) ch = 'https://' + ch; if (!/^https?:\/\//i.test(ch)) ch = '';
  return { lim, cl: lim, fl, off, nm, wa, ch, tr: v.tr !== false };
};
let CFG_C = { t: 0, v: null };
async function getCfg(fresh) {
  if (!fresh && CFG_C.v && Date.now() - CFG_C.t < 8000) return CFG_C.v;
  try { const v = cleanCfg(await kvGet('cfg', null)); CFG_C = { t: Date.now(), v }; return v; }
  catch (e) { if (fresh) throw e; return CFG_C.v || cleanCfg(null); }
}
const cookieGet = (req, n) => { const m = new RegExp('(?:^|;\\s*)' + n + '=([^;]+)').exec(req.headers.cookie || ''); return m ? m[1] : ''; };
const ckPut = (req, n, v, age) => n + '=' + v + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + age + (isHttps(req) ? '; Secure' : '');
const dayKey = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const encKey = () => crypto.createHash('sha256').update('pw|' + admSecret()).digest();
const encPw = t => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', encKey(), iv); const b = Buffer.concat([c.update(String(t), 'utf8'), c.final()]); return [iv, c.getAuthTag(), b].map(x => x.toString('base64')).join('.'); };
const decPw = s => { try { const [iv, tag, b] = String(s).split('.').map(x => Buffer.from(x, 'base64')); const d = crypto.createDecipheriv('aes-256-gcm', encKey(), iv); d.setAuthTag(tag); return Buffer.concat([d.update(b), d.final()]).toString('utf8'); } catch (e) { return ''; } };
const randStr = (n, al) => { let o = ''; const b = crypto.randomBytes(n); for (let i = 0; i < n; i++) o += al[b[i] % al.length]; return o; };
function didOf(req, res) {
  let d = cookieGet(req, 'alz_did');
  if (!/^[a-f0-9]{24}$/.test(d)) { d = crypto.randomBytes(12).toString('hex'); res.append('Set-Cookie', ckPut(req, 'alz_did', d, 31536000)); }
  return d;
}
const vipTok = (id, exp) => id + '.' + exp + '.' + sign('vip:' + id + ':' + exp);
async function vipOf(req) {
  const t = cookieGet(req, 'alz_v').split('.');
  if (t.length !== 3 || !isId(t[0])) return null;
  const exp = +t[1];
  if (!(exp > Date.now()) || !safeEq(t[2], sign('vip:' + t[0] + ':' + exp))) return null;
  const u = (await kvGet('vipusers', [])).find(x => x.id === t[0]);
  return u && u.expiresAt && u.expiresAt > Date.now() && u.dev && u.dev === cookieGet(req, 'alz_did') ? u : null;
}
// ===== Pantauan: riwayat pemakaian (teks/tautan), panduan bukti transfer =====
const GUIDE_DEF = '1. Nominal transfer harus sama persis dengan total pesanan.\n2. Tanggal, jam, dan status berhasil terlihat jelas.\n3. Nama atau nomor tujuan pembayaran ikut terlihat.\n4. Foto utuh, tidak terpotong, tidak buram, dan tidak diedit.\n5. Satu foto untuk satu pesanan, lalu isi nomor WhatsApp yang aktif.';
const cleanGuide = v => {
  v = v && typeof v === 'object' ? v : {};
  const imgs = (Array.isArray(v.imgs) ? v.imgs : []).slice(0, 4).filter(x => x && isId(x.id)).map(x => ({ id: x.id, cap: txt(x.cap, 80) }));
  const text = String(v.text == null ? GUIDE_DEF : v.text).replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, 900);
  return { text, imgs, on: v.on !== false };
};
// ===== Free Trial 7 hari: syarat follow saluran + simpan kontak admin, bukti 2 foto, admin menyetujui =====
const TRIAL_DAYS = 7;
// HTML beranda lengkap dengan logo (dipakai oleh / dan /admin/studio)
async function homeHtml() {
  return await withLogo(tampilan.home);
}
// Dipakai backend-admin.js untuk memperbarui cache
const setLogo = id => { LOGO_C = { t: Date.now(), id: id || null }; };
const setCfg = v => { CFG_C = { t: Date.now(), v }; };
const getStatErr = () => STAT_ERR;
// HTML beranda (dipakai oleh / dan /admin/studio)

module.exports = {
  getCap, gatePage, sniff, MEME_FONTS, hesc, SB_URL, SB_KEY, hasDb, MEM, sb, kvGet, kvSet, imgGet, imgPut, imgDel, rid, isId, txt, num, hex6, cleanMemes, VIP_DEF, cleanVip, admOn, admSecret, sign, safeEq, cookieOf, authed, studio, isHttps, secHdr, ipOf, fail, LOGO_C, logoId, MARK_RE, withLogo, LIM_DEF, FEATS, FEAT_IDS, LIMF, featName, STAT_ERR, statErr, CATN, limText, limMsg, cleanCfg, CFG_C, getCfg, cookieGet, ckPut, dayKey, encKey, encPw, decPw, randStr, didOf, vipTok, vipOf, GUIDE_DEF, cleanGuide, TRIAL_DAYS, homeHtml, setLogo, setCfg, getStatErr,
};
