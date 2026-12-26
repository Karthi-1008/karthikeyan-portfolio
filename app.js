const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ok=v=>typeof v==='string'&&v&&!v.includes('YOUR_');
const href=u=>ok(u)&&/^(https?:|mailto:|tel:)/.test(u)?esc(u):'';
const link=(u,t,c='btn')=>href(u)?`<a class="${c}" href="${href(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:'';
const get=(f,d)=>fetch(f,{cache:'no-cache'}).then(r=>{if(!r.ok)throw f;return r.json()}).catch(e=>(console.error('Could not load '+f,e),d));
const logo=(slug,name)=>slug?`<img src="assets/logos/${esc(slug)}.svg" alt="" onerror="this.outerHTML='<i>${esc(name[0]).replace(/&/g,'')}</i>'">`:`<i>${esc(name[0])}</i>`;
const colors=['#f3d98b','#f2b79a','#bcd3ab','#aecbd8','#d4bfdc','#edb4b4','#e8dcc0'];
let chips=[];
function place(){
  chips.forEach(c=>{c.el.style.transform='';});
  chips.forEach(c=>{const s=c.el.getBoundingClientRect(),g=c.ghost.getBoundingClientRect();c.dx=g.left-s.left;c.dy=g.top-s.top;c.end=Math.max(200,s.top+scrollY-innerHeight*.6)});
  move();
}
function move(){chips.forEach((c,i)=>{let p=calm?1:Math.min(1,Math.max(0,(scrollY-i*8)/c.end));p=p*p*(3-2*p);
  c.el.style.transform=p<1?`translate(${c.dx*(1-p)}px,${c.dy*(1-p)}px) rotate(${Math.sin(p*Math.PI)*(i%2?12:-12)}deg)`:''});}
function openSkill(s){
  const n={beginner:1,intermediate:2,advanced:3,expert:4}[String(s.level).toLowerCase()],d=$('#tag');
  d.innerHTML=`<h2>${esc(s.name)}</h2><h4>How I learned it</h4><p>${esc(s.learned||'Details coming soon.')}</p>${link(s.learnedLink,'View certificate')}
  <h4>How I used it</h4><p>${esc(s.used||'Details coming soon.')}</p>${(s.projects||[]).map(p=>link(p.url,p.name)).join('')}
  ${n?`<h4>How well I know it</h4><img class="plant" src="assets/plant${n}.webp" alt="${esc(s.level)}">`:''}<form method="dialog"><button class="btn">Close</button></form>`;
  d.showModal();
}
function sign(data){return new Promise(done=>{
  if(calm){done();return}
  const ink=$('#ink'),hand=$('#hand'),P=data.path,T=2400;let t0;
  requestAnimationFrame(function f(t){t0??=t;let k=Math.min(1,(t-t0)/T);
    const p=Math.min(1,Math.max(0,k+.035*Math.sin(k*Math.PI*6)));
    const x=p*(P.length-1),i=Math.floor(x),y=P[i]+((P[i+1]??P[i])-P[i])*(x-i);
    ink.style.clipPath=`inset(0 ${100-p*100}% 0 0)`;
    hand.style.left=ink.clientWidth*p-hand.clientWidth*data.tip[0]+'px';
    hand.style.top=ink.clientHeight*y-hand.clientHeight*data.tip[1]+'px';
    hand.style.rotate=Math.sin(k*40)*3+'deg';
    k<1?requestAnimationFrame(f):setTimeout(done,350)});
});}
(async()=>{
  const [me,sk,sig,pr,ce]=await Promise.all([get('profile.json',{}),get('data/skills.json',{skills:[]}),get('data/signature.json',{path:[.5,.5],tip:[0,1]}),get('data/projects.json',{projects:[]}),get('data/certificates.json',[])]);
  const P=me.personal||{};if(ok(P.displayName))$('#name').textContent=P.displayName;if(ok(P.about))$('#about').textContent=P.about;
  const groups={};sk.skills.forEach(s=>(groups[s.type]??=[]).push(s));
  Object.entries(groups).forEach(([type,list],g)=>{
    const box=document.createElement('div');box.className='group';box.innerHTML=`<h3>${esc(type)}</h3><div class="row"></div>`;$('#board').append(box);
    list.forEach(s=>{const el=document.createElement('div');el.className='slot';el.innerHTML=`<button class="chip" style="--c:${colors[g%7]}">${logo(s.logo,s.name)}${esc(s.name)}</button>`;
      el.onclick=()=>openSkill(s);el.style.setProperty("--i",chips.length);box.lastChild.append(el);
      const ghost=document.createElement('div');ghost.className='ghost';ghost.innerHTML=el.innerHTML;ghost.firstChild.tabIndex=-1;$('#tray').append(ghost);ghost.style.border='0';chips.push({el,ghost})});
  });
  $('#plist').innerHTML=pr.projects.map(p=>`<article class="proj"><h3>${esc(p.name)}</h3><div>${p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`:''}<p>${esc(p.description)}</p>${(p.skills||[]).map(n=>`<button class="sticker" data-s="${esc(n)}">${esc(n)}</button>`).join('')}<br>${link(p.liveUrl,'Live demo')}${link(p.url,'Open project')}</div></article>`).join('')||'<p>New projects are being cut and pasted. Check back soon.</p>';
  $('#plist').onclick=e=>{const s=sk.skills.find(x=>x.name===e.target.dataset.s);if(s)openSkill(s)};
  $('#wall').innerHTML=ce.map(c=>`<article class="cert ${esc(c.kind)}"><img src="assets/${c.kind==='badge'?'medal':c.kind==='physical'?'pin':'clip'}.webp" alt=""><h3>${esc(c.title)}</h3><p>${esc(c.issuer)}<br>${esc(c.date)}</p>${link(c.offerUrl,'Offer letter')}${link(c.url,'View proof')}</article>`).join('');
  const C=me.contact||{},env=$('#env'),addr=$('#addr');
  const topLines=[ok(P.fullName)?`<span>${esc(P.fullName)}</span>`:'',ok(C.email)?link('mailto:'+C.email,C.email,''):''].filter(Boolean).join('');
  const rawBot=[ok(C.phone)?link('tel:'+C.phone.replace(/\s/g,''),C.phone,''):'',link(C.whatsapp,'WhatsApp','')].filter(Boolean);
  const botLines=(rawBot.length?rawBot:[link(C.telegram,'Telegram','')]).filter(Boolean).join('');
  addr.innerHTML=(topLines?`<div class="addr-top">${topLines}</div>`:'')+(botLines?`<div class="addr-bot">${botLines}</div>`:'');
  addr.inert=true;
  env.insertAdjacentHTML('beforeend',
    `<div class="env-body" aria-hidden="true"></div>`+
    `<div class="env-flap" aria-hidden="true"><div class="flap-face flap-in"></div><div class="flap-face flap-out"></div></div>`+
    `<button type="button" class="seal" aria-expanded="false" aria-label="Open envelope">K</button>`+
    `<span class="env-hint" aria-hidden="true">Click the seal to open</span>`+
    `<svg class="env-trail" viewBox="0 0 220 180" aria-hidden="true"><path d="M 8 170 Q 95 140 120 82 T 198 30"/></svg>`+
    `<img class="env-plane" src="assets/paper-plane.webp" alt="" title="Fly the paper plane">`
  );
  env.insertAdjacentHTML('afterend','<button type="button" class="btn env-toggle" aria-label="Close envelope">Close envelope</button>');
  const seal=env.querySelector('.seal'),ep=env.querySelector('.env-plane'),tog=env.nextElementSibling,flap=env.querySelector('.env-flap');
  let envOpen=false,flight=null;
  const setEnv=open=>{
    if(open===envOpen)return;envOpen=open;
    env.classList.toggle('open',open);seal.setAttribute('aria-expanded',String(open));addr.inert=!open;
    flight?.cancel();ep.classList.remove('idle');
    if(calm){if(open)ep.classList.add('idle');return}
    if(open){
      flight=ep.animate([
        {transform:'translate(-170px,180px) scale(.35) rotate(-32deg)',opacity:0,offset:0},
        {transform:'translate(-95px,95px) scale(.7) rotate(-14deg)',opacity:1,offset:.28},
        {transform:'translate(-25px,18px) scale(1.06) rotate(12deg)',opacity:1,offset:.68},
        {transform:'translate(10px,-14px) scale(1.02) rotate(-6deg)',opacity:1,offset:.86},
        {transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1,offset:1}
      ],{duration:1150,delay:200,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
      flight.onfinish=()=>{if(envOpen){flight.cancel();ep.classList.add('idle')}};
    }else{
      flight=ep.animate([
        {transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1,offset:0},
        {transform:'translate(22px,-26px) scale(.95) rotate(-28deg)',opacity:1,offset:.25},
        {transform:'translate(-80px,70px) scale(.65) rotate(-165deg)',opacity:1,offset:.68},
        {transform:'translate(-170px,180px) scale(.3) rotate(-195deg)',opacity:0,offset:1}
      ],{duration:650,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    }
  };
  seal.onclick=()=>setEnv(true);
  flap.onclick=()=>{if(!envOpen)setEnv(true)};
  tog.onclick=()=>setEnv(false);
  ep.onclick=()=>{
    if(!envOpen||calm)return;ep.classList.remove('idle');flight?.cancel();
    flight=ep.animate([
      {transform:'translate(0,0) rotate(0deg) scale(1)',offset:0},
      {transform:'translate(35px,-45px) rotate(-18deg) scale(1.08)',offset:.22},
      {transform:'translate(-20px,-75px) rotate(-120deg) scale(1.05)',offset:.48},
      {transform:'translate(-70px,-25px) rotate(-245deg) scale(.98)',offset:.74},
      {transform:'translate(0,0) rotate(-360deg) scale(1)',offset:1}
    ],{duration:950,easing:'cubic-bezier(.45,.05,.55,.95)'});
    flight.onfinish=()=>{if(envOpen)ep.classList.add('idle')};
  };
  new IntersectionObserver(([e])=>{if(e.isIntersecting)env.classList.add('seen')}).observe(env);
  const slugs={devto:'devdotto'};
  const cards=o=>Object.entries(o).filter(([,u])=>href(u)).map(([k,u])=>`<a class="post" href="${href(u)}" target="_blank" rel="noopener">${logo(slugs[k]||k,k)}<span>${esc(k)}</span><small>${esc(u.replace(/\/$/,'').split('/').pop())}</small></a>`).join('');
  const other=Object.fromEntries((me.otherLinks||[]).filter(l=>ok(l.label)).map(l=>[l.label,l.url]));
  $('#tech').innerHTML=cards(me.techPlatforms||{})+cards(other);
  $('#social').innerHTML=cards({...(C.telegram&&{telegram:C.telegram}),...me.socialMedia});
  document.querySelectorAll('.cards').forEach(el=>{if(!el.children.length){el.previousElementSibling.hidden=true}new IntersectionObserver(([e])=>e.isIntersecting&&el.classList.add('in')).observe(el)});
  document.documentElement.classList.add('js');
  document.addEventListener('click',e=>{const a=e.target.closest('.post,#addr a');if(!a||calm)return;const r=a.getBoundingClientRect();
    $('#plane').animate([
      {left:r.left+'px',top:r.top+'px',transform:'rotate(-6deg) scale(.85)',opacity:1},
      {left:(r.left+innerWidth*.35)+'px',top:(r.top-90)+'px',transform:'rotate(14deg) scale(1.05)',opacity:1,offset:.45},
      {left:'110vw',top:(r.top-320)+'px',transform:'rotate(-8deg) scale(.9)',opacity:0}
    ],{duration:900,easing:'cubic-bezier(.3,0,.2,1)'})});
  const imgs=[$('#ink'),$('#hand')].map(i=>i.decode().catch(()=>{}));
  await Promise.race([Promise.all([...imgs,document.fonts.ready]),new Promise(r=>setTimeout(r,2000))]);
  await sign(sig);$('#loader').classList.add('done');document.body.classList.add('cut');
  place();addEventListener('scroll',move,{passive:true});let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;place()}});
})();
