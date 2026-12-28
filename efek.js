// Efek kaca bening, animasi, dan loading. Hanya transform/opacity yang dianimasikan agar ringan.
// Mau kembali ke tampilan lama: hapus pemanggilan require('./efek') di tampilan.js.
module.exports = `<style>
:root,:root[data-theme=dark]{--bg:#12040a;--sf:rgba(255,255,255,.06);--sf2:rgba(255,255,255,.09);--line:rgba(255,255,255,.14);--ac:#ff3b52;--ac2:#ff8c9a;--g1:#c1121f;--g2:#ff3b52;--gold:#ff6b7a;--bt1:#a30f22;--bt2:#e0293f}
:root[data-theme=light]{--sf:rgba(255,255,255,.55);--sf2:rgba(255,255,255,.7);--line:rgba(30,50,90,.14)}
html{background:var(--bg)}
html body{background:transparent}
body::before{content:"";position:fixed;inset:-12%;z-index:-1;pointer-events:none;background:radial-gradient(40% 30% at 15% 18%,rgba(220,20,45,.38),transparent 70%),radial-gradient(45% 35% at 90% 45%,rgba(190,20,110,.30),transparent 70%),radial-gradient(50% 35% at 30% 92%,rgba(255,50,30,.22),transparent 70%);animation:fxdrift 18s ease-in-out infinite alternate}
@keyframes fxdrift{to{transform:translate3d(4%,-3%,0) scale(1.06)}}
html body header,html body nav,html body .toast{background:rgba(30,5,11,.5);-webkit-backdrop-filter:blur(12px) saturate(1.4);backdrop-filter:blur(12px) saturate(1.4);border-color:var(--line)}
html[data-theme=light] body header,html[data-theme=light] body nav{background:rgba(255,255,255,.55)}
html body .toast{color:var(--tx);border:1px solid var(--line)}
html body header nav{background:none;-webkit-backdrop-filter:none;backdrop-filter:none}
html body .panel,html body .card,html body .plan{background:linear-gradient(145deg,rgba(255,255,255,.11),rgba(255,255,255,.025));border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 8px 22px rgba(0,0,0,.22);border-radius:18px}
html[data-theme=light] body .panel,html[data-theme=light] body .card,html[data-theme=light] body .plan{background:var(--sf);box-shadow:inset 0 1px 0 #fff,0 8px 22px rgba(30,50,90,.1)}
html body .mdl>*,html body .sheet,html body .okf{background-color:rgba(32,7,14,.95);border:1px solid var(--line)}
html[data-theme=light] body .mdl>*,html[data-theme=light] body .sheet,html[data-theme=light] body .okf{background-color:rgba(255,255,255,.95)}
html body .plan.on{border-color:var(--ac);background:rgba(255,59,82,.18)}
html body .btn:not(.ghost){background:linear-gradient(135deg,var(--g1,#2563eb),var(--g2,#38bdf8));box-shadow:0 6px 18px rgba(225,29,55,.4),inset 0 1px 0 rgba(255,255,255,.3)}
.card,.btn,.plan,.ib,.vbtn{transition:transform .22s cubic-bezier(.2,.8,.2,1)!important;-webkit-tap-highlight-color:transparent}
.card:active,.btn:active,.plan:active,.ib:active,.vbtn:active{transform:scale(.95)!important}
@media(hover:hover){.card:hover{transform:translateY(-4px)}}
.view.on{animation:fxin .42s cubic-bezier(.2,.8,.2,1) backwards!important}
.view.on .card{animation:fxin .45s cubic-bezier(.2,.8,.2,1) backwards}
.view.on .card:nth-child(3n+2){animation-delay:.06s}.view.on .card:nth-child(3n){animation-delay:.12s}
@keyframes fxin{from{opacity:0;transform:translate3d(0,18px,0) scale(.97)}}

#fxl{position:fixed;inset:0;z-index:9999;animation:fxgone 0s 11s forwards}
#fxl em{position:absolute;inset:0;background:#000;transition:opacity .7s}
#fxl video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .55s,transform .7s cubic-bezier(.6,0,.2,1)}
#fxl b{position:absolute;left:0;right:0;top:66%;margin:auto;width:max-content;font:300 32px/1.2 var(--ft,sans-serif);letter-spacing:.06em;color:#fff;animation:fxchar .8s 5s backwards;transition:transform .75s cubic-bezier(.7,0,.2,1),opacity .4s}
#fxl.end{pointer-events:none}
#fxl.end em,#fxl.end video{opacity:0}
#fxl.end video{transform:scale(1.35)}
@media(min-aspect-ratio:1/1){#fxl video{object-fit:contain}}
:root[data-theme=light]{--bg:#fff4f5;--ac:#c1121f;--ac2:#c1121f;--line:rgba(110,20,35,.16)}
html body .wa,html body .blue{background:linear-gradient(135deg,#c1121f,#ff3b52);color:#fff;box-shadow:0 8px 24px rgba(225,29,55,.4)}
body.lolos .wrap{transition:opacity .45s,transform .45s;opacity:0;transform:scale(1.15)}
#fxbg{position:fixed;left:0;top:0;width:100%;height:100%;object-fit:cover;z-index:-2;pointer-events:none}
html body::before{inset:0;animation:none;background:radial-gradient(60% 35% at 15% 12%,rgba(220,20,45,.45),transparent 70%),radial-gradient(60% 40% at 90% 90%,rgba(190,10,50,.4),transparent 70%),rgba(18,4,10,.55)}
:root[data-theme=light] body::before{opacity:1;background:rgba(255,244,245,.72)}
@keyframes fxgone{to{visibility:hidden}}
@keyframes fxchar{from{opacity:0;transform:translate3d(0,20px,0) scale(1.3)}}
.fxwait section.card,.fxwait .view.on,.fxwait .view.on .card,.fxwait header,.fxwait .ivid{animation-play-state:paused!important}
html body section.card{animation:fxfade .7s .15s cubic-bezier(.2,.8,.2,1) backwards}
html body header{animation:fxdown .5s cubic-bezier(.2,.8,.2,1) backwards}
html body .ivid{animation:fxzoom .7s cubic-bezier(.2,.8,.2,1) backwards}
@keyframes fxfade{from{opacity:0;transform:scale(1)}}
@keyframes fxdown{from{opacity:0;transform:translate3d(0,-100%,0)}}
@keyframes fxzoom{from{opacity:0;transform:scale(.9)}}
html body .vbtn span{display:inline!important}
html body .fxkeluar{margin:4px 0 28px;text-decoration:none}
#fxs{position:fixed;top:-10%;bottom:-10%;left:0;width:60%;z-index:9998;pointer-events:none;opacity:0;background:linear-gradient(90deg,transparent,rgba(255,45,75,.32),rgba(255,255,255,.22),transparent)}
#fxs.go{animation:fxsweep .5s cubic-bezier(.6,0,.2,1)}
@keyframes fxsweep{from{opacity:1;transform:translate3d(-110%,0,0) skewX(-14deg)}to{opacity:1;transform:translate3d(190%,0,0) skewX(-14deg)}}
@media(prefers-reduced-motion:reduce){#fxl,#fxs,body::before{display:none!important;animation:none}.view.on,.view.on .card{animation:none!important}}
#fxl b,html body section#home h1,html body header .wm{font-weight:300!important;letter-spacing:.06em!important;background:linear-gradient(145deg,rgba(255,255,255,.2),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.26);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 24px rgba(0,0,0,.25)}
#fxl b,html body section#home h1{padding:8px 22px;border-radius:18px}
html body section#home h1{display:inline-block}
html body header .wm{padding:3px 12px;border-radius:11px}
html[data-theme=light] body header .wm,html[data-theme=light] body section#home h1{border-color:rgba(30,50,90,.18);background:rgba(255,255,255,.55)}
</style>
<video id="fxbg" src="/bg.mp4" muted autoplay loop playsinline webkit-playsinline preload="auto" aria-hidden="true"></video><div id="fxl" aria-hidden="true"><em></em><video src="/loading.mp4" muted autoplay playsinline webkit-playsinline preload="auto"></video><b>AlzTools</b></div><div id="fxs" aria-hidden="true"></div>
<script>(function(){var d=document,h=d.documentElement,l=d.getElementById('fxl'),s=d.getElementById('fxs'),v=l.querySelector('video'),x=0,g=d.getElementById('fxbg');
h.classList.add('fxwait');v.muted=true;
function play(e){if(!e)return;try{e.currentTime=0}catch(_){}var p=e.play();if(p&&p.catch)p.catch(function(){})}
function done(){if(x)return;x=1;var b=l.querySelector('b'),t=d.querySelector('section#home h1,header .wm'),r=t&&t.getBoundingClientRect();
h.classList.remove('fxwait');l.classList.add('end');play(g);
if(r&&r.height){var g=d.createRange();g.selectNodeContents(b);var o=g.getBoundingClientRect();g.selectNodeContents(t);r=g.getBoundingClientRect();t.style.visibility='hidden';
b.style.animation='none';b.style.transform='translate('+(r.left+r.width/2-o.left-o.width/2)+'px,'+(r.top+r.height/2-o.top-o.height/2)+'px) scale('+(r.height/o.height)+')'}else b.style.opacity=0;
setTimeout(function(){if(t)t.style.visibility='';l.remove()},780)}
v.onended=v.onerror=l.onclick=done;setTimeout(done,9500);
d.addEventListener('touchstart',function(){if(g.paused){var q=g.play();if(q&&q.catch)q.catch(function(){})}},{passive:true});
var p=v.play();if(p&&p.catch)p.catch(function(){setTimeout(done,900)});
if(matchMedia('(prefers-reduced-motion:reduce)').matches)done();
d.addEventListener('DOMContentLoaded',function(){var m=d.querySelector('section#home.view');if(m)m.insertAdjacentHTML('beforeend','<a class="btn ghost fxkeluar" href="/keluar">Keluar dari akun</a>')});
addEventListener('hashchange',function(){s.classList.remove('go');void s.offsetWidth;s.classList.add('go')});
})();</script>`;
