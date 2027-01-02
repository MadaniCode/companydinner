/* Visits, counted with GoatCounter. No cookies, no names, nothing anyone types. Say no once and nothing here runs again. */
(()=>{
const me=document.currentScript,door=me&&me.hasAttribute('data-door'),K='company-count';
const get=()=>{try{return localStorage.getItem(K)}catch(_){return null}},set=v=>{try{localStorage.setItem(K,v)}catch(_){}};
const page=location.host+location.pathname,sent=new Set(),q=[];let on=get()!=='no',busy=0;
const pump=()=>{if(busy||!q.length)return;if(!on){q.length=0;return}
  if(!window.goatcounter||!goatcounter.count){busy=setTimeout(()=>{busy=0;pump()},400);return}
  goatcounter.count({path:q.shift(),event:true});busy=setTimeout(()=>{busy=0;pump()},400)};
const note=n=>{if(!on||door||sent.has(n))return;sent.add(n);q.push(page+' : '+n);pump()};   /* each thing once a visit to the page */
if(on){window.goatcounter={path:p=>location.host+p+(door?' (password)':'')};
  const s=document.createElement('script');s.async=true;s.dataset.goatcounter='https://madani.goatcounter.com/count';s.src='https://gc.zgo.at/count.js';document.body.appendChild(s)}
if(on&&!door){
  /* how far down */
  let t=0;addEventListener('scroll',()=>{if(t)return;t=setTimeout(()=>{t=0;const h=document.documentElement,r=h.scrollHeight-innerHeight;if(r<300)return;const d=scrollY/r;for(const[a,n]of[[.25,'read a quarter'],[.5,'read half'],[.75,'read three quarters'],[.97,'read to the end']])if(d>=a)note(n)},250)},{passive:true});
  /* how long, only while the page is in front */
  let sec=0;const c=setInterval(()=>{if(document.hidden)return;sec++;const n={10:'stayed 10 seconds',30:'stayed 30 seconds',60:'stayed 1 minute',180:'stayed 3 minutes'}[sec];if(n)note(n);if(sec>180)clearInterval(c)},1000);
  /* what gets pressed. Guests are never named here */
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('a,button');if(!b||b.closest('.cv'))return;const h=b.getAttribute('href')||'';
    if(h.startsWith('mailto:'))note('pressed email');
    else if(/^https?:/.test(h)&&b.host!==location.host)note('left for '+b.host.replace(/^www\./,''));
    else if(b.id==='idxbtn')note('opened the menu');
    else if(b.matches('.gname'))note('opened a guest');
    else if(b.matches('.shot'))note('opened a photo');
    else if(b.matches('button[data-t]'))note('turned a candle');
    else if(/#list$/.test(h)||b.matches('.join'))note('pressed join the list')},true);
  /* the list: started, tried, joined. Never what was typed */
  document.addEventListener('focusin',e=>{if(e.target.matches('form input:not([type=hidden])'))note('list, started')});
  let tried=false;document.addEventListener('submit',()=>{tried=true;note('list, pressed send')},true);
  new MutationObserver(m=>{if(tried&&m.some(x=>x.target.classList&&x.target.classList.contains('sent')))note('list, joined')}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
}
const stop=()=>{set('no');on=false;q.length=0},ok=()=>set('yes');
/* the switch on the privacy page */
document.querySelectorAll('[data-count]').forEach(b=>{const w=()=>{b.textContent=get()==='no'?'Count me again':'Don\u2019t count me'};w();b.hidden=false;b.addEventListener('click',()=>{if(get()==='no'){ok();location.reload()}else{stop();w()}const p=document.querySelector('.cv');if(p)p.remove()})});
if(get()||/^\/privacy/.test(location.pathname))return;
const st=document.createElement('style');st.textContent=`.cv{position:fixed;z-index:60;right:var(--m,20px);bottom:var(--m,20px);left:auto;width:350px;max-width:none;margin:0;padding:0;box-sizing:border-box;background:#fff;color:#0a0a0a;border:1px solid #0a0a0a;font:400 15px/1.35 "Grot","Arial Narrow",Arial,sans-serif;text-align:left;animation:cvin .4s cubic-bezier(.2,.7,.2,1)}
.cv p{margin:0!important;padding:12px 12px 14px!important;font:inherit;max-width:none;text-align:left}@media(max-width:900px){.cv{left:var(--m,20px);width:auto}}@media(min-width:600px) and (max-width:900px){.cv{left:auto;width:350px}}.cv p a{color:inherit;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}
.cv div{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid #0a0a0a}
.cv button{all:unset;box-sizing:border-box;min-height:44px;display:flex;align-items:center;justify-content:center;cursor:pointer;font:inherit;-webkit-tap-highlight-color:transparent}
.cv button+button{border-left:1px solid #0a0a0a}.cv button:focus-visible{outline:2px solid #0a0a0a;outline-offset:-5px}
@media(hover:hover){.cv button:hover{background:#0a0a0a;color:#fff}}
@keyframes cvin{from{opacity:0;translate:0 8px}}@media(prefers-reduced-motion:reduce){.cv{animation:none}}@media print{.cv{display:none}}`;
const d=document.createElement('section');d.className='cv';d.setAttribute('aria-label','Privacy');
d.innerHTML='<p>We count what gets used here so we can make it better. No names, no adverts. <a href="/privacy/">Privacy</a></p><div><button type="button">Don\u2019t count me</button><button type="button">That\u2019s fine</button></div>';
const[no,yes]=d.querySelectorAll('button');no.onclick=()=>{stop();d.remove()};yes.onclick=()=>{ok();d.remove()};
setTimeout(()=>{if(!get()&&document.body&&!document.querySelector('.cv')){document.head.appendChild(st);document.body.appendChild(d)}},900);
})();
