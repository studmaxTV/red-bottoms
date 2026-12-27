// maps5a.js: the two endless churches. Chain Cathedral (key church) is black iron, moon glass and a double coil of rail; Red Chapel (key chapel)
// is red glass, carpets and pillars you ride up like a corkscrew. The walls repeat upward into the haze; an unseen lid pushes you back down.
'use strict';
{
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs;
// built at their real size, so the old stretch does not apply any more
delete SPREAD.church;delete SPREAD.chapel;
SKY.a_cath={top:[.03,.004,.02],hor:[.16,.01,.05],sky:[.27,.22,.42],gnd:[.11,.06,.13],sun:[.30,.26,.44],fog:[.20,.015,.055],fd:.0115};
SKY.a_chap={top:[.03,.01,.05],hor:[.30,.04,.12],sky:[.40,.34,.50],gnd:[.13,.09,.14],sun:[.60,.52,.62],fog:[.085,.018,.06],fd:.0062};
const tx=(k,w,h,f)=>{if(W.tex[k])return;const s=_s;_s=k.length*7919+31;W.tex[k]=ctex(cvs(w,h,f));_s=s};
// the same glass with moonlight behind it instead of fire
const cold=(k,from)=>{const c=W.tex[from].image;tx(k,c.width,c.height,x=>{x.drawImage(c,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];p[i]=r*.52+g*.3;p[i+1]=r*.34+g*.6;p[i+2]=Math.min(255,r*.98+b*.4)}x.putImageData(d,0,0)})};
const texs=()=>{cold('a_glass','glass');cold('a_rose','rose');
 tx('a_chain_c',16,32,x=>{x.lineWidth=3;x.strokeStyle='#06030a';x.beginPath();x.ellipse(8,9,5,8,0,0,7);x.stroke();x.lineWidth=2;x.strokeStyle='#8d86a6';x.beginPath();x.ellipse(8,9,4.4,7,0,0,7);x.stroke();x.fillStyle='#06030a';x.fillRect(5,17,6,15);x.fillStyle='#a49cba';x.fillRect(7,17,2.4,15)});
 tx('a_pipe',32,64,x=>{const g=x.createLinearGradient(0,0,32,0);g.addColorStop(0,'#0c0812');g.addColorStop(.3,'#9c94b4');g.addColorStop(.42,'#e8e2f4');g.addColorStop(.7,'#4c465e');g.addColorStop(1,'#0c0812');x.fillStyle=g;x.fillRect(0,0,32,64)});
 tx('a_lat',32,64,x=>{x.fillStyle='#1c0c10';x.fillRect(0,0,32,64);x.fillStyle='#ff2038';x.fillRect(5,7,22,26);x.strokeStyle='#0a0408';x.lineWidth=2;for(let i=-5;i<9;i++){x.beginPath();x.moveTo(i*6,34);x.lineTo(i*6+30,4);x.moveTo(i*6,4);x.lineTo(i*6+30,34);x.stroke()}x.strokeStyle='#5a3034';x.strokeRect(4,6,24,28);x.strokeRect(4,38,24,22)});
 tx('a_vel',32,32,x=>{x.fillStyle='#6a0618';x.fillRect(0,0,32,32);for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle='#c01a34';x.beginPath();x.moveTo(i*16+8,j*16+1);x.lineTo(i*16+15,j*16+8);x.lineTo(i*16+8,j*16+15);x.lineTo(i*16+1,j*16+8);x.fill();x.fillStyle='#e8b850';x.fillRect(i*16-1,j*16-1,3,3)}})};
const col=(x0,y0,z0,x1,y1,z1,o={})=>{const b={x0,y0,z0,x1,y1,z1,...o};W.col.push(b);return b};
const smooth=(P,n)=>new T3.CatmullRomCurve3(P.map(p=>V3(...p)),false,'centripetal').getPoints(n||P.length*5).map(v=>[v.x,v.y,v.z]);
// only the lights near this height count, or the endless part takes a second to bake
const lit=(y0,y1,fn)=>{const L=W.lamps;W.lamps=L.filter(l=>l.y+l.r>y0&&l.y-l.r<y1);fn();W.lamps=L};
// a pillar that stands between the camera and her turns to thin glass. Up to y 34 each one is its own piece
let PIL=[];
const own=(x,z,k,fn)=>{if(k>2)return fn();let p=PIL.find(q=>q.x===x&&q.z===z);if(!p)PIL.push(p={x,z,q:{},m:[],f:0});const q0=W.q;W.q=p.q;fn();W.q=q0};
const ownDone=()=>{for(const p of PIL){const g=new T3.Group;bake(p.q,g);p.m=g.children.slice();p.q=null;W.obj.add(g)}PIL.o=W.obj};
const seeThrough=dt=>{if(PIL.o!==W.obj)return;const c=CAM.position,a=P.rp;for(const p of PIL){let on=0;if(state==='play'&&P.alive&&!fpv()&&Math.hypot(a.x-p.x,a.z-p.z)<5){const dx=a.x-c.x,dz=a.z-c.z,l=dx*dx+dz*dz||1,k=clamp(((p.x-c.x)*dx+(p.z-c.z)*dz)/l,0,1);if(Math.hypot(c.x+dx*k-p.x,c.z+dz*k-p.z)<1.75&&k<.98)on=1}const f=p.f;p.f=clamp(p.f+(on?1:-1)*dt*6,0,1);if(p.f!==f||p.f)for(const m of p.m){const t=m.material;t.transparent=p.f>0;t.depthWrite=p.f<=0;t.uniforms.uAlpha.value=1-p.f*.86}}};
const prop_=(k,x,y,z,s=1,t=[1,1,1],em=.9)=>{const g=A.p2&&A.p2[k];if(!g)return;const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.acol,q=W.q._w||(W.q._w={p:[],n:[],c:[],u:[],i:[]}),b=q.p.length/3;for(let i=0;i<p.count;i++){q.p.push(x+p.getX(i)*s,y+p.getY(i)*s,z+p.getZ(i)*s);q.n.push(n.getX(i),n.getY(i),n.getZ(i));q.c.push(c.getX(i)*em*t[0],c.getY(i)*em*t[1],c.getZ(i)*em*t[2],Math.min(.55,c.getW(i)));q.u.push(.5,.5)}for(const i of g.index.array)q.i.push(b+i)};
const candle=(x,y,z,s=1)=>{prop_('candel',x,y,z,s);W.halo.push([x,y+1.6*s,z,[1.3,.8,.3]])};
// a line you can ride. It hangs in its own iron, so no post is put under its ends
const ride_=(S,r,t,m=4)=>{tubeq(S,r,'_w',{tint:t},m);rail(S);const q=W.rails[W.rails.length-1];q.held=1;return q};
const only=S=>{rail(S);const q=W.rails[W.rails.length-1];q.held=1;return q};
// a chain from here up out of sight: two crossed strips, almost free
const far=(x,y,z,top=118,w=.16,em=.55*1.7)=>{for(const [a,b] of[[w,0],[0,w]])for(let h=y;h<top;h+=30){const T=Math.min(top,h+30);q4('a_chain_c',[x-a,h,z-b],[x+a,h,z+b],[x+a,T,z+b],[x-a,T,z-b],1,(T-h)/(w*4.6),{em:Math.min(1.1,em)*(h>40?.7:1)})}};
const hook=(x,y,z)=>{const H=W.hang;W.hang=null;chain(x,y,z,y+2.6);W.hang=H;far(x,y+2.7,z,118,.12,.6)};
// thick links between two points
const links=(a,b,s=.5,sag=1.2,t=[.62,.56,.74],o={})=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(2,Math.round(L/(s*1.25))),at=f=>V3(lerp(a[0],b[0],f),lerp(a[1],b[1],f)-sin(f*PI)*sag,lerp(a[2],b[2],f)),S=[];for(let i=0;i<n;i++){const p=at(i/n),q=at((i+1)/n),d=q.clone().sub(p).normalize(),u=V3().crossVectors(d,abs(d.y)<.9?UP:V3(1,0,0)).normalize(),v=V3().crossVectors(d,u),w=(i%2?u:v).multiplyScalar(s*.36),c=p.clone().lerp(q,.5),h=d.clone().multiplyScalar(s*.86),k=(A_,B_)=>c.clone().addScaledVector(h,A_).addScaledVector(w,B_).toArray();tubeq([k(-1,0),k(-.55,1),k(.55,1),k(1,0),k(.55,-1),k(-.55,-1),k(-1,0)],s*.15,'_w',{tint:t,em:o.em},3)}if(!o.no){for(let i=0;i<=14;i++){const v=at(lerp(1.25/L,1-1.25/L,i/14));S.push([v.x,v.y+s*.3,v.z])}only(S)}};
const stair=(x0,x1,z0,z1,y0,y1,t,o={})=>{const lo=Math.min(y0,y1),n=o.n||Math.round(abs(y1-y0)/.42);W.ramps.push({x0,x1,z0,z1,a:'z',y0:y0+.03,y1:y1+.03,b:lo-.1,nr:1});for(let i=0;i<n;i++){const h=lerp(y0,y1,(i+.5)/n)+abs(y1-y0)/n*.5-.03,b=o.thin?Math.max(lo,h-o.thin):lo;box(x0,b,z0+(z1-z0)*i/n,x1-x0,h-b,(z1-z0)/n,t,{nc:1,cell:9,m:2})}};
// pillars the camera can look through from the inside, so riding round one never jerks the picture
const shaftCol=(x,z,r,y1=80,y0=0)=>col(x-r*.88,y0,z-r*.88,x+r*.88,y1,z+r*.88,{rd:1,thin:1,nog:1});
// the way up fades out in thin sheets of haze
const haze=(c,y0,step,n,a,R=60)=>{for(let i=0;i<n;i++){const last=i===n-1,m=new T3.Mesh(new T3.PlaneGeometry(R*2,R*2),new T3.MeshBasicMaterial({color:new T3.Color(...c),transparent:!last,opacity:last?1:a,depthWrite:last,side:T3.DoubleSide}));m.own=1;m.rotation.x=PI/2;m.position.y=y0+i*step;m.renderOrder=last?0:-1-i*.01;W.obj.add(m)}};
// ash and embers that never stop falling. One draw call, moved on the card
let ASH=null;
const ash=(X,Z,H_)=>{if(!ASH){const n=620,p=new Float32Array(n*3),k=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random()*2-1;p[i*3+1]=Math.random();p[i*3+2]=Math.random()*2-1;k[i]=Math.random()}const g=new T3.BufferGeometry;g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('k',new T3.BufferAttribute(k,1));ASH=new T3.Points(g,new T3.ShaderMaterial({uniforms:{t:G.uni.uT,b:{value:V3()},res:G.uni.uRes},vertexShader:'attribute float k;uniform float t;uniform vec3 b;uniform vec2 res;varying float vk;void main(){vk=k;vec3 p=position;p.y=fract(p.y-t*(.011+.014*k))*b.y;p.x=p.x*b.x+sin(t*(.3+k*.5)+k*40.)*.9;p.z=p.z*b.z+cos(t*(.25+k*.4)+k*70.)*.9;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(res.y*(.045+.05*fract(k*7.))/max(.4,-v.z),1.,5.);}',fragmentShader:'precision mediump float;varying float vk;void main(){gl_FragColor=vec4(vk>.72?vec3(1.,.30,.10):vk>.4?vec3(.62,.50,.56):vec3(.30,.20,.27),1.);}'}));ASH.frustumCulled=false}ASH.material.uniforms.b.value.set(X,H_,Z);W.obj.add(ASH)};
const coffin=(x,y,z,ry,s,t,o={})=>{const O=[[-.34,-1.1],[.34,-1.1],[.62,-.45],[.36,1.15],[-.36,1.15],[-.62,-.45]],c=cos(ry),n=sin(ry),p=(q,h,k=1)=>[x+(q[0]*c+q[1]*n)*s*k,y+h*s,z+(q[1]*c-q[0]*n)*s*k],H_=o.h||.62;for(let i=0;i<6;i++){const a=O[i],b=O[(i+1)%6];q4('plank',p(b,0),p(a,0),p(a,H_),p(b,H_),1,.5,{tint:t});q4('_w',p(b,H_,1.05),p(a,H_,1.05),p(a,H_+.07,1.05),p(b,H_+.07,1.05),1,1,{tint:[.9,.62,.22]})}const T=k=>p(O[k],H_+.07,1.05);q4(o.top||'a_vel',T(5),T(2),T(1),T(0),1,1);q4(o.top||'a_vel',T(4),T(3),T(2),T(5),1,2);const w=(abs(c)*.6+abs(n)*1.1)*s,d=(abs(c)*1.1+abs(n)*.6)*s;col(x-w,y,z-d,x+w,y+(H_+.07)*s,z+d,{bn:o.bn,nog:1})};
const pew=(x,z,w,t,lean=0)=>{WARP=lean?p=>{p.y+=(p.x-x)*lean}:null;box(x-w/2,.38,z,w,.14,.9,t,{m:1.4,nc:1,cell:9});box(x-w/2,.38,z-.12,w,1.0,.16,t,{m:1.4,nc:1,cell:9});for(const s of[-1,1])box(x+s*w/2-.09,0,z-.16,.18,1.5,1.12,t,{m:1.4,nc:1,cell:9});WARP=null;col(x-w/2,0,z-.16,x+w/2,.52,z+.95);col(x-w/2,.5,z-.16,x+w/2,1.4,z+.08)};
const ringP=(X,Z,r,y,n=5)=>{const P=[[0,y,-Z],[X*.5,y,-Z]];for(const [cx,cz,a0] of[[X-r,-Z+r,-PI/2],[X-r,Z-r,0],[-X+r,Z-r,PI/2],[-X+r,-Z+r,PI]])for(let i=0;i<=n;i++){const a=a0+i/n*PI/2;P.push([cx+cos(a)*r,y,cz+sin(a)*r])}P.push([-X*.5,y,-Z],[0,y,-Z]);return P};
const laps=(P,n)=>{let S=[...P];for(let i=1;i<n;i++)S=S.concat(P.slice(1));return S};
const railing=(X,Z,r,y,t,post,k)=>{const P=ringP(X,Z,r,y+1.05);tubeq(P,k?.09:.07,'_w',{tint:t},k?3:4);tubeq(P.map(p=>[p[0],y+.5,p[2]]),.035,'_w',{tint:post},3);if(!k)for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(L/1.7));for(let j=0;j<n;j++){const x=lerp(a[0],b[0],j/n),z=lerp(a[2],b[2],j/n);tubeq([[x,y,z],[x,y+1.05,z],[x,y+1.32,z]],[.05,.05,.005],'_w',{tint:post},3)}}return P};

// ================================================================ CHAIN CATHEDRAL: 42 by 56, four floors you can reach, the rest you only see
const CX=21,CZ=28,BX=15.6,BZ=22.8,TH=7;
MAPS.church={n:'Chain Cathedral',top:28,soft:3.6,leap:2.4,pit:-3.4,sky:'a_cath',spawn:[0,-24.5,0],moon:[0,.75,-1],
build(){texs();const RED=[1.35,.10,.14],IR=[.20,.16,.24],VI=[.80,.68,1.62],CR=[1.4,.07,.13],GO=[1.35,.75,.28];W.pool=null;
 // light first: moon glass on every floor, blood at the organ, candles low down
 for(let k=0;k<16;k++){const d=k<4?1:.95**k;for(const s of[1,-1]){for(const z of[-18,0,18])glow(s*(k<4?16.5:14),k*TH+4,z,k<4?11.5:13,VI.map(v=>v*d));if(k<4)glow(0,k*TH+4,s*24,12,VI.map(v=>v*.8));else glow(0,k*TH+3,s*22,15,[.7*d,.1*d,.3*d])}}
 glow(0,5,17,15,CR);glow(0,14,17,16,CR);glow(0,7,0,17,[1.5,.85,.42]);glow(0,21,0,17,[.7,.5,1.1]);glow(0,3.4,-22,11,GO);for(const s of[1,-1]){glow(s*5,2.6,-12,9,GO);glow(s*5,2.6,10,9,GO);glow(s*9.8,-1.6,0,9,[1.6,.10,.12])}glow(0,-1.4,0,8,[1.4,.08,.1]);
 // the floor, with two burial trenches and a passage under the nave
 const F=(x0,z0,x1,z1,y0,o={})=>{box(x0,y0,z0,x1-x0,-y0,z1-z0,o.t||'dark',{m:2.6,cell:2.6,top:o.top||'stone',mt:2.6,u:y0>-4})};
 F(-24,-31,24,-8,-5);F(-24,8,24,31,-5);F(-24,-8,-12.5,8,-5);F(12.5,-8,24,8,-5);F(-7,-8,7,-3,-5);F(-7,3,7,8,-5);F(-7,-3,7,3,-.7);
 box(-13,-5,-8.5,26,1.6,17,'dark',{m:2.6,cell:2.6,top:'cob'});
 for(const s of[1,-1]){const a=s>0?7:-12.5;const X=s*9.75;
  stair(s>0?10.4:-12.5,s>0?12.5:-10.4,-8,-2,0,-3.4,'stone');stair(s>0?7:-9.1,s>0?9.1:-7,2,8,-3.4,0,'stone');
  for(const x of[a-.05,a+5.55]){ride_([[x,.42,-7.9],[x,.42,7.9]],.07,RED);for(let z=-7.6;z<8;z+=1.9)box(x-.05,0,z,.1,.42,.1,'_w',{tint:IR,nc:1,cell:9})}
  // grate bridge over the middle of each trench
  box(a,-.16,-.9,5.5,.16,1.8,'grate',{m:1,cell:9,u:1});
  coffin(X-1.0,-3.4,5.6,.1,1.05,[.5,.2,.22],{bn:1.12});coffin(X+1.1,-3.4,-.0,-.15,1.05,[.5,.2,.22],{bn:1.12});
  for(const z of[-5.6,2.2])candle(X-s*2.2,-3.4,z,.8);
  for(let i=0;i<4;i++)box(s>0?12.1:-12.5,-2.9+i%2*1.3,-1.4+i*1.35,.4,.9,1.1,'bone',{m:1,nc:1,cell:9})}
 // pools of moon on the floor
 for(const s of[1,-1])for(const z of[-22.5,-13.5,13.5,22.5])q4('_w',[s*15.4,.03,z-1.6],[s*15.4,.03,z+1.6],[s*8,.03,z+2.5],[s*8,.03,z-2.5],1,1,{tint:[.20,.14,.52],em:.55});
 // walls: solid to the lid, drawn floor by floor
 const wall=(k)=>{const y=k*TH,o={cell:k<4?2.8:14};const w=[['dark',[-CX,y,-CZ],[CX*2,0,0],[0,0,1]],['dark',[CX,y,CZ],[-CX*2,0,0],[0,0,-1]],['dark',[-CX,y,CZ],[0,0,-CZ*2],[1,0,0]],['dark',[CX,y,-CZ],[0,0,CZ*2],[-1,0,0]]];for(const [t,a,u,n] of w)quad(t,a,u,[0,TH,0],n,(abs(u[0])+abs(u[2]))/3,TH/3,o);
  for(const z of[-22.5,-13.5,-4.5,4.5,13.5,22.5])for(const s of[1,-1])face('a_glass',s>0?'w':'e',s*CX,z,y+1.1,3.2,5,{em:k<4?1.2:1.35*.95**k});
  for(const x of[-14,-7,0,7,14]){if(k||abs(x)>6)face('a_glass','n',-CZ,x,y+1.1,3,5,{em:k<4?1.15:1.3*.95**k});if(k!==2||abs(x)>4)face('a_glass','s',CZ,x,y+1.1,3,5,{em:k<4?1.15:1.3*.95**k})}
  // pillars and the bone ribs that hold the next floor
  for(const s of[1,-1])for(const z of[-18,0,18]){cyl(s*14.2,y,z,.95,TH,8,'dark',{uw:.6,vh:2.4});for(let i=0;i<4;i++){if(k>7)break;const a=i*PI/2+PI/4;tubeq([[s*14.2+cos(a)*.95,y,z+sin(a)*.95],[s*14.2+cos(a)*.95,y+TH,z+sin(a)*.95]],.2,'bone',{},k<4?5:3)}cone(s*14.2,y+TH-1.1,z,1.0,.7,8,'bone',{r1:1.5});cyl(s*14.2,y+TH-.42,z,1.5,.42,8,'bone');for(const q of[1,-1])tubeq([[s*14.4,y+3.6,z+q*.8],[s*14.9,y+5.5,z+q*1.9],[s*15.5,y+6.5,z+q*4.4]],[.3,.24,.15],'bone',{},k<4?5:3)}};
 for(let k=0;k<16;k++)lit(k*TH,k*TH+TH,()=>wall(k));const LA=W.lamps;W.lamps=LA.filter(l=>l.y<34);
 for(const [a,b,c,d] of[[-CX-3,-CZ-3,CX+3,-CZ],[-CX-3,CZ,CX+3,CZ+3],[-CX-3,-CZ,-CX,CZ],[CX,-CZ,CX+3,CZ]])col(a,-6,b,c,80,d,{nog:1});
 for(const s of[1,-1])for(const z of[-18,0,18]){shaftCol(s*14.2,z,1.05);cyl(s*14.2,0,z,1.5,.7,8,'bone');col(s*14.2-1.3,0,z-1.3,s*14.2+1.3,.7,z+1.3,{nog:1})}
 // balconies all the way round; stairs swap ends so they never stack
 for(let k=1;k<16;k++){const y=k*TH,o={m:3,cell:k<4?2.8:14,nog:1,nc:k>3?1:0},T=.42,B=(x,z,w,d)=>box(x,y-T,z,w,T,d,'stone',o);
  if(k<4){const h0=k===2?[13.6,20]:[-15.4,-9];for(const s of[1,-1]){const h=s>0?h0:[-h0[1],-h0[0]];const i0=s>0?BX:-17.8;B(i0,-CZ,2.2,CZ*2);const w0=s>0?17.8:-CX;B(w0,-CZ,3.2,h[0]+CZ);B(w0,h[1],3.2,CZ-h[1])}}
  else{for(const s of[1,-1]){box(s>0?CX-1.5:-CX,y-T,-CZ,1.5,T,CZ*2,'bone',o);box(-CX,y-T,s>0?CZ-1.5:-CZ,CX*2,T,1.5,'bone',o)}continue}
  for(const s of[1,-1])B(-BX,s>0?BZ:-CZ,BX*2,CZ-BZ);
  const P=railing(BX+.1,BZ+.1,1.2,y,RED,[.42,.36,.5]);if(k<3)only(laps(P,3));if(k===3)only(P)}
 for(const s of[1,-1]){const a=s>0?18.4:-20.9,b=s>0?20.9:-18.4;for(const [z0,z1,y] of[[-20,-9,0],[9,20,TH],[-20,-9,TH*2]]){s>0?stair(a,b,z0,z1,y,y+TH,'stone',{thin:.9}):stair(a,b,-z1,-z0,y+TH,y,'stone',{thin:.9});ride_([[s*18.3,y+1,s*(z0-.4)],[s*18.3,y+TH+1,s*z1]],.06,[.8,.7,.95])}}
 // the double coil: both lines climb the whole room and land on the top ring
 const helix=(g,y0,y1,t0,n)=>{const P=[],N=Math.round(n*22);for(let i=0;i<=N;i++){const a=t0+i/N*n*TAU;P.push([cos(a)*12.2*g,lerp(y0,y1,i/N),sin(a)*18.4*g])}return P};
 const E1=TH*3+1.05,CL=[.95,.12,.16];
 {const A1=helix(1,.95,20.2,-PI/2,2.05).concat([[9.2,20.75,-17.6],[13.6,21.4,-14.8],[15.5,21.9,-11.6],[15.7,E1,-9],[15.7,E1,-7]]),B1=helix(-1,2.2,20.4,-PI/2,2.05).concat([[-9.2,20.9,17.6],[-13.6,21.5,14.8],[-15.5,21.95,11.6],[-15.7,E1,9],[-15.7,E1,7]]);
  for(const P of[A1,B1])ride_(smooth(P,170),.1,CL,5);
  // and it goes on above her where nobody has ever been
  for(const g of[1,-1])for(let i=0;i<4;i++)tubeq(helix(g,25+i*22,47+i*22,-PI/2+i*TAU*.2,1.2).filter((_,j)=>j%2===0),.13,'_w',{tint:CL,em:.75-i*.12},3);
  for(let i=0;i<8;i++){const a=i/8*TAU+.4,x=cos(a)*12.2,z=sin(a)*18.4;let lo=99;for(const g of[1,-1])for(const p of helix(g,g>0?.95:2.2,g>0?20.2:20.4,-PI/2,2.05))if(Math.hypot(p[0]-x,p[2]-z)<1)lo=Math.min(lo,p[1]);if(lo<90)far(x,lo,z,118,.13,.5)}}
 // down again: a chain slide from the top ring to the altar, where the second coil begins
 for(const s of[1,-1])ride_(smooth([[0,E1,-22.7],[s*4.2,21.6,-22.1],[s*8.3,19,-17],[s*8.6,14.6,-8],[s*7.6,9.6,1],[s*7,5.6,9],[s*5.4,3.2,15.4],[s*2.6,2.3,18.2],[0,2.2,18.4],...(s<0?[[4,2.6,17.6],[9,4,14]]:[])],70),.09,[1.2,.95,.45],5);
 // heavy chain from pillar to pillar
 links([-14.2,18.2,-18],[14.2,18.2,18],.62,3.4);links([14.2,18.2,-18],[-14.2,18.2,18],.62,3.4);for(const s of[1,-1]){links([-14.2,11.4,s*18],[14.2,11.4,s*18],.55,2.2);links([s*14.2,5.2,-18],[s*14.2,5.2,0],.42,1.6);links([s*14.2,5.2,18],[s*14.2,5.2,0],.42,1.6)}
 // the great bell hangs in the middle of everything
 {const y=10.4,B=[[.5,5.2],[1.3,4.9],[1.75,4.0],[2.0,2.6],[2.5,1.2],[3.5,.15],[3.7,0]];for(let i=0;i<B.length-1;i++)cone(0,y+B[i+1][1],0,B[i+1][0],B[i][1]-B[i+1][1],14,'metal',{r1:B[i][0],uw:.5,vh:1,tint:[1.7,1.45,1.5]});cone(0,y+5.2,0,.5,.01,10,'metal',{r1:0});
  // the inside of it: the same wall seen from below, dark at the top and lit red at the mouth, and a lip that joins the two
  const IN=B.map(([r,h])=>[Math.max(.06,r-.2),h-(h>5?.25:0)]);for(let i=0;i<IN.length-1;i++)for(let j=0;j<14;j++){const a=j/14*TAU,b=(j+1)/14*TAU,p=(q,g)=>[cos(g)*q[0],y+q[1],sin(g)*q[0]],k=1-i/IN.length;q4('metal',p(IN[i+1],a),p(IN[i+1],b),p(IN[i],b),p(IN[i],a),.5,1,{tint:[1.25-.6*k,.62-.35*k,.7-.35*k],em:.5-.3*k})}
  for(let j=0;j<14;j++){const a=j/14*TAU,b=(j+1)/14*TAU,p=(r,g)=>[cos(g)*r,y,sin(g)*r];q4('metal',p(3.7,a),p(3.7,b),p(3.5,b),p(3.5,a),.5,.2,{tint:[1.7,1.2,.6]});q4('metal',[0,y+4.95,0],[0,y+4.95,0],p(.3,a).map((v,i)=>i===1?y+4.95:v),p(.3,b).map((v,i)=>i===1?y+4.95:v),.2,.2,{tint:[.4,.3,.35]})}
  // the clapper: hook it, or jump into it, and she rings
  W.chains.push({x:0,y:y-1.0,z:0,cd:0,fx:'gong'});for(const h of[1.5,2.9])tubeq(Array.from({length:15},(_,i)=>{const r=h<2?2.42:1.98;return[cos(i/14*TAU)*r,y+h,sin(i/14*TAU)*r]}),.09,'_w',{tint:[1.2,.75,.25]},3);
  rimRail(0,y+.05,0,3.78,18);tubeq([[0,y+4.9,0],[0,y-.7,0]],.13,'_w',{tint:IR},6);cone(0,y-1.5,0,.12,.45,10,'_w',{tint:[1.5,.10,.14],r1:.62});cone(0,y-1.05,0,.62,.5,10,'_w',{tint:[1.5,.10,.14],r1:.14});
  col(-1.9,y,-1.9,1.9,y+3,1.9,{nog:1});col(-1.1,y+3,-1.1,1.1,y+5,1.1,{nog:1});col(-3.2,y,-1.4,3.2,y+.7,1.4,{nog:1});col(-1.4,y,-3.2,1.4,y+.7,3.2,{nog:1});
  links([0,y+5.2,0],[0,46,0],1.0,0,[.5,.44,.62],{no:1});for(const [a,b] of[[1,1],[1,-1],[-1,1],[-1,-1]])links([a*1.5,y+4.2,b*1.5],[a*14,24,b*17.4],.34,1.5,[.5,.44,.62],{no:1});W.halo.push([0,y-1.2,0,[1.4,.15,.18]])}
 // four censers on long chains. They swing, and their hooks swing with them
 [[7.4,6.2,-11.5,0],[-7.4,6.2,-11.5,1.6],[7.4,6.2,11,3.1],[-7.4,6.2,11,4.7]].forEach(([x,y,z,ph],i)=>{const L=22,w=TAU/7.2;mover((t,m)=>{const a=sin(t*w+ph)*.13;m.p.set(x+sin(a)*L,y+L*(1-cos(a)),z);m.rz=a},()=>{const H=W.hang;W.hang=null;chain(0,0,0,2.2);W.hang=H;cone(0,.9,0,.12,.5,7,'_w',{tint:[1.1,.7,.25],r1:.42});cone(0,1.4,0,.44,.35,7,'_w',{tint:[2,.5,.15],em:1.3,r1:.44});cone(0,1.75,0,.46,.6,7,'_w',{tint:[1.1,.7,.25],r1:.05});W.halo.push([0,1.6,0,[1.5,.5,.15]]);for(const [a,b] of[[.07,0],[0,.07]])tubeq([[a,2.3,b],[a,L,b]],.03,'_w',{tint:[.5,.44,.6]},3)},{per:7.2})});
 for(const [x,y,z] of[[0,6.6,-7.6],[0,6.6,7.6],[-10.6,13.4,-6],[10.6,13.4,6],[0,19,-12],[0,19,12],[-9,19.4,2],[9,19.4,-2],[-18.4,5.2,3.5],[18.4,5.2,-3.5],[-12,5.4,-23.4],[12,5.4,-23.4],[-12,5.4,24],[12,5.4,24],[0,5.4,-24.4],[-18.4,5.2,-14.4],[18.4,5.2,14.4]])y===5.2||y===5.4?(()=>{const H=W.hang;W.hang=null;chain(x,y,z,6.6);W.hang=H})():hook(x,y,z);
 // hanging cages and loose chains for the eye only
 for(let i=0;i<13;i++){const a=i*2.4,r=5+(i%5)*1.9;far(cos(a)*r,24+(i*7)%19,sin(a)*r*1.35,118,.1+.06*(i%3),.4)}
 // front: doors that will not open again
 face('gate','n',-CZ,0,0,8.4,6.4,{off:.06});for(const y of[1.3,3.1,4.9])box(-4.7,y,-27.86,9.4,.42,.3,'plank',{nc:1,m:1.4});for(const x of[-3,3])box(x-.2,0,-27.9,.4,6.4,.42,'metal',{nc:1,m:1});for(const s of[1,-1])links([s*4.8,6.1,-27.3],[-s*4.8,.5,-27.3],.5,0,[.72,.64,.85],{no:1});links([-5,3.3,-27.2],[5,3.3,-27.2],.5,.5,[.72,.64,.85],{no:1});box(-.55,2.0,-27.2,1.1,1.0,.4,'metal',{nc:1,cell:9});face('a_vel','n',-26.8,0,2.3,.4,.45,{});tubeq([[-.35,3,-27],[-.35,3.5,-27],[.35,3.5,-27],[.35,3,-27]],.09,'_w',{tint:[1.2,1.1,1.3]},5);col(-4.8,0,-28,4.8,6.4,-27.1,{nog:1});for(const x of[-5.6,5.6])candle(x,0,-26.6,1.5);
 // altar and the organ behind it
 box(-10,0,15,20,1.2,7.8,'stone',{m:3});stair(-5,5,12.9,15,0,1.2,'stone',{n:4});box(-2.4,1.2,16,4.8,1.0,1.3,'bone',{m:2,top:'rug'});for(const s of[1,-1]){candle(s*3.6,1.2,16.6,1.4);candle(s*8.8,1.2,15.8,1.2)}
 box(-4.4,1.2,20.4,8.8,1.7,1.2,'plank',{m:1.6});for(let j=0;j<3;j++)box(-2.6,2.0+j*.24,20.1-j*-.1,5.2,.1,.34,'bone',{nc:1,cell:9,m:1});
 for(let i=-11;i<=11;i++){const u=abs(i)/11,h=5.2+9.6*(1-u)**1.5+(i%2?0:1.1)+(u>.8?2:0),x=i*.8,r=.36;cyl(x,2.6,21.9+(i%2?.18:-.12),r,h,7,'a_pipe',{uw:.14,vh:1});cone(x,2.0,21.9+(i%2?.18:-.12),.12,.6,7,'a_pipe',{r1:r,uw:.14,vh:1});q4('_w',[x+.16,3.4,21.42],[x-.16,3.4,21.42],[x-.12,3.8,21.42],[x+.12,3.8,21.42],1,1,{tint:[.02,.0,.02]});W.halo.length<40&&i%4===0&&W.halo.push([x,2.6+h+.3,21.9,[.9,.1,.16]])}
 for(const [w,h] of[[9.2,8.6],[5.4,12],[2.4,15.6]])col(-w,1.2,21.5,w,h,22.4,{thin:1,nog:1});box(-9.4,1.2,21.4,18.8,.9,1.1,'plank',{m:1.6,nc:1});
 face('a_rose','s',CZ,0,TH*2+.8,6.4,6.0,{str:1,off:.08,em:1.35});
 // four boxes to say it in. Nobody is listening
 for(const s of[1,-1])for(const z of[-5.2,5.2]){const x=s>0?18.6:-21;box(x,0,z-1.7,2.4,3.1,3.4,'plank',{m:1.6});box(x-.15,3.1,z-1.85,2.7,.22,3.7,'plank',{nc:1,m:1.6});for(const q of[-.85,.85])face('a_lat',s>0?'w':'e',s*18.6,z+q,.15,1.45,2.7,{em:.9});cone(s*19.8,3.3,z,.5,1.3,4,'dark')}
 // what is left of the pews, and the stone boxes of the better families
 for(const [x,z,w,l] of[[-4.7,-15.4,3.8,0],[4.7,-15.4,3.8,.05],[-4.9,-11.8,3.6,-.07],[4.6,-11.6,3.8,0],[-4.6,9.6,3.6,.06],[4.8,9.6,3.8,0]])pew(x,z,w,'plank',l);
 for(const [x,z,r] of[[-10.8,-14.6,0],[10.8,-14.6,0],[-10.6,12.2,0],[10.6,12.2,0]]){box(x-1.5,0,z-.75,3,1.0,1.5,'bone',{m:1.6});box(x-1.65,1.0,z-.9,3.3,.2,1.8,'stone',{m:1.6})}
 for(const s of[1,-1]){coffin(s*17.2,TH,-25.4,.3,1.05,[.5,.2,.22]);coffin(s*17.6,TH,24.6,-.4,1.05,[.5,.2,.22]);box(s*18-1.2,TH*2,-2.2,2.2,1.15,1.1,'bone',{m:1.5});candle(s*20,TH,0,1.1);candle(s*20,TH*2,-6,1.1);candle(s*12.4,0,-25.6,1.2);candle(s*6.4,0,-8.9,1);candle(s*6.4,0,8.9,1);box(s*17.2-1.1,0,-24.6,2.2,1.1,1.1,'bone',{m:1.5});box(s*17.4-1.1,0,22.4,2.2,1.1,1.1,'bone',{m:1.5})}
 W.lamps=LA;haze([.27,.018,.06],50,8,9,.3);ash(20,27,34);bound(-20.7,20.7,-27.6,27.6)},
sp:[[0,-24],[0,-11.5],[-9.6,-20],[9.6,-20],[0,10.8],[-8,18],[8,18],[-17,-12],[17,12],[-17,16],[17,-16],[0,0]]};

// ================================================================ RED CHAPEL: 34 by 52, eight pillars, every one a way up
const HX=17,HZ=25.8,PX=10.5,PZ=[-16.5,-5.5,5.5,16.5],PR=1.2,SR=2.6,TI=11.2,RY=21.6;
MAPS.chapel={n:'Red Chapel',duel:1,top:27.6,soft:3.6,leap:2.4,sky:'a_chap',spawn:[0,-18.6,0],moon:[0,.32,1],
build(){PIL=[];texs();slab();const GD=[1.45,.95,.30],RD=[1.35,.08,.13];
 for(let k=0;k<11;k++){const d=.96**k;for(const s of[1,-1])for(const z of PZ){const c=(PZ.indexOf(z)+(s>0?1:0))%2?[.42,.50,1.25]:[1.25,.10,.14];glow(s*14.6,k*TI+5.6,z,13,c.map(v=>v*d))}glow(0,k*TI+8,22,17,[1.35*d,.30*d,.16*d]);glow(0,k*TI+8,-22,15,[1.2*d,.14*d,.14*d])}
 glow(0,6,16,14,[1.4,.8,.35]);glow(0,8,0,17,[1.1,.7,.35]);glow(0,3,-20,10,[1.3,.8,.35]);glow(0,20,0,18,[.9,.5,.25]);
 floorT('stone',-HX,HX,-26,26,3.4,2.4);floorT('rug',-2.7,2.7,-24,17,2.7,2.7,.02);
 for(const s of[1,-1])for(let i=0;i<4;i++){const z=PZ[i];q4('_w',[s*16.4,.035,z-2.2],[s*16.4,.035,z+2.2],[s*6,.035,z+3.1],[s*6,.035,z-3.1],1,1,{tint:[.8,.02,.06],em:.55});if(i<3)floorT('rug',s>0?2.9:-HX,s>0?HX:-2.9,z+4.6,z+6.4,7.05,1.8,.015)}
 // walls, glass and roses, again and again
 const LA=W.lamps;for(let k=0;k<11;k++){W.lamps=LA.filter(l=>l.y+l.r>k*TI&&l.y-l.r<k*TI+TI);const y=k*TI,o={cell:k<2?2.8:14},e=1.3*.96**k;quad('stone',[-HX,y,-HZ],[HX*2,0,0],[0,TI,0],[0,0,1],HX*2/3,TI/3,o);quad('stone',[HX,y,HZ],[-HX*2,0,0],[0,TI,0],[0,0,-1],HX*2/3,TI/3,o);for(const s of[1,-1]){quad('stone',[s*HX,y,-s*HZ],[0,0,s*HZ*2],[0,TI,0],[-s,0,0],HZ*2/3,TI/3,o);
   for(const z of PZ)face('glass',s>0?'w':'e',s*HX,z,y+1.4,4.8,8.8,{em:e,tint:(PZ.indexOf(z)+(s>0?1:0))%2?[.42,.95,2.6]:[1,1,1]});for(const z of[-11,0,11]){box(s>0?HX-.7:-HX,y,z-.6,.7,TI-.3,1.2,'bone',{nc:1,cell:o.cell,m:3})}
   for(const x of[s*11.4])for(const [f,w] of[['s',HZ],['n',-HZ]])face('glass',f,w,x,y+1.4,4.2,8.8,{em:e});box(s>0?HX-.9:-HX,y+TI-.6,-HZ,.9,.6,HZ*2,'bone',{nc:1,cell:14,m:3});box(-HX,y+TI-.6,s>0?HZ-.9:-HZ,HX*2,.6,.9,'bone',{nc:1,cell:14,m:3})}
  if(k)face('rose','n',-HZ,0,y+.9,9,9,{str:1,off:.05,em:e});face('rose','s',HZ,0,y+(k?.9:1.9),k?9:9.2,k?9:9.2,{str:1,off:.05,em:e*1.05});
  // the pillars: a rope of stone round each one
  for(const s of[1,-1])for(const z of PZ)own(s*PX,z,k,()=>{const X=s*PX,n=k<2?4:3;for(let j=0;j<2;j++)cyl(X,y+j*TI/2,z,PR*.86,TI/2,8,'stone',{uw:.6,vh:TI/4});for(let g=0;g<(k<4?2:1);g++)tubeq(Array.from({length:k<2?17:9},(_,i)=>{const N=k<2?16:8,a=i/N*TAU*1.25+g*PI+k*TAU*1.25;return[X+cos(-a)*PR*.86,y+i/N*TI,z+sin(-a)*PR*.86]}),.3,'bone',{},n);cyl(X,y+TI-.5,z,PR*1.4,.5,8,'bone');cone(X,y+TI-1.2,z,PR,.7,8,'bone',{r1:PR*1.4});if(k<9){for(const q of[1,-1])tubeq([[X+s*.8,y+TI-2.6,z+q*.4],[X+s*3.2,y+TI-1.1,z+q*.9],[s*HX,y+TI-.3,z+q*2]],[.3,.26,.34],'bone',{},k<2?5:3)}})}ownDone();
 W.lamps=LA.filter(l=>l.y<34);for(const s of[1,-1]){col(s>0?HX:-HX-3,-2,-HZ-3,s>0?HX+3:-HX,80,HZ+3,{nog:1});col(-HX,-2,s>0?HZ:-HZ-3,HX,80,s>0?HZ+3:-HZ,{nog:1});for(const z of PZ){shaftCol(s*PX,z,PR);cyl(s*PX,0,z,PR*1.45,.55,8,'bone');col(s*PX-PR*1.25,0,z-PR*1.25,s*PX+PR*1.25,.5,z+PR*1.25,{nog:1})}}
 // gallery: both sides and across the door end, stairs inside it
 const GY=6.2,B=(x,z,w,d)=>box(x,GY-.4,z,w,.4,d,'plank',{m:2,nog:1});
 for(const s of[1,-1]){B(s>0?13.7:-14.9,-HZ,1.2,44);B(s>0?14.9:-HX,-HZ,2.1,5.6);B(s>0?14.9:-HX,-14.2,2.1,32.4);stair(s>0?14.9:-HX,s>0?HX:-14.9,-23.6,-14.2,0,GY,'stone',{thin:1.3});for(let z=-20;z<18;z+=1.7)tubeq([[s*13.8,GY-.1,z],[s*13.8,GY+1,z]],.05,'_w',{tint:Ink},3);col(s>0?13.7:-HX,GY-.4,-HZ,s>0?13.7:-HX,GY,-HZ)&&W.col.pop()}
 B(-13.7,-HZ,27.4,4.4);box(-9.5,12.8,-HZ,19,.4,3.2,'plank',{m:2,nog:1});ride_([[-9.4,14.25,-22.7],[9.4,14.25,-22.7]],.07,GD);for(let i=0;i<=11;i++)tubeq([[-9.4+i*1.71,13.2,-22.7],[-9.4+i*1.71,14.25,-22.7]],.05,'_w',{tint:Ink},3);ride_([[-13.5,GY+1.05,-21.5],[13.5,GY+1.05,-21.5]],.07,GD);for(let i=0;i<=16;i++)tubeq([[-13.5+i*1.69,GY,-21.5],[-13.5+i*1.69,GY+1.05,-21.5]],.05,'_w',{tint:Ink},3);
 // THE RIDE. Every pillar has a line that winds up it and lands on the ring at the top; the ring runs out into a slide that lands on a pillar
 const screw=(cx,cz,a1,y0,y1,turns)=>{const N=Math.round(turns*14),P=[];for(let i=0;i<=N;i++){const a=a1-(1-i/N)*turns*TAU;P.push([cx+cos(a)*SR,lerp(y0,y1,i/N),cz+sin(a)*SR])}return P};
 const pins=(cx,cz,S,k)=>{for(let i=4;i<S.length-3;i+=k){const p=S[i],a=Math.atan2(p[2]-cz,p[0]-cx);tubeq([[cx+cos(a)*PR*.8,p[1]-.5,cz+sin(a)*PR*.8],[p[0],p[1]-.03,p[2]]],[.12,.05],'_w',{tint:[.5,.30,.14]},3)}};
 for(const s of[1,-1])for(const z of PZ){const cx=s*PX,a1=s>0?0:PI,gold=z===s*16.5;let S;
  if(gold){const X=s*(PX+SR);S=[];for(let i=0;i<=11;i++)S.push([lerp(s*13.8,X,sst(clamp((i-7)/4,0,1))),GY+1.05,s*lerp(-21,16.2,i/11)]);const Q=screw(cx,z,a1,GY+1.1,RY,3);pins(cx,z,Q,5);S=S.concat(Q)}
  else{const Q=screw(cx,z,a1,1.0,RY,4.5);pins(cx,z,Q,5);S=[[cx-s*SR,.95,z+s*3.4],[cx-s*SR,.96,z+s*1.4],...Q]}
  // the last step onto the ring is a straight one
  S.push([s*(PX+SR),RY,z+s*1.2]);ride_(S,gold?.1:.09,gold?GD:RD,5);
  for(let k=0;k<4;k++)tubeq(screw(cx,z,a1+PI*k,26+k*20,46+k*20,4.5).filter((_,i)=>i%2===0),.11,'_w',{tint:RD,em:.8-k*.13},3)}
 const RX=PX+SR,RZ=19.4;const RP=ringP(RX,RZ,2.4,RY);ride_(RP,.12,GD,6);for(const s of[1,-1])for(const z of PZ)tubeq([[s*(PX+.9),RY-1.1,z],[s*RX,RY-.08,z]],.09,'_w',{tint:[.5,.30,.14]},4);for(let i=0;i<RP.length;i+=2)far(RP[i][0],RY,RP[i][2],118,.12,.5);
 ride_(smooth([[0,RY,-RZ],[3.4,21.2,-18.9],[5.6,18.6,-14],[4.6,14.6,-6.5],[.6,10.2,1],[-4,6.0,6.6],[-7,2.6,9.6],[-7.9,1.2,12],[-7.9,.95,14.4]],64),.1,RD,5);
 ride_(smooth([[0,RY,-RZ],[-3.4,21.2,-18.9],[-5.6,18.6,-14],[-4.6,14.6,-6.5],[-.6,10.2,1],[4,6.0,6.6],[6.4,2.9,9.4],[7.6,1.3,11.4],[7.6,.95,13.4]],64),.1,RD,5);
 // a lower ring for the middle of the room, and wires with rags on them
 {const y=9.4,r=4.4;rimRail(0,y,0,r,16);tubeq(Array.from({length:17},(_,i)=>[cos(i/16*TAU)*r,y-.12,sin(i/16*TAU)*r]),.2,'metal',{},5);for(let i=0;i<12;i++){const a=i/12*TAU,x=cos(a)*r*.86,z=sin(a)*r*.86;cyl(x,y-.05,z,.07,.55,5,'_w',{tint:[1.5,1.4,1.1]});cone(x,y+.5,z,.07,.3,4,'_w',{tint:[2,1.1,.3],em:1.5});if(i%2===0)W.halo.push([x,y+.7,z,[1.3,.8,.3]]);if(i%3===0)links([cos(a)*r,y,sin(a)*r],[0,y+7,0],.3,0,[.5,.36,.4],{no:1})}far(0,y+6.8,0,118,.3,.6)}
 const wire=(a,b,sg)=>{cable(a,b,sg,1);W.rails[W.rails.length-1].held=1};const WX=HX-.55;wire([-WX,12.6,-11],[WX,12.6,0],1.6);wire([WX,12.6,11],[-WX,12.6,0],1.6);wire([-WX,17,11],[WX,17,11],2);wire([-WX,17,-11],[WX,17,-11],2);
 for(const [x,y,z] of[[0,5.4,-9.6],[0,5.4,9.6],[-6.2,7.6,0],[6.2,7.6,0],[-5.4,13,13],[5.4,13,-13],[0,16.6,4],[0,16.6,-5],[-4,5.6,-15.5],[4,5.6,17]])hook(x,y,z);
 for(const s of[1,-1])for(const z of[-11,0,11]){const H=W.hang;W.hang=null;chain(s*14.6,4.2,z,5.8);W.hang=H}
 for(const [x,z] of[[-8,-23.4],[8,-23.4],[0,-23.4],[-14.4,-20.4],[14.4,-20.4]]){const H=W.hang;W.hang=null;chain(x,4.1,z,5.8);W.hang=H}for(const s of[1,-1]){ride_([[s*8.2,.95,18.6],[s*16.4,.95,18.6]],.07,GD);for(let i=0;i<6;i++)tubeq([[s*(8.3+i*1.6),0,18.6],[s*(8.3+i*1.6),.95,18.6]],.05,'_w',{tint:Ink},3)}
 for(let i=0;i<14;i++){const a=i*2.4+1,r=3+(i%4)*1.7;far(cos(a)*r,25+(i*5)%17,sin(a)*r*2,118,.09+.05*(i%3),.42)}
 // door end
 face('gate','n',-HZ,0,0,5.2,5.4,{off:.06});for(const x of[-3.6,3.6])candle(x,0,-24.9,1.2);
 // altar
 box(-7.4,0,19,14.8,.55,6.8,'stone',{m:2});box(-5.4,.55,20.6,10.8,.55,5.2,'stone',{m:2});box(-2.6,1.1,22,5.2,1.1,1.6,'bone',{m:2,top:'rug'});for(const x of[-4.4,4.4])candle(x,1.1,22.6,1.5);for(const s of[1,-1])candle(s*6.6,.55,20,1.1);
 // pews with high backs, so there is something to stand behind
 for(const z of[-12.4,-8.2,8.2])for(const s of[1,-1])pew(s*4.9,z,3.6,'plank',z===-8.2?s*.05:0);
 // fonts full of red
 for(const s of[1,-1]){const x=s*6.6;cone(x,0,0,.9,.55,10,'bone',{r1:.45});cone(x,.55,0,.45,.5,10,'bone',{r1:1.35});cyl(x,1.02,0,1.4,.2,10,'bone');quad('pool',[x-.95,1.17,.95],[1.9,0,0],[0,0,-1.9],[0,1,0],1,1,{em:1.2});rimRail(x,1.2,0,1.42,10);col(x-1.2,0,-1.2,x+1.2,1.2,1.2,{nog:1});candle(s*6.7,0,-15.9,1);candle(s*6.7,0,5.2,1)}
 // side altars under the galleries, tombs you can jump off
 for(const s of[1,-1]){for(const z of[-11,0,11]){box(s>0?15:-16.9,0,z-1.3,1.9,1.1,2.6,'bone',{m:1.6});candle(s*16.2,1.1,z,.7)}coffin(s*15.2,0,20.8,0,1.15,[.55,.2,.22],{bn:1.12});coffin(s*11.4,0,-21.8,PI/2,1.15,[.55,.2,.22],{bn:1.12});box(s*15.4-1.1,GY,-.6,1.9,1.1,1.2,'bone',{m:1.5})}
 W.lamps=LA;haze([.20,.026,.11],50,8,9,.3);ash(16,25,32);bound(-16.7,16.7,-25.5,25.5)},
sp:[[0,16],[-4.5,12],[4.5,12],[-14,5],[14,5],[0,5],[0,-18],[-14,-6],[14,-6],[0,-4]]};
RAILS.church=RAILS.chapel=()=>{};

// ---------------------------------------------------------------- the lid: from a few metres under it something leans on you, harder the higher you are
const lid=(e,dt)=>{const o=e.pos.y-(W.top-W.M.soft);if(o>0){e.vel.y-=(8+o*16)*dt;if(e.vel.y>9-o*2.2)e.vel.y=9-o*2.2}};
const _wt=worldTick;worldTick=function(dt){_wt(dt);seeThrough(dt);if(!W.M||!W.M.soft)return;if(P.alive&&!P.rail&&!P.grab&&!P.ground)lid(P,dt);for(const e of EN)if(!e.dead&&!e.net&&!e.ground&&e.vel&&!e.pinned)lid(e,dt)};
// the kit, for maps6.js
window.K6={ride_,smooth,only,links,hook,far,candle,coffin,ash,col,tx};
}
