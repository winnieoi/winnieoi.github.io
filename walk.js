/* A single camera coordinate for trackpad, wheel, touch, rail and keyboard. */
const walkStops=['home','planet','winter','cloud','city','order','hair','relic','deep','gravity','play','contact'];
const stopFor=id=>walkStops.indexOf(id==='storm'?'play':id);
window.stopFor=stopFor;
function travelTo(i,instant=false){window.moveToRoom?.(i,instant)}
(()=>{
 const stops=walkStops, playIndex=stopFor("play"), last=stops.length-1, reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const labels=stops.map(k=>({home:'睡莲池',play:'粒子游乐场',contact:'联系我'})[k]||find(k)?.title);
 const route=$('.route'),next=$('#next'),placard=$('#placard'),painting=$('#painting'),path=$('#path'),home=$('#home'),lab=$('#play'),end=$('#contact'),shade=$('.shade');
 const lake=$('#lake'),motes=$('#motes'),ctx=motes.getContext('2d');
 let renderer=null;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
 function ease(a,b,t){const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
 const images={};
 function imageFor(name){
  if(!images[name]){
   let im=new Image();
   im.src=typeof localURL==='function'?localURL('assets/'+name):'assets/'+name;
   images[name]=im;
  }
  return images[name]
 }
 const ready=im=>im&&im.complete&&im.naturalWidth>0;
 const lakeA=imageFor('worlds-a.webp'),lakeB=imageFor('worlds-b.webp');
 const dark=document.createElement('canvas');dark.width=dark.height=256;
 const night=dark.getContext('2d');night.fillStyle='#060d23';night.fillRect(0,0,256,256);
 for(let n=0;n<330;n++){night.fillStyle='rgba(169,209,255,'+Math.random()*.6+')';night.fillRect(Math.random()*256,Math.random()*256,.8,.7)}
 function winterSky(){
  const page=document.createElement('canvas');page.width=1600;page.height=880;
  const g=page.getContext('2d'),grad=g.createLinearGradient(0,0,0,880);
  ['#080f2b','#24345b','#706e99','#efd5d6'].forEach((v,j)=>grad.addColorStop(j/3,v));
  g.fillStyle=grad;g.fillRect(0,0,1600,880);
  let seed=153;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const glow=g.createRadialGradient(1290,230,32,1290,230,230);
  glow.addColorStop(0,'#ffe7d577');glow.addColorStop(1,'#fff0ff00');
  g.fillStyle=glow;g.fillRect(1050,0,530,490);
  g.fillStyle='#fff0e1';g.beginPath();g.arc(1290,230,55,0,Math.PI*2);g.fill();
  for(let layer=0;layer<4;layer++){
   const ink=['#676589','#494d77','#263457','#131f3e'][layer];
   for(let j=0;j<230;j++){
    const xx=rnd()*1620-10,v=700+60*layer-130*Math.cos(xx/255+layer*.43),h=32+rnd()*(55+layer*65);
    g.fillStyle=ink;g.fillRect(xx-12,v,24,420);
    for(let m=0;m<5;m++){
     const y=v-h+h*m*.17,r=h*(.072+.025*m);
     for(const [color,dy] of [[ink,0],['#ddecff99',-3]]){
      g.fillStyle=color;g.beginPath();g.moveTo(xx,y+dy);g.lineTo(xx-r,y+h*.32+dy);
      g.lineTo(xx,y+h*(dy?.16:.38));g.lineTo(xx+r,y+h*.32+dy);g.fill()
     }
    }
   }
  }
  g.fillStyle='#111d3b';g.fillRect(0,858,1600,22);
  for(let j=0;j<1450;j++){
   g.fillStyle='rgba(244,249,255,'+(.25+.7*rnd())+')';
   g.beginPath();g.arc(rnd()*1600,rnd()*880,.45+1.9*rnd()**3,0,Math.PI*2);g.fill()
  }
  return page
 }
 const winterBackdrop=winterSky();
 const atlas=[null,[lakeA,0,0,.735],null,[lakeA,1,0,.735],[lakeB,0,0,.695],[lakeA,0,1,.69],[lakeB,1,0,.72],[lakeB,0,1,.69],[lakeA,1,1,.704],null,null,[lakeB,1,1,.663]];
 const covers=stops.map(k=>find(k)?.img?imageFor(find(k).img):null);
 let w,h,step,ratio,px,py,narrow,aim=0,cam=0,active=-1,letter=-1;
 let x=0,y=0,dx=0,dy=0,touching=false,settleTimer,scrollDirection=0,animation=null,holdUntil=0;
 let lastTime=0,lastDraw=0,rendered=-1,navKey='',reading=false;
 const inch=()=>Math.max(0,Math.min(last,window.scrollY/step));
 function scrolled(){
  if(animation||performance.now()<holdUntil)return;
  const v=inch();
  if(Math.abs(v-aim)<.00015)return;
  scrollDirection=Math.sign(v-aim);
  aim=v;
  settle();
 }
 function settle(){
  clearTimeout(settleTimer);
  if(animation||touching||document.querySelector('dialog[open]'))return;
  settleTimer=setTimeout(()=>{
   if(animation||touching||document.querySelector('dialog[open]'))return;
   const p=inch(), f=p-Math.floor(p);
   // A deliberate swipe finishes the passage. Tiny movements remain near the frame.
   const s=scrollDirection>0?Math.floor(p)+(f>.20?1:0):Math.ceil(p)-(f<.8&&f>.0001?1:0);
   if(Math.abs(p-s)>.003)go(s,false,true)
  },330)
 }
 function interrupt(){
  if(animation){animation=null;aim=cam;window.scrollTo(0,cam*step)}
  holdUntil=0;clearTimeout(settleTimer);
 }
 function go(i,instant=false,settling=false){
  if(!Number.isFinite(i))return;
  clearTimeout(settleTimer);i=clamp(i,0,last);
  if(!settling){closeSheets();toggleMenu(false)}
  if(instant||Math.abs(i-cam)<.002||reduced.matches){
   animation=null;cam=aim=i;holdUntil=performance.now()+50;window.scrollTo(0,i*step);updateUI(i);return
  }
  animation={from:cam,to:i,start:performance.now(),duration:settling?Math.min(800,320+630*Math.abs(i-cam)):Math.min(2150,760+340*Math.abs(i-cam))}
  aim=i
 }
 window.moveToRoom=go;
 function size(){
  const prev=step?cam:0;
  const nw=$('#voyage').clientWidth,nh=$('#voyage').clientHeight;
  if(w===nw&&h===nh)return;
  w=nw;h=nh;narrow=w/h<=.9||w<=760&&h>610;
  step=Math.round(Math.max(narrow?470:520,Math.min(1080,h*(narrow?.95:1.06))));
  path.style.height=(last*step+innerHeight)+'px';
  ratio=Math.min(1.6,devicePixelRatio||1,Math.sqrt(2100000/(w*h)));
  px=Math.round(w*ratio);py=Math.round(h*ratio);
  motes.width=px;motes.height=py;ctx.setTransform(px/w,0,0,py/h,0,0);
  window.scrollTo(0,prev*step);rendered=-1;
 }
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 size();new ResizeObserver(size).observe($('#voyage'));
 window.addEventListener('resize',size);
 window.addEventListener('scroll',scrolled,{passive:true});
 window.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY||document.querySelector('dialog[open]'))return;
  if(animation||holdUntil)interrupt();
  if(!touching)settle()
 },{passive:true});
 window.addEventListener('touchstart',()=>{if(!document.querySelector('dialog[open]')){interrupt();touching=true}},{passive:true});
 for(const e of ['touchend','touchcancel'])window.addEventListener(e,()=>{touching=false;settle()},{passive:true});
 for(const d of $$('dialog')){
  d.addEventListener('close',()=>{rendered=-1;settle()});
  d.addEventListener('cancel',()=>{rendered=-1})
 }
 document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return;
  if(e.key===' '&&e.target.closest('button,a'))return;
  const k={ArrowRight:1,ArrowDown:1,PageDown:1,' ':e.shiftKey?-1:1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];
  if(k||e.key==='Home'||e.key==='End'){
   e.preventDefault();if(e.repeat&&animation)return;
   go(k?Math.round(animation?animation.to:cam)+k:e.key==='Home'?0:last)
  }
 });
 function link(key){
  const sheet=$('#'+key+'Panel');
  if(sheet){toggleMenu(false);if(!sheet.open){sheet.showModal();sheet.scrollTop=0}return}
  const i=stopFor(key);
  if(i>=0)go(i)
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-travel]'),a=e.target.closest('a[href^="#"]');
  if(btn){e.preventDefault();go(stopFor(btn.dataset.travel))}
  else if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();link(a.hash.slice(1))}
 });
 const dots=labels.map((name,i)=>{
  const b=document.createElement('button');b.setAttribute('aria-label','前往'+name);
  const s=document.createElement('span');s.textContent=name;b.append(s);b.onclick=()=>go(i);route.append(b);return b
 });
 next.onclick=()=>go(active+1);
 function visible(el,opacity){
  const v=opacity>.002,off=opacity<.12;
  if(el.style.visibility!==(v?'visible':'hidden'))el.style.visibility=v?'visible':'hidden';
  if(el.inert!==off)el.inert=off;
  el.style.opacity=opacity.toFixed(3);
 }
 function updateUI(pos){
  const i=Math.round(pos),d=pos-i,f=1-ease(.035,d<0?.245:.205,Math.abs(d));
  const inArt=i>0&&i<playIndex;
  if(active!==i){
   active=i;
   dots.forEach((dot,j)=>j===i?dot.setAttribute('aria-current','step'):dot.removeAttribute('aria-current'));
   $('#announce').textContent=labels[i];
   if(i<last){
    $('#next span').textContent='下一站 · '+labels[i+1].split(' · The Winter')[0].replace(' · 像素点单','');next.setAttribute('aria-label','进入'+labels[i+1])
   }
   const key=i===playIndex?'play':i===last?'contact':'home';
   $$('header a').forEach(a=>a.hash==='#'+key?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
   if(inArt){
    const p=find(stops[i]);
    $('.caption h2').textContent=p.id==='gravity'?'GravitySphere':p.id==='winter'?'雪夜来信':p.title;$('.kind').textContent=p.id==='gravity'?'重力星球 · Swift 夏令营二等奖':p.id==='planet'?planetAward:p.id==='winter'?'The Winter Spellbook · 3D 立体书':p.tag;
    $('.caption .action').innerHTML='<button data-id="'+p.id+'">'+(p.id==='relic'?'观看短片':'作品介绍')+'</button>'+(p.id==='winter'?'<a class="primary" target="_blank" rel="noopener" href="'+p.url+'">在线体验 ↗</a>':projectAction(p));
    painting.setAttribute('aria-label','查看'+p.title);painting.onclick=()=>openWork(p)
   }
  }
  visible(home,i===0?1-ease(.008,.165,pos):0);
  visible(placard,inArt?f:0);
  visible(next,i>0&&i<last?f:0);
  visible(lab,i===playIndex?1-ease(.02,d<0?.4:.18,Math.abs(d)):0);
  visible(end,i===last?1-ease(.015,.27,Math.abs(d)):0);
  if(pos<.22){
   $('.headline').style.scale=1+(reduced.matches?0:pos*2.4);
   $('#water').style.transform='scale('+(1+(reduced.matches?0:pos*.56))+')'
  }
  shade.style.opacity=(ease(.04,.52,pos)*(.55+.45*f)).toFixed(3);
  if(Math.abs(d)<.036&&navKey!==stops[i]){
   navKey=stops[i];try{history.replaceState(null,'','#'+navKey)}catch{}
  }
 }
 // A real camera advance: near planes diverge as z approaches zero.
 // The next frame goes from the vanishing point to viewing distance z=1.
 function project(i,offset,clock){
  let sky,area,art=covers[i],air;
  const intro=i===0,voidRoom=i===playIndex,gate=intro||voidRoom;
  const breeze=reduced.matches?0:Math.sin(clock*.9)*.003;
  const approach=Math.max(0,-offset),travel=Math.max(0,offset);
  const focus=ease(0,.72,travel);
  const horizon=(narrow?.595:.652)+focus*.088-approach*.05;
  const movement=clamp(1-focus);
  if(intro){
   const pond=$('#water');sky=ready(pond)?pond:dark;
   let sx=1,sy=1;
   if(w/h>.8&&w/h<2){sx=Math.min(1,w/h/((sky.naturalWidth||sky.width)/(sky.naturalHeight||sky.height))); sy=Math.min(1,h/w*((sky.naturalWidth||sky.width)/(sky.naturalHeight||sky.height)))}
   const fac=(reduced.matches?1:1+travel*.56);
   area=[(1-sx/fac)*.5,(1-sy/fac)*.56,sx/fac,sy/fac];air=[1.001,1,0]
  }else if(voidRoom){sky=dark;area=[0,0,1,1];air=[1.001,1,0]}
  else if(stops[i]==='gravity'){
   sky=dark;area=[0,0,1,1];air=[horizon,.94-.12*focus,0]
  }
  else if(stops[i]==='winter'){
   sky=winterBackdrop;area=[0,0,1,1];air=[horizon,(narrow?.64:1)-.15*focus,narrow?.17:0]
  }
  else{
   const [img,c,r,line]=atlas[i];sky=ready(img)?img:dark;
   area=[c*.5+.002,r*.5+.002,.496,line*.496];
   const span=clamp((narrow?Math.max(.42,w/h*.84):.965)-.125*focus+.048*approach,.36,.989);
   const offset=[0,-.39,0,0,-.32,.04,-.27,-.29,.34,0,0,-.3][i];
   const pan=(1-span)*clamp((narrow?offset:0)+.18*Math.sin(i*3.6)*Math.min(1,travel*3)+.08*x,-.49,.49);
   air=[horizon,span,pan]
  }
  let rect=[.5,.5,0,0];
  if(i!==last){
   const t=reduced.matches?0:travel;
   const z=1-Math.pow(t/.706,1.22);
   const away=reduced.matches?1:1+18*Math.pow(approach,2.05);
   const growth=gate?ease(.009,.24,t):1;
   const scale=clamp(growth/Math.max(.015,z)/away,0,14);
   const aspect=gate?(narrow?1.25:1.66):ready(art)?art.naturalWidth/art.naturalHeight:1.55;
   const frameWidth=Math.min(narrow?.752:.66,h/w*(narrow?.408:.454)*aspect);
   const frameHeight=frameWidth*w/(h*aspect);
   const cx=.5+(.024*Math.sin(i*43.1)*Math.sin(focus*Math.PI)-x*.009)*movement;
   const cy=(gate?.43:narrow?.416:.393)+.11*focus+.078*approach+breeze+y*.007;
   rect=[cx,cy,frameWidth*scale,frameHeight*scale];
   if(gate||ready(art))art=makeArtwork(stops[i],art,aspect);
   else art=dark
  }
  return {sky,art,area,air,mat:art?.mat||[1,1,0],rect}
 }
 const dust=Array.from({length:235},()=>[Math.random()*2-1,Math.random()*1.5-.78,Math.random()*3,Math.random(),Math.random()]);
 const glow=document.createElement('canvas');glow.width=glow.height=48;
 const gc=glow.getContext('2d'),rad=gc.createRadialGradient(24,24,0,24,24,24);
 ['#fff8d9','#ffe29e','#ffbf5466','#ffb66a00'].forEach((c,i)=>rad.addColorStop([0,.1,.22,1][i],c));
 gc.fillStyle=rad;gc.fillRect(0,0,48,48);
 function atmosphere(s,t){
  ctx.clearRect(0,0,w,h);
  if(s<.001||Math.abs(s-playIndex)<.01)return;
  const flight=reduced.matches?0:s*1.88;
  const speed=ease(.005,.2,s);ctx.globalCompositeOperation='lighter';
  for(const [a,b,c,d,e] of dust){
   const z=((c-flight)%3+3)%3+.055;
   const u=.5+(a+.035*Math.sin(.25*t+d*7)-x*.025)/z;
   const v=.45+(b+.025*Math.cos(.26*t+e*9)-y*.021)/z;
   if(u<-.03||u>1.03||v<-.03||v>1.03)continue;
   const alpha=clamp((3-z)*.73)*(.6+.38*Math.sin(1.2*t+e*17))*speed;
   const sz=Math.min(42,(4+d*13)/z);
   ctx.globalAlpha=alpha*(u>.24&&u<.76&&v<.64?.38:1);
   ctx.drawImage(glow,u*w-sz/2,v*h-sz/2,sz,sz)
  }
  // Shimmer from points lying on the horizontal plane. Perspective drives motion.
  const line=narrow?.595:.652;
  for(const [a,b,c,d,e] of dust){
   const z=((c-flight)%3+3)%3+.15;
   const u=.5+(a*1.3-x*.04)/z, v=line+.18/z;
   if(u<0||u>1||v>1)continue;
   ctx.globalAlpha=.53*Math.pow(.5+.5*Math.cos(t*2.1+e*41),4)*speed;
   ctx.fillStyle='#ffdd94';ctx.fillRect(u*w,v*h,Math.min(25,(3+d*11)/z),Math.min(2,1.1/z))
  }
  ctx.globalAlpha=1
 }
 window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced.matches)return;
  dx=clamp(e.clientX/w*2-1,-1,1);dy=clamp(e.clientY/h*2-1,-1,1)
 },{passive:true});
 function draw(pos,clock){
  const base=Math.min(last-1,Math.floor(pos)),t=pos-base;
  const a=project(base,t,clock),b=project(base+1,t-1,clock);
  let k=(base===0||base===playIndex)?1:ease(.215,.505,t);
  if(reduced.matches)k=ease(.36,.64,t);
  const f=t<.5?a:b;
  if(active>0&&active<playIndex){
   const [cx,cy,rw,rh]=f.rect;
   painting.style.cssText='left:'+((cx-rw*.5)*100)+'%;top:'+((cy-rh*.5)*100)+'%;width:'+(rw*100)+'%;height:'+(rh*100)+'%'
  }
  if(!renderer)renderer=makeGalleryRenderer(lake);
  renderer(a,b,{clock,openGate:k,eye:x*.022,travel:pos*2.85,soft:reduced.matches?1:0,w,h,px,py});
  atmosphere(pos,clock)
 }
 function loop(now){
  requestAnimationFrame(loop);
  if(document.hidden)return;
  if(document.querySelector('dialog[open]')){
   if(!reading){reading=true;clearTimeout(settleTimer);if(animation)interrupt()}
   return
  }
  if(reading){reading=false;lastTime=now;settle()}
  const delta=Math.min(64,Math.max(1,now-lastTime));lastTime=now;
  if(animation){
   const a=animation,t=clamp((now-a.start)/a.duration);
   cam=a.from+(a.to-a.from)*ease(0,1,t);window.scrollTo(0,cam*step);
   if(t===1){cam=aim=a.to;animation=null;holdUntil=now+45}
  }else cam+=(aim-cam)*(reduced.matches?1:1-Math.exp(-delta/69));
  if(!animation&&Math.abs(aim-cam)<.0002)cam=aim;
  x+=(dx-x)*(1-Math.exp(-delta/275));y+=(dy-y)*(1-Math.exp(-delta/275));
  cam=clamp(cam,0,last);
  if(rendered!==cam)updateUI(cam);
  const moving=animation||cam!==rendered;
  if(!moving&&(cam===0||cam===playIndex||now-lastDraw<32))return;
  if(cam>0&&cam!==playIndex)draw(cam,reduced.matches?0:now*.001);
  lastDraw=now;rendered=cam
 }
 const first=location.hash.slice(1);
 go(Math.max(0,stopFor(first)),true);
 if(['works','about','journey'].includes(first))link(first);
 window.addEventListener('hashchange',()=>link(location.hash.slice(1)));
 requestAnimationFrame(loop)
})();
