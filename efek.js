// Efek kaca bening, animasi, dan loading. Hanya transform/opacity yang dianimasikan agar ringan.
// Mau kembali ke tampilan lama: hapus pemanggilan require('./efek') di tampilan.js.
module.exports = `<style>
:root,:root[data-theme=dark]{--bg:#080d1c;--sf:rgba(255,255,255,.06);--sf2:rgba(255,255,255,.09);--line:rgba(255,255,255,.14);--ac:#4f8cff;--ac2:#7cc4ff;--g1:#2563eb;--g2:#38bdf8}
:root[data-theme=light]{--sf:rgba(255,255,255,.55);--sf2:rgba(255,255,255,.7);--line:rgba(30,50,90,.14)}
html{background:var(--bg)}
html body{background:transparent}
body::before{content:"";position:fixed;inset:-12%;z-index:-1;pointer-events:none;background:radial-gradient(40% 30% at 15% 18%,rgba(37,99,235,.34),transparent 70%),radial-gradient(45% 35% at 90% 45%,rgba(99,102,241,.30),transparent 70%),radial-gradient(50% 35% at 30% 92%,rgba(6,182,212,.22),transparent 70%);animation:fxdrift 18s ease-in-out infinite alternate}
@keyframes fxdrift{to{transform:translate3d(4%,-3%,0) scale(1.06)}}
html body header,html body nav,html body .toast{background:rgba(10,16,32,.45);-webkit-backdrop-filter:blur(12px) saturate(1.4);backdrop-filter:blur(12px) saturate(1.4);border-color:var(--line)}
html[data-theme=light] body header,html[data-theme=light] body nav{background:rgba(255,255,255,.55)}
html body .toast{color:var(--tx);border:1px solid var(--line)}
html body header nav{background:none;-webkit-backdrop-filter:none;backdrop-filter:none}
html body .panel,html body .card,html body .plan{background:linear-gradient(145deg,rgba(255,255,255,.11),rgba(255,255,255,.025));border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 8px 22px rgba(0,0,0,.22);border-radius:18px}
html[data-theme=light] body .panel,html[data-theme=light] body .card,html[data-theme=light] body .plan{background:var(--sf);box-shadow:inset 0 1px 0 #fff,0 8px 22px rgba(30,50,90,.1)}
html body .mdl>*,html body .sheet,html body .okf{background-color:rgba(14,20,38,.94);border:1px solid var(--line)}
html[data-theme=light] body .mdl>*,html[data-theme=light] body .sheet,html[data-theme=light] body .okf{background-color:rgba(255,255,255,.95)}
html body .plan.on{border-color:var(--ac);background:rgba(79,140,255,.18)}
html body .btn:not(.ghost){background:linear-gradient(135deg,var(--g1,#2563eb),var(--g2,#38bdf8));box-shadow:0 6px 18px rgba(37,99,235,.35),inset 0 1px 0 rgba(255,255,255,.3)}
.card,.btn,.plan,.ib,.vbtn{transition:transform .22s cubic-bezier(.2,.8,.2,1)!important;-webkit-tap-highlight-color:transparent}
.card:active,.btn:active,.plan:active,.ib:active,.vbtn:active{transform:scale(.95)!important}
@media(hover:hover){.card:hover{transform:translateY(-4px)}}
.view.on{animation:fxin .42s cubic-bezier(.2,.8,.2,1) backwards!important}
.view.on .card{animation:fxin .45s cubic-bezier(.2,.8,.2,1) backwards}
.view.on .card:nth-child(3n+2){animation-delay:.06s}.view.on .card:nth-child(3n){animation-delay:.12s}
@keyframes fxin{from{opacity:0;transform:translate3d(0,18px,0) scale(.97)}}

#fxl{position:fixed;inset:0;z-index:9999;display:grid;place-content:center;justify-items:center;gap:22px;background:#05040a;animation:fxgone 0s 8s forwards;transition:opacity .45s,transform .45s}
#fxl.end{opacity:0;transform:scale(1.12);pointer-events:none}
#fxl video{width:100vw;max-height:100vh;aspect-ratio:16/9;object-fit:contain;box-shadow:0 0 70px rgba(99,102,241,.55)}
#fxl b{font:600 30px/1 Georgia,serif;letter-spacing:.24em;color:#fff;animation:fxchar .8s .2s backwards}
@keyframes fxgone{to{visibility:hidden}}
@keyframes fxchar{from{opacity:0;transform:translate3d(0,20px,0) scale(1.3)}}
.fxwait .view.on,.fxwait .view.on .card,.fxwait header,.fxwait .ivid{animation-play-state:paused!important}
html body header{animation:fxdown .5s cubic-bezier(.2,.8,.2,1) backwards}
html body .ivid{animation:fxzoom .7s cubic-bezier(.2,.8,.2,1) backwards}
@keyframes fxdown{from{opacity:0;transform:translate3d(0,-100%,0)}}
@keyframes fxzoom{from{opacity:0;transform:scale(.9)}}
html body .vbtn span{display:inline!important}
html body .fxkeluar{margin:4px 0 28px;text-decoration:none}
#fxs{position:fixed;top:-10%;bottom:-10%;left:0;width:60%;z-index:9998;pointer-events:none;opacity:0;background:linear-gradient(90deg,transparent,rgba(79,140,255,.28),rgba(255,255,255,.22),transparent)}
#fxs.go{animation:fxsweep .5s cubic-bezier(.6,0,.2,1)}
@keyframes fxsweep{from{opacity:1;transform:translate3d(-110%,0,0) skewX(-14deg)}to{opacity:1;transform:translate3d(190%,0,0) skewX(-14deg)}}
@media(prefers-reduced-motion:reduce){#fxl,#fxs,body::before{display:none!important;animation:none}.view.on,.view.on .card{animation:none!important}}
</style>
<div id="fxl" aria-hidden="true"><video src="/loading.mp4" muted autoplay playsinline webkit-playsinline preload="auto"></video><b>AlzTools</b></div><div id="fxs" aria-hidden="true"></div>
<script>(function(){var d=document,h=d.documentElement,l=d.getElementById('fxl'),s=d.getElementById('fxs'),v=l.querySelector('video'),x=0;
h.classList.add('fxwait');v.muted=true;
function play(e){if(!e)return;try{e.currentTime=0}catch(_){}var p=e.play();if(p&&p.catch)p.catch(function(){})}
function done(){if(x)return;x=1;h.classList.remove('fxwait');l.classList.add('end');setTimeout(function(){l.remove()},500);play(d.querySelector('#vh video'))}
v.onended=v.onerror=l.onclick=done;setTimeout(done,6000);
var p=v.play();if(p&&p.catch)p.catch(function(){setTimeout(done,900)});
if(matchMedia('(prefers-reduced-motion:reduce)').matches)done();
d.addEventListener('DOMContentLoaded',function(){var m=d.querySelector('section#home.view');if(m)m.insertAdjacentHTML('beforeend','<a class="btn ghost fxkeluar" href="/keluar">Keluar dari akun</a>')});
addEventListener('hashchange',function(){s.classList.remove('go');void s.offsetWidth;s.classList.add('go')});
})();</script>`;
