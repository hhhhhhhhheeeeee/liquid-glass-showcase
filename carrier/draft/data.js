/* ============================================================
   武器与编队数据
   ============================================================ */
const TY={
  ashm:{n:'掠海导弹',skim:1,v:300,hp:85,dmg:165,det:3150,pk:.21,turn:1.35,r:7,sed:.22,burn:4.2,cd:1.4,far:4800,icon:'<path d="M6 10h34l8 0-6-3H12L7 3H4l3 7-3 7h3l5-4h30l6-3M22 10l-5 7h4l8-7"/>'},
  hyper:{n:'高超音速',v:1150,hp:5,dmg:260,det:7200,pk:.17,turn:1.9,r:8,sed:.12,burn:14,cd:4.5,far:8200,icon:'<path class="f" d="M14 13 48 10 24 6l-10 1z"/><path class="h" d="M2 7h7M0 10h9M3 13h6"/>'},
  drone:{n:'蜂群诱饵',v:178,hp:2,dmg:28,det:5000,pk:.92,turn:1.3,r:8,sed:0,burn:1.1,cd:9,far:4400,icon:'<path class="f" d="m30 2-11 7 3-5zM30 2l-7-1-1 3zM44 9 33 16l3-5zM44 9l-7-1-1 3zM22 11l-11 7 3-5zM22 11l-7-1-1 3z"/>'},
  asbm:{n:'弹道导弹',v:980,hp:16,dmg:350,det:9500,pk:.15,turn:1.1,r:9,sed:.08,burn:20,cd:7,far:2700,icon:'<path d="M6 18C16-2 32-1 42 13"/><path class="f" d="m46 19-7-4 5-4z"/><path class="h" d="M49 19h-6"/>'},
  torp:{n:'潜射鱼雷',v:128,hp:1e9,dmg:310,det:0,pk:0,turn:.55,r:0,sed:0,burn:1e9,cd:8,far:2300,icon:'<path d="M2 4c4-3 7-3 11 0s7 3 11 0 7-3 11 0 7 3 11 0" opacity=".55"/><path class="f" d="M14 10h27c5 0 7 1.5 7 3s-2 3-7 3H14l-5-3z"/>'},
  tot:{n:'360°饱和齐射',cd:24,icon:'<circle cx="27" cy="10" r="3" class="f"/><path class="h" d="M7 10h13M47 10H34M27 1v3M27 19v-3M11 3l9 4M43 3l-9 4M11 17l9-4M43 17l-9-4"/>'},
  /* 仅由对抗模式中的舰队使用 */
  sup:{n:'超音速反舰导弹',skim:1,v:600,hp:42,dmg:185,det:3700,pk:.2,turn:1.5,r:7,sed:.17,burn:6}};
const ARMS=['ashm','hyper','drone','asbm','torp','tot'];
/* 各国反舰导弹在对抗模式中的名称 */
const ASMN={us:{ashm:'LRASM'},cn:{ashm:'鹰击-83K',sup:'鹰击-18',hyper:'鹰击-21'},uk:{ashm:'NSM'},fr:{ashm:'飞鱼'},in:{ashm:'天王星',sup:'布拉莫斯'},jp:{ashm:'17 式反舰导弹'},it:{ashm:'奥托马特'},es:{ashm:'鱼叉'},tr:{ashm:'阿特马卡'},kr:{ashm:'海星'},au:{ashm:'NSM'},ru:{ashm:'天王星',sup:'缟玛瑙',hyper:'锆石'},th:{ashm:'鱼叉'},id:{ashm:'飞鱼'},br:{ashm:'MANSUP'},eg:{ashm:'飞鱼'}};
const HULLS=[];for(const nat in NAV)for(const h of NAV[nat].cv)HULLS.push({nat,cls:h[0],n:h[1],no:h[2],st:h[3]||'现役',id:nat+':'+(h[2]||h[1])});
/* 激光炮位：航母装在左舷前部舷台 */
for(const k in CLS){const C=CLS[k];C.tur=[...C.tur];if(C.L>=199){const x=C.L*.16;C.tur.push(['las',x,C.top-2.6,edgeAt(C.P,x)-2.2])}}
const CFG={a:'us:CVN-78',b:'cn:18',esc:6,air:1,las:1};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('carrier-cfg')||'{}'))}catch(e){}
const hullOf=id=>HULLS.find(h=>h.id==id),saveCfg=()=>{try{localStorage.setItem('carrier-cfg',JSON.stringify(CFG))}catch(e){}};
if(!hullOf(CFG.a))CFG.a='us:CVN-78';if(!hullOf(CFG.b))CFG.b='cn:18';CFG.esc=clamp(CFG.esc|0,3,7);
const FORM=[[160,-330],[20,335],[545,-95],[450,315],[-350,-280],[-380,260],[590,-430]];
const DUEL=[1300,-8200];/* 对抗模式中乙方编队的位置 */
let fleets=[],ships=[],threats=[],sams=[],chaffs=[],debris=[],queue=[],planes=[],shells=[];
const G={mode:'strike',weapon:'ashm',ts:1,prevTs:1,cool:{},rings:1,look:'night',ai:true,st:{},wave:0,waveT:0,manual:false,over:false,target:null,track:null,trackT:0,tot:0,chaffN:6,chaffT:0,vlsT:0,heat:0,hot:false,prio:null,vf:0,focus:null};
const alive=(F)=>(F?F.ships:ships).filter(s=>s.hp>0),box=()=>G.mode=='sandbox',duel=()=>G.mode=='duel',foe=F=>fleets[1-F.side];
const nst=()=>({kill:0,leak:0,hit:0,sam:0,aam:0,lost:0,down:0});

/* 组建编队：只重建有变化的模型与涂装 */
const built={};let MDIRTY=new Set(),TDIRTY=false;
function make(key,sig,f){if(built[key]===sig)return;built[key]=sig;f();TDIRTY=true}
function buildFleets(){
  const two=duel(),slots=[];fleets=[];ships=[];let cell=0;
  for(let side=0;side<(two?2:1);side++){const h=hullOf(side?CFG.b:CFG.a),C=CLS[h.cls],hk=C.hc=='fr'&&h.nat!='fr'?h.nat:h.nat,hc=HULLC[hk]||HULLC[C.hc]||HULLC.us,ck=DKC[hk]?hk:C.hc,ox=side?DUEL[0]:0,oz=side?DUEL[1]:0;
    const F={side,h,C,nat:h.nat,ships:[],x:ox,z:oz,st:nst(),air:0,ready:[],deckT:1,capT:0,auto:true,aiT:6,step:0,asm:0,subs:2,n:NAV[h.nat].n};
    make('cv'+side,h.cls+hc,()=>{MODEL['cv'+side]=buildCarrier(C,side,hc);MDIRTY.add('cv'+side)});make('cvp'+side,h.id,()=>paintCarrier(C,side,h.no,ck));
    const num=(key,sig,f)=>{const c=cell++;make('n'+c,sig,()=>{const m=f(c);paintNum(c,key,hk=='cn'||hk=='ru'||hk=='in');MODEL['n'+c]=m;MDIRTY.add('n'+c)});return'n'+c};
    const nk=num(h.no,'cv'+h.id+side,c=>{const m=hk=='us'||!h.no?new Mesh():numMesh(cvHull(C),C.L*.36,Math.min(16,4.6*Math.max(2,String(h.no).replace(/^[A-Z]+-/,'').length)),.38,.8,c);if(h.no)islNum(m,C,c);return m});
    const hp=Math.round(1500*clamp(Math.pow(C.L/325,1.15),.55,1)/10)*10;
    const cv={id:'cv'+side,big:1,m:'cv'+side,num:nk,n:/首舰/.test(h.n)?h.n:h.n+'号',no:h.no,cls:C.n,ty:C.jets?'航空母舰':'直升机航母',C,x:ox,z:oz,hl:C.L/2-2,hb:C.B,hw:Math.max(edgeAt(C.S,0),-edgeAt(C.P,0)),top:(C.top+ITOP[C.isl])*.68,itop:C.top+ITOP[C.isl],max:hp,ch:4,deck:C.top+2,vls:C.vls?Math.round(C.vls*.3):0,cells:C.vls?vlsPts(C):null,cellN:C.vls||0,lau:C.lau,tur:C.tur};
    F.cv=mkShip(cv,F);
    const L=NAV[h.nat].esc.slice(0,CFG.esc);
    L.forEach(([k,n,no,o={}],i)=>{const E=ESC[k],key=k+hk;let sl=slots.indexOf(key);if(sl<0){sl=slots.length;slots.push(key);make('e'+sl,key,()=>{MODEL['e'+sl]=buildEscort(E,sl,hc);paintEscort(E,sl,ck);MDIRTY.add('e'+sl)})}
      const nm=num(no,key+no,c=>numMesh(escHull(E),48*E.sx,Math.min(9,2.7*Math.max(2,String(no).replace(/^[A-Z]+-/,'').length))*Math.max(.85,E.sz),.42,.86,c));
      const tur=[...E.turR];if(o.las)tur.push(['las',(E.ho[0]+E.ho[1]*.43)*E.sx,(6.9+E.ho[2])*E.sy,0]);
      const p=FORM[i],vls=Math.round(E.vls*.3);
      mkShip({id:'e'+side+i,m:'e'+sl,num:nm,n:n+'号',no,cls:gen(k,o)||E.n,ty:gen(k,o)?'护卫舰':E.ty,E,x:ox+p[0],z:oz+p[1],hl:E.L/2-1,hb:E.B,hw:E.B+3,top:24*E.sy,itop:E.itop,max:E.hp,ch:E.ch,deck:10*E.sy,vls,cells:E.cellR.length?E.cellR:null,cellN:E.vls,lau:E.lauR,tur,lasReal:o.las==1},F)});
    F.pick=F.ships.find(s=>s.E&&s.E.picket)||F.ships[3]||F.cv;F.asm=F.ships.length*8;F.asm0=F.asm;
    F.pool=C.jets?Math.round(clamp(C.L/330,.35,1)*18):0;F.pool0=F.pool;fleets.push(F)}
  if(R)R.sync&&R.sync()}
/* 部分海军的护航舰借用相近舰型，名称按实际填写 */
const GEN={'tr:meko':'',};
const gen=(k,o)=>o.gen?'导弹护卫舰':o.ko?'韩国海军驱逐舰':'';
function islNum(m,C,cell){const r=AT.num[cell],w=ISW[C.isl]*(C.isl=='cav'&&C.L<200?.86:1)+.22,xs=C.isl=='qe'||C.isl=='two'?[C.ix,C.ix-68]:[C.ix],c=[.72,.74,.74];
  for(const x0 of xs)for(const k of[1,-1]){const x=x0+(k>0?-4:-3),z=C.iz+k*w,y=C.top+(C.top<16?1.4:1.8),h=5,l=6.5,u=t=>(r.x+4+(k>0?t:1-t)*(r.w-8))/AT.W,a=[x-l,y+h,z],b=[x-l,y,z],d=[x+l,y,z],e=[x+l,y+h,z],T0=(r.y+3)/AT.H,T1=(r.y+r.h-3)/AT.H;for(const[p,q,t]of[[a,0,T0],[b,0,T1],[d,1,T1],[a,0,T0],[d,1,T1],[e,1,T0]])m.v.push(...p,0,0,k,u(q),t,...c,0)}}
const ISW={nim:4.3,ford:4.5,fuj:4.5,kuz:5.75,sdg:5.25,vik:4.75,vkr:5,qe:5,cdg:4.5,cav:4,two:4.5,izu:4.25,lhd:4.5,t75:4.75,jc:4,mst:4,sml:3.5};
function mkShip(d,F){const s={...d,F,s:d.E?d.E.sx:1,yaw:0,y:0,roll:0,pit:0,hp:d.max,wake:1,sink:0,gone:false,ph:rnd(0,9),fires:[],D:new Float32Array(24),dn:0,ammoV:d.vls||0,ammoR:(d.lau||[]).length*14,cd:0,chaffCd:0,M:null};
  s.tur=d.tur.map(([k,x,y,z])=>({k,G:GUN[k],p:[x,y,z],yaw:rnd(-.3,.3)+(x<0?PI:0),el:.12,tg:null,ammo:GUN[k].mag||0,rl:0,acc:rnd(0,1),err:[0,0],ok:true,fire:false,seen:0,heat:0,spin:0}));
  s.ram0=s.ammoR;poseShip(s);F.ships.push(s);ships.push(s);return s}
function resetFleet(){for(const p of planes)stopTr(p);planes=[];shells=[];buildFleets();for(const F of fleets)airInit(F)}
function resetAll(){G.over=false;G.target=null;G.prio=null;G.focus=null;threats=[];sams=[];chaffs=[];debris=[];queue=[];planes=[];bullets.length=lights.length=ripples.length=shocks.length=trails.length=0;
  for(const r of[smokeR,fireR]){r.d.fill(-1);r.c=r.n;r.h=0}
  G.cool={};G.wave=0;G.waveT=3.5;G.tot=0;G.chaffN=6;G.chaffT=0;G.vlsT=0;G.heat=0;G.hot=false;G.track=null;setManual(false);resetFleet();G.st={t:0,launched:0,air:0};G.vf=0;$('#report').classList.remove('on');$('#log').textContent='';card()}
function poseShip(s){const b=Math.sin(simT*.55+s.ph),k=s.big?.3:1;s.M=M4.euler(s.x,s.y+b*.45*k,s.z,s.yaw,s.pit+Math.sin(simT*.47+s.ph*2)*.0065*k,s.roll+Math.sin(simT*.62+s.ph)*.017*k)}
const toLocal=(s,x,y,z)=>{const dx=x-s.x,dz=z-s.z,c=Math.cos(s.yaw),n=Math.sin(s.yaw);return[dx*c+dz*n,y-s.y,-dx*n+dz*c]};
const fdist=(F,x,z)=>hyp(x-F.x,z-F.z),nearF=(x,z)=>fleets.length<2||fdist(fleets[0],x,z)<fdist(fleets[1],x,z)?fleets[0]:fleets[1];
