// Titik masuk Vercel. Urutan di bawah penting, jangan ditukar.
const express = require('express');
const { authed, vipOf, gatePage, fail, homeHtml } = require('./backend-inti');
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

require('./backend-admin')(app);
require('./backend-fitur')(app);

app.get('/', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.type('html').send(await homeHtml());
});
app.use((req, res) => res.redirect('/'));
module.exports = app;
