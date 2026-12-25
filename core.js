// core.js: loader, PS2 shader, low-res post chain, rigs and procedural animation
'use strict';
const T3=THREE,V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z),clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sst=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],D2R=Math.PI/180,UP=V3(0,1,0);
T3.ColorManagement.enabled=false;
const G={time:0,uni:{
  uFog:{value:new T3.Color(.13,.11,.15)},uFogD:{value:.016},uSky:{value:new T3.Color(.42,.40,.52)},uGnd:{value:new T3.Color(.16,.13,.13)},uSun:{value:new T3.Color(.75,.45,.30)},uSunD:{value:V3(-.35,.45,.8).normalize()},
  uLP:{value:Array.from({length:6},()=>new T3.Vector4(0,-99,0,1))},uLC:{value:Array.from({length:6},()=>V3())},uRes:{value:new T3.Vector2(480,270)},uDark:{value:0},uT:{value:0}}};
const VS=`
attribute vec4 acol; varying vec2 vUv; varying vec4 vC; varying vec3 vL,vN,vV; varying float vF;
uniform vec3 uLC[6]; uniform vec4 uLP[6]; uniform vec2 uRes; uniform float uFogD,uBaked;
#ifdef SKIN
attribute vec2 bi,bw; uniform mat4 bones[17];
#endif
void main(){
 vec4 p=vec4(position,1.); vec3 n=normal;
 #ifdef SKIN
 mat4 m=bones[int(bi.x+.5)]*bw.x+bones[int(bi.y+.5)]*bw.y; p=m*p; n=mat3(m)*n;
 #endif
 vec4 w=modelMatrix*p; vec3 N=normalize(mat3(modelMatrix)*n);
 vec3 l; vC=acol;
 if(uBaked>.5){l=acol.rgb;vC.rgb=vec3(1.);}
 else l=vec3(0.);
 for(int i=0;i<6;i++){vec3 d=uLP[i].xyz-w.xyz;float r=length(d);float a=max(0.,1.-r/uLP[i].w);l+=uLC[i]*a*a*(.35+.65*max(dot(N,d/max(r,.01)),0.));}
 vL=l; vUv=uv; vN=N; vV=cameraPosition-w.xyz; vec4 c=projectionMatrix*viewMatrix*w; vF=1.-exp(-uFogD*max(0.,length(vV)-6.)*(1.+.0*w.y));
 // whole-pixel vertex snapping, the old console wobble
 #ifndef SKIN
 if(c.w>0.){vec2 g=uRes;c.xy=floor(c.xy/c.w*g+.5)/g*c.w;}
 #endif
 gl_Position=c;}`;
const FS=`
precision highp float; varying vec2 vUv; varying vec4 vC; varying vec3 vL,vN,vV; varying float vF;
uniform sampler2D map; uniform vec3 uFog,uTint,uRim,uFlash,uSky,uGnd,uSun,uSunD; uniform float uDis,uShine,uGlow,uAlpha,uT,uBaked,uDark;
float bay(vec2 p){p=mod(floor(p),4.);float a=mod(p.x+p.y*2.,4.);float x=p.x,y=p.y;return fract((x*.5+y*.75+mod(x*y,3.)*.25)*1.+.0625);}
void main(){
 vec4 t=texture2D(map,vUv); if(t.a<.42)discard; if(uDis>0.&&bay(gl_FragCoord.xy)<uDis)discard;
 vec3 c=t.rgb*vC.rgb*uTint; vec3 N=normalize(vN),V=normalize(vV); if(!gl_FrontFacing)N=-N;
 float s=vC.a*uShine; vec3 o;
 if(vC.a>.97)o=c*1.7; else{
  vec3 L=vL; float hx=mod(gl_FragCoord.x+gl_FragCoord.y,4.);
  if(uBaked>.5){float k=max(vL.r,max(vL.g,vL.b))+.0001;float q=floor(k*4.+.55+(hx<1.?.18:0.))/4.;L=vL/k*max(q,.10);}
  else{float d=dot(N,uSunD)+N.y*.18;float lit=smoothstep(.02,.16,d+(hx<1.?.03:0.));float hi=smoothstep(.62,.74,d);L=mix(uSky*.50+uGnd*.40,uSun*1.02+uSky*.60,lit)+uSun*hi*.22;float nv=1.-max(dot(N,V),0.);L+=(uSky*1.6+.25)*smoothstep(.60,.72,nv)*smoothstep(-.15,.25,N.y+dot(N,vec3(-uSunD.x,0.,-uSunD.z))*.8);float pk=max(vL.r,max(vL.g,vL.b));L+=vL*(pk>.55?1.15:pk>.16?.55:.15);}
  o=c*L;
  if(s>.02){vec3 R=reflect(-V,N);float h=R.y+.12*sin(R.x*6.+R.z*4.);
   vec3 e=mix(vec3(.02,.02,.03),vec3(.10,.09,.12),smoothstep(-.6,-.05,h))+vec3(1.0,.72,.5)*smoothstep(-.06,.02,h)*(1.-smoothstep(.06,.34,h))*.75+vec3(.55,.62,.85)*smoothstep(.22,.75,h)*.75;
   e+=vec3(1.5)*pow(max(R.y*.72+R.z*.45+R.x*.3,0.),24.);
   float f=pow(1.-max(dot(N,V),0.),3.); float k=clamp(s*1.27,0.,1.);
   o=mix(o,e*(.35+.9*c)*(.55+.55*L),smoothstep(.55,.8,k)*.85)+e*(k<.62?(.10+.55*f)*k:.25*f);}
 }
 if(vC.a<=.97&&uDark>0.){float rf=pow(1.-max(dot(N,V),0.),uBaked>.5?3.5:1.5);o=mix(o,c*.015+vec3(1.,.03,.07)*rf*(uBaked>.5?.35:1.5)+vL*c*(uBaked>.5?.0:.25),uDark);}
 o+=(1.-uDark*.6)*uRim*pow(1.-max(dot(N,V),0.),2.2); o+=c*uGlow; o=mix(o,uFog,vF*(vC.a>.97?.45:1.)); o+=uFlash;
 gl_FragColor=vec4(o,uAlpha);}`;
const WHITE=(()=>{const t=new T3.DataTexture(new Uint8Array([255,255,255,255]),1,1);t.needsUpdate=true;return t})();
function ps2(map,o={}){const u={map:{value:map||WHITE},uTint:{value:new T3.Color(1,1,1)},uRim:{value:new T3.Color(0,0,0)},uFlash:{value:new T3.Color(0,0,0)},uDis:{value:0},uShine:{value:1},uGlow:{value:o.glow||0},uAlpha:{value:o.alpha??1},uBaked:{value:o.baked?1:0}};
 for(const k in G.uni)u[k]=G.uni[k];if(o.skin)u.bones={value:Array.from({length:17},()=>new T3.Matrix4())};
 const m=new T3.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:u,defines:o.skin?{SKIN:1}:{},side:o.side??T3.DoubleSide,transparent:!!o.trans,depthWrite:!o.trans,blending:o.add?T3.AdditiveBlending:T3.NormalBlending});return m}
// ---------------------------------------------------------------- loading
const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
function geo(d){const g=new T3.BufferGeometry(),p=b64(d.p,Int16Array),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]*d.scale;
 g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(b64(d.nm,Int8Array),3,true));g.setAttribute('acol',new T3.BufferAttribute(b64(d.c,Uint8Array),4,true));g.setAttribute('uv',new T3.BufferAttribute(b64(d.u,Uint16Array),2,true));
 if(d.bi){g.setAttribute('bi',new T3.BufferAttribute(b64(d.bi,Uint8Array),2));g.setAttribute('bw',new T3.BufferAttribute(b64(d.bw,Uint8Array),2,true))}
 g.setIndex(new T3.BufferAttribute(b64(d.i,d.n<65536?Uint16Array:Uint32Array),1));let lo=9;for(let i=1;i<P.length;i+=3)if(P[i]<lo)lo=P[i];g.lo=lo;g.computeBoundingSphere();return g}
const loadTex=f=>new Promise((ok,no)=>new T3.TextureLoader().load(f,t=>{t.flipY=false;t.magFilter=T3.NearestFilter;t.minFilter=T3.NearestMipmapLinearFilter;t.generateMipmaps=true;ok(t)},undefined,no));
const A={};
const fixG=(d,h)=>{const u=b64(d.u,Uint16Array);if(h<1)for(let i=1;i<u.length;i+=2)u[i]=Math.min(65535,u[i]/h);const g=geo(d);g.setAttribute('uv',new T3.BufferAttribute(u,2,true));return g};
const getJ=f=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return r.json()}),wait_={};
const loadBody=k=>A[k]?Promise.resolve(A[k]):k[0]==='~'?loadCustom(k.slice(1)):wait_[k]||(wait_[k]=Promise.all([getJ(k+'.json'),loadTex(k+'.webp')]).then(([j,t])=>A[k]={tex:t,g:fixG(j,j.atlasH),bones:j.bones}).catch(e=>{delete wait_[k];throw e}));
async function loadAll(prog){A.sky=await loadTex('sky.webp');A.sky.wrapS=T3.RepeatWrapping;A.outfits=await getJ('outfits.json').catch(()=>({}));
 const names=['ribs','vesper','mask','riot','knox','spine','fang','ash','hollow','silencer','wolf','demon','host','angel','reaper','props','props2','props3','props4'];let n=0;
 await Promise.all(names.map(async k=>{if(k==='props'){const [j,t]=await Promise.all([getJ('props.json'),loadTex('props.webp')]);A.props={tex:t,g:{}};for(const q in j)if(q!=='_h')A.props.g[q]=fixG(j[q],j._h)}
  else if(/props[234]/.test(k)){const j=await getJ(k+'.json').catch(e=>{if(k==='props4')return{};throw e});A.p2=A.p2||{};for(const q in j)if(q!=='_h')A.p2[q]=geo(j[q])}else await loadBody(k);prog(++n/names.length)}))}
// the men come in quietly once the game is up
async function loadGuys(){for(const g of GUYS_NEW)await loadBody(g.k).catch(()=>{})}
const prop=(k,o)=>{const p=A.p2[k];const m=new T3.Mesh(p||A.props.g[k],ps2(p?null:A.props.tex,o));m.frustumCulled=false;return m};
// ---------------------------------------------------------------- rigs
const B={};['root','spine','chest','neck','head','uaL','laL','haL','ulL','llL','ftL','uaR','laR','haR','ulR','llR','ftR'].forEach((n,i)=>B[n]=i);
const _q=new T3.Quaternion,_q2=new T3.Quaternion,_v=V3(),_v2=V3(),_m=new T3.Matrix4,_one=V3(1,1,1);
const ZT=[.95,.80,.72,.7,.60,.66,.58,.52,.92,.88,.7,.66,.58,.52,.92,.88,.7],_tq=new T3.Quaternion,_t1=V3(),_t2=V3(),_t3=V3(),_t4=V3(),_t5=V3(),_t6=V3(),_t7=V3(),_t8=V3();
const _f1=V3(),_f2=V3(),_f3=V3(),_f4=V3(),_fq=new T3.Quaternion,_fq0=new T3.Quaternion,_po2=V3(),wrapR=a=>Math.atan2(Math.sin(a),Math.cos(a));
// where the heel and the ball of each shoe touch the floor, measured from the ankle
function soles(k){const g=A[k].g;if(g.sole)return g.sole;const p=g.attributes.position.array,bi=g.attributes.bi.array,bw=g.attributes.bw.array;return g.sole=[10,16].map(f=>{let z0=9,z1=-9,xh=0,xb=0,db=9;const V=[],h=A[k].bones[f].h;for(let i=0;i<p.length/3;i++)if((bw[i*2]>=bw[i*2+1]?bi[i*2]:bi[i*2+1])===f&&p[i*3+1]<g.lo+.03){V.push(i);const z=p[i*3+2];if(z<z0){z0=z;xh=p[i*3]}if(z>z1)z1=z}if(!V.length)return{h:V3(0,g.lo-h[1],-.05),b:V3(0,g.lo-h[1],.12)};const zb=z0+(z1-z0)*.86;for(const i of V){const d=Math.abs(p[i*3+2]-zb);if(d<db){db=d;xb=p[i*3]}}return{h:V3(0,g.lo-h[1],z0+.012-h[2]),b:V3(0,g.lo-h[1],zb-h[2])}})}
class Rig{
 constructor(k){const a=A[k];this.k=k;this.blade=V3(0,1,0);this.blade2=V3(0,1,0);this.mat=ps2(a.tex,{skin:1});this.mesh=new T3.Mesh(a.g,this.mat);this.mesh.frustumCulled=false;this.root=new T3.Group;this.root.add(this.mesh);
  this.h=a.bones.map(b=>V3(...b.h));this.par=a.bones.map(b=>b.p);this.rd=a.bones.map((b,i)=>V3(...b.t).sub(this.h[i]).normalize());this.len=a.bones.map((b,i)=>V3(...b.t).distanceTo(this.h[i]));
  this.kids=this.par.map((_,i)=>{const r=[];for(let j=i;j<17;j++){let q=j;while(q>=0&&q!==i)q=this.par[q];if(q===i)r.push(j)}return r});
  this.q=this.h.map(()=>new T3.Quaternion);this.c=this.h.map(()=>new T3.Quaternion);this.p=this.h.map(v=>v.clone());this.lo=a.g.lo;this.drop=0;this.off=V3();this.hid=new Uint8Array(17);this.w=new Float32Array(51);this.oy=0;this.dx=this.dz=0;this.hook=0;this.pin=null;this.sup=null;this.sq=0;this.sqv=0;this.tw=0;this.stiff=0;
  // motion: what the pose is called, how closely the body follows it, and where the feet are nailed down
  this.tag=this.tag0=this.tagA=this.tagA0='';this.tsA=1;this.freA=2;this.ff=this.fa=0;this.soft=.5;this.tsw=1;this.qp=this.h.map(()=>new T3.Quaternion);this.cq=this.h.map(()=>new T3.Quaternion);this.qd=new Float32Array(51);this.f0=new Float32Array(17);this.fresh=2;this.sole=soles(k);this.U=(this.len[8]+this.len[9])/.794;this.st=[0,0];this.dr=[{},{}];this.sc_=[0,0];this.fl=[{on:0},{on:0}];this.fv=new Float32Array(6);this.at={x:0,z:0,yaw:0,sc:1,ok:0};this.pl=0;this.gait=0;this.gy=0;this.push=-1;this.yo=0;this.yv=0;this.py=0;this.dv=0;this.gr=0;this.mn=0;
  // the game thinks 60 times a second; what is drawn in between is a blend of the last two poses
  this.m0=new Float32Array(272);this.m1=new Float32Array(272);this.ms=0;this.s0=1;this.y0=this.y1=0;const me=this,g_=this.root,um=g_.updateMatrixWorld;g_.updateMatrixWorld=function(f){me.between();um.call(this,f)};this.rt=0;this.ox=0;this.oxp=this.oyp=0}
 hide(b,on=1){for(const i of this.kids[b])this.hid[i]=on}
 zero(){for(const q of this.q)q.identity();this.off.set(0,0,0);this.flat=1;this.hook=0;this.pin=null;this.sup=null;this.tag=this.tagA='';this.ff=this.fa=0;this.pl=this.gait=0;this.gy=0;this.push=-1;this.soft=.5;this.mn=this.rt=0}
 place(x,z,yaw,sc=1){const a=this.at;if(a.ok&&Math.hypot(x-a.x,z-a.z)>2.5)this.fl[0].on=this.fl[1].on=0;a.x=x;a.z=z;a.yaw=yaw;a.sc=sc;a.ok=1}
 // the body keeps the speed it had: a jump starts with her weight still sinking, a landing goes on falling for a moment
 bump(v){this.yv+=v}
 rot(b,x,y,z,deg){_q.setFromAxisAngle(_v.set(x,y,z).normalize(),deg*D2R);for(const i of this.kids[b])this.q[i].premultiply(_q)}
 aim(b,x,y,z){_v.set(x,y,z).normalize();_v2.copy(this.rd[b]).applyQuaternion(this.q[b]);_q.setFromUnitVectors(_v2,_v);for(const i of this.kids[b])this.q[i].premultiply(_q)}
 limb(u,l,a,b){if(this.tw&&(u===B.uaL||u===B.uaR)){const c=Math.cos(this.tw),s=Math.sin(this.tw);this.aim(u,a[0]*c+a[2]*s,a[1],a[2]*c-a[0]*s);this.aim(l,b[0]*c+b[2]*s,b[1],b[2]*c-b[0]*s);return}this.aim(u,...a);this.aim(l,...b)}
 foot(b,pitch=0,yaw=0){this.q[b].setFromAxisAngle(_v.set(1,0,0),pitch*D2R);if(yaw)this.q[b].premultiply(_q.setFromAxisAngle(UP,yaw*D2R))}
 // Every bone rides its drawn pose and carries what is left over on a spring. When the pose changes to another one (tag), the
 // body keeps the place and the speed it had and settles into the new one, so nothing ever jumps. ff 0: pure spring, loose and late
 solve(dt,k=18,ground=true){this.keep();const B_=this.mat.uniforms.bones.value,W_=this.w,D=this.qd,sw=this.tag!==this.tag0,sA=sw||this.tagA!==this.tagA0;this.tag0=this.tag;this.tagA0=this.tagA;this.tsw=sw?0:this.tsw+dt;this.tsA=sA?0:this.tsA+dt;
  const oB=k*1.12*(this.stiff?1:lerp(this.soft,1,clamp(this.tsw/.11,0,1))),oA=k*1.12*(this.stiff?1:lerp(this.soft,1,clamp(this.tsA/.11,0,1))),n=Math.max(1,Math.ceil(k*(this.gait?1.7:1.12)*dt/.45)),h=dt/n,init=this.fresh===2,lg=this.gait&&this.pl===1;
  for(let i=0;i<17;i++){const ar=i>4&&i<8||i>10&&i<14,om=ar?oA:lg&&(i>7&&i<11||i>13)?Math.min(38,oB*1.75):oB,c=this.c[i],q=this.q[i],z=this.stiff?1:ZT[i],o3=i*3,f=this.stiff?0:ar?this.fa:this.ff,f0=this.f0[i];this.cq[i].copy(c);
   if(f!==f0){const d=f0-f;W_[o3]+=d*D[o3];W_[o3+1]+=d*D[o3+1];W_[o3+2]+=d*D[o3+2];this.f0[i]=f}
   if((ar?sA:sw)||init){if(f)for(let j=0;j<3;j++){W_[o3+j]+=f*D[o3+j];D[o3+j]=0}else D[o3]=D[o3+1]=D[o3+2]=0}
   else{_q.copy(this.qp[i]).conjugate().premultiply(q);if(_q.w<0)_q.set(-_q.x,-_q.y,-_q.z,-_q.w);const L=Math.hypot(_q.x,_q.y,_q.z),g=(L>1e-6?2*Math.atan2(L,_q.w)/L:2)/dt,x=_q.x*g,y=_q.y*g,v=_q.z*g,dl=Math.hypot(x-D[o3],y-D[o3+1],v-D[o3+2]);
    if(ar?this.freA:this.fresh){if(L*g<30){W_[o3]-=f*x;W_[o3+1]-=f*y;W_[o3+2]-=f*v;D[o3]=x;D[o3+1]=y;D[o3+2]=v}}else if(dl<11.7||!f){D[o3]=x;D[o3+1]=y;D[o3+2]=v}else if(dl>40){const e=.8;D[o3]*=e;D[o3+1]*=e;D[o3+2]*=e}else{const e=11.7/dl;D[o3]+=(x-D[o3])*e;D[o3+1]+=(y-D[o3+1])*e;D[o3+2]+=(v-D[o3+2])*e}
    if(f){const e=f*dt*.5;_q.set(D[o3]*e,D[o3+1]*e,D[o3+2]*e,1).normalize();c.premultiply(_q)}}
   this.qp[i].copy(q);
   for(let s=0;s<n;s++){_q.copy(c).conjugate().premultiply(q);if(_q.w<0){_q.x=-_q.x;_q.y=-_q.y;_q.z=-_q.z;_q.w=-_q.w}const L=Math.hypot(_q.x,_q.y,_q.z),g=L>1e-6?2*Math.atan2(L,_q.w)/L:2;const kk=om*om*h,dd=Math.exp(-2*z*om*h);W_[o3]=(W_[o3]+_q.x*g*kk)*dd;W_[o3+1]=(W_[o3+1]+_q.y*g*kk)*dd;W_[o3+2]=(W_[o3+2]+_q.z*g*kk)*dd;_q.set(W_[o3]*h*.5,W_[o3+1]*h*.5,W_[o3+2]*h*.5,1).normalize();c.premultiply(_q)}c.normalize()}
  if(!this.stiff)for(const u of[8,14]){const l=u+1;_f1.copy(this.rd[u]).applyQuaternion(this.c[u]);_f2.copy(this.rd[l]).applyQuaternion(this.c[l]);_f3.set(1,0,0).applyQuaternion(this.c[u]);_f4.crossVectors(_f3,_f1);const b=_f2.dot(_f4),fo=_f2.dot(_f1);if(b<0||fo<-.80){if(fo<-.80)_v.copy(_f1).multiplyScalar(-.80).addScaledVector(_f4,.6);else _v.copy(_f2).addScaledVector(_f4,.012-b).normalize();_q.setFromUnitVectors(_f2,_v);this.c[l].premultiply(_q);this.c[l+1].premultiply(_q);for(let j=0;j<3;j++)W_[l*3+j]=W_[u*3+j]+this.f0[u]*D[u*3+j]-this.f0[l]*D[l*3+j]}}
  this.fresh=sw||init?1:0;this.freA=sA||init?1:0;
  const ey=this.off.y-this.oyp,ex=this.off.x-this.oxp;this.oyp=this.off.y;this.oxp=this.off.x;if(!sw&&this.ff){if(Math.abs(ey)<.06)this.oy+=ey;if(Math.abs(ex)<.06)this.ox+=ex}const ke=1-Math.exp(-dt*(this.ff?14:24));
  this.oy+=(this.off.y-this.oy)*ke;this.off.y=this.oy;this.ox+=(this.off.x-this.ox)*ke;this.off.x=this.ox;
  this.p[0].copy(this.h[0]).add(this.off);for(let i=1;i<17;i++){const a=this.par[i];this.p[i].copy(this.h[i]).sub(this.h[a]).applyQuaternion(this.c[a]).add(this.p[a])}
  // where does the body rest? On its feet, on whatever is lowest, or hanging from a fixed point
  const fy=f=>{const S=this.sole[f===B.ftL?0:1],q=this.c[f];return this.p[f].y+Math.min(_v.copy(S.h).applyQuaternion(q).y,_v.copy(S.b).applyQuaternion(q).y)};
  let wx=0,wz=0,want,rt=26;if(this.pin){const P_=this.pin,h=this.hand(P_.b,_v,.9);wx=P_.v[0]-h.x;want=P_.v[1]-h.y;wz=P_.v[2]-h.z;rt=P_.r||40}else if(this.sup){let m=9;for(const b of this.sup){const y=b===B.ftL||b===B.ftR?fy(b):this.p[b].y-(b===B.head||b===B.chest?.15:b===B.root?.12:.05);if(y<m)m=y}want=-m;rt=want>this.drop?120:32}else if(this.pl===2)want=-Math.min(this.drawn(0).y,this.drawn(1).y);else want=ground&&!this.gait?-Math.min(fy(B.ftL),fy(B.ftR)):-this.lo;
  const kd=1-Math.exp(-dt*rt);if(this.pin||this.sup||this.stiff||init){const d0=this.drop;this.drop+=(want-this.drop)*kd;this.dv=clamp((this.drop-d0)/dt,-3,3)}else{const w_=(this.rt||25)/(1+1.0*Math.max(0,Math.abs(want-this.drop)-.05)),m=2,hh=dt/m;for(let i=0;i<m;i++){this.dv+=((want-this.drop)*w_*w_-2*w_*this.dv)*hh;this.drop+=this.dv*hh}}this.dx+=(wx-this.dx)*(this.pin?kd:1-Math.exp(-dt*12));this.dz+=(wz-this.dz)*(this.pin?kd:1-Math.exp(-dt*12));
  this.gr=ground;
  // squash and stretch, and the weight that arrives late
  this.sqv+=(-this.sq*420-this.sqv*24)*dt;this.sq+=this.sqv*dt;const sy=clamp(1+this.sq,.72,1.2);this.mesh.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy));
  if(this.stiff){this.yo=this.yv=this.py=0}else{this.yv+=(-this.yo*230-this.yv*25)*dt;this.yo+=this.yv*dt;if(this.yo<-.34){this.yo=-.34;if(this.yv<0)this.yv=0}}
  const dy=this.drop+(this.pin?0:this.yo*this.U-this.py);for(let i=0;i<17;i++){const p=this.p[i];p.y+=dy;p.x+=this.dx;p.z+=this.dz}
  if(!this.stiff&&!this.pin&&(this.pl||ground))this.plant(dt);else{this.fl[0].on=this.fl[1].on=0;this.py*=Math.exp(-dt*18)}
  for(let f=0;f<2;f++){const p=this.p[f?16:10],L=this.fl[f];if(L.px!==undefined){this.fv[f*3]=(p.x-L.px)/dt;this.fv[f*3+1]=(p.y-L.py)/dt;this.fv[f*3+2]=(p.z-L.pz)/dt}L.px=p.x;L.py=p.y;L.pz=p.z}
  for(let i=0;i<17;i++){const m=B_[i];if(this.hid[i]){m.makeScale(0,0,0);m.setPosition(this.p[i]);continue}m.compose(this.p[i],this.c[i],_one);_m.makeTranslation(-this.h[i].x,-this.h[i].y,-this.h[i].z);m.multiply(_m)}
  for(let i=0;i<17;i++)this.m1.set(B_[i].elements,i*16)}
 // remember the last pose before a new one is made
 keep(){this.m0.set(this.m1);this.s0=this.mesh.scale.y;this.y0=this.y1;this.y1=this.at.yaw;for(const c of this.root.children)if(c!==this.mesh&&c!==this.tm){if(c._s===this.ms&&c._p1){c._p0.copy(c._p1);c._q0.copy(c._q1);c._ok=1}else c._ok=0}const r=this.root;if(r._s===this.ms&&r._p1){r._p0.copy(r._p1);r._ok=1}else r._ok=0;this.ms++}
 between(){if(typeof acc==='undefined'||state==='load'||performance.now()-lt>70||this.stiff)return;const a=clamp(acc/H,0,1),B_=this.mat.uniforms.bones.value,A0=this.m0,A1=this.m1;if(!this.ms||A0[15]!==1)return;for(let i=0;i<17;i++){const e=B_[i].elements,o=i*16;for(let j=0;j<16;j++)e[j]=A0[o+j]+(A1[o+j]-A0[o+j])*a}
  for(const c of this.root.children)if(c!==this.mesh&&c!==this.tm){if(!c._p1){c._p0=V3();c._p1=V3();c._q0=new T3.Quaternion;c._q1=new T3.Quaternion}if(c._s!==this.ms){c._s=this.ms;c._p1.copy(c.position);c._q1.copy(c.quaternion)}if(c._ok){c.position.lerpVectors(c._p0,c._p1,a);c.quaternion.slerpQuaternions(c._q0,c._q1,a)}}
  const r=this.root;if(this.at.ok&&state==='play')r.rotation.y=this.y0+wrapR(this.y1-this.y0)*a;if(this!==RG){if(!r._p1){r._p0=V3();r._p1=V3()}if(r._s!==this.ms){r._s=this.ms;r._p1.copy(r.position)}if(r._ok&&r._p0.distanceToSquared(r._p1)<4)r.position.lerpVectors(r._p0,r._p1,a)}}
 // Feet. While one carries weight it stays exactly where it came down and the leg is bent to reach it.
 // pl 1: the gait says which foot is down. 2: she stands, and takes a small step when a foot is left behind. 3: pushing off. 0: only keep them out of the floor
 // where the drawn pose puts this foot: the spot under the ball, which way it points and how high the sole is
 drawn(f){const T=this.dr[f],ul=f?B.ulR:B.ulL,ft=ul+2,S=this.sole[f],bh=S.b.z-S.h.z,qf=this.q[ft];_f4.copy(this.h[ul]).sub(this.h[0]).applyQuaternion(this.q[0]).add(this.h[0]).add(this.off);_f4.add(_f3.copy(this.h[ul+1]).sub(this.h[ul]).applyQuaternion(this.q[ul]));_f4.add(_f3.copy(this.h[ft]).sub(this.h[ul+1]).applyQuaternion(this.q[ul+1]));_f1.copy(S.h).applyQuaternion(qf);_f2.copy(S.b).applyQuaternion(qf);_f3.set(1,0,0).applyQuaternion(qf);const y=T.yw=Math.atan2(-_f3.z,_f3.x);if(_f1.y<_f2.y){T.x=_f4.x+_f1.x+Math.sin(y)*bh;T.z=_f4.z+_f1.z+Math.cos(y)*bh}else{T.x=_f4.x+_f2.x;T.z=_f4.z+_f2.z}T.y=_f4.y+Math.min(_f1.y,_f2.y);return T}
 plant(dt){const X=this.at,c=Math.cos(X.yaw),s=Math.sin(X.yaw),e=X.sc*this.mesh.scale.x,gy=this.gy,W_=this.w,D=this.qd;let need=0;const G_=this.fl;
  for(let f=0;f<2;f++){const L=G_[f],ul=f?B.ulR:B.ulL,ft=ul+2,S=this.sole[f],A_=this.p[ft],Q=this.c[ft],H=this.p[ul],bh=S.b.z-S.h.z;
   // where the sole is now, as the spot the ball of the foot covers once it is flat
   _f1.copy(S.h).applyQuaternion(Q);_f2.copy(S.b).applyQuaternion(Q);_f3.set(1,0,0).applyQuaternion(Q);let yw=Math.atan2(-_f3.z,_f3.x);const heel=_f1.y<_f2.y,low=A_.y+Math.min(_f1.y,_f2.y)-gy;let Fx,Fz;if(heel){Fx=A_.x+_f1.x+Math.sin(yw)*bh;Fz=A_.z+_f1.z+Math.cos(yw)*bh}else{Fx=A_.x+_f2.x;Fz=A_.z+_f2.z}
   const put=()=>{L.x=X.x+(Fx*c+Fz*s)*e;L.z=X.z+(Fz*c-Fx*s)*e;L.yw=X.yaw+yw;L.y=Math.max(0,low);L.on=1;L.su=0};let lift=0,tip=0;
   if(!X.ok||!this.pl)L.on=0;
   else if(this.pl===1){if(this.st[f]){if(!L.on||L.su)put()}else L.on=0}
   else if(this.pl===3){if(f!==this.push)L.on=0}
   else{const sp=this.sp||0;if(!L.on){put();if(low>.05){L.su=1e-3;L.fx=L.x;L.fz=L.z;L.fw=L.yw;L.fy=L.y;L.T=.15}}
    const T=this.drawn(f),iy=T.yw,ix=T.x,iz=T.z;const wx=X.x+(ix*c+iz*s)*e,wz=X.z+(iz*c-ix*s)*e,ww=X.yaw+iy,er=Math.hypot(wx-L.x,wz-L.z)/this.U,ea=Math.abs(wrapR(ww-L.yw)),O=G_[1-f];
    if(!L.su&&(er>(this.thr||.075)+sp*.02||ea>.42)&&(!O.su||O.su>.55)){L.su=1e-3;L.fx=L.x;L.fz=L.z;L.fw=L.yw;L.fy=0;L.T=clamp(.18+er*.12-sp*.015,.14,.30);L.h=.045+Math.min(.12,er*.14)}
    if(L.su&&L.tx!==undefined&&Math.hypot(wx-L.tx,wz-L.tz)>.22*this.U){L.su=1e-3;L.fx=L.x;L.fz=L.z;L.fw=L.yw;L.fy=L.y;L.T=.2}L.tx=wx;L.tz=wz;if(L.su){L.su+=dt/L.T;const u=Math.min(1,L.su),k=sst(u*1.18-.09);L.x=lerp(L.fx,wx,k);L.z=lerp(L.fz,wz,k);L.yw=L.fw+wrapR(ww-L.fw)*k;L.y=lerp(L.fy||0,0,k)+(L.h||.04)*this.U*Math.sin(u*Math.PI)**.55;tip=14*Math.sin(u*Math.PI);if(L.su>=1){L.su=0;L.y=0}}}
   let move=0;_f4.copy(A_);_fq.copy(Q);
   if(L.on){if(!L.su)L.y*=Math.exp(-dt*(L.y>.06?20:40));const x=(L.x-X.x)/e,z=(L.z-X.z)/e,lx=x*c-z*s,lz=x*s+z*c;let dy=wrapR(L.yw-X.yaw-yw);if(Math.abs(dy)>.9&&!L.su){dy=.9*Math.sign(dy);L.yw=X.yaw+yw+dy}if(this.pl===2){_fq0.copy(this.q[ft]).premultiply(_q.setFromAxisAngle(UP,wrapR(L.yw-X.yaw-this.dr[f].yw)));if(tip)_fq0.multiply(_q.setFromAxisAngle(_v.set(1,0,0),tip*D2R));_fq.slerp(_fq0,1-Math.exp(-dt*26));_f3.set(1,0,0).applyQuaternion(_fq);yw=Math.atan2(-_f3.z,_f3.x)}else{yw+=dy;_fq.premultiply(_q.setFromAxisAngle(UP,dy))}_fq0.copy(_fq);const mx=(this.len[ul]+this.len[ul+1])*.9975;
    const at=p=>{_fq.copy(_fq0);if(p)_fq.multiply(_q.setFromAxisAngle(_v.set(1,0,0),p*D2R));_f1.copy(S.h).applyQuaternion(_fq);_f2.copy(S.b).applyQuaternion(_fq);if(_f1.y<_f2.y)_f4.set(lx-Math.sin(yw)*bh-_f1.x,gy+L.y-_f1.y,lz-Math.cos(yw)*bh-_f1.z);else _f4.set(lx-_f2.x,gy+L.y-_f2.y,lz-_f2.z);return _f4.distanceTo(H)-mx};
    let o=at(0);if(o>0){const h2=(_f4.x-H.x)**2+(_f4.z-H.z)**2,vr=Math.sqrt(Math.max(.05,mx*mx-h2));if(this.pl!==3)need=Math.max(need,Math.min(.22*this.U,H.y+this.py-_f4.y-vr));const pm=clamp((this.pl===3?56:60)-Math.asin(clamp(-_f3.set(0,0,1).applyQuaternion(_fq0).y,-1,1))/D2R,0,74);let a=0,b=0,o1=o;while(b<pm&&o1>0){a=b;b=Math.min(pm,b+7);const q=at(b);if(q>=o1&&q>0){b=a;break}o1=q}if(o1>0){at(b);if(this.pl===3){L.on=0;_f4.copy(A_);_fq.copy(Q)}else{const d=_f4.distanceTo(H);_v.subVectors(_f4,H).multiplyScalar(mx/d).add(H).sub(_f4);_f4.add(_v);const wx=(_v.x*c+_v.z*s)*e,wz=(_v.z*c-_v.x*s)*e;L.x+=wx;L.z+=wz}}else{for(let i=0;i<5;i++){const m=(a+b)/2;at(m)>0?a=m:b=m}at(b)}}
    move=L.on}
   const mn=this.pl===1&&!L.on?clamp((this.drawn(f).y-this.lo)*.6,0,.10):this.mn;L.lf=L.on||this.sup?0:low>=mn?(L.lf||0)*Math.exp(-dt*24):lerp(L.lf||0,mn-low,1-Math.exp(-dt*(low<-.02?36:6+30*clamp(this.tsw/.15,0,1))));if(!L.on&&!this.sup&&(low<0||L.lf>.004)){_f4.copy(A_);_f4.y+=Math.max(L.lf,low<0&&low>-.05?-low:0);_fq.copy(Q);move=1}
   if(move){{const o=_f1.subVectors(A_,H).normalize(),k=_f2.subVectors(this.p[ul+1],H);k.addScaledVector(o,-k.dot(o));_po2.set(0,0,1).applyQuaternion(this.c[ul]).multiplyScalar(.05*this.U).addScaledVector(k,1.4)}legTo(this,this.c,f,H,_f4,_po2);this.p[ul+1].copy(_lk);A_.copy(_f4);Q.copy(_fq);
    for(let i=ul;i<=ft;i++){_q.copy(this.cq[i]).conjugate().premultiply(this.c[i]);if(_q.w<0)_q.set(-_q.x,-_q.y,-_q.z,-_q.w);const L_=Math.hypot(_q.x,_q.y,_q.z),g=Math.min(L_>1e-6?2*Math.atan2(L_,_q.w)/L_/dt:2/dt,30/Math.max(L_,1e-6)),o=i*3,ff=this.f0[i];W_[o]=_q.x*g-ff*D[o];W_[o+1]=_q.y*g-ff*D[o+1];W_[o+2]=_q.z*g-ff*D[o+2]}}}
  this.py+=(need-this.py)*(1-Math.exp(-dt*(need>this.py?34:14)))}
 // hair, ribbons, sashes: little chains simulated in the world, drawn in the rig's own space
 setTails(T){if(this.tm){this.root.remove(this.tm);this.tm.geometry.dispose();this.tm.material.dispose();this.tm=null}this.tl=null;if(!T||!T.length)return;let nq=0;this.tl=T.map(t=>{const n=t.n||5;nq+=n;return{...t,n,o:V3(...t.o),d:V3(...(t.d||[0,-.5,-1])).normalize(),s:t.l/n,p:null}});const g=new T3.BufferGeometry;g.setAttribute('position',new T3.BufferAttribute(new Float32Array(nq*12),3).setUsage(T3.DynamicDrawUsage));g.setAttribute('normal',new T3.BufferAttribute(new Float32Array(nq*12),3).setUsage(T3.DynamicDrawUsage));const c=new Float32Array(nq*16);let k=0;for(const t of this.tl)for(let i=0;i<t.n;i++)for(let v=0;v<4;v++){const f=(i+(v>1?1:0))/t.n,q=k*4;c[q]=t.c[0]*(1.1-f*.35);c[q+1]=t.c[1]*(1.1-f*.35);c[q+2]=t.c[2]*(1.1-f*.35);c[q+3]=t.sh||.12;k++}g.setAttribute('acol',new T3.BufferAttribute(c,4));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array(nq*8).fill(.5),2));const ix=[];for(let i=0;i<nq;i++)ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);g.setIndex(ix);this.tm=new T3.Mesh(g,ps2(null));this.tm.frustumCulled=false;this.root.add(this.tm)}
 tails(dt,pos,q,cam){if(!this.tl)return;const sc=this.root.scale.x,iq=_tq.copy(q).conjugate();let k=0;const P_=this.tm.geometry.attributes.position.array,N_=this.tm.geometry.attributes.normal.array,put=(v,n)=>{_t1.copy(v).sub(pos).applyQuaternion(iq).multiplyScalar(1/sc);P_[k]=_t1.x;P_[k+1]=_t1.y;P_[k+2]=_t1.z;N_[k]=n.x;N_[k+1]=n.y;N_[k+2]=n.z;k+=3};
  const wind=Math.sin(G.time*1.7+pos.x)*.8;for(const t of this.tl){_t2.copy(t.o).applyQuaternion(this.c[t.b]).add(this.p[t.b]).multiplyScalar(sc).applyQuaternion(q).add(pos);_t3.copy(t.d).applyQuaternion(this.c[t.b]).applyQuaternion(q);const L=t.s*sc;if(!t.p||t.p[0].distanceToSquared(_t2)>9){t.p=Array.from({length:t.n+1},(_,i)=>_t2.clone().addScaledVector(_t3,L*i));t.v=t.p.map(()=>V3())}const p=t.p;p[0].copy(_t2);
   for(let i=1;i<=t.n;i++){const v=t.v[i];v.multiplyScalar(Math.exp(-dt*(t.dr||3.2)));if(v.y>0)v.y*=Math.exp(-dt*9);v.y-=(t.g??11)*dt;v.x+=wind*dt*(i/t.n)*2;v.addScaledVector(_t3,dt*(t.st??26)*(1-i/(t.n+1))**2);_t4.copy(p[i]);p[i].addScaledVector(v,dt);for(let r=0;r<2;r++){_t1.subVectors(p[i],p[i-1]);const l=_t1.length()||1;p[i].copy(p[i-1]).addScaledVector(_t1,L/l)}
    // stay out of her back
    const hx=p[i].x-pos.x,hz=p[i].z-pos.z,hy=p[i].y-pos.y,hr=.13*sc;if(hy<1.5*sc&&hy>.2){const l=Math.hypot(hx,hz);if(l<hr){const f=(hr-l)/(l||1);p[i].x+=hx*f;p[i].z+=hz*f}}v.subVectors(p[i],_t4).multiplyScalar(1/Math.max(dt,.004)).clampLength(0,26)}
   for(let i=0;i<t.n;i++){const a=p[i],b=p[i+1];_t1.subVectors(b,a);_t4.subVectors(cam,a);_t5.crossVectors(_t1,_t4).normalize();_t6.crossVectors(_t5,_t1).normalize().applyQuaternion(iq);const w0=t.w*sc*(i?1-.8*(i/t.n)**2:.55),w1=t.w*sc*(1-.8*((i+1)/t.n)**2)*(i===t.n-1&&!t.fl?.25:1);const n=_t7.copy(_t6);put(_t8.copy(a).addScaledVector(_t5,-w0),n);put(_t8.copy(a).addScaledVector(_t5,w0),n);put(_t8.copy(b).addScaledVector(_t5,w1),n);put(_t8.copy(b).addScaledVector(_t5,-w1),n)}}
  this.tm.geometry.attributes.position.needsUpdate=true;this.tm.geometry.attributes.normal.needsUpdate=true}
 hand(b,o,ext=1){return o.copy(this.rd[b]).applyQuaternion(this.c[b]).multiplyScalar(this.len[b]*ext).add(this.p[b])}
 dispose(){this.mat.dispose();if(this.tm){this.tm.geometry.dispose();this.tm.material.dispose()}}}
// poses: forward +z, up +y, left arm/leg at +x
const POSE={
 // a real stride: hips drop and twist, the chest answers, the knee snaps through
 legs(r,ph,mx,mz,amp=42,knee=78,lift=1){const f=Math.sign(mz||1);r.rot(B.root,0,1,0,9*Math.cos(ph)*Math.abs(mz)*f);r.rot(B.root,0,0,1,4*Math.sin(ph)*lift);r.rot(B.chest,0,1,0,-17*Math.cos(ph)*Math.abs(mz)*f);
  for(const [u,l,t,o,s] of[[B.ulL,B.llL,B.ftL,0,1],[B.ulR,B.llR,B.ftR,Math.PI,-1]]){const p=ph+o,sw=Math.cos(p),th=(amp*Math.sin(p)+(Math.sin(p)>0?amp*.28*Math.sin(p):0))*D2R+.14,kn=(12+knee*Math.max(0,Math.sin(p*1.+1.15))**1.4*(sw>-.35?1:.35))*D2R,a=Math.sin(th),b=Math.sin(th-kn),c=.045*s;
   r.limb(u,l,[mx*a+c,-Math.cos(th),mz*a],[mx*b+c*.5,-Math.cos(th-kn),mz*b]);r.foot(t,clamp(-(th-kn)*62,-18,70)*f*(Math.abs(mz)>.3?1:.2))}},
 // arms free to pump when she isn't shooting
 pump(r,ph,k=1,out=.22){const s=Math.cos(ph);for(const [u,l,q] of[[B.uaL,B.laL,1],[B.uaR,B.laR,-1]]){const a=-s*q*k;r.limb(u,l,[(out+.10*Math.abs(a))*q,-1+.28*Math.abs(a),.95*a-.05],[(-.10+.10*(a<0?1:0))*q,-.15+.75*Math.max(0,a)-.25*Math.max(0,-a),.95+.25*a])}},
 stand(r,t,w=1){r.rot(B.root,0,0,1,3.5);r.rot(B.root,0,1,0,-14);r.rot(B.spine,0,0,1,-5);r.rot(B.chest,0,1,0,10);r.rot(B.spine,1,0,0,3+1.8*Math.sin(t*2.1));r.rot(B.head,0,1,0,8);r.limb(B.ulL,B.llL,[.26*w,-1,.24],[.05,-1,-.16]);r.limb(B.ulR,B.llR,[-.22*w,-1,-.14],[-.12,-1,-.30]);r.foot(B.ftL,0,14);r.foot(B.ftR,0,-30);r.off.y=-.012*Math.sin(t*2.1)-.02},
 // up: one knee drives, down: legs reach for the floor
 air(r,vy){const u=sst((vy+7)/14);r.rot(B.root,1,0,0,lerp(10,-6,u));r.limb(B.ulL,B.llL,[.14,-1+u*.35,lerp(.35,1.25,u)],[.05,-1,lerp(.05,-.75,u)]);r.limb(B.ulR,B.llR,[-.18,-1,lerp(-.05,-.55,u)],[-.06,-1,lerp(-.55,-1.1,u)]);r.foot(B.ftL,lerp(-8,30,u));r.foot(B.ftR,lerp(10,58,u))},
 arms(r,vy,t){const u=sst((vy+7)/14);r.limb(B.uaL,B.laL,[.95,lerp(.35,-.25,u),lerp(.1,.45,u)],[.55,lerp(.75,.25,u),.45]);r.limb(B.uaR,B.laR,[-.95,lerp(.55,-.15,u),lerp(-.1,-.35,u)],[-.65,lerp(.8,.1,u),lerp(.3,-.2,u)])},
 dash(r,mx,mz){r.rot(B.root,mz,0,-mx,48);r.rot(B.spine,mz,0,-mx,-10);r.limb(B.ulL,B.llL,[.12-mx*.6,-.35,.95-mz*.1],[-mx*.9,-.9,-.55-mz*.6]);r.limb(B.ulR,B.llR,[-.15-mx*.9,-.8,-.55-mz*.6],[-mx,-.45,-.9-mz*.6]);r.foot(B.ftL,45);r.foot(B.ftR,60)},
 slide(r,t=0){r.off.y=-.60;r.rot(B.root,1,0,0,-40);r.rot(B.root,0,1,0,-24);r.rot(B.chest,1,0,0,24);r.rot(B.chest,0,1,0,20);r.limb(B.ulL,B.llL,[.10,-.20,1],[.05,-.28,1]);r.limb(B.ulR,B.llR,[-.45,.20,.9],[.15,-1,-.15]);r.foot(B.ftL,-34);r.foot(B.ftR,20)},
 // sideways on a rail, knees soaking up the bumps
 grind(r,t,b){r.rot(B.root,0,1,0,72);r.off.y=-.20-.05*Math.sin(t*11);r.rot(B.root,1,0,0,12+5*Math.sin(t*7));r.rot(B.root,0,0,1,b);r.rot(B.spine,0,1,0,-40);r.rot(B.head,0,1,0,-34);r.limb(B.ulL,B.llL,[.55,-.85,.45],[.40,-1,-.35]);r.limb(B.ulR,B.llR,[-.55,-.85,.45],[-.40,-1,-.35]);r.foot(B.ftL,10,20);r.foot(B.ftR,10,-20)},
 hang(r,t){r.rot(B.root,1,0,0,14*Math.sin(t*3));r.limb(B.uaL,B.laL,[.18,1,.05],[.05,1,.05]);r.limb(B.uaR,B.laR,[-.18,1,-.05],[-.05,1,.05]);r.limb(B.ulL,B.llL,[.10,-1,.35],[.05,-1,-.35]);r.limb(B.ulR,B.llR,[-.10,-1,.05],[-.05,-1,-.7]);r.foot(B.ftL,40);r.foot(B.ftR,50)},
 // tricks: u 0..1. She gathers, whips round, opens up before she lands
 trick(r,n,u,mx,mz){const e=u<.12?-.05*sst(u/.12):lerp(-.05,1,sst((u-.12)/.78)),tk=Math.sin(clamp(u*1.15,0,1)*Math.PI);
  if(n===0||n===1){r.rot(B.root,n?-1:1,0,0,360*e);r.rot(B.spine,1,0,0,38*tk);r.limb(B.ulL,B.llL,[.12,-1+1.15*tk,.25+tk],[.05,-1,-.2-.9*tk]);r.limb(B.ulR,B.llR,[-.12,-1+1.05*tk,.05+tk],[-.05,-1,-.4-.8*tk]);r.limb(B.uaL,B.laL,[.4,-.5,.8],[-.3,-.6,.5]);r.limb(B.uaR,B.laR,[-.4,-.5,.8],[.3,-.6,.5])}
  else if(n===2){r.rot(B.root,0,1,0,360*e);r.rot(B.root,0,0,1,-78*tk*Math.sign(mx||1));r.limb(B.ulL,B.llL,[1,-.55,.1],[1,-.7,-.1]);r.limb(B.ulR,B.llR,[-1,-.55,.1],[-.9,-.8,-.1]);r.limb(B.uaL,B.laL,[1,.3,0],[1,.45,.1]);r.limb(B.uaR,B.laR,[-1,.3,0],[-1,.45,.1])}
  else if(n===3){r.rot(B.root,0,0,1,-360*e*Math.sign(mx||1));r.limb(B.ulL,B.llL,[.95,-.6,.15],[.95,-.8,0]);r.limb(B.ulR,B.llR,[-.95,-.6,-.15],[-.95,-.8,-.2]);r.limb(B.uaL,B.laL,[.8,.7,.1],[.5,1,.1]);r.limb(B.uaR,B.laR,[-.8,.7,.1],[-.5,1,.1])}
  else{r.rot(B.root,0,1,0,720*e);r.rot(B.root,1,0,0,30*tk);r.limb(B.ulL,B.llL,[.05,-1,.5*tk],[.0,-1,-.7*tk]);r.limb(B.ulR,B.llR,[-.05,-1,-.1],[-.0,-1,-.2]);r.limb(B.uaL,B.laL,[.3,-.6,.6],[-.7,.1,.5]);r.limb(B.uaR,B.laR,[-.3,-.6,.6],[.7,.1,.5])}},
 roll(r,u){r.off.y=-.62*Math.sin(clamp(u*1.05,0,1)*Math.PI)**.6;r.rot(B.root,1,0,0,360*sst(u));r.rot(B.spine,1,0,0,42);r.rot(B.head,1,0,0,24);const k=Math.sin(u*Math.PI);r.limb(B.ulL,B.llL,[.12,-1+1.2*k,.3+k],[.05,-1,-.9*k]);r.limb(B.ulR,B.llR,[-.12,-1+1.1*k,.1+k],[-.05,-1,-.8*k]);r.limb(B.uaL,B.laL,[.4,-.4,.9],[-.4,-.7,.4]);r.limb(B.uaR,B.laR,[-.4,-.4,.9],[.4,-.7,.4])},
 gun1(r,y,z,k,run){r.rot(B.chest,0,1,0,14);r.limb(B.uaR,B.laR,[-.10,y-.05+k*.5,z],[.05,y+k*.9,z]);r.limb(B.uaL,B.laL,[.55,-.8,-.05+run*.4],[.35,-.35,.75])},
 // off hand under the grip
 pistol(r,y,z,k){r.rot(B.chest,0,1,0,10);r.limb(B.uaR,B.laR,[-.16,y-.08+k*.6,z],[.13,y+.01+k*1.1,z]);r.limb(B.uaL,B.laL,[.24,y-.22+k*.5,z],[-.34,y+.05+k*.9,z])},
 gun2h(r,y,z,k){r.rot(B.chest,0,1,0,26);r.limb(B.uaR,B.laR,[-.20,y-.10+k*.5,z],[.10,y+.02+k*.8,z]);r.limb(B.uaL,B.laL,[.10,y-.35+k*.4,z],[-.52,y+.18+k*.7,z])},
 dual(r,y,z,k,k2){r.limb(B.uaR,B.laR,[-.22,y-.05+k*.6,z],[.04,y+k,z]);r.limb(B.uaL,B.laL,[.22,y-.05+k2*.6,z],[-.04,y+k2,z])},
 rifle(r,y,z,k){r.rot(B.chest,0,1,0,30);r.limb(B.uaR,B.laR,[-.42,-.75+y*.5,.30-k*.3],[.30,.42+y*.8,z]);r.limb(B.uaL,B.laL,[.10,-.42+y*.8,.9],[-.55,.38+y,z])},
 block(r){r.rot(B.chest,0,1,0,20);r.limb(B.uaR,B.laR,[-.35,-.25,.8],[.75,.45,.55]);r.limb(B.uaL,B.laL,[.35,-.35,.8],[-.55,.55,.55])}};
// slash n at time u 0..1 -> arm direction + blade direction
function slashPose(r,n,u,pit=0){const e=u<.18?-.25*sst(u/.18):lerp(-.25,1.08,1-(1-clamp((u-.18)/.42,0,1))**3);let a,bl;
 const arc=(from,to,h0,h1)=>{const th=lerp(from,to,e)*D2R,h=lerp(h0,h1,e);a=[-Math.sin(th),h,Math.cos(th)];const t2=th-.55*(to<from?1:-1);bl=[-Math.sin(t2),h*1.3+.12,Math.cos(t2)]};
 if(n===0)arc(105,-85,.55,-.35);else if(n===1)arc(-95,95,.05,.18);else if(n===2){const th=lerp(150,-35,e)*D2R;a=[-.12,Math.sin(th),Math.cos(th)];const t2=th-.6;bl=[.02,Math.sin(t2),Math.cos(t2)]}else{const th=lerp(-85,115,e)*D2R;a=[-.15,Math.sin(th),Math.cos(th)];const t2=th+.5;bl=[0,Math.sin(t2),Math.cos(t2)]}
 a[1]+=pit*.6;bl[1]+=pit*.6;const tw=n===0?lerp(-38,38,e):n===1?lerp(38,-38,e):n===2?lerp(-14,10,e):0;r.rot(B.spine,0,1,0,tw*.6);r.rot(B.chest,0,1,0,tw*.6);if(n>=2)r.rot(B.spine,1,0,0,n===2?lerp(-16,24,e):lerp(22,-20,e));
 r.limb(B.uaR,B.laR,a,[a[0]*.8+bl[0]*.3,a[1]*.8+bl[1]*.3,a[2]*.8+bl[2]*.3]);r.limb(B.uaL,B.laL,[.7,-.35,-.35],[.45,-.15,.5]);r.blade=r.blade||V3();r.blade.set(...bl).normalize()}
// ---------------------------------------------------------------- post: same treatment as the video
class Post{
 constructor(R){this.R=R;const o={minFilter:T3.NearestFilter,magFilter:T3.NearestFilter,type:T3.HalfFloatType};this.a=new T3.WebGLRenderTarget(4,4,o);this.a.depthTexture=new T3.DepthTexture(4,4,T3.UnsignedIntType);this.a.depthTexture.minFilter=this.a.depthTexture.magFilter=T3.NearestFilter;const l={minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,type:T3.HalfFloatType,depthBuffer:false};this.b=new T3.WebGLRenderTarget(4,4,l);this.c=new T3.WebGLRenderTarget(4,4,l);this.cam=new T3.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T3.Mesh(new T3.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new T3.Scene;this.sc.add(this.q);
  const v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(f,n)=>new T3.ShaderMaterial({vertexShader:v,fragmentShader:'precision highp float;varying vec2 u;'+f,uniforms:n,depthTest:false,depthWrite:false});
  this.br=mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 s=min(texture2D(t,u+(vec2(x,y)*2.-1.)*p).rgb,4.);c+=max(s-.82,0.);}gl_FragColor=vec4(c*.25,1.);}',{t:{value:null},p:{value:new T3.Vector2}});
  this.bl=mk('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<8;i++){float k=exp(-abs(float(i))*.34);c+=texture2D(t,u+d*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w*1.7,1.);}',{t:{value:null},d:{value:new T3.Vector2}});
  this.fi=mk(`uniform sampler2D t,b,z;uniform float nr,fr;uniform vec2 r;uniform float s,hurt,ab,rage,gl,ik,low,comic,blind,spd,flip;uniform vec2 mv;uniform vec3 fade;
  float bay(vec2 p){p=mod(floor(p),4.);int i=int(p.x+p.y*4.+.5);float v=0.;if(i==0)v=0.;else if(i==1)v=8.;else if(i==2)v=2.;else if(i==3)v=10.;else if(i==4)v=12.;else if(i==5)v=4.;else if(i==6)v=14.;else if(i==7)v=6.;else if(i==8)v=3.;else if(i==9)v=11.;else if(i==10)v=1.;else if(i==11)v=9.;else if(i==12)v=15.;else if(i==13)v=7.;else if(i==14)v=13.;else v=5.;return v/16.-.47;}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s*7.13)*43758.5453);}
  float iw(vec2 q){float d=texture2D(z,q).r*2.-1.;return (fr+nr-d*(fr-nr))/(2.*nr*fr);}
  void main(){vec2 px=(floor(u*r)+.5),q=px/r; if(gl>0.){float n=h(floor(px/vec2(40.,10.))+floor(s*20.));if(n<gl*.35)q.x+=(h(floor(px/10.))-.5)*.14;}
   float k=(1.+ab)/r.x;vec3 c=vec3(texture2D(t,q-vec2(k,0.)).r,texture2D(t,q).g,texture2D(t,q+vec2(k,0.)).b);{vec2 dd=q-.5;float rr=length(dd*vec2(1.25,1.));float m1=spd*smoothstep(.34,.80,rr),m2=abs(flip)*smoothstep(.20,.52,rr);if(m1+m2>.01){vec2 dir=dd*m1*.11+vec2(0.,flip*.13)*smoothstep(.20,.52,rr);vec3 a=c;for(int i=1;i<6;i++)a+=texture2D(t,q-dir*float(i)/5.).rgb;c=mix(c,a/6.,clamp(m1+m2,0.,1.));}}{float m0=length(mv);if(m0>.004){vec2 dd=(q-.5)*vec2(1.2,1.);float kk=smoothstep(.10,.42,length(dd));vec3 a=c;for(int i=1;i<6;i++)a+=texture2D(t,q+mv*(float(i)/5.-.5)*kk).rgb;c=mix(c,a/6.,kk*smoothstep(.004,.02,m0));}}float w=iw(q);vec2 e=1./r;float wob=.75+.5*h(floor(px/5.));
   float a=abs(iw(q+vec2(e.x,0.))+iw(q-vec2(e.x,0.))-2.*w),b2=abs(iw(q+vec2(0.,e.y))+iw(q-vec2(0.,e.y))-2.*w),lp=max(a,b2)/max(w,.004);
   if(w>.10){float a3=abs(iw(q+vec2(2.*e.x,0.))+iw(q-vec2(e.x,0.))*2.-3.*w),b3=abs(iw(q+vec2(0.,2.*e.y))+iw(q-vec2(0.,e.y))*2.-3.*w);lp=max(lp,max(a3,b3)/w*.55*step(.55,wob-.1));}
   float ink=smoothstep(.030,.075,lp*wob)*clamp(w*70.,0.,1.)*ik;c=mix(c,vec3(.004,.0,.008),ink*.96);
   c+=texture2D(b,q).rgb*vec3(1.,.9,.95);
   c=1.-exp(-c*1.55);c=pow(c,vec3(.80));vec2 d=q-.5;float vg=clamp(1.12-.95*dot(d,d)*1.5,.25,1.);c*=vg;c=clamp((c-.03)*1.09,0.,1.);c=mix(c,c*c*(3.-2.*c),.55);float g=dot(c,vec3(.333));c=g+(c-g)*(1.1+rage*.25);
   c*=vec3(1.,.97,.95);if(low>0.){float br=h(floor(px/vec2(3.,2.)))*.5+.5*sin(px.x*.05+sin(px.y*.09)*3.)*sin(px.y*.07);float k2=smoothstep(.62,1.05,length(d)*1.45+br*.22*low);c=mix(c,vec3(.45+.4*step(.6,br),.0,.015),k2*low);}c=mix(c,vec3(g*1.4,.0,.02),clamp(hurt*dot(d,d)*3.2,0.,.85));if(blind>.5)c*=smoothstep(.02,.20,q.x+(h(floor(px/3.))-.5)*.03);if(comic>.5){float l3=dot(c,vec3(.35,.4,.25));float rr=step(.18,c.r-max(c.g,c.b));c=mix(vec3(step(.30,l3)*.97),vec3(.9,.03,.10),rr);}c+=(1.-comic)*(h(px)-.5)*(.03+.07*g*(1.-g));c=floor(c*27.+bay(px)+.5)/27.;gl_FragColor=vec4(mix(c,fade,0.)*1.,1.);}`,{t:{value:null},b:{value:null},r:{value:new T3.Vector2},s:{value:0},hurt:{value:0},ab:{value:0},rage:{value:0},gl:{value:0},fade:{value:V3()},z:{value:null},nr:{value:.06},fr:{value:260},ik:{value:1},low:{value:0},comic:{value:0},blind:{value:0},spd:{value:0},flip:{value:0},mv:{value:new T3.Vector2}})}
 size(w,h){const s=Math.min(w,h),k=Math.max(1,s/(G.lowres||300)),W=Math.round(w/k/2)*2,H=Math.round(h/k/2)*2;this.a.setSize(W,H);this.b.setSize(W>>2,H>>2);this.c.setSize(W>>2,H>>2);G.uni.uRes.value.set(W,H);this.fi.uniforms.r.value.set(W,H);this.br.uniforms.p.value.set(1/W,1/H)}
 pass(m,to){this.q.material=m;this.R.setRenderTarget(to);this.R.render(this.sc,this.cam)}
 render(sc,cam){const R=this.R;R.setRenderTarget(this.a);R.clear();R.render(sc,cam);this.br.uniforms.t.value=this.a.texture;this.pass(this.br,this.b);const d=this.bl.uniforms.d.value;this.bl.uniforms.t.value=this.b.texture;d.set(1.2/this.b.width,0);this.pass(this.bl,this.c);this.bl.uniforms.t.value=this.c.texture;d.set(0,1.0/this.b.height);this.pass(this.bl,this.b);const f=this.fi.uniforms;f.t.value=this.a.texture;f.b.value=this.b.texture;f.z.value=this.a.depthTexture;f.nr.value=cam.near;f.fr.value=cam.far;f.s.value=G.time%97;this.pass(this.fi,null)}}

// a limb cut off a character: same mesh, only the triangles that belong to those bones
const _parts={};function partGeo(k,bones,pivot){const id=k+bones+pivot;if(_parts[id])return _parts[id];const g=A[k].g,ix=g.index.array,bi=g.attributes.bi.array,bw=g.attributes.bw.array,S=new Set(bones),o=[],dom=v=>S.has(bw[v*2]>=bw[v*2+1]?bi[v*2]:bi[v*2+1]);for(let i=0;i<ix.length;i+=3)if(dom(ix[i])&&dom(ix[i+1])&&dom(ix[i+2]))o.push(ix[i],ix[i+1],ix[i+2]);
 const h=A[k].bones[pivot].h,p=g.attributes.position.array.slice();for(let i=0;i<p.length;i+=3){p[i]-=h[0];p[i+1]-=h[1];p[i+2]-=h[2]}const n=new T3.BufferGeometry;n.setAttribute('position',new T3.BufferAttribute(p,3));for(const a of['normal','acol','uv'])n.setAttribute(a,g.attributes[a]);n.setIndex(o);return _parts[id]=n}

// ================================================================ motion
// A clip is a few drawn poses with times. Everything in between is a smooth curve through them, and the springs in
// Rig.solve carry one clip into the next, so she never passes through a neutral pose on the way.
// Limbs are drawn in the body's own space and turn with it. up/fwd/left = +y/+z/+x, angles in degrees, rx+ tips forward.
const CK=['rx','ry','rz','y','sx','sy','sz','cx','cy','cz','hx','hy','fL','fR'],CL=['lL','lR','aL','aR'];
const BASE={rx:0,ry:0,rz:0,y:0,sx:0,sy:0,sz:0,cx:0,cy:0,cz:0,hx:0,hy:0,fL:0,fR:0,lL:[.12,-1,.1,.05,-1,-.1],lR:[-.12,-1,-.05,-.05,-1,-.25],aL:[.4,-.9,.1,.2,-.7,.5],aR:[-.4,-.9,.1,-.2,-.7,.5]};
function clip(keys){let q=BASE;const T=[],V=[];for(const [t,...os] of keys){q=Object.assign({},q,...os);T.push(t);const v=[];for(const k of CK)v.push(q[k]);for(const k of CL)v.push(...q[k]);V.push(v)}const n=T.length,W=CK.length+24,M=V.map((v,i)=>v.map((x,j)=>{if(i===0||i===n-1)return 0;const a=(V[i][j]-V[i-1][j])/(T[i]-T[i-1]),b=(V[i+1][j]-V[i][j])/(T[i+1]-T[i]);
  // no overshoot past a drawn pose unless it keeps going the same way
  return j<14?(a*b<=0?0:2*a*b/(a+b)):(a+b)/2}));return{T,V,M,W}}
const _o=new Float64Array(CK.length+24);
function sample(c,u,o=_o){const T=c.T,n=T.length;u=clamp(u,T[0],T[n-1]);let i=0;while(i<n-2&&u>T[i+1])i++;const h=T[i+1]-T[i],s=(u-T[i])/h,s2=s*s,s3=s2*s,a=2*s3-3*s2+1,b=(s3-2*s2+s)*h,d=-2*s3+3*s2,e=(s3-s2)*h,A_=c.V[i],B_=c.V[i+1],MA=c.M[i],MB=c.M[i+1];for(let j=0;j<c.W;j++)o[j]=a*A_[j]+b*MA[j]+d*B_[j]+e*MB[j];return o}
const _wt=[0,0,0],_wb=[0,0,0];
function lay(r,o,x={}){const tw=r.tw;r.tw=0;const L=(u,l,j)=>{_wt[0]=o[j];_wt[1]=o[j+1];_wt[2]=o[j+2];_wb[0]=o[j+3];_wb[1]=o[j+4];_wb[2]=o[j+5];r.aim(u,..._wt);r.aim(l,..._wb)};
 if(!x.noLegs){L(B.ulL,B.llL,14);L(B.ulR,B.llR,20);r.foot(B.ftL,o[12]);r.foot(B.ftR,o[13])}if(!x.noArms){L(B.uaL,B.laL,26);L(B.uaR,B.laR,32)}
 if(o[10])r.rot(B.head,1,0,0,o[10]);if(o[11])r.rot(B.head,0,1,0,o[11]);if(o[9])r.rot(B.chest,0,0,1,o[9]);if(o[7])r.rot(B.chest,1,0,0,o[7]);if(o[8])r.rot(B.chest,0,1,0,o[8]);if(o[6])r.rot(B.spine,0,0,1,o[6]);if(o[4])r.rot(B.spine,1,0,0,o[4]);if(o[5])r.rot(B.spine,0,1,0,o[5]);
 const m=x.mir||1;if(o[2])r.rot(B.root,0,0,1,o[2]*m);if(o[0])r.rot(B.root,1,0,0,o[0]);if(o[1])r.rot(B.root,0,1,0,o[1]*m);r.off.y+=o[3];r.tw=tw}
// drawn poses, reused all over
const PZ={
 stretch:{lL:[.05,-1,-.04,.03,-1,-.10],lR:[-.05,-1,-.10,-.03,-1,-.16],fL:58,fR:62,aL:[.30,1,.10,.12,1,.05],aR:[-.55,-.75,-.30,-.35,-.9,-.1],sx:-8,cx:-8,hx:-14},
 stretch2:{lL:[.06,-1,.02,.03,-1,-.06],lR:[-.06,-1,-.02,-.03,-1,-.10],fL:55,fR:55,aL:[.75,.55,-.25,.5,.9,-.1],aR:[-.75,.55,-.25,-.5,.9,-.1],sx:-12,cx:-10,hx:-16},
 tuck:{lL:[.16,.42,.92,.05,-.86,-.46],lR:[-.16,.34,.95,-.05,-.90,-.40],fL:40,fR:46,aL:[.50,-.35,.80,-.45,-.80,.35],aR:[-.50,-.35,.80,.45,-.80,.35],sx:34,cx:20,hx:26},
 pike:{lL:[.10,.35,.95,.05,.30,1],lR:[-.10,.30,.95,-.05,.25,1],fL:50,fR:50,aL:[.30,-.1,1,.1,.1,1],aR:[-.30,-.1,1,-.1,.1,1],sx:30,cx:16,hx:10},
 layout:{lL:[.08,-1,-.34,.04,-.95,-.55],lR:[-.08,-1,-.26,-.04,-.95,-.45],fL:62,fR:62,aL:[.95,.55,-.35,.65,.95,-.25],aR:[-.95,.55,-.35,-.65,.95,-.25],sx:-20,cx:-16,hx:-22},
 star:{lL:[1,-.72,.10,1,-.82,-.02],lR:[-1,-.72,-.05,-1,-.82,-.20],fL:50,fR:50,aL:[1,.42,0,1,.62,.10],aR:[-1,.42,0,-1,.62,-.05]},
 split:{lL:[.18,-.10,1,.08,-.30,1],lR:[-.20,-.14,-1,-.08,-.05,-1],fL:40,fR:66,aL:[.9,.15,-.45,.85,.45,-.2],aR:[-.75,.35,.70,-.5,.55,.7],sx:-4,cy:16},
 kick:{lL:[.10,.10,1,.05,.02,1],lR:[-.20,-.25,.55,-.05,-.95,-.55],fL:30,fR:50,aL:[.8,-.2,-.5,.6,.35,.1],aR:[-.6,.2,.6,-.1,.6,.6],sx:-16,cy:-18},
 wrap:{lL:[.05,-1,.05,.02,-1,-.08],lR:[-.05,-1,-.02,-.02,-1,-.12],fL:55,fR:55,aL:[.25,-.35,.75,-.85,.10,.35],aR:[-.25,-.35,.75,.85,-.05,.35],sx:6,cx:6,hx:4},
 dive:{lL:[.10,-1,-.18,.06,-1,-.35],lR:[-.12,-1,-.05,-.06,-.85,-.75],fL:62,fR:62,aL:[.28,1,.20,.12,1,.15],aR:[-.28,1,.20,-.12,1,.15],sx:-10,cx:-8,hx:-26},
 open:{lL:[.24,-.80,.68,.12,-1,.02],lR:[-.22,-.95,-.10,-.12,-.85,-.55],fL:6,fR:30,aL:[1,.35,.25,.75,.75,.35],aR:[-1,.45,-.10,-.75,.80,.20],sx:8,cx:4,hx:4},
 coil:{lL:[.20,-.55,.85,.08,-1,-.35],lR:[-.22,-.62,.62,-.08,-.95,-.55],fL:-6,fR:10,aL:[.55,-.75,-.60,.35,-.9,-.25],aR:[-.55,-.75,-.60,-.35,-.9,-.25],sx:22,cx:14,hx:-18},
 grab:{lL:[.16,-.75,-.70,.05,.35,-1],lR:[-.14,-.95,.10,-.06,-1,-.35],fL:55,fR:50,aL:[.45,-.20,-1,.15,-.35,-1],aR:[-.7,.95,.05,-.35,1,.2],sx:-22,cx:-18,cy:18,hx:-18}};
const TRK=[
 /*0 front tuck*/{c:clip([[0,PZ.coil,{rx:0}],[.13,PZ.stretch2,{rx:16}],[.34,PZ.tuck,{rx:112}],[.62,PZ.tuck,{rx:262}],[.80,PZ.pike,{rx:326}],[1,PZ.open,{rx:360}]])},
 /*1 back layout*/{c:clip([[0,PZ.coil,{rx:0}],[.16,PZ.stretch2,{rx:-22}],[.42,PZ.layout,{rx:-138}],[.68,PZ.layout,{rx:-262}],[.86,PZ.tuck,{rx:-332,sx:14}],[1,PZ.open,{rx:-360}]])},
 /*2 butterfly*/{m:1,c:clip([[0,PZ.coil],[.18,PZ.star,{rz:-30,ry:44,rx:22}],[.50,PZ.star,{rz:-74,ry:182,rx:30}],[.78,PZ.star,{rz:-34,ry:318,rx:14}],[1,PZ.open,{rz:0,ry:360,rx:0}]])},
 /*3 aerial*/{m:1,c:clip([[0,PZ.coil],[.16,PZ.split,{rz:-34}],[.50,PZ.star,{rz:-180}],[.80,PZ.split,{rz:-318}],[1,PZ.open,{rz:-360}]])},
 /*4 cork*/{c:clip([[0,PZ.coil],[.16,PZ.wrap,{ry:110,rx:-16}],[.50,PZ.wrap,{ry:400,rx:-26}],[.80,PZ.stretch,{ry:660,rx:-10}],[1,PZ.open,{ry:720,rx:0}]])},
 /*5 dive and roll under*/{c:clip([[0,PZ.coil],[.18,PZ.dive,{rx:58}],[.50,PZ.dive,{rx:104}],[.74,PZ.tuck,{rx:252}],[1,PZ.open,{rx:360}]])},
 /*6 split leap, round once*/{c:clip([[0,PZ.coil],[.20,PZ.split,{ry:40,rx:-6}],[.52,PZ.split,{ry:170,rx:-4}],[.80,PZ.kick,{ry:310}],[1,PZ.open,{ry:360}]])},
 /*7 double front*/{c:clip([[0,PZ.coil],[.12,PZ.stretch2,{rx:24}],[.28,PZ.tuck,{rx:150}],[.76,PZ.tuck,{rx:590}],[.90,PZ.pike,{rx:684}],[1,PZ.open,{rx:720}]])},
 /*8 heel grab back flip*/{c:clip([[0,PZ.coil],[.20,PZ.grab,{rx:-40}],[.55,PZ.grab,{rx:-190}],[.80,PZ.layout,{rx:-310}],[1,PZ.open,{rx:-360}]])},
 /*9 kick through*/{c:clip([[0,PZ.coil],[.22,PZ.kick,{rx:-24,ry:30}],[.45,PZ.kick,{rx:-60,ry:120}],[.74,PZ.tuck,{rx:-24,ry:290}],[1,PZ.open,{rx:0,ry:360}]])}];
POSE.trick=(r,n,u,mx=0,mz=1)=>{const t=TRK[n]||TRK[0];lay(r,sample(t.c,u),{mir:t.m?(mx<0?-1:1):(mx<-.5?-1:1)})};
POSE.coil=(r)=>lay(r,sample(CO,0));const CO=clip([[0,PZ.coil],[1,PZ.coil]]);
// in the air the pose is read straight off how fast she rises or falls: stretch, hang, open, and arms up when it is a long way down
const AIRS=[
 clip([[0,PZ.stretch,{rx:4}],[.34,PZ.kick,{rx:-8,sx:-8}],[.56,PZ.open],[1,{rx:-10,aL:[.55,1,-.15,.30,1,.10],aR:[-.60,1,-.05,-.35,1,.15],lL:[.18,-.86,.52,.08,-.95,-.30],lR:[-.16,-1,-.10,-.08,-.80,-.65],hx:16,sx:4}]]),
 clip([[0,PZ.stretch2,{rx:2}],[.34,PZ.tuck,{rx:6,sx:16,cx:8,hx:4}],[.56,PZ.open],[1,{rx:-8,aL:[.70,.95,.10,.45,1,.05],aR:[-.50,1,-.15,-.30,1,.15],lL:[.15,-1,-.05,.07,-.85,-.60],lR:[-.20,-.82,.58,-.08,-1,-.20],hx:16,sx:4}]]),
 clip([[0,PZ.stretch,{rx:6,rz:-4}],[.34,PZ.split,{rx:4}],[.56,PZ.open,{sy:10}],[1,{rx:-10,aL:[.60,1,-.10,.40,1,.10],aR:[-.65,.95,.05,-.35,1,.10],lL:[.22,-.78,.62,.10,-1,-.18],lR:[-.18,-1,-.20,-.08,-.80,-.70],hx:14,sy:0}]]),
 clip([[0,PZ.stretch2,{rx:-4}],[.34,PZ.layout,{rx:-4,sx:-12,cx:-8}],[.56,PZ.open,{sy:-10}],[1,{rx:-8,aL:[.62,1,.0,.35,1,.12],aR:[-.62,1,.0,-.35,1,.12],lL:[.16,-.95,.22,.08,-.9,-.5],lR:[-.18,-.88,.45,-.08,-1,-.25],hx:16,sy:0}]])];
const TD=[.56,.66,.60,.62,.62,.72,.62,.74,.72,.62];
const _a=new Float64Array(CK.length+24),vU=vy=>vy>0?lerp(.34,0,clamp(vy/10,0,1)):vy>-5?lerp(.34,.56,-vy/5):lerp(.56,1,clamp((-vy-5)/11,0,1));
POSE.air=(r,vy,st=0,ph=0)=>{const o=sample(AIRS[st&3],vU(vy),_a);if(ph){// a long fall: the legs go on running, the hands catch at the air
  const f=clamp((-vy-9)/8,0,1),s=Math.sin(ph),c=Math.cos(ph);o[16]+=s*.45*f;o[19]+=c*.35*f;o[22]-=s*.45*f;o[25]-=c*.35*f;o[29]+=.22*Math.sin(ph*1.7)*f;o[31]+=.25*Math.cos(ph*1.5)*f;o[35]+=.22*Math.cos(ph*1.6)*f;o[37]+=.25*Math.sin(ph*1.8)*f}lay(r,o)};
POSE.arms=(r,vy,st=0)=>{const o=sample(AIRS[st&3],vU(vy),_a);r.limb(B.uaL,B.laL,[o[26],o[27],o[28]],[o[29],o[30],o[31]]);r.limb(B.uaR,B.laR,[o[32],o[33],o[34]],[o[35],o[36],o[37]])};
// over the shoulder, a hand on the floor going in and one coming out
const ROLL=clip([[0,PZ.open,{rx:20,y:-.12}],[.16,PZ.tuck,{rx:92,aL:[.35,.75,.65,.1,.85,.5],aR:[-.35,.75,.65,-.1,.85,.5],hx:44}],[.42,PZ.tuck,{rx:205,hx:46}],[.68,PZ.tuck,{rx:318}],[.84,PZ.coil,{rx:384,aR:[-.3,-.7,.9,-.1,-1,.35]}],[1,{rx:392,lL:[.12,-.45,.95,.05,-1,-.25],lR:[-.12,-.92,-.42,-.05,-.55,-.95],aL:[.4,-.5,-.95,.3,-.2,-.5],aR:[-.3,-.35,.95,-.05,.3,1],sx:4,cx:2,hx:-22}]]);
const SUP=[B.head,B.haL,B.haR,B.ftL,B.ftR,B.root,B.chest,B.llL,B.llR];
POSE.roll=(r,u)=>{lay(r,sample(ROLL,u));r.sup=SUP};
// a hard drop: one knee, one hand, then up and out of it like a sprinter
const HARD=clip([[0,PZ.open,{sx:18}],[.14,{rx:34,sx:26,cx:10,hx:-34,cy:-22,lL:[.34,.50,.85,.12,-.83,.50],lR:[-.34,-.80,.60,-.18,-.68,-.76],fL:-30,fR:60,aR:[-.26,-.55,.85,-.08,-.62,.80],aL:[.85,.35,-.75,.6,.8,-.35]}],[.46,{rx:32,hx:-40}],[.66,{rx:40,sx:14,cy:0,lL:[.16,-.55,.85,.06,-1,-.30],lR:[-.14,-.90,-.45,-.06,-.65,-.85],aR:[-.30,-.85,.65,-.05,-.75,.75],aL:[.35,-.55,-.85,.25,-.2,-.6],hx:-30}],[1,{rx:14,sx:6,cx:2,hx:-8,lL:[.12,-1,.1,.05,-1,-.15],lR:[-.12,-1,-.1,-.05,-.9,-.45],aL:[.4,-.9,.1,.2,-.7,.5],aR:[-.4,-.9,.1,-.2,-.7,.5],fR:20}]]);
POSE.hard=(r,u)=>{lay(r,sample(HARD,u));r.sup=[B.ftL,B.ftR,B.haR,B.llR]};
// ---------------------------------------------------------------- rails
// low and sideways, arms never still: one goes up when the other goes down
POSE.grind=(r,t,b=0)=>{const th=t*4.6,s=Math.sin(th),c=Math.cos(th),e=Math.exp(-t*5.5),s2=Math.sin(t*9.7),dn=-.30-.34*e-.035*s2;r.off.y=dn*.35;
 const k=.38-.10*e;r.aim(B.ulL,.50,-k*1.0,.58);r.aim(B.llL,.34,-1,-.42);r.aim(B.ulR,-.52,-k*.95,.60);r.aim(B.llR,-.30,-1,-.46);r.foot(B.ftL,8,18);r.foot(B.ftR,8,-18);
 r.limb(B.uaL,B.laL,[.95,.10+.50*s,.30*c],[.90,.30+.45*s,.35+.25*c]);r.limb(B.uaR,B.laR,[-.95,.10-.50*s,-.30*c+.1],[-.90,.30-.45*s,.35-.25*c]);
 r.rot(B.head,1,0,0,-30);r.rot(B.head,0,1,0,-34);r.rot(B.chest,0,0,1,-7*s);r.rot(B.spine,1,0,0,26+16*e);r.rot(B.spine,0,1,0,-40);r.rot(B.root,0,0,1,b+6*s);r.rot(B.root,1,0,0,16+8*e);r.rot(B.root,0,1,0,72)};
// things to do on a rail when there is nobody to shoot
const CR_={rx:18,ry:72,lL:[.50,-.62,.58,.34,-1,-.42],lR:[-.52,-.60,.60,-.30,-1,-.46],fL:8,fR:8,sx:24,cx:6,hx:-20,aL:[.95,.2,.2,.85,.5,.4],aR:[-.95,.0,-.1,-.85,.2,.3]};
const HS={aL:[.24,1,.10,.12,1,.12],aR:[-.24,1,.10,-.12,1,.12],sx:-6,cx:-6,hx:-34,fL:60,fR:60};
const RTK=[
 /*handstand, legs scissor, roll out*/{d:1.25,c:clip([[0,CR_],[.16,PZ.coil,HS,{rx:88,ry:10,lL:[.12,-.70,-.80,.05,-.6,-.9],lR:[-.12,-.35,.95,-.05,-.8,.5]}],[.34,PZ.stretch2,HS,{rx:176,ry:0,lL:[.15,-1,-.55,.05,-1,-.35],lR:[-.15,-1,.55,-.05,-1,.35]}],[.52,HS,{rx:186,ry:0,lL:[.15,-1,.50,.05,-1,.30],lR:[-.15,-1,-.50,-.05,-1,-.30]}],[.70,PZ.tuck,{rx:268,ry:0,aL:[.35,.8,.5,.1,.9,.4],aR:[-.35,.8,.5,-.1,.9,.4]}],[.84,PZ.tuck,{rx:338,ry:20}],[1,CR_,{rx:378,ry:72}]])},
 /*low spin on one leg*/{d:.85,c:clip([[0,CR_],[.22,CR_,{ry:150,rx:14,y:-.05,lR:[-.2,.02,1,-.1,.0,1],lL:[.25,-.35,.9,.1,-1,-.5]}],[.60,{ry:330,rx:10}],[1,CR_,{ry:432}]])},
 /*back handspring*/{d:1.0,c:clip([[0,CR_],[.18,PZ.coil,{ry:180,rx:0}],[.40,PZ.layout,HS,{ry:180,rx:-110,sx:-26,cx:-20}],[.58,PZ.split,HS,{ry:180,rx:-190}],[.80,PZ.pike,{ry:180,rx:-300}],[1,CR_,{ry:432,rx:-342}]])},
 /*sit back, hand down, look behind*/{d:1.3,c:clip([[0,CR_],[.25,{rx:-26,ry:60,lL:[.35,-.1,1,.2,-.55,.9],lR:[-.45,-.25,.75,-.2,-1,-.5],aR:[-.5,-.75,-.7,-.3,-1,-.4],aL:[.8,.55,.3,.6,.9,.3],sx:-6,cx:-4,hx:-8,hy:50}],[.70,{rx:-24,ry:64,aL:[.9,.7,-.1,.7,1,0],hy:62}],[1,CR_]])},
 /*hop and kick*/{d:.8,c:clip([[0,CR_],[.16,CR_,{y:-.10,rx:26}],[.45,PZ.kick,{ry:200,y:.55,rx:-8}],[.72,PZ.tuck,{ry:380,y:.35,rx:0}],[1,CR_,{ry:432,y:0}]])}];
POSE.railTrick=(r,n,u)=>{lay(r,sample(RTK[n].c,u));r.sup=SUP};
// hooked under the wire by the blade: she trails, swings through, and hangs there with one leg out
const HANG=clip([[0,{lL:[.20,-1,-.20,.12,-.75,-.75],lR:[-.16,-1,-.05,-.08,-.60,-.95],fL:60,fR:62,aL:[.85,-.10,.55,.65,.35,.75],sx:-14,cx:-12,hx:-10,cz:8}],[.5,{lL:[.26,-.80,.62,.14,-1,.05],lR:[-.18,-1,.05,-.08,-.80,-.70],aL:[1,.10,.25,.95,.25,.45],fL:30,fR:55,sx:-4,cx:-6,cz:10}],[1,{lL:[.40,-.35,1,.22,-.45,1],lR:[-.22,-.72,.70,-.08,-1,-.35],aL:[1,.15,.10,1,.10,.35],fL:18,fR:40,sx:10,cx:0,cz:12}]]);
POSE.hang=(r,t,ph=-14,b=0)=>{const o=sample(HANG,clamp(.5-ph/70,0,1),_a);lay(r,o);r.tw=0;r.limb(B.uaR,B.laR,[-.14,1,.02],[-.02,1,.04]);r.rot(B.head,1,0,0,ph*.6);r.rot(B.root,0,0,1,b*.7+3*Math.sin(t*2.3));r.rot(B.root,1,0,0,ph);r.rot(B.root,0,1,0,10*Math.sin(t*1.3));r.hook=1};
// ---------------------------------------------------------------- on foot
const SKID=clip([[0,{rx:-20,sx:8,cx:6,hx:8,cy:-24,sy:-14,lL:[.18,-.80,.85,.10,-.90,.55],lR:[-.30,-.90,.10,-.14,-.90,-.62],fL:-26,fR:18,aL:[.9,.2,.4,.8,.45,.5],aR:[-.75,-.15,-.75,-.75,.05,-.5]}],[.6,{rx:-8,sx:16,cy:-8,sy:-4,lL:[.24,-.85,.55,.12,-1,-.05],lR:[-.28,-.90,.15,-.12,-.95,-.45],fL:-8,aL:[.65,-.55,.3,.45,-.3,.6],aR:[-.6,-.6,-.4,-.5,-.45,.2]}],[1,{rx:2,sx:4,cx:2,cy:6,sy:0,lL:[.22,-1,.2,.05,-1,-.15],lR:[-.22,-1,-.1,-.1,-1,-.28],fL:0,fR:0,aL:[.35,-1,0,.1,-.7,.5],aR:[-.35,-1,0,-.1,-.8,.35]}]]);
POSE.skid=(r,u)=>lay(r,sample(SKID,u));
// little things she does when nobody is looking
const ST0={lL:[.26,-1,.24,.05,-1,-.16],lR:[-.22,-1,-.14,-.12,-1,-.30],ry:-14,rz:3.5,sz:-5,cy:10,hy:8,aL:[.30,-1,-.02,.08,-.7,.5],aR:[-.26,-1,.02,-.05,-.85,.35]};
const FID=[{d:1.9,c:clip([[0,ST0],[.22,{hx:10,hy:-30,cz:-6,aL:[.45,.55,.45,-.55,.75,-.05]}],[.48,{hx:4,hy:36,hz:0,cz:8,sz:2}],[.70,{hx:-12,hy:0,cz:0,aL:[.6,-.2,.5,.1,.5,.7]}],[1,ST0]])},
 {d:2.4,c:clip([[0,ST0],[.20,{rz:-5,sz:7,ry:10,cy:-26,hy:-40,aR:[-.45,-.75,-.45,.0,-.75,.55],aL:[.45,-.8,-.25,-.2,-.55,.65]}],[.70,{hy:-52,hx:6}],[1,ST0]])},
 {d:1.7,c:clip([[0,ST0],[.25,{cx:-14,sx:-8,hx:-18,aL:[1,.35,-.45,.55,1,-.35],aR:[-1,.35,-.45,-.55,1,-.35]}],[.55,{cx:-18,sx:-12,hx:-26,aL:[.7,.95,-.4,-.5,.6,-.6],aR:[-.7,.95,-.4,.5,.6,-.6]}],[1,ST0]])},
 {d:1.5,c:clip([[0,ST0],[.18,{aR:[-.55,-.35,.75,.35,.35,.8]}],[.42,{aR:[-.65,.35,.6,-.35,.95,.3],hy:-20,hx:-12}],[.70,{aR:[-.55,-.45,.75,.25,.15,.95],hy:6,hx:8}],[1,ST0]])}];
POSE.fidget=(r,n,u)=>lay(r,sample(FID[n].c,u));
// the legs of somebody who means it: step in, sink, and stay there
POSE.lunge=(r,s,u)=>{const e=sst(clamp(u/.30,0,1)),a=s>0?[B.ulL,B.llL,B.ftL,B.ulR,B.llR,B.ftR]:[B.ulR,B.llR,B.ftR,B.ulL,B.llL,B.ftL],m=s>0?1:-1;r.aim(a[0],.20*m,lerp(-.95,-.58,e),lerp(.2,.92,e));r.aim(a[1],.08*m,-1,lerp(-.25,-.08,e));r.foot(a[2],0,8*m);r.aim(a[3],-.30*m,lerp(-.95,-.78,e),lerp(-.1,-.78,e));r.aim(a[4],-.14*m,-.72,lerp(-.4,-.92,e));r.foot(a[5],lerp(5,52,e))};
POSE.dash=(r,mx,mz,u=.5)=>{const b=mz<-.5;r.aim(B.ulL,.14,b?-.55:-.10,1);r.aim(B.llL,.06,-.75,b?.35:-.75);r.aim(B.ulR,-.16,-.82,b?.50:-.62);r.aim(B.llR,-.08,b?-1:-.35,b?-.30:-1);r.foot(B.ftL,40);r.foot(B.ftR,62);r.limb(B.uaL,B.laL,[.55,-.35,-.85],[.45,-.15,-1]);r.limb(B.uaR,B.laR,[-.45,.10,.95],[-.15,.45,.85]);r.rot(B.head,1,0,0,b?20:-34);r.rot(B.chest,0,1,0,18);r.rot(B.spine,mz,0,-mx,-8);r.rot(B.root,mz,0,-mx,54)};
POSE.slide=(r,t=0)=>{r.aim(B.ulL,.12,-.12,1);r.aim(B.llL,.05,-.22,1);r.aim(B.ulR,-.42,.42,.85);r.aim(B.llR,.10,-.95,.10);r.foot(B.ftL,-32);r.foot(B.ftR,18);r.limb(B.uaR,B.laR,[-.42,-.80,-.55],[-.22,-1,-.35]);r.limb(B.uaL,B.laL,[.80,.30,.35],[.55,.80,.30]);r.rot(B.head,1,0,0,22);r.rot(B.chest,1,0,0,20);r.rot(B.chest,0,1,0,18+4*Math.sin(t*9));r.rot(B.root,0,0,1,7+3*Math.sin(t*7));r.rot(B.root,1,0,0,-46);r.rot(B.root,0,1,0,-20);r.sup=[B.root,B.ftL,B.ftR,B.haR]};
POSE.climb=(r,ph)=>{const s=Math.sin(ph),c=Math.cos(ph);POSE.legs(r,ph,0,.8,60,104);r.limb(B.uaL,B.laL,[.30,.55+.45*s,.75],[.05,.9+.2*s,.45]);r.limb(B.uaR,B.laR,[-.30,.55-.45*s,.75],[-.05,.9-.2*s,.45]);r.rot(B.head,1,0,0,-24);r.rot(B.chest,0,0,1,7*s);r.rot(B.root,1,0,0,-14)};
// one hand drags along the bricks, the other pumps. q: which side the wall is on, 1 left
POSE.wall=(r,ph,q,mz,sp=14)=>{POSE.gait(r,ph,sp,0,mz>=0?1:-1,{arms:0,roll:34*q,lean:-6,amp:.7});r.off.x-=.10*q;const s=Math.sin(ph),A_=q>0?[B.uaL,B.laL,1]:[B.uaR,B.laR,-1],O=q>0?[B.uaR,B.laR,-1]:[B.uaL,B.laL,1];r.limb(A_[0],A_[1],[.92*A_[2],.42,.35+.12*s],[1.0*A_[2],.75,.15]);r.limb(O[0],O[1],[.55*O[2],-.45,.7*s],[.35*O[2],.15,.7+.3*s]);r.rot(B.chest,0,0,1,-10*q)};
// stand in two places at once: w of the second pose over the first
Rig.prototype.blend=function(w,f){if(w<=.001)return;const Q=this._bq||(this._bq=this.q.map(()=>new T3.Quaternion)),oy=this.off.y,ox=this.off.x,oz=this.off.z,sp=this.sup;for(let i=0;i<17;i++){Q[i].copy(this.q[i]);this.q[i].identity()}this.off.set(0,0,0);f(this);if(w<1){for(let i=0;i<17;i++)this.q[i].slerp(Q[i],1-w);this.off.set(lerp(ox,this.off.x,w),lerp(oy,this.off.y,w),lerp(oz,this.off.z,w));if(w<.5)this.sup=sp}};
// a shove the springs have to swallow: bullets, blows, recoil. x,y,z is the direction in her own space
Rig.prototype.jolt=function(x,y,z,a,list=JB){for(const [b,k] of list){const o=b*3;this.w[o]+=(y*0+z)*a*k;this.w[o+1]+=rnd(-.3,.3)*a*k;this.w[o+2]+=-x*a*k}};
const JB=[[B.chest,1],[B.spine,.8],[B.head,1.5],[B.uaL,1],[B.uaR,1],[B.neck,1]],JA=[[B.uaR,-1],[B.laR,-1.3],[B.chest,-.35],[B.head,-.25]];
// ================================================================ on foot: a real gait
// Each gait is four drawn poses for half a cycle (contact, down, passing, up), mirrored for the other half, plus the path one
// foot takes through the air. They are blended by speed. Phase 0 is the left foot landing, half a turn later the right one.
// d: how much of the cycle a foot stays down, C: how far the body travels over it meanwhile. Cadence follows from the two, so a planted foot cannot slide.
const mirO=(o,r=o)=>{const t=mirO.t||(mirO.t=new Float64Array(38));for(let i=0;i<38;i++)t[i]=o[i];for(const i of[1,2,5,6,8,9,11])t[i]=-t[i];t[12]=o[13];t[13]=o[12];for(const [a,b] of[[14,20],[26,32]])for(let j=0;j<6;j++){const s=j%3?1:-1;t[a+j]=o[b+j]*s;t[b+j]=o[a+j]*s}for(let i=0;i<38;i++)r[i]=t[i];return r};
const gkeys=K=>{const T=[],V=[];const one=(t,k)=>{const q=Object.assign({},BASE,k),v=[];for(const c of CK)v.push(q[c]);for(const c of CL)v.push(...q[c]);T.push(t);V.push(v)};
 for(const [t,k] of K)one(t,k);const n=K.length;for(let i=0;i<n;i++){const v=mirO(V[i],[]);v[12]=-V[i][12];v[13]=0;T.push(T[i]+.5);V.push(v)}
 const N=T.length,M=V.map((v,i)=>{const a=(i+N-1)%N,b=(i+1)%N,ta=T[i]-T[a]+(i?0:1),tb=T[b]-T[i]+(i===N-1?1:0);return v.map((x,j)=>((x-V[a][j])/ta*tb+(V[b][j]-x)/tb*ta)/(ta+tb))});return{T,V,M,N}};
function gsample(c,u,o){u-=Math.floor(u);let i=c.N-1;while(i>0&&u<c.T[i])i--;const b=(i+1)%c.N,h=(b?c.T[b]:1)-c.T[i],s=(u-c.T[i])/h,s2=s*s,s3=s2*s,k0=2*s3-3*s2+1,k1=(s3-2*s2+s)*h,k2=3*s2-2*s3,k3=(s3-s2)*h,A_=c.V[i],B_=c.V[b],P_=c.M[i],Q_=c.M[b];for(let j=0;j<38;j++)o[j]=k0*A_[j]+k1*P_[j]+k2*B_[j]+k3*Q_[j];return o}
// fL carries the sway of the hips here. sw: [when, how far along, ankle height, toe pitch]. st: toe pitch while it is down
const GT=[
 {v:1.5,ln:1,w:.012,sw:[[.10,.37,44],[.46,.315,20],[.86,.285,-6],[1.03,.262,-15]],st:[-15,0,3,32],b:gkeys([
  [0,{y:-.046,fL:.004,ry:-15,rz:1,sy:12,cy:13,sz:-1,cz:-1,sx:-4,cx:-4,hx:6,aL:[.30,-1,-.56,.17,-1,-.22],aR:[-.26,-1,.36,.02,-.84,.60]}],
  [.10,{y:-.056,fL:.022,ry:-11,rz:6,sy:9,cy:10,sz:-4,cz:-4,sx:-3,cx:-4,hx:6,aL:[.31,-1,-.50,.17,-1,-.14],aR:[-.27,-1,.31,.01,-.86,.55]}],
  [.25,{y:-.024,fL:.040,ry:0,rz:9,sy:1,cy:0,sz:-6,cz:-6,sx:-4,cx:-4,hx:5,aL:[.35,-1,-.08,.20,-1,.18],aR:[-.34,-1,-.03,-.16,-1,.22]}],
  [.39,{y:-.028,fL:.026,ry:10,rz:5,sy:-8,cy:-8,sz:-3,cz:-3,sx:-4,cx:-4,hx:5,aL:[.30,-1,.22,.07,-.93,.45],aR:[-.33,-1,-.40,-.19,-1,-.05]}]])},
 {v:4.6,ln:7,w:.030,sw:[[.03,.46,50],[.42,.44,34],[.84,.38,10],[1.07,.30,-3]],st:[-5,2,6,34],b:gkeys([
  [0,{y:-.060,fL:0,ry:-13,rz:1,sy:11,cy:11,sz:-1,cz:-1,sx:0,cx:-2,hx:5,aL:[.38,-.90,-.62,.16,-.95,.05],aR:[-.28,-.90,.48,.20,-.05,.95]}],
  [.14,{y:-.105,fL:.024,ry:-6,rz:6,sy:6,cy:6,sz:-4,cz:-4,sx:3,cx:-1,hx:4,aL:[.38,-1,-.36,.10,-.8,.5],aR:[-.31,-.96,.32,.14,-.2,.95]}],
  [.29,{y:-.052,fL:.018,ry:6,rz:5,sy:-5,cy:-5,sz:-3,cz:-3,sx:1,cx:-2,hx:5,aL:[.36,-1,.04,.02,-.5,.9],aR:[-.37,-1,-.04,.0,-.55,.85]}],
  [.41,{y:-.022,fL:0,ry:11,rz:1,sy:-9,cy:-9,sz:-1,cz:-1,sx:0,cx:-2,hx:5,aL:[.31,-.94,.34,-.12,-.15,1],aR:[-.40,-.92,-.44,-.12,-.88,.3]}]])},
 {v:9.2,ln:13,w:.030,sw:[[-.02,.55,58],[.36,.58,46],[.81,.52,22],[1.09,.35,4]],st:[0,2,8,36],b:gkeys([
  [0,{y:-.066,fL:0,ry:-16,rz:2,sy:13,cy:13,sz:-2,cz:-1,sx:1,cx:-3,hx:5,aL:[.42,-.74,-.82,.15,-.92,.18],aR:[-.24,-.76,.66,.34,.42,.90]}],
  [.11,{y:-.124,fL:.020,ry:-7,rz:7,sy:6,cy:7,sz:-5,cz:-4,sx:5,cx:-1,hx:4,aL:[.40,-.94,-.50,.10,-.72,.62],aR:[-.30,-.90,.46,.26,.16,1]}],
  [.23,{y:-.082,fL:.012,ry:8,rz:5,sy:-6,cy:-7,sz:-3,cz:-3,sx:2,cx:-3,hx:5,aL:[.36,-1,.06,-.03,-.30,1],aR:[-.38,-1,-.04,.03,-.42,.92]}],
  [.37,{y:-.014,fL:0,ry:15,rz:0,sy:-12,cy:-12,sz:0,cz:0,sx:0,cx:-3,hx:5,aL:[.29,-.86,.50,-.24,.18,1],aR:[-.41,-.82,-.62,-.12,-.86,.40]}]])},
 {v:13.6,ln:25,w:.034,sw:[[-.05,.62,64],[.34,.70,56],[.80,.66,32],[1.12,.42,8]],st:[4,5,13,39],b:gkeys([
  [0,{y:-.075,fL:0,ry:-19,rz:3,sy:15,cy:16,sz:-2,cz:-2,sx:5,cx:-1,hx:4,aL:[.46,-.40,-1,.12,-1,.02],aR:[-.18,-.42,.95,.36,.95,.52]}],
  [.10,{y:-.130,fL:.015,ry:-8,rz:8,sy:7,cy:8,sz:-5,cz:-5,sx:9,cx:1,hx:3,aL:[.42,-.76,-.72,.06,-.82,.56],aR:[-.24,-.66,.76,.32,.74,.76]}],
  [.21,{y:-.092,fL:.010,ry:10,rz:6,sy:-8,cy:-9,sz:-3,cz:-3,sx:5,cx:-1,hx:4,aL:[.34,-1,.06,-.05,-.12,1],aR:[-.36,-1,-.02,.06,-.10,1]}],
  [.36,{y:.018,fL:0,ry:18,rz:0,sy:-14,cy:-15,sz:0,cz:0,sx:2,cx:-2,hx:4,aL:[.23,-.64,.80,-.32,.66,.82],aR:[-.44,-.56,-.86,-.12,-.94,.26]}]])}];
const DC=[[0,.68,.36],[.7,.64,.56],[1.6,.60,.80],[3,.47,.86],[4.8,.33,.88],[9.2,.218,.91],[13.6,.198,.95],[20,.18,.98]];
const _g={d:0,C:0,i:0,k:0};function gaitAt(sp){let i=0;while(i<DC.length-2&&sp>DC[i+1][0])i++;const a=DC[i],b=DC[i+1],t=clamp((sp-a[0])/(b[0]-a[0]),0,1);_g.d=lerp(a[1],b[1],t);_g.C=lerp(a[2],b[2],t);let j=0;while(j<2&&sp>GT[j+1].v)j++;_g.i=j;_g.k=sst(clamp((sp-GT[j].v)/(GT[j+1].v-GT[j].v),0,1));return _g}
// how fast the phase turns (radians a second) at this speed, for legs this long
const gaitW=(sp,u=1)=>{const g=gaitAt(sp/u);return 6.2832*g.d*(sp/u)/g.C};
// where one foot is at phase u: x along the way she goes, y ankle height, p toe pitch, s 1 when it is down
const _fp={x:0,y:0,p:0,s:0,c:0},_sx=[0,0,0,0,0,0],_sy=[0,0,0,0,0,0],_sp=[0,0,0,0,0,0],_sT=[0,.20,.45,.70,.88,1];
function soleY(S,p){const a=p*D2R,s=Math.sin(a),c=Math.cos(a),hy=S.h.y*c-S.h.z*s,by=S.b.y*c-S.b.z*s;return Math.min(hy,by)}
// the ankle seen from the spot under the ball of the foot, for a sole that rests on the floor with this much pitch
function overSole(S,p,o){const a=p*D2R,s=Math.sin(a),c=Math.cos(a);if(p<0){o.r=-(S.b.z-S.h.z)-(S.h.y*s+S.h.z*c);o.y=-(S.h.y*c-S.h.z*s)}else{o.r=-(S.b.y*s+S.b.z*c);o.y=-(S.b.y*c-S.b.z*s)}return o}
const ST_B=[20,11,6,12];// backing up: toes first
function footAt(r,g,u,bw,o=_fp){const S=r.sole[0],A_=GT[g.i],B_=GT[g.i+1],k=g.k,U=r.U,zf=g.C*.51*U,C=g.C*U;u-=Math.floor(u);
 const stp=t=>{const a=t<.2?0:t<.55?1:2,T=[0,.2,.55,1],q=sst((t-T[a])/(T[a+1]-T[a])),f=(P_,j)=>lerp(P_.st[j],ST_B[j],bw);return lerp(lerp(f(A_,a),f(A_,a+1),q),lerp(f(B_,a),f(B_,a+1),q),k)};
 if(u<g.d){const t=u/g.d;o.p=stp(t);overSole(S,o.p,o);o.x=zf-C*t;o.s=1;o.c=t;return o}
 const t=(u-g.d)/(1-g.d);o.s=0;o.c=t;const x0=zf-C,x1=zf,f0=-soleY(S,0);_sp[0]=stp(1);overSole(S,_sp[0],o);_sy[0]=o.y;_sp[5]=stp(0);overSole(S,_sp[5],o);_sy[5]=o.y;_sx[0]=x0;_sx[5]=x1;
 for(let i=0;i<4;i++){const a=A_.sw[i],b=B_.sw[i];_sx[i+1]=x0+(x1-x0)*lerp(lerp(a[0],b[0],k),SW_B[i],bw);_sy[i+1]=f0+(lerp(a[1],b[1],k)-.214)*U*(1-bw*.42);_sp[i+1]=lerp(lerp(a[2],b[2],k),SP_B[i],bw)}
 let i=4;while(i>0&&t<_sT[i])i--;const h=_sT[i+1]-_sT[i],s=(t-_sT[i])/h,s2=s*s,s3=s2*s,k0=2*s3-3*s2+1,k1=(s3-2*s2+s)*h,k2=3*s2-2*s3,k3=(s3-s2)*h,vs=-C/g.d*(1-g.d);
 const tg=(a,j,e)=>j===0||j===5?e:((a[j]-a[j-1])/(_sT[j]-_sT[j-1])*(_sT[j+1]-_sT[j])+(a[j+1]-a[j])/(_sT[j+1]-_sT[j])*(_sT[j]-_sT[j-1]))/(_sT[j+1]-_sT[j-1]);
 const ev=(a,e0,e1)=>k0*a[i]+k1*tg(a,i,e0)+k2*a[i+1]+k3*tg(a,i+1,e1);o.x=ev(_sx,vs*.8,vs*.85);const y=ev(_sy,(_sy[1]-_sy[0])/.2*.9,(_sy[5]-_sy[4])/.12*.7);o.p=ev(_sp,60*(1-bw),0);overSole(S,o.p,o);o.y=Math.max(y,o.y+.045*U*Math.sin(Math.PI*clamp(t*1.15,0,1)));return o}
const SW_B=[.08,.46,.84,1.02],SP_B=[26,22,20,21];
// two-bone leg: hip to ankle, knee toward the pole. which: q for the drawn pose, c for the body as it stands
const _lh=V3(),_ld=V3(),_lp=V3(),_lk=V3(),_l1=V3();
function legTo(r,Q,f,H,A_,pole){const u=f?B.ulR:B.ulL,l=u+1,a=r.len[u],b=r.len[l];_ld.subVectors(A_,H);let d=_ld.length();const mx=(a+b)*.9985;if(d>mx)d=mx;const mn=(a+b)*.32;if(d<mn)d=mn;_ld.normalize();_lp.copy(pole).addScaledVector(_ld,-pole.dot(_ld)).normalize();const ca=clamp((a*a+d*d-b*b)/(2*a*d),-1,1),sa=Math.sqrt(1-ca*ca);_l1.copy(_ld).multiplyScalar(ca).addScaledVector(_lp,sa);
 _lk.copy(H).addScaledVector(_l1,a);_v2.copy(r.rd[u]).applyQuaternion(Q[u]);_q.setFromUnitVectors(_v2,_l1);Q[u].premultiply(_q);Q[l].premultiply(_q);_lh.copy(H).addScaledVector(_ld,d).sub(_lk).normalize();_v2.copy(r.rd[l]).applyQuaternion(Q[l]);_q.setFromUnitVectors(_v2,_lh);Q[l].premultiply(_q);return d}
const _h=V3(),_an=V3(),_po=V3(),_go=new Float64Array(38),_gp=new Float64Array(38),_hq=new T3.Quaternion;
// the whole body on the move. mx,mz: way she goes in her own space. x.arms 0 leaves the arms alone, x.lean adds forward lean, x.bank leans into a turn, x.look turns the head
POSE.gait=(r,ph,sp,mx,mz,x={})=>{const U=r.U*(x.sc||1),g=gaitAt(sp/U),i=g.i,k=g.k,u=ph/6.2832,o=gsample(GT[i].b,u,_go),q=gsample(GT[i+1].b,u,_gp);for(let j=0;j<38;j++)o[j]=lerp(o[j],q[j],k);
 const bw=sst(clamp(.35-mz,0,1)),tw=mz<0?Math.max(-1,mz*1.4):Math.min(1,mz*1.4),am=x.amp??1;o[1]*=tw*am;o[5]*=tw*am;o[8]*=tw*am;o[2]*=am;o[6]*=am;o[9]*=am;const sx_=o[12]*r.U*am,ln=lerp(GT[i].ln,GT[i+1].ln,k)*(1-bw*.55)+(x.lean||0);o[3]*=r.U;o[12]=o[13]=0;lay(r,o,{noLegs:1,noArms:x.arms===0});r.off.x+=sx_;
 r.rot(B.root,mz,0,-mx,ln);if(x.roll){r.rot(B.root,0,0,1,x.roll);x.wall=1}if(x.bank)r.rot(B.root,0,0,1,-x.bank);
 // the head stays level while everything under it works
 _hq.setFromAxisAngle(_v.set(1,0,0),((x.hx??o[10])+ln*.22)*D2R);if(x.look)_hq.premultiply(_q2.setFromAxisAngle(UP,x.look*D2R));r.q[B.head].slerp(_hq,.82);r.q[B.neck].slerp(_hq,.42);
 POSE.stride(r,g,u,mx,mz,bw,x);r.gait=1;r.ff=1;r.fa=.9};
// legs only. x.wall runs them in the plane of the tilted body instead of on the floor
POSE.stride=(r,g,u,mx,mz,bw,x={})=>{const w=lerp(GT[g.i].w,GT[g.i+1].w,g.k)*r.U,gy=r.lo,sg=mz<-.2?-1:1,ya=Math.atan2(mx*sg,Math.max(.15,mz*sg)),fy=clamp(ya,-.7,.7)*(.75);
 for(let f=0;f<2;f++){const s=f?-1:1,ul=f?B.ulR:B.ulL,p=footAt(r,g,u+f*.5,bw,_fp),px=mz*sg*s*w+s*Math.abs(mx)*.07*r.U,pz=-mx*sg*s*w;
  _h.copy(r.h[ul]).sub(r.h[0]);if(x.wall)_h.applyQuaternion(_hq.identity());else _h.applyQuaternion(r.q[0]);_h.add(r.h[0]).add(r.off);if(!x.wall)_h.y+=clamp(r.yo*r.U-r.py+(r.gr?r.drop+r.lo:0),-.62*r.U,.1);
  _an.set(px+mx*p.x+Math.sin(fy)*p.r,gy+p.y,pz+mz*p.x+Math.cos(fy)*p.r);{const mxy=_h.y-.36*r.U;if(_an.y>mxy)_an.y=mxy+(_an.y-mxy)*.25}_po.set(s*(.10+.10*Math.abs(mx))+Math.sin(fy)*.8,.0,1);
  if(x.wall){_an.sub(_h).applyQuaternion(r.q[0]);_h.set(0,0,0);_po.applyQuaternion(r.q[0])}
  r.q[ul].copy(r.q[0]);r.q[ul+1].copy(r.q[0]);legTo(r,r.q,f,_h,_an,_po);r.foot(ul+2,p.p,fy/D2R+s*3);if(x.wall)r.q[ul+2].premultiply(r.q[0]);r.st[f]=p.s;r.sc_[f]=p.c}};
// the point in the cycle that looks most like how she stands and moves right now
function matchPh(r,sp,mx,mz,sc=1){const g=gaitAt(sp/(r.U*sc)),bw=sst(clamp(.35-mz,0,1));let b=0,bd=1e9;const w=6.2832*g.d/g.C*sp/6.2832;for(let i=0;i<24;i++){let c=0;for(let f=0;f<2;f++){const q=f?B.ftR:B.ftL,p=footAt(r,g,i/24+f*.5,bw),X=p.x+(mz<-.2?-p.r:p.r),Y=p.y;const p2=footAt(r,g,i/24+f*.5+.02,bw),vx=(p2.x+(mz<-.2?-p2.r:p2.r)-X)/.02*w,vy=(p2.y-Y)/.02*w,a=r.p[q],al=a.x*mx+a.z*mz,vl=r.fv[f*3]*mx+r.fv[f*3+2]*mz;c+=(al-X)**2+(a.y-Y)**2+.0012*((vl-vx)**2+(r.fv[f*3+1]-vy)**2)}if(c<bd){bd=c;b=i}}return b/24*6.2832}
// arms that belong to the chest: they swing with it
const _qt=new T3.Quaternion,_ta=[0,0,0],_tb=[0,0,0];
Rig.prototype.limbC=function(u,l,a,b,w=.8){_qt.identity().slerp(this.q[B.chest],w);_t1.set(...a).applyQuaternion(_qt);_t2.set(...b).applyQuaternion(_qt);const tw=this.tw;this.tw=0;this.aim(u,_t1.x,_t1.y,_t1.z);this.aim(l,_t2.x,_t2.y,_t2.z);this.tw=tw};
// a long gun carried across the body on the run
POSE.carry=(r,ph,run)=>{const c=Math.cos(ph)*(.05+.09*run),s=Math.sin(2*ph)*.05*run;r.limbC(B.uaR,B.laR,[-.46,-.85,-.10-.12*run+c],[.34,.08+s,.88]);r.limbC(B.uaL,B.laL,[.36,-.66,.44+c],[-.58,.40+s,.48])};
// ---------------------------------------------------------------- jumping
// The foot she is standing on pushes, the other knee drives. m 1: the left knee leads. Then she hangs, and the leading leg reaches for the floor
const LP={
 go:{rx:12,ry:-8,cy:16,sy:6,sx:-8,cx:-8,hx:-8,lL:[.12,.12,1,.05,-1,-.30],lR:[-.08,-1,-.34,-.04,-.95,-.46],fL:26,fR:46,aL:[.42,-.60,-.95,.30,-.95,-.20],aR:[-.32,.62,.92,.02,1,.42]},
 up:{rx:8,ry:-10,cy:14,sy:6,sx:-10,cx:-8,hx:-6,lL:[.14,.10,1,.06,-1,-.38],lR:[-.12,-1,-.52,-.06,-.62,-.95],fL:34,fR:56,aL:[.85,-.20,-.70,.65,-.25,-.55],aR:[-.55,.70,.62,-.12,1,.30]},
 stag:{rx:6,ry:-12,cy:14,sx:-6,cx:-4,hx:0,lL:[.16,-.06,1,.06,-.92,-.42],lR:[-.16,-.72,-.80,-.06,-.10,-1],fL:36,fR:58,aL:[.95,.18,-.45,.80,.42,-.05],aR:[-.85,.42,.45,-.55,.75,.45]},
 op:{rx:4,ry:-6,cy:8,sx:4,cx:0,hx:6,lL:[.18,-.62,.80,.07,-.98,.12],lR:[-.18,-.95,-.42,-.06,-.62,-.80],fL:14,fR:44,aL:[1,.30,-.05,.78,.62,.25],aR:[-1,.36,.15,-.75,.66,.30]},
 far:{rx:-8,sx:4,hx:16,aL:[.60,1,-.10,.36,1,.10],aR:[-.62,.95,.0,-.35,1,.12],lL:[.18,-.80,.58,.08,-.98,-.20],lR:[-.18,-1,-.16,-.08,-.80,-.66],fL:22,fR:44}};
LP.dn={rx:2,ry:-4,cy:6,sx:6,cx:2,hx:10,lL:[.18,-.72,.70,.08,-.98,.02],lR:[-.18,-.97,-.30,-.07,-.70,-.72],fL:12,fR:40,aL:[1,.04,.22,.80,.16,.58],aR:[-1,.10,.05,-.80,.24,.52]};const LEAP=[LP.stag,{...PZ.tuck,rx:8,sx:14,cx:6,hx:4,aL:[.95,-.05,.10,.75,.25,.40],aR:[-.95,.10,.10,-.75,.35,.35]},{...PZ.split,rx:6,ry:-6},{...LP.stag,lL:[.16,-.30,.95,.06,-1,-.30],lR:[-.14,-.80,-.70,-.05,-.55,-.95],sx:-12,cx:-10}].map(a=>clip([[0,LP.go],[.14,LP.up],[.34,a],[.56,LP.op],[.76,LP.dn],[1,LP.far]]));
POSE.leap=(r,vy,st,lead,ph)=>{const o=sample(LEAP[st&3],vy>-5?vU(vy):lerp(.56,1,clamp((-vy-5)/16,0,1)),_a);if(lead<0)mirO(o);if(ph){const f=clamp((-vy-9)/8,0,1),s=Math.sin(ph),c=Math.cos(ph);o[16]+=s*.45*f;o[19]+=c*.35*f;o[22]-=s*.45*f;o[25]-=c*.35*f;o[29]+=.22*Math.sin(ph*1.7)*f;o[35]+=.22*Math.cos(ph*1.6)*f}lay(r,o)};
// both legs reaching down, soft in the knee
const DOWN=clip([[0,{rx:2,sx:8,cx:2,hx:16,lL:[.16,-.92,.42,.06,-1,-.10],lR:[-.18,-.98,.18,-.07,-1,-.24],fL:16,fR:22,aL:[.92,.12,.05,.75,.10,.50],aR:[-.92,.16,.0,-.75,.14,.46]}],[1,{}]]);
// w: how close the floor is. On the run she comes down on the leading foot, already in stride
POSE.reach=(r,w,lead,sp,mx,mz)=>{if(w<=0)return;const run=sst(clamp((sp-2)/4,0,1)),q=_rq||(_rq=[5,6,7,11,12,13].map(()=>new T3.Quaternion)),I_=[5,6,7,11,12,13];if(run>.5)I_.forEach((b,i)=>q[i].copy(r.q[b]));r.blend(w,z=>{if(run>.5){POSE.gait(z,(lead>0?0:Math.PI)-.25*(1-w),sp,mx,mz,{arms:0,lean:-4});I_.forEach((b,i)=>z.q[b].copy(q[i]))}else{const o=sample(DOWN,0,_a);if(lead<0)mirO(o);lay(z,o)}});r.gait=0;r.ff=r.fa=0};let _rq=null;
// thrown forward on the end of the blade: arm out along the line, one knee up, the rest of her trailing
POSE.grab=(r,x,y,z,u,k)=>{const e=sst(clamp((u-.55)/.45,0,1)),h=Math.hypot(x,z)||1,el=Math.atan2(y,h)/D2R,tl=lerp(clamp(58-el*.72,-6,66),k==='hang'?-16:k==='wall'?-14:4,e);
 r.rot(B.head,1,0,0,-tl*.7-el*.25);r.rot(B.chest,0,1,0,20);r.rot(B.chest,1,0,0,-8);r.rot(B.spine,1,0,0,lerp(-10,k==='rail'?18:-4,e));r.rot(B.root,0,1,0,lerp(10,k==='rail'?56:6,e));r.rot(B.root,z/h,0,-x/h,tl);
 const Q=r.q[B.root],L=(b,a)=>{_t1.set(...a).applyQuaternion(Q);r.aim(b,_t1.x,_t1.y,_t1.z)};L(B.ulL,[.16,lerp(-.30,k==='hang'?-.75:-.35,e),1]);L(B.llL,[.05,-1,lerp(-.62,k==='wall'?.35:-.30,e)]);L(B.ulR,[-.10,-1,lerp(-.22,k==='rail'?.55:.22,e)]);L(B.llR,[-.05,-1,lerp(-.52,-.45,e)]);
 for(const [b,p] of[[B.ulL,lerp(34,12,e)],[B.ulR,lerp(58,24,e)]]){r.q[b+2].copy(Q).multiply(_q.setFromAxisAngle(_v.set(1,0,0),p*D2R))}
 r.aim(B.uaR,x/h*Math.cos(el*D2R)-.06,Math.sin(el*D2R),z/h*Math.cos(el*D2R));r.aim(B.laR,x,y,z);L(B.uaL,[.62,-.75,-.55]);L(B.laL,[.42,-.85,-.35]);r.blade.set(x,y,z).normalize()};
