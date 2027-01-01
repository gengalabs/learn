const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const {pics,flights,build,code}=window.ROBOT,PATH=window.PATH,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const KIT='https://github.com/gengalabs/learn/raw/main/inside-the-robot/m/';
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const I={play:'<path d="M7 4.500v15l12-7.500z"/>',pause:'<path d="M8 5v14M16 5v14"/>',on:'<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>',off:'<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16.500 9.500l5 5M21.500 9.500l-5 5"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const toast=t=>{const b=$('#toast');b.textContent=t;b.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>b.classList.remove('on'),1600)};
async function copy(t,say='Prompt copied'){try{await navigator.clipboard.writeText(t)}catch{const a=el('textarea',{value:t});document.body.append(a);a.select();document.execCommand('copy');a.remove()}toast(say)}

/* ---------- drag to compare. 3D on the left, film on the right ---------- */
function wipe(box){
  box.innerHTML='';const la='3D',lb=box.dataset.lb||'Film';
  const r=el('input',{type:'range',min:0,max:100,step:.5,value:50});r.setAttribute('aria-label',`Compare: ${la} on the left, ${lb} on the right`);
  const A=el('span',{className:'la',textContent:la}),B=el('span',{className:'lb',textContent:lb});let x=50,draw=()=>{};
  const set=v=>{x=v;box.style.setProperty('--x',v+'%');A.style.opacity=v<10?0:1;B.style.opacity=v>90?0:1;draw()};
  r.oninput=()=>{box.touched=1;set(+r.value)};
  if(box.dataset.a){box.append(el('img',{src:box.dataset.b,alt:box.dataset.alt}),el('img',{src:box.dataset.a,alt:'',className:'a'}),r,el('i',{className:'bar'}),A,B);set(50);return}
  /* one file holds both pictures, film on top and 3D under it, so they can never drift apart */
  const W=960,H=720,src=box.dataset.v,c=el('canvas',{width:W,height:H}),g=c.getContext('2d'),v=el('video',{muted:true,loop:true,playsInline:true,preload:'auto'}),p=new Image();
  c.setAttribute('role','img');c.setAttribute('aria-label',box.dataset.alt);v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.tabIndex=-1;
  draw=()=>{const s=v.readyState>1?v:p.complete&&p.naturalWidth?p:0;if(!s)return;
    const R=box.getBoundingClientRect(),k=Math.max(R.width/W,R.height/H)||1,vis=R.width/k,cut=Math.min(W,Math.max(0,Math.round((W-vis)/2+vis*x/100)));
    if(cut<W)g.drawImage(s,cut,0,W-cut,H,cut,0,W-cut,H);if(cut>0)g.drawImage(s,0,H,cut,H,0,0,cut,H)};
  p.onload=draw;p.src=src+'.webp';
  const pb=el('button',{innerHTML:ic('play'),ariaLabel:'Play'}),sb=el('button',{innerHTML:ic('off'),ariaLabel:'Sound on',className:'s'});
  let want=!calm,seen=false;const go=()=>{want&&seen?v.play().catch(()=>{}):v.pause()};
  const sync=()=>{pb.innerHTML=ic(v.paused?'play':'pause');pb.ariaLabel=v.paused?'Play':'Pause'};
  v.onplay=()=>{sync();const f=()=>{if(v.paused||!v.isConnected)return;draw();requestAnimationFrame(f)};f()};v.onpause=sync;v.onseeked=v.onloadeddata=draw;
  pb.onclick=()=>{want=v.paused;go()};
  sb.onclick=()=>{const m=!v.muted;$$('.wipe video').forEach(o=>o.muted=true);$$('.ctl .s').forEach(b=>{b.innerHTML=ic('off');b.ariaLabel='Sound on'});v.muted=m;sb.innerHTML=ic(m?'off':'on');sb.ariaLabel=m?'Sound on':'Sound off';if(!m&&v.paused){want=true;go()}};
  box.append(v,c,r,el('i',{className:'bar'}),A,B,el('div',{className:'ctl'},sb,pb));
  new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;if(seen&&!v.src)v.src=src+'.mp4';go()},{threshold:.15}).observe(box);
  new ResizeObserver(draw).observe(box);set(50);
  if('hero' in box.dataset&&!calm){const t0=performance.now()+900;set(100);r.value=100;(function f(t){if(box.touched)return;const k=Math.min(1,Math.max(0,(t-t0)/2600)),e=k<.5?4*k**3:1-((-2*k+2)**3)/2;set(100-52*e);r.value=x;if(k<1)requestAnimationFrame(f)})(performance.now())}
}
wipe($('#top .wipe'));

/* ---------- text you can copy ---------- */
[['#ask',build,'Copied. Paste it to Claude'],['#code',code,'Script copied']].forEach(([s,t,say])=>{$(s+' pre').textContent=t;$(s+' button').onclick=()=>copy(t,say)});

/* ---------- the camera path, in step with what it sees ---------- */
{const S=$('#side'),E=$('#eye'),s=S.getContext('2d'),e=E.getContext('2d'),W=960,H=720,at=$('#flyat'),out=$('#flyout'),bt=$('#flyplay'),bg=new Image(),p=new Image();
 const v=el('video',{muted:true,playsInline:true,preload:'auto',loop:true});v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.tabIndex=-1;$('#fly').append(v);
 const col=i=>i<216?'#fbf8ee':i<456?'#ffc65a':'#a892ff',name={glass:'the glass',tin:'the tin',key:'the key',steel:'the steel',spring:'the spring',gear:'a gear',bulb:'his heart',wire:'a wire'};
 let i=0,on=false,started=false;
 const line=(a,b,w,alpha)=>{s.globalAlpha=alpha;s.lineWidth=w;s.lineCap=s.lineJoin='round';for(const [m,n] of [[0,216],[216,456],[456,647]]){const f=Math.max(a,m),t=Math.min(b,n);if(t<=f)continue;s.strokeStyle=col(m);s.beginPath();for(let k=f;k<=t;k+=2)s[k===f?'moveTo':'lineTo'](PATH[k][0]*W,PATH[k][1]*H);s.stroke()}s.globalAlpha=1};
 const draw=()=>{s.fillStyle='#0e0d11';s.fillRect(0,0,W,H);if(bg.complete&&bg.naturalWidth)s.drawImage(bg,0,0,W,H);line(0,647,3,.38);line(0,i,5,1);
  const q=PATH[i];s.fillStyle=col(i);s.beginPath();s.arc(q[0]*W,q[1]*H,11,0,7);s.fill();s.lineWidth=4;s.strokeStyle='#0e0d11';s.stroke();
  const src=v.readyState>1&&started?v:p.complete&&p.naturalWidth?p:0;if(src)e.drawImage(src,0,src===v?0:H,W,H,0,0,W,H);
  const mm=q[2];out.replaceChildren(el('b',{textContent:`Flight ${i<216?'A':i<456?'B':'C'}, ${(i/24).toFixed(1)} s`}),mm<2?`touching ${name[q[3]]}`:`${mm<10?Math.round(mm)+' mm':(mm/10).toFixed(mm<100?1:0)+' cm'} from ${name[q[3]]}`);at.value=i;at.setAttribute('aria-valuetext',out.textContent)};
 /* fetched whole, so dragging can jump to any frame at once */
 let got;const load=()=>got??=fetch('m/clay.mp4').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>new Promise(ok=>{v.onloadeddata=()=>{draw();ok()};v.src=URL.createObjectURL(b)})).catch(()=>{got=null;throw 0});
 const loop=()=>{if(!on)return;i=Math.min(647,Math.floor(v.currentTime*24+.01));draw();requestAnimationFrame(loop)};
 const set=o=>{on=o;bt.innerHTML=ic(o?'pause':'play');bt.ariaLabel=o?'Pause':'Play';if(o)load().then(()=>{if(!on)return;started=true;return v.play().then(loop)}).catch(()=>set(false));else v.pause()};
 bt.onclick=()=>set(!on);at.oninput=()=>{if(on)set(false);i=+at.value;draw();load().then(()=>{started=true;v.currentTime=(i+.5)/24}).catch(()=>{})};
 v.onseeked=()=>{if(!on){if(started&&Math.abs(v.currentTime*24-i)>1.5)v.currentTime=(i+.5)/24;draw()}};
 bg.onload=p.onload=draw;bg.src='m/side.webp';p.src='m/hero.webp';set(false);draw();
 new IntersectionObserver(x=>{const t=x.at(-1).isIntersecting;if(t)load().catch(()=>{});else if(on)set(false)},{threshold:.1}).observe($('#fly'))}

/* ---------- prompts ---------- */
const mark=(n,t)=>{t.split(/(@(?:Image|Video)\d+)/).forEach(s=>n.append(/^@/.test(s)?el('em',{textContent:s}):s));return n};
const pbox=t=>el('div',{className:'pbox'},mark(el('pre'),t)),by=f=>pics.find(p=>p.f===f);
const cpb=t=>{const b=el('button',{className:'cta',textContent:'Copy prompt'});b.onclick=()=>copy(t);return b};
const ref=(src,t)=>el('div',{},el('img',{src,alt:'',loading:'lazy'}),t);
function picker(sec,list,thumb,title,show){const P=$('.picks',sec),V=$('.show',sec);
 const go=i=>{$$('button',P).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));V.replaceChildren(...show(list[i]));const w=$('.wipe',V);wipe(w)};
 list.forEach((o,i)=>{const b=el('button',{},el('img',{src:thumb(o),alt:'',loading:'lazy',width:400,height:300}),title(o,i));b.onclick=()=>go(i);P.append(b)});go(0)}

picker($('#pictures'),pics,p=>`m/pics/${p.f}-t.webp`,p=>p.t,p=>{
 const w=el('div',{className:'wipe'});Object.assign(w.dataset,{a:`m/pics/${p.f}-3d.webp`,b:`m/pics/${p.f}.webp`,lb:'Photo',alt:p.t+', as a photo'});
 const refs=el('div',{className:'refs'},ref(`m/pics/${p.f}-3d.webp`,'1. The 3D still'));if(p.sheet)refs.append(ref('m/pics/sheet.webp','2. Our robot, from every side'));
 return [w,el('div',{className:'side'},el('h3',{textContent:p.t}),el('p',{className:'lead',textContent:p.w}),el('p',{className:'small',textContent:'Nano Banana Pro, image to image · 17 credits'}),el('div',{className:'btns'},cpb(p.p)),el('p',{className:'small',textContent:'What goes in:'}),refs),pbox(p.p)]});

picker($('#flights'),flights,f=>`m/shots/${f.n}-t.webp`,f=>`${f.n}. ${f.t}`,f=>{
 const w=el('div',{className:'wipe'});Object.assign(w.dataset,{v:`m/shots/${f.n}`,alt:`Flight ${f.n}: the 3D next to the film`});
 return [w,el('div',{className:'side'},el('h3',{textContent:f.t}),el('p',{className:'lead',textContent:f.w}),el('p',{className:'small',textContent:`Muse Video 2 Reference · ${f.s} seconds · ${f.c} credits`}),
  el('div',{className:'btns'},cpb(f.p),el('a',{className:'quiet',href:`${KIT}flight-${f.n}-3d.mp4`,target:'_blank',rel:'noopener',textContent:'3D clip'})),
  el('p',{className:'small',textContent:'The 3D clip goes in as the video. Then these, in this order:'}),el('div',{className:'refs'},...f.r.map((r,i)=>ref(`m/pics/${r}-t.webp`,`${i+1}. ${by(r).t}`)))),pbox(f.p)]});

/* ---------- where am I ---------- */
const S=$$('[data-step]');S.forEach(s=>$('#bar nav').append(el('a',{href:'#'+s.id,textContent:s.dataset.step})));
const where=()=>{const h=document.documentElement;let k=-1;S.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)k=i});$$('#bar nav a').forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));$('#now').textContent=k<0?'':S[k].dataset.step;$('#prog').style.setProperty('--p',scrollY/(h.scrollHeight-innerHeight||1))};
addEventListener('scroll',where,{passive:true});where();
