import { news as N, projects as P } from "@/content/site";
import type { Category, Project } from "@/types/site";

type Layer = { k: HTMLCanvasElement; d: number; s?: HTMLElement; c: CanvasRenderingContext2D; v?: boolean };

export function initSite() {
  if (document.documentElement.dataset.ready) return;
  document.documentElement.dataset.ready = "1";
  // About
  const aimg = document.querySelector<HTMLImageElement>("#aimg")!;
  if (aimg.complete && aimg.naturalWidth) aimg.classList.add("on");
  else aimg.onload = () => aimg.classList.add("on");

  const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
  type Sel = HTMLElement & { value: string };
  type Pt = [number, number];
  const HOVER=matchMedia('(hover:hover)').matches;
  function dots(el:HTMLElement,n:number,cur:number,cb:(k:number)=>void,imgs:string[]=[]){el.innerHTML='';for(let k=0;k<n;k++){const b=document.createElement('button');b.setAttribute('aria-label','Slide '+(k+1));if(k==cur)b.className='on';b.onclick=()=>cb(k);
    if(HOVER&&imgs[k]){const d=document.createElement('span'),m=document.createElement('img');d.className='dp';m.src=imgs[k];m.alt='';m.loading='lazy';d.append(m);b.append(d)}
    el.append(b)}}

  let list:Project[]=[],i=0,so=0,cat:Category|''='';
  function dd(el:Sel,def:string,all:string,cb:()=>void){let v='';const b=el.querySelector('button')!,u=el.querySelector('ul')!;
   const mark=()=>u.querySelectorAll('li').forEach(l=>l.classList.toggle('on',(l as HTMLElement).dataset.v==v));
   const set=(x:string)=>{v=x;b.textContent=x||def;mark()};
   Object.defineProperty(el,'value',{get:()=>v,set});
   b.onclick=e=>{e.stopPropagation();const o=!el.classList.contains('open');closeDD();el.classList.toggle('open',o)};
   u.onclick=e=>{const l=(e.target as HTMLElement).closest('li');if(l){set(l.dataset.v!);el.classList.remove('open');cb()}};
   // Dropdown
   return (xs:string[])=>{u.innerHTML=[['',all],...xs.map(x=>[x,x])].map(([k,t])=>`<li data-v="${k}">${t}</li>`).join('');set(xs.includes(v)?v:'')}}
  const closeDD=()=>document.querySelectorAll('.dd.open').forEach(d=>d.classList.remove('open'));
  document.addEventListener('click',closeDD);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDD()});
  const plat=$<Sel>('#plat'),stk=$<Sel>('#stk');
  const fillP=dd(plat,'Platform','All Platforms',()=>{if(!plat.value)cat='';filt()}),fillS=dd(stk,'Stack','All Stacks',()=>{if(!stk.value)cat='';filt()});
  function filt(){
   // Filter Projects
   const base=P.filter(p=>!cat||p.c.includes(cat));
   fillP([...new Set(base.filter(p=>!stk.value||p.t.includes(stk.value)).map(p=>p.t[0]))]);
   fillS([...new Set(base.filter(p=>!plat.value||p.t[0]===plat.value).flatMap(p=>p.t.slice(1)))].sort());
   list=base.filter(p=>(!plat.value||p.t[0]===plat.value)&&(!stk.value||p.t.includes(stk.value)));if(so)list.sort((x,y)=>(so==1?1:-1)*x.n.localeCompare(y.n));i=0;show()}
  function show(){const p=list[i],m=$('.pmain');m.classList.remove('anim');void m.offsetWidth;m.classList.add('anim');$<HTMLButtonElement>('#pprev').disabled=i<=0;$<HTMLButtonElement>('#pnext').disabled=i>=list.length-1;$('#cnt').textContent=list.length?`${cat?cat+' · ':''}${i+1}/${list.length}`:'0/0';
   $('#pname').textContent=p?p.n:'Tidak ada project';$('#pdesc').textContent=p?p.d:'Ubah filter untuk melihat project lain.';
   $('#ptags').innerHTML=p?p.t.map(x=>`<span class="tag">${x}</span>`).join(''):'';
   $('#pgo').style.display=p?'':'none';if(!p)$('#pimg').classList.remove('on');
   if(p){const img=$<HTMLImageElement>('#pimg');$<HTMLAnchorElement>('#pgo').href=p.u;img.alt=p.n;img.onload=()=>img.classList.add('on');img.onerror=()=>img.classList.remove('on');if(img.getAttribute('src')!==p.i){img.src=p.i;const w=pw[p.i];img.classList.toggle('on',Boolean((w?.complete&&w?.naturalWidth)||(img.complete&&img.naturalWidth)))}$('#pcap').textContent=p.y}else{$('#pcap').textContent=''}
   dots($('#pdots'),list.length,i,to,list.map(x=>x.i))}


  // Ganti project
  let fading=0;
  const pw:Record<string,HTMLImageElement>={};
  const warmP=(u:string)=>pw[u]??(pw[u]=Object.assign(new Image(),{src:u}));
  const readyP=(u:string)=>Promise.race([warmP(u).decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  function to(k:number){if(fading||k===i||k<0||k>=list.length)return;fading=1;const m=$('.pmain'),d=k>i?1:-1;m.style.setProperty('--dx',d*28+'px');m.style.setProperty('--ox',-d*28+'px');m.classList.add('out');const rdy=readyP(list[k].i);
   setTimeout(()=>rdy.then(()=>{m.classList.remove('out');if(k<list.length)i=k;show();fading=0}),matchMedia('(prefers-reduced-motion:reduce)').matches?0:180)}

  const SO=['Urutan asli','Nama A-Z','Nama Z-A'];
  $('#sort').onclick=e=>{so=(so+1)%3;const b=e.currentTarget as HTMLElement;b.dataset.s=String(so);b.title=SO[so];b.setAttribute('aria-label',SO[so]);filt()};
  document.querySelectorAll<HTMLElement>('.card').forEach(c=>c.onclick=()=>{const k=c.dataset.c as Category|'';cat=k===cat?'':k;$<Sel>('#plat').value='';$<Sel>('#stk').value='';filt();$('#projects').scrollIntoView()});
  filt();

  const nm=$('.nmain');let n=0,busy=0;
  // Preload news
  const pre:HTMLImageElement[]=[];
  const warm=(k:number)=>pre[k]??(pre[k]=Object.assign(new Image(),{src:N[k].i}));
  const ready=(k:number)=>Promise.race([warm(k).decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();N.forEach((_,k)=>warm(k))}},{rootMargin:'1500px 0px'}).observe($('.news'));
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();P.forEach(p=>warmP(p.i))}},{rootMargin:'2000px 0px'}).observe($('.proj'));
  function showN(){const x=N[n],img=$<HTMLImageElement>('#nimg');$('#ntitle').textContent=x.t;$('#ndesc').textContent=x.d;$('#ncap').textContent=x.c;img.alt=x.t;img.onload=()=>img.classList.add('on');if(img.getAttribute('src')!==x.i){img.src=x.i;img.classList.toggle('on',Boolean((pre[n]?.complete&&pre[n]?.naturalWidth)||(img.complete&&img.naturalWidth)))}dots($('#ndots'),N.length,n,slideN,N.map(x=>x.i))}
  // Slide News
  const pos=()=>({transform:nm.style.transform||'none',opacity:Number(nm.style.opacity||1)}),reset=()=>nm.style.transform=nm.style.opacity='';
  function slideN(k:number){if(busy||k===n||!N[k])return;const d=k>n?1:-1,from=pos(),rdy=ready(k);reset();busy=1;
   const out=nm.animate([from,{transform:`translateX(${-70*d}px)`,opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});
   out.onfinish=()=>rdy.then(()=>{n=k;showN();out.cancel();nm.animate([{transform:`translateX(${70*d}px)`,opacity:0},{transform:'none',opacity:1}],{duration:360,easing:'cubic-bezier(.2,.7,.2,1)'}).onfinish=()=>busy=0})}
  showN();

  // Navigasi Projects
  function go(d:number){to(i+d)}
  // Swipe trackpad
  function wheelSwipe(el:HTMLElement,cb:(d:number)=>void){
   let armed=1,acc=0,minM=0,lastT=0,lastH=0,lastDir=0,lastSl=0;
   el.addEventListener('wheel',(e:WheelEvent)=>{
    const now=performance.now(),hz=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    if(!hz&&!(e.deltaX&&now-lastH<250))return; // Abaikan vertikal
    e.preventDefault();lastH=now;
    const m=Math.abs(e.deltaX),s=Math.sign(e.deltaX);
    if(!m)return;
    if(now-lastT>150||s!==lastDir){armed=1;acc=0;minM=m} // Swipe baru
    lastT=now;lastDir=s;
    if(!armed){minM=Math.min(minM,m);if(m>minM*1.5+6&&now-lastSl>300){armed=1;acc=0}else return} // Momentum
    acc+=e.deltaX;
    if(Math.abs(acc)>=30){cb(acc>0?1:-1);armed=0;acc=0;minM=m;lastSl=now}},{passive:false})}
  wheelSwipe($('.proj'),go);
  wheelSwipe($('.news'),d=>slideN(n+d));
  function swipe(el:HTMLElement,cb:(d:number)=>void){let x0=0,y0=0,t0=0;
   el.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now()},{passive:true});
   el.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0,ax=Math.abs(dx);
    if(ax>Math.abs(dy)*1.2&&(ax>56||(ax>28&&Date.now()-t0<260)))cb(dx<0?1:-1)},{passive:true})}
  swipe($('.pmain'),go);
  const nb=(el:HTMLButtonElement,d:number)=>{el.addEventListener('pointerdown',e=>{if(e.button===0&&!el.disabled){e.preventDefault();go(d)}});el.addEventListener('click',e=>{if(e.detail===0)go(d)})};
  nb($<HTMLButtonElement>('#pprev'),-1);nb($<HTMLButtonElement>('#pnext'),1);
  const tg=$('#pnav .tg');tg.onclick=()=>tg.setAttribute('aria-expanded',String($('#pnav').classList.toggle('open')));

  // Swipe News
  let x0:number|null=null,y0=0,t0=0,pid=0,dx=0;
  nm.addEventListener('pointerdown',e=>{if(busy||e.button||x0!==null)return;x0=e.clientX;y0=e.clientY;t0=e.timeStamp;pid=e.pointerId;dx=0;nm.classList.add('drag');
   if(e.pointerType==='mouse'){e.preventDefault();nm.setPointerCapture(pid)}});
  nm.addEventListener('pointermove',e=>{if(x0===null||e.pointerId!==pid)return;const x=e.clientX-x0;
   if(e.pointerType!=='mouse'&&Math.abs(x)<Math.abs(e.clientY-y0))return; // Scroll
   dx=x;const m=dx*(N[n+(dx<0?1:-1)]?.5:.15);nm.style.transform=`translateX(${m}px)`;nm.style.opacity=String(1-Math.min(Math.abs(m)/300,.5))});
  function drop(e:PointerEvent){if(x0===null||e.pointerId!==pid)return;x0=null;nm.classList.remove('drag');
   const k=n+(dx<0?1:-1),ax=Math.abs(dx);
   if(e.type==='pointerup'&&N[k]&&(ax>60||ax>28&&e.timeStamp-t0<260))slideN(k);
   else{nm.animate([pos(),{transform:'none',opacity:1}],200);reset()}}
  (['pointerup','pointercancel'] as const).forEach(t=>nm.addEventListener(t,drop));

  const clk=()=>document.querySelectorAll<HTMLElement>('[data-tz]').forEach(e=>e.textContent=new Date().toLocaleTimeString('en-GB',{timeZone:e.dataset.tz,hour:'2-digit',minute:'2-digit'}));clk();setInterval(clk,3e4);

  const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,
  cs:Layer[]=[{k:$<HTMLCanvasElement>('#grid'),d:0},...[...document.querySelectorAll<HTMLElement>('.dark')].map(s=>{const k=document.createElement('canvas');k.className='gc';s.prepend(k);return{k,d:1,s}})].map(o=>({...o,c:o.k.getContext('2d')!}));
  let lastD=0,W=0,H=0,S=80,mx=-999,my=-999,cx=-999,cy=-999,lx=-999,ly=-999,tRx=0,tRy=0,rx=0,ry=0,a=0,ta=0,dirty=1,cR=1,sR=0,cX=1,sX=0;
  const F=900,R=260,Z=88,DEG=Math.PI/180;
  function size(){const D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;S=W<800?64:W<1100?80:120;cs.forEach(o=>{o.k.width=W*D;o.k.height=H*D;o.c.setTransform(D,0,0,D,0,0)});dirty=1}
  size();addEventListener('resize',size);addEventListener('scroll',()=>dirty=1,{passive:true});
  function aim(x:number,y:number){if(RM)return;mx=x;my=y;if(a<.01){cx=mx;cy=my;lx=mx;ly=my}ta=1;tRy=(mx/W-.5)*11*DEG;tRx=-(my/H-.5)*11*DEG}
  const leave=()=>{ta=0;tRx=tRy=0};
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if((e.target as HTMLElement).closest?.('.foot,.jm-hero'))leave();else aim(e.clientX,e.clientY)});
  document.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')leave()});
  // Grid background
  function pt(px:number,py:number):Pt{const g=Math.exp(-((px-cx)**2+(py-cy)**2)/(R*R))*Z*a,q=1-.08*(((px-W/2)/W)**2+((py-H/2)/H)**2),x0=(px-W/2)*q,y0=(py-H/2)*q,
   x1=x0*cR+g*sR,z1=-x0*sR+g*cR,y2=y0*cX-z1*sX,z2=y0*sX+z1*cX,k=F/(F-z2);return[W/2+x1*k,H/2+y2*k]}
  function draw(){cR=Math.cos(ry);sR=Math.sin(ry);cX=Math.cos(rx);sX=Math.sin(rx);
   const pa=new Path2D(),st=S/3,r=S*.14,N=2*Math.ceil((Math.max(W,H)/S+1)/2),off=RM?0:(performance.now()/1000*6)%(N*S);
   const lines=(len:number)=>{const L:Pt[]=[];for(let n=Math.floor((-len*.65-off)/S)-1,v=0;(v=len/2+off+n*S)<=len*1.15+S;n++){const m=(n%N+N)%N;if(m)L.push([v,m<N/2?1:-1])}return L};
   const seg=(x1:number,y1:number,x2:number,y2:number)=>{const n=Math.ceil((x2-x1+y2-y1)/st);for(let k=0;k<=n;k++){const[u,v]=pt(x1+(x2-x1)*k/n,y1+(y2-y1)*k/n);k?pa.lineTo(u,v):pa.moveTo(u,v)}};
   const arc=(x1:number,y1:number,x:number,y:number,x2:number,y2:number)=>{pa.moveTo(...pt(x1,y1));pa.quadraticCurveTo(...pt(x,y),...pt(x2,y2))};
   const xs=lines(W),ys=lines(H);
   xs.forEach(([x,sx],i)=>ys.forEach(([y,sy],j)=>{const d=sx*sy;
    arc(x-r,y,x,y,x,y-d*r);arc(x,y+d*r,x,y,x+r,y);
    if(xs[i+1])seg(x+r,y,xs[i+1][0]-r,y);
    if(ys[j+1])seg(x,y+r,x,ys[j+1][0]-r)}));
   const gx=lx,gy=ly;
   let cover=0;cs.forEach(o=>{if(o.d){const r=o.s!.getBoundingClientRect();o.v=r.bottom>0&&r.top<H;if(r.top<=0&&r.bottom>=H)cover=1}});
   cs.forEach(o=>{if(o.d?!o.v:cover)return;
    const c=o.c,rgb=o.d?'255,255,255':'0,0,0';c.clearRect(0,0,W,H);
    c.lineWidth=1.2;c.strokeStyle=`rgba(${rgb},${o.d?.07:.11})`;c.stroke(pa);
    if(a>.01){const gr=c.createRadialGradient(gx,gy,0,gx,gy,o.d?150:220),pk=(o.d?.18:.16)*a;(o.d?[[0,1],[.25,.74],[.5,.3],[.75,.07],[1,0]]:[[0,1],[.25,.69],[.5,.22],[.75,.03],[1,0]]).forEach(([t,v])=>gr.addColorStop(t,`rgba(${rgb},${pk*v})`));c.strokeStyle=gr;c.lineWidth=o.d?2:3;c.stroke(pa)}})}
  (function loop(){cx+=(mx-cx)*.12;cy+=(my-cy)*.12;lx+=(mx-lx)*.4;ly+=(my-ly)*.4;rx+=(tRx-rx)*.07;ry+=(tRy-ry)*.07;a+=(ta-a)*.08;
   const now=performance.now(),moving=Math.abs(mx-cx)+Math.abs(my-cy)>.5||Math.abs(mx-lx)+Math.abs(my-ly)>.5||Math.abs(a-ta)>.002||Math.abs(tRx-rx)+Math.abs(tRy-ry)>5e-4;
   if(dirty||!RM&&(moving||now-lastD>50)){draw();dirty=0;lastD=now}
   requestAnimationFrame(loop)})();

  // Logo piksel
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('play');o.unobserve(e.target)}}),{threshold:.5}).observe($('.foot .lg'));
  // Kursor logo
  const hl=$('.hl .lg'),atEnd=()=>innerHeight+scrollY>=document.documentElement.scrollHeight-4;
  addEventListener('scroll',()=>hl.classList.toggle('stop',atEnd()),{passive:true});
  // Logo langsung tampil
  hl.classList.add('play');
  // Jam: desktop setelah hero, mobile dekat About
  const root=document.documentElement,about=$('.about'),mob=matchMedia('(max-width:800px)');
  const hdr=()=>root.classList.toggle('hdr-on',mob.matches?about.getBoundingClientRect().top<innerHeight*.25:scrollY>Math.min(80,innerHeight*.1));
  addEventListener('scroll',hdr,{passive:true});addEventListener('resize',hdr);hdr();

  // Fade section
  if(!RM){
   const unrv=(t:HTMLElement)=>{t.classList.remove('rv','in');t.style.transitionDelay=''};
   const rv=[...document.querySelectorAll<HTMLElement>('.what .wrap,.about figure,.about h2,.about .txt p,.about .soc,.about blockquote,.proj h2,.proj .ctl,.proj .pmain,.proj .dots,.news h2,.news .nmain,.news .dots')];
   rv.forEach(e=>e.classList.add('rv'));
   const io=new IntersectionObserver((es,o)=>{es.filter(e=>e.isIntersecting).forEach((e,i)=>{const t=e.target as HTMLElement;t.style.transitionDelay=i*110+'ms';t.classList.add('in');if(t.matches('.nmain,.pmain'))setTimeout(()=>unrv(t),i*110+950);o.unobserve(t)})},{threshold:.1,rootMargin:'0px 0px 60px 0px'});
   rv.forEach(e=>io.observe(e))}

  // Ketik nama
  {const tn=$('#tname'),cur=$('.tcur'),T='Ezra Rahmaditya',S=45;let live=1;
   const fin=(quick?:boolean)=>{live=0;tn.textContent=T;cur.classList.add('done');if(quick)cur.classList.add('gone');else setTimeout(()=>cur.classList.add('gone'),1400)};
   if(RM)fin(true);
   else{const t0=performance.now()+450,D=T.length*S;
    const tick=()=>{if(!live)return;const e=performance.now()-t0;if(e>=D)return fin();tn.textContent=T.slice(0,Math.max(0,Math.floor(e/S)));requestAnimationFrame(tick)};
    cur.classList.add('live');requestAnimationFrame(tick);setTimeout(()=>{if(live)fin()},D+2500)}}

  // Hero
  if(RM)return;
  const h=$('.hero');
  Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]).then(()=>setTimeout(()=>{h.classList.remove('go');void h.offsetWidth;h.classList.add('go')},120));
}