// skins2.js: more things a weapon can be made of. Read by skins.js, which must come right after it. New ones only ever go at the end of SKINS_B: rooms send them by number
"use strict";
const SK_LIB2 = `
float cap2(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;}
mat2 rot2(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
// a skull in a box of one: 0 nothing, 1 bone, 2 a hole in it
float skl(vec2 p){float h=length((p-vec2(0.,.09))*vec2(1.,1.06))-.31,j=max(abs(p.x)-.17,max(-.38-p.y,p.y+.05));float b=step(min(h,j),0.);vec2 e=vec2(abs(p.x)-.135,p.y-.05);float o=step(length(e*vec2(1.,.9)+vec2(0.,e.x*.35)),.088);o=max(o,step(abs(p.x)*1.7-p.y-.13,.0)*step(-.13,p.y)*step(p.y,-.03)*step(abs(p.x),.05));o=max(o,step(p.y,-.21)*step(abs(fract(p.x/.075+.5)-.5),.12));return b*(1.+o);}
// somebody pressed a wet hand on it
float palm(vec2 p){float d=length(p*vec2(1.,.9)+vec2(0.,.12))-.17;d=min(d,cap2(p,vec2(-.12,.02),vec2(-.17,.30),.040));d=min(d,cap2(p,vec2(-.04,.05),vec2(-.055,.39),.043));d=min(d,cap2(p,vec2(.04,.05),vec2(.06,.37),.042));d=min(d,cap2(p,vec2(.12,.01),vec2(.17,.27),.036));d=min(d,cap2(p,vec2(.12,-.16),vec2(.31,.02),.045));return d;}
float wet(vec3 N,vec3 V){return pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),14.);}
// one colour, all of it, with something of the same colour going on underneath. k: what
vec4 tone(vec2 q,vec3 a,vec3 b,float k){float l=0.;vec2 i;
if(k<.5)l=curlw(q,.036);
else if(k<1.5){vec2 v=vine(q,.050);l=max(v.x,v.y);}
else if(k<2.5){float f=abs(fbm(q*22.)-.5);l=smoothstep(.05,.0,f);}
else if(k<3.5){vec2 g=vec2(q.x/.0135,q.y/.0095);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;l=smoothstep(.30,.52,abs(f.x)+abs(f.y)*.7);}
else if(k<4.5){vec4 v=vor(q/.026+.3*vn(q*60.),i);l=smoothstep(.09,.02,v.y);}
else if(k<5.5){vec2 g=q/.030;g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5+vec2(0.,.0));vec2 h=fract(g)-.5;l=max(step(f.x,.055)*step(f.y,.36),step(abs(h.y+.12),.055)*step(f.x,.22));}
else if(k<6.5)l=smoothstep(.42,.68,fbm(q*vec2(12.,20.)+2.*fbm(q*9.)));
else if(k<7.5){float x=q.x/.0105,cx=floor(x),L=.01+.10*h1(vec2(cx,5.));float y=.07-q.y;l=step(y,L)*step(abs(fract(x)-.5),.40);l=max(l,step(length(vec2((fract(x)-.5)*.0105,y-L)),.0045));}
else if(k<8.5){vec2 g=q/.036;g.x+=.5*mod(floor(g.y),2.);l=step(.5,skl(fract(g)-.5))-step(1.5,skl(fract(g)-.5));}
else l=band(fract((q.x+q.y*.55)/.036)-.5,.13);
return vec4(mix(a,b,l),l);}
`;
const tone_ = (a, b, k, x = "") => `vec4 T_=tone(q,vec3(${a}),vec3(${b}),${k});c=T_.rgb*(.88+.2*vn(q*vec2(9.,40.)));s=mix(.46,.62,T_.a);if(dk>.5&&mt<.5)c*=.42;if(mt>.5&&dk<.5)s=.74;em=vec3(${a})*.10+vec3(.8)*wet(N,V)*.35;${x}`;
const WETB = `em+=vec3(1.,.4,.4)*wet(N,V)`;
// the four that all looked like red scribbles on black. Each one is its own thing now
const SK_RE = {
  // old pages, black ink, red capitals, a bloody thumb here and there
  scripture: `float pg=fbm(q*vec2(20.,34.));c=mix(vec3(.90,.82,.63),vec3(.62,.47,.28),smoothstep(.35,.8,pg));s=.08;float cw=.062,cx=floor(q.x/cw),x=fract(q.x/cw),mg=step(.07,x)*step(x,.93);float ro=floor(q.y/.0062),y=fract(q.y/.0062);vec2 g=vec2(q.x/.0030,ro);float w=step(.24,h1(floor(vec2(q.x/.0118+ro*3.7,ro))+cx*7.));float ink=step(.30,h1(vec2(floor(g.x),ro)))*step(.22,fract(g.x))*step(.25,y)*step(y,.80)*w*mg;float big=step(x,.30)*step(.07,x)*step(mod(ro+cx*2.,9.),2.5);float cap_=big*step(.42,h1(floor(q/.0028)+cx));c=mix(c,vec3(.05,.03,.03),ink*(1.-big));c=mix(c,vec3(.68,.0,.03),cap_);c=mix(c,vec3(.60,.42,.22),band(x-.0,.02)+band(x-1.,.02));vec2 i;vec4 v=vor(q/.075,i);float th=step(.60,h1(i+6.))*step(length(v.zw*vec2(1.35,1.)),.20);float rg=step(.45,fract(length(v.zw*vec2(1.35,1.))*22.+vn(q*50.)*.8));c=mix(c,vec3(.50,.0,.02),th*rg);c=mix(c,vec3(.36,.0,.015),smoothstep(.62,.70,fbm(q*17.+5.))*.9);if(mt>.5&&dk<.5&&abs(N.y)>.8){c=vec3(.95,.66,.26);s=.76;}`,
  // a television nobody turned off: grey snow, torn lines, cold light
  verse: `float ln=floor(q.y/.0024),tm=floor(t*14.);float tear=step(.90,h1(vec2(floor(q.y/.013),floor(t*3.))))*(h1(vec2(ln,tm))-.5)*.05;vec2 w=vec2(q.x+tear,q.y);float n=h1(floor(w/.0024)+tm*vec2(3.1,7.7));float roll=smoothstep(.0,.25,fract(q.y*3.-t*.22))*smoothstep(1.,.8,fract(q.y*3.-t*.22));vec2 g=w/.085;vec2 i=floor(g),f=fract(g)-.5;f.x+=.03*sin(ln*1.7+t*9.);float sk=skl(f*1.15);float fl=.35+.65*step(.35,h1(vec2(floor(t*5.),i.x+i.y*3.)));float v=n*(.30+.35*roll);v=mix(v,.80+.2*n,step(.5,sk)*step(sk,1.5)*fl*.85);v=mix(v,.02,step(1.5,sk)*fl);c=vec3(.012,.016,.020)+v*vec3(.10,.13,.15);s=.40;em=v*vec3(.55,.86,1.)*(.75+.25*step(.5,fract(q.y/.0048)));em+=step(.001,abs(tear))*n*vec3(.0,.5,.55);em.r+=step(.5,skl(f*1.15+vec2(.035,0.)))*fl*.22;`,
  // chalk and candle wax on black stone, and what is under the floor shines violet
  sigils: `float n=fbm(q*30.);c=mix(vec3(.050,.040,.075),vec3(.13,.105,.17),n);s=.20;vec2 i0;vec4 cr=vor(q/.040+.35*vn(q*40.),i0);vec2 g=q/.125;g.y+=.46;vec2 i=floor(g),p=(fract(g)-.5)*2.5;float an=t*.25*(mod(i.x,2.)*2.-1.);float r=length(p);p=rot2(an)*p;float l=penta(p,.045);float a=atan(p.y,p.x);l=max(l,step(abs(r-1.08),.06)*step(.5,h1(vec2(floor(a*9.),i.x))));l*=step(.18,vn(q*260.));float pu=.6+.4*sin(t*1.7);float ck=smoothstep(.055,.0,cr.y);c=mix(c,vec3(.93,.90,.82),l);em=vec3(.62,.12,1.5)*ck*(.45+.55*pu)+vec3(.35,.08,.85)*smoothstep(.75,.0,r)*pu*.55+vec3(.55,.42,.80)*l*.35;float wx=step(.80,h1(floor(q/.030)+3.))*step(length(fract(q/.030)-.5),.16);c=mix(c,vec3(.92,.86,.72),wx);em+=vec3(1.4,.75,.2)*step(length(fract(q/.030)-.5+vec2(0.,-.03*sin(t*7.))),.05)*step(.80,h1(floor(q/.030)+3.));if(mt>.5&&dk<.5){s=.6;}`,
  // a hedge that grew round it: green, wet, roses, and it bites
  thorns: `float n=fbm(q*26.);c=mix(vec3(.012,.035,.018),vec3(.035,.085,.030),n);s=.16;vec2 i;vec4 v=vor(q/.0125+.2*vn(q*80.),i);float la=h1(i)*6.28;vec2 d=rot2(la)*v.zw;float lf=step(abs(d.y),.30*(1.-d.x*d.x*5.));vec3 lc=mix(vec3(.045,.20,.055),vec3(.16,.40,.08),h1(i+3.));lc=mix(lc,vec3(.42,.30,.05),step(.90,h1(i+8.)));c=mix(c,lc*(1.-.5*step(abs(d.y),.022)),lf);vec2 b=vine(q+.01,.052);c=mix(c,vec3(.27,.17,.10),b.x);c=mix(c,vec3(.86,.78,.60),b.y);vec2 j;vec4 w=vor(q/.052+3.,j);float r=length(w.zw),th=atan(w.w,w.z);if(h1(j+5.)>.30&&r<.27){float ro=fract(r*11.+th/6.283*2.);c=mix(vec3(.16,.0,.02),mix(vec3(.96,.05,.10),vec3(.62,.0,.05),r*3.7),step(ro,.76));s=.36;}em=vec3(.5,.7,.5)*wet(N,V)*.4;`,
};
const SK_GL2 = {
  // ---------------------------------------------------------------- blood
  tiles: `vec2 g=q/.0205;g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),f=abs(fract(g)-.5);float gr=step(.455,max(f.x,f.y));c=mix(vec3(.86,.88,.84),vec3(.66,.70,.62),h1(i));c*=1.-.35*smoothstep(.5,.8,fbm(q*30.));s=.52;c=mix(c,vec3(.20,.05,.04),gr);float ck=step(.80,h1(i+4.))*smoothstep(.05,.0,abs(fract(g).x-.5+.4*(vn(q*160.)-.5)));c=mix(c,vec3(.12,.02,.02),ck);float b=gore(q*1.15+.11,t)*step(.44,fbm(q*11.+2.)),x=q.x/.030,cx=floor(x),sm=step(.45,h1(vec2(cx,2.)))*step(abs(fract(x)-.5+.1*sin(q.y*60.)),.10+.12*h1(vec2(cx,6.))*vn(vec2(cx,q.y*50.)));b=max(b,sm*step(vn(q*vec2(600.,30.)),.72));c=mix(c,mix(vec3(.30,.0,.01),vec3(.66,.0,.025),fbm(q*40.)),b);s=mix(s,.5,b);${WETB}*.6;`,
  meat: `vec2 w=q+.010*vec2(fbm(q*34.),fbm(q*34.+8.));float a=fbm(w*vec2(16.,44.)),fa=smoothstep(.052,.018,abs(fbm(w*vec2(13.,34.)+4.)-.5)),fb=smoothstep(.030,.008,abs(fbm(w*vec2(30.,70.)+9.)-.5));c=mix(vec3(.38,.008,.022),vec3(.78,.07,.08),a);c=mix(c,vec3(.95,.80,.70),max(fa,fb*.7));s=.44;N=normalize(N+.7*vec3(0.,a-.5,fbm(q*60.)-.5));${WETB}*.9;if(mt>.5&&dk<.5&&abs(N.y)>.75){c=vec3(.95,.88,.74);s=.3;}`,
  ribcage: `float u=(q.x+.018*cos(q.y*24.))/.027,f=fract(u)-.5;float rb=step(abs(f),.25),sh=1.-pow(abs(f)/.25,2.)*.6;float p=.5+.5*sin(t*3.6);c=mix(vec3(.20,.0,.012),vec3(.46,.01,.03),fbm(q*46.));em=vec3(.75,.02,.03)*(1.-rb)*(.15+.5*p*smoothstep(.09,.0,length(q-vec2(.05,.02))));float n=fbm(q*vec2(80.,30.));c=mix(c,mix(vec3(.95,.88,.74),vec3(.72,.56,.40),n)*sh,rb);c=mix(c,vec3(.45,.0,.02),rb*step(.60,fbm(q*30.+floor(u))));s=mix(.46,.22,rb);${WETB}*(1.-rb)*.8;`,
  scab: `vec2 i;vec4 v=vor(q/.0115+.4*vn(q*90.),i);float cr=smoothstep(.13,.02,v.y);c=mix(vec3(.12,.012,.012),vec3(.30,.03,.022),h1(i)*.7+.3*vn(q*200.));c*=.6+.6*v.x;N=normalize(N+vec3(0.,v.w,v.z)*.8);s=.12;c=mix(c,vec3(.80,.0,.03),cr);s=mix(s,.5,cr);em=vec3(.55,.0,.015)*cr*(.5+.3*sin(t*2.+q.x*30.));${WETB}*cr;`,
  hands: `c=mix(vec3(.80,.78,.74),vec3(.62,.60,.57),fbm(q*vec2(12.,50.)));s=.34;float b=0.;for(int k=0;k<2;k++){vec2 g=q/.078+float(k)*vec2(.47,.53),i=floor(g),p=fract(g)-.5;float h=h1(i+float(k)*9.);p=rot2((h-.5)*3.4)*(p*1.08);float d=palm(p);float r=step(d,0.)*step(.30-.25*h,vn(q*210.)*.6+fbm(q*70.)*.55);float dr=step(abs(p.x+.05-.02*sin(q.y*90.)),.022)*step(p.y,-.12)*step(-.5,p.y);b=max(b,max(r,dr*step(.4,h)));}c=mix(c,mix(vec3(.36,.0,.012),vec3(.74,.0,.03),fbm(q*50.)),b);s=mix(s,.5,b);${WETB}*b;`,
  drips: `float x=q.x/.0082,cx=floor(x),h=h1(vec2(cx,1.));c=vec3(.030,.026,.034);s=.74;float sp=.05+.10*h,y=fract((.12-q.y)/.34-t*sp+h*7.);float w=.12+.30*smoothstep(.55,1.,y)*step(y,.985);float d=step(abs(fract(x)-.5+.10*sin(q.y*70.+cx*4.)),w)*step(.22,h);float hd=step(length(vec2((fract(x)-.5)*.0082,(y-.975)*.34)),.0042)*step(.22,h);float b=max(d*step(.12,y),hd);c=mix(c,mix(vec3(.40,.0,.012),vec3(.86,.0,.035),y),b);s=mix(s,.5,b);em=vec3(.30,.0,.012)*b+vec3(1.,.5,.5)*wet(N,V)*(.35+.5*b);`,
  mauled: `c=mix(vec3(.40,.0,.02),vec3(.24,.0,.015),fbm(q*vec2(14.,40.)));s=.42;if(dk>.5&&mt<.5)c=vec3(.05,.03,.035);float g_=0.,e_=0.;vec2 g=q/.090;g.x+=.4*floor(g.y);vec2 i=floor(g),p=fract(g)-.5;p=rot2(-.75+(h1(i)-.5)*.7)*p;for(int k=0;k<4;k++){float o=(float(k)-1.5)*.15,L=.40-.06*abs(float(k)-1.6);float wd=.036*(1.-pow(abs(p.x)/L,2.))*(.7+.6*vn(vec2(p.x*22.,float(k))));float d=abs(p.y-o-.05*p.x*p.x)-max(wd,0.);g_=max(g_,step(d,0.)*step(abs(p.x),L));e_=max(e_,step(d,.016)*step(abs(p.x),L));}c=mix(c,vec3(.10,.0,.005),e_);c=mix(c,vec3(.94,.92,.95)*(.7+.4*vn(q*vec2(500.,90.))),g_);s=mix(s,.80,g_);c=mix(c,vec3(.62,.0,.02),step(.60,fbm(q*36.))*e_);em=vec3(.9,.6,.6)*wet(N,V)*.4;`,
  // ---------------------------------------------------------------- horror
  skulls: `c=vec3(.028,.020,.024);s=.30;float o=0.;vec2 g=q/.052;g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g);float a=skl(rot2((h1(i)-.5)*.9)*(fract(g)-.5)*.98);vec2 h=q/.030+.4;h.x+=.5*mod(floor(h.y),2.);float b=skl(rot2((h1(floor(h))-.5)*1.6)*(fract(h)-.5)*1.02);vec3 bn=mix(vec3(.93,.87,.74),vec3(.62,.50,.36),fbm(q*60.));c=mix(c,bn*.38,step(.5,b)*step(b,1.5));c=mix(c,bn*(.75+.4*h1(i+3.)),step(.5,a)*step(a,1.5));c=mix(c,vec3(.02,.0,.004),step(1.5,a));float r=step(.62,fbm(q*24.+3.));c=mix(c,vec3(.52,.0,.02),r*step(.5,a)*step(a,1.5));em=vec3(1.1,.04,.02)*step(1.5,a)*step(.78,h1(i+9.))*step(-.03,fract(g).y-.5)*(.5+.5*sin(t*2.6+i.x*2.));`,
  teeth: `float z=.046,ro=floor(q.y/z),y=fract(q.y/z);float up=step(.5,y),yy=abs(y-.5)*2.;float x=(q.x+up*.006)/.0112,cx=floor(x),f=abs(fract(x)-.5);float ln=.10+.16*h1(vec2(cx,ro+up*5.));float gm=.60+.10*sin(q.x*560.)*.5+.04*vn(q*200.);float fang=step(.80,h1(vec2(cx,ro+up*3.+2.)));float w=mix(.44,.44*smoothstep(ln*.3,.75,yy),fang);c=vec3(.030,.0,.008);s=.2;float th=step(f,w)*step(mix(ln,.0,fang),yy);c=mix(c,mix(vec3(.95,.88,.68),vec3(.66,.50,.26),smoothstep(.35,.75,yy)+.25*vn(q*120.))*(1.-f*.7),th);s=mix(s,.46,th);float g=step(gm,yy);c=mix(c,mix(vec3(.72,.10,.13),vec3(.40,.02,.05),fbm(q*50.)),g);s=mix(s,.46,g);c=mix(c,vec3(.55,.0,.02),th*step(.62,fbm(q*40.+1.)));em=vec3(1.,.8,.8)*wet(N,V)*.6;`,
  stitched: `vec2 i;vec4 v=vor(q/.050+.12*vn(q*26.),i);float h=h1(i);vec3 k=h<.30?vec3(.80,.62,.50):h<.55?vec3(.62,.58,.50):h<.78?vec3(.52,.50,.42):vec3(.70,.44,.42);c=k*(.80+.3*fbm(q*40.));c=mix(c,vec3(.34,.12,.30),smoothstep(.55,.75,fbm(q*22.+i))*.7);s=.16;float sm=smoothstep(.055,.03,v.y),nr=smoothstep(.20,.05,v.y);c=mix(c,vec3(.55,.05,.07),nr*.65);c=mix(c,vec3(.10,.0,.01),sm);float al=fract((abs(v.z)>abs(v.w)?q.y:q.x)/.0088);float st=step(v.y,.17)*step(.32,al)*step(al,.60);c=mix(c,vec3(.018,.014,.018),st);N=normalize(N+vec3(0.,v.w,v.z)*.25);em=vec3(.6,.4,.4)*wet(N,V)*.25;if(mt>.5&&dk<.5&&abs(N.y)>.85){c=vec3(.7,.68,.66);s=.72;}`,
  widow: `c=vec3(.022,.018,.026);s=.46;vec2 g=q/.092;g.x+=.5*mod(floor(g.y+.45),2.);g.y+=.45;vec2 i=floor(g),p=fract(g)-.5+.10*(h2(i)-.5);float r=length(p),a=atan(p.y,p.x);float sp=abs(fract(a/6.283*9.+h1(i))-.5);float web=step((.5-sp)*r,.0055);float sag=r*(1.+.16*cos((fract(a/6.283*9.+h1(i))-.5)*6.283));web=max(web,band(fract(sag/.13)-.5,.045)*step(.07,r));web*=step(r,.60);c=mix(c,vec3(.80,.80,.86),web);s=mix(s,.6,web);vec2 b=rot2(.5*sin(t*.8+h1(i)*9.)+h1(i)*6.)*(p-vec2(.03,.0))*.60;float bo=min(length(b*vec2(1.,.82))-.080,length(b-vec2(0.,.105))-.040);float lg=1.;for(int k=0;k<4;k++){float o=-.03+float(k)*.045,ky=.05*sin(t*5.+float(k)*2.)*.3;vec2 m=vec2(abs(b.x),b.y);vec2 kn=vec2(.13,.055+o*2.2+ky);lg=min(lg,min(cap2(m,vec2(.03,.05+o*.4),kn,.008),cap2(m,kn,vec2(.20,o*3.4-.03),.006)));}float on=step(.18,h1(i+6.));c=mix(c,vec3(.45,.0,.02),on*step(min(bo,lg),.009));c=mix(c,vec3(.02,.008,.012),on*step(min(bo,lg),0.));float hg=step(abs(b.x),.010+abs(b.y+.01)*.62)*step(abs(b.y+.01),.050);c=mix(c,vec3(.98,.02,.04),on*hg*step(bo,0.));em=vec3(.9,.0,.02)*on*hg*step(bo,0.)*.8+vec3(.7)*wet(N,V)*.4;`,
  maggots: `c=mix(vec3(.13,.012,.018),vec3(.32,.03,.03),fbm(q*50.));s=.42;float sh=0.;for(int k=0;k<3;k++){vec2 g=q/.030+float(k)*vec2(.37,.61),i=floor(g),p=fract(g)-.5;float h=h1(i+float(k)*7.);p=rot2(h*6.28+.35*sin(t*(1.5+h*2.)+h*20.))*p;p.y+=.07*sin(p.x*9.+t*(3.+h*3.)+h*9.);float d=cap2(p,vec2(-.24,0.),vec2(.24,0.),.105*(1.-.35*p.x));if(h>.28){c=mix(c,vec3(.05,.0,.005),step(d,.045));float in_=step(d,0.);vec3 m=mix(vec3(.96,.90,.72),vec3(.78,.62,.42),step(.5,fract(p.x*13.)))*(1.-.55*smoothstep(-.10,.0,d));m=mix(m,vec3(.16,.07,.03),step(.25,p.x));c=mix(c,m,in_);s=mix(s,.44,in_);}}em=vec3(1.,.85,.8)*wet(N,V)*.5;`,
  xray: `float f=1.-max(dot(N,V),0.);c=vec3(.006,.016,.034);s=.30;float x=q.x/.034,b=fract(x)-.5;float sp=smoothstep(.016,.008,abs(q.y-.012))*(.55+.45*smoothstep(.40,.30,abs(b)));float rb=smoothstep(.13,.05,abs(b+.30*pow(abs(q.y-.012)/.06,1.4)))*step(abs(q.y-.012),.085);float n=.75+.4*fbm(q*70.);vec2 g=q/.16;vec2 i=floor(g),p=(fract(g)-.5)*1.7;float sk=skl(p);float v=max(sp,rb*.62)*n;v=mix(v,step(sk,1.5)*.95*n,step(.5,sk));em=vec3(.42,.80,1.05)*v*(.80+.08*sin(t*31.))+vec3(.05,.17,.34)*f*f*1.6;em+=vec3(.9,.04,.05)*step(.5,skl((fract(q/.05)-.5)*3.2))*0.;`,
  nightmare: `vec2 w=q*11.;w+=1.3*vec2(fbm(w*.7+t*.16),fbm(w*.7+5.-t*.13));w+=.9*vec2(fbm(w*1.4+t*.09),fbm(w*1.4+9.));float f=fbm(w),g=abs(fbm(w*1.7+3.+t*.1)-.5);c=mix(vec3(.02,.0,.035),vec3(.20,.0,.26),f);s=.36;em=vec3(.95,.04,.55)*smoothstep(.55,.80,f)*.9+vec3(.38,.02,.95)*smoothstep(.45,.20,f)*.55+vec3(1.5,.5,1.2)*smoothstep(.030,.0,g)*(.4+.6*smoothstep(.3,.7,fbm(w*.5+t*.4)));vec2 i=floor(q/.0022);em+=step(.988,h1(i))*vec3(1.3,1.1,1.5)*pow(.5+.5*sin(t*3.+h1(i+2.)*30.),4.);`,
  current: `c=mix(vec3(.012,.018,.030),vec3(.05,.07,.10),fbm(q*vec2(16.,50.)));s=.62;float tk=floor(t*11.);vec2 w=q+.018*(vec2(fbm(q*30.+t*.9),fbm(q*30.+9.-t*.8))-.5);float a=abs(fbm(w*13.+vec2(t*.35,0.))-.5),b=abs(fbm(w*27.+4.-vec2(t*.5,0.))-.5);float k=step(.25,h1(vec2(floor(q.x/.06),tk)));float l=smoothstep(.026,.0,a)*(.55+.45*k),l2=smoothstep(.022,.0,b)*k*.6;em=vec3(.45,.95,1.6)*(l+l2)+vec3(.05,.22,.60)*smoothstep(.16,.0,a)*.7;`,
  jester: `vec2 g=vec2(q.x/.034+q.y/.052,q.x/.034-q.y/.052);vec2 i=floor(g),f=abs(fract(g)-.5);float h=mod(i.x+i.y,2.);float r=step(.72,h1(i+2.));c=mix(vec3(.92,.89,.84),mix(vec3(.030,.024,.032),vec3(.74,.0,.04),r),h);s=.42;c=mix(c,vec3(.95,.66,.18),step(.472,max(f.x,f.y)));s=mix(s,.74,step(.472,max(f.x,f.y)));vec2 p=(fract(g)-.5);p=vec2(p.x+p.y,p.x-p.y);float gr=step(abs(length(p-vec2(0.,.22))-.40),.045)*step(p.y,.0);gr=max(gr,step(length(vec2(abs(p.x)-.15,p.y-.17)*vec2(1.6,1.)),.085));c=mix(c,vec3(.70,.0,.03),gr*(1.-h)*step(.55,h1(i+7.)));float b=gore(q*.8+.3,t);c=mix(c,vec3(.46,.0,.018),b*step(.35,vn(q*9.+2.)));em=vec3(.9,.7,.7)*wet(N,V)*.4;`,
  maneater: `float w=sin(q.x*70.+8.*fbm(q*vec2(11.,20.))+7.*abs(q.y*9.));float k=smoothstep(.10,.32,w-.55*smoothstep(.02,.10,abs(q.y)));c=mix(vec3(.98,.42,.04),vec3(.94,.76,.46),smoothstep(-.02,-.09,q.y));c*=.8+.35*vn(q*vec2(420.,120.));c=mix(c,vec3(.022,.012,.010),k);s=.10;float b=smoothstep(.56,.62,fbm(q*19.+6.));c=mix(c,vec3(.50,.0,.018),b);s=mix(s,.46,b);${WETB}*b*.8;if(mt>.5&&dk<.5&&abs(N.y)>.82){c=vec3(1.,.70,.24);s=.78;}`,
  redsun: `float pg=vn(q*vec2(30.,300.));c=vec3(.93,.89,.80)*(.90+.12*pg);s=.10;vec2 g=q/.118;vec2 i=floor(g),p=fract(g)-.5;float r=length(p);c=mix(c,vec3(.80,.02,.03),step(r+.03*vn(q*120.),.30));float y=q.y+.022*sin(q.x*17.+1.)+.010*sin(q.x*41.);float br=step(abs(y-.018),.020*vn(vec2(q.x*20.,3.))+.004)*step(.30,vn(vec2(q.x*16.,q.y*900.)));float b2=step(abs(q.y+.045+.03*sin(q.x*12.)),.012*vn(vec2(q.x*30.,8.)))*step(.32,vn(vec2(q.x*20.,q.y*1100.)));c=mix(c,vec3(.03,.025,.03),max(br,b2));vec2 j;vec4 v=vor(q/.012,j);c=mix(c,vec3(.04,.03,.03),step(v.x,.10*h1(j))*step(.80,h1(j+3.)));c=mix(c,vec3(.55,.0,.02),step(v.x,.30*h1(j+1.))*step(.92,h1(j+6.)));if(mt>.5&&dk<.5&&abs(N.y)>.8){c=vec3(.92,.66,.30);s=.76;}`,
  // ---------------------------------------------------------------- one for every colour
  c_red: tone_(".80,.0,.03", ".36,.0,.02", "8."),
  c_orange: tone_("1.,.34,.0", ".50,.10,.0", "7."),
  c_yellow: tone_("1.,.78,.03", ".12,.09,.02", "9."),
  c_green: tone_(".10,.62,.08", ".62,1.,.12", "2.", "em+=vec3(.14,.55,.02)*T_.a*(.5+.4*sin(t*2.6+q.x*20.));"),
  c_teal: tone_(".0,.52,.50", ".0,.22,.25", "3."),
  c_blue: tone_(".03,.17,.86", ".55,.80,1.", "4.", "em+=vec3(.05,.22,.6)*T_.a*.6;"),
  c_purple: tone_(".36,.05,.66", ".12,.01,.22", "0."),
  c_pink: tone_("1.,.30,.60", ".62,.03,.26", "1."),
  c_white: tone_(".93,.92,.90", ".66,.62,.62", "4."),
  c_grey: tone_(".42,.42,.45", ".20,.20,.22", "6."),
  c_black: tone_(".020,.018,.022", ".10,.09,.11", "5."),
  c_brown: tone_(".36,.18,.08", ".16,.07,.03", "6."),
  // ---------------------------------------------------------------- only out of a shoebox
  patent: `float w=abs(fbm(q*vec2(26.,9.))-.5);c=mix(vec3(.012,.008,.012),vec3(.07,.05,.06),smoothstep(.03,.0,w));s=.74;N=normalize(N+vec3(0.,fbm(q*30.)-.5,0.)*.5);float u=step(N.y,-.30);c=mix(c,vec3(.80,.0,.03),u);em=vec3(1.,.85,.9)*wet(N,V)*.7+vec3(.30,.0,.01)*u;`,
  croc: `vec2 i;float bl=smoothstep(-.03,.03,q.y);vec4 v=vor(vec2(q.x/mix(.030,.014,bl),q.y/mix(.013,.010,bl)),i);float e=smoothstep(.20,.05,v.y);c=mix(vec3(.50,.0,.05),vec3(.17,.0,.022),h1(i)*.6+.5*smoothstep(.0,.5,v.x));c=mix(c,vec3(.018,.0,.004),e);N=normalize(N-vec3(0.,v.w,v.z)*1.3);s=.46;em=vec3(1.,.5,.5)*wet(N,V)*.8*(1.-e);if(mt>.5&&dk<.5&&abs(N.y)>.9){c=vec3(1.,.66,.2);s=.78;}`,
  satin: `float f=fbm(q*vec2(9.,22.)+vec2(t*.05,0.)+1.6*fbm(q*7.)),h=.5+.5*sin(f*26.);c=mix(vec3(.16,.0,.02),vec3(.86,.02,.08),h*h);s=.34;em=vec3(1.,.45,.5)*pow(h,8.)*.45;`,
  quilt: `vec2 g=vec2(q.x+q.y,q.x-q.y)/.026;vec2 i=floor(g),p=fract(g)-.5;float e=max(abs(p.x),abs(p.y));c=vec3(.030,.022,.028);N=normalize(N+vec3(0.,p.x-p.y,p.x+p.y)*1.3);s=.34;float st=step(.45,e)*step(.4,fract((abs(p.x)>abs(p.y)?p.y:p.x)*9.));c=mix(c,vec3(.85,.0,.04),st);vec2 k=fract(g+.5)-.5;float sd=step(length(k),.14);c=mix(c,vec3(1.,.72,.25),sd);s=mix(s,.8,sd);em=vec3(1.,.9,.9)*wet(N,V)*.35;`,
  gilt: `vec2 i;vec4 v=vor(q/.030+.5*vn(q*50.),i);float g=step(.34,h1(i)*.5+fbm(q*26.)*.6);c=mix(vec3(.018,.010,.014),mix(vec3(1.,.70,.22),vec3(.72,.42,.08),fbm(q*80.)),g);s=mix(.3,.8,g);float cr=smoothstep(.06,.01,v.y);c=mix(c,vec3(.10,.0,.01),cr);em=vec3(.28,.14,.02)*g*(1.-cr)+vec3(.8,.0,.03)*cr*(.4+.4*sin(t*2.));`,
  letters: `float n=fbm(q*18.+vec2(0.,-t*.12)),e=fbm(q*46.+vec2(0.,-t*.25));c=mix(vec3(.02,.014,.014),vec3(.12,.09,.085),fbm(q*60.));s=.06;float k=smoothstep(.08,.0,abs(n-.5-.10*(e-.5)));em=vec3(2.,.45,.03)*k*(.5+.8*e)+vec3(2.2,1.2,.3)*step(.988,h1(floor((q+vec2(0.,-t*.02))/.0026)));c*=1.-k;`,
  opal: `vec2 i;vec4 v=vor(q/.0075+.8*vn(q*70.),i);float f=max(dot(N,V),0.),n=fbm(q*14.+2.*fbm(q*8.)),h=h1(i);vec3 r=.5+.5*cos(6.283*(vec3(.0,.28,.62)+f*1.2+h*.35+n*1.8+t*.07));float on=smoothstep(.40,.62,fbm(q*24.+h*1.2+vec2(t*.03,0.)));c=mix(vec3(.018,.010,.028),r*.55,on);s=.5;em=r*on*(.25+.45*step(.7,fract(h*7.+t*.18+f)));em+=vec3(.8,.8,1.)*wet(N,V)*.5;`,
  carat: `vec2 i;vec4 v=vor(q/.0088,i);float h=h1(i+11.);N=normalize(N+(vec3(h1(i),h1(i+3.),h1(i+7.))-.5)*1.5);float g=pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),7.),tw=step(.93,fract(h1(i+5.)+t*.20+dot(N,V))),d=step(.90,h);c=mix(mix(vec3(.62,.0,.045),vec3(.24,.0,.03),h1(i+1.)),vec3(.03,.012,.02),step(h,.26));c=mix(c,vec3(.70,.74,.86),d);c*=.55+.75*smoothstep(.0,.35,v.y);s=.62;em=vec3(1.,.35,.4)*g*.7+vec3(1.5,1.1,1.2)*tw*.8+vec3(.22,.0,.02)*(1.-d)*step(.26,h);`,
};
const SKINS_B = [
  { id: "tiles", n: "Slaughterhouse", t: "Hose it down and start again", g: "blood", a: 1 },
  { id: "meat", n: "Prime cut", t: "Marbled, raw and still twitching", g: "blood" },
  { id: "ribcage", n: "Open chest", t: "The heart is in there somewhere", g: "blood", a: 1 },
  { id: "scab", n: "Scab", t: "Do not pick at it", g: "blood", a: 1 },
  { id: "hands", n: "Last touch", t: "They all tried to push it away", g: "blood" },
  { id: "drips", n: "Bleeding out", t: "It runs and it never runs dry", g: "blood", a: 1 },
  { id: "mauled", n: "Mauled", t: "Something had it before you", g: "blood" },
  { id: "skulls", n: "Mass grave", t: "Some of them still look at you", g: "horror", a: 1 },
  { id: "teeth", n: "Grinder", t: "Row after row after row", g: "horror" },
  { id: "stitched", n: "Skin trade", t: "Made out of everybody", g: "horror" },
  { id: "widow", n: "Black widow", t: "The red ones are awake", g: "horror", a: 1 },
  { id: "maggots", n: "Crawling", t: "Hold still, they tickle", g: "horror", a: 1 },
  { id: "xray", n: "Autopsy", t: "Hold your breath, do not move", g: "horror", a: 1 },
  { id: "nightmare", n: "Night terror", t: "You were awake the whole time", g: "horror", a: 1 },
  { id: "current", n: "Electric chair", t: "Third time it finally worked", g: "horror", a: 1 },
  { id: "jester", n: "Last laugh", t: "The party ended badly", g: "horror", a: 1 },
  { id: "maneater", n: "Man eater", t: "It learned the taste", g: "horror" },
  { id: "redsun", n: "Red sun", t: "Ink, paper and somebody's throat", g: "horror" },
  { id: "c_red", n: "Red", t: "Artery red, skulls under the paint", g: "colour" },
  { id: "c_orange", n: "Orange", t: "Pumpkin guts, running down", g: "colour" },
  { id: "c_yellow", n: "Yellow", t: "Do not cross this line", g: "colour" },
  { id: "c_green", n: "Green", t: "Poison in the veins", g: "colour", a: 1 },
  { id: "c_teal", n: "Teal", t: "Scales of something drowned", g: "colour" },
  { id: "c_blue", n: "Blue", t: "Cracked ice, blue lips", g: "colour" },
  { id: "c_purple", n: "Purple", t: "The colour of a bruise", g: "colour" },
  { id: "c_pink", n: "Pink", t: "Sweet, with thorns", g: "colour" },
  { id: "c_white", n: "White", t: "Bled dry and cracked", g: "colour" },
  { id: "c_grey", n: "Grey", t: "Ashes to ashes", g: "colour" },
  { id: "c_black", n: "Black", t: "Black crosses on black", g: "colour" },
  { id: "c_brown", n: "Brown", t: "Grave dirt", g: "colour" },
  { id: "patent", n: "Patent", t: "Black on top, red where it touches you", g: "box", w: 20 },
  { id: "croc", n: "Cold blooded", t: "It was still moving when they cut it", g: "box", w: 20 },
  { id: "satin", n: "Coffin lining", t: "Soft all the way down", g: "box", a: 1, w: 20 },
  { id: "quilt", n: "Padded cell", t: "Stitched so nobody hears", g: "box", w: 20 },
  { id: "gilt", n: "Blood money", t: "The gold is thin, what is under it is not", g: "box", a: 1, w: 9 },
  { id: "letters", n: "Love letters", t: "She burned every one of them", g: "box", a: 1, w: 9 },
  { id: "opal", n: "Bad luck", t: "Never the same twice", g: "box", a: 1, w: 9 },
  { id: "carat", n: "Till death", t: "Diamonds and rubies, off somebody's finger", g: "box", a: 1, w: 5 },
];
const SK_KIND = { veins: "blood", glass: "blood", gore: "blood", bone: "horror", hellfire: "horror", scripture: "horror", thorns: "horror", sigils: "horror", verse: "horror", eyes: "horror" };
