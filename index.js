// ALZTOOLS - SATU FILE (index.js) UNTUK VERCEL. Tampilan dan backend ada di sini.
const express = require("express");
const HTML = require('./home');

// AlzTools backend (Vercel Serverless). Fitur downloader, stalker, YouTube clip dan sfl.gl sudah dihapus.
const app = express();

// ===== Gerbang akses: situs hanya untuk pemilik akun buatan admin =====
app.use(async (req, res, next) => {
  try {
    const p = req.path.toLowerCase().replace(/\/+$/, '') || '/';
    if (/^\/vip\//.test(p)) return res.status(404).json({ ok: false, error: 'Fitur sudah dihapus.' });
    if (p === '/loginadmn' || p === '/admin' || p.startsWith('/admin/') || p === '/masuk' || p === '/keluar') return next();
    if ((p !== '/' && authed(req)) || await vipOf(req)) return next();
    res.setHeader('Cache-Control', 'no-store');
    if (p === '/') return res.type('html').send(await gatePage());
    res.status(401).json({ ok: false, error: 'Silakan masuk dengan akun dari admin.' });
  } catch (e) { fail(res, e); }
});
const getCap = async () => { const c = (await kvGet('captcha', null)) || {}; return { site: c.site || '', secret: c.secret ? decPw(c.secret) : '' }; };
async function gatePage() {
  const [cfg, cap] = await Promise.all([getCfg(), getCap()]);
  const wa = String(cfg.wa || '').replace(/\D/g, ''), on = !!(cap.site && cap.secret);
  const link = wa ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Halo AlzStore, saya mau beli akses AlzTools.') : '';
  const buy = label => link ? '<a class="btn wa" href="' + link + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.7-5A9 9 0 1 1 8 19.3z"/></svg>' + label + '</a>' : '';
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AlzTools</title>
<link href="https://fonts.googleapis.com/css2?family=Gloock&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box}[hidden]{display:none!important}html{background:#050b1f}body{margin:0;min-height:100vh;color:#fff;font:400 15px/1.6 Outfit,system-ui,sans-serif;background:linear-gradient(180deg,#0a1530,#050a18) fixed;overflow-x:hidden}
.bg{position:fixed;inset:0;pointer-events:none;background:radial-gradient(420px 380px at 50% 18%,#3b6fb855,transparent 70%),radial-gradient(520px 420px at 50% 100%,#1e3a6e66,transparent 70%)}
.wrap{position:relative;max-width:400px;min-height:100vh;margin:0 auto;padding:32px 22px;display:flex;flex-direction:column;justify-content:center;text-align:center}
.card{background:linear-gradient(180deg,#ffffff12,#ffffff06);border:1px solid #ffffff1a;border-top-color:#ffffff33;border-radius:24px;padding:44px 26px 30px;box-shadow:0 30px 70px #00000059;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
h1,h2{font-family:Gloock,Georgia,serif;font-weight:400;margin:0}h1{font-size:44px;line-height:1.2}h2{font-size:34px}p{margin:10px 0 30px;color:#a9b8d6}
.btn{display:flex;gap:8px;align-items:center;justify-content:center;width:100%;margin-top:12px;padding:14px;border:1px solid transparent;border-radius:14px;font:500 15px Outfit,system-ui,sans-serif;text-decoration:none;cursor:pointer}
.wa,.blue{background:#e6eefc;color:#0a1530}.ghost{border-color:#ffffff24;color:#dbe6fb;background:transparent}
.back{display:block;text-align:left;margin:0 4px 16px;color:#fff;text-decoration:none}label{display:block;text-align:left;margin:14px 6px 5px}input{width:100%;padding:13px 16px;border-radius:16px;border:1px solid #ffffff4d;background:#030a1f80;color:inherit;font:inherit;font-size:16px}:focus-visible{outline:2px solid #fff;outline-offset:3px}.card .btn{margin-top:14px}
#c{margin-top:18px}#m,#ce{color:#ffd9de;margin:10px 0 0}.help{margin:26px 0 0}
.bg{animation:glow 9s ease-in-out infinite alternate}@keyframes glow{from{opacity:.65;transform:scale(1)}to{opacity:1;transform:scale(1.12)}}
.card{position:relative;overflow:hidden;animation:up .8s cubic-bezier(.2,.8,.2,1) both}
.card>*{animation:up .7s cubic-bezier(.2,.8,.2,1) both}.card>:nth-child(2){animation-delay:.1s}.card>:nth-child(3){animation-delay:.18s}.card>:nth-child(n+4){animation-delay:.26s}
@keyframes up{from{opacity:0;transform:translateY(16px)}}
.card::after{content:"";position:absolute;top:0;bottom:0;left:0;width:45%;background:linear-gradient(100deg,transparent,#ffffff12,transparent);transform:translateX(-120%);pointer-events:none;animation:sheen 7s ease-in-out 1s infinite}@keyframes sheen{35%,100%{transform:translateX(340%)}}
.btn{transition:transform .2s,filter .2s}.btn:hover{filter:brightness(1.08)}.btn:active{transform:scale(.97)}
@media(prefers-reduced-motion:reduce){.bg,.card,.card>*,.card::after{animation:none}}</style></head><body><div class="bg" aria-hidden="true"></div><div class="wrap">
<section id="home" class="card"><h1>AlzTools</h1><p>Ruang kecil buat karya-karyamu.</p>
${buy('Beli akses')}
<a class="btn ghost" href="#masuk">Sudah punya akun</a>
</section>
<section id="login" hidden>
<a class="back" href="#">&larr; Kembali</a>
<form id="f" class="card"><h2>Masuk</h2><p>Pakai akun yang kamu terima dari AlzStore.</p>
<label for="u">Username</label><input id="u" autocomplete="username" required>
<label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required>
${on ? '<div id="c"></div><p id="ce" role="alert"></p>' : ''}<button class="btn blue">Masuk</button><p id="m" role="alert"></p></form>
${link ? '<p class="help">Belum punya akun?</p>' + buy('Chat AlzStore') : ''}
</section></div>
<script>var $=function(i){return document.getElementById(i)},f=$('f'),m=$('m'),ON=${on},KEY=${JSON.stringify(on ? cap.site : '').replace(/</g, '\\u003c')},W=null;
function cap(){if(!ON||W!==null||$('login').hidden||!window.turnstile)return;W=turnstile.render('#c',{sitekey:KEY,theme:'dark',size:'flexible',callback:function(){$('ce').textContent=''},'error-callback':function(code){$('ce').textContent='Captcha gagal dimuat (kode '+code+'). Muat ulang halaman, atau kirim kode ini ke admin.';return true}})}
function view(){var l=location.hash==='#masuk';$('home').hidden=l;$('login').hidden=!l;scrollTo(0,0);cap()}
addEventListener('hashchange',view);view();
f.onsubmit=async function(e){e.preventDefault();var b=f.querySelector('button'),t=f.querySelector('[name=cf-turnstile-response]');b.disabled=true;m.textContent='';try{var r=await fetch('/masuk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u:$('u').value,p:$('pw').value,t:t?t.value:''})}),d=await r.json();if(d.ok){location.replace('/');return}m.textContent=d.error||'Gagal masuk'}catch(x){m.textContent='Koneksi bermasalah, coba lagi.'}b.disabled=false;if(W!==null)turnstile.reset(W)}</script>
${on ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=cap" async defer></script>' : ''}</body></html>`;
}
app.get('/keluar', (req, res) => { res.append('Set-Cookie', ckPut(req, 'alz_v', '', 0)); res.redirect('/'); });
app.get('/admin/api/captcha', (req, res, next) => guard(req, res, next), async (req, res) => {
  try { const c = await getCap(); res.json({ ok: true, site: c.site, hasSecret: !!c.secret, persisted: hasDb() }); } catch (e) { fail(res, e); }
});
app.put('/admin/api/captcha', (req, res, next) => guard(req, res, next), express.json({ limit: '4kb' }), async (req, res) => {
  try {
    const b = req.body || {}, old = await getCap(), site = txt(b.site, 200), secret = site ? (txt(b.secret, 200) || old.secret) : '';
    if (site && !secret) return res.status(400).json({ ok: false, error: 'Isi juga secret key.' });
    await kvSet('captcha', { site, secret: secret ? encPw(secret) : '' });
    res.json({ ok: true, site, hasSecret: !!secret, persisted: hasDb() });
  } catch (e) { fail(res, e); }
});

function sniff(b) {
  if (b.length < 12) return null;
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'image/png';
  if (b.toString('ascii', 0, 3) === 'GIF') return 'image/gif';
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (b.toString('ascii', 4, 12) === 'ftypavif') return 'image/avif';
  return null;
}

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
// ===== FOTO GAMEPLAY ML V1-V7 (tertanam di gameplay-img.js, dimuat saat dipilih lalu di-cache peramban) =====
let GP_IMGS = [];
try { GP_IMGS = require('./gameplay-img'); } catch (e) { console.error('gameplay-img:', e.message); }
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
// ===== Dasbor admin: /loginadmn (masuk) dan /admin (panel). Akun dari variabel Vercel ADMIN_USER dan ADMIN_PASS. =====
// Data (template meme, harga VIP, metode bayar) disimpan di Supabase kalau SUPABASE_URL dan SUPABASE_SERVICE_KEY diisi (tabel: lihat supabase.sql).
// Tanpa Supabase, data hanya tersimpan di memori server dan hilang saat server restart (cukup untuk mencoba).
// Opsional: ADMIN_SECRET (teks acak panjang untuk menandatangani sesi). Kalau kosong, dibuat dari user dan password.
const crypto = require('crypto');
const ADMIN_HTML = require('./admin').admin;
const LOGIN_HTML = require('./admin').login;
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
const mkTok = () => { const exp = Date.now() + 12 * 3600 * 1000; return exp + '.' + sign('adm:' + exp); };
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
const ckSet = (req, v, age) => 'alz_adm=' + v + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + age + (isHttps(req) ? '; Secure' : '');
const secHdr = res => { res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex, nofollow'); res.setHeader('X-Frame-Options', 'DENY'); res.setHeader('Referrer-Policy', 'no-referrer'); };
const loginPage = msg => LOGIN_HTML.replace('<!--MSG-->', msg ? '<p class="err" role="alert">' + hesc(msg) + '</p>' : '');
const LOGIN_TRY = new Map(); // percobaan gagal per IP (berlaku per instance server)
const ipOf = req => String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim() || 'x';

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
const STUDIO_BAR = '<style>#admbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 16px;padding:8px 14px;padding-top:calc(8px + env(safe-area-inset-top,0px));background:#0b1b3a;color:#fff;font:600 12.5px/1.3 Archivo,system-ui,sans-serif}#admbar span,#admbar a{white-space:nowrap}#admbar a{color:#9cc2ff;text-decoration:none}</style><div id="admbar"><span>Studio Admin \u00b7 Unlimited</span><a href="/admin">\u2190 Dasbor</a></div>';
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
const fail = (res, e) => res.status(500).json({ ok: false, error: String((e && e.message) || e) });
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
app.put('/admin/api/logo', guard, jsonBody, async (req, res) => {
  try {
    const id = req.body ? req.body.id : null, old = await logoId(true);
    if (id !== null && (!isId(id) || !(await imgGet(id)))) return res.status(400).json({ ok: false, error: 'Gambar tidak ditemukan. Unggah ulang.' });
    await kvSet('logo', { id: id || null });
    LOGO_C = { t: Date.now(), id: id || null };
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




// ===== VIP: pesanan, akun acak, login, dan batas pemakaian gratis =====
const LIM_DEF = { jj: 2, lain: 2 }; // bawaan jatah gratis per hari PER KATEGORI, dipakai bersama semua fitur di kategori itu (reset 00:00 WIB), bisa diubah dari dasbor admin
const FEATS = [
  { id: 'tanyaustaz', n: 'Ustad Meme', c: 'jj' }, { id: 'wmp', n: 'Windows Media Player', c: 'jj' }, { id: 'teksputih', n: 'Foto Background Putih', c: 'jj' },
  { id: 'teksputihvideo', n: 'Video Background Putih', c: 'jj' }, { id: 'chatwa', n: 'Chat WA', c: 'jj' }, { id: 'chatwa2', n: 'Chat WA 2 Arah', c: 'jj' }, { id: 'chatwaprofil', n: 'Notif WA Profil', c: 'jj' }, { id: 'lobbyml', n: 'Loby ML', c: 'jj' }, { id: 'lobiff', n: 'Loby FF', c: 'jj' }, { id: 'gameplayml', n: 'Gameplay ML', c: 'jj' },
  { id: 'stiker', n: 'Brat Stiker WA', c: 'lain' }, { id: 'mp4mp3', n: 'MP4 ke MP3', c: 'lain' }, { id: 'lirik', n: 'Lirik Lagu', c: 'lain' },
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
async function usageGet(did) { const u = await kvGet('use:' + did, null), dk = dayKey(); return u && u.d === dk && u.f ? u : { d: dk, f: {} }; }
const vipTok = (id, exp) => id + '.' + exp + '.' + sign('vip:' + id + ':' + exp);
async function vipOf(req) {
  const t = cookieGet(req, 'alz_v').split('.');
  if (t.length !== 3 || !isId(t[0])) return null;
  const exp = +t[1];
  if (!(exp > Date.now()) || !safeEq(t[2], sign('vip:' + t[0] + ':' + exp))) return null;
  const u = (await kvGet('vipusers', [])).find(x => x.id === t[0]);
  return u && u.expiresAt && u.expiresAt > Date.now() ? u : null;
}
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

// ===== Pantauan: pengunjung, riwayat pemakaian (teks/tautan), panduan bukti transfer =====
const GUIDE_DEF = '1. Nominal transfer harus sama persis dengan total pesanan.\n2. Tanggal, jam, dan status berhasil terlihat jelas.\n3. Nama atau nomor tujuan pembayaran ikut terlihat.\n4. Foto utuh, tidak terpotong, tidak buram, dan tidak diedit.\n5. Satu foto untuk satu pesanan, lalu isi nomor WhatsApp yang aktif.';
const cleanGuide = v => {
  v = v && typeof v === 'object' ? v : {};
  const imgs = (Array.isArray(v.imgs) ? v.imgs : []).slice(0, 4).filter(x => x && isId(x.id)).map(x => ({ id: x.id, cap: txt(x.cap, 80) }));
  const text = String(v.text == null ? GUIDE_DEF : v.text).replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, 900);
  return { text, imgs, on: v.on !== false };
};
// Catat pemakaian yang BERHASIL: siapa, layanan apa, dan teks/tautan yang dimasukkan (maks 150 entri terakhir).
async function logAct(f, who, d) {
  if (!FEAT_IDS.has(f)) return;
  d = String(d == null ? '' : d).replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, f === 'lirik' ? 600 : 240);
  const a = await kvGet('acts', null), list = Array.isArray(a) ? a : [];
  list.unshift({ t: Date.now(), f, w: String(who || '?').slice(0, 40), d });
  await kvSet('acts', list.slice(0, 150));
}
// Hitung pengunjung beranda: perangkat unik (cookie), unik per hari, dan total kunjungan. Admin dan bot tidak dihitung.
async function trackVisit(req, res) {
  try {
    if (authed(req) || /bot|crawl|spider|slurp|preview|facebookexternalhit|headless/i.test(String(req.headers['user-agent'] || ''))) return;
    const isNew = !/^[a-f0-9]{24}$/.test(cookieGet(req, 'alz_did')), dk = dayKey(), firstToday = cookieGet(req, 'alz_vd') !== dk;
    didOf(req, res);
    if (firstToday) res.append('Set-Cookie', ckPut(req, 'alz_vd', dk, 172800));
    const s = (await kvGet('vis', null)) || {};
    s.d = s.d || {};
    const day = s.d[dk] || (s.d[dk] = { u: 0, v: 0 });
    day.v++; s.tv = (s.tv || 0) + 1;
    if (firstToday) day.u++;
    if (isNew) s.tu = (s.tu || 0) + 1;
    if (!s.since) s.since = Date.now();
    Object.keys(s.d).sort().slice(0, -60).forEach(k => delete s.d[k]);
    await kvSet('vis', s);
  } catch (e) { statErr(e); }
}

// Riwayat lama (sebelum ada pencatatan teks/tautan): diambil dari statistik pemakaian yang sudah ada.
function legacyUniq(st) { const k = new Set(); Object.values((st && st.f) || {}).forEach(e => Object.keys((e && e.u) || {}).forEach(x => k.add(x))); return k.size; }
function mergeActs(acts, st) {
  acts = Array.isArray(acts) ? acts : [];
  const cut = acts.length ? acts[acts.length - 1].t : Infinity, old = [];
  Object.entries((st && st.f) || {}).forEach(([f, e]) => Object.entries((e && e.u) || {}).forEach(([w, x]) => { if (FEAT_IDS.has(f) && x && x.l && x.l < cut) old.push({ t: x.l, f, w, d: '', old: x.n || 1 }); }));
  return acts.concat(old).sort((a, b) => b.t - a.t).slice(0, 300).map(x => ({ ...x, n: featName(x.f) }));
}
function visSummary(s, now, st) {
  s = s || {};
  const dk = dayKey(), d = s.d || {}, days = [];
  for (let i = 6; i >= 0; i--) { const k = new Date(now + 7 * 3600e3 - i * 86400e3).toISOString().slice(0, 10), x = d[k] || {}; days.push({ d: k, u: x.u || 0, v: x.v || 0 }); }
  const td = d[dk] || {};
  return { tu: (s.tu || 0) + legacyUniq(st), tv: s.tv || 0, tdu: td.u || 0, tdv: td.v || 0, days, since: s.since || null };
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
    if (cap.site && cap.secret) {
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
    if (!u.expiresAt) { u.activatedAt = Date.now(); u.expiresAt = u.activatedAt + u.days * 86400e3; await kvSet('vipusers', users); }
    res.append('Set-Cookie', ckPut(req, 'alz_v', vipTok(u.id, u.expiresAt), Math.max(60, Math.floor((u.expiresAt - Date.now()) / 1000))));
    res.json({ ok: true });
  } catch (e) { fail(res, e); }
});
app.post('/vip/logout', (req, res) => { res.append('Set-Cookie', ckPut(req, 'alz_v', '', 0)); res.json({ ok: true }); });

// --- Admin: setujui pesanan, lihat dan hapus akun VIP ---
const vipData = async () => {
  const orders = (await kvGet('orders', [])).map(({ pw, ...o }) => o);
  const users = (await kvGet('vipusers', [])).map(u => ({ id: u.id, user: u.user, pass: decPw(u.pw), planName: u.planName, days: u.days, perm: !!u.perm, createdAt: u.createdAt, activatedAt: u.activatedAt, expiresAt: u.expiresAt, trial: !!u.trial }));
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
    res.json({ ok: true, cfg, cats: CATN, feats, vis: visSummary(await kvGet('vis', null), now, s), recent: mergeActs(acts0, s).slice(0, 6), statErr: STAT_ERR, days, top, vu, since: s.since || null,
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
    await kvSet('cfg', next); CFG_C = { t: Date.now(), v: next };
    const back = cleanCfg(await kvGet('cfg', null));
    if (back.ch !== next.ch || back.tr !== next.tr || back.wa !== next.wa) return res.status(500).json({ ok: false, error: 'Gagal tersimpan di database. Cek koneksi Supabase.' });
    res.json({ ok: true, cfg: back, persisted: hasDb() });
  } catch (e) { fail(res, e); }
});
app.post('/admin/api/stats/reset', guard, jsonBody, async (req, res) => {
  try { await kvSet('stats', { f: {}, d: {}, since: Date.now() }); res.json({ ok: true }); } catch (e) { fail(res, e); }
});

// ===== Free Trial 7 hari: syarat follow saluran + simpan kontak admin, bukti 2 foto, admin menyetujui =====
const TRIAL_DAYS = 7, TRIAL_RATE = new Map();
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

// HTML beranda lengkap dengan logo (dipakai oleh / dan /admin/studio)
async function homeHtml() {
  return await withLogo(HTML);
}
app.get('/', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const [h] = await Promise.all([homeHtml(), trackVisit(req, res)]);
  res.type('html').send(h);
});
app.use((req, res) => res.redirect('/'));
module.exports = app;
