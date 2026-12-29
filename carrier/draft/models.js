const NOUV=()=>[-1,-1];
class Mesh{
  constructor(){this.v=[]}
  tri(a,b,c,col,em=0,uv=NOUV,ns){const n=ns?0:nrm(crs([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]));
    for(let i=0;i<3;i++){const p=i?i==1?b:c:a,m=ns?ns[i]:n,t=uv(p[0],p[2],p[1]);this.v.push(p[0],p[1],p[2],m[0],m[1],m[2],t[0],t[1],col[0],col[1],col[2],em)}}
  quad(a,b,c,d,col,em,uv,ns){this.tri(a,b,c,col,em,uv,ns&&[ns[0],ns[1],ns[2]]);this.tri(a,c,d,col,em,uv,ns&&[ns[0],ns[2],ns[3]])}
  /* 截锥盒：底面 lx*lz，顶面按 tx,tz 收缩并偏移 ox */
  box(x,y,z,lx,h,lz,col,{tx=1,tz=1,ox=0,oz=0,em=0,rot=0,topCol,uv}={}){const c=Math.cos(rot),s=Math.sin(rot),P=(i,j,k)=>{const X=i*lx/2*(k?tx:1)+(k?ox:0),Z=j*lz/2*(k?tz:1)+(k?oz:0);return[x+X*c-Z*s,y+(k?h:0),z+X*s+Z*c]};
    const b=[P(-1,-1,0),P(1,-1,0),P(1,1,0),P(-1,1,0)],t=[P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)];
    this.quad(t[0],t[3],t[2],t[1],topCol||col,em,uv);for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(b[i],t[i],t[j],b[j],col,em)}return this}
  cyl(p,q,r0,r1,n,col,em=0,cap=true){const d=nrm([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),a=nrm(crs(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),b=crs(d,a);
    const R=(c,r,t)=>{const s=Math.sin(t),k=Math.cos(t);return[c[0]+(a[0]*k+b[0]*s)*r,c[1]+(a[1]*k+b[1]*s)*r,c[2]+(a[2]*k+b[2]*s)*r]},N=t=>[a[0]*Math.cos(t)+b[0]*Math.sin(t),a[1]*Math.cos(t)+b[1]*Math.sin(t),a[2]*Math.cos(t)+b[2]*Math.sin(t)];
    for(let i=0;i<n;i++){const t=i/n*TAU,u=(i+1)/n*TAU;this.quad(R(p,r0,t),R(p,r0,u),R(q,r1,u),R(q,r1,t),col,em,undefined,[N(t),N(u),N(u),N(t)]);
      if(cap){this.tri(q,R(q,r1,t),R(q,r1,u),col,em,undefined,[d,d,d]);const m=d.map(v=>-v);this.tri(p,R(p,r0,u),R(p,r0,t),col,em,undefined,[m,m,m])}}return this}
  dome(x,y,z,r,h,col,em=0,full){const n=12,m=5,b0=full?-PI/2:0,P=(i,j)=>{const a=i/n*TAU,b=b0+j/m*(PI/2-b0);return[x+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*h,z+Math.sin(a)*Math.cos(b)*r]},N=(i,j)=>{const a=i/n*TAU,b=b0+j/m*(PI/2-b0);return[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)]};
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)this.quad(P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),col,em,undefined,[N(i,j),N(i,j+1),N(i+1,j+1),N(i+1,j)]);return this}
  /* 椭圆截面放样，沿 x；secs:[x,y,z,ry,rz] 由后向前 */
  tube(secs,n,col,em=0){const P=(s,t)=>[s[0],s[1]+Math.sin(t)*s[3],s[2]+Math.cos(t)*s[4]],N=(s,t)=>nrm([0,Math.sin(t)*Math.max(s[4],.05),Math.cos(t)*Math.max(s[3],.05)]);
    for(let i=0;i<secs.length-1;i++)for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+1)/n*TAU,s=secs[i],u=secs[i+1];this.quad(P(s,b),P(s,a),P(u,a),P(u,b),col,em,undefined,[N(s,b),N(s,a),N(u,a),N(u,b)])}return this}
  /* 双面薄板，pts 为三维凸多边形 */
  plate(pts,col,th=.09,em=0){const n=nrm(crs([pts[1][0]-pts[0][0],pts[1][1]-pts[0][1],pts[1][2]-pts[0][2]],[pts[2][0]-pts[0][0],pts[2][1]-pts[0][1],pts[2][2]-pts[0][2]])),o=(p,k)=>[p[0]+n[0]*th*k,p[1]+n[1]*th*k,p[2]+n[2]*th*k];
    for(let i=1;i<pts.length-1;i++){this.tri(o(pts[0],1),o(pts[i],1),o(pts[i+1],1),col,em);this.tri(o(pts[0],-1),o(pts[i+1],-1),o(pts[i],-1),col,em)}return this}
  /* 放样船体 st:[甲板x,水线x,甲板y,甲板半宽,水线半宽] 从舰尾到舰首 */
  hull(st,col,deck,uv,cap=true){const boot=[.02,.022,.025],red=[.12,.025,.02];const S=st.map(s=>[1,-1].map(k=>[[s[0],s[2],s[3]*k],[lerp(s[1],s[0],.52),lerp(1.6,s[2],.5),lerp(s[4],s[3],.42)*k],[lerp(s[1],s[0],.16),1.6,lerp(s[4],s[3],.14)*k],[s[1],-.2,s[4]*k],[s[1],-7,s[4]*.72*k]]));
    const C=j=>j<2?col:j==2?boot:red;
    for(let i=0;i<S.length-1;i++)for(let k=0;k<2;k++){const a=S[i][k],b=S[i+1][k];for(let j=0;j<4;j++){const q=[a[j],b[j],b[j+1],a[j+1]];if(!k)q.reverse();this.quad(q[0],q[1],q[2],q[3],C(j))}
      if(!k&&cap)this.quad(S[i][0][0],S[i+1][0][0],S[i+1][1][0],S[i][1][0],deck,0,uv)}
    const a=S[0];for(let j=0;j<4;j++)this.quad(a[1][j],a[0][j],a[0][j+1],a[1][j+1],C(j));return this}
  add(m,mat){const r=this.v,V=m.v,o=xf(mat,0,0,0);for(let i=0;i<V.length;i+=12){const p=xf(mat,V[i],V[i+1],V[i+2]),n=xf(mat,V[i+3],V[i+4],V[i+5]);const nn=nrm([n[0]-o[0],n[1]-o[1],n[2]-o[2]]);r.push(p[0],p[1],p[2],nn[0],nn[1],nn[2],V[i+6],V[i+7],V[i+8],V[i+9],V[i+10],V[i+11])}return this}
}
const GRAY=[.30,.335,.36],GRAY2=[.25,.28,.305],DARK=[.055,.06,.066],DECK=[.9,.92,.95],WHITE=[.62,.64,.64],WARM=[1,.62,.28],WIN=[.35,.75,.62],HULLC={us:[.27,.305,.33],cn:[.37,.405,.43],jp:[.235,.255,.27],ru:[.31,.34,.35],uk:[.33,.37,.4],fr:[.33,.36,.375],in:[.35,.385,.41]};
/* 甲板贴图图集：两艘航母、八种护航舰、舷号格 */
const AT={W:4096,H:2816,cv:[{x:0,y:0,w:4096,h:900,X:172,Z:44},{x:0,y:900,w:4096,h:900,X:172,Z:44}],esc:[...Array(8)].map((_,i)=>({x:(i%2)*2048,y:1800+(i>>1)*200,w:2048,h:190,X:98,Z:12.5})),num:[...Array(32)].map((_,i)=>({x:(i%16)*256,y:2604+(i>>4)*104,w:256,h:100}))};
const uvOf=r=>(x,z)=>[(r.x+(x+r.X)/(2*r.X)*r.w)/AT.W,(r.y+(z+r.Z)/(2*r.Z)*r.h)/AT.H];
const MODEL={};const TM=(x,y,z,a=0,s=1)=>M4.basis([x,y,z],[Math.cos(a),0,Math.sin(a)],[0,1,0],[-Math.sin(a),0,Math.cos(a)],s);

/* ============================================================
   舰载机：按真实尺寸建模，单位米，机头 +x
   ============================================================ */
const JETS={
  fa18:{n:'F/A-18E/F 超级大黄蜂',L:18.3,w:.95,wing:[[1.9,1.4],[-.7,6.7],[-2.5,6.7],[-3.1,1.4]],lerx:[[6.2,.55],[2.4,1.75],[-2,1.75],[-2,.4]],tail:[[-5.4,1.2],[-7.4,3.5],[-8.8,3.5],[-8.1,1.2]],fin:[[-3.6,1],[-6,4.5],[-7.3,4.5],[-6.8,1]],fz:1.35,cant:.36,eng:2,ez:.72,intake:1},
  f35:{n:'F-35 闪电 II',L:15.7,w:1.15,wing:[[2.2,1.3],[-1.3,5.9],[-2.7,5.9],[-3.3,1.3]],lerx:[[4.6,.7],[2.6,1.9],[-3,1.9],[-3,.4]],tail:[[-4.4,1.4],[-6.4,3.6],[-7.7,3.6],[-7,1.4]],fin:[[-3.4,1],[-5.6,3.9],[-6.8,3.9],[-6.2,1]],fz:1.6,cant:.42,eng:1,intake:1,col:[.27,.29,.31]},
  j15:{n:'歼-15 飞鲨',L:21.9,w:1.05,wing:[[2.6,1.7],[-1.6,7.3],[-3.4,7.3],[-4.2,1.7]],lerx:[[7,.5],[3,2.1],[-4,2.1],[-4,.4]],tail:[[-6.6,1.9],[-9,4.6],[-10.4,4.6],[-9.6,1.9]],fin:[[-4.6,1],[-7.4,5.2],[-9,5.2],[-8.2,1]],fz:2.1,cant:0,eng:2,ez:1.25,can:[[5.4,1.1],[3.8,3.1],[3,3.1],[3.4,1.1]],intake:1,col:[.37,.4,.42]},
  su33:{n:'苏-33',like:'j15',col:[.3,.4,.46]},
  j35:{n:'歼-35',L:17.3,w:1.08,wing:[[2.2,1.4],[-1.5,5.9],[-3,5.9],[-3.6,1.4]],lerx:[[5.2,.6],[2.8,1.9],[-3.4,1.9],[-3.4,.4]],tail:[[-5,1.5],[-7.4,3.9],[-8.6,3.9],[-7.8,1.5]],fin:[[-3.8,1],[-6.2,4],[-7.6,4],[-7,1]],fz:1.6,cant:.46,eng:2,ez:.62,intake:1,col:[.25,.27,.29]},
  mig29k:{n:'米格-29K',L:17.3,w:.9,wing:[[1.8,1.5],[-1.4,6],[-2.9,6],[-3.4,1.5]],lerx:[[5.6,.5],[2.2,1.8],[-3,1.8],[-3,.4]],tail:[[-5.4,1.6],[-7.4,3.9],[-8.6,3.9],[-7.9,1.6]],fin:[[-3.4,1],[-6,4.5],[-7.4,4.5],[-6.7,1]],fz:1.8,cant:.1,eng:2,ez:1.05,intake:1,col:[.34,.38,.41]},
  rafale:{n:'阵风 M',L:15.3,w:.95,wing:[[3.2,1],[-3.4,5.3],[-4.6,5.3],[-5,1]],can:[[4.9,.9],[3.2,2.7],[2.4,2.7],[3,.9]],fin:[[-2.6,1.2],[-5.6,4.9],[-7,4.9],[-6.2,1.2]],fz:0,cant:0,eng:2,ez:.5,intake:1,col:[.33,.36,.38]},
  av8b:{n:'AV-8B 鹞 II',L:14.1,w:1.05,wing:[[2.2,.8],[-1.2,4.6],[-2.5,4.6],[-2.4,.8]],an:-.16,wy:2.9,tail:[[-5,.4],[-6.6,2.1],[-7.4,2.1],[-6.8,.4]],fin:[[-3.4,1.2],[-5.9,4],[-7,4],[-6.6,1.2]],fz:0,cant:0,eng:0,intake:1,col:[.3,.33,.35]},
  tb3:{n:'TB3 无人机',L:8.3,w:.55,uav:1,wing:[[.9,.4],[.5,7],[-.2,7],[-.6,.4]],fin:[[-3,.4],[-4.2,2.3],[-5,2.3],[-4.6,.4]],fz:1.5,cant:-.5,eng:0,prop:1,col:[.5,.52,.53]},
  gj11:{n:'攻击-11 类无人机',L:10.5,w:1,uav:1,fly:1,wing:[[4.8,.2],[-2.6,7.1],[-3.9,6.6],[-2.6,2.6]],eng:0,col:[.26,.28,.3]},
  e2:{n:'E-2D 先进鹰眼',L:17.6,w:1.15,wing:[[2.2,1],[1.3,12.2],[-.4,12.2],[-1.2,1]],wy:3.4,tail:[[-6.4,.6],[-7.2,4],[-8.6,4],[-8.6,.6]],fin:[[-6.8,2.2],[-7.2,5],[-8.6,5],[-8.6,2.2]],fz:4,cant:0,eng:0,aew:1,fold:1,col:[.42,.44,.45]},
  kj600:{n:'空警-600',like:'e2',col:[.44,.47,.49]}};
function jetMesh(k){let P=JETS[k];if(P.like)P={...JETS[P.like],...P};const m=new Mesh(),c=P.col||[.33,.36,.385],h=P.L/2,w=P.w,y=2.15,d=[.045,.05,.055],lo=c.map(v=>v*.8);
  if(P.fly){m.tube([[-h*.55,y,0,.25,1.6],[-h*.1,y+.1,0,.8,2],[h*.5,y,0,.5,1.1],[h,y-.05,0,.04,.05]],10,c)}
  else m.tube([[-h*.93,y,0,w*.62,w*(P.eng==2?1.5:.7)],[-h*.55,y,0,w*.86,w*(P.eng==2?1.62:1)],[-h*.12,y+.03,0,w,w*1.35],[h*.28,y+.05,0,w*.95,w],[h*.55,y,0,w*.76,w*.72],[h*.82,y-.12,0,w*.42,w*.4],[h,y-.22,0,.04,.04]],12,c);
  if(!P.uav&&!P.aew)m.tube([[h*.12,y+w*.7,0,.1,.12],[h*.3,y+w*.92,0,.5,.44],[h*.48,y+w*.72,0,.46,.4],[h*.62,y+w*.4,0,.06,.08]],10,[.03,.05,.055]);
  if(P.aew)m.box(h*.72,y+.55,0,1.7,.7,1.7,[.03,.05,.055],{tx:.6,tz:.8});
  const wy=P.wy||y+.12,an=P.an||0;
  for(const s of[1,-1]){const Q=(a,yy,sl=0)=>{const q=a.map(p=>[p[0],yy+Math.abs(p[1])*sl,p[1]*s]);return s>0?q:q.reverse()};
    if(P.wing){if(P.fold){m.plate(Q([P.wing[0],[1.9,5],[-.7,5],P.wing[3]],wy),c,.16)}m.plate(Q(P.wing,wy,an),c,P.aew?.16:.1);if(!P.uav&&!P.aew){const t=P.wing[1],b=P.wing[2];m.cyl([b[0]-.3,wy+t[1]*an,t[1]*s],[t[0]+1.3,wy+t[1]*an,t[1]*s],.09,.05,5,WHITE);for(const f of[.45,.68]){const z=lerp(P.wing[0][1],t[1],f)*s,x=lerp(-.4,-1.6,f);m.cyl([x-1.8,wy-.62+Math.abs(z)*an,z],[x+1.5,wy-.62+Math.abs(z)*an,z],.17,.05,6,WHITE);m.box(x,wy-.5+Math.abs(z)*an,z,1.1,.42,.1,lo)}}}
    if(P.lerx)m.plate(Q(P.lerx,y+.24),c,.13);if(P.tail)m.plate(Q(P.tail,P.aew?3:y,P.aew?.02:-.02),c,.08);if(P.can)m.plate(Q(P.can,y+.5,.05),c,.07);
    if(P.fin&&(P.fz||s>0)){const f=P.fin.map(p=>[p[0],y+p[1]-.6,(P.fz+(p[1]-P.fin[0][1])*P.cant)*s]);m.plate(s>0?f:f.reverse(),c,.09)}
    if(P.eng==2){m.cyl([-h*.99,y-.02,P.ez*s],[-h*.78,y,P.ez*s],w*.5,w*.62,10,d);m.cyl([-h*.995,y-.02,P.ez*s],[-h*.985,y-.02,P.ez*s],w*.36,w*.36,8,[.3,.1,.03],.35)}
    if(P.intake)m.box(h*.1,y-w*.72,w*(P.eng==2?1.18:1.02)*s,h*.62,w*1.15,w*.62,lo,{tx:.86,tz:.8,oz:-.12*s,topCol:c}),m.box(h*.1+h*.31,y-w*.6,w*(P.eng==2?1.18:1.02)*s,.1,w*.9,w*.5,d);
    if(P.aew){m.cyl([-1.2,wy-.5,3.4*s],[3.4,wy-.5,3.4*s],.55,.5,8,c);m.box(3.5,wy-2.3,3.4*s,.1,3.7,.28,d);m.box(3.5,wy-.6,3.4*s,.1,.28,3.7,d)}
    m.box(-h*.12,.15,(P.eng==2?1.5:1.1)*s,.62,1.7,.3,d)}
  if(P.eng==1){m.cyl([-h*1.02,y,0],[-h*.8,y,0],w*.56,w*.7,12,d);m.cyl([-h*1.025,y,0],[-h*1.015,y,0],w*.4,w*.4,10,[.3,.1,.03],.35)}
  if(P.aew){m.box(-1.6,wy,0,1.6,1.5,.5,lo,{tx:.6});m.cyl([-1.6,wy+1.4,0],[-1.6,wy+1.95,0],3.7,3.7,18,WHITE);m.box(-h*.86,3,0,2,.16,8,c)}
  if(P.prop)m.box(-h*.95,y-1,0,.08,2,.2,d);
  m.box(h*.55,.12,0,.5,1.5,.25,d);return m}
function heloMesh(){const m=new Mesh(),c=[.33,.365,.385],d=[.04,.045,.05];m.tube([[-3.4,2.3,0,.7,.7],[-1.6,2.15,0,1.25,1.12],[1.8,2.05,0,1.3,1.15],[3.6,1.85,0,.95,.95],[4.7,1.6,0,.2,.25]],12,c);m.tube([[-9.4,3,0,.22,.18],[-3,2.6,0,.6,.5]],8,c);m.box(0,3.2,0,4.6,.9,1.5,c,{tx:.7,tz:.8});m.plate([[-8.6,2.9,0],[-9.6,5,0],[-10.4,5,0],[-9.9,2.9,0]],c);m.plate([[-8.8,3,1.9],[-9.7,3,1.9],[-9.7,3,-1.9],[-8.8,3,-1.9]],c);
  m.box(3.3,2,0,1.5,.85,1.75,d,{tx:.55,tz:.8});m.cyl([.2,4,0],[.2,4.6,0],.28,.28,6,d);for(let i=0;i<4;i++){const a=i*PI/2+.35;m.box(.2-Math.cos(a)*-4,4.62,Math.sin(a)*4,8,.07,.5,d,{rot:a})}for(const s of[1,-1])m.box(1,.1,1.4*s,.6,1.3,.35,d);return m}

/* ============================================================
   近防武器：座圈随方位转动，炮身随俯仰。u 为俯仰轴高度
   ============================================================ */
const TS=1.35;
const GUN={
  phx:{n:'密集阵 Mk 15',mm:'20 mm 六管',rps:75,rng:1020,dmg:1,mag:900,u:4.4,o:5.4},
  goal:{n:'守门员',mm:'30 mm 七管',rps:70,rng:1080,dmg:1.35,mag:760,u:4.4,o:5.4},
  h1130:{n:'1130 型近防炮',mm:'30 mm 十一管',rps:150,rng:1100,dmg:.8,mag:1280,u:4.2,o:5.8},
  h1030:{n:'1030 型近防炮',mm:'30 mm 十管',rps:130,rng:1080,dmg:.8,mag:1100,u:4.2,o:5.8},
  h730:{n:'730 型近防炮',mm:'30 mm 七管',rps:95,rng:1050,dmg:.95,mag:900,u:4.2,o:5.8},
  ak630:{n:'AK-630M',mm:'30 mm 六管',rps:83,rng:1000,dmg:.95,mag:900,u:2.6,o:4.6},
  kortik:{n:'卡什坦 弹炮合一',mm:'30 mm 双六管',rps:150,rng:1020,dmg:.85,mag:1100,u:3.8,o:5},
  dardo:{n:'达多 双 40',mm:'40 mm 双管',rps:15,rng:1150,dmg:6,mag:300,u:3,o:6.2},
  gok:{n:'格克德尼兹',mm:'35 mm 双管',rps:18,rng:1150,dmg:5,mag:300,u:3,o:6.2},
  c20:{n:'20/25 mm 遥控炮',mm:'单管',rps:14,rng:900,dmg:3.4,mag:260,u:3,o:4.6},
  mg:{n:'127 mm 主炮',shell:1,rps:.72,rng:2150,dmg:26,mag:9999,u:2.6,o:11},
  mg76:{n:'76 mm 速射炮',shell:1,rps:1.7,rng:1900,dmg:15,mag:9999,u:2.6,o:8},
  las:{n:'激光',laser:1,rng:1080,dmg:15,u:3.4,o:1.5}};
const GMOD={phx:'phx',goal:'goal',h1130:'h11',h1030:'h11',h730:'h11',ak630:'ak',kortik:'kor',dardo:'twin',gok:'twin',c20:'c20',mg:'mg',mg76:'mg76',las:'las'};
function gunModels(){
  const B=(k,f,g)=>{const a=new Mesh();f(a);MODEL['b_'+k]=a;const b=new Mesh();g(b);MODEL['g_'+k]=b},brl=(m,n,r,x0,x1,y,z,w=.1)=>{for(let i=0;i<n;i++){const a=i/n*TAU;m.cyl([x0,y+Math.sin(a)*r,z+Math.cos(a)*r],[x1,y+Math.sin(a)*r,z+Math.cos(a)*r],w,w*.9,4,DARK)}};
  const ped=(m,r=2)=>m.cyl([0,0,0],[0,1.4,0],r,r*.92,12,GRAY2);
  B('phx',m=>{ped(m);m.box(-.3,1.4,0,2.8,2.6,3.4,GRAY,{tx:.8});for(const k of[1,-1])m.box(0,3.4,1.5*k,1.8,2.4,.5,GRAY)},m=>{m.cyl([-.2,.4,0],[-.2,3.6,0],1.25,1.25,14,WHITE);m.dome(-.2,3.6,0,1.25,1.2,WHITE);m.box(.2,-.9,0,3.4,1.5,1.7,GRAY2);m.cyl([-1.8,-.4,0],[-1.8,1,0],.7,.7,8,GRAY2);brl(m,6,.3,1.6,5.4,-.2,0);m.cyl([4.6,-.2,0],[4.9,-.2,0],.5,.5,8,DARK);m.box(.6,-1.6,.9,1.6,.6,.5,DARK)});
  B('goal',m=>{ped(m,2.3);m.box(-.4,1.4,0,4,3.2,3.2,GRAY,{tx:.7})},m=>{m.box(-.4,-.4,0,3.6,2,2.6,GRAY,{tx:.8});brl(m,7,.32,1.5,5.4,0,0,.12);m.cyl([4.4,0,0],[4.7,0,0],.52,.52,8,DARK);m.cyl([-.6,1.6,0],[-.6,2.6,0],.5,.5,8,GRAY2);m.box(-.4,2.6,0,.5,1.7,2.6,WHITE)});
  B('h11',m=>{ped(m,2.4);m.box(-.6,1.4,0,4.4,2.4,3.8,GRAY,{tx:.78,tz:.86})},m=>{m.box(-.8,-.6,0,4.6,2.5,2.9,GRAY,{tx:.7,tz:.8});m.cyl([-1.4,1.9,0],[-1.4,2.7,0],.55,.55,8,GRAY2);m.dome(-1.4,2.7,0,1.05,1.6,WHITE);m.box(.2,1.9,-1,.9,.9,.8,DARK);brl(m,11,.38,1.4,5.8,.1,0,.085);m.cyl([4.9,.1,0],[5.2,.1,0],.56,.56,10,DARK);m.cyl([1,.1,0],[2.4,.1,0],.66,.56,10,GRAY2)});
  B('ak',m=>{m.cyl([0,0,0],[0,.6,0],2,1.9,12,GRAY2);m.cyl([0,.6,0],[0,2.4,0],1.75,1.2,14,GRAY);m.dome(0,2.4,0,1.2,.7,GRAY)},m=>{m.cyl([.6,0,0],[3.6,0,0],.42,.36,8,GRAY2);brl(m,6,.2,3.4,4.6,0,0,.08)});
  B('kor',m=>{ped(m,2);m.box(0,1.4,0,2.4,3,2,GRAY,{tx:.8});m.cyl([0,4.4,0],[0,5.4,0],.3,.3,6,GRAY2);m.dome(0,5.3,0,1,1,WHITE)},m=>{for(const k of[1,-1]){m.box(.2,-.9,1.7*k,3,1.4,1,GRAY2);brl(m,6,.24,1.7,5,-.2,1.7*k,.08);for(let i=0;i<4;i++)m.cyl([-1.4,.8+(i>>1)*.5,(1.5+(i&1)*.5)*k],[1.6,.8+(i>>1)*.5,(1.5+(i&1)*.5)*k],.22,.22,6,GRAY)}});
  B('twin',m=>{ped(m,2);m.box(-.3,1.4,0,4.2,2.6,3.6,GRAY,{tx:.55,tz:.7,ox:-.4})},m=>{for(const k of[1,-1])m.cyl([.6,0,.6*k],[6.2,0,.6*k],.13,.1,6,DARK)});
  B('c20',m=>{m.cyl([0,0,0],[0,1.8,0],1,.7,10,GRAY2);m.box(0,1.8,0,1.6,1.2,2,GRAY,{tx:.7})},m=>{m.box(-.2,-.3,0,1.8,.7,.5,DARK);m.cyl([.6,0,0],[4.4,0,0],.09,.07,5,DARK);m.box(.2,.4,.7,.7,.6,.6,DARK)});
  B('mg',m=>{m.cyl([0,0,0],[0,.7,0],2.6,2.5,14,GRAY2);m.box(-.4,.7,0,6.2,3.1,4.4,GRAY,{tx:.55,tz:.58,ox:-.7})},m=>{m.cyl([1,0,0],[4,0,0],.42,.34,8,GRAY2);m.cyl([4,0,0],[10.4,0,0],.22,.17,8,GRAY2)});
  B('mg76',m=>{m.cyl([0,0,0],[0,.5,0],2,1.9,14,GRAY2);m.box(-.3,.5,0,4.6,2.8,3.4,GRAY,{tx:.6,tz:.6,ox:-.5})},m=>{m.cyl([1,0,0],[7.4,0,0],.24,.13,8,GRAY2)});
  B('las',m=>{ped(m,1.9);m.box(-.4,1.4,0,3,1.5,3,GRAY,{tx:.8,tz:.8});for(const k of[1,-1])m.box(0,2.6,1.35*k,1.5,1.7,.45,GRAY)},m=>{m.dome(0,0,0,1.25,1.25,WHITE,0,true);m.cyl([.5,0,0],[1.35,0,0],.82,.78,14,DARK);m.cyl([1.36,0,0],[1.4,0,0],.62,.62,14,[.12,.5,.42],.5);m.cyl([.9,.95,.3],[1.3,.95,.3],.2,.2,8,[.3,.06,.04],.4)});
}
/* 各种固定发射装置 */
const launcher=(m,x,y,z,a,k)=>{const T=TM(x,y,z,a),b=new Mesh();b.cyl([0,-1,0],[0,1.1,0],1.4,1.2,10,GRAY2);const [n,mz,w,h,l]=k=='ram'?[3,7,3.3,2.2,3.4]:k=='h10'?[4,6,3.6,2.6,3.4]:k=='mis'?[2,3,2,1.5,2.6]:[2,4,4.4,2.4,4.6];b.box(.6,1.1,0,l,h,w,WHITE,{ox:.35});
  for(let i=0;i<n;i++)for(let j=0;j<mz;j++){b.box(.6+l/2+.2,1.35+i*(h-.4)/n,-w/2+.4+j*(w-.4)/mz+(w-.4)/mz/2-.2,.14,(h-.5)/n*.7,(w-.5)/mz*.7,DARK)}m.add(b,T)};
