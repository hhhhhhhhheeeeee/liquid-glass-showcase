/* ============================================================
   仿真主步进
   ============================================================ */
function sim(dt){
  simT+=dt;flow+=FLEET_V*dt;if(!G.over)G.st.t+=dt;
  for(let i=queue.length-1;i>=0;i--)if(queue[i].t<=simT){const q=queue.splice(i,1)[0];q.f()}
  if(G.mode=='defense')waves(dt);for(const k in G.cool)G.cool[k]=Math.max(0,G.cool[k]-dt);G.vlsT=Math.max(0,G.vlsT-dt);if(G.chaffN<6&&(G.chaffT+=dt)>9){G.chaffT=0;G.chaffN++}
  for(const s of ships)shipStep(s,dt);for(const c of chaffs){c.t+=dt;c.x+=WIND[0]*.5*dt;c.z+=WIND[2]*.5*dt;if(c.t>c.life)c.dead=true}chaffs=chaffs.filter(c=>!c.dead);
  if(duel())for(const F of fleets)commander(F,dt);for(const F of fleets)airOps(F,dt);
  for(const p of planes)if(!p.dead)planeStep(p,dt);
  for(const m of threats)if(!m.dead)thinkThreat(m,dt);for(const F of fleets)defend(F,dt);for(const q of sams)if(!q.dead)samStep(q,dt);guns(dt);
  for(const d of debris){d.t+=dt;d.vy-=(d.flare?22:52)*dt;const k=Math.exp(-dt*(d.flare?.9:.35));d.vx*=k;d.vz*=k;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<0||d.t>(d.flare?4.6:6)){d.dead=true;stopTr(d);if(d.y<=0)splash(d.x,d.z,d.flare?.6:1.1,3)}}debris=debris.filter(d=>!d.dead);
  threats=threats.filter(m=>!m.dead);sams=sams.filter(q=>!q.dead);planes=planes.filter(p=>!p.dead);
  for(const a of[lights,ripples,shocks]){for(const l of a)l.t+=dt;for(let i=a.length-1;i>=0;i--)if(a[i].t>a[i].life)a.splice(i,1)}tcount();
  for(let i=trails.length-1;i>=0;i--)if(!trails[i].tick())trails.splice(i,1);
}

/* 汇总每帧要画的模型、光点与光源 */
const beams=[];
function scene(){
  DYN.c=0;beams.length=0;const objs=[],cand=[],L=(x,y,z,r,g,b,rad,i)=>cand.push({x,y,z,R:r*i,G:g*i,B:b*i,rad,w:i*rad*rad/(hyp(x-cam.x,y-cam.y,z-cam.z)+200)});
  const tx=Math.tan(cam.fv/2)*VW/VH,seen=(x,z,r)=>{const dx=x-cam.x,dz=z-cam.z,w=dx*cam.f[0]-cam.y*cam.f[1]+dz*cam.f[2],l=Math.abs(dx*cam.r[0]+dz*cam.r[2]);return w>-r&&l<Math.max(w,0)*tx+r*1.4};
  /* 阴影跟随视点，近看时收紧范围以得到清晰的投影 */
  const se=clamp(cam.d*1.15,300,1450),sq=se/32,shd={x:Math.round((cam.tx+cam.f[0]*se*.2)/sq)*sq,z:Math.round((cam.tz+cam.f[2]*se*.2)/sq)*sq,e:se},near=(x,z,r)=>hyp(x-shd.x,z-shd.z)<se*1.4+r;
  const scl=[];const sc=k=>scl[k]||(scl[k]=M4.basis([0,0,0],[1,0,0],[0,1,0],[0,0,1],k));
  for(const s of ships){if(s.gone)continue;const lit=s.hp>0?1:Math.max(0,.6-s.sink*.2)*(Math.sin(realT*31)>0?1:.2),ds=hyp(s.x-cam.x,s.z-cam.z,cam.y),vis=seen(s.x,s.z,s.hl+90);
    if(vis){const k=lit*(G.look=='dusk'?.75:1),sh=near(s.x,s.z,s.hl);objs.push({m:s.m,M:s.M,D:s.D,k,sh});if(ds<3200)objs.push({m:s.num,M:s.M,D:s.D,k:0});
      if(ds<5200)for(const t of s.tur){if(t.G.laser&&!CFG.las)continue;const K=t.G,md=GMOD[t.k],b=M4.mul(s.M,M4.euler(...t.p,t.yaw,0,0)),q=sc(K.s),D=t.ok?null:BURNT,ss=sh&&ds<2600;objs.push({m:'b_'+md,M:M4.mul(b,q),sh:ss,D});if(t.kick)t.kick=Math.max(0,t.kick-.08);objs.push({m:'g_'+md,M:M4.mul(M4.mul(b,M4.euler(-(t.kick||0)*1.1,K.u*K.s,0,0,t.ok?t.el:-.35,0)),q),sh:ss,D})}
      if(s==s.F.pick&&s.E&&s.hp>0&&ds<4000)objs.push({m:'radar',M:M4.mul(s.M,M4.euler(s.E.mxr,s.itop-8*s.E.sy,0,simT*2.2,0,0)),sh})}
    for(const t of s.tur){if(t.beam){const b=t.beam;beams.push(b);dyn(b[0],b[1],b[2],3.4,1.2,2.6,2.9,.8);const f=rnd(.8,1.2);dyn(b[3],b[4],b[5],9*f,3,2.9,2.4,.9);dyn(b[3],b[4],b[5],3,9,8,6,1);L(b[3],b[4],b[5],1,.85,.7,90,.9)}
      else if(t.fire&&t.mz&&!t.G.shell){const f=rnd(.6,1.2)*(t.G.dmg>2?1.3:1);dyn(...t.mz,6.5*f,5,1.9,.45,1.4);dyn(...t.mz,2.2,9,6,3,1.5);L(...t.mz,1,.46,.14,80,f*1.5)}}
    if(lit>.1&&vis){const nav=(x,y,z,r,g,b)=>{const p=xf(s.M,x,y,z);dyn(...p,1.5,r,g,b,.75*lit)},C=s.C,E=s.E;
      if(C){nav(C.ix+2,s.itop+1,C.iz,2.6,2.3,1.9);const e=C.L/2-4;nav(e,C.top+.8,edgeAt(C.P,e),2.5,.25,.15);nav(e,C.top+.8,edgeAt(C.S,e),.2,2,.6);if(simT%1.6<.16)nav(C.ix-3,s.itop-5,C.iz,5,.6,.3);L(s.x+C.ix,s.y+C.top+13,s.z+C.iz-22,1,.72,.42,46,.5*lit)}
      else{nav(E.mxr,s.itop+.6,0,2.6,2.3,1.9);nav(18*E.sx,16*E.sy,-8.4*E.sz,2.5,.25,.15);nav(18*E.sx,16*E.sy,8.4*E.sz,.2,2,.6);if(simT%1.6<.16)nav(E.mxr,s.itop-6,0,5,.6,.3)}}
    for(const f of s.fires)if(f.i>.05&&f.w){const k=f.i*(.8+.3*Math.sin(simT*13+f.l[0])+.2*Math.sin(simT*29+f.l[2]));dyn(f.w[0],f.w[1]+11+6*f.i,f.w[2],20*f.i+7,1.5,.42,.07,.5*k);L(f.w[0],f.w[1]+13,f.w[2],1,.37,.09,150+90*f.i,1.25*k)}}
  const mis=(o,m,k,extra)=>{const f=o.d,r=nrm(crs(f,Math.abs(f[1])>.95?[1,0,0]:[0,1,0])),u=crs(r,f),b={m,M:M4.basis([o.x,o.y,o.z],f,u,r,k),k:1,...extra};objs.push(b);return b};
  const tail=(o,L0)=>[o.x-o.d[0]*L0,o.y-o.d[1]*L0,o.z-o.d[2]*L0];
  const cone=(o,ahead,s,c)=>{const f=o.d,r=nrm(crs(f,[0,1,.001])),u=crs(r,f),p=[o.x+f[0]*ahead,o.y+f[1]*ahead,o.z+f[2]*ahead],M=M4.basis(p,f,u,r,1);for(let i=0;i<3;i++){M[i]*=s[0];M[4+i]*=s[1];M[8+i]*=s[1]}return{M,c}};
  /* 舰载机：远景适度放大以便辨认，贴近甲板时恢复真实比例 */
  for(const p of planes){const d=hyp(p.x-cam.x,p.y-cam.y,p.z-cam.z),k=1+(clamp(d/650,1,2.9)-1)*clamp((p.y-30)/160,0,1);if(!seen(p.x,p.z,200))continue;const r=nrm(crs(p.d,p.up)),u=crs(r,p.d),M=M4.basis([p.x,p.y,p.z],p.d,u,r,k),sh=p.y<120&&near(p.x,p.z,20);
    if(p.k=='helo'){objs.push({m:'heli',M,k:1,sh});if(d<5000)objs.push({m:'rotor',M:M4.mul(M,M4.euler(.2,4.62,0,simT*(p.st=='hold'?9:27),0,0)),k:1,sh})}
    else{objs.push({m:'j_'+p.k,M,k:1,sh});const h=JETS[p.k],len=(h.L||(JETS[h.like]||{}).L||16)*.5*k,ab=p.ab||0;if(ab>.05&&p.k!='tb3'){const P=JETS[h.like]||h,two=P.eng==2,t=[p.x-p.d[0]*len*1.06+u[0]*2.1*k,p.y-p.d[1]*len*1.06+u[1]*2.1*k,p.z-p.d[2]*len*1.06+u[2]*2.1*k];for(const s of two?[1,-1]:[0]){const e=(P.ez||0)*k*s;dyn(t[0]+r[0]*e,t[1]+r[1]*e,t[2]+r[2]*e,(1.6+ab*1.7)*k,3.4,1.7,2.6,ab*.9);dyn(t[0]-p.d[0]*3*k+r[0]*e,t[1]-p.d[1]*3*k+r[1]*e,t[2]-p.d[2]*3*k+r[2]*e,2.6*k,2.2,.9,.9,ab*.55)}L(...t,1,.55,.4,70,ab*.8)}
      if(p.st!='hold'||1){const c=p.side?[2.4,.8,.4]:[.4,2,1.6];if(simT%1.2<.6)dyn(p.x+u[0]*3*k,p.y+u[1]*3*k,p.z+u[2]*3*k,1.1*k,...(duel()?c:[2.2,.5,.4]),.6)}}}
  for(const m of threats){const k=SHOW[m.type],b=mis(m,m.type=='sup'?'ashm':m.type,k,m.type=='torp'?{}:null);
    if(m.T.skim){const t=tail(m,12),s=m.type=='sup'?1.35:1;dyn(...t,9*s,4.4,1.7,.5,.85);dyn(...t,3*s,7,5,3,1);L(...t,1,.5,.18,74*s,m.boost?1.7:1.1);if(s>1)b.cone=cone(m,14,[50,14],[.8,.75,.7,.9])}
    else if(m.type=='hyper'){dyn(m.x,m.y,m.z,21,.5,1,2.6,.8);dyn(m.x+m.d[0]*14,m.y+m.d[1]*14,m.z+m.d[2]*14,6,4,5,7,1);L(m.x,m.y,m.z,.42,.66,1.25,240,.75);b.cone=cone(m,24,[95,24],[.5,.85,1.9,1.7])}
    else if(m.type=='asbm'){const f=sstep(6200,3200,m.y);dyn(m.x,m.y,m.z,30+26*f,3.2,1.05,.2,.9);dyn(m.x+m.d[0]*12,m.y+m.d[1]*12,m.z+m.d[2]*12,13,9,5.5,2.4,1);L(m.x,m.y,m.z,1.2,.45,.13,290,.9*(.3+f));b.cone=cone(m,24,[80,26],[2.2,.8,.22,1.7])}
    else if(m.type=='drone'){const t=tail(m,5);dyn(...t,2.6,3,1.1,.4,.62)}}
  for(const q of sams){const b=mis(q,'sm',SHOW[q.kind]);if(q.st>0){const t=tail(q,9);dyn(...t,q.kind=='sm'?12:8,4.6,2.3,.8,.95);dyn(...t,4,9,7,4.6,1);L(...t,1,.6,.27,120,q.t<1.8?1.35:.8);if(q.cone>0)b.cone=cone(q,14,[44,17],[.75,.85,1,q.cone*2.4])}}
  for(const b of shells)dyn(b.x,b.y,b.z,2.6,6,2.6,.8,.9);
  for(const d of debris){dyn(d.x,d.y,d.z,d.flare?11:5,d.flare?7:4,d.flare?4.6:1.3,d.flare?2.8:.25,d.flare?1:.9*Math.max(.2,1-d.t/4));if(d.flare)L(d.x,d.y,d.z,1,.72,.45,90,.9)}
  for(const l of lights){const u=1-l.t/l.life,k=u*u*2.6;L(l.x,l.y,l.z,l.r,l.g,l.b,l.rad,k)}
  cand.sort((a,b)=>b.w-a.w);cand.length=Math.min(cand.length,16);
  const wk=ships.filter(s=>!s.gone&&seen(s.x-s.hl*4,s.z,s.hl*9)).sort((a,b)=>hyp(a.x-cam.x,a.z-cam.z)-hyp(b.x-cam.x,b.z-cam.z)).slice(0,COARSE?9:16),F=fleets[G.vf]||fleets[0];
  return{objs,lights:cand,ships:wk,shd,rc:[F.cv.x,F.cv.z],rings:G.rings&&!G.manual&&cam.d>420?.85:0}
}
const BURNT=new Float32Array(24);BURNT.set([0,3,0,9]);

