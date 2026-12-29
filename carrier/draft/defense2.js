
/* 自动防空节奏：制导通道比例、发射间隔、反应时间、近防炮初始瞄准误差 */
const AIR={strike:{ch:.3,cd:2.1,rt:1.15,err:.1},defense:{ch:.27,cd:2.6,rt:1.45,err:.11},duel:{ch:.3,cd:2.1,rt:1.2,err:.105}},air=()=>AIR[G.mode]||AIR.strike;
//POPCHAFF
const isDef=()=>G.mode=='defense';
/* 每支编队各自维护态势：来袭弹体加上敌方飞机 */
function defend(F,dt){
  const easy=isDef(),P=air(),live=alive(F),aew=planes.some(p=>p.F==F&&p.role=='aew'&&p.st=='cap')?1.12:1,ff=(F.pick.hp>0?1.18:1)*aew;let nd=0,sx=0,sz=0;const all=F.all=[];
  for(const m of threats)if(m.F==F&&!m.dead){if(m.type=='drone')nd++;all.push(m)}for(const p of planes)if(p.side!=F.side&&!p.dead&&p.st!='hold'&&p.st!='app')all.push(p);
  const clut=nd*.018;
  for(const m of all){if(m.type=='torp')continue;let r=1e9;for(const s of live)r=Math.min(r,hyp(m.x-s.x,m.z-s.z));m.rg=r;m.tti=m.type=='plane'?r/m.v+7:hyp(m.x-m.tg.x,m.z-m.tg.z,m.y)/Math.max(m.v,120);if(r<m.T.det*ff||m.y>1500)m.seen+=dt;if(m.type!='plane'){sx+=m.x-F.x;sz+=m.z-F.z}}
  if(sx||sz)F.threatA=Math.atan2(sz,sx);
  if(!G.ai)return;
  F.dT=(F.dT||0)-dt;if(F.dT<=0){F.dT=.1;
    const L=all.filter(m=>!m.dead&&m.type!='torp'&&!m.lost&&!m.lure&&m.seen>P.rt+clut&&(m.type!='plane'||m.rg<3600)).sort((a,b)=>(a==G.prio?-99:0)+a.tti-(b==G.prio?-99:0)-b.tti);
    for(const m of L){const need=(m.type=='hyper'||m.type=='asbm'||m.type=='sup'?(m.tti<3.4?1:2):m.type=='ashm'&&m.rg<1900&&!easy?2:1)+(m==G.prio?1:0);if(m.sams>=need)continue;if(assign(m,P,F))continue}
    if(!easy)for(const s of live){if(s.chaffCd>0)continue;const m=all.find(m=>!m.dead&&m.tg==s&&m.T.skim&&!m.lure&&!m.lost&&m.seen>.5&&hyp(m.x-s.x,m.z-s.z)<1650);if(m)popChaff(s,m)}}
}
function assign(m,P={ch:1,cd:.5},F=m.type=='plane'?foe(m.F):m.F){let best=null,bs=1e9,bk;
  for(const s of F.ships){if(s.hp<=0||s.cd>0)continue;const h=.35+.65*s.hp/s.max,d=hyp(m.x-s.x,m.y-20,m.z-s.z);let act=0;for(const q of sams)if(q.s==s&&!q.end&&q.kind!='aam')act++;
    if(act>=Math.ceil(s.ch*P.ch*h))continue;let k=null;
    if(s.vls&&(s.ammoV>0||box())){if(d>=2300&&d<SAMT.sm.rmax*(m.y>1500?1.5:1)&&s.cellN>=48)k='sm';else if(d<SAMT.essm.rmax&&d>SAMT.essm.rmin)k='essm'}
    if(!k&&s.lau.length&&(s.ammoR>0||box())){if(d<SAMT.ram.rmax&&d>SAMT.ram.rmin)k='ram'}
    if(k&&d<bs){bs=d;best=s;bk=k}}
  if(!best)return false;fireSam(best,m,bk);if(box()){best.ammoV=best.vls||0;best.ammoR=best.ram0}best.cd=P.cd*(bk=='ram'?.8:1)/(.4+.6*best.hp/best.max);return true}

/* 手动接管用的军舰：优先航母，航母没有近防炮时用最近的护航舰 */
const ciw=t=>t.ok&&!t.G.shell&&!t.G.laser;
const gunShip=()=>{const F=fleets[0];return F&&(F.cv.hp>0&&F.cv.tur.some(ciw)?F.cv:F.ships.find(s=>s.hp>0&&s.tur.some(ciw)))};
function guns(dt){
  let nf=0,nl=0,gx=0,gy=0,gz=0,gd=1e9,gr=75,lx=0,ly=0,lz=0,ld=1e9;G.firing=0;const ms=G.manual?G.mship:null;
  for(const F of fleets){const near=F.near=(F.all||[]).filter(m=>!m.dead&&m.type!='torp'&&(m.rg<2500||m.y>1500&&m.rg<2500));for(const m of near)m.gc=0;for(const s of F.ships)for(const o of s.tur)if(o.tg)o.tg.gc=(o.tg.gc||0)+1;
  for(const s of F.ships){if(s.gone)continue;for(const t of s.tur){t.fire=false;t.beam=null;const K=t.G;if(!t.ok||s.hp<=0||K.laser&&!CFG.las)continue;
    const w=xf(s.M,t.p[0],t.p[1]+K.u*K.s,t.p[2]);t.w=w;const man=s==ms&&!K.shell&&!K.laser;if(t.rl>0){t.rl-=dt;if(t.rl<=0)t.ammo=K.mag}
    let aim=null;const vb=960;
    if(man){aim=G.aim}
    else if(G.ai){t.seen-=dt;if(t.seen<=0){t.seen=rnd(.1,.15);let b=null,bs=1e9;for(const m of near){if(m.lost||m.dead||m.type=='plane'&&m.k=='helo')continue;const d=hyp(m.x-w[0],m.y-w[1],m.z-w[2]);if(d>K.rng*1.12)continue;if(K.laser&&(m.type=='hyper'||m.type=='asbm')&&near.length>1)continue;const sc=d/m.v+(m.gc-(t.tg==m))*.5-(m.tg==s?.5:0)-(t.tg==m?.45:0)-(K.laser&&m.type=='drone'?2:0)+(K.shell&&m.type=='asbm'?9:0);if(sc<bs){bs=sc;b=m}}if(b!=t.tg){if(t.tg&&t.tg.gc)t.tg.gc--;t.tg=b;if(b)b.gc++;const E=air().err;t.err=[R1()*E,R1()*E*.7]}}
      const m=t.tg;if(m&&!m.dead){if(K.laser){aim=[m.x,m.y,m.z];t.rng=hyp(m.x-w[0],m.y-w[1],m.z-w[2])}else{let T=hyp(m.x-w[0],m.y-w[1],m.z-w[2])/vb;for(let i=0;i<2;i++)T=hyp(m.x+m.d[0]*m.v*T-w[0],m.y+m.d[1]*m.v*T-w[1],m.z+m.d[2]*m.v*T-w[2])/vb;aim=[m.x+m.d[0]*m.v*T,m.y+m.d[1]*m.v*T,m.z+m.d[2]*m.v*T];t.rng=T*vb}}else t.tg=null}
    if(K.laser)t.heat=Math.max(0,t.heat-dt*.34);
    if(!aim){t.el+=clamp(.12-t.el,-dt,dt);continue}
    const dx=aim[0]-w[0],dy=aim[1]-w[1],dz=aim[2]-w[2],ya=Math.atan2(dz,dx)-s.yaw,ea=clamp(Math.atan2(dy,hyp(dx,dz)),-.42,K.shell?1.1:1.5),sl=(man?9:K.shell?1.5:4.6)*dt,ey=wrap(ya-t.yaw),ee=ea-t.el;t.yaw+=clamp(ey,-sl,sl);t.el+=clamp(ee,-sl,sl);
    if(K.laser){/* 激光：持续照射累积热量，过热后停火 */
      if(t.hot&&t.heat<.25)t.hot=false;const m=t.tg;if(!m||t.hot||t.rng>K.rng||Math.abs(ey)>.03||Math.abs(ee)>.04)continue;t.fire=true;t.heat+=dt*(.34+.17);if(t.heat>1)t.hot=true;m.burn=(m.burn||0)+dt*(m.rg>800?.75:1);t.beam=[w[0],w[1],w[2],m.x,m.y,m.z];nl++;const cd=hyp(w[0]-cam.x,w[1]-cam.y,w[2]-cam.z);if(cd<ld){ld=cd;lx=w[0];ly=w[1];lz=w[2]}
      if(Math.random()<dt*26)spark(m.x,m.y,m.z,m.d[0]*m.v*.5+R1()*40,R1()*40,m.d[2]*m.v*.5+R1()*40,rnd(.2,.5),.5,[6,3.4,1.6]);if(m.burn>m.T.burn)killThreat(m,'las');continue}
    const on=Math.abs(ey)<(man?.5:.05)&&Math.abs(ee)<(man?.4:.06);t.fire=on&&t.rl<=0&&t.ammo>0&&(man?G.trig&&!G.hot:t.rng<K.rng);
    t.err[0]*=Math.exp(-dt*1.5);t.err[1]*=Math.exp(-dt*1.5);
    if(K.shell){/* 舰炮：近炸预制破片弹 */t.acc=Math.min(1,t.acc+dt*K.rps);if(!t.fire||t.acc<1){t.fire=false;continue}t.acc=0;const y=s.yaw+t.yaw+gauss()*.006,e=t.el+gauss()*.005,c=Math.cos(e),d=[c*Math.cos(y),Math.sin(e),c*Math.sin(y)],o=K.o*K.s,p=[w[0]+d[0]*o,w[1]+d[1]*o,w[2]+d[2]*o];t.mz=p;t.kick=1;if(shells.length<80)shells.push({x:p[0],y:p[1],z:p[2],d,v:vb,t:0,T:Math.max(.05,(t.rng-o)/vb),dmg:K.dmg,F,tg:t.tg});flash(...p,K.dmg*.9,.1,[7,4,1.6]);addLight(...p,1,.6,.28,130,.16);for(let i=0;i<4;i++)smoke(...p,d[0]*rnd(14,46),rnd(1,9),d[2]*rnd(14,46),rnd(.9,2),2.5,rnd(10,18),[.55,.55,.56],.34);AU.gunshot(...p,K.dmg/26);continue}
    if(!t.fire)continue;
    nf++;G.firing++;const cd=hyp(w[0]-cam.x,w[1]-cam.y,w[2]-cam.z);if(cd<gd){gd=cd;gx=w[0];gy=w[1];gz=w[2];gr=K.rps}
    t.acc+=dt*K.rps;const wob=man?0:.0045;
    while(t.acc>=1){t.acc-=1;if(!man&&!box()){t.ammo--;if(t.ammo<=0)t.rl=5.5}const y=s.yaw+t.yaw+t.err[0]+gauss()*.0058+Math.sin(simT*9+t.p[0])*wob,e=t.el+t.err[1]+gauss()*.0054+Math.cos(simT*7)*wob*.6,c=Math.cos(e),d=[c*Math.cos(y),Math.sin(e),c*Math.sin(y)],q=t.acc/K.rps,o=K.o*K.s;
      if(bullets.length<1900)bullets.push({x:w[0]+d[0]*(o+vb*q),y:w[1]+d[1]*(o+vb*q),z:w[2]+d[2]*(o+vb*q),vx:d[0]*vb,vy:d[1]*vb,vz:d[2]*vb,t:q,L:man?rnd(1.75,1.95):rnd(1.25,1.5),man,hot:man||K.dmg>2,F,dmg:K.dmg*(man?4:1)})}
    const c=Math.cos(t.el),o=K.o*K.s+.4,mz=[w[0]+c*Math.cos(s.yaw+t.yaw)*o,w[1]+Math.sin(t.el)*o,w[2]+c*Math.sin(s.yaw+t.yaw)*o];t.mz=mz;
    if(Math.random()<dt*30*FQ)smoke(mz[0],mz[1],mz[2],c*Math.cos(s.yaw+t.yaw)*24,8,c*Math.sin(s.yaw+t.yaw)*24,rnd(.8,1.9),2,14,[.5,.5,.52],.22)}}}
  /* 弹丸 */
  for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.t+=dt;if(b.t>.9)b.vy-=46*dt;const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,nz=b.z+b.vz*dt;let gone=b.t>b.L;
    for(const m of b.F.near||[]){if(m.dead)continue;const rx=m.x-b.x,ry=m.y-b.y,rz=m.z-b.z;if(rx*rx+ry*ry+rz*rz>5000)continue;const vx=m.d[0]*m.v-b.vx,vy=m.d[1]*m.v-b.vy,vz=m.d[2]*m.v-b.vz,u=clamp(-(rx*vx+ry*vy+rz*vz)/(vx*vx+vy*vy+vz*vz+.01),0,dt),R=m.T.r*(b.man?1.45:1);
      if(hyp(rx+vx*u,ry+vy*u,rz+vz*u)<R){m.hp-=b.dmg;gone=true;for(let k=0;k<3;k++)spark(m.x,m.y,m.z,m.d[0]*m.v*.35+R1()*90,R1()*80,m.d[2]*m.v*.35+R1()*90,rnd(.2,.55),.7,[6,3,1]);if(m.hp<=0)killThreat(m,'ciws');break}}
    if(!gone&&ny<.5){gone=true;const u=b.y/(b.y-ny);if(Math.random()<.62*FQ){const x=b.x+(nx-b.x)*u,z=b.z+(nz-b.z)*u;spray(x,.5,z,b.vx*.012+R1()*2,rnd(22,46),b.vz*.012+R1()*2,rnd(.7,1.35),1.6,rnd(5,9),.72);if(Math.random()<.3)spray(x,.5,z,R1()*7,rnd(6,16),R1()*7,.8,3,11,.5);if(Math.random()<.12)spark(x,1,z,b.vx*.35,rnd(40,120),b.vz*.35,rnd(.4,.9),.6)}}
    else if(gone&&b.t>b.L&&Math.random()<.25*FQ)flash(nx,ny,nz,5,.09,[4,2,.7]);
    if(gone){bullets[i]=bullets[bullets.length-1];bullets.pop()}else{b.x=nx;b.y=ny;b.z=nz}}
  /* 舰炮弹丸 */
  for(let i=shells.length-1;i>=0;i--){const b=shells[i];b.t+=dt;b.x+=b.d[0]*b.v*dt;b.y+=b.d[1]*b.v*dt;b.z+=b.d[2]*b.v*dt;if(b.t<b.T&&b.y>2)continue;shells.splice(i,1);
    flash(b.x,b.y,b.z,30,.12,[6,3.6,1.6]);for(let j=0;j<10*FQ;j++)spark(b.x,b.y,b.z,b.d[0]*160+R1()*110,b.d[1]*160+R1()*110,b.d[2]*160+R1()*110,rnd(.2,.55),.6);for(let j=0;j<3;j++)smoke(b.x,b.y,b.z,R1()*8,R1()*8,R1()*8,rnd(2,4),5,rnd(18,30),[.16,.16,.165],.5);addLight(b.x,b.y,b.z,.7,.4,.18,110,.2);
    for(const m of b.F.near||[])if(!m.dead){const d=hyp(m.x-b.x,m.y-b.y,m.z-b.z);if(d<52){m.hp-=b.dmg*(m.type=='drone'?1:clamp(1.25-d/52,.3,1));if(m.hp<=0)killThreat(m,'gun')}}}
  G.nf=nf;G.nl=nl;G.gp=[gx,gy,gz,gr];G.lp=[lx,ly,lz];
  if(G.manual){const f=G.trig&&!G.hot;G.heat=clamp(G.heat+(f?.105:-.24)*dt*(box()?.0001:1)*(f&&box()?1:f?1:box()?1e4:1),0,1);if(G.heat>=1&&!G.hot){G.hot=true;log('炮管过热 等待冷却','a')}if(G.hot&&G.heat<.3)G.hot=false}
}

