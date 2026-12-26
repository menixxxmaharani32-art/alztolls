// BACKEND FITUR: login pengunjung, batas pemakaian, VIP/trial, meme, video, foto.
const express = require('express');
const crypto = require('crypto');
const aset = require('./aset');
const {
  getCap, sniff, hasDb, MEM, sb, kvGet, kvSet, imgGet, imgPut, imgDel, rid, isId, txt, cleanMemes, VIP_DEF, cleanVip, safeEq, studio, ipOf, fail, FEATS, FEAT_IDS, LIMF, statErr, limText, getCfg, ckPut, dayKey, decPw, didOf, vipTok, vipOf, cleanGuide, homeHtml,
} = require('./backend-inti');

module.exports = app => {
const TRIAL_RATE = new Map();
app.get('/keluar', (req, res) => { res.append('Set-Cookie', ckPut(req, 'alz_v', '', 0)); res.redirect('/'); });
// ===== VIDEO INTRO (tertanam di file ini, tidak perlu folder tambahan) =====
const INTRO_B64 = require('./intro-video');
let INTRO_BUF = null;
app.get('/intro.mp4', (req, res) => {
  if (!INTRO_BUF) INTRO_BUF = Buffer.from(INTRO_B64, 'base64');
  const buf = INTRO_BUF, size = buf.length;
  res.setHeader('Content-Type', 'video/mp4');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (rg && (rg[1] || rg[2])) {
    const x = rg[1] ? parseInt(rg[1], 10) : size - parseInt(rg[2], 10);
    let y = rg[1] && rg[2] ? parseInt(rg[2], 10) : size - 1;
    y = Math.min(y, size - 1);
    if (x > y || x >= size) { res.status(416).setHeader('Content-Range', 'bytes */' + size); return res.end(); }
    res.status(206).setHeader('Content-Range', 'bytes ' + x + '-' + y + '/' + size);
    res.setHeader('Content-Length', y - x + 1);
    return res.end(buf.subarray(x, y + 1));
  }
  res.setHeader('Content-Length', size);
  res.end(buf);
});
// ===== FOTO GAMEPLAY ML V1-V7 (urutan = V1 sampai V7, tertanam langsung di index.js, di-cache peramban) =====
const GP_IMGS = aset.GP;
const GP_BUF = [];
app.get('/gp/:n', (req, res) => {
  const i = parseInt(req.params.n, 10) - 1;
  if (!(i >= 0 && i < GP_IMGS.length)) return res.status(404).end();
  const buf = GP_BUF[i] || (GP_BUF[i] = Buffer.from(GP_IMGS[i], 'base64'));
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Content-Length', buf.length);
  res.end(buf);
});
// --- Publik: daftar template meme aktif + gambar ---
app.get('/memes.json', async (req, res) => {
  try {
    const items = cleanMemes(await kvGet('memes', [])).filter(m => m.active).map(({ active, ...m }) => m);
    res.setHeader('Cache-Control', 'public, max-age=20, s-maxage=20');
    res.json({ ok: true, items });
  } catch (e) { res.json({ ok: false, items: [] }); }
});
app.get('/mi/:id', async (req, res) => {
  try {
    const id = String(req.params.id || '');
    if (!isId(id)) return res.status(404).end();
    const d = await imgGet(id);
    if (!d) return res.status(404).end();
    res.setHeader('Content-Type', d.mime);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(Buffer.from(d.data, 'base64'));
  } catch (e) { res.status(500).end(); }
});
// Statistik pemakaian: siapa (akun VIP atau perangkat tamu) memakai fitur apa, berapa kali.
async function trackUse(f, who) {
  if (!FEAT_IDS.has(f)) return;
  const dk = dayKey(), s = (await kvGet('stats', null)) || {};
  s.f = s.f || {}; s.d = s.d || {};
  const e = s.f[f] || (s.f[f] = { t: 0, u: {} });
  e.t++;
  const w = e.u[who] || (e.u[who] = { n: 0, d: dk, td: 0, l: 0 });
  if (w.d !== dk) { w.d = dk; w.td = 0; }
  w.n++; w.td++; w.l = Date.now();
  const ks = Object.keys(e.u);
  if (ks.length > 150) ks.sort((a, b) => e.u[a].l - e.u[b].l).slice(0, ks.length - 150).forEach(k => delete e.u[k]);
  const day = s.d[dk] || (s.d[dk] = {}); day[f] = (day[f] || 0) + 1;
  const dks = Object.keys(s.d).sort(); dks.slice(0, Math.max(0, dks.length - 30)).forEach(k => delete s.d[k]);
  if (!s.since) s.since = Date.now();
  await kvSet('stats', s);
}
async function usageGet(did) { const u = await kvGet('use:' + did, null), dk = dayKey(); return u && u.d === dk && u.f ? u : { d: dk, f: {} }; }
async function whoOf(req, res) { const v = await vipOf(req); return v ? 'v:' + v.user : 'd:' + didOf(req, res).slice(0, 8); }
const VIP_LIM = {}; // batas harian akun VIP per kategori; saat ini semua kategori (Bahan JJ dan Lainnya) unlimited untuk VIP
async function quota(req, res, fid) {
  if (studio(req)) return { vip: true, admin: true, who: 'admin' };
  const v = await vipOf(req);
  if (v) {
    const f = FEATS.find(x => x.id === fid), lim = f && VIP_LIM[f.c];
    if (!lim) return { vip: true, who: 'v:' + v.user };
    const key = 'use:v:' + v.id, u = await kvGet(key, null), dk = dayKey(), cu = u && u.d === dk && u.f ? u : { d: dk, f: {} }, ck = 'c:' + f.c;
    return (cu.f[ck] || 0) >= lim ? { ok: false, u: cu, lim, isVip: true, cat: f.c } : { ok: true, isVip: true, key, u: cu, fid: ck, who: 'v:' + v.user };
  }
  const f = FEATS.find(x => x.id === fid), cat = f ? f.c : fid, ck = 'c:' + cat; // jatah gratis dipakai bersama semua fitur dalam satu kategori
  const did = didOf(req, res), u = await usageGet(did), lim = (await getCfg()).lim[cat];
  return (u.f[ck] || 0) >= lim ? { ok: false, u, lim, cat } : { ok: true, did, u, fid: ck, who: 'd:' + did.slice(0, 8) };
}
const quotaCommit = async g => { if (!g || g.vip || !g.ok) return; g.u.f[g.fid] = (g.u.f[g.fid] || 0) + 1; await kvSet(g.key || 'use:' + g.did, g.u); await maintain(); };
// --- Pembersihan otomatis supaya database tidak membengkak ---
// Jalan paling sering sekali per 6 jam: hapus jatah harian lama dan foto bukti yang sudah lama diproses.
let MAINT_AT = 0;
async function maintain() {
  if (Date.now() - MAINT_AT < 6 * 3600e3) return;
  MAINT_AT = Date.now();
  try {
    const now = Date.now(), m = (await kvGet('maint', null)) || {};
    if (m.t && now - m.t < 6 * 3600e3) return;
    await kvSet('maint', { t: now });
    // 1) baris jatah harian (use:...) yang tidak disentuh lebih dari 2 hari tidak dipakai lagi
    if (hasDb()) await sb('alz_kv?k=like.' + encodeURIComponent('use:*') + '&updated_at=lt.' + encodeURIComponent(new Date(now - 2 * 86400e3).toISOString()), { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    else { const dk = dayKey(); for (const [k, v] of MEM.kv) if (k.startsWith('use:') && v && v.d < dk) MEM.kv.delete(k); }
    // 2) foto bukti pesanan dan free trial yang sudah diproses lebih dari 30 hari
    const old = 30 * 86400e3;
    const orders = await kvGet('orders', []), oo = orders.filter(o => o.proof && o.status !== 'pending' && o.doneAt && now - o.doneAt > old);
    if (oo.length) { await imgDel(oo.map(o => o.proof)); oo.forEach(o => { o.proof = null; }); await kvSet('orders', orders); }
    const trials = await kvGet('trials', []), tt = trials.filter(t => t.p1 && t.status !== 'pending' && t.doneAt && now - t.doneAt > old);
    if (tt.length) { await imgDel(tt.flatMap(t => [t.p1, t.p2])); tt.forEach(t => { t.p1 = null; t.p2 = null; }); await kvSet('trials', trials); }
  } catch (e) { console.error('maintain:', (e && e.message) || e); }
}
// Catat pemakaian yang BERHASIL: siapa, layanan apa, dan teks/tautan yang dimasukkan (maks 150 entri terakhir).
async function logAct(f, who, d) {
  if (!FEAT_IDS.has(f)) return;
  d = String(d == null ? '' : d).replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, f === 'lirik' ? 600 : 240);
  const a = await kvGet('acts', null), list = Array.isArray(a) ? a : [];
  list.unshift({ t: Date.now(), f, w: String(who || '?').slice(0, 40), d });
  await kvSet('acts', list.slice(0, 150));
}
app.get('/me', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const v = await vipOf(req), did = didOf(req, res), cfg = await getCfg();
    if (studio(req)) return res.json({ ok: true, vip: { user: 'admin', plan: 'Studio Admin', exp: Date.now() + 315576e5, since: Date.now() }, lim: null, off: [], limits: cfg.fl, names: cfg.nm, wa: cfg.wa, ch: cfg.ch, trial: cfg.tr, vlim: null, admin: true });
    let lim = null, vlim = null;
    if (v) { const u = await kvGet('use:v:' + v.id, null), ff = u && u.d === dayKey() && u.f ? u.f : {}; vlim = {}; for (const c of Object.keys(VIP_LIM)) vlim[c] = [ff['c:' + c] || 0, VIP_LIM[c]]; }
    if (!v) { const u = await usageGet(did); lim = {}; LIMF.forEach(f => { lim[f.id] = [u.f['c:' + f.c] || 0, cfg.lim[f.c]]; }); }
    res.json({ ok: true, vip: v ? { user: v.user, plan: v.planName, exp: v.expiresAt, since: v.activatedAt, perm: !!v.perm } : null, lim, off: cfg.off, limits: cfg.fl, names: cfg.nm, wa: cfg.wa, ch: cfg.ch, trial: cfg.tr, vlim });
  } catch (e) { res.json({ ok: true, vip: null, lim: null, off: [], limits: null, names: {}, wa: '', ch: '', trial: true }); }
});
app.post('/use', express.json({ limit: '4kb' }), async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (studio(req)) return res.json({ ok: true }); // Studio Admin: tidak dihitung, tidak masuk statistik, dan tidak pernah kena batas/validasi
    const f = txt((req.body && req.body.f) || (req.query && req.query.f), 30), cfg = await getCfg(), fl = FEATS.find(x => x.id === f);
    if (!fl) return res.status(400).json({ ok: false, error: 'Fitur tidak dikenal.' });
    if (cfg.off.includes(f)) return res.status(503).json({ ok: false, maint: true, error: 'Fitur ini sedang dalam perbaikan. Coba lagi nanti.' });
    const g = await quota(req, res, f); // akun VIP juga lewat sini supaya pemakaiannya tercatat
    if (g.ok === false) return res.status(429).json({ ok: false, limit: true, feat: f, error: limText(g, f) });
    await Promise.all([quotaCommit(g).catch(statErr), trackUse(f, g.who).catch(statErr), logAct(f, g.who, req.body && req.body.d).catch(statErr)]);
    res.json({ ok: true });
  } catch (e) { statErr(e); res.json({ ok: true }); }
});
app.get('/vip/plans', async (req, res) => {
  try {
    const v = cleanVip(await kvGet('vip', VIP_DEF));
    res.setHeader('Cache-Control', 'no-store');
    const gd = cleanGuide(await kvGet('guide', null));
    res.json({ ok: true, plans: v.plans.filter(p => p.active), methods: v.methods.filter(m => m.active), guide: gd.on && (gd.text || gd.imgs.length) ? { text: gd.text, imgs: gd.imgs } : null });
  } catch (e) { res.json({ ok: false, plans: [], methods: [] }); }
});
const ORD_RATE = new Map();
app.post('/vip/order', express.json({ limit: '2.5mb' }), async (req, res) => {
  try {
    const ip = ipOf(req), r = ORD_RATE.get(ip) || { n: 0, t: Date.now() };
    if (Date.now() - r.t > 3600e3) { r.n = 0; r.t = Date.now(); }
    if (++r.n > 6) return res.status(429).json({ ok: false, error: 'Terlalu banyak pesanan. Coba lagi nanti.' });
    ORD_RATE.set(ip, r);
    const b = req.body || {}, v = cleanVip(await kvGet('vip', VIP_DEF));
    const plan = v.plans.find(p => p.id === b.planId && p.active), meth = v.methods.find(m => m.id === b.methodId && m.active);
    if (!plan || !meth) return res.status(400).json({ ok: false, error: 'Paket atau metode pembayaran tidak valid.' });
    const contact = txt(b.contact, 60);
    if (contact.length < 3) return res.status(400).json({ ok: false, error: 'Isi kontak WhatsApp.' });
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.proof || ''));
    if (!m) return res.status(400).json({ ok: false, error: 'Bukti transfer harus berupa gambar.' });
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > 1800 * 1024) return res.status(413).json({ ok: false, error: 'Gambar bukti terlalu besar.' });
    if (sniff(buf) !== m[1]) return res.status(400).json({ ok: false, error: 'Isi berkas bukan gambar yang valid.' });
    const pid = rid(); await imgPut(pid, m[1], m[2]);
    const o = { id: rid(), planName: plan.name, price: plan.price, days: plan.days, perm: !!plan.perm, methodName: meth.name, contact, proof: pid, status: 'pending', createdAt: Date.now() };
    const orders = await kvGet('orders', []); orders.unshift(o);
    const dropO = orders.slice(300);
    await kvSet('orders', orders.slice(0, 300));
    if (dropO.length) await imgDel(dropO.map(x => x.proof)).catch(() => {}); // jangan tinggalkan foto yatim
    res.json({ ok: true, id: o.id });
  } catch (e) { fail(res, e); }
});
app.get('/vip/order/:id', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const id = String(req.params.id || ''); if (!isId(id)) return res.status(404).json({ ok: false, gone: true });
    const o = (await kvGet('orders', [])).find(x => x.id === id);
    if (!o) return res.status(404).json({ ok: false, gone: true });
    const out = { ok: true, status: o.status, planName: o.planName, price: o.price };
    if (o.status === 'approved') { out.username = o.username; out.password = decPw(o.pw); }
    res.json(out);
  } catch (e) { res.status(500).json({ ok: false }); }
});
const VLOGIN = new Map();
app.post('/masuk', express.json({ limit: '2kb' }), async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const ip = ipOf(req), rec = VLOGIN.get(ip) || { n: 0, until: 0 };
    if (rec.until > Date.now()) return res.status(429).json({ ok: false, error: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' });
    const b = req.body || {}, un = txt(b.u, 30).toLowerCase(), users = await kvGet('vipusers', []);
    const cap = await getCap();
    if (cap.site && cap.secret && !cap.off) {
      const vr = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: cap.secret, response: String(b.t || ''), remoteip: ip }) });
      if (!(await vr.json()).success) return res.status(400).json({ ok: false, error: 'Captcha gagal. Coba lagi.' });
    }
    const u = users.find(x => x.user === un);
    if (!u || !safeEq(decPw(u.pw), String(b.p || ''))) {
      if (++rec.n >= 6) { rec.until = Date.now() + 15 * 60 * 1000; rec.n = 0; }
      VLOGIN.set(ip, rec);
      await new Promise(r => setTimeout(r, 600));
      return res.status(401).json({ ok: false, error: 'Username atau password salah.' });
    }
    VLOGIN.delete(ip);
    if (u.expiresAt && u.expiresAt <= Date.now()) return res.status(403).json({ ok: false, error: 'Masa aktif akun ini sudah habis. Hubungi AlzStore.' });
    const did = didOf(req, res);
    if (u.dev && u.dev !== did) return res.status(403).json({ ok: false, error: 'Akun ini sudah dipakai di HP lain. Hubungi AlzStore untuk reset perangkat.' });
    if (!u.dev || !u.expiresAt) {
      u.dev = did;
      if (!u.expiresAt) { u.activatedAt = Date.now(); u.expiresAt = u.activatedAt + u.days * 86400e3; }
      await kvSet('vipusers', users);
    }
    res.append('Set-Cookie', ckPut(req, 'alz_did', did, 31536000));
    res.append('Set-Cookie', ckPut(req, 'alz_v', vipTok(u.id, u.expiresAt), Math.max(60, Math.floor((u.expiresAt - Date.now()) / 1000))));
    res.json({ ok: true });
  } catch (e) { fail(res, e); }
});
app.post('/vip/logout', (req, res) => { res.append('Set-Cookie', ckPut(req, 'alz_v', '', 0)); res.json({ ok: true }); });
const trialImg = s => {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(s || ''));
  if (!m) return null;
  const buf = Buffer.from(m[2], 'base64');
  return buf.length <= 1800 * 1024 && sniff(buf) === m[1] ? { mime: m[1], data: m[2] } : null;
};
app.post('/vip/trial', express.json({ limit: '4.5mb' }), async (req, res) => {
  try {
    const cfg = await getCfg();
    if (cfg.tr === false) return res.status(403).json({ ok: false, error: 'Free trial sedang ditutup.' });
    if (await vipOf(req)) return res.status(400).json({ ok: false, error: 'Akun VIP kamu masih aktif.' });
    const ip = ipOf(req), r = TRIAL_RATE.get(ip) || { n: 0, t: Date.now() };
    if (Date.now() - r.t > 3600e3) { r.n = 0; r.t = Date.now(); }
    if (++r.n > 6) return res.status(429).json({ ok: false, error: 'Terlalu banyak percobaan. Coba lagi nanti.' });
    TRIAL_RATE.set(ip, r);
    const did = didOf(req, res), list = await kvGet('trials', []);
    const dup = list.find(t => t.did === did && t.status !== 'rejected');
    if (dup) return res.status(400).json({ ok: false, id: dup.id, error: dup.status === 'pending' ? 'Pengajuan trial kamu masih menunggu admin.' : 'Free trial hanya bisa diambil satu kali per perangkat.' });
    const b = req.body || {}, a1 = trialImg(b.p1), a2 = trialImg(b.p2);
    if (Object.keys(b).some(k => /^p\d+$/.test(k) && k !== 'p1' && k !== 'p2')) return res.status(400).json({ ok: false, error: 'Maksimal 2 foto bukti.' });
    if (!a1 || !a2) return res.status(400).json({ ok: false, error: 'Unggah 2 foto bukti (format gambar).' });
    const p1 = rid(), p2 = rid();
    await imgPut(p1, a1.mime, a1.data); await imgPut(p2, a2.mime, a2.data);
    const t = { id: rid(), did, contact: txt(b.contact, 40), p1, p2, status: 'pending', createdAt: Date.now() };
    list.unshift(t);
    const dropT = list.slice(300);
    await kvSet('trials', list.slice(0, 300));
    if (dropT.length) await imgDel(dropT.flatMap(x => [x.p1, x.p2])).catch(() => {});
    res.json({ ok: true, id: t.id });
  } catch (e) { fail(res, e); }
});
app.get('/vip/trial/:id', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const id = String(req.params.id || ''); if (!isId(id)) return res.status(404).json({ ok: false, gone: true });
    const t = (await kvGet('trials', [])).find(x => x.id === id);
    if (!t) return res.status(404).json({ ok: false, gone: true });
    const out = { ok: true, status: t.status };
    if (t.status === 'approved') { out.username = t.username; out.password = decPw(t.pw); }
    res.json(out);
  } catch (e) { res.status(500).json({ ok: false }); }
});

};
