// Smooth scroll reveal, subtle pointer tilt, countdown and small interactions
const observer = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
document.querySelectorAll('.mockup-stage,.wish-card,.memory-tile').forEach(el=>{
 el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--rx',`${-y*5}deg`);el.style.setProperty('--ry',`${x*7}deg`)});
 el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')});
});
const target=new Date('2027-01-01T00:00:00+05:00').getTime();
function tick(){const d=Math.max(0,target-Date.now());const vals={days:Math.floor(d/86400000),hours:Math.floor(d/3600000)%24,minutes:Math.floor(d/60000)%60,seconds:Math.floor(d/1000)%60};Object.entries(vals).forEach(([k,v])=>{const el=document.getElementById(k);if(el)el.textContent=String(v).padStart(2,'0')})}tick();setInterval(tick,1000);
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);const old=b.textContent;b.textContent='Copied ✓';setTimeout(()=>b.textContent=old,1800)}catch{b.textContent='Select and copy the wish'}}));
const revealGift=document.getElementById('revealGift');if(revealGift)revealGift.addEventListener('click',()=>{document.getElementById('surpriseResult').classList.add('show');revealGift.textContent='Your wish is revealed ✦';revealGift.disabled=true;for(let i=0;i<34;i++){const s=document.createElement('i');s.className='confetti';s.textContent='✦';s.style.left=Math.random()*100+'vw';s.style.animationDelay=Math.random()*.8+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),3000)}});
const menu=document.querySelector('.menu');if(menu)menu.addEventListener('click',()=>document.querySelector('.nav nav').classList.toggle('open'));


// Homepage cinematic particle field and scroll-reactive depth.
(() => {
 const hero = document.querySelector('.hero');
 if (!hero) return;
 const canvas = document.createElement('canvas');
 canvas.id = 'heroParticles';
 hero.prepend(canvas);
 const ctx = canvas.getContext('2d');
 const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let w=0,h=0,dpr=1,particles=[],raf=0;
 const resize=()=>{
   const r=hero.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1,2);
   w=r.width; h=r.height; canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
   canvas.style.width=w+'px'; canvas.style.height=h+'px'; ctx.setTransform(dpr,0,0,dpr,0,0);
   const count=Math.min(85,Math.max(35,Math.floor(w*h/15000)));
   particles=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,
     r:Math.random()*1.7+.35,vx:(Math.random()-.5)*.18,vy:-(Math.random()*.28+.06),
     a:Math.random()*.55+.12,phase:Math.random()*Math.PI*2}));
 };
 const draw=(t=0)=>{
   ctx.clearRect(0,0,w,h);
   particles.forEach(p=>{
     if(!reduceMotion){p.x+=p.vx;p.y+=p.vy;p.phase+=.012}
     if(p.y<-8){p.y=h+8;p.x=Math.random()*w} if(p.x<-8)p.x=w+8;if(p.x>w+8)p.x=-8;
     const alpha=p.a*(.65+.35*Math.sin(p.phase));
     ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
     ctx.fillStyle=`rgba(239,207,139,${alpha})`;ctx.shadowBlur=9;ctx.shadowColor='rgba(222,178,92,.45)';ctx.fill();
   });
   ctx.shadowBlur=0;
   if(!reduceMotion)raf=requestAnimationFrame(draw);
 };
 resize(); draw(); window.addEventListener('resize',()=>{cancelAnimationFrame(raf);resize();draw()},{passive:true});
 const art=hero.querySelector('.hero-art');
 if(art && !reduceMotion && matchMedia('(pointer:fine)').matches){
   hero.addEventListener('pointermove',e=>{
     const r=hero.getBoundingClientRect(), px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
     art.style.transform=`translate3d(${px*12}px,${py*10}px,0) rotateY(${px*3}deg) rotateX(${-py*2}deg)`;
   },{passive:true});
   hero.addEventListener('pointerleave',()=>{art.style.transform='';},{passive:true});
 }
 let ticking=false;
 const onScroll=()=>{
   if(ticking)return;ticking=true;
   requestAnimationFrame(()=>{
     const r=hero.getBoundingClientRect(), progress=Math.min(1,Math.max(0,-r.top/(r.height*.8)));
     hero.style.setProperty('--hero-scroll',progress);
     const copy=hero.querySelector('.hero-copy');
     if(copy && window.innerWidth>760){copy.style.translate=`0 ${progress*32}px`;copy.style.opacity=String(1-progress*.35)}
     if(art && window.innerWidth>760){art.style.scale=String(1-progress*.09)}
     ticking=false;
   });
 };
 window.addEventListener('scroll',onScroll,{passive:true});
})();


// Signature-level finishing: reading progress, ambient cursor light,
// custom cursor, and graceful page-to-page cinematic transition.
(() => {
 const progress=document.createElement('div');progress.id='scrollProgress';document.body.appendChild(progress);
 const cursor=document.createElement('div');cursor.id='signatureCursor';document.body.appendChild(cursor);
 const transition=document.createElement('div');transition.className='page-transition';document.body.appendChild(transition);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let mx=0,my=0,cx=0,cy=0;
 if(matchMedia('(pointer:fine)').matches && !reduce){
   document.addEventListener('pointermove',e=>{
     mx=e.clientX;my=e.clientY;document.documentElement.style.setProperty('--pointer-x',mx+'px');document.documentElement.style.setProperty('--pointer-y',my+'px');
     cursor.classList.toggle('active',!!e.target.closest('a,button'));
   },{passive:true});
   const follow=()=>{cx+=(mx-cx)*.22;cy+=(my-cy)*.22;cursor.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`;requestAnimationFrame(follow)};follow();
 }
 const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%'};
 addEventListener('scroll',update,{passive:true});update();
 if(!reduce){
   document.querySelectorAll('a[href]').forEach(a=>{
     const href=a.getAttribute('href');
     if(!href || href.startsWith('#') || href.startsWith('mailto:') || a.target==='_blank')return;
     const url=new URL(a.href,location.href);
     if(url.origin!==location.origin)return;
     a.addEventListener('click',e=>{
       if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
       e.preventDefault();transition.classList.add('leaving');
       setTimeout(()=>location.href=a.href,420);
     });
   });
 }
})();
