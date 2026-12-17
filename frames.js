/*
 * Each cover gets a single transparent texture in artwork coordinates.
 * The view and the water share the exact same silhouette. The centre of the
 * texture stays aligned with the clickable artwork, even through the portal.
 */
window.makeArtwork=(()=>{
 const cache=new Map();
 return function makeArtwork(key,source,aspect){
  const gate=key==='home'||key==='play';
  const id=gate?key+aspect:key;
  if(cache.has(id))return cache.get(id);
  const W=500*aspect,H=500,M=54,D=matchMedia('(max-width:640px)').matches?1.26:1.75;
  const canvas=document.createElement('canvas');
  canvas.width=Math.round((W+2*M)*D);canvas.height=Math.round((H+2*M)*D);
  const c=canvas.getContext('2d');
  c.scale(canvas.width/(W+2*M),canvas.height/(H+2*M));c.translate(M,M);
  const tau=Math.PI*2;
  let seed=119;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const gradient=(g,cols)=>{cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
  const linear=(x,y,X,Y,...colors)=>gradient(c.createLinearGradient(x,y,X,Y),colors);
  const radial=(x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
  function paint(p,fill,color,width=1){
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(color){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
  }
  function dot(x,y,r,fill,line,width=1){
   const p=new Path2D();p.arc(x,y,r,0,tau);paint(p,fill,line,width)
  }
  function path(d,fill,line,width){paint(new Path2D(d),fill,line,width)}
  function at(x,y,angle,fn,sx=1,sy=sx){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()
  }
  function shine(color,blur,fn){
   c.save();c.shadowColor=color;c.shadowBlur=blur*D;fn();c.restore()
  }
  const radius={planet:21,winter:11,cloud:13,city:0,order:0,hair:39,relic:3,deep:30}[key]??24;
  function outline(inset,fill,stroke,width=1,r=radius+inset){
   const p=new Path2D();
   if(p.roundRect)p.roundRect(-inset,-inset,W+inset*2,H+inset*2,Math.max(0,r));
   else p.rect(-inset,-inset,W+inset*2,H+inset*2);
   paint(p,fill,stroke,width);return p
  }
  function photo(){
   c.save();c.clip(outline(0));c.drawImage(source,0,0,W,H);c.restore()
  }
  function corners(fn){
   for(const flip of [0,1])for(const side of [0,1]){
    at(W*flip,H*side,0,()=>fn(flip,side),flip?-1:1,side?-1:1)
   }
  }
  c.lineCap=c.lineJoin='round';
  if(!gate)shine('#030b2888',21,()=>outline(.2,'#0b1722'));
  // Planet: tilted orbital paths pass behind the cover, with two icy moons.
  function planet(){
   const rim=linear(0,H,W,0,'#83ecff','#5669d9','#e4bcff','#6058c9','#bbcfff');
   const ring=(x,y,rx,ry,r,stroke,width)=>{
    const p=new Path2D();p.ellipse(x,y,rx,ry,r,0,tau);paint(p,null,stroke,width)
   };
   shine('#786aff',16,()=>outline(6,'#15133b',rim,4));
   ring(W/2,H/2,W/2+44,H/2+30,-.206,'#e1dbffcf',1.8);
   ring(W/2,H/2,W/2+32,H/2+37,-.216,'#a8cdffaa',1.15);
   outline(1,null,'#d9eeff',2.2);
   photo();
   function moon(x,y,r,tilt){
    at(x,y,tilt,()=>{
     shine('#bf9dff',9,()=>dot(0,0,r,radial(-r*.34,-r*.55,r*1.52,'#fff8ff','#b3ccff','#8474e2','#392f84')));
     const arc=new Path2D();arc.ellipse(0,0,r*1.92,r*.37,0,-.93,Math.PI+.93);
     paint(arc,null,'#e4d8ff',2.3);
    })
   }
   moon(W-81,-9,16,-.45);moon(58,H+8,11,-.26);
   for(const [x,y,r] of [[W*.58,-36,3.8],[W+28,H*.42,4.2],[-29,H*.59,4],[W*.44,H+37,3],[W-51,-24,2.4],[32,H+17,2.2]]){
    shine('#e9dcff',6,()=>dot(x,y,r,'#faf4ff'))
   }
  }
  // Clouds: overlapping vapour banks and a paper aeroplane trace the breeze.
  function winter(){
   shine('#93caff',13,()=>outline(12,'#283453','#9bbada',2));
   outline(7,'#dbdeed','#fff',1);
   outline(3,'#aab4d8','#737ca2',1);
   photo();
   corners(()=>{
    path('M-12 76V-12H76M-6 46V-6H46',null,'#f2fcff',2);
    at(-8,-8,0,()=>{
     for(let k=0;k<6;k++){
      c.rotate(tau/6);
      path('M0 0V-25M-6 -18L0 -12L6 -18',null,'#edfaff',2.2)
     }
     dot(0,0,4,'#fff')
    })
   })
  }
  function cloud(){
   shine('#edfaff',17,()=>outline(3,'#d8ecff9c','#deefffce',2.5));
   function bank(w){
    for(let i=0;i<34;i++){
     const x=rand()*w-16,y=rand()*16-5,r=(11+rand()*19)*(1-.55*x/w);
     dot(x,y,r,radial(x,y,r,'#fffaf6f2','#fff9f5d9','#daeaff81','#f5fbff00'))
    }
    const p='M-26 13 Q-27 4 -14 2 Q-13 -13 1 -11 Q12 -43 34 -20 Q49 -40 66 -21 Q82 -22 89 -9 Q109 -17 118 -6 Q141 4 175 6 Q113 23 43 23 Q-5 25 -26 13';
    paint(new Path2D(p),linear(0,-29,0,24,'#fff9f0','#ffffffee','#e6f4ffae','#e3f6ff00'));
    path('M-16 0 Q-13 -13 1 -11 Q12 -43 34 -20 Q49 -40 66 -21',null,'#fff8f1',2);
   }
   at(0,H+9,0,()=>bank(220),1.14,.91);at(W,H+7,0,()=>bank(162),-.81,.76);
   at(2,-4,0,()=>bank(142),.76,.70);
   at(W-20,-18,-.34,()=>{
    path('M-37 -11 L20 -10 L-26 16 L-22 3 Z','#f6fbff','#6f99b2',1.2);
    path('M-22 3 L20 -10 L-14 8 L-26 16 Z','#91b8d7');
    path('M-22 3 L20 -10 L-26 16 Z','#cbdeed')
   });
   c.save();c.setLineDash([6,7]);
   path('M'+(W-62)+' -8 q-66 -40 -88 -14 t31 0 q-2 -15 -122 -2',null,'#fffffff2',2);
   c.restore();photo()
  }
  // Citywalk: camera registration marks, route nodes and a location pin.
  function city(){
   outline(7,'#061b349c','#7dbac8b5',1.3,1);
   photo();c.lineCap='butt';c.lineJoin='miter';
   corners((sx,sy)=>{
    const tint=sx===sy?'#9dfbff':'#ddeeff';
    shine('#40c5ff',7,()=>path('M-12 52 V-12 H72',null,tint,4));
    path('M84 -12 h11 m4 0 h5 M-12 61 v13',null,'#88f8ff',2);
    for(let n=0;n<6;n++)path('M-13 '+(107+n*11)+' h'+(n===0?-10:-4),null,'#c7fdffc7',2);
    dot(-11,-11,3.4,'#f3ffff')
   });
   at(W*.69,-9,0,()=>{
    path('M-90 0 h47 l14 -11 h44 l12 11 h39',null,'#bdfbff',2);
    for(const [a,b] of [[-90,0],[-29,-11],[66,0]])dot(a,b,3.7,'#093851','#bcfdff',1.7);
    path('M0 0 C-2 -5 -14 -14 -14 -25 A14 14 0 1 1 14 -25 C14 -14 3 -5 0 0','#8bf5ff','#22375f',1.6);
    dot(0,-25,5.5,'#1b4c6a')
   })
  }
  // Pixel order: a stepped arcade marquee, individual lamps and pixel hearts.
  function order(){
   c.lineJoin='miter';
   function step(d,color){
    const p=new Path2D();
    p.rect(-d,10,W+2*d,H-20);p.rect(-d+7,2,W+2*d-14,H-4);
    p.rect(-d+14,-d+7,W+2*d-28,H+2*d-14);
    p.rect(10,-d,W-20,H+2*d);paint(p,color)
   }
   step(22,'#251637');step(18,'#ffb49a');step(15,'#ed4147');step(7,'#932e47');
   outline(3,'#291837',null,0,0);photo();
   c.fillStyle='#ffefe0';
   for(let x=W*.5%24+20;x<W-18;x+=24){c.fillRect(x,-14,7,6);c.fillRect(x,H+8,7,6)}
   for(let y=24;y<H-22;y+=24){c.fillRect(-14,y,6,7);c.fillRect(W+8,y,6,7)}
   const heart=['01100110','12211221','12322221','12222221','01222210','00122100','00011000'];
   for(const [x,y] of [[-31,-32],[W-9,-32]]){
    heart.forEach((line,j)=>[...line].forEach((v,i)=>{
     if(+v){c.fillStyle=['','#2c1834','#ff5457','#ffe9dc'][v];c.fillRect(x+i*5,y+j*5,5.2,5.2)}
    }))
   }
  }
  // HairLab: lacquer, rose ribbons and flowing strands.
  function hair(){
   const pearl=linear(0,0,W,H,'#ffeaf7','#ea5ea0','#9c5194','#ff8abb','#ffe7ee');
   shine('#cf278b',18,()=>outline(9,'#30112e',pearl,3.4));
   outline(3,null,'#ff9bde',1.5);photo();
   function silk(){
    path('M-14 114 Q-39 1 27 -17 Q87 -34 174 -8 Q88 -17 42 0 Q-7 12 -14 114',linear(-20,75,97,-40,'#801d63','#ff75b6','#ffe8fa','#db428b','#702660'));
    for(let i=0;i<5;i++){
     const j=i*4;
     path('M'+(-12-j)+' 145 C'+(-18-j)+' 67 '+(-2-j)+' '+(-46+j)+' 97 '+(-24+j)+' Q150 '+(-10-j)+' 202 -12',null,i%2?'#ff88c8ae':'#ffe6f4ae',1.6)
    }
    for(const [x,y,r] of [[-22,48,5],[63,-27,4],[104,-21,2.8],[15,-14,8]]){
     dot(x,y,r,radial(x-r*.4,y-r*.4,r*1.45,'#ffffff','#ffdfec','#c85587'))
    }
   }
   silk();at(W,H,Math.PI,silk)
  }
  // Relic: dark jade, a squared fret and fragments breaking into particles.
  function relic(){
   c.lineCap='square';c.lineJoin='miter';
   const glaze=linear(0,0,W,H,'#276d61','#214641','#79b6a0','#1b4848','#619484');
   outline(14,'#103537','#132829',3,0);
   outline(10,null,glaze,8,0);outline(4,null,'#b9dfc9',1.6,0);
   photo();
   corners(()=>{
    path('M-18 77 v-94 h94 l-12 10 h-30 v11 h-30 v31 h-11 v30 Z','#123835','#8fcabc',2.3);
    path('M-9 49 v-56 h36 v14 h-15 v-6 h7 M-9 8 h12 v19 h-6 v-9 M37 -10 h20',null,'#acd6bf',2.7);
    at(-16,-16,Math.PI/4,()=>{c.fillStyle='#20443f';c.fillRect(-8,-8,16,16);c.strokeStyle='#98d6be';c.lineWidth=2;c.strokeRect(-8,-8,16,16);c.fillStyle='#bfded0';c.fillRect(-3,-3,6,6)})
   });
   for(let j=0;j<2;j++)at(j*W,j*H,j*Math.PI,()=>{
    for(let i=0;i<56;i++){
     const u=rand(),r=1+rand()*4;
     c.fillStyle=i%2?'#c3f6ddbe':'#6dc8b6cf';c.fillRect(W*(.56+.31*u),-10-rand()*33*Math.sin(u*Math.PI),r,r)
    }
   })
  }
  // Deep sea: fine jellyfish filaments, a bioluminescent membrane and bubbles.
  function gravity(){
   const neon=linear(0,0,W,H,'#7cf0ff','#498bff','#ae91ff');
   shine('#477aff',18,()=>outline(6,'#060924',neon,2));
   outline(14,null,'#68adff88',1.2);
   photo();
   for(let i=0;i<2;i++){
    const x=i?W+14:-14,y=i?H*.73:H*.27;
    shine('#76ceff',11,()=>dot(x,y,9,radial(x-2,y-2,11,'#fff','#62dfff','#4051bf')))
   }
  }
  function deep(){
   const iridescence=linear(0,H,W,0,'#93f5ff','#265ee0','#6bf7ff','#8484ff','#92fcff');
   shine('#20cfff',15,()=>outline(5,'#0739619e',iridescence,3));
   photo();
   function current(){
    for(let i=0;i<7;i++){
     const k=i*2.9;
     const p='M-9 200 C'+(-47+k)+' 147 '+(17-k)+' 122 '+(-12-k)+' 67 Q-40 '+(-33+k)+' 55 '+(-9-k)+' C117 -42 160 '+(3-k)+' 231 -12';
     shine('#39c9ff',5,()=>path(p,null,i%3===0?'#99ffffdc':'#5cbaff88',i%3===0?2:1.1))
    }
    for(const [x,y,r] of [[-25,74,7],[-34,55,4],[-14,10,10],[29,-28,6],[67,-37,3],[4,-23,4],[-26,144,3],[116,-20,5]]){
     dot(x,y,r,radial(x,y,r,'#256dcd1a','#377fe538','#69d9ffab'),'#9ff8ffb3',1.3);
     dot(x-r*.32,y-r*.43,r*.2,'#eaffff')
    }
   }
   at(W,0,0,current,-1,1);at(0,H,0,current,1,-1)
  }
  if(gate){
   const light=key==='home'?'#d8d6ff':'#b8e4ff';
   shine('#88baff',14,()=>outline(2,null,light,2.2));
   outline(8,null,'#d3efff88',1.1)
  }else ({planet,winter,cloud,city,order,hair,relic,gravity,deep})[key]();
  canvas.mat=[W/(W+M*2),H/(H+M*2),radius/H];
  cache.set(id,canvas);return canvas
 }
})();
