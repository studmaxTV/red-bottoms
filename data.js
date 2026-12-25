// data.js: settings, keys, guns, girls, audio
'use strict';
const $=i=>document.getElementById(i),TOUCH=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
const SAVE={get(k,d){try{const v=localStorage.getItem('rb_'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('rb_'+k,JSON.stringify(v))}catch{}}};
const opt={sens:SAVE.get('sens',1),mus:SAVE.get('mus',.55),sfx:SAVE.get('sfx',.8),px:SAVE.get('px3',TOUCH?340:440),fov:SAVE.get('fov',92),fp:SAVE.get('fp',0),diff:SAVE.get('diff',1),shake:SAVE.get('shake',.8),aid:SAVE.get('aid',1),flip:SAVE.get('flip',1),nums:SAVE.get('nums',1),blur:SAVE.get('blur',1),hint:SAVE.get('hint',1)};
// ---------------------------------------------------------------- keys: every action can be moved
const ACT=[['fwd','Forward','KeyW'],['back','Back','KeyS'],['left','Left','KeyA'],['right','Right','KeyD'],['jump','Jump','Space'],['sprint','Sprint','ShiftLeft'],['slide','Slide','ControlLeft'],['dash','Dash','KeyV'],['view','First or third person','KeyC'],['fire','Shoot','Mouse0'],['zoom','Zoom','Mouse1'],['slash','Slash','Mouse2'],['grab','Grab a rail, wire or wall','KeyF'],['block','Parry','KeyG'],['up','Launch, or spike in the air','KeyQ'],['sig','Power','KeyE'],['fin','Finisher','KeyX'],['rel','Reload','KeyR'],['g1','Gun 1','Digit1'],['g2','Gun 2','Digit2'],['swap','Swap gun','Wheel']];
const BIND=Object.assign(Object.fromEntries(ACT.map(a=>[a[0],a[2]])),SAVE.get('bind',{}));if(BIND.block===BIND.grab)BIND.block='KeyG';let KMAP={};const remap=()=>{KMAP={};for(const a of ACT)if(BIND[a[0]])KMAP[BIND[a[0]]]=a[0]};remap();
const keyId=k=>k.replace(/^(Shift|Control|Alt|Meta)Right$/,'$1Left');
const keyName=k=>!k?'None':({Mouse0:'Left click',Mouse1:'Middle click',Mouse2:'Right click',Mouse3:'Mouse 4',Mouse4:'Mouse 5',Wheel:'Wheel',Space:'Space',ShiftLeft:'Shift',ControlLeft:'Ctrl',AltLeft:'Alt',MetaLeft:'Cmd',Escape:'Esc',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',CapsLock:'Caps'}[k]||k.replace(/^Key|^Digit|^Arrow/,'').replace('Numpad','Num '));
// ---------------------------------------------------------------- guns. ch: crosshair shape, mg: how much a near miss is forgiven, kk: how hard it climbs
const GUNS={
 revolver:{n:'Twin six-irons',pose:'dual',dmg:42,rof:.145,mag:12,spr:.004,fx:'revolver',col:[1,.35,.2],kick:.10,sh:.05,mz:.38,mg:1,kk:.5,ch:'cross',b:[3,3,4],t:'Quick and dead accurate'},
 blick:{n:'Black blick',pose:'pistol',dmg:18,rof:.05,mag:33,spr:.017,fx:'blick',col:[1,.7,.3],kick:.085,sh:.03,mz:.23,mg:1.1,kk:.9,ch:'tri',b:[3,5,2],t:'The switch is on. Hold it down'},
 pblick:{n:'Pink blick',pose:'pistol',dmg:23,rof:.034,mag:32,spr:.009,burst:4,gap:.17,fx:'pblick',col:[1,.35,.75],kick:.06,sh:.025,mz:.23,mg:1.1,kk:.55,spd:1.1,ch:'four',b:[3,4,4],t:'Four at a time. You run faster'},
 pbblick:{n:'Peanut butter blick',pose:'pistol',dmg:21,rof:.088,mag:24,spr:.006,fx:'pbblick',col:[1,.6,.2],kick:.10,sh:.04,mz:.27,mg:1.2,kk:.6,stick:5,ch:'drip',b:[4,3,4],t:'Rounds stick. Five on one body and they pop'},
 dpblick:{n:'Twin pink blicks',m:'pblick',pose:'dual',dmg:15,rof:.026,mag:66,spr:.042,fx:'pblick',col:[1,.35,.75],kick:.07,sh:.028,mz:.23,mg:.9,kk:.7,ch:'box',b:[2,5,1],t:'Twice the pink, half the aim'},
 rifle:{n:'Railed carbine',pose:'rifle',dmg:19,rof:.074,mag:40,spr:.010,fx:'rifle',col:[1,.7,.3],kick:.05,sh:.026,mz:.66,mg:1,kk:.35,ch:'tee',b:[3,4,4],t:'Steady at any distance'},
 dmr:{n:'Rib cracker',pose:'rifle',dmg:58,rof:.165,mag:14,spr:.001,fx:'dmr',col:[1,.9,.7],kick:.16,sh:.07,mz:.80,mg:.8,kk:.8,hs:2.2,ch:'dot',b:[4,3,5],t:'Click fast, hit heads'},
 lmg:{n:'The choir',pose:'gun2h',dmg:20,rof:.056,mag:120,spr:.034,tight:.010,fx:'lmg',col:[1,.5,.2],kick:.06,sh:.034,mz:.78,mg:1,kk:.25,spd:.9,ch:'wide',b:[3,5,3],t:'Gets tighter the longer it sings'},
 smg:{n:'Chatter teeth',pose:'dual',dmg:12,rof:.040,mag:72,spr:.034,fx:'smg',col:[1,.5,.4],kick:.05,sh:.02,mz:.32,mg:1.1,kk:.3,spd:1.12,ch:'box',b:[2,5,2],t:'You run faster holding these'},
 shotgun:{n:'Gold sawed-off',pose:'gun2h',dmg:16,rof:.46,mag:6,spr:.066,pel:10,fx:'shotgun',col:[1,.35,.6],kick:.3,sh:.16,mz:.44,push:1.5,mg:.5,kk:1.6,ch:'ring',b:[5,2,1],t:'Up close it deletes people'},
 sweeper:{n:'Street sweeper',pose:'gun2h',dmg:11,rof:.20,mag:12,spr:.058,pel:7,fx:'sweeper',col:[1,.5,.15],kick:.2,sh:.09,mz:.53,push:.8,mg:.5,kk:.9,ch:'ring',b:[4,4,1],t:'Twelve shells. Do not let go'},
 cannon:{n:'Cross cannon',pose:'gun2h',dmg:118,rof:.40,mag:6,spr:.001,fx:'cannon',col:[.9,.9,1],kick:.30,sh:.16,mz:.47,pierce:1,push:7,mg:.9,kk:1.4,ch:'circle',b:[4,2,4],t:'Goes through everyone'},
 sniper:{n:'Widow',pose:'rifle',dmg:150,rof:.58,mag:5,spr:.0,fx:'sniper',col:[1,.15,.2],kick:.32,sh:.14,mz:1.16,pierce:1,scope:1,hs:2.4,push:9,mg:.75,kk:1.6,ch:'long',b:[5,2,5],t:'Fires the instant you click. Zoom hits harder'},
 stake:{n:'Stake thrower',pose:'rifle',dmg:98,rof:.46,mag:6,spr:.0,fx:'stake',col:[.9,.9,1],kick:.22,sh:.08,mz:.62,proj:'stake',mg:1,kk:.8,ch:'chev',b:[4,3,3],t:'Nails them to the wall'},
 jackgun:{n:'Jack in the box',pose:'gun2h',dmg:150,rof:.70,mag:4,spr:.0,fx:'spring',col:[1,.4,.1],kick:.3,sh:.1,mz:.4,proj:'jack',mg:1,kk:1,ch:'arc',b:[5,1,2],t:'Three cranks, then boom. Launches you too'}};
const GUNS_NEW={
 handcannon:{n:'Heirloom',pose:'pistol',dmg:92,rof:.35,mag:5,spr:.002,fx:'cannon',col:[1,.75,.3],kick:.34,sh:.15,mz:.38,push:4,hs:2.2,mg:.8,kk:1.7,ch:'circle',b:[5,2,4],t:'Five gold rounds. Aim for the head'},          // dps 263, ttk .35, one headshot 202
 drumblick:{n:'Chrome drum',pose:'pistol',dmg:16,rof:.052,mag:60,spr:.026,fx:'blick',col:[.85,.9,1],kick:.075,sh:.03,mz:.23,mg:1.1,kk:.75,ch:'tri',b:[3,5,2],t:'Sixty rounds before you have to think'},          // dps 308, ttk .31
 coachgun:{n:'Two triggers',pose:'pistol',dmg:15,rof:.10,mag:2,spr:.082,pel:11,burst:2,gap:.20,fx:'shotgun',col:[1,.45,.2],kick:.40,sh:.20,mz:.30,push:1.3,mg:.45,kk:2.1,ch:'ring',b:[5,1,1],t:'One click empties both barrels'},   // 330 a pull, one pull each 1.0s, dps 330(r), ttk .10 in touching range
 lever:{n:'Undertaker',pose:'rifle',dmg:76,rof:.30,mag:9,spr:.002,fx:'dmr',col:[1,.8,.45],kick:.20,sh:.08,mz:.76,hs:2,push:1.5,mg:.9,kk:1,ch:'dot',b:[4,2,5],t:'Slow, loud and right on the mark'},                 // dps 253, ttk .30
 bonebow:{n:'Wishbone',pose:'rifle',dmg:46,rof:.19,mag:12,spr:0,fx:'stake',col:[.9,.9,1],kick:.11,sh:.04,mz:.56,proj:'stake',pm:'boltp',mg:1.1,kk:.4,spd:1.05,ch:'chev',b:[3,4,3],t:'Twelve quick bolts. They pin too'},     // dps 242, ttk .38 + flight
 nailer:{n:'Coffin nails',pose:'pistol',dmg:12,rof:.056,mag:48,spr:.013,fx:'smg',col:[1,.55,.35],kick:.045,sh:.02,mz:.34,mg:1.1,kk:.35,stick:8,ch:'drip',b:[3,5,3],t:'Nails stay in. Eight on one body and they pop'},     // dps 214 + pop 88 per 8 = 410, ttk .45 (pop at .39)
 gatling:{n:'Pallbearer',pose:'gun2h',dmg:14,rof:.036,mag:200,spr:.060,tight:.016,fx:'lmg',col:[1,.6,.25],kick:.045,sh:.03,mz:.84,mg:1,kk:.2,spd:.76,ch:'wide',b:[4,5,2],t:'You walk slow. They stop walking'},           // dps 389, ttk .25, wild for the first second
 eyegun:{n:'Evil eye',pose:'gun2h',dmg:72,rof:.44,mag:6,spr:0,fx:'spring',col:[1,.12,.1],kick:.22,sh:.08,mz:.40,proj:'eye',mg:1,kk:.8,ch:'arc',b:[3,2,4],t:'It bounces, and it looks for the next one'},             // dps 164 on one, up to 5 bodies a shot
 bellgun:{n:'Dead ringer',pose:'gun2h',dmg:10,rof:.52,mag:8,spr:.120,pel:12,fx:'bell',col:[1,.85,.55],kick:.30,sh:.14,mz:.40,push:2.4,mg:.5,kk:1,ch:'ring',b:[3,2,1],t:'Hurts a little, throws them a long way'},          // dps 230 all pellets, ttk .52, 28 m/s shove up close
 organ:{n:'Midnight mass',pose:'gun2h',dmg:70,rof:.10,mag:10,spr:0,burst:5,gap:.95,fx:'cannon',col:[1,.5,.2],kick:.16,sh:.10,mz:.68,proj:'rocket',mg:.8,kk:.7,spd:.88,ch:'box',b:[5,2,3],t:'Five pipes, five rockets, then a breath'}, // 270 a volley each 1.35s, dps 200 + splash, ttk .10
 flare:{n:'Twin hellfires',pose:'dual',dmg:92,rof:.23,mag:10,spr:0,fx:'shotgun',col:[1,.5,.15],kick:.18,sh:.06,mz:.24,proj:'flare',mg:1.1,kk:.6,ch:'cross',b:[3,3,3],t:'Small fires, one from each hand'},              // dps 200 + splash, ttk .46
 harpoon:{n:'Whaler',pose:'rifle',dmg:205,rof:.85,mag:2,spr:0,fx:'stake',col:[.85,.9,1],kick:.36,sh:.16,mz:.92,proj:'stake',pm:'harpp',pv:120,mg:1,kk:1.6,ch:'long',b:[5,1,4],t:'Two harpoons. One is usually enough'}};    // dps 228(r), ttk one hit
Object.assign(GUNS,GUNS_NEW);
const GK=Object.keys(GUNS),HD_=B.head,CH_=B.chest;
const hair=(c,l,w,A,x={})=>A.map(([o,d,k=1])=>({b:HD_,o,d,l:l*k,w,c,...x}));
// combo steps: [pose, seconds, damage, reach, shove, hits]
// ---------------------------------------------------------------- blades. combo steps: [pose, seconds, damage, reach, shove, hits]. st: hurt, speed, reach out of 5
const BLADES={
 sickle:{sn:'Twin sickles',bt:'Fastest blades in the game',st:[2,5,2],sw:'sickle',two:1,bl:.55,combo:[[0,.21,30,2.7,2],[1,.21,30,2.7,2],[0,.19,30,2.7,2],[1,.19,30,2.7,2],[4,.36,36,3.1,8,2]]},
 cross:{sn:'Crucifix greatsword',bt:'Slow, huge swings',st:[5,1,5],sw:'cross',bl:1,combo:[[0,.42,88,3.7,6],[1,.42,88,3.7,6],[2,.54,155,3.8,11]]},
 kunai:{sn:'Wire kunai',bt:'Lunges the furthest',st:[2,5,3],sw:'kunai',bl:.55,lunge:1.45,combo:[[1,.20,34,2.8,2],[0,.20,34,2.8,2],[5,.26,62,3.4,7]]},
 chainsaw:{sn:'Chainsaw',bt:'The last hit keeps cutting',st:[4,2,3],sw:'chainsaw',bl:.95,combo:[[0,.31,48,2.9,4],[1,.31,48,2.9,4],[5,.70,20,3.0,1,7]]},
 fists:{sn:'Fists',bt:'Jabs in close, no blade needed',st:[2,5,1],sw:null,fist:1,two:1,bl:.2,combo:[[5,.15,24,2.4,1.5],[5,.15,24,2.4,1.5],[5,.15,24,2.4,1.5],[0,.22,40,2.6,5],[3,.30,74,2.6,10]]},
 armblade:{sn:'Arm blades',bt:'Long reach on both arms',st:[3,4,4],sw:'armblade',two:1,arm:1,bl:.95,combo:[[0,.24,38,3.2,3],[1,.24,38,3.2,3],[2,.30,64,3.4,6],[4,.38,40,3.4,8,2]]},
 cleaver:{sn:'Twin cleavers',bt:'Heavy chops, quick hands',st:[4,4,2],sw:'cleaver',two:1,bl:.5,combo:[[2,.23,42,2.7,2],[0,.21,36,2.7,2],[1,.21,36,2.7,2],[2,.30,72,2.9,8]]},
 katana:{sn:'Katana',bt:'Long and clean',st:[4,3,5],sw:'katana',bl:1.05,lunge:1.2,combo:[[0,.25,52,3.6,3],[1,.25,52,3.6,3],[3,.27,56,3.5,4],[2,.34,104,3.7,9]]}};
const GIRLS=[
 {k:'ribs',n:'Ribs',blade:'sickle',guns:['revolver','smg'],sig:'Bone storm',sd:'Spin through a crowd and cut everything in reach',d:'Fastest blades in the game',col:[1,.2,.25],fl:[.55,.03,.10],
  tl:[...hair([.05,.04,.13],.62,.05,[[[.05,.04,-.10],[.1,-.8,-.7]],[[-.05,.04,-.10],[-.1,-.8,-.7]],[[0,.08,-.11],[0,-.7,-.8]]]),{b:CH_,o:[.04,.18,-.10],d:[.2,-.3,-1],l:1.1,w:.07,n:6,c:[.32,.01,.02],fl:1},{b:CH_,o:[-.02,.18,-.10],d:[-.2,-.4,-1],l:.85,w:.06,n:5,c:[.26,.0,.02],fl:1}]},
 {k:'vesper',n:'Vesper',blade:'cross',guns:['cannon','stake'],sig:'Judgement',sd:'Leap up, then drop the cross on everyone below',d:'Slow, huge swings',col:[.95,.9,1],fl:[.28,.16,.62],
  tl:[...hair([.025,.025,.035],.6,.055,[[[.05,.03,-.10],[.1,-.8,-.7]],[[-.05,.03,-.10],[-.1,-.8,-.7]]]),{b:B.root,o:[.10,.06,-.11],d:[.25,-.7,-.8],l:.95,w:.11,n:5,c:[.03,.03,.04],fl:1,sh:.3},{b:B.root,o:[-.10,.06,-.11],d:[-.25,-.7,-.8],l:.95,w:.11,n:5,c:[.03,.03,.04],fl:1,sh:.3}]},
 {k:'mask',n:'Mask',blade:'kunai',guns:['rifle','sniper'],sig:'Blink strike',sd:'Throw the knife, appear where it lands',d:'In your face, then gone',col:[.75,.8,1],fl:[.05,.22,.60],
  tl:[1,-1].flatMap(s=>hair([.03,.03,.04],.78,.055,[[[s*.125,.085,-.045],[s*.6,-.8,-.2]],[[s*.120,.075,-.055],[s*.35,-.9,-.5],.9],[[s*.130,.075,-.03],[s*.7,-.9,.1],.85]],{n:6}))},
 {k:'riot',n:'Mercy',blade:'chainsaw',guns:['shotgun','sweeper'],sig:'Meat hook',sd:'Hook up to three of them, reel them in, saw them all',d:'Loud, close and messy',col:[1,.35,.7],fl:[.75,.30,.02],
  tl:hair([.03,.027,.035],.75,.06,[[[.06,.02,-.12],[.2,-.8,-.7]],[[-.06,.02,-.12],[-.2,-.8,-.7]],[[0,.04,-.13],[0,-.7,-.8]]],{fl:1})},
 {k:'knox',n:'Knox',blade:'fists',guns:['blick','cannon'],sig:'Haymaker',sd:'One punch. They fly, and hit whoever is behind them',d:'Jabs in close, no blade needed',col:[1,.15,.12],fl:[.62,.02,.03],
  tl:hair([.03,.03,.04],.92,.05,[[[0,.10,-.14],[0,-.1,-1]],[[.02,.09,-.14],[.25,-.3,-1],.9],[[-.02,.09,-.14],[-.25,-.3,-1],.9],[[0,.07,-.14],[0,-.5,-1],.8]],{n:6})},
 {k:'spine',n:'Spine',blade:'armblade',guns:['dmr','stake'],sig:'Crown of thorns',sd:'Spikes burst out and nail everyone around you',d:'Long reach on both arms',col:[.8,.85,1],fl:[.16,.18,.24],
  tl:[...hair([.022,.022,.03],.7,.05,[[[.05,.02,-.10],[.1,-.9,-.5]],[[-.05,.02,-.10],[-.1,-.9,-.5]]]),...[1,-1].map(s=>({b:B.spine,o:[s*.06,.05,-.10],d:[s*.5,-.4,-1],l:1.0,w:.035,n:6,c:[.03,.03,.04],sh:.5}))]},
 {k:'fang',n:'Grin',blade:'cleaver',guns:['dpblick','shotgun'],sig:'Feast',sd:'Pounce, bite, heal',d:'Smiles with her whole face',col:[1,.75,.35],fl:[.05,.32,.30],
  tl:hair([.028,.025,.032],.62,.055,[[[.05,.02,-.10],[.1,-.8,-.7]],[[-.05,.02,-.10],[-.1,-.8,-.7]],[[0,.0,-.11],[0,-.7,-.8]]])},
 {k:'ash',n:'Ash',blade:'katana',guns:['sniper','pbblick'],sig:'Thousand cuts',sd:'Marks six of them. She is already behind the last one',d:'One eye, long blade',col:[.95,.95,1],fl:[.42,.42,.52],
  tl:[...hair([.44,.42,.46],1.15,.055,[[[0,.10,-.10],[0,-.5,-1]],[[.05,.07,-.09],[.3,-.5,-1],.95],[[-.05,.07,-.09],[-.3,-.5,-1],.95],[[.07,.02,-.08],[.35,-.8,-.7],.8],[[-.07,.02,-.08],[-.35,-.8,-.7],.8]],{n:7}),{b:B.root,o:[-.08,.05,-.12],d:[-.2,-.5,-1],l:.8,w:.06,n:5,c:[.30,.01,.02],fl:1}]}];
// ---------------------------------------------------------------- the eight men. pw: whose power code runs
const GUYS_NEW=[
 {k:'morrow',n:'Morrow',blade:'tomb',guns:['lever','gatling'],pw:'vesper',sig:'Six feet',sd:'Leap up, then come down on everyone below like a coffin lid',d:'He measured you before you came in',col:[.85,.82,.72],fl:[.34,.32,.40],m:1,
  tl:hair([.24,.014,.024],.62,.030,[[[.022,.105,-.125],[.10,-.7,-.8]],[[-.020,.105,-.125],[-.10,-.7,-.8],.82]],{fl:1})},
 {k:'creed',n:'Creed',blade:'flail',guns:['organ','bellgun'],pw:'spine',sig:'Last rites',sd:'Bursts outward and nails everyone around him',d:'They threw him out. He kept the candles',col:[1,.62,.25],fl:[.70,.24,.03],m:1,
  tl:[]},
 {k:'gristle',n:'Gristle',blade:'mhook',guns:['sweeper','coachgun'],pw:'knox',sig:'Dead weight',sd:'One punch. They fly, and hit whoever is behind them',d:'Never clocked out of the kill floor',col:[1,.45,.35],fl:[.62,.05,.04],m:1,tl:[]},
 {k:'tether',n:'Tether',blade:'stakes',guns:['revolver','harpoon'],pw:'riot',sig:'Long drop',sd:'Ropes up to three of them, reels them in, cuts them all',d:'They hanged him. He climbed down',col:[.95,.78,.50],fl:[.40,.26,.08],m:1,tl:[]},
 {k:'pelt',n:'Pelt',blade:'armblade',guns:['shotgun','bonebow'],pw:'fang',sig:'Skinned',sd:'Pounce, bite, heal',d:'He wears what he kills',col:[1,.72,.25],fl:[.45,.22,.05],m:1,tl:[]},
 {k:'char',n:'Char',blade:'nailbat',guns:['flare','drumblick'],pw:'ribs',sig:'Burnout',sd:'Spin through a crowd and cut everything in reach',d:'The crash took his face. He is still burning',col:[1,.42,.10],fl:[.80,.24,.02],m:1,tl:[]},
 {k:'leech',n:'Leech',blade:'bonesaw',guns:['nailer','eyegun'],pw:'mask',sig:'House call',sd:'Throw the scalpel, appear where it lands',d:'A surgeon who never lost his appetite',col:[.88,.92,.35],fl:[.34,.40,.04],m:1,tl:[]},
 {k:'velvet',n:'Velvet',blade:'rapier',guns:['handcannon','sniper'],pw:'ash',sig:'Curtain call',sd:'Marks six of them. He is already behind the last one',d:'Lovely manners. Half a face',col:[1,.12,.18],fl:[.50,.02,.06],m:1,tl:[]}];
GIRLS.push(...GUYS_NEW);
GIRLS.forEach((g,i)=>{Object.assign(g,BLADES[g.blade]);g.i=i;g.o=0});
// ---------------------------------------------------------------- classes: a girl, what she wears, two guns and a blade
const BLADES_NEW={
 gscythe:{sn:'Grave scythe',bt:'Widest cut there is, slow to start',st:[4,2,5],sw:'gscythe',bl:1.1,combo:[[0,.38,70,3.9,5],[1,.38,70,3.9,5],[4,.46,52,4.0,9,2]]},                               // 200, hits all round
 bonesaw:{sn:'Bone saw',bt:'Every third cut keeps sawing',st:[3,4,2],sw:'bonesaw',bl:.75,combo:[[0,.22,36,2.9,2],[1,.22,36,2.9,2],[5,.46,18,2.9,1,5]]},                                        // 180
 flail:{sn:'Morning star',bt:'Swings wide and swings again',st:[4,3,4],sw:'flail',bl:.90,combo:[[1,.33,62,3.4,6],[0,.33,62,3.4,6],[4,.44,42,3.5,10,2]]},                                         // 189
 nailbat:{sn:'Barbed bat',bt:'Sends them across the room',st:[3,3,3],sw:'nailbat',bl:.88,combo:[[0,.28,50,3.1,9],[1,.28,50,3.1,9],[3,.36,84,3.2,16]]},                                             // 200, most shove
 tomb:{sn:'Tombstone',bt:'One hit is the whole argument',st:[5,1,3],sw:'tomb',bl:1,combo:[[2,.52,124,3.4,9],[0,.48,104,3.4,9],[2,.62,165,3.6,15]]},                                             // 258, slowest
 rapier:{sn:'Needle',bt:'Quick thrusts from far off',st:[3,5,5],sw:'rapier',bl:1.15,lunge:1.35,combo:[[5,.21,38,3.7,2],[5,.21,38,3.7,2],[5,.19,34,3.7,2],[5,.32,76,4.0,7]]},                       // 200, narrow
 stakes:{sn:'Twin stakes',bt:'Fast stabs, one for each hand',st:[3,5,1],sw:'stakes',two:1,bl:.45,lunge:1.15,combo:[[5,.16,28,2.5,1.5],[5,.16,28,2.5,1.5],[0,.18,30,2.6,2],[1,.18,30,2.6,2],[2,.28,70,2.7,8]]}, // 194, shortest
 mhook:{sn:'Butcher hooks',bt:'Drags them in for the next one',st:[3,4,2],sw:'mhook',two:1,bl:.45,combo:[[0,.21,36,2.8,-3],[1,.21,36,2.8,-3],[3,.25,44,2.8,-2],[4,.36,38,3.0,9,2]]}};                 // 187, negative shove pulls
Object.assign(BLADES,BLADES_NEW);
const BK=Object.keys(BLADES),okCls=c=>c&&GIRLS[c.g]&&BLADES[c.b]&&Array.isArray(c.guns)&&c.guns.length===2&&c.guns.every(k=>GUNS[k]);
const CLS=(()=>{const s=SAVE.get('classes',[]),n=['First sin','Second sin','Third sin','Fourth sin','Fifth sin','Sixth sin','Last sin'];return n.map((t,i)=>{const g=GIRLS[i];return okCls(s[i])?{n:t,...s[i],o:s[i].o|0}:{n:t,g:i,o:0,guns:[...g.guns],b:g.blade}})})();
let CI=clamp(SAVE.get('ci',1)|0,0,CLS.length-1);const saveCls=()=>{SAVE.set('classes',CLS);SAVE.set('ci',CI)};
const UPDO=['ribs_2','fang_2'],tlOf=c=>c.c&&A['~'+c.c]?cpTails(c.c):UPDO.includes(skinId(c))?(c.tl||[]).filter(t=>t.b!==HD_):c.tl;
const kitOf=c=>({...GIRLS[c.g],...{two:0,arm:0,fist:0,lunge:0},...BLADES[c.b],blade:c.b,i:c.g,o:c.o|0,guns:[...c.guns],c:cpParse(c.c)?c.c:undefined});
// outfit files: name.json is the first look, name_2 and name_3 the others. Extra looks load when somebody wears them
const skinId=c=>c.c?'~'+c.c:c.o?c.k+'_'+(c.o+1):c.k,skinOf=c=>A[skinId(c)]?skinId(c):A[c.k]?c.k:'ribs',nLook=k=>A.outfits&&A.outfits[k]?A.outfits[k].length:3,ready=g=>g.k!==ME.k&&A[g.k];
// ---------------------------------------------------------------- audio
const AU={ctx:null,async init(){if(this.ctx){this.ctx.resume();return}const c=this.ctx=new(window.AudioContext||window.webkitAudioContext);this.out=c.createDynamicsCompressor();this.out.threshold.value=-12;this.out.ratio.value=5;this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=18000;this.lp.connect(this.out);this.out.connect(c.destination);this.sg=c.createGain();this.mg=c.createGain();this.sg.connect(this.lp);this.mg.connect(this.lp);this.vol();c.resume();
  try{const j=await(await fetch('audio.json')).json();this.dec=f=>fetch(f).then(r=>r.arrayBuffer()).then(a=>new Promise((o,n)=>c.decodeAudioData(a,o,n)));this.m=j.fx;this.loop=j.loop;this.fx=await this.dec('fx.mp3');if(this.want)this.music(this.want)}catch(e){console.log('audio',e.message)}},
 tr:{},async music(k){this.want=k;if(!this.loop||this.cur===k)return;this.cur=k;try{const b=this.tr[k]||(this.tr[k]=await this.dec(k+'.mp3'));if(this.want!==k)return;if(this.src)this.src.stop();const s=this.src=this.ctx.createBufferSource();s.buffer=b;s.loop=true;[s.loopStart,s.loopEnd]=this.loop[k];s.connect(this.mg);s.start(0,s.loopStart)}catch(e){console.log('music',e.message)}},
 rate(r){if(this.src)this.src.playbackRate.setTargetAtTime(r,this.ctx.currentTime,.25)},muff(f){if(this.lp)this.lp.frequency.setTargetAtTime(f,this.ctx.currentTime,.05)},
 vol(){if(this.ctx){this.sg.gain.value=opt.sfx;this.mg.gain.value=opt.mus*.5}},
 // a sound that runs for as long as something does: rails, the saw
 lps:{},hold(k,g,r=1){if(!this.fx||!this.m[k])return;let q=this.lps[k];if(g>0){if(!q){const s=this.ctx.createBufferSource(),v=this.ctx.createGain();s.buffer=this.fx;s.loop=true;s.loopStart=this.m[k][0]+.02;s.loopEnd=this.m[k][0]+this.m[k][1]-.02;v.gain.value=0;s.connect(v).connect(this.sg);s.start(0,s.loopStart);q=this.lps[k]={s,v}}q.v.gain.setTargetAtTime(g,this.ctx.currentTime,.03);q.s.playbackRate.setTargetAtTime(r,this.ctx.currentTime,.05)}else if(q){q.v.gain.setTargetAtTime(0,this.ctx.currentTime,.05);q.s.stop(this.ctx.currentTime+.3);delete this.lps[k]}},
 play(k,g=1,r=1,at){if(!this.fx||!this.m[k])return;const c=this.ctx,s=c.createBufferSource(),v=c.createGain();s.buffer=this.fx;s.playbackRate.value=r*rnd(.96,1.04);let pan=0;if(at){const d=at.distanceTo(P.pos);g*=clamp(1.15-d/46,0,1)**1.4;pan=clamp(V3().subVectors(at,P.pos).dot(V3(-Math.cos(P.yaw),0,Math.sin(P.yaw)))/14,-.8,.8)}if(g<.01)return;v.gain.value=g;s.connect(v);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;v.connect(p).connect(this.sg)}else v.connect(this.sg);s.start(0,this.m[k][0],this.m[k][1])}};
