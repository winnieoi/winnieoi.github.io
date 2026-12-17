(()=>{
const q=s=>document.querySelector(s),home=q('#home'),pond=q('#flies'),storm=q('#storm'),sound=q('#sound');
const PI=Math.PI*2,random=Math.random,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let audio,timer,playing=false,muted=false,index=0;
function bell(hz,volume=.035,length=3,wait=0){
 if(!playing||muted)return;
 const time=audio.currentTime+wait,osc=audio.createOscillator(),gain=audio.createGain();
 osc.frequency.value=hz;osc.connect(gain);gain.connect(audio.destination);
 gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(volume,time+.08);gain.gain.exponentialRampToValueAtTime(.0001,time+length);osc.start(time);osc.stop(time+length+.1);
}
function chime(){
 const notes=[293.66,440,587.33,659.26,880,659.26,587.33,440,329.63,493.88,659.26,739.99,587.33,493.88,440,369.99];
 if(index%4===0)bell(notes[index]/2,.044,5);bell(notes[index],.026,3);index=(index+1)%notes.length
}
function mix(){
 clearInterval(timer);if(!audio)return;
 if(playing&&!muted&&!document.hidden){audio.resume();chime();timer=setInterval(chime,1250)}else audio.suspend()
}
window.mutePond=v=>{muted=v;mix()};document.addEventListener('visibilitychange',mix);
sound.onclick=()=>{audio??=new (window.AudioContext||window.webkitAudioContext)();playing=!playing;mix();sound.setAttribute('aria-pressed',playing);sound.title=playing?'关闭音乐':'开启音乐';sound.setAttribute('aria-label',sound.title);toast(playing?'池塘音乐已开启':'音乐已关闭')};
function scene(c,draw){
 const ctx=c.getContext('2d');let w,h,last=0,visible=false,raf;
 function resize(){const d=Math.min(devicePixelRatio,1.7);w=c.clientWidth;h=c.clientHeight;c.width=w*d;c.height=h*d;ctx.scale(d,d);last=0}
 function frame(t){if(!visible)return;raf=requestAnimationFrame(frame);if(t-last<30||muted||c.parentElement.style.visibility==='hidden'||document.querySelector('dialog[open]'))return;last=t;draw(ctx,w,h,t*.001)}
 new ResizeObserver(resize).observe(c);resize();
 new IntersectionObserver(([item])=>{visible=item.isIntersecting;cancelAnimationFrame(raf);if(visible)raf=requestAnimationFrame(frame)}).observe(c);
}
const fireflies=Array.from({length:65},()=>[random(),random()*.86+.08,random()*PI,.6+random()*1.45]);
let waves=[],last=0;
function drop(x,y,size=1){
 waves.push({x,y,start:performance.now()/1000,size});if(waves.length>16)waves.shift();
 if(size>=1)bell([587,659,740,880,988,1175][Math.floor(random()*6)],.055,2)
}
home.onpointerdown=e=>{if(!e.target.closest('a,button'))drop(e.clientX,e.clientY-home.getBoundingClientRect().top)};
home.onpointermove=e=>{if(!calm&&performance.now()-last>105&&!e.target.closest('a,button')){last=performance.now();drop(e.clientX,e.clientY-home.getBoundingClientRect().top,.37)}};
q('#hint').onclick=()=>{for(let i=0;i<4;i++)setTimeout(()=>drop(home.clientWidth*(.24+i*.16),home.clientHeight*(.73+random()*.12),1.4),i*200)};
function glow(ctx,x,y,r,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffbd8');g.addColorStop(.14,'#ffdf8e');g.addColorStop(.27,'#ffc66066');g.addColorStop(1,'#ffb04900');ctx.fillStyle=g;ctx.globalAlpha=a;ctx.fillRect(x-r,y-r,2*r,2*r)}
scene(pond,(ctx,w,h,t)=>{
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';let z=calm?0:t;
 for(let [u,v,f,r] of fireflies){
 if((u>.22&&u<.78&&v<.5)||w<600&&f>3.6)continue;
 glow(ctx,w*u+Math.sin(f+z*.37)*22,h*v+Math.sin(f*3+z*.51)*16,r*6,.45+.4*Math.cos(z*1.35+f))
 }
 waves=waves.filter(a=>t-a.start<2.2);
 for(const a of waves){
 const age=Math.max(0,t-a.start);
 for(let i=0;i<3;i++){
 const b=age-.18*i;if(b<=0)continue;
 const r=(1-Math.exp(-b*1.6))*135*a.size;
 ctx.globalAlpha=Math.max(0,1-age/2.2)**2*a.size*.72;ctx.strokeStyle=i===1?'#ffa452':'#a9daff';ctx.lineWidth=1.4-i*.3;
 ctx.beginPath();ctx.ellipse(a.x,a.y,r,r*.38,0,0,PI);ctx.stroke()
 }
 glow(ctx,a.x,a.y,18*a.size,Math.max(0,1-age*2))
 }
 ctx.globalAlpha=1
});
const stars=Array.from({length:2900},()=>[random(),random()*PI,random(),random()**3*1.8+.38]);
let pointer=null,down=false,start=-100,theme=0;
const palettes=[['#78a8ff','#82e7ff','#ede4ff','#f7bd96'],['#ffa1c1','#ffc785','#ffefda','#de8aff'],['#30babb','#78fff1','#fffbdc','#d1ef84']];
function move(e){const r=storm.getBoundingClientRect();pointer={x:e.clientX-r.x,y:e.clientY-r.y,time:performance.now()*.001}}
storm.onpointerdown=e=>{move(e);storm.setPointerCapture(e.pointerId);down=true;bell(440)};
storm.onpointermove=move;storm.onpointerup=storm.onpointercancel=()=>{down=false;start=performance.now()*.001;bell(880)};
q('#burst').onclick=()=>{pointer=null;start=performance.now()*.001;bell(587)};
q('#colour').onclick=()=>{theme=(theme+1)%palettes.length;bell(740)};
q('#capture').onclick=()=>{const a=document.createElement('a');a.href=storm.toDataURL('image/png');a.download='Winnie-Stardust.png';a.click()};
scene(storm,(ctx,w,h,t)=>{
 const scale=Math.min(w*.45,h*.49),t0=calm?0:t;
 const mix=pointer?down?1:Math.max(0,1-(t-pointer.time)/2.4)**2:0;
 const X=w*.5+((pointer?.x||0)-w*.5)*mix,Y=h*.5+((pointer?.y||0)-h*.5)*mix;
 const dt=t-start,burst=dt<4?Math.sin(dt*3)*Math.exp(-dt*1.18):0;
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='#040e22';ctx.fillRect(0,0,w,h);
 ctx.globalCompositeOperation='lighter';
 const colors=palettes[theme],halo=ctx.createRadialGradient(X,Y,0,X,Y,scale*1.28);halo.addColorStop(0,colors[1]+'54');halo.addColorStop(.28,colors[0]+'2a');halo.addColorStop(1,colors[0]+'00');ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
 for(let i=0;i<stars.length;i++){
 let [u,v,f,s]=stars[i];
 const arm=i%4,a=arm*1.57+u*6.1+t0*(.18+.32*(1-u))+v*(.05+.07*u)+burst*3*f;
 const r=scale*(u+.18*f)*(down?.43:1)*(1+burst*2*f);
 let x=X+Math.cos(a)*r*1.3,y=Y+Math.sin(a)*r*.61-Math.cos(a)*r*.18+Math.sin(v*5+t0*.4)*scale*.22*f;
 if(i%6===1){x=u*w;y=v/PI*h;s*=.65}
 ctx.fillStyle=colors[i%4];ctx.globalAlpha=.2+.68*f;ctx.beginPath();ctx.arc(x,y,s,0,PI);ctx.fill()
 }
});
})();
