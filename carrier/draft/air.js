/* ============================================================
   舰载机：弹射或滑跃起飞、空中巡逻、拦截、对舰突击、回收
   ============================================================ */
const WPN={fa18:{aam:6,asm:2},f35:{aam:4,asm:2},j15:{aam:6,asm:2},su33:{aam:6,asm:0},j35:{aam:5,asm:2},mig29k:{aam:4,asm:2},rafale:{aam:6,asm:2},av8b:{aam:4,asm:1,v:200},tb3:{aam:0,asm:2,v:120},gj11:{aam:0,asm:2,v:210},e2:{aam:0,asm:0,v:150},kj600:{aam:0,asm:0,v:150},helo:{aam:0,asm:0,v:75}};
const PNAME=k=>k=='helo'?'舰载直升机':JETS[k].n;
function airInit(F){F.ready=[];F.capA=rnd(0,TAU);F.lnQ=[];const C=F.C;
  if(!CFG.air)return;
  /* 开局已有一对在空中巡逻，其余陆续起飞 */
  if(C.jets&&WPN[C.jets[0]].aam)for(let i=0;i<2;i++){const p=mkPlane(F,C.jets[i%C.jets.length],'cap');const a=F.capA+i*.12;Object.assign(p,{st:'cap',x:F.x+Math.cos(a)*1150,z:F.z+Math.sin(a)*1150,y:400+i*28,v:240});p.d=[-Math.sin(a),0,Math.cos(a)];airTrail(p);planes.push(p);F.pool--}
  if(C.aew){const p=mkPlane(F,C.aew,'aew');Object.assign(p,{st:'cap',x:F.x-700,z:F.z+500,y:C.aew=='helo'?150:820,v:WPN[C.aew].v});airTrail(p);planes.push(p)}}
function mkPlane(F,k,role){const w=WPN[k];return{type:'plane',k,F,side:F.side,own:F.side,role,nm:PNAME(k),T:{n:PNAME(k),pk:k=='helo'?.6:.34,det:5200,r:9,sed:0,burn:9,dmg:0},x:0,y:0,z:0,d:[1,0,0],up:[0,1,0],v:0,V:w.v||240,hp:14,aam:w.aam,asm:w.asm,cd:0,t:0,sams:0,seen:0,tti:99,rg:1e5,bank:0,ph:rnd(0,9),id:Math.random(),st:'hold',ab:0,burn:0}}
const airTrail=p=>{if(p.k!='helo'&&p.k!='tb3'&&!p.tr)p.tr=new Trail(p,{life:2.6,w0:.7,w1:6,rgb:[.7,.74,.8],a:p.k=='e2'||p.k=='kj600'?.08:.2,min:14,step:.06})};
/* 起飞线：弹射器或滑跃线，直升机从起降点离舰 */
function takeoff(F,k,role){const C=F.C,s=F.cv,L=k=='helo'?null:C.cats.length?C.cats:C.to;if(s.hp<=0||k!='helo'&&(!L||!L.length))return null;
  const p=mkPlane(F,k,role);p.ln=k=='helo'?[(C.spot&&C.spot.length?C.spot[0]:[-C.L*.3,-6])[0],-6]:L[(F.lane=(F.lane||0)+1)%L.length];p.cat=!!C.cats.length;p.u=0;p.v=0;p.hold=k=='helo'?2.4:p.cat?1.5:1.1;p.world=1;planes.push(p);stepDeck(p,0);return p}
const deckAt=(C,x,z)=>Math.abs(x)<=C.L/2?deckY(C,x,z):C.top;
function stepDeck(p,dt){const C=p.F.C,s=p.F.cv,[x0,z0,x1,z1]=p.ln;
  if(p.k=='helo'){p.hold-=dt;p.u+=p.hold<0?dt*(4+p.u*.6):0;const w=xf(s.M,x0,C.top+p.u,z0);[p.x,p.y,p.z]=w;p.d=[1,0,0];if(p.u>34){p.st='climb';p.v=12}return}
  const L=hyp(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0);p.hold-=dt;p.ab=p.hold<.9?1:.2;
  if(p.hold<=0){if(!p.go){p.go=1;p.ab=1;AU.jet(p.x,p.y,p.z);if(p.cat&&/蒸汽/.test(C.ln))p.steam=1}
    const ac=p.k=='tb3'?16:p.cat?82*82/2/L:C.line?26:27;p.v+=ac*dt;p.u+=p.v*dt;
    if(p.steam&&Math.random()<dt*60*FQ){const u=rnd(0,Math.min(p.u,L)),w=xf(s.M,x0+Math.cos(a)*u,C.top+.4,z0+Math.sin(a)*u);smoke(w[0],w[1],w[2],R1()*2,rnd(2,6),R1()*3,rnd(1.4,2.8),1.2,rnd(5,10),[.8,.83,.86],.34)}}
  else if(Math.random()<dt*22*FQ){const w=xf(s.M,x0-9,C.top+1.6,z0);smoke(w[0],w[1],w[2],-rnd(10,26),rnd(2,8),R1()*6,rnd(.8,1.8),1.5,rnd(6,11),[.4,.41,.42],.16)}
  const x=x0+Math.cos(a)*p.u,z=z0+Math.sin(a)*p.u,y=deckAt(C,x,z),y2=deckAt(C,Math.min(x+3,C.L/2),z),w=xf(s.M,x,y,z),q=xf(s.M,x+Math.cos(a)*3,y2,z+Math.sin(a)*3);p.x=w[0];p.y=w[1];p.z=w[2];const n=nrm([q[0]-w[0],q[1]-w[1],q[2]-w[2]]);if(x<C.L/2-3.2)p.d=n;p.up=[0,1,0];
  if(x>=C.L/2-1||p.u>=L+(p.cat?0:C.L)){p.st='climb';p.v=Math.max(p.v,p.k=='tb3'?38:68);p.d=nrm([p.d[0],Math.max(p.d[1],.04),p.d[2]]);airTrail(p);log(`${p.F.n?'':''}${p.nm.split(' ')[0]} 升空`,duel()&&p.side?'a':'g')}}
function flyTo(p,tx,ty,tz,turn,dt){const L=hyp(tx-p.x,ty-p.y,tz-p.z)||1,D=[(tx-p.x)/L,clamp((ty-p.y)/L,-.42,.42),(tz-p.z)/L];nrm(D);const h0=Math.atan2(p.d[2],p.d[0]);steer(p.d,D,turn*dt);const tr=dt?wrap(Math.atan2(p.d[2],p.d[0])-h0)/dt:0;p.bank+=(clamp(tr*(p.k=='helo'?.4:1.9),-1.25,1.25)-p.bank)*Math.min(1,dt*4);
  const r=nrm(crs(p.d,[0,1,0])),u=crs(r,p.d),c=Math.cos(p.bank),s=Math.sin(p.bank);p.up=[0,1,2].map(i=>u[i]*c+r[i]*s);return L}
const landing=C=>C.ang?{x:C.ang[0]+44*Math.cos(C.ang[2]),z:C.ang[1]+44*Math.sin(C.ang[2]),a:C.ang[2],hook:1}:{x:(C.line||[-C.L*.4])[0]+C.L*.36,z:C.line?C.line[2]:-6,a:0};
function planeStep(p,dt){
  p.t+=dt;p.cd-=dt;const F=p.F,C=F.C,s=F.cv,ok=s.hp>0;
  if(p.st=='hold'){stepDeck(p,dt);return}
  if(p.k!='helo')p.ab=Math.max(0,(p.ab||0)-dt*.12);
  if(p.st=='climb'){const h=p.role=='aew'?(p.k=='helo'?150:780):p.role=='strike'?260:380;p.v+=((p.V)-p.v)*dt*.5;const a=Math.atan2(p.d[2],p.d[0]);flyTo(p,p.x+Math.cos(a)*600,p.y+260,p.z+Math.sin(a)*600,.55,dt);p.d[1]=Math.max(p.d[1],.02);nrm(p.d);if(p.y>h*.62)p.st='cap'}
  else if(p.st=='cap'){
    if(p.role=='strike'){const E=foe(F),t=p.goal&&p.goal.hp>0?p.goal:E&&(E.cv.hp>0?E.cv:pick(alive(E)));if(!E||!t||!p.asm){p.st='rtb';return}p.goal=t;const d=hyp(t.x-p.x,t.z-p.z);p.v+=(Math.min(p.V*1.25,310)-p.v)*dt;
      const w=p.wing||0,h=Math.atan2(t.z-p.z,t.x-p.x);flyTo(p,t.x-Math.sin(h)*w*70,d<4600?170:300+w*14,t.z+Math.cos(h)*w*70,.7,dt);
      if(d<(p.k=='tb3'?2500:3900)&&p.cd<=0&&p.asm>0){p.asm--;p.cd=.7;const k=p.k=='tb3'?'drone':'ashm';spawn(k,p.x,p.z,null,{tg:Math.random()<.7?t:pick(alive(E)),y:p.y-4,own:F.side,nm:k=='drone'?'巡飞弹':ASMN[F.nat].ashm});AU.vls(p.x,p.y,p.z);if(!p.asm)p.st='rtb'}}
    else if(p.role=='aew'){const R=p.k=='helo'?620:1500,a=Math.atan2(p.z-F.z,p.x-F.x)+.35;flyTo(p,F.x+Math.cos(a)*R,p.k=='helo'?150:820,F.z+Math.sin(a)*R,.5,dt);p.v+=(p.V-p.v)*dt}
    else fighter(p,dt)}
  else if(p.st=='rtb'){
    if(!ok){p.st='leave';return}const L=landing(C),b=s.yaw+L.a,q=xf(s.M,L.x,0,L.z),R=1500,mx=q[0]-Math.cos(b)*R,mz=q[2]-Math.sin(b)*R,d=hyp(mx-p.x,mz-p.z);p.v+=((d<900?170:p.V)-p.v)*dt*.8;
    const al=(p.x-q[0])*Math.cos(b)+(p.z-q[2])*Math.sin(b);/* 仍在舰前方时先绕到侧后 */
    if(al>-900){const k=(p.x-q[0])*-Math.sin(b)+(p.z-q[2])*Math.cos(b)>0?1:-1;flyTo(p,mx-Math.sin(b)*k*900,240,mz+Math.cos(b)*k*900,.8,dt)}else flyTo(p,mx,130,mz,.9,dt);
    if(d<170){if(F.landing&&F.landing.st=='app'&&!F.landing.dead){flyTo(p,mx-Math.cos(b)*900,220,mz-Math.sin(b)*900,.5,dt)}else{p.st='app';p.s=R;F.landing=p;p.o=[p.x,p.y,p.z]}}}
  else if(p.st=='app'){if(!ok){p.st='leave';p.v=150;return}land(p,dt);return}
  else if(p.st=='leave'){flyTo(p,F.x+16000,600,F.z,.5,dt);p.v+=(260-p.v)*dt;if(hyp(p.x-F.x,p.z-F.z)>9000)p.dead=true}
  /* 被拦截弹咬住时规避并释放诱饵弹 */
  if(p.sams>0&&p.k!='helo'){const j=Math.sin(p.t*3.1+p.ph)*.9;steer(p.d,nrm([p.d[0]-p.d[2]*j,p.d[1]*.6+Math.sin(p.t*2.2)*.12,p.d[2]+p.d[0]*j]),1.1*dt);if((p.fl=(p.fl||0)-dt)<0){p.fl=.55;const f={x:p.x,y:p.y-3,z:p.z,vx:p.d[0]*p.v*.5+R1()*30,vy:-8,vz:p.d[2]*p.v*.5+R1()*30,t:0,flare:1};f.tr=new Trail(f,{life:1.4,w0:1,w1:7,rgb:[.8,.78,.78],a:.5,hot:3,step:.04,min:3});debris.push(f)}}
  const g=p.k=='helo'?.98:1;p.x+=p.d[0]*p.v*dt*g;p.y=Math.max(p.y+p.d[1]*p.v*dt,p.k=='helo'?40:60);p.z+=p.d[2]*p.v*dt*g}
function fighter(p,dt){const F=p.F;
  if(!p.aam||!G.ai&&!duel()){if(!p.aam){p.st='rtb';return}}
  if((p.th=(p.th||0)-dt)<0){p.th=.35;let b=null,bs=1e9;const near=c=>{const d=hyp(c.x-p.x,c.y-p.y,c.z-p.z),r=fdist(F,c.x,c.z);if(r>5600||d>5200||c.dead||c.lost)return;if(c.type=='hyper'||c.type=='asbm'||c.type=='torp')return;const s=d/900+c.sams*1.6+(c.type=='drone'?1.2:0)+(c.type=='plane'?.4:0)-(p.tg==c?.6:0);if(s<bs){bs=s;b=c}};
    if(G.ai){for(const m of threats)if(m.F==F&&m.seen>.4)near(m);for(const q of planes)if(q.side!=F.side&&q.st!='hold'&&q.st!='app'&&q.role!='aew')near(q)}p.tg=b}
  const t=p.tg;
  if(t&&!t.dead){const d=hyp(t.x-p.x,t.y-p.y,t.z-p.z),T=Math.min(d/600,4);p.v+=(340-p.v)*dt*.9;p.ab=Math.max(p.ab,.7);const tx=t.x+t.d[0]*t.v*T,tz=t.z+t.d[2]*t.v*T;flyTo(p,tx,Math.max(t.y+60,t.type=='plane'?0:190),tz,1.05,dt);
    const c=((t.x-p.x)*p.d[0]+(t.y-p.y)*p.d[1]+(t.z-p.z)*p.d[2])/d;if(p.cd<=0&&d<2300&&d>240&&c>.8&&t.sams<(t.type=='drone'?1:2)){fireAam(p,t)}}
  else{const h=F.threatA??F.capA,a=Math.atan2(p.z-F.z,p.x-F.x),R=1250,b=a+.42;p.v+=(p.V-p.v)*dt*.6;flyTo(p,F.x+Math.cos(b)*R+Math.cos(h)*380,390+Math.sin(p.ph)*60,F.z+Math.sin(b)*R+Math.sin(h)*380,.75,dt)}
  if(p.t>150&&!t)p.st='rtb'}
function fireAam(p,t){p.aam--;p.cd=2.6;t.sams++;p.F.st.aam++;const k=p.bay=-(p.bay||1),r=nrm(crs(p.d,p.up)),q={x:p.x+r[0]*4*k,y:p.y-2,z:p.z+r[2]*4*k,d:p.d.slice(),v:p.v+60,t:0,st:2,tg:t,kind:'aam',K:SAMT.aam,s:p.F.cv,F:p.F,sl:1};ignite(q);sams.push(q);AU.vls(p.x,p.y,p.z);addLight(p.x,p.y,p.z,1,.7,.4,90,.25)}
/* 进近：下滑道、拦阻或垂直降落，触舰后滑行离场 */
function land(p,dt){const C=p.F.C,s=p.F.cv,L=landing(C),vtol=!L.hook&&p.k!='tb3',fw=1-clamp((p.s-900)/600,0,1);let v=vtol?clamp(p.s*.16+7,7,150):clamp(70+p.s*.06,p.k=='tb3'?34:72,150);
  if(p.td===undefined){p.v=v;p.s-=v*dt;if(p.s<=0){p.s=0;if(vtol){p.vt=(p.vt||0)+dt}else{p.td=0;p.rv=v;for(let i=0;i<8;i++)smoke(p.x,p.y+.5,p.z,-10+R1()*6,rnd(2,6),R1()*6,rnd(.8,1.6),1,6,[.7,.72,.74],.4)}}}
  const alt=vtol?26:0,gl=p.s*.062+(vtol?alt*Math.max(0,1-(p.vt||0)/3):0);let u=-p.s;if(p.td!==undefined){p.td+=dt;p.rv=Math.max(0,p.rv-(L.hook?44:20)*dt);p.rd=(p.rd||0)+p.rv*dt;u=p.rd}
  const x=L.x+Math.cos(L.a)*u,z=L.z+Math.sin(L.a)*u,side=vtol?-(C.B+10)*clamp((p.s-0)/40+ (p.vt?1-p.vt*1.2:1),0,1)*(p.s>0||p.vt<.9?1:0):0,w=xf(s.M,x,C.top+gl,z+side*.0),k=fw;
  const q=[lerp(p.x+p.d[0]*p.v*dt,w[0],k<1?Math.min(1,k*k*.2+.01):1),lerp(p.y,w[1],k<1?Math.min(1,k*k*.2+.01):1),lerp(p.z+p.d[2]*p.v*dt,w[2],k<1?Math.min(1,k*k*.2+.01):1)];
  const b=s.yaw+L.a;steer(p.d,nrm([Math.cos(b),p.s>0?(vtol?.05:.03):0,Math.sin(b)]),1.4*dt);p.up=[0,1,0];p.bank=0;p.x=q[0];p.y=q[1];p.z=q[2];
  if(vtol&&p.vt&&p.vt<3&&Math.random()<dt*30*FQ)smoke(p.x+R1()*3,C.top+1,p.z+R1()*3,R1()*22,rnd(0,3),R1()*22,rnd(.8,1.6),1.5,8,[.6,.62,.64],.22);
  if(p.td>2.4||p.vt>3.6){p.dead=true;stopTr(p);p.F.ready.push(simT+16);p.F.pool++}}
function killPlane(p,how){if(p.dead)return;p.dead=true;stopTr(p);const e=fleets[1-p.side];if(e){e.st.down++;e.st['k_'+how]=(e.st['k_'+how]||0)+1}p.F.st.lost++;airburst(p.x,p.y,p.z,1.2,p.d[0]*p.v,p.d[2]*p.v);chunks(p.x,p.y,p.z,p.d[0]*p.v,p.d[1]*p.v,p.d[2]*p.v,6);log(`${NAV[p.F.nat].n}${p.nm.split(' ')[0]} 被击落`,'a')}
/* 飞行甲板调度：保持巡逻数量，突击机优先 */
function airOps(F,dt){const C=F.C;if(!CFG.air||F.cv.hp<=0)return;F.deckT-=dt;if(F.deckT>0)return;const my=planes.filter(p=>p.F==F&&!p.dead);
  if(F.lnQ.length&&F.pool>0){const j=F.lnQ.shift(),p=takeoff(F,j.k,'strike');if(p){p.wing=j.w;p.goal=j.goal;F.pool--;F.deckT=C.cats.length>1?1.5:2.4}return}
  if(C.jets&&WPN[C.jets[0]].aam){const n=my.filter(p=>p.role=='cap'&&p.st!='rtb'&&p.st!='app').length,want=Math.min(4,2+(F.pool0>>2))+(G.surge>simT?4:0);if(n<want&&F.pool>0){if(takeoff(F,pick(C.jets),'cap')){F.pool--;F.deckT=n<2?2.2:4;return}}}
  if(C.aew&&!my.some(p=>p.role=='aew')&&(F.aewT=(F.aewT||0)+1)>14){F.aewT=0;takeoff(F,C.aew,'aew')}F.deckT=.8}

/* ============================================================
   对抗模式：双方指挥官
   ============================================================ */
function commander(F,dt){if(!F.auto||G.over)return;F.aiT-=dt;if(F.aiT>0)return;const E=foe(F);if(!alive(E).length)return;const A=NAV[F.nat].asm,seq=['air','ship','drone','mix','ship','air','torp','mix'],a=seq[(F.step++ +F.side*2)%seq.length];let did=true;
  if(a=='air')did=orderAir(F)||orderShips(F);else if(a=='ship')did=orderShips(F)||orderAir(F);else if(a=='drone'){did=orderDrones(F)}
  else if(a=='torp'){if(F.subs>0){F.subs--;const b=rnd(0,TAU);for(let i=0;i<2;i++)later(i*.6,()=>spawn('torp',E.x+Math.cos(b)*2300+i*70,E.z+Math.sin(b)*2300,null,{F:E,own:F.side}));log(`${sideN(F)} 潜艇鱼雷出管`,'k')}else did=orderShips(F)}
  else{const x=orderAir(F);later(x?13:0,()=>orderShips(F))}
  F.aiT=did?rnd(9,15):4}
const sideN=F=>(F.side?'乙方':'甲方')+F.n;
function orderAir(F,goal){const C=F.C;if(!CFG.air||!C.jets||!WPN[C.jets[0]].asm&&!WPN[C.jets[C.jets.length-1]].asm||F.cv.hp<=0||F.lnQ.length||F.pool<2)return false;const ks=C.jets.filter(k=>WPN[k].asm),n=Math.min(F.pool,F.pool0>9?4:2);for(let i=0;i<n;i++)F.lnQ.push({k:ks[i%ks.length],w:i-(n-1)/2,goal});log(`${sideN(F)} 突击编队 ${n} 架出动`,F.side?'a':'g');return true}
function orderShips(F,n){const E=foe(F),L=alive(F).filter(s=>!s.big||s.F.nat=='ru');if(!L.length||F.asm<=0||!alive(E).length)return false;n=Math.min(F.asm,n||4+(Math.random()*5|0));F.asm-=n;const A=NAV[F.nat].asm;
  for(let i=0;i<n;i++){const s=L[i%L.length];let k=A[0];if(A.length>1&&Math.random()<.45)k=pick(A.slice(1));later(i*.42+rnd(0,.2),()=>{if(s.hp<=0)return;const c=s.cells&&k!='ashm'?pick(s.cells):[rnd(-3,3)*s.s,s.deck+4,R1()*3],p=xf(s.M,...c);spawn(k,p[0],p[2],null,{F:E,y:p[1],boost:1,own:F.side,nm:(ASMN[F.nat]||{})[k]||TY[k].n});for(let j=0;j<14*FQ;j++)smoke(p[0],p[1],p[2],R1()*22,rnd(0,34),R1()*22,rnd(2.4,5),3,rnd(20,36),SM_W,.8);addLight(p[0],p[1]+8,p[2],1,.66,.34,170,.7);flash(p[0],p[1]+3,p[2],26,.2,[7,4.4,2]);AU.vls(...p)})}
  log(`${sideN(F)} 反舰齐射 ${n} 枚`,F.side?'a':'g');return true}
function orderDrones(F){const E=foe(F),L=alive(F).filter(s=>!s.big);if(!L.length)return false;const n=10;for(let i=0;i<n;i++)later(i*.18,()=>{const s=L[i%L.length];if(s.hp<=0)return;const p=xf(s.M,-s.hl*.6,s.deck+6,0);spawn('drone',p[0],p[2],null,{F:E,y:p[1],own:F.side});for(let j=0;j<3;j++)smoke(p[0],p[1],p[2],R1()*10,rnd(4,14),R1()*10,rnd(1,2),2,12,SM_W,.5)});log(`${sideN(F)} 放飞诱饵无人机 ${n} 架`,F.side?'a':'g');return true}

