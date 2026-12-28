// Efek kaca bening, animasi, dan loading. Hanya transform/opacity yang dianimasikan agar ringan.
// Mau kembali ke tampilan lama: hapus pemanggilan require('./efek') di tampilan.js.
module.exports = `<style>
:root,:root[data-theme=dark]{--bg:#0c0a12;--sf:rgba(255,255,255,.06);--sf2:rgba(255,255,255,.09);--line:rgba(255,255,255,.14);--ac:#ff3d5e;--ac2:#ff7289;--g1:#e11d48;--g2:#ff4d6d}
:root[data-theme=light]{--sf:rgba(255,255,255,.55);--sf2:rgba(255,255,255,.7);--line:rgba(30,50,90,.14)}
html{background:var(--bg)}
html body{background:transparent}
body::before{content:"";position:fixed;inset:-12%;z-index:-1;pointer-events:none;background:radial-gradient(40% 30% at 15% 18%,rgba(255,45,85,.34),transparent 70%),radial-gradient(45% 35% at 90% 45%,rgba(124,58,237,.30),transparent 70%),radial-gradient(50% 35% at 30% 92%,rgba(37,99,235,.24),transparent 70%);animation:fxdrift 18s ease-in-out infinite alternate}
@keyframes fxdrift{to{transform:translate3d(4%,-3%,0) scale(1.06)}}
html body header,html body nav,html body .toast{background:rgba(14,12,22,.45);-webkit-backdrop-filter:blur(12px) saturate(1.4);backdrop-filter:blur(12px) saturate(1.4);border-color:var(--line)}
html[data-theme=light] body header,html[data-theme=light] body nav{background:rgba(255,255,255,.55)}
html body .toast{color:var(--tx);border:1px solid var(--line)}
html body header nav{background:none;-webkit-backdrop-filter:none;backdrop-filter:none}
html body .panel,html body .card,html body .plan{background:linear-gradient(145deg,rgba(255,255,255,.11),rgba(255,255,255,.025));border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 8px 22px rgba(0,0,0,.22);border-radius:18px}
html[data-theme=light] body .panel,html[data-theme=light] body .card,html[data-theme=light] body .plan{background:var(--sf);box-shadow:inset 0 1px 0 #fff,0 8px 22px rgba(30,50,90,.1)}
html body .mdl>*,html body .sheet,html body .okf{background-color:rgba(22,18,32,.94);border:1px solid var(--line)}
html[data-theme=light] body .mdl>*,html[data-theme=light] body .sheet,html[data-theme=light] body .okf{background-color:rgba(255,255,255,.95)}
html body .plan.on{border-color:var(--ac);background:rgba(255,61,94,.18)}
html body .btn:not(.ghost){background:linear-gradient(135deg,var(--g1,#e11d48),var(--g2,#ff4d6d));box-shadow:0 6px 18px rgba(225,29,72,.35),inset 0 1px 0 rgba(255,255,255,.3)}
.card,.btn,.plan,.ib,.vbtn{transition:transform .22s cubic-bezier(.2,.8,.2,1)!important;-webkit-tap-highlight-color:transparent}
.card:active,.btn:active,.plan:active,.ib:active,.vbtn:active{transform:scale(.95)!important}
@media(hover:hover){.card:hover{transform:translateY(-4px)}}
.view.on{animation:fxin .42s cubic-bezier(.2,.8,.2,1) backwards!important}
.view.on .card{animation:fxin .45s cubic-bezier(.2,.8,.2,1) backwards}
.view.on .card:nth-child(3n+2){animation-delay:.06s}.view.on .card:nth-child(3n){animation-delay:.12s}
@keyframes fxin{from{opacity:0;transform:translate3d(0,18px,0) scale(.97)}}

#fxl{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;animation:fxgone 0s 2.1s forwards}
#fxl i{position:absolute;left:0;right:0;height:50.5%;background:#08060e;animation:fxup .55s 1.5s cubic-bezier(.76,0,.24,1) forwards}
#fxl i:first-child{top:0}#fxl i+i{bottom:0;animation-name:fxdown}
#fxl s{position:absolute;width:300px;height:300px;border-radius:50%;text-decoration:none;background:radial-gradient(circle,rgba(255,45,85,.75),rgba(124,58,237,.35) 40%,transparent 68%);animation:fxburst 1.7s ease-out forwards}
#fxl b{position:relative;display:flex;font:600 40px/1 Georgia,serif;letter-spacing:.14em;color:#fff;animation:fxout .35s 1.35s forwards}
#fxl b span{animation:fxchar .6s cubic-bezier(.2,.9,.2,1) backwards}
#fxl u{position:absolute;left:0;right:0;top:50%;height:2px;background:linear-gradient(90deg,transparent,#fff,transparent);animation:fxline .7s .85s cubic-bezier(.7,0,.2,1) both}
.fxskip #fxl{display:none}
@keyframes fxgone{to{visibility:hidden}}
@keyframes fxup{to{transform:translate3d(0,-101%,0)}}
@keyframes fxdown{to{transform:translate3d(0,101%,0)}}
@keyframes fxburst{0%{opacity:0;transform:scale(.2)}45%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(2.4)}}
@keyframes fxchar{from{opacity:0;transform:translate3d(0,26px,0) scale(1.7)}}
@keyframes fxout{to{opacity:0;transform:scale(1.25)}}
@keyframes fxline{0%{opacity:0;transform:scaleX(0)}50%{opacity:1}100%{opacity:0;transform:scaleX(1)}}
#fxs{position:fixed;top:-10%;bottom:-10%;left:0;width:60%;z-index:9998;pointer-events:none;opacity:0;background:linear-gradient(90deg,transparent,rgba(255,61,94,.28),rgba(255,255,255,.22),transparent)}
#fxs.go{animation:fxsweep .5s cubic-bezier(.6,0,.2,1)}
@keyframes fxsweep{from{opacity:1;transform:translate3d(-110%,0,0) skewX(-14deg)}to{opacity:1;transform:translate3d(190%,0,0) skewX(-14deg)}}
@media(prefers-reduced-motion:reduce){#fxl,#fxs,body::before{display:none!important;animation:none}.view.on,.view.on .card{animation:none!important}}
</style>
<div id="fxl" aria-hidden="true"><i></i><i></i><s></s><u></u><b></b></div><div id="fxs" aria-hidden="true"></div>
<script>(function(){var d=document,l=d.getElementById('fxl'),s=d.getElementById('fxs');
try{if(sessionStorage.getItem('fx')){d.documentElement.classList.add('fxskip')}else sessionStorage.setItem('fx','1')}catch(e){}
l.querySelector('b').innerHTML='AlzTools'.split('').map(function(c,i){return '<span style="animation-delay:'+(.15+i*.06)+'s">'+c+'</span>'}).join('');
function done(){if(!l.parentNode)return;l.remove();var v=d.querySelector('#vh video');if(v){try{v.currentTime=0}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){})}}
if(d.documentElement.classList.contains('fxskip'))l.remove();else{setTimeout(done,2100);l.onclick=done}
addEventListener('hashchange',function(){s.classList.remove('go');void s.offsetWidth;s.classList.add('go')});
})();</script>`;
