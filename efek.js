// Efek kaca bening, animasi, dan loading. Hanya transform/opacity yang dianimasikan agar ringan.
// Mau kembali ke tampilan lama: hapus pemanggilan require('./efek') di tampilan.js.
module.exports = `<style>
:root,:root[data-theme=dark]{--bg:#12040a;--sf:rgba(255,255,255,.06);--sf2:rgba(255,255,255,.09);--line:rgba(255,255,255,.14);--ac:#ff3b52;--ac2:#ff8c9a;--g1:#c1121f;--g2:#ff3b52;--gold:#ff6b7a;--bt1:#a30f22;--bt2:#e0293f}
:root[data-theme=light]{--sf:rgba(255,255,255,.55);--sf2:rgba(255,255,255,.7);--line:rgba(30,50,90,.14)}
html{background:var(--bg)}
html body{background:transparent}
body::before{content:"";position:fixed;inset:-12%;z-index:-1;pointer-events:none;background:radial-gradient(40% 30% at 15% 18%,rgba(220,20,45,.38),transparent 70%),radial-gradient(45% 35% at 90% 45%,rgba(190,20,110,.30),transparent 70%),radial-gradient(50% 35% at 30% 92%,rgba(255,50,30,.22),transparent 70%);animation:fxdrift 18s ease-in-out infinite alternate}
@keyframes fxdrift{to{transform:translate3d(4%,-3%,0) scale(1.06)}}
html body header,html body nav,html body .toast{background:rgba(30,5,11,.88);border-color:var(--line)}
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
.drh{position:absolute;inset:0;overflow:hidden;pointer-events:none;transition:opacity .4s}
.drh::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(138,0,12,.85),transparent 16%,transparent 84%,rgba(138,0,12,.85)),linear-gradient(#7a000a,rgba(122,0,10,0) 9%,transparent 86%,rgba(138,0,12,.7));animation:fxpulse 1.6s ease-in-out infinite alternate}
.drh::after{content:"";position:absolute;left:0;right:0;top:0;height:7px;background:#8a000c}
.drh s{position:absolute;top:0;background:linear-gradient(#8a000c,#b80014);border-radius:0 0 9px 9px;animation:fxdrip 4s cubic-bezier(.45,0,.3,1) both}
.drh s::after{content:"";position:absolute;bottom:-4px;left:-2px;right:-2px;aspect-ratio:1;border-radius:50%;background:#b80014}
@keyframes fxdrip{from{transform:translate3d(0,-105%,0)}}
@keyframes fxpulse{from{opacity:.55}to{opacity:1}}
#fxl.end .drh{opacity:0}
#fxl.end{pointer-events:none}
#fxl.end em,#fxl.end video{opacity:0}
@media(min-aspect-ratio:1/1){#fxl video{object-fit:contain}}
:root[data-theme=light]{--bg:#fff4f5;--ac:#c1121f;--ac2:#c1121f;--line:rgba(110,20,35,.16)}
html body .wa,html body .blue{background:linear-gradient(135deg,#c1121f,#ff3b52);color:#fff;box-shadow:0 8px 24px rgba(225,29,55,.4)}
body.lolos .wrap{transition:opacity .45s,transform .45s;opacity:0;transform:scale(1.15)}
#fxbg{position:fixed;left:0;top:0;width:100%;height:100%;height:100lvh;object-fit:cover;z-index:-2;pointer-events:none}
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
#fxl b{top:auto!important;bottom:calc(6% + env(safe-area-inset-bottom,0px));background:#0d0205!important;border-color:#b80014!important}
html body #grid .card:nth-child(4n+1){border-color:rgba(190,10,35,.6)}
html body #grid .card:nth-child(4n+1)::before{content:"";display:block;position:absolute;inset:0 0 auto 0;height:30px;opacity:1;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 110 30%27 preserveAspectRatio=%27xMidYMin slice%27%3E%3Cdefs%3E%3ClinearGradient id=%27g%27 x1=%270%27 y1=%270%27 x2=%270%27 y2=%271%27%3E%3Cstop offset=%270%27 stop-color=%27%236e0009%27/%3E%3Cstop offset=%271%27 stop-color=%27%23d4102a%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill=%27url%28%23g%29%27 d=%27M0 0H110V2L97.42 2.4C94.19 2.6 93.85 4.5 93.68 7L93.595 9.28C93.595 10.64 94.7 10.81 94.7 12C94.7 14.295 91.3 14.295 91.3 12C91.3 10.81 92.405 10.64 92.405 9.28L92.32 7C92.15 4.5 91.81 2.6 88.58 2.4L84.76 2.4C79.82 2.6 79.3 4.5 79.04 7L78.91 18.84C78.91 20.92 80.6 21.18 80.6 23C80.6 26.51 75.4 26.51 75.4 23C75.4 21.18 77.09 20.92 77.09 18.84L76.96 7C76.7 4.5 76.18 2.6 71.24 2.4L34.9 2.4C32.05 2.6 31.75 4.5 31.6 7L31.525 6.6C31.525 7.8 32.5 7.95 32.5 9C32.5 11.025 29.5 11.025 29.5 9C29.5 7.95 30.475 7.8 30.475 6.6L30.4 7C30.25 4.5 29.95 2.6 27.1 2.4L22.98 2.4C18.61 2.6 18.15 4.5 17.92 7L17.805 13.32C17.805 15.16 19.3 15.39 19.3 17C19.3 20.105 14.7 20.105 14.7 17C14.7 15.39 16.195 15.16 16.195 13.32L16.08 7C15.85 4.5 15.39 2.6 11.02 2.4L0 2Z%27/%3E%3Cellipse cx=%2716.195%27 cy=%2716.77%27 rx=%270.506%27 ry=%271.035%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%2730.475%27 cy=%278.85%27 rx=%270.33%27 ry=%270.675%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%2777.09%27 cy=%2722.74%27 rx=%270.5720000000000001%27 ry=%271.1700000000000002%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%2792.405%27 cy=%2711.83%27 rx=%270.374%27 ry=%270.765%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3C/svg%3E") 50% 0/100% auto no-repeat;pointer-events:none}
html body #grid .card:nth-child(4n+1)::after{content:"";position:absolute;left:70%;right:auto;top:22px;bottom:auto;width:4px;height:6px;border-radius:50%/65% 65% 38% 38%;background:#d4102a;opacity:0;pointer-events:none;animation:fxtes 3.2s ease-in infinite!important}
@keyframes fxtes{0%{opacity:0;transform:translate3d(0,0,0) scale(.6)}25%{opacity:1;transform:translate3d(0,2px,0)}75%,100%{opacity:0;transform:translate3d(0,38px,0)}}
.fxbl{position:absolute;inset:0;z-index:2;pointer-events:none;border-radius:inherit;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 360 46%27 preserveAspectRatio=%27xMidYMin slice%27%3E%3Cdefs%3E%3ClinearGradient id=%27g%27 x1=%270%27 y1=%270%27 x2=%270%27 y2=%271%27%3E%3Cstop offset=%270%27 stop-color=%27%236e0009%27/%3E%3Cstop offset=%271%27 stop-color=%27%23d4102a%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill=%27url%28%23g%29%27 d=%27M0 0H360V2L346.8 2.4C341.1 2.6 340.5 4.5 340.2 7L340.05 34.2C340.05 36.6 342 36.9 342 39C342 43.05 336 43.05 336 39C336 36.9 337.95 36.6 337.95 34.2L337.8 7C337.5 4.5 336.9 2.6 331.2 2.4L324.24 2.4C319.68 2.6 319.2 4.5 318.96 7L318.84 17.16C318.84 19.08 320.4 19.32 320.4 21C320.4 24.240000000000002 315.6 24.240000000000002 315.6 21C315.6 19.32 317.16 19.08 317.16 17.16L317.04 7C316.8 4.5 316.32 2.6 311.76 2.4L260.68 2.4C257.26 2.6 256.9 4.5 256.72 7L256.63 10.12C256.63 11.56 257.8 11.74 257.8 13C257.8 15.43 254.2 15.43 254.2 13C254.2 11.74 255.37 11.56 255.37 10.12L255.28 7C255.1 4.5 254.74 2.6 251.32 2.4L245.8 2.4C240.1 2.6 239.5 4.5 239.2 7L239.05 26.2C239.05 28.6 241 28.9 241 31C241 35.05 235 35.05 235 31C235 28.9 236.95 28.6 236.95 26.2L236.8 7C236.5 4.5 235.9 2.6 230.2 2.4L175.16 2.4C172.12 2.6 171.8 4.5 171.64 7L171.56 6.4399999999999995C171.56 7.72 172.6 7.88 172.6 9C172.6 11.16 169.4 11.16 169.4 9C169.4 7.88 170.44 7.72 170.44 6.4399999999999995L170.36 7C170.2 4.5 169.88 2.6 166.84 2.4L101.72 2.4C97.54 2.6 97.1 4.5 96.88 7L96.77 13.48C96.77 15.24 98.2 15.46 98.2 17C98.2 19.97 93.8 19.97 93.8 17C93.8 15.46 95.23 15.24 95.23 13.48L95.12 7C94.9 4.5 94.46 2.6 90.28 2.4L48.68 2.4C45.26 2.6 44.9 4.5 44.72 7L44.63 9.12C44.63 10.56 45.8 10.74 45.8 12C45.8 14.43 42.2 14.43 42.2 12C42.2 10.74 43.37 10.56 43.37 9.12L43.28 7C43.1 4.5 42.74 2.6 39.32 2.4L33.28 2.4C27.96 2.6 27.4 4.5 27.12 7L26.98 21.52C26.98 23.76 28.8 24.04 28.8 26C28.8 29.78 23.2 29.78 23.2 26C23.2 24.04 25.02 23.76 25.02 21.52L24.88 7C24.6 4.5 24.04 2.6 18.72 2.4L0 2Z%27/%3E%3Cellipse cx=%2725.02%27 cy=%2725.72%27 rx=%270.616%27 ry=%271.26%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%2743.37%27 cy=%2711.82%27 rx=%270.396%27 ry=%270.81%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%2795.23%27 cy=%2716.78%27 rx=%270.48400000000000004%27 ry=%270.9900000000000001%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%27170.44%27 cy=%278.84%27 rx=%270.35200000000000004%27 ry=%270.7200000000000001%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%27236.95%27 cy=%2730.7%27 rx=%270.66%27 ry=%271.35%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%27255.37%27 cy=%2712.82%27 rx=%270.396%27 ry=%270.81%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%27317.16%27 cy=%2720.76%27 rx=%270.528%27 ry=%271.08%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3Cellipse cx=%27337.95%27 cy=%2738.7%27 rx=%270.66%27 ry=%271.35%27 fill=%27%23ffb3ba%27 opacity=%27.75%27/%3E%3C/svg%3E") 50% 0/100% auto no-repeat}
.fxbl::before{content:"";position:absolute;inset:0;border-radius:inherit;border:1.5px solid #b80b22;box-shadow:inset 0 0 14px rgba(200,10,35,.55);animation:fxpulse 2.4s ease-in-out infinite alternate}
.fxbl i{position:absolute;left:93.8%;top:10.6vw;width:4px;height:6px;margin-left:-1px;border-radius:50%/65% 65% 38% 38%;background:#d4102a;opacity:0;animation:fxtes 3.6s ease-in 1s infinite}
.fxbl i+i{left:65.8%;top:8.6vw;animation-delay:2.7s}
@media(prefers-reduced-motion:reduce){.fxbl::before,.fxbl i{animation:none}}
@media(prefers-reduced-motion:reduce){html body #grid .card::after{animation:none!important}}
</style>
<div id="fxl" aria-hidden="true"><em></em><video src="/loading.mp4?v=3" muted autoplay playsinline webkit-playsinline preload="auto"></video><div class="drh" aria-hidden="true"><s style="left:2%;width:7px;height:19vh;animation-delay:0s"></s><s style="left:9%;width:4px;height:11vh;animation-delay:0.7s"></s><s style="left:17%;width:9px;height:27vh;animation-delay:0.2s"></s><s style="left:31%;width:5px;height:9vh;animation-delay:1.3s"></s><s style="left:48%;width:4px;height:6vh;animation-delay:0.9s"></s><s style="left:66%;width:6px;height:13vh;animation-delay:1.6s"></s><s style="left:78%;width:10px;height:24vh;animation-delay:0.4s"></s><s style="left:88%;width:5px;height:15vh;animation-delay:1.1s"></s><s style="left:95%;width:8px;height:31vh;animation-delay:0.1s"></s></div><b>AlzTools</b></div><div id="fxs" aria-hidden="true"></div>
<script>(function(){var d=document,h=d.documentElement,l=d.getElementById('fxl'),s=d.getElementById('fxs'),v=l.querySelector('video'),x=0,bg=d.getElementById('fxbg');
h.classList.add('fxwait');v.muted=true;
function play(e){if(!e)return;try{e.currentTime=0}catch(_){}var p=e.play();if(p&&p.catch)p.catch(function(){})}
function done(){if(x)return;x=1;var b=l.querySelector('b'),t=d.querySelector('section#home h1,header .wm'),r=t&&t.getBoundingClientRect();
h.classList.remove('fxwait');l.classList.add('end');play(bg);var k=d.querySelector('#vh video');if(k){var q=k.play();if(q&&q.catch)q.catch(function(){})}
if(r&&r.height){var g=d.createRange();g.selectNodeContents(b);var o=g.getBoundingClientRect();g.selectNodeContents(t);r=g.getBoundingClientRect();t.style.visibility='hidden';
b.style.animation='none';b.style.transform='translate('+(r.left+r.width/2-o.left-o.width/2)+'px,'+(r.top+r.height/2-o.top-o.height/2)+'px) scale('+(r.height/o.height)+')'}else b.style.opacity=0;
setTimeout(function(){if(t)t.style.visibility='';l.remove()},780)}
v.onended=v.onerror=l.onclick=done;setTimeout(done,9500);setTimeout(function(){if(v.currentTime<.1)done()},3000);
d.addEventListener('touchstart',function(){if(x&&bg&&bg.paused){var q=bg.play();if(q&&q.catch)q.catch(function(){})}},{passive:true});
var p=v.play();if(p&&p.catch)p.catch(function(){setTimeout(done,900)});
if(matchMedia('(prefers-reduced-motion:reduce)').matches)done();
d.addEventListener('DOMContentLoaded',function(){var bx=d.getElementById('vh');if(bx)bx.insertAdjacentHTML('beforeend','<div class="fxbl" aria-hidden="true"><i></i><i></i></div>');if(x)play(d.querySelector('#vh video'));var m=d.querySelector('section#home.view');if(m)m.insertAdjacentHTML('beforeend','<a class="btn ghost fxkeluar" href="/keluar">Keluar dari akun</a>')});
addEventListener('hashchange',function(){s.classList.remove('go');void s.offsetWidth;s.classList.add('go')});
})();</script>`;
