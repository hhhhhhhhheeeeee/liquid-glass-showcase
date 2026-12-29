/* ============================================================
   来袭武器
   ============================================================ */
function pickTarget(type,F){if(G.target&&G.target.hp>0&&(!F||G.target.F==F)&&Math.random()<.85)return G.target;F=F||fleets[0];const a=alive(F);if(!a.length)return null;const cv=F.cv;if(cv.hp>0&&Math.random()<(type=='drone'?.55:type=='asbm'?1:F.ships.length>5?.74:.8))return cv;return pick(a)}
function spawn(type,x,z,path,opt={}){
  const T=TY[type],F=opt.F||(opt.tg?opt.tg.F:fleets[0]),tg=opt.tg&&opt.tg.hp>0?opt.tg:pickTarget(type,F);if(!tg||threats.length>210)return null;
  const m={type,T,F:tg.F,own:opt.own??-1,nm:opt.nm||T.n,x,z,y:0,t:0,hp:T.hp,tg,path:path?path.map(p=>p.slice()):[],ph:rnd(0,9),hit:R1()*.62,sams:0,seen:0,d:[1,0,0],v:T.v,st:0,rolled:new Set(),alt:0,id:Math.random(),tti:99,rg:1e5,burn:0};
  const a=path&&path.length?path[0]:[tg.x,tg.z];const h=Math.atan2(a[1]-z,a[0]-x);
  if(T.skim){m.y=opt.y??30;m.alt=type=='sup'?14:10;m.tr=new Trail(m,opt.boost?{life:4.2,w0:2,w1:20,rgb:SM_W,a:.75,hot:3,min:8,step:.03}:{life:type=='sup'?3.2:2.6,w0:1.5,w1:15,rgb:[.62,.63,.66],a:.4,hot:1.4,min:12});if(opt.boost)m.boost=1.5;else if(opt.y===undefined)for(let i=0;i<10;i++)smoke(x,10,z,R1()*16,rnd(4,26),R1()*16,rnd(2,5),8,40,SM_W,.55)}
  if(type=='hyper'){m.y=opt.y||620;m.alt=rnd(380,470);m.v=900;m.tr=new Trail(m,{life:1.3,w0:3.2,w1:9,rgb:[.34,.72,2.3],a:1,kind:1,step:.02,min:12});m.tr2=new Trail(m,{life:4.5,w0:2,w1:22,rgb:[.5,.55,.66],a:opt.boost?.7:.2,step:.05,min:20});if(opt.boost){m.boost=1.1;m.v=260}}
  if(type=='drone'){m.y=opt.y??rnd(45,120);m.alt=rnd(42,120);m.v=T.v*rnd(.93,1.07);m.tr=new Trail(m,{life:1.2,w0:.8,w1:4,rgb:[.4,.4,.42],a:.18,min:10})}
  if(type=='asbm'){m.y=6200;m.tr=new Trail(m,{life:2.3,w0:9,w1:26,rgb:[2.7,.86,.2],a:1,kind:1,step:.02,min:12});m.tr2=new Trail(m,{life:7,w0:5,w1:46,rgb:[.7,.62,.58],a:.5,hot:2,step:.05,min:25})}
  if(type=='torp'){m.y=-4;m.tr=new Trail(m,{life:17,w0:2.6,w1:15,rgb:[1,1.05,1.05],a:.85,kind:2,step:.09,min:5});ripples.unshift({x,z,t:0,life:3,s:.5});for(let i=0;i<14;i++)spray(x+R1()*8,1,z+R1()*8,R1()*9,rnd(8,24),R1()*9,rnd(.8,1.6),4,16,.6)}
  if(type=='asbm'){const L=hyp(tg.x-x,m.y,tg.z-z);m.d=[(tg.x-x)/L,-m.y/L,(tg.z-z)/L]}else m.d=m.boost?nrm([Math.cos(h)*.45,1,Math.sin(h)*.45]):[Math.cos(h),0,Math.sin(h)];
  threats.push(m);G.st.launched++;if(type!='torp')G.st.air++;return m}
const later=(dt,f)=>queue.push({t:simT+dt,f});
/* 由玩家手势发射。pts 为海面坐标折线，首点决定来袭方位；对抗模式下打击离首点最近的编队 */
function launch(type,pts,opt={}){
  if(type=='tot')return launchTOT();const F=opt.F||(G.target&&G.target.hp>0?G.target.F:nearF(...pts[pts.length-1])),ox=F.x,oz=F.z;pts=pts.map(p=>[p[0]-ox,p[1]-oz]);
  const T=TY[type],p=pts[0],br=Math.atan2(p[1],p[0]),r0=hyp(p[0],p[1]);
  const drag=pts.length>1,R=type=='asbm'?T.far:drag?Math.max(r0,type=='torp'?1500:type=='hyper'?5200:3000):Math.max(T.far,Math.min(r0,type=='torp'?2600:9000));
  const sx=Math.cos(br)*R,sz=Math.sin(br)*R,px=-Math.sin(br),pz=Math.cos(br),path=drag?(r0<R-300?pts:pts.slice(1)):null,tg=opt.tg;AU.far();
  const sp=(t,x,z,pa,o)=>spawn(t,x+ox,z+oz,pa&&pa.map(q=>[q[0]+ox,q[1]+oz]),{...o,F});
  if(type=='ashm'){for(let i=0;i<2;i++)later(i*.28,()=>sp(type,sx+px*(i-.5)*110,sz+pz*(i-.5)*110,path&&path.map(q=>[q[0]+px*(i-.5)*70,q[1]+pz*(i-.5)*70]),{tg}))}
  else if(type=='drone'){const n=12+(Math.random()*7|0);for(let i=0;i<n;i++){const k=(i/(n-1)-.5);const a=br+k*.95;later(i*.05,()=>sp(type,path?sx+px*k*900:Math.cos(a)*(R+R1()*220),path?sz+pz*k*900:Math.sin(a)*(R+R1()*220),path&&path.map(q=>[q[0]+px*k*560+R1()*60,q[1]+pz*k*560+R1()*60]),{}))}}
  else if(type=='torp'){for(let i=0;i<2;i++)later(i*.5,()=>sp(type,sx+px*(i-.5)*70,sz+pz*(i-.5)*70,path,{tg}))}
  else sp(type,sx,sz,path,{tg});
  log(`${T.n}${type=='torp'?'出管':type=='asbm'?'再入':'升空'} 方位 ${bear(br)}`)}
const bear=a=>String(Math.round((a*180/PI+360)%360)).padStart(3,'0')+'°';
function launchTOT(){
  const F=G.target&&G.target.hp>0?G.target.F:nearF(cam.gx,cam.gz),T0=21,b0=rnd(0,TAU),sp=(t,x,z)=>spawn(t,x+F.x,z+F.z,null,{F});AU.far();
  const nd=16;for(let i=0;i<nd;i++){const a=b0+i/nd*TAU+R1()*.12,R=(T0-1.2)*TY.drone.v;later(.05*i,()=>sp('drone',Math.cos(a)*R,Math.sin(a)*R))}
  for(let i=0;i<10;i++){const a=b0+.3+i/10*TAU,R=3900;later(T0-R/TY.ashm.v-.6,()=>sp('ashm',Math.cos(a)*R,Math.sin(a)*R))}
  for(let i=0;i<4;i++){const a=b0+.7+i/4*TAU,R=7600;later(T0-R/TY.hyper.v-.5,()=>{sp('hyper',Math.cos(a)*R,Math.sin(a)*R)})}
  G.tot=simT+T0;log('全向饱和齐射 同时弹着倒计时','k')}
function killThreat(m,how){if(m.dead)return;if(m.type=='plane')return killPlane(m,how);m.dead=true;stopTr(m);const st=m.F.st;if(!m.count){m.count=1;st.kill++;st['k_'+how]=(st['k_'+how]||0)+1}
  const v=m.v,big=m.type=='drone'?.62:m.type=='asbm'?1.7:m.type=='hyper'?1.35:1.05;airburst(m.x,m.y,m.z,big,m.d[0]*v,m.d[2]*v);chunks(m.x,m.y,m.z,m.d[0]*v,m.d[1]*v,m.d[2]*v,m.type=='drone'?1:4);killLog(m,how)}
const stopTr=o=>{for(const k of['tr','tr2'])if(o[k]){o[k].o={x:o.x,y:o.y,z:o.z};o[k].alive=false}};
function impact(m,s){m.dead=true;stopTr(m);const l=toLocal(s,m.x,m.y,m.z),D=m.T.dmg*rnd(.88,1.12),st=s.F.st;if(!m.count){m.count=1;if(m.type!='torp')st.leak++}st.hit++;
  if(m.type=='torp'){waterPlume(m.x-m.d[0]*3,m.z-m.d[2]*3,1.15);AU.plume(m.x,0,m.z);l[1]=4;hurt(s,D,l,.8)}
  else{const k=m.type=='drone'?.42:m.type=='asbm'?1.35:m.type=='hyper'?1.15:.95;l[0]=clamp(l[0],-s.hl*.93,s.hl*.9);l[2]=clamp(l[2],-s.hb*1.3,s.hb*1.3);l[1]=clamp(l[1],3,s.top*.8);const p=xf(s.M,...l);hullHit(p[0],p[1],p[2],k);AU.hull(p[0],p[1],p[2],m.type=='drone'?.55:1);hurt(s,D,l,m.type=='drone'?.35:1)}
  if(m.type!='drone')log(`${s.n} 被${m.nm}命中`,'k')}
function hurt(s,D,l,fi){if(s.hp<=0)return;s.hp=Math.max(0,s.hp-D);const i=s.dn++%6;s.D.set([l[0],l[1],l[2],12+D*.055],i*4);
  const c=s.fires.find(f=>hyp(f.l[0]-l[0],f.l[2]-l[2])<16);if(c)c.i=Math.min(1.5,c.i+fi*.4);else{if(s.fires.length>=6)s.fires.shift();s.fires.push({l:[l[0]*.95,Math.max(l[1],s.deck-3),l[2]*.7],i:fi,a:0,b:0})}
  if(D>100){let b=null,bd=1e9;for(const t of s.tur){const d=hyp(t.p[0]-l[0],t.p[2]-l[2]);if(t.ok&&d<bd){bd=d;b=t}}if(b&&Math.random()<clamp(.75-bd/160,.12,.7)){b.ok=false;log(`${s.n} 一座${b.G.laser?'激光炮':b.G.shell?'主炮':'近防炮'}失效`,'a')}}
  if(s.hp<=0){s.sink=.01;s.side=l[2]>=0?1:-1;log(`${s.n} 沉没`,'k');for(let i=0;i<5;i++)later(i*.8+.2,()=>{const p=xf(s.M,R1()*s.hl*.7,s.deck,R1()*s.hb*.6);hullHit(...p,s.big?1.2:.85);AU.hull(...p,1)});if(s.big){for(const p of planes)if(p.F==s.F&&(p.st=='hold'||p.st=='roll'))p.dead=true;later(9.5,()=>endReport(s.F))}}}

