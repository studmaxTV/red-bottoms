// skins.js: what a gun or a blade is made of. One small shader per skin, drawn on the real model, so every skin fits every weapon.
// SKINS, skinOn(key), setSkin(key,id), skinPic(key,id), skinMat(mesh,id), skinNet() for the room
"use strict";
const SK_LIB = `
varying vec3 vP,vO;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+17.3));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
// nearest cell: distance, distance to the edge, its number, the way to its middle
vec4 vor(vec2 p,out vec2 id){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 r=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),d=g+h2(i+g)*.8+.1-f;float l=length(d);if(l<a){b=a;a=l;id=i+g;r=d;}else if(l<b)b=l;}return vec4(a,b-a,r);}
vec2 skq(vec3 n){vec3 a=abs(n);return a.x>=a.y&&a.x>=a.z?vP.zy:a.y>a.z?vP.zx+vec2(0.,.31):vP.xy+vec2(.7,0.);}
vec3 lum3(float v){return vec3(v);}
float band(float d,float w){return 1.-smoothstep(w*.7,w*1.3,abs(d));}
// curling scrollwork: every other curl turns the other way
float curlw(vec2 q,float z){vec2 g=q/z,i=floor(g),f=fract(g)-.5;float od=mod(i.x+i.y,2.)*2.-1.,r=length(f),a=atan(f.y,f.x)*od;float l=smoothstep(.17,.09,abs(fract(a/6.283+log(r+.02)*1.05)-.5))*step(r,.47)*step(.05,r);l=max(l,step(abs(r-.49),.022));return max(l,step(r,.045));}
// a vine with thorns, row above row. y: thorn, x: stem
vec2 vine(vec2 q,float z){float ro=floor(q.y/z),y=q.y-(ro+.5)*z-z*.24*sin(q.x*2.2/z+ro*2.1);float st=1.-smoothstep(z*.035,z*.055,abs(y));float cx=floor(q.x/(z*.26)+ro*.37),fx=(fract(q.x/(z*.26)+ro*.37)-.5)*.26*z,sd=mod(cx,2.)*2.-1.,h=y*sd;float th=step(0.,h)*step(h,z*.21)*step(abs(fx+h*.35),z*.055*(1.-h/(z*.21)));return vec2(st,th);}
// a five pointed star in a ring, point down
float penta(vec2 p,float w){float r=length(p),l=band(r-1.,w)*1.;l=max(l,band(r-1.16,w*.6));for(int k=0;k<5;k++){float a=float(k)*1.25664+1.5708;vec2 n=vec2(cos(a),sin(a));float d=dot(p,n)-.309,u=dot(p,vec2(-n.y,n.x));l=max(l,band(d,w)*step(abs(u),.951));}return l;}
// blood: pools, spots and what runs down from them
float gore(vec2 q,float t){vec2 i;vec4 v=vor(q/.021+vn(q*90.)*.25,i);float n=vn(q*21.+4.);float b=step(v.x,.10+.36*h1(i+2.)*smoothstep(.25,.75,n));b=max(b,step(.60,fbm(q*24.+3.)));float cx=floor(q.x/.0115),x=fract(q.x/.0115)-.5+.12*sin(q.y*70.+cx),L=.02+.11*h1(vec2(cx,3.)),y=.085-q.y+.012*sin(t*.5+cx);float w=.17+.13*smoothstep(L-.02,L,y);b=max(b,step(abs(x),w)*step(y,L)*step(.38,h1(vec2(cx,9.))));return b;}
`;
// in: c colour, s shine (0 cloth, .35 gloss, .78 metal), N, V, em light of its own, q where on the gun in metres, mt 1 on metal parts, dk 1 on the dark parts, t the clock
const SK_GL = {
  lipstick: `if(mt>.5&&dk<.5){c=vec3(1.,.62,.16);s=.78;em=vec3(.13,.06,.0);}else{float w=smoothstep(.45,.9,fbm(q*vec2(9.,60.)));c=mix(vec3(.50,.0,.045),vec3(.74,.01,.09),w);s=.40;em=vec3(1.,.6,.6)*pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),16.)*.55;
   vec2 i;vec2 p=q*17.;vec4 v=vor(p,i);if(h1(i+3.)>.30){float a=h1(i)*6.28;vec2 d=mat2(cos(a),-sin(a),sin(a),cos(a))*v.zw*3.3;float up=.30*(1.-d.x*d.x)*(1.+.35*cos(d.x*5.)),lo=-.42*(1.-d.x*d.x);float in_=step(abs(d.x),1.)*step(d.y,up)*step(lo,d.y)*step(.035+.05*(1.-abs(d.x)),abs(d.y));in_*=step(.32,vn(vec2(d.x*14.,d.y*3.+i.x)));c=mix(c,vec3(1.,.42,.50),in_*.85);}}`,
  lace: `vec2 g=q/.0078;g.y*=1.1547;float od=mod(floor(g.y),2.);vec2 f=vec2(fract(g.x+od*.5),fract(g.y))-.5;float net=smoothstep(.40,.45,max(abs(f.x)*1.05,abs(f.y)*.75+abs(f.x)*.5));
   vec2 i;vec4 v=vor(q/.050,i);float th=atan(v.w,v.z)+h1(i)*6.,r=length(v.zw);float pet=.50*(.62+.38*abs(cos(th*2.5)));float fl=step(r,pet),gap=step(r,pet+.055);float ln=1.-step(abs(r-pet*.66),.026)*step(.12,r)-step(abs(fract(th*5./6.283)-.5)*r,.012)*step(.10,r)*step(r,pet*.62);ln*=1.-step(abs(r-.075),.018);
   float m=mix(net,clamp(max(fl*ln,step(abs(r-pet-.045),.013)),0.,1.),gap);c=mix(vec3(.92,.36,.42),vec3(.014,.010,.016),m);s=mix(.42,.10,m);if(mt>.5&&dk<.5&&abs(N.y)>.80){c=vec3(.95,.80,.82);s=.78;}`,
  latex: `float w=fbm(q*vec2(14.,26.)+2.);c=mix(vec3(.72,.01,.30),vec3(1.,.07,.46),w);s=.46;N=normalize(N+.5*vec3(0.,vn(q*20.)-.5,vn(q*20.+9.)-.5));if(dk>.5){c=vec3(.025,.015,.025);}float u=mod(q.y+.054,.084)-.042,z=.021,k=fract(q.x/z),pn=step(abs(u),.026);float x1=abs(u/.022-(k*2.-1.)),x2=abs(u/.022+(k*2.-1.));float la=step(min(x1,x2),.20)*step(abs(u),.022);float ed=band(abs(u)-.026,.0016);float ho=length(vec2((fract(k+.5)-.5)*z,abs(u)-.022));c=mix(c,vec3(.018,.01,.018),pn);c=mix(c,vec3(.94,.90,.92),la);c=mix(c,vec3(1.,.55,.72),ed);if(ho<.0042){c=ho<.0021?vec3(.01):vec3(.95,.93,.97);s=.78;}em=vec3(1.,.7,.85)*pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),14.)*(1.-la);`,
  silk: `float w=q.y*70.+7.*fbm(q*vec2(7.,10.))+2.5*sin(q.x*21.);float f=sin(w);N=normalize(N+vec3(0.,cos(w)*.38,.12*f));c=mix(vec3(.22,.0,.05),vec3(.66,.02,.12),smoothstep(-.7,.9,f));s=.30;vec2 z=vec2(.044,.058),g=q/z;g.x+=.5*mod(floor(g.y),2.);vec2 p=fract(g)-.5;p.x=abs(p.x);float a=atan(p.x,p.y),r=length(p*vec2(1.25,1.));float d=r-.16-.15*abs(cos(a*3.))-.05*cos(a*8.);float m=band(d,.030);m=max(m,step(r,.055));m=max(m,band(r-.115,.018));m=max(m,band(p.x-.40-.07*cos(p.y*6.283),.022));c=mix(c,vec3(1.,.66,.32)*(.7+.4*f),m);s=mix(s,.76,m);em=vec3(.55,.18,.24)*pow(max(0.,f),7.)*.4;if(dk>.5){c=mix(vec3(.10,.0,.02),vec3(.95,.66,.34),m);s=.6;}`,
  heels: `c=vec3(.022,.018,.026);s=.48;em=vec3(.85,.8,.95)*pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),12.)*.5;if(vO.y<-.30){c=vec3(.86,.0,.05);s=.44;em=vec3(.10,.0,.005);}else if(mt>.5&&dk<.5&&abs(N.y)<.3){c=vec3(.05,.04,.055);}`,
  gold: `float b=.9+.1*vn(q*vec2(6.,300.)),l=curlw(q,.031);if(dk>.5&&mt<.5){c=mix(vec3(.03,.022,.028),vec3(1.,.66,.18),l);s=mix(.45,.78,l);em=vec3(.16,.07,.0)*l;}else{c=vec3(1.,.60,.11)*b;s=.80;em=vec3(.20,.095,.0)*b;float d=curlw(q+.004,.031);c=mix(c,vec3(.13,.028,.012),l*.94);s=mix(s,.1,l);em*=1.-l;em+=vec3(.32,.20,.05)*d*(1.-l);}`,
  ice: `if(dk>.5&&mt<.5){c=vec3(.92,.94,1.);s=.78;}else{vec2 i;vec4 v=vor(q/.0098,i);vec3 r=vec3(h1(i),h1(i+5.),h1(i+9.))-.5;N=normalize(N+r*1.15);c=mix(vec3(.80,.90,1.),vec3(1.),h1(i+2.));s=.79;c*=.35+.65*smoothstep(.0,.16,v.y);float tw=h1(i+31.);em=vec3(1.1,1.15,1.3)*pow(max(0.,sin(t*(1.2+tw*2.4)+tw*60.+dot(V,vec3(17.,23.,13.)))),26.)*step(.55,tw)*smoothstep(.52,.10,v.x);}`,
  leopard: `if(mt>.5&&dk<.5&&abs(N.y)>.82){c=vec3(1.,.70,.24);s=.78;}else{vec2 i;vec2 p=q/.0255+.35*vec2(vn(q*70.),vn(q*70.+4.));vec4 v=vor(p,i);float a=atan(v.w,v.z);float rg=v.x+.07*sin(a*3.+h1(i)*9.);float o=smoothstep(.18,.21,rg)*(1.-smoothstep(.36,.39,rg));o*=step(-.62,sin(a*2.+h1(i+4.)*6.));float gr=band(rg-.41,.020)*step(-.62,sin(a*2.+h1(i+4.)*6.));c=mix(vec3(.62,.0,.035),vec3(.86,.03,.07),fbm(q*30.));c=mix(c,vec3(.22,.0,.02),1.-smoothstep(.18,.21,rg));c=mix(c,vec3(.018,.010,.012),o);s=.12;c=mix(c,vec3(1.,.70,.22),gr);s=mix(s,.76,gr);if(h1(i+7.)>.62&&rg<.17){vec2 k=abs(v.zw+vec2(0.,.02));float x=max(step(k.x,.022)*step(k.y,.12),step(abs(v.w-.05),.022)*step(k.x,.075));c=mix(c,vec3(1.,.74,.28),x);s=mix(s,.76,x);}c*=.9+.2*vn(q*vec2(500.,130.));}`,
  snake: `vec2 g=vec2(q.x/.0125,q.y/.0085);float od=mod(floor(g.y),2.);vec2 id=vec2(floor(g.x+od*.5),floor(g.y)),f=vec2(fract(g.x+od*.5),fract(g.y))-.5;float d=abs(f.x)+abs(f.y)*.75;float z=vn(q*vec2(24.,34.)+.5*vn(q*60.));float sad=smoothstep(.50,.56,z);c=mix(vec3(.70,.012,.03),vec3(.045,.02,.03),sad);c=mix(c,vec3(.96,.52,.30),step(abs(z-.53),.030));c*=.72+.5*h1(id)*(.6-d);c*=smoothstep(.62,.48,d);N=normalize(N+vec3(0.,f.y,f.x)*.7);s=.40;if(mt>.5&&dk<.5&&abs(N.y)>.9){c=vec3(1.,.74,.34);s=.78;}`,
  zebra: `float w=sin(q.x*88.+9.*fbm(q*vec2(13.,24.))+6.*abs(sin(q.y*18.)));float k=smoothstep(-.06,.06,w),e=band(w-.0,.10),e2=band(w-.42,.05);vec2 i=floor(q/.0017);float g=step(.80,h1(i))*(.5+.5*sin(t*3.+h1(i+3.)*40.));c=mix(vec3(.016,.010,.020),vec3(1.,.10,.50),k);c=mix(c,vec3(1.,.93,.97),e);c=mix(c,vec3(.35,.0,.16),e2*k);s=mix(.62,.22,k);em=vec3(1.,.55,.8)*g*k*.55;if(mt>.5&&dk<.5&&abs(N.y)>.82){c=vec3(.93,.93,.98);s=.78;}`,
  chrome: `c=vec3(.93,.94,.98);s=.80;if(dk>.5&&mt<.5){c=vec3(.93,.90,.84);s=.36;}vec2 g=q/.034,i=floor(g),f=fract(g)-.5;float od=mod(i.x+i.y,2.)*2.-1.;float r=length(f),a=atan(f.y,f.x)*od;float sp=abs(fract(a/6.283+log(r+.02)*1.05)-.5);float l=smoothstep(.17,.09,sp)*step(r,.47)*step(.05,r);l=max(l,step(abs(r-.49),.022));l=max(l,step(r,.035));c=mix(c,vec3(.035,.03,.04),l*.92);s=mix(s,.05,l);`,
  candy: `c=mix(vec3(.10,.0,.012),vec3(.34,.0,.03),.5+.5*sin(q.x*7.+q.y*4.));vec2 i=floor(q/.0016);float fk=step(.90,h1(i));c+=fk*vec3(.45,.10,.12)*(.4+.6*h1(i+7.));s=.46;float y=mod(q.y+.052,.088),b=0.,ln=0.;for(int k=0;k<3;k++){float o=float(k),z=.052-.008*o;float x=q.x/z+o*.37;float u=fract(x),h=.030+.050*pow(1.-u,1.6)*(.65+.6*h1(vec2(floor(x),o)))+.010*sin(u*12.);float d=h-y-o*.022;b=max(b,step(0.,d)*(1.-o*.22));ln=max(ln,band(d,.0013));}vec3 fl=mix(vec3(1.,.12,.02),vec3(1.,.74,.10),smoothstep(.075,-.02,y));c=mix(c,fl,step(.1,b));c=mix(c,vec3(1.,.95,.85),ln);em=fl*step(.1,b)*.22+vec3(.9,.7,.7)*pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),14.)*.7;if(mt>.5&&dk<.5){s=.7;}`,
  hellfire: `float n=fbm(vec2(q.x*13.-t*.9,q.y*22.+.7*sin(t+q.x*9.)));float y=clamp((q.y+.10)/.26,0.,1.);float f=n*1.25-.30-y*.12;c=mix(vec3(.035,.022,.022),vec3(.10,.035,.02),n);s=.12;float a=smoothstep(.12,.42,f);em=mix(vec3(.55,.03,.0),vec3(1.35,.42,.04),smoothstep(.30,.50,f))*a;em+=vec3(1.3,1.0,.35)*smoothstep(.50,.62,f)*.7;vec2 i=floor(vec2(q.x/.004-t*7.,q.y/.004));em+=step(.985,h1(i))*vec3(1.2,.5,.1);if(mt>.5&&dk<.5)s=.5;`,
  veins: `vec2 w=q+.012*vec2(fbm(q*30.+t*.10),fbm(q*30.+9.-t*.08));float p=.5+.5*sin(t*4.4)*.6+.4*max(0.,sin(t*4.4+.9));float a=abs(fbm(w*17.)-.5),b=abs(fbm(w*36.+5.)-.5);float m=fbm(q*55.);c=mix(vec3(.11,.022,.035),vec3(.24,.05,.065),m);s=.30;N=normalize(N+vec3(0.,fbm(q*40.)-.5,fbm(q*40.+3.)-.5)*.9);float v1=smoothstep(.045+.014*p,.0,a),v2=smoothstep(.030,.0,b);float run=.45+.55*sin(q.x*32.-t*5.);c=mix(c,vec3(.50,.0,.03),max(v1,v2*.6));em=vec3(1.15,.03,.05)*(v1*(.25+.75*p*run)+v2*.22*p);`,
  bone: `float n=fbm(q*vec2(26.,60.));c=mix(vec3(.92,.86,.72),vec3(.60,.48,.34),smoothstep(.35,.75,n));vec2 i;vec4 v=vor(q/.036+.3*vn(q*60.),i);float cr=smoothstep(.06,.0,v.y)*step(.30,h1(i));c=mix(c,vec3(.34,.0,.015),cr);s=.08;vec2 z=vec2(.019,.030),g=q/z,k=floor(g),f=fract(g)-.5;f.x+=.0;float h=h1(k),ru=step(abs(f.x),.055)*step(abs(f.y),.36);float sg=h1(k+4.)<.5?1.:-1.;ru=max(ru,band(f.y-.22+abs(f.x)*1.1*sg,.055)*step(abs(f.x),.26)*step(.25,h));ru=max(ru,band(f.y+.10-f.x*1.2*sg,.055)*step(0.,f.x*sg)*step(abs(f.x),.26)*step(h,.75));ru*=step(.34,h1(k+11.));float pu=.6+.4*sin(t*1.8+k.x*.7);c=mix(c,vec3(.46,.0,.02),ru);em=vec3(.75,.02,.02)*ru*pu;c*=.88+.18*vn(q*vec2(40.,340.));if(dk>.5){c=mix(vec3(.24,.0,.018),vec3(.05,.01,.01),n);s=.36;}`,
  glass: `float lv=.030+.012*sin(t*1.7+q.x*11.)+.006*sin(t*3.1-q.x*23.);float d=vP.y-lv;if(uBlade>.5)d=vP.x*2.+.10*sin(vP.y*7.+t*1.4);float in_=step(d,0.);float fr=pow(1.-max(dot(N,V),0.),1.6);vec2 i=floor(vec2(q.x/.010,(q.y-t*.03)/.010)),f=fract(vec2(q.x/.010,(q.y-t*.03)/.010))-.5;float bb=step(abs(length(f)-.20*h1(i)-.08),.05)*step(.80,h1(i+4.))*in_;c=mix(vec3(.20,.035,.055),vec3(.42,.0,.022),in_);em=mix(vec3(.10,.015,.025),vec3(.46,.0,.02),in_)*(1.-.5*fr)+vec3(.95,.45,.50)*fr*.55+bb*vec3(.8,.2,.22);em+=vec3(1.,.25,.28)*step(abs(d),.0028);s=.46;`,
  stained: `vec2 i;vec4 v=vor(q/.030,i);float h=h1(i+11.);vec3 k=h<.46?vec3(.80,.01,.04):h<.66?vec3(.36,.02,.50):h<.82?vec3(.95,.46,.05):h<.94?vec3(.05,.10,.52):vec3(.62,.16,.22);float l=smoothstep(.10,.06,v.y);c=mix(k*(.75+.5*vn(q*90.)),vec3(.03,.026,.034),l);s=mix(.44,.30,l);float sw=.5+.5*sin(q.x*7.+q.y*5.-t*1.3);em=k*(1.-l)*(.16+.55*pow(sw,5.));`,
  scripture: `c=vec3(.028,.022,.030);s=.34;if(mt>.5&&dk<.5){c=vec3(.10,.09,.11);s=.74;}vec2 z=vec2(.0105,.0165);float ro=floor(q.y/z.y);vec2 g=vec2(q.x/z.x+t*(mod(ro,2.)<1.?.55:-.40)+ro*3.7,q.y/z.y),i=floor(g),f=fract(g);vec2 p=(f-.12)/.76;float gl=0.;if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){vec2 a=floor(p*vec2(4.,5.)),mr=vec2(a.x>1.5?3.-a.x:a.x,a.y);gl=step(.50,h1(i*3.1+mr*1.7+ro));if(a.y>1.5&&a.y<2.5&&a.x>.5&&a.x<2.5)gl=1.;}gl*=step(.16,h1(i+80.));float pu=.45+.55*pow(.5+.5*sin(t*2.+i.x*.5+ro*2.),2.);em=vec3(1.25,.07,.05)*gl*pu;c=mix(c,vec3(.3,.0,.0),gl);`,
  neon: `c=vec3(.024,.018,.032);s=.44;float f=pow(1.-max(dot(N,V),0.),1.8);float p=.80+.20*sin(t*3.)*step(.1,fract(t*.37));float l=step(abs(fract(q.x/.055+q.y/.055)-.5),.045);em=vec3(1.25,.08,.52)*(f*1.1+l*.9)*p;float l2=step(abs(fract(q.x/.055+q.y/.055)-.62),.02);em+=vec3(.20,.42,1.2)*l2*p;`,
  gore: `c=vec3(.93,.90,.87);s=.44;if(dk>.5&&mt<.5){c=vec3(.05,.045,.05);}if(mt>.5&&dk<.5){c=vec3(.93,.94,.98);s=.78;}float b=gore(q,t),e=gore(q+vec2(.0011,.0016),t);vec3 bl=mix(vec3(.34,.0,.012),vec3(.70,.0,.03),fbm(q*40.));c=mix(c,bl,b);s=mix(s,.5,b);em=vec3(1.,.45,.45)*(b*(1.-e))*.55+vec3(.9,.7,.7)*pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),14.)*.45;`,
  thorns: `c=vec3(.020,.014,.020);s=.48;if(mt>.5&&dk<.5){c=vec3(.10,.085,.10);s=.76;}vec2 a=vine(q,.047),b=vine(q.xy+vec2(.02,.0235),.047);c=mix(c,vec3(.22,.0,.02),max(b.x,b.y));float l=max(a.x,a.y);c=mix(c,mix(vec3(.62,.0,.04),vec3(.98,.05,.08),a.y),l);s=mix(s,.6,l);vec2 i;vec4 v=vor(q/.062+3.,i);float r=length(v.zw)*1.,th=atan(v.w,v.z);if(h1(i+5.)>.35&&r<.25){float ro=fract(r*13.+th/6.283*2.);float pe=step(ro,.78);c=mix(vec3(.10,.0,.01),mix(vec3(.95,.02,.07),vec3(.50,.0,.03),r*4.),pe);s=.34;}em=vec3(.8,.6,.65)*pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),14.)*.5+vec3(.18,.0,.01)*l;`,
  sigils: `c=mix(vec3(.030,.018,.024),vec3(.075,.018,.026),fbm(q*24.));s=.26;if(mt>.5&&dk<.5){c=vec3(.15,.11,.12);s=.74;}vec2 g=q/.088;g.x+=.5*mod(floor(g.y+.42),2.);g.y+=.42;vec2 i=floor(g),p=(fract(g)-.5)*2.75;float an=t*(h1(i)-.5)*1.1;p=mat2(cos(an),-sin(an),sin(an),cos(an))*p;float l=penta(p,.050);float r=length(p),a=atan(p.y,p.x);l=max(l,step(abs(r-1.08),.040)*step(.45,h1(vec2(floor(a*7.),i.x+i.y))));float o=band(fract((q.x-q.y)/.026)-.5,.05)*step(1.24,r);float pu=.60+.40*sin(t*2.3+h1(i+2.)*6.);c=mix(c,vec3(.40,.0,.0),max(l,o*.6));em=vec3(1.35,.07,.03)*l*pu+vec3(.24,.0,.0)*o+vec3(.30,.0,.0)*smoothstep(1.2,.0,r)*pu*.5;`,
  verse: `c=vec3(.016,.012,.018);s=.50;if(mt>.5&&dk<.5){c=vec3(.13,.11,.13);s=.77;}vec2 z=vec2(.0088,.0108);float co=floor(q.x/z.x);vec2 g=q/z,i=floor(g),f=fract(g);vec2 p=(f-.10)/.80;float gl=0.;float ch=floor(t*(1.+3.*h1(vec2(co,1.))));if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){vec2 a=floor(p*vec2(3.,5.));gl=step(.46,h1(i*2.3+a*1.9+floor(ch*.25+h1(i)*4.)));if(h1(i+50.)>.86){gl=max(step(abs(a.x-1.),.1),step(abs(a.y-3.),.1));}}float sp=.55+h1(vec2(co,7.))*.9,k=fract(-(i.y*.045)-t*sp*.35+h1(vec2(co,2.))),tr=pow(1.-k,3.2);float hd=step(k,.045);em=mix(vec3(1.7,.04,.06)*(tr+.10),vec3(1.5,1.2,1.15),hd)*gl;float gx=step(.965,h1(vec2(floor(q.y/.006),floor(t*5.))));c=mix(c,vec3(.8,.02,.06),gx*.8);em+=vec3(.5,.0,.03)*gx;`,
  oil: `vec2 w=q*13.;w+=.9*vec2(fbm(w*.8+t*.12),fbm(w*.8+7.-t*.10));w+=.7*vec2(fbm(w*1.3+3.),fbm(w*1.3+11.+t*.08));float f=fbm(w*1.1),k=sin(f*30.);float hi=smoothstep(.55,.98,k),lo=smoothstep(-.2,-.95,k);c=mix(vec3(.10,.09,.105),vec3(.97,.97,1.),hi);c=mix(c,vec3(.62,.0,.045),lo);c=mix(c,vec3(.012,.008,.012),band(k+.12,.24));s=.72;em=vec3(.75,.72,.78)*hi*.42+vec3(.42,.0,.03)*lo*.5;`,
  eyes: `float n=fbm(q*40.);c=mix(vec3(.085,.012,.022),vec3(.23,.022,.040),n);s=.34;vec2 i;vec4 v=vor(q/.058,i);vec2 p=v.zw*2.05;float an=(h1(i)-.5)*1.3;p=mat2(cos(an),-sin(an),sin(an),cos(an))*p;float bl=smoothstep(.0,.05,abs(fract(t*.23+h1(i+3.))-.5)-.0),op=.36*bl,ld=op*(1.-p.x*p.x*2.6),in_=step(abs(p.y),ld)*step(abs(p.x),.62);float ri=band(abs(p.y)-ld-.035,.035)*step(abs(p.x),.66);vec2 lk=.13*vec2(sin(t*.9+h1(i)*9.),.5*sin(t*1.3+h1(i+1.)*9.));float r=length(p-lk);vec3 e=mix(vec3(.93,.88,.82),vec3(.80,.05,.06),smoothstep(.20,.60,length(p))*.7);e=mix(e,vec3(.92,.02,.03),step(r,.235));e=mix(e,vec3(1.,.42,.06),band(r-.15,.035));e=mix(e,vec3(.01),step(abs(p.x-lk.x),.045*(1.-abs(p.y-lk.y)*2.))*step(r,.215));e=mix(e,vec3(1.),step(length(p-lk-vec2(-.07,.09)),.045));c=mix(c,vec3(.38,.02,.04),ri);c=mix(c,e,in_);em=vec3(.55,.05,.02)*in_*step(r,.235)+.12*in_*e;s=mix(s,.46,in_);`,
};
const SKINS = [
  { id: "none", n: "Factory", t: "How it came" },
  { id: "lipstick", n: "Lipstick", t: "Red lacquer, gold case, kiss marks" },
  { id: "lace", n: "Black lace", t: "Lace over pink satin" },
  { id: "latex", n: "Laced latex", t: "Pull the laces and hold your breath" },
  { id: "silk", n: "Satin damask", t: "Wine satin, gold thread, still warm" },
  { id: "heels", n: "Red bottom", t: "Black patent on top, red underneath" },
  { id: "gold", n: "Baroque gold", t: "Cut by hand, every curl of it" },
  { id: "ice", n: "Diamond ice", t: "Every inch is set by hand", a: 1 },
  { id: "leopard", n: "Blood leopard", t: "Church clothes for a pimp" },
  { id: "zebra", n: "Pink zebra", t: "Matches the seats", a: 1 },
  { id: "snake", n: "Red snakeskin", t: "It shed this for you" },
  { id: "chrome", n: "Engraved chrome", t: "Scrollwork from end to end" },
  { id: "candy", n: "Candy flames", t: "Hot rod licks and pinstripes" },
  { id: "hellfire", n: "Hellfire", t: "It never goes out", a: 1 },
  { id: "veins", n: "Possessed", t: "It has a pulse", a: 1 },
  { id: "bone", n: "Carved bone", t: "Do not ask whose", a: 1 },
  { id: "glass", n: "Blood glass", t: "Watch it slosh", a: 1 },
  { id: "stained", n: "Stained glass", t: "Broken out of a church", a: 1 },
  { id: "scripture", n: "Scripture", t: "Pages out of somebody's bible" },
  { id: "neon", n: "Red light", t: "Open all night", a: 1 },
  { id: "gore", n: "Fresh kill", t: "White enamel, and somebody all over it", a: 1 },
  { id: "thorns", n: "Thorn bush", t: "It grew round the gun in one night" },
  { id: "sigils", n: "Summoning", t: "Do not read it out loud", a: 1 },
  { id: "verse", n: "Dead signal", t: "Nobody turned the television off", a: 1 },
  { id: "oil", n: "Black mirror", t: "Liquid chrome that never sets", a: 1 },
  { id: "eyes", n: "Watchers", t: "They like you. They said so", a: 1 },
  ...SKINS_B,
];
Object.assign(SK_GL, SK_RE, SK_GL2);
for (const s of SKINS) s.g = s.g || SK_KIND[s.id] || (s.id === "none" ? "" : "rich");
const SKI = Object.fromEntries(SKINS.map((s, i) => [s.id, i])),
  SKW = (() => {
    const s = SAVE.get("skins", {}),
      o = {};
    if (s && typeof s === "object") for (const k in s) if (SKI[s[k]] > 0 && (GUNS[k] || BLADES[k])) o[k] = s[k];
    return o;
  })();
const skinOn = (k) => SKW[k] || "none";
// put it on: saved, and on the weapon in your hands right away
function setSkin(k, id) {
  if (!(SKI[id] >= 0) || !(GUNS[k] || BLADES[k])) return;
  if (id === "none") delete SKW[k];
  else SKW[k] = id;
  SAVE.set("skins", SKW);
  if (typeof last === "object") last.g1 = last.g2 = null;
  if (RG && ME) skinRig(RG, ME, SKW);
  if (ARM.ms && ARM.lk === k) for (const m of ARM.ms) skinMat(m, id);
}
// only the helpers a skin really uses go into its shader: it is ready much sooner
const SK_FN = (() => {
  const o = [];
  for (const l of (SK_LIB + SK_LIB2).split("\n")) {
    const m = l.match(/^(?:float|vec[234]|mat2) (\w+)\(/);
    if (m) o.push([m[1], l]);
    else if (o.length && !l.startsWith("varying") && !l.startsWith("//")) o[o.length - 1][1] += "\n" + l;
  }
  return o;
})();
function skLib(src) {
  const use = new Set();
  for (let i = SK_FN.length - 1; i >= 0; i--) {
    const [n, t] = SK_FN[i];
    if (new RegExp("\\b" + n + "\\(").test(src)) {
      use.add(i);
      src += t;
    }
  }
  return "varying vec3 vP,vO;\n" + SK_FN.filter((q, i) => use.has(i)).map((q) => q[1]).join("\n") + "\n";
}
// made ready while nobody is looking, so the first swap to a gun does not hitch
const SKR = new Map();
function skinWarm(id) {
  if (!SK_GL[id] || SKR.has(id) || !R || !A.p2 || !R.compileAsync) return;
  const m = prop("rifle"),
    g = new T3.Group();
  skinMat(m, id);
  g.add(m);
  SKR.set(id, g);
  m.frustumCulled = false;
  // the driver only finishes its half when something is really drawn: once, four pixels big
  R.compileAsync(g, CAM, SC)
    .then(() => {
      const S = new T3.Scene(),
        rt = new T3.WebGLRenderTarget(4, 4),
        was = R.getRenderTarget();
      S.add(g);
      R.setRenderTarget(rt);
      R.render(S, CAM);
      R.setRenderTarget(was);
      rt.dispose();
    })
    .catch(() => {});
}
// change what one mesh is made of. Works again and again on the same mesh
function skinMat(m, id) {
  if (!m) return m;
  const a = m.material,
    G_ = SK_GL[id];
  if ((a.sk || "none") === (G_ ? id : "none")) return m;
  a.sk = G_ ? id : "none";
  if (!G_) {
    a.vertexShader = VS;
    a.fragmentShader = FS;
  } else {
    a.uniforms.uBlade = a.uniforms.uBlade || { value: 0 };
    a.vertexShader = VS.replace("void main(){", "varying vec3 vP,vO;\nvoid main(){vP=position;vO=normal;");
    a.fragmentShader = FS.replace("void main(){", skLib("skq(" + G_) + "uniform float uBlade;\nvoid main(){")
      .replace(
        " vec3 o;\n if(vC.a>.97)",
        ` vec3 o,em=vec3(0.); if(vC.a<=.97){float lm=max(c.r,max(c.g,c.b)),mt=step(.65,vC.a),dk=step(lm,.34),t=uT;vec2 q=skq(normalize(vO));if(uBlade>.5&&abs(vO.y)<.8)q=vec2(q.y,-q.x);if(lm>.012||mt>.5){${G_}}}\n if(vC.a>.97)`,
      )
      .replace("o+=c*uGlow;", "o+=c*uGlow; o+=em*(1.-uDark*.3);");
  }
  a.needsUpdate = true;
  return m;
}
const isBl = (m) => m && (m.material.uniforms.uBlade = { value: 1 });
// w: {weapon: skin} for whoever is holding it
function skinRig(r, cfg, w) {
  for (const m of r.gun || []) skinMat(m, w[r.gk] || "none");
  const b = cfg.blade;
  for (const m of [r.sw, r.sw2])
    if (m) {
      isBl(m);
      skinMat(m, w[b] || "none");
    }
  for (const k of [...(r === RG ? P.guns : []), b]) if (w[k]) skinWarm(w[k]);
}
{
  const arm0 = arm;
  arm = function (rig, gun, cfg, brk) {
    arm0(rig, gun, cfg, brk);
    const w = cfg === ME ? SKW : cfg.sk;
    if (w) skinRig(rig, cfg, w);
  };
  const load0 = ARM.load;
  ARM.load = function (k) {
    load0.call(this, k);
    for (const m of this.ms || []) {
      if (BLADES[k]) isBl(m);
      skinMat(m, skinOn(k));
    }
  };
}
// ---------------------------------------------------------------- in a room: "gun.skin,gun.skin,blade.skin" by number. Older games don't send it and ignore it
const skinNet = () =>
  [...P.guns, ME.blade].map((k) => (k in GUNS ? GK.indexOf(k) : 100 + BK.indexOf(k)) + "." + (SKI[skinOn(k)] || 0)).join();
function skinHear(g, s) {
  if (typeof s !== "string" || s.length > 40 || s === g.skw) return;
  g.skw = s;
  const w = {};
  for (const p of s.split(",").slice(0, 3)) {
    const [a, b] = p.split(".").map(Number),
      k = a >= 100 ? BK[a - 100] : GK[a];
    if (k && SKINS[b]) w[k] = SKINS[b].id;
  }
  g.cfg.sk = w;
  for (const k in w) skinWarm(w[k]);
  skinRig(g.rig, g.cfg, w);
}
// ---------------------------------------------------------------- pictures: the real model, side on, nothing behind it
const SKP = new Map();
// a hard line of light just inside the outline: pale from above, red from below. A black gun on a black page still reads
function rimLit(d, W, H) {
  const A_ = new Uint8Array(W * H),
    q = Math.max(1, Math.round(W / 256));
  for (let i = 0; i < A_.length; i++) A_[i] = d[i * 4 + 3] > 96 ? 1 : 0;
  const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && A_[y * W + x];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!A_[y * W + x]) continue;
      const up = !at(x, y - q) || !at(x - q, y),
        dn = !at(x, y + q) || !at(x + q, y),
        i = (y * W + x) * 4;
      if (!up && !dn) continue;
      const c = up ? [255, 226, 222] : [255, 34, 52],
        a = up ? 0.5 : 0.62;
      for (let j = 0; j < 3; j++) d[i + j] += (c[j] - d[i + j]) * a;
    }
}
function wpnShot(k, id, W = 512, H = 256) {
  const g = GUNS[k],
    b = BLADES[k];
  if (!R || !A.p2 || (!g && !b)) return null;
  const mk = g ? g.m || k : b.sw || "i_fist",
    two = g ? g.pose === "dual" : !!b.two,
    ge = A.p2[mk] || A.props.g[mk];
  if (!ge) return null;
  ge.computeBoundingBox();
  const c = ge.boundingBox.getCenter(V3()),
    sz = ge.boundingBox.getSize(V3()),
    t = new T3.Group(),
    fist = mk === "i_fist",
    L = g ? sz.z : sz.y,
    h = g ? sz.y : sz.z,
    ms = [];
  for (let i = two ? 1 : 0; i >= 0; i--) {
    const m = prop(mk),
      u = m.material.uniforms,
      q = new T3.Group();
    if (!g) isBl(m);
    skinMat(m, id);
    ms.push(m);
    m.position.copy(c).negate();
    q.add(m);
    if (!g) q.rotation.x = Math.PI / 2;
    if (two) q.position.set(i ? -0.12 : 0, (i ? 1 : -1) * (g ? h * 0.26 : fist ? 0.1 : Math.max(h * 0.42, 0.07)), (i ? -1 : 1) * L * (g ? 0.12 : 0.05));
    t.add(q);
    // its own light, away from whatever map is up
    u.uSky = { value: new T3.Color(0.78, 0.76, 0.9) };
    u.uGnd = { value: new T3.Color(0.5, 0.42, 0.46) };
    u.uSun = { value: new T3.Color(0.98, 0.86, 0.76) };
    u.uSunD = { value: V3(-0.55, 0.75, 0.45).normalize() };
    u.uFogD = u.uDark = { value: 0 };
    u.uT = { value: 2.1 };
    u.uRes = { value: new T3.Vector2(4096, 4096) };
    u.uLP = { value: Array.from({ length: 6 }, () => new T3.Vector4(0, -99, 0, 1)) };
    u.uLC = { value: Array.from({ length: 6 }, () => V3()) };
    u.uRim.value.setRGB(...(SK_GL[id] ? [0.4, 0.13, 0.17] : [0.62, 0.2, 0.26]));
    u.uGlow.value = SK_GL[id] ? 0.24 : 0.42;
    // flat steel seen square on has nothing to reflect: give it a slanted window
    const f = m.material;
    f.fragmentShader = f.fragmentShader.replace(
      "gl_FragColor=vec4(o,uAlpha);",
      "if(s>.6&&vC.a<=.97){float w=gl_FragCoord.x*.62+gl_FragCoord.y;float z=smoothstep(.55,.62,fract(w/" +
        (H * 1.15).toFixed(1) +
        "))*(1.-smoothstep(.80,.86,fract(w/" +
        (H * 1.15).toFixed(1) +
        ")));o+=c*(z*.42+.05);}gl_FragColor=vec4(o,uAlpha);",
    );
  }
  t.rotation.set(0, Math.PI / 2 + (g ? 0.42 : fist ? 0.5 : -0.34), 0);
  const o = new T3.Group(),
    S = new T3.Scene();
  o.add(t);
  o.rotation.set(g ? 0.2 : 0.24, 0, g ? 0.05 : fist ? 0.1 : 0.2);
  S.add(o);
  S.updateMatrixWorld(true);
  let x0 = 9,
    x1 = -9,
    y0 = 9,
    y1 = -9;
  const v = V3();
  for (const m of ms) {
    const a = m.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld);
      x0 = Math.min(x0, v.x);
      x1 = Math.max(x1, v.x);
      y0 = Math.min(y0, v.y);
      y1 = Math.max(y1, v.y);
    }
  }
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    hw = Math.max((x1 - x0) / 2, ((y1 - y0) / 2) * (W / H)) * 1.04,
    hh = (hw * H) / W,
    cam = new T3.OrthographicCamera(cx - hw, cx + hw, cy + hh, cy - hh, -20, 20);
  cam.position.set(0, 0, 5);
  cam.updateMatrixWorld();
  const rt = new T3.WebGLRenderTarget(W, H, { samples: 4 }),
    was = R.getRenderTarget(),
    ca = R.getClearAlpha(),
    cc = R.getClearColor(new T3.Color());
  R.setRenderTarget(rt);
  R.setClearColor(0, 0);
  R.clear();
  R.render(S, cam);
  const px = new Uint8Array(W * H * 4);
  R.readRenderTargetPixels(rt, 0, 0, W, H, px);
  R.setRenderTarget(was);
  R.setClearColor(cc, ca);
  rt.dispose();
  for (const m of ms) m.material.dispose();
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const im = new ImageData(W, H),
    d = im.data;
  for (let y = 0; y < H; y++) d.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a && a < 255) for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, (d[i + j] * 255) / a);
  }
  rimLit(d, W, H);
  cv.getContext("2d").putImageData(im, 0, 0);
  return cv;
}
function skinPic(k, id) {
  if (!SK_GL[id]) return "wpn/" + k + ".webp";
  const q = k + "~" + id;
  let u = SKP.get(q);
  if (!u) {
    const c = wpnShot(k, id);
    if (!c) return "wpn/" + k + ".webp";
    u = c.toDataURL("image/webp", 0.86);
    if (SKP.size > 160) SKP.delete(SKP.keys().next().value);
    SKP.set(q, u);
  }
  return u;
}
