// BACKEND ADMIN: login admin, dasbor, akun pengguna, pesanan, trial, pengaturan.
const express = require('express');
const crypto = require('crypto');
const tampilan = require('./tampilan');
const ADMIN_HTML = tampilan.admin;
const LOGIN_HTML = tampilan.login;
const {
  getCap, sniff, MEME_FONTS, hesc, hasDb, sb, kvGet, kvSet, imgGet, imgPut, imgDel, rid, isId, txt, cleanMemes, VIP_DEF, cleanVip, admOn, sign, safeEq, authed, studio, isHttps, secHdr, ipOf, fail, logoId, withLogo, FEATS, FEAT_IDS, featName, CATN, cleanCfg, getCfg, dayKey, encPw, decPw, randStr, GUIDE_DEF, cleanGuide, TRIAL_DAYS, homeHtml, setLogo, setCfg, getStatErr,
} = require('./backend-inti');

module.exports = app => {
app.get('/admin/api/captcha', (req, res, next) => guard(req, res, next), async (req, res) => {
  try { const c = await getCap(); res.json({ ok: true, site: c.site, hasSecret: !!c.secret, off: c.off, persisted: hasDb() }); } catch (e) { fail(res, e); }
});
app.put('/admin/api/captcha', (req, res, next) => guard(req, res, next), express.json({ limit: '4kb' }), async (req, res) => {
  try {
    const b = req.body || {}, old = await getCap();
    // tombol aktifkan/matikan: key tetap tersimpan
    if (typeof b.on === 'boolean') {
      await kvSet('captcha', { site: old.site, secret: old.secret ? encPw(old.secret) : '', off: !b.on });
      return res.json({ ok: true, site: old.site, hasSecret: !!old.secret, off: !b.on, persisted: hasDb() });
    }
    const site = txt(b.site, 200), secret = site ? (txt(b.secret, 200) || old.secret) : '';
    if (site && !secret) return res.status(400).json({ ok: false, error: 'Isi juga secret key.' });
    await kvSet('captcha', { site, secret: secret ? encPw(secret) : '', off: old.off });
    res.json({ ok: true, site, hasSecret: !!secret, off: old.off, persisted: hasDb() });
  } catch (e) { fail(res, e); }
});
const mkTok = () => { const exp = Date.now() + 12 * 3600 * 1000; return exp + '.' + sign('adm:' + exp); };
const ckSet = (req, v, age) => 'alz_adm=' + v + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + age + (isHttps(req) ? '; Secure' : '');
const loginPage = msg => LOGIN_HTML.replace('<!--MSG-->', msg ? '<p class="err" role="alert">' + hesc(msg) + '</p>' : '');
const LOGIN_TRY = new Map(); // percobaan gagal per IP (berlaku per instance server)
app.get('/loginadmn', async (req, res) => {
  secHdr(res);
  if (authed(req)) return res.redirect('/admin');
  res.type('html').send(await withLogo(loginPage(admOn() ? '' : 'Admin belum diatur. Isi ADMIN_USER dan ADMIN_PASS di Vercel lalu Redeploy.')));
});
app.post('/loginadmn', express.urlencoded({ extended: false, limit: '4kb' }), async (req, res) => {
  secHdr(res);
  if (!admOn()) return res.status(503).type('html').send(loginPage('Admin belum diatur. Isi ADMIN_USER dan ADMIN_PASS di Vercel lalu Redeploy.'));
  const ip = ipOf(req), rec = LOGIN_TRY.get(ip) || { n: 0, until: 0 };
  if (rec.until > Date.now()) return res.status(429).type('html').send(loginPage('Terlalu banyak percobaan. Coba lagi dalam 15 menit.'));
  const b = req.body || {};
  const okU = safeEq(b.u || '', process.env.ADMIN_USER), okP = safeEq(b.p || '', process.env.ADMIN_PASS);
  if (!(okU && okP)) {
    rec.n++;
    if (rec.n >= 5) { rec.until = Date.now() + 15 * 60 * 1000; rec.n = 0; }
    LOGIN_TRY.set(ip, rec);
    await new Promise(r => setTimeout(r, 700));
    return res.status(401).type('html').send(loginPage('Nama pengguna atau kata sandi salah.'));
  }
  LOGIN_TRY.delete(ip);
  res.setHeader('Set-Cookie', ckSet(req, mkTok(), 43200));
  res.redirect(303, '/admin');
});
app.get('/admin', async (req, res) => {
  secHdr(res);
  if (!authed(req)) return res.redirect('/loginadmn');
  res.type('html').send(await withLogo(ADMIN_HTML));
});
// --- Studio Admin: seluruh alat situs, tanpa batas. Dibuka dari tab "Studio Admin" di dasbor. Wajib sesi admin. ---
const STUDIO_JS = "(function(){window.__ADMIN=1;var f=window.fetch.bind(window);window.fetch=function(u,o){try{var s=typeof u==='string'?u:(u&&u.url)||'';if((s.charAt(0)==='/'&&s.charAt(1)!=='/')||s.indexOf(location.origin)===0){o=o?Object.assign({},o):{};var h=o.headers;if(h&&typeof h.set==='function'){h=new Headers(h);h.set('X-Alz','1')}else{h=Object.assign({},h||{});h['X-Alz']='1'}o.headers=h}}catch(e){}return f(u,o)}})();";
const STUDIO_BAR = '<style>' + tampilan.css.STUDIO + '</style>' + "<div id=\"admbar\"><span>Studio Admin · Unlimited</span><a href=\"/admin\">← Dasbor</a></div>";
app.get('/admin/studio', async (req, res) => {
  secHdr(res);
  if (!authed(req)) return res.redirect('/loginadmn');
  let h = await homeHtml();
  h = h.replace('<head>', () => '<head><script>' + STUDIO_JS + '</script>').replace('<body>', () => '<body>' + STUDIO_BAR);
  res.type('html').send(h);
});
app.post('/admin/logout', (req, res) => {
  secHdr(res);
  res.setHeader('Set-Cookie', ckSet(req, '', 0));
  res.json({ ok: true });
});
// --- API admin: wajib cookie sesi + header X-Alz ---
const guard = (req, res, next) => {
  if (!authed(req) || req.headers['x-alz'] !== '1') return res.status(401).json({ ok: false, error: 'Sesi habis. Masuk lagi lewat /loginadmn.' });
  secHdr(res);
  next();
};
const jsonBody = express.json({ limit: '3mb' });
app.get('/admin/api/state', guard, async (req, res) => {
  try {
    let dbOk = hasDb(), dbErr = null;
    if (dbOk) { try { await sb('alz_kv?select=k&limit=1'); } catch (e) { dbOk = false; dbErr = String((e && e.message) || e); console.error('supabase:', dbErr); } }
    res.json({ ok: true, db: dbOk ? 'supabase' : 'memory', dbErr, fonts: MEME_FONTS, memes: cleanMemes(await kvGet('memes', [])), vip: cleanVip(await kvGet('vip', VIP_DEF)), logo: await logoId(true) });
  } catch (e) { fail(res, e); }
});
app.post('/admin/api/upload', guard, jsonBody, async (req, res) => {
  try {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String((req.body && req.body.data) || ''));
    if (!m) return res.status(400).json({ ok: false, error: 'Berkas harus gambar JPG, PNG, atau WebP.' });
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > 1400 * 1024) return res.status(413).json({ ok: false, error: 'Gambar terlalu besar (maksimal 1,4 MB setelah dikompres).' });
    const type = sniff(buf);
    if (type !== m[1]) return res.status(400).json({ ok: false, error: 'Isi berkas bukan gambar yang valid.' });
    const id = rid();
    await imgPut(id, type, m[2]);
    res.json({ ok: true, id });
  } catch (e) { fail(res, e); }
});
app.put('/admin/api/memes', guard, jsonBody, async (req, res) => {
  try {
    const next = cleanMemes(req.body && req.body.memes), old = cleanMemes(await kvGet('memes', []));
    await kvSet('memes', next);
    const keep = new Set(next.map(m => m.id));
    await imgDel(old.filter(m => !keep.has(m.id)).map(m => m.id)).catch(() => {});
    res.json({ ok: true, memes: next });
  } catch (e) { fail(res, e); }
});
app.put('/admin/api/logo', guard, jsonBody, async (req, res) => {
  try {
    const id = req.body ? req.body.id : null, old = await logoId(true);
    if (id !== null && (!isId(id) || !(await imgGet(id)))) return res.status(400).json({ ok: false, error: 'Gambar tidak ditemukan. Unggah ulang.' });
    await kvSet('logo', { id: id || null });
    setLogo(id);
    if (old && old !== id) await imgDel([old]).catch(() => {});
    res.json({ ok: true, logo: id || null });
  } catch (e) { fail(res, e); }
});
app.put('/admin/api/vip', guard, jsonBody, async (req, res) => {
  try {
    const next = cleanVip(req.body && req.body.vip), old = cleanVip(await kvGet('vip', VIP_DEF));
    await kvSet('vip', next);
    const keep = new Set(next.methods.map(m => m.qris).filter(Boolean));
    await imgDel(old.methods.map(m => m.qris).filter(x => x && !keep.has(x))).catch(() => {});
    res.json({ ok: true, vip: next });
  } catch (e) { fail(res, e); }
});
// Riwayat lama (sebelum ada pencatatan teks/tautan): diambil dari statistik pemakaian yang sudah ada.
function mergeActs(acts, st) {
  acts = Array.isArray(acts) ? acts : [];
  const cut = acts.length ? acts[acts.length - 1].t : Infinity, old = [];
  Object.entries((st && st.f) || {}).forEach(([f, e]) => Object.entries((e && e.u) || {}).forEach(([w, x]) => { if (FEAT_IDS.has(f) && x && x.l && x.l < cut) old.push({ t: x.l, f, w, d: '', old: x.n || 1 }); }));
  return acts.concat(old).sort((a, b) => b.t - a.t).slice(0, 300).map(x => ({ ...x, n: featName(x.f) }));
}
// --- Admin: setujui pesanan, lihat dan hapus akun VIP ---
const vipData = async () => {
  const orders = (await kvGet('orders', [])).map(({ pw, ...o }) => o);
  const users = (await kvGet('vipusers', [])).map(u => ({ id: u.id, user: u.user, pass: decPw(u.pw), planName: u.planName, days: u.days, perm: !!u.perm, createdAt: u.createdAt, activatedAt: u.activatedAt, expiresAt: u.expiresAt, trial: !!u.trial, locked: !!u.dev }));
  return { orders, users };
};
app.get('/admin/api/vipdata', guard, async (req, res) => { try { res.json({ ok: true, ...(await vipData()) }); } catch (e) { fail(res, e); } });
app.post('/admin/api/orders/:id/:act', guard, jsonBody, async (req, res) => {
  try {
    const id = String(req.params.id), act = req.params.act, orders = await kvGet('orders', []), o = orders.find(x => x.id === id);
    if (!o) return res.status(404).json({ ok: false, error: 'Pesanan tidak ditemukan.' });
    if (act === 'approve' || act === 'reject') {
      if (o.status !== 'pending') return res.status(400).json({ ok: false, error: 'Pesanan ini sudah diproses.' });
      if (act === 'approve') {
        const users = await kvGet('vipusers', []);
        let un; do { un = 'alz' + randStr(5, 'abcdefghjkmnpqrstuvwxyz23456789'); } while (users.some(u => u.user === un));
        const pw = randStr(9, 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789');
        const u = { id: rid(), user: un, pw: encPw(pw), planName: o.planName, days: o.days, perm: !!o.perm, createdAt: Date.now(), activatedAt: null, expiresAt: null, orderId: o.id };
        users.unshift(u); await kvSet('vipusers', users);
        Object.assign(o, { status: 'approved', username: un, pw: encPw(pw), userId: u.id, doneAt: Date.now() });
      } else Object.assign(o, { status: 'rejected', doneAt: Date.now() });
      await kvSet('orders', orders);
    } else if (act === 'delete') {
      await kvSet('orders', orders.filter(x => x.id !== id));
      await imgDel([o.proof]).catch(() => {});
    } else return res.status(400).json({ ok: false, error: 'Aksi tidak dikenal.' });
    res.json({ ok: true, ...(await vipData()) });
  } catch (e) { fail(res, e); }
});
// Admin: buat akun VIP manual (username/password boleh kosong = acak) dan atur durasi
app.post('/admin/api/vipusers', guard, jsonBody, async (req, res) => {
  try {
    const b = req.body || {}, perm = b.perm === true, days = perm ? 36500 : Math.floor(+b.days);
    if (!perm && !(days >= 1 && days <= 3650)) return res.status(400).json({ ok: false, error: 'Durasi harus 1 sampai 3650 hari.' });
    const users = await kvGet('vipusers', []);
    let un = txt(b.user, 30).toLowerCase();
    if (un) {
      if (!/^[a-z0-9_.-]{3,30}$/.test(un)) return res.status(400).json({ ok: false, error: 'Username 3-30 karakter: huruf kecil, angka, titik, strip, atau garis bawah.' });
      if (users.some(u => u.user === un)) return res.status(400).json({ ok: false, error: 'Username sudah dipakai.' });
    } else do { un = 'alz' + randStr(5, 'abcdefghjkmnpqrstuvwxyz23456789'); } while (users.some(u => u.user === un));
    let pw = String(b.pass == null ? '' : b.pass).trim();
    if (pw) { if (pw.length < 6 || pw.length > 40 || /[\u0000-\u001f\u007f]/.test(pw)) return res.status(400).json({ ok: false, error: 'Password 6-40 karakter.' }); }
    else pw = randStr(9, 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789');
    const now = Date.now(), start = b.start === true;
    const u = { id: rid(), user: un, pw: encPw(pw), planName: txt(b.plan, 40) || 'Akun', days, perm, createdAt: now, activatedAt: start ? now : null, expiresAt: start ? now + days * 86400e3 : null, manual: true };
    users.unshift(u); await kvSet('vipusers', users);
    res.json({ ok: true, ...(await vipData()), created: { user: un, pass: pw } });
  } catch (e) { fail(res, e); }
});
app.put('/admin/api/vipusers/:id', guard, jsonBody, async (req, res) => {
  try {
    const id = String(req.params.id), raw = Math.floor(+((req.body || {}).days)), perm = raw === 0, days = perm ? 36500 : raw; // 0 = permanen
    if (!perm && !(days >= 1 && days <= 3650)) return res.status(400).json({ ok: false, error: 'Durasi harus 1 sampai 3650 hari.' });
    const users = await kvGet('vipusers', []), u = users.find(x => x.id === id);
    if (!u) return res.status(404).json({ ok: false, error: 'Akun tidak ditemukan.' });
    u.days = days; u.perm = perm;
    if (u.activatedAt) u.expiresAt = u.activatedAt + days * 86400e3; // akun yang sudah aktif: berakhir = tanggal aktif + durasi baru
    await kvSet('vipusers', users);
    res.json({ ok: true, ...(await vipData()) });
  } catch (e) { fail(res, e); }
});
app.post('/admin/api/vipusers/:id/reset', guard, async (req, res) => {
  try {
    const users = await kvGet('vipusers', []), u = users.find(x => x.id === String(req.params.id));
    if (!u) return res.status(404).json({ ok: false, error: 'Akun tidak ditemukan.' });
    delete u.dev;
    await kvSet('vipusers', users);
    res.json({ ok: true, ...(await vipData()) });
  } catch (e) { fail(res, e); }
});
app.delete('/admin/api/vipusers/:id', guard, async (req, res) => {
  try {
    const id = String(req.params.id);
    await kvSet('vipusers', (await kvGet('vipusers', [])).filter(u => u.id !== id));
    // akun dihapus: pesanan / pengajuan free trial yang menghasilkan akun ini ikut dihapus, jadi kartu akun di halaman pengunjung hilang juga
    const ords = await kvGet('orders', []), gone = ords.filter(o => o.userId === id);
    if (gone.length) { await kvSet('orders', ords.filter(o => o.userId !== id)); await imgDel(gone.map(o => o.proof)).catch(() => {}); }
    const trs = await kvGet('trials', []), tg = trs.filter(t => t.userId === id);
    if (tg.length) { await kvSet('trials', trs.filter(t => t.userId !== id)); await imgDel(tg.flatMap(t => [t.p1, t.p2])).catch(() => {}); }
    res.json({ ok: true, ...(await vipData()) });
  } catch (e) { fail(res, e); }
});
// --- Admin: pantau pemakaian fitur, matikan fitur (perbaikan), atur batas harian ---
// Ringan: hanya daftar fitur + status aktif/perbaikan + nama (tanpa statistik pemakaian), supaya menu Fitur cepat dibuka.
app.get('/admin/api/featcfg', guard, async (req, res) => {
  try {
    const cfg = await getCfg(true);
    res.json({ ok: true, cfg, feats: FEATS.map(f => ({ id: f.id, c: f.c, n: featName(f.id), n0: f.n, lim: cfg.fl[f.id] != null ? cfg.fl[f.id] : null, off: cfg.off.includes(f.id) })) });
  } catch (e) { fail(res, e); }
});
app.get('/admin/api/usage', guard, async (req, res) => {
  try {
    const cfg = await getCfg(true), s = (await kvGet('stats', null)) || {}, dk = dayKey(), now = Date.now();
    const vusers = await kvGet('vipusers', []), orders = await kvGet('orders', []);
    const agg = {}, vu = {};
    const feats = FEATS.map(f => {
      const e = (s.f && s.f[f.id]) || { t: 0, u: {} }, all = Object.entries(e.u || {});
      all.forEach(([k, w]) => {
        const td = w.d === dk ? w.td : 0;
        const a = agg[k] || (agg[k] = { k, vip: k[0] === 'v', name: k.slice(2), n: 0, td: 0, l: 0, fs: 0 });
        a.n += w.n; a.td += td; a.fs++; a.l = Math.max(a.l, w.l || 0);
        if (k[0] === 'v') vu[k.slice(2)] = (vu[k.slice(2)] || 0) + w.n;
      });
      const users = all.map(([k, w]) => ({ vip: k[0] === 'v', name: k.slice(2), n: w.n, td: w.d === dk ? w.td : 0, l: w.l || 0 })).sort((a, b) => b.n - a.n).slice(0, 40);
      return { ...f, n: featName(f.id), n0: f.n, lim: cfg.fl[f.id] != null ? cfg.fl[f.id] : null, off: cfg.off.includes(f.id), total: e.t || 0, today: (s.d && s.d[dk] && s.d[dk][f.id]) || 0, uc: all.length, users };
    });
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const k = new Date(now + 7 * 3600e3 - i * 86400e3).toISOString().slice(0, 10), o = (s.d && s.d[k]) || {};
      days.push({ d: k, n: Object.values(o).reduce((a, b) => a + b, 0) });
    }
    const top = Object.values(agg).sort((a, b) => b.n - a.n).slice(0, 10);
    const acts0 = await kvGet('acts', []);
    res.json({ ok: true, cfg, cats: CATN, feats, recent: mergeActs(acts0, s).slice(0, 6), statErr: getStatErr(), days, top, vu, since: s.since || null,
      vipActive: vusers.filter(u => u.expiresAt && u.expiresAt > now).length, vipTotal: vusers.length, pending: orders.filter(o => o.status === 'pending').length, pendingTr: ((await kvGet('trials', [])) || []).filter(t => t.status === 'pending').length });
  } catch (e) { fail(res, e); }
});
// --- Panduan bukti transfer (foto + teks dari admin) dan riwayat aktivitas ---
app.get('/admin/api/guide', guard, async (req, res) => { try { res.json({ ok: true, guide: cleanGuide(await kvGet('guide', null)), def: GUIDE_DEF }); } catch (e) { fail(res, e); } });
app.put('/admin/api/guide', guard, jsonBody, async (req, res) => {
  try {
    const old = cleanGuide(await kvGet('guide', null)), next = cleanGuide(req.body && req.body.guide);
    await kvSet('guide', next);
    const keep = new Set(next.imgs.map(x => x.id));
    await imgDel(old.imgs.map(x => x.id).filter(x => !keep.has(x))).catch(() => {});
    res.json({ ok: true, guide: next });
  } catch (e) { fail(res, e); }
});
app.get('/admin/api/acts', guard, async (req, res) => {
  try { const a = await kvGet('acts', []); res.json({ ok: true, acts: mergeActs(a, await kvGet('stats', null)) }); } catch (e) { fail(res, e); }
});
app.post('/admin/api/acts/clear', guard, jsonBody, async (req, res) => { try { await kvSet('acts', []); res.json({ ok: true, acts: [] }); } catch (e) { fail(res, e); } });
app.put('/admin/api/cfg', guard, jsonBody, async (req, res) => {
  try {
    const cur = await getCfg(true), b = req.body || {};
    const next = cleanCfg({ cl: b.cl !== undefined ? b.cl : cur.cl, nm: b.nm !== undefined ? b.nm : cur.nm, off: b.off !== undefined ? b.off : cur.off, wa: b.wa !== undefined ? b.wa : cur.wa, ch: b.ch !== undefined ? b.ch : cur.ch, tr: b.tr !== undefined ? b.tr : cur.tr });
    if (b.ch !== undefined && String(b.ch).trim() && !next.ch) return res.status(400).json({ ok: false, error: 'Link saluran tidak valid. Contoh: https://whatsapp.com/channel/xxxx' });
    await kvSet('cfg', next); setCfg(next);
    const back = cleanCfg(await kvGet('cfg', null));
    if (back.ch !== next.ch || back.tr !== next.tr || back.wa !== next.wa) return res.status(500).json({ ok: false, error: 'Gagal tersimpan di database. Cek koneksi Supabase.' });
    res.json({ ok: true, cfg: back, persisted: hasDb() });
  } catch (e) { fail(res, e); }
});
app.post('/admin/api/stats/reset', guard, jsonBody, async (req, res) => {
  try { await kvSet('stats', { f: {}, d: {}, since: Date.now() }); res.json({ ok: true }); } catch (e) { fail(res, e); }
});
const trialList = async () => ({ trials: (await kvGet('trials', [])).map(({ pw, did, ...t }) => t) });
app.get('/admin/api/trials', guard, async (req, res) => { try { res.json({ ok: true, ...(await trialList()) }); } catch (e) { fail(res, e); } });
app.post('/admin/api/trials/:id/:act', guard, jsonBody, async (req, res) => {
  try {
    const id = String(req.params.id), act = req.params.act, list = await kvGet('trials', []), t = list.find(x => x.id === id);
    if (!t) return res.status(404).json({ ok: false, error: 'Pengajuan tidak ditemukan.' });
    if (act === 'approve' || act === 'reject') {
      if (t.status !== 'pending') return res.status(400).json({ ok: false, error: 'Pengajuan ini sudah diproses.' });
      if (act === 'approve') {
        const users = await kvGet('vipusers', []);
        let un; do { un = 'trial' + randStr(4, 'abcdefghjkmnpqrstuvwxyz23456789'); } while (users.some(u => u.user === un));
        const pw = randStr(9, 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789');
        const u = { id: rid(), user: un, pw: encPw(pw), planName: 'Free Trial ' + TRIAL_DAYS + ' Hari', days: TRIAL_DAYS, createdAt: Date.now(), activatedAt: null, expiresAt: null, trial: true };
        users.unshift(u); await kvSet('vipusers', users);
        Object.assign(t, { status: 'approved', username: un, pw: encPw(pw), userId: u.id, doneAt: Date.now() });
      } else Object.assign(t, { status: 'rejected', doneAt: Date.now() });
      await kvSet('trials', list);
    } else if (act === 'delete') {
      await kvSet('trials', list.filter(x => x.id !== id));
      await imgDel([t.p1, t.p2]).catch(() => {});
    } else return res.status(400).json({ ok: false, error: 'Aksi tidak dikenal.' });
    res.json({ ok: true, ...(await trialList()) });
  } catch (e) { fail(res, e); }
});
};
