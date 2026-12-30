const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const {shots,toys}=window.TOY,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const I={play:'<path d="M7 4.500v15l12-7.500z"/>',pause:'<path d="M8 5v14M16 5v14"/>',on:'<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>',off:'<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16.500 9.500l5 5M21.500 9.500l-5 5"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const toast=t=>{const b=$('#toast');b.textContent=t;b.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>b.classList.remove('on'),1600)};
async function copy(t){try{await navigator.clipboard.writeText(t)}catch{const a=el('textarea',{value:t});(($('#box').open&&$('#box'))||document.body).append(a);a.select();document.execCommand('copy');a.remove()}toast('Prompt copied')}

/* ---------- drag to compare ---------- */
function wipe(box,n){
  box.innerHTML='';const img=!!box.dataset.a,la=box.dataset.la||'Blocks',lb=box.dataset.lb||'Film';
  const r=el('input',{type:'range',min:0,max:100,step:.5,value:50});r.setAttribute('aria-label',`Compare: ${la} on the left, ${lb} on the right`);
  const A=el('span',{className:'la',textContent:la}),B=el('span',{className:'lb',textContent:lb});let x=50,draw=()=>{};
  const set=v=>{x=v;box.style.setProperty('--x',v+'%');A.style.opacity=v<14?0:1;B.style.opacity=v>86?0:1;draw()};
  r.oninput=()=>{box.touched=1;set(+r.value)};
  if(img){box.append(el('img',{src:box.dataset.b,alt:box.dataset.alt,loading:'lazy'}),el('img',{src:box.dataset.a,alt:'',className:'a',loading:'lazy'}),r,el('i',{className:'bar'}),A,B);set(50);return}
  /* one file holds both pictures, film on top and blocks under it, so they can never drift apart */
  const big='hero' in box.dataset,W=big?1280:960,H=W*9/16,c=el('canvas',{width:W,height:H}),g=c.getContext('2d'),v=el('video',{muted:true,loop:true,playsInline:true,preload:'auto'}),p=new Image();
  c.setAttribute('role','img');c.setAttribute('aria-label',`Shot ${+n}: the block plan next to the finished film`);v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.tabIndex=-1;
  draw=()=>{const s=v.readyState>1?v:p.complete&&p.naturalWidth?p:0;if(!s)return;
    const cut=(()=>{const R=box.getBoundingClientRect(),k=Math.max(R.width/W,R.height/H),vis=R.width/k,off=(W-vis)/2;return Math.round(off+vis*x/100)})();
    const q=(s.videoWidth||s.naturalWidth)/W;if(cut<W)g.drawImage(s,cut*q,0,(W-cut)*q,H*q,cut,0,W-cut,H);if(cut>0)g.drawImage(s,0,H*q,cut*q,H*q,0,0,cut,H)};
  p.onload=draw;p.src=`m/shots/${n}.webp`;
  const pb=el('button',{innerHTML:ic('play'),ariaLabel:'Play'}),sb=el('button',{innerHTML:ic('off'),ariaLabel:'Sound on'});
  let want=!calm,seen=false;const go=()=>{want&&seen?v.play().catch(()=>{}):v.pause()};
  const sync=()=>{pb.innerHTML=ic(v.paused?'play':'pause');pb.ariaLabel=v.paused?'Play':'Pause'};
  v.onplay=()=>{sync();const f=()=>{if(v.paused||!v.isConnected)return;draw();requestAnimationFrame(f)};f()};v.onpause=sync;v.onseeked=v.onloadeddata=draw;
  pb.onclick=()=>{want=v.paused;go()};
  sb.onclick=()=>{const m=!v.muted;if(!m)$$('video').forEach(o=>{if(o!==v){o.muted!==undefined&&o.closest('.wipe')?o.muted=true:o.pause()}});v.muted=m;$$('.ctl .s').forEach(b=>{b.innerHTML=ic('off');b.ariaLabel='Sound on'});sb.innerHTML=ic(m?'off':'on');sb.ariaLabel=m?'Sound on':'Sound off';if(!m&&v.paused){want=true;go()}};sb.className='s';
  const ctl=el('div',{className:'ctl'},sb,pb);box.append(v,c,r,el('i',{className:'bar'}),A,B,ctl);
  new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;if(seen&&!v.src)v.src=big?'m/hero.mp4':`m/shots/${n}.mp4`;go()},{threshold:.15}).observe(box);
  new ResizeObserver(draw).observe(box);set(50);
  if('hero' in box.dataset&&!calm){box.touched=0;const t0=performance.now()+900;set(100);r.value=100;(function f(t){if(box.touched)return;const k=Math.min(1,Math.max(0,(t-t0)/2600)),e=k<.5?4*k**3:1-(-2*k+2)**3/2;set(100-52*e);r.value=x;if(k<1)requestAnimationFrame(f)})(performance.now())}
}
$$('.wipe').forEach(b=>wipe(b,b.dataset.shot));

/* ---------- toys ---------- */
const box=$('#box');let cur='';
const open=(src,t,p)=>{const i=$('img',box);i.src=src;i.alt=t;$('h3',box).textContent=t;$('pre',box).textContent=p;cur=p;box.showModal();box.scrollTop=0};
$('.x',box).onclick=()=>box.close();$('.copy',box).onclick=()=>copy(cur);box.onclick=e=>{if(e.target===box)box.close()};
toys.forEach(t=>{const b=el('button',{},el('img',{src:`m/toys/${t.f}-t.webp`,alt:'',width:560,height:315,loading:'lazy'}),t.t);b.onclick=()=>open(`m/toys/${t.f}.webp`,t.t,t.p);$('#sheets').append(b)});

/* ---------- which block is which toy ---------- */
[['#3d2468','toy-04-robot','The tin robot'],['#23683a','group-01-soldiers-green','The green army'],['#a8743a','group-01b-soldiers-tan','The tan army'],['#f2c22c','toy-01-jet','The plane'],['#c05a86','toy-06-doll','The doll'],['#234a86','toy-02-knight','The knight'],['#6d1f28','toy-05-dragon','The dragon'],['#8a5a35','toy-09-pirate-ship','The pirate ship']].forEach(([c,f,t])=>{const l=el('li');l.style.setProperty('--c',c);l.innerHTML=`<i></i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg><img src="m/toys/${f}-t.webp" alt="" loading="lazy">`;l.append(t);$('#who').append(l)});

/* ---------- the prompt, in parts ---------- */
const split=p=>{const o=[['The shot','']];p.split('\n').forEach(l=>{/^[A-Z ]{4,20}$/.test(l)?o.push([l,'']):o.at(-1)[1]+=l+'\n'});return o.map(([h,t])=>[h,t.trim()])};
const say={'The shot':'Say the whole shot in one breath, and that it was filmed for real.','LOOK':'Describe a camera and real things. Grain, dust, worn paint.','THE CLIP':'The part that matters most. The clip is only a floor plan. Then name every block.','THE ROOM':'The blocks have no detail, so describe the rug and the furniture.','REFERENCES':'Give each picture one job, by number.','HOW THINGS MOVE':'Say what a toy is made of. That decides how it moves.','LIGHT':'Say where the light comes from, and what stays dark.','CAMERA':'Say how high, how it moves, and that it follows the clip.','MOTION':'Ask for normal speed. No slow motion.','SHOTS':'What happens, in order, with times.','SOUND':'List the sounds in order. No music, because we add that later.','RULES':'Everything that must not happen.'};
const nice=h=>h==='The shot'?h:h[0]+h.slice(1).toLowerCase(),R=split(shots.find(s=>s.n==='12').p),mark=(node,t)=>t.split(/(@(?:Image|Video)\d+)/).forEach(s=>node.append(/^@/.test(s)?el('em',{textContent:s}):s));
const tabs=$('#tabs'),pick=(i,f)=>{$$('button',tabs).forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1;if(i===j&&f){b.focus();b.scrollIntoView({block:'nearest',inline:'center'})}});const pr=el('pre');mark(pr,R[i][1]);$('#part').replaceChildren(el('h3',{textContent:say[R[i][0]]}),pr);$('#part').setAttribute('aria-labelledby','tab'+i)};
R.forEach(([h],i)=>{const b=el('button',{textContent:nice(h),id:'tab'+i});b.setAttribute('role','tab');b.setAttribute('aria-controls','part');b.onclick=()=>pick(i,1);tabs.append(b)});
tabs.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pick((R.findIndex((_,i)=>$('#tab'+i).tabIndex===0)+d+R.length)%R.length,1)}};pick(2);

/* ---------- all the shots ---------- */
const strip=$('#strip');
function show(n,user){const s=shots.find(q=>q.n===n);if(!s)return;
  $$('button',strip).forEach(b=>{const on=b.dataset.n===n;on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');if(on&&user)strip.scrollTo({left:b.offsetLeft-strip.clientWidth/2+66,behavior:calm?'auto':'smooth'})});
  const w=el('div',{className:'wipe'});$('#stage').replaceChildren(w);wipe(w,n);
  const cp=el('button',{className:'cta',textContent:'Copy prompt'});cp.onclick=()=>copy(s.p);
  const refs=el('div',{className:'refs'});s.r.forEach(([f,t],i)=>refs.append(el('div',{},el('img',{src:f.includes('/toys/')?f+'-t.webp':f+'.webp',alt:'',loading:'lazy'}),`${i+1}. ${t}`)));
  const side=el('div',{className:'side'},el('h3',{textContent:`${+n}. ${s.t}`}),el('p',{className:'small',textContent:`Muse Video 2 Reference · ${s.s} seconds · ${s.c} credits`}));
  if(s.w){const p=el('p',{className:'tip'});p.append(el('b',{textContent:'What we fixed: '}),s.w);side.append(p)}
  side.append(el('div',{className:'btns'},cp,el('a',{className:'quiet',href:`https://github.com/gengalabs/learn/raw/main/toy-film/m/shots/${n}-blocks.mp4`,target:'_blank',rel:'noopener',textContent:'Block clip'})),el('p',{className:'small',textContent:'Pictures wired in, in this order:'}),refs);
  const pr=el('pre');split(s.p).forEach(([h,t],i)=>{if(i)pr.append(el('b',{textContent:nice(h)}));mark(pr,t)});
  $('#info').replaceChildren(side,el('div',{className:'pbox'},pr));if(user)try{history.replaceState(null,'','#shot-'+(+n))}catch{}}
shots.forEach(s=>{const b=el('button',{},el('img',{src:`m/shots/${s.n}-t.webp`,alt:'',width:320,height:180,loading:'lazy'}),`${+s.n}. ${s.t}`);b.dataset.n=s.n;b.onclick=()=>show(s.n,1);strip.append(b)});
const at=()=>{const m=/^#shot-(\d+)$/.exec(location.hash);if(m){show(m[1].padStart(2,'0'),1);$('#shots').scrollIntoView();return 1}};at()||show('01');addEventListener('hashchange',at);

/* ---------- sound ---------- */
const sv=$('#ab video');$$('#ab button').forEach(b=>b.onclick=()=>{$$('#ab button').forEach(o=>o.setAttribute('aria-pressed',o===b));const t=sv.currentTime,on=!sv.paused;sv.src=`m/sound-${b.dataset.s}.mp4`;sv.onloadedmetadata=()=>{sv.currentTime=t;if(on)sv.play()};if(on||t)sv.load()});
$$('.player').forEach(v=>v.addEventListener('play',()=>{$$('.player').forEach(o=>o!==v&&o.pause());$$('.wipe video').forEach(o=>o.muted=true);$$('.ctl .s').forEach(b=>b.innerHTML=ic('off'))}));

/* ---------- where am I ---------- */
const S=$$('[data-step]');S.forEach(s=>$('#bar nav').append(el('a',{href:'#'+s.id,textContent:s.dataset.step})));
const where=()=>{const h=document.documentElement;let k=-1;S.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)k=i});$$('#bar nav a').forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));$('#now').textContent=k<0?'':S[k].dataset.step;$('#prog').style.setProperty('--p',scrollY/(h.scrollHeight-innerHeight||1))};
addEventListener('scroll',where,{passive:true});where();
