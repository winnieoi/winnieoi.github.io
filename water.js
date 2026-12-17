/* A rectangular opening on a plane normal to the camera, mirrored by a horizontal
   water plane. All scene distances are expressed in units of the camera's focal length. */
window.makeGalleryRenderer=function(canvas){
 const vertex=`attribute vec2 pos;
 varying vec2 uv;
 void main(){uv=vec2(pos.x*.5+.5,.5-pos.y*.5);gl_Position=vec4(pos,0.,1.);}`;
 const fragment=`precision highp float;
 varying vec2 uv;
 uniform sampler2D sky0,sky1,art0,art1;
 uniform vec4 map0,map1,frame0,frame1;
 uniform vec3 air0,air1,mat0,mat1;
 uniform vec2 size;
 uniform float openGate,clock,eye,travel,soft;
 float hash(vec2 p){
   vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
 }
 vec3 sky(sampler2D tex,vec4 area,vec2 p,vec3 a){
   vec2 q=vec2(.5+(p.x-.5)*a.y+a.z,p.y/a.x);
   return texture2D(tex,area.xy+clamp(q,vec2(.001),vec2(.999))*area.zw).rgb;
 }
 vec3 lake(sampler2D tex,vec4 area,vec2 p,vec3 a,vec3 wave){
   if(a.x>1.0)return sky(tex,area,p,a);
   float k=max(p.y-a.x,0.);
   vec2 f=vec2(p.x,p.y-k*1.94)+wave.xy*k;
   vec3 image=sky(tex,area,f,a);
   vec2 q=vec2(.5+(p.x-.5)*a.y+a.z,clamp(1.+k*.62+wave.y*k,1.,1.22));
   vec3 low=texture2D(tex,area.xy+clamp(q,vec2(.001),vec2(.999,1.22))*area.zw).rgb;
   return mix(image,low,smoothstep(.0,.06,k)*.40)*(1.-k*.64)+wave.z*smoothstep(.0,.14,k)*vec3(.26,.23,.15);
 }
 // The same artwork and its translucent, illustrated surround are sampled
 // in the direct view, the reflection and the view through the preceding room.
 float distanceToArt(vec2 p,vec4 frame,float radius){
   float r=radius*frame.w*size.y;
   vec2 d=(abs(p-frame.xy)-frame.zw*.5)*size+r;
   return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
 }
 vec3 paint(sampler2D art,vec4 f,vec2 p,vec3 base,vec3 mat){
   if(f.z<=.0)return base;
   vec2 q=(p-f.xy)*mat.xy/f.zw;
   if(max(abs(q.x),abs(q.y))>=.5)return base;
   vec4 layer=texture2D(art,q+.5);
   return mix(base,layer.rgb,layer.a);
 }
 vec3 reflectArt(sampler2D art,vec4 f,vec2 p,vec3 base,vec3 mat,vec3 wave,float horiz){
   if(p.y<horiz||f.z<=0.)return base;
   float k=p.y-horiz;
   vec2 b=p+vec2(0.,-2.*k)+wave.xy*(.15+1.42*k);
   vec3 reflected=paint(art,f,b,base,mat);
   return mix(base,reflected,clamp(.58-k*.78,0.,1.));
 }
 void main(){
   float h=min(air0.x,air1.x);
   float k=uv.y-h;
   vec3 wave=vec3(0.);
   if(k>0.){
     // Intersect the view ray with the water, in camera-relative world coordinates.
     vec2 world=vec2((uv.x-.5)*size.x/size.y-eye,.72)/max(.04,k+.04);
     world.y-=travel;
     float n=noise(world*vec2(5.,13.)+vec2(1.2,-.75)*clock);
     float w=noise(world*vec2(13.,38.)+vec2(-.52,-1.5)*clock);
     wave.xy=(vec2(n,w)-.5)*vec2(.095,.19)+vec2(.01,.04)*sin(world.y*29.+clock+n*4.);
     wave.z=smoothstep(.68,.89,n*.5+w*.5);
   }
   vec3 color=lake(sky0,map0,uv,air0,wave);
   color=reflectArt(art0,frame0,uv,color,mat0,wave,air0.x);
   color=paint(art0,frame0,uv,color,mat0);
   if(openGate>0.){
     float d=distanceToArt(uv,frame0,mat0.z);
     if(d<0.||soft>0.){
       vec3 other=lake(sky1,map1,uv,air1,wave);
       other=reflectArt(art1,frame1,uv,other,mat1,wave,air1.x);
       other=paint(art1,frame1,uv,other,mat1);
       float rim=exp(-abs(d)/(frame0.w*size.y*.026+1.));
       float blend=soft>.0?openGate:smoothstep(0.,1.,openGate*(1.2-.2*rim));
       color=mix(color,other,blend);
       color+=vec3(.12,.17,.22)*rim*openGate*(1.-soft);
     }
   }
   gl_FragColor=vec4(color,1.);
 }`;
 function gpu(){
  const gl=canvas.getContext('webgl',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'low-power'});
  if(!gl)return null;
  const program=gl.createProgram(),maps=new WeakMap(),ids={};
  function compile(type,src){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);
  }
  compile(gl.VERTEX_SHADER,vertex);compile(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const id=n=>ids[n]??(ids[n]=gl.getUniformLocation(program,n));
  function sample(name,unit,im){
   gl.activeTexture(gl.TEXTURE0+unit);
   if(!maps.has(im)){
    const m=gl.createTexture();maps.set(im,m);gl.bindTexture(gl.TEXTURE_2D,m);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
   }else gl.bindTexture(gl.TEXTURE_2D,maps.get(im));
   gl.uniform1i(id(name),unit)
  }
  return function(a,b,m){
   gl.viewport(0,0,canvas.width,canvas.height);
   for(let i=0;i<=1;i++){
    const f=i?b:a;
    sample('sky'+i,i*2,f.sky);sample('art'+i,i*2+1,f.art||f.sky);
    gl.uniform4fv(id('frame'+i),f.rect);gl.uniform4fv(id('map'+i),f.area);gl.uniform3fv(id('air'+i),f.air);gl.uniform3fv(id('mat'+i),f.mat);
   }
   gl.uniform2f(id('size'),m.w,m.h);
   for(const n of ['clock','openGate','eye','travel','soft'])gl.uniform1f(id(n),m[n]);
   gl.drawArrays(gl.TRIANGLES,0,3)
  }
 }
 // CPU path keeps the same camera, openings and reflections when GPU contexts are unavailable.
 function cpu(){
  const ctx=canvas.getContext('2d',{alpha:false}),back=document.createElement('canvas'),s=back.getContext('2d');
  function world(f,m){
   const w=canvas.width,h=canvas.height;
   if(w!==back.width||h!==back.height){back.width=w;back.height=h}
   const [u,v,du,dv]=f.area,[horizon,span,offset]=f.air,im=f.sky;
   const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,sx=(u+(.5-.5*span+offset)*du)*iw,sy=v*ih;
   s.drawImage(im,sx,sy,span*du*iw,dv*ih,0,0,w,h*horizon);
   const [cx,cy,rw,rh]=f.rect;
   if(rw>0){
    const width=rw*w/f.mat[0],height=rh*h/f.mat[1];
    s.drawImage(f.art,cx*w-width/2,cy*h-height/2,width,height)
   }
   ctx.drawImage(back,0,0);
   if(horizon>=1)return;
   const top=horizon*h,step=Math.max(1,Math.floor(h/460));
   for(let j=0;j<h-top;j+=step){
    const depth=(j+20)/h;
    const d=depth*(Math.sin(46/depth-m.clock*2-m.travel)+.6*Math.cos(21/depth+m.clock))*14;
    ctx.drawImage(back,0,top-j+d, w,step,-Math.abs(d),top+j,w+2*Math.abs(d),step+.45)
   }
   ctx.fillStyle='#00102740';ctx.fillRect(0,top,w,h-top);
  }
  return (a,b,m)=>{
   world(a,m);
   if(m.openGate>0){
    const [x,y,w,h]=a.rect;ctx.save();
    if(!m.soft){ctx.beginPath();const dims=[(x-w/2)*canvas.width,(y-h/2)*canvas.height,w*canvas.width,h*canvas.height];
     if(ctx.roundRect)ctx.roundRect(...dims,a.mat[2]*dims[3]);else ctx.rect(...dims);ctx.clip()}
    ctx.globalAlpha=m.openGate;world(b,m);ctx.restore()
   }
  }
 }
 let run;
 function fallback(){
  const plain=canvas.cloneNode(false);
  canvas.replaceWith(plain);canvas=plain;run=cpu()
 }
 try{run=gpu()||cpu()}catch(err){console.warn('Canvas rendering enabled',err);fallback()}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()},{once:true});
 return (a,b,m)=>{
  if(canvas.width!==m.px||canvas.height!==m.py){canvas.width=m.px;canvas.height=m.py}
  try{run(a,b,m)}catch(err){console.warn('Switching to canvas',err);fallback();run(a,b,m)}
 }
}
