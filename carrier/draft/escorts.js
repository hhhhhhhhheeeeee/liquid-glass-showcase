
/* ============================================================
   护航舰：以 156 米长、20 米宽的归一化坐标写参数，再按真实尺寸缩放
   ho 舰桥段 [x,长,高,宽]；mast 桅杆形式；fun 烟囱；hg 机库；vlsAt [x,列,行,高度]
   ============================================================ */
const ESC={
burke:{n:'阿利·伯克级 IIA 型',ty:'宙斯盾驱逐舰',L:155,B:10,fb:6.8,t:'9,200 吨',vls:96,arm:'标准-2 / 标准-6 / ESSM、127 mm 舰炮、密集阵',ho:[13,29,6.6,18.6],mast:'tri',arr:'spy',fun:[-8,-29.5],hg:-43,vlsAt:[[37,8,4],[-20.5,8,8,1]],tur:[['mg',54,8.2,0],['phx',-41,14.2,0]],ssm:0,hp:430,ch:7},
burke3:{like:'burke',n:'阿利·伯克级 III 型',t:'9,700 吨',arr:'spy6',arm:'标准-3 / 标准-6 / ESSM、127 mm 舰炮、密集阵'},
tico:{n:'提康德罗加级',ty:'宙斯盾巡洋舰',L:173,B:8.4,fb:7.6,t:'9,800 吨',vls:122,arm:'标准-2 / 标准-6 / ESSM、127 mm 舰炮 x2、密集阵 x2',ho:[20,24,8,17],mast:'tico',arr:'tico',fun:[0,-17],hg:-34,vlsAt:[[42,8,8],[-54,8,8]],tur:[['mg',58,8.3,0],['mg',-66,6.6,0],['phx',-7,16.5,8.4],['phx',-7,16.5,-8.4]],hp:450,ch:8},
t055:{n:'055 型',ty:'万吨级驱逐舰',L:180,B:10.4,fb:7.4,t:'1.2 万余吨',vls:112,arm:'红旗-9B / 红旗-16、130 mm 舰炮、1130 型近防炮、红旗-10',ho:[14,32,7.2,18.4],mast:'int',arr:'cn',fun:[-11,-29],hg:-42,vlsAt:[[37,8,8],[-20,8,6,1]],tur:[['mg',53,8.2,0],['h1130',29.5,9.4,0]],lau:[['h10',-38,15.2,0]],hp:480,ch:8},
d052:{n:'052D 型',ty:'防空驱逐舰',L:157,B:8.8,fb:6.6,t:'7,500 吨',vls:64,arm:'红旗-9B / 红旗-16、130 mm 舰炮、1130 型近防炮、红旗-10',ho:[15,26,6.8,18.4],mast:'cn',arr:'cn',fun:[-9],hg:-44,dome:-25,vlsAt:[[38,8,4],[-33,8,4,1]],tur:[['mg',53,8.2,0],['h1130',28,8.9,0]],lau:[['h10',-41,14.4,0]],hp:410,ch:6},
f054:{n:'054A 型',ty:'导弹护卫舰',L:134,B:8,fb:6.4,t:'4,000 吨',vls:32,arm:'红旗-16、76 mm 舰炮、1130 / 730 型近防炮',ho:[15,26,6.4,18],mast:'pyr',fun:[-16],hg:-43,vlsAt:[[37,8,4]],tur:[['mg76',53,8.2,0],['h730',-34,13.2,6.6],['h730',-34,13.2,-6.6]],ssm:-4,hp:310,ch:4,picket:1},
t45:{n:'45 型（勇敢级）',ty:'防空驱逐舰',L:152,B:10.6,fb:7,t:'8,500 吨',vls:48,arm:'紫菀 15 / 30、114 mm 舰炮、密集阵',ho:[15,30,7,18.6],mast:'t45',fun:[-14],hg:-41,aft:'slab',vlsAt:[[39,8,6]],tur:[['mg',55,8.2,0],['phx',-4,13.6,8.4],['phx',-4,13.6,-8.4]],hp:420,ch:7},
t23:{n:'23 型（公爵级）',ty:'反潜护卫舰',L:133,B:8,fb:6.4,t:'4,900 吨',vls:32,arm:'海受体、114 mm 舰炮、30 mm 炮',ho:[15,24,6.2,17],mast:'pyr',fun:[-14],hg:-40,vlsAt:[[38,8,4]],tur:[['mg',54,8.2,0],['c20',2,13,8.2],['c20',2,13,-8.2]],ssm:32,hp:310,ch:4},
hor:{n:'地平线级',ty:'防空驱逐舰',L:153,B:10.1,fb:6.8,t:'7,000 吨',vls:48,arm:'紫菀 15 / 30、76 mm 速射炮',ho:[14,30,6.8,18.6],mast:'sph',fun:[-12,-30],hg:-44,aft:'slab',vlsAt:[[37,8,6]],tur:[['mg76',52,8.2,4.4],['mg76',52,8.2,-4.4],['mg76',-41,14.2,0]],hp:410,ch:7,picket:0},
fremm:{n:'FREMM 级',ty:'多用途护卫舰',L:142,B:10,fb:6.8,t:'6,000 吨',vls:32,arm:'紫菀 15 / 30、76 mm 速射炮、20 mm 遥控炮',ho:[15,30,7,18.4],mast:'cone',fun:[-13],hg:-40,vlsAt:[[37,8,4]],tur:[['mg76',53,8.2,0],['c20',-34,14.2,6.8],['c20',-34,14.2,-6.8]],ssm:-2,hp:360,ch:5},
f100:{n:'F100 型',ty:'宙斯盾护卫舰',L:147,B:9.3,fb:6.6,t:'6,000 吨',vls:48,arm:'标准-2 / ESSM、127 mm 舰炮、20 mm 炮',ho:[14,27,6.6,18.2],mast:'f100',arr:'none',fun:[-7,-29],hg:-42,vlsAt:[[37,8,6]],tur:[['mg',54,8.2,0],['c20',-6,13.4,8.2],['c20',-6,13.4,-8.2]],ssm:-18,hp:390,ch:6},
kol:{n:'加尔各答级 / 维沙卡帕特南级',ty:'导弹驱逐舰',L:163,B:8.7,fb:6.8,t:'7,500 吨',vls:32,arm:'巴拉克-8、76 mm 舰炮、AK-630M',ho:[16,28,6.8,18.4],mast:'mfs',fun:[-3,-24],hg:-42,dome:-33,vlsAt:[[34,8,2],[-31,8,2,1]],tur:[['mg76',54,8.2,0],['ak630',-14,13.4,8.2],['ak630',-14,13.4,-8.2],['ak630',-37,14.2,7],['ak630',-37,14.2,-7]],hp:410,ch:6},
gor:{n:'22350 型 / 塔尔瓦级',ty:'导弹护卫舰',L:135,B:8,fb:6.6,t:'5,400 吨',vls:32,arm:'多面堡 / 施基利、130 / 100 mm 舰炮、帕拉什 / 卡什坦',ho:[15,30,7,18.6],mast:'int',arr:'cn',fun:[-14],hg:-42,vlsAt:[[37,8,4]],tur:[['mg',53,8.2,0],['kortik',-35,13.8,6.8],['kortik',-35,13.8,-6.8]],hp:330,ch:5},
slava:{n:'光荣级',ty:'导弹巡洋舰',L:186,B:10.4,fb:7.2,t:'1.15 万吨',vls:64,arm:'S-300F、130 mm 舰炮、AK-630',ho:[15,22,8,17.6],mast:'slava',fun:[-19],hg:-50,aft:'slab',vlsAt:[[-32,8,4,.6]],tur:[['mg',60,8.6,0],['ak630',44,9.6,2.4],['ak630',44,9.6,-2.4],['ak630',-12,13,8.6],['ak630',-12,13,-8.6]],hp:480,ch:7},
uda:{n:'无畏级',ty:'反潜驱逐舰',L:163,B:9.7,fb:7,t:'7,900 吨',vls:64,arm:'克里诺克、100 mm 舰炮 x2、AK-630',ho:[22,20,7,17.6],mast:'slava',fun:[-4,-25],hg:-46,vlsAt:[[38,4,4],[-36,8,2,1]],tur:[['mg',55,8.4,0],['mg',47,10.4,0],['ak630',-14,12.4,8.4],['ak630',-14,12.4,-8.4]],hp:390,ch:5},
maya:{n:'摩耶级 / 爱宕级',ty:'宙斯盾驱逐舰',L:170,B:11,fb:7.2,t:'1.03 万吨',vls:96,arm:'标准-2 / 标准-3 / 标准-6 / ESSM、127 mm 舰炮、密集阵 x2',ho:[14,30,8,18.8],mast:'pyr',arr:'spy',fun:[-10,-29],hg:-43,vlsAt:[[38,8,8],[-20,8,4,1]],tur:[['mg',55,8.2,0],['phx',29.5,10.4,0],['phx',-40,14.8,0]],ssm:-18,hp:460,ch:8},
aki:{n:'秋月级 / 朝日级',ty:'通用驱逐舰',L:151,B:9.2,fb:6.8,t:'6,800 吨',vls:32,arm:'改进型海麻雀、127 mm 舰炮、密集阵 x2',ho:[15,26,7,18.4],mast:'cn',arr:'cn',fun:[-10,-28],hg:-43,vlsAt:[[38,8,4]],tur:[['mg',54,8.2,0],['phx',28,9.4,0],['phx',-40,14.4,0]],ssm:-18,hp:380,ch:5},
mog:{n:'最上级',ty:'多用途护卫舰',L:133,B:8.2,fb:7,t:'5,500 吨',vls:16,arm:'海拉姆 SeaRAM、127 mm 舰炮、03 式改（舰载型）',ho:[10,38,8,18.8],mast:'uni',fun:[-22],hg:-42,vlsAt:[[37,8,2]],tur:[['mg',53,8.2,0]],lau:[['ram',-40,15,0]],hp:320,ch:4,picket:1},
meko:{n:'轻型护卫舰',ty:'导弹护卫舰',L:120,B:7.4,fb:6.4,t:'3,300 至 3,900 吨',vls:16,arm:'改进型海麻雀 / 米卡等、76 / 127 mm 舰炮、35 mm 近防炮',ho:[15,27,6.6,18],mast:'pyr',fun:[-15],hg:-40,vlsAt:[[37,8,2]],tur:[['mg76',53,8.2,0],['gok',-37,13.8,0]],ssm:-2,hp:290,ch:4},
cor:{n:'轻型护卫舰',ty:'护卫舰',L:98,B:6.8,fb:6,t:'2,000 至 2,500 吨',vls:0,arm:'RAM / 西北风、76 mm 舰炮、25 mm 炮',ho:[13,30,6.6,18],mast:'pyr',fun:[-14],hg:-39,vlsAt:[],tur:[['mg76',52,8.2,0],['c20',-4,13,8],['c20',-4,13,-8]],lau:[['ram',-38,13.8,0]],ssm:-2,hp:240,ch:3,picket:1}};
for(const k in ESC){const c=ESC[k];if(c.like)ESC[k]={...ESC[c.like],...c,like:0}}
for(const k in ESC){const e=ESC[k];e.k=k;e.sx=e.L/156;e.sz=e.B/10;e.sy=e.fb/6.8;const p=(x,y,z)=>[x*e.sx,y*e.sy,z*e.sz];e.turR=e.tur.map(t=>[t[0],...p(t[1],t[2],t[3])]);e.lauR=(e.lau||[]).map(t=>[t[0],...p(t[1],t[2],t[3])]);
  /* 垂发单元的实际坐标：每单元 1.5 米见方 */
  e.cellR=[];for(const[x,nx,nz,up]of e.vlsAt||[]){const a=Math.min(nx,8),b=nz,y=up?e.fb+6.2*e.sy*(up<1?.12:1):e.fb+1.5*e.sy;for(let i=0;i<a;i++)for(let j=0;j<b;j++)e.cellR.push([x*e.sx+(i-(a-1)/2)*1.5,y,(j-(b-1)/2)*1.5])}}

const escHull=E=>[[-77,-76,6.5,8.8,8.2],[-50,-50,6.5,10,9.7],[-20,-20,6.6,10.2,10],[8,8,6.8,10.2,9.9],[30,30,7.2,10,8.6],[52,50.5,8.3,8,5.3],[66,62,9.4,5,2.3],[78,71,10.6,.5,.15]].map(s=>[s[0]*E.sx,s[1]*E.sx,s[2]*E.sy,s[3]*E.sz,s[4]*E.sz]);
function buildEscort(E,slot,hc){
  const m=new Mesh(),X=E.sx,Y=E.sy,Z=E.sz,g=hc,g2=hc.map(v=>v*.82),uv=uvOf(AT.esc[slot]),st=escHull(E);
  const b=(x,y,z,l,h,w,c=g,o={})=>m.box(x*X,y*Y,z*Z,l*X,h*Y,w*Z,c,{...o,ox:(o.ox||0)*X,oz:(o.oz||0)*Z});
  const I=isle(m,0,0,0,g),win=(x,y,l,w,em=.5)=>I.W(x*X,y*Y,0,l*X,w*Z,1.05*Y,em,1.35),dome=(x,y,z,r,h)=>I.D(x*X,y*Y,z*Z,r,h);
  const cy=(x,y,z,x1,y1,z1,r,r1,c=GRAY2,n=6)=>m.cyl([x*X,y*Y,z*Z],[x1*X,y1*Y,z1*Z],r,r1,n,c);
  m.hull(st,g,DECK,uv);
  /* 栏杆与舷墙 */
  for(const k of[1,-1])for(let i=0;i<st.length-1;i++){const a=st[i],c=st[i+1];m.plate([[a[0],a[2],a[3]*k*.985],[c[0],c[2],c[3]*k*.985],[c[0],c[2]+(i>4?1.1:.12),c[3]*k*1],[a[0],a[2]+(i>4?.9:.12),a[3]*k*1]],g,.05);if(i<5)for(const h of[.55,1.05])m.cyl([a[0],a[2]+h,a[3]*k*.98],[c[0],c[2]+h,c[3]*k*.98],.035,.035,3,WHITE)}
  /* 垂发甲板 */
  for(const[x,nx,nz,up]of E.vlsAt||[]){const a=Math.min(nx,8)*1.5+1.4,w=nz*1.5+1.4,y=up?E.fb+(up<1?.1:5.9*Y):E.fb+.3*Y,h=up?.35:1.15*Y;if(up&&up>=1)b(x,6.6,0,(a+4)/X,5.9,15.6,g2,{tz:.92});m.box(x*X,y,0,a,h,w,g2);const q=y+h+.02;m.quad([x*X-a/2,q,-w/2],[x*X-a/2,q,w/2],[x*X+a/2,q,w/2],[x*X+a/2,q,-w/2],DECK,0,uv)}
  /* 舰桥 */
  const[hx,hl,hh,hw]=E.ho,y0=6.9,y1=y0+hh;b(hx,y0-.3,0,hl,hh+.3,hw,g,{tx:.94,tz:.88,ox:-.400});I.P(hx*X,(y0+2.4)*Y,0,hl*.93*X,hw*.955*Z,8).P(hx*X,(y0+hh-1.9)*Y,0,hl*.9*X,hw*.9*Z,7);
  const big=E.arr=='spy'||E.arr=='spy6'||E.arr=='cn',b2l=hl*.7,b2w=hw*.78;b(hx+1,y1,0,b2l,big?7:5.2,b2w,g,{tx:big?.8:.9,tz:big?.76:.88,ox:-.900});const y2=y1+(big?7:5.2);
  const wy=big?y1+5.1:y1+2.4;win(hx+.5,wy,b2l*(big?.86:.93),b2w*(big?.84:.94),.52);b(hx+(big?0:-1),y2,0,b2l*.6,1.9,b2w*.64,g2,{tx:.95,tz:.94});
  if(big)for(const k of[1,-1]){const sg=E.arr=='cn'?-.0:.0,r=E.arr=='cn'?2.35:2.05;I.A((hx+b2l*.42)*X,(y1+2.6)*Y,k*b2w*.32*Z,k*.68,r*Y,.2,[.13,.145,.155]).A((hx-b2l*.46)*X,(y1+2.6)*Y,k*b2w*.32*Z,PI-k*.68,r*Y,.2,[.13,.145,.155]);b(hx-hl*.3,y1,k*hw*.36,2.4,2.4,2.4,g2)}
  for(const k of[1,-1]){dome(hx+hl*.24,y2+1.9,k*2.8,1.1*Y,1.6*Y);cy(hx-hl*.42,y1,k*hw*.3,hx-hl*.42-1,y1+9,k*hw*.36,.09,.04);b(hx-2,y1-.2,k*hw*.43,4,1.1,1.4,g2)}
  /* 桅杆 */
  const mx=hx-5,my=y2,mt=E.mast,yard=(x,y,w,n=1)=>{for(let i=0;i<n;i++)b(x,y+i*3.2,0,.8,.45,w-i*3,GRAY2)},whip=(x,y,h)=>cy(x,y,0,x-.4,y+h,0,.22*Y,.06);
  let mtop=my+20;
  if(mt=='tri'){b(mx,my,0,4.6,13,4.6,GRAY2,{tx:.34,tz:.34,ox:-2.6});for(const k of[1,-1])cy(mx-5,my-1,k*3,mx-2.6,my+11,k*.6,.34*Y,.24*Y);yard(mx-1.6,my+6,12.5,2);yard(mx-2.3,my+11.6,5);whip(mx-2.4,my+12.8,9);dome(mx-1.7,my+8.6,0,.8);mtop=my+22}
  else if(mt=='tico'){for(const x of[mx-3,-25]){b(x,my-1.5,0,4.6,16,4.6,GRAY2,{tx:.3,tz:.3});yard(x,my+7,12,3);whip(x,my+14,8)}b(-28,6.6,0,17,14.5,15.5,g,{tx:.9,tz:.84});I.A(-37*X,17*Y,0,PI,2.2*Y,.12).A(-29*X,17*Y,-6.9*Z,-PI/2,2.2*Y,.12);b(-28,21,0,8,2.2,8,g2);mtop=my+22}
  else if(mt=='int'){b(mx+2,my,0,9.5,9,8.2,g,{tx:.62,tz:.62});for(const k of[1,-1])I.A((mx+5.2)*X,(my+5)*Y,k*1.9*Z,k*.7,1.25*Y,.3).A((mx-1.2)*X,(my+5)*Y,k*1.9*Z,PI-k*.7,1.25*Y,.3);b(mx+2,my+9,0,5.2,6,4.6,g,{tx:.6,tz:.6});win(mx+2,my+10.5,4.3,3.9,.12);b(mx+2,my+15,0,2.4,3.5,2.4,g2,{tx:.6,tz:.6});whip(mx+2,my+18,6);yard(mx+2,my+16,6);mtop=my+24}
  else if(mt=='cn'){b(mx+1,my,0,5.5,8,5.5,g,{tx:.7,tz:.7});b(mx+1,my+8,0,3.6,8,3.6,GRAY2,{tx:.5,tz:.5});dome(mx+4,my+4,0,1.5*Y,2.1*Y);yard(mx+1,my+9.5,11,3);b(mx+1,my+16,0,.8,2.3,5.6,DARK,{rot:.5});whip(mx,my+16.5,6);mtop=my+22.5}
  else if(mt=='t45'){b(mx+2,my-1,0,11,17,10,g,{tx:.42,tz:.42});b(mx+2,my+16,0,4.4,2.4,4.2,g2);m.dome((mx+2)*X,(my+20.3)*Y,0,2.9*Y,2.9*Y,WHITE,0,true);I.P((mx+2)*X,(my+5)*Y,0,6*X,8*Z,3);cy(-2,17,0,-2,34,0,.9*Y,.4*Y,g2,8);yard(-2,26,10,3);whip(-2,33,8);mtop=my+24}
  else if(mt=='sph'){b(mx+2,my-.500,0,8.5,13,7.6,g,{tx:.4,tz:.4});b(mx+2,my+12.5,0,3.4,1.6,3.4,g2);m.dome((mx+2)*X,(my+16)*Y,0,2.5*Y,2.5*Y,WHITE,0,true);cy(-4,16,0,-4,32,0,.8*Y,.35*Y,g2,8);yard(-4,25,10,3);whip(-4,31,7);dome(mx+7,my,0,1.8*Y,2.6*Y);mtop=my+20}
  else if(mt=='cone'){b(mx+2,my-.500,0,8.2,10,7.6,g,{tx:.5,tz:.5});cy(mx+2,my+9.5,0,mx+2,my+13.5,0,2*Y,1.8*Y,WHITE,12);m.dome((mx+2)*X,(my+13.5)*Y,0,1.8*Y,1.3*Y,WHITE);cy(-1,15,0,-1,33,0,1.2*Y,.4*Y,g2,8);yard(-1,24,9,3);whip(-1,32,8);mtop=my+17}
  else if(mt=='f100'){b(mx+3,my-1.5,0,12,11,12,g,{tx:.86,tz:.86});for(const k of[1,-1])I.A((mx+8)*X,(my+4.5)*Y,k*3.6*Z,k*.75,2.2*Y,.12,[.13,.145,.155]).A((mx-2)*X,(my+4.5)*Y,k*3.6*Z,PI-k*.75,2.2*Y,.12,[.13,.145,.155]);b(mx+3,my+9.5,0,4,8,4,GRAY2,{tx:.4,tz:.4});yard(mx+3,my+12,9,2);whip(mx+3,my+17,7);dome(mx+7,my+9.5,2.6,1*Y);mtop=my+24}
  else if(mt=='mfs'){b(mx+2,my-.500,0,8,12,7.6,g,{tx:.6,tz:.6});for(const k of[1,-1])I.A((mx+4.3)*X,(my+7.5)*Y,k*1.7*Z,k*.75,1.9*Y,.18).A((mx-.300)*X,(my+7.5)*Y,k*1.7*Z,PI-k*.75,1.9*Y,.18);b(mx+2,my+11.5,0,2.6,5,2.6,g2,{tx:.5,tz:.5});yard(mx+2,my+13,8,2);whip(mx+2,my+16,7);cy(-14,18,0,-14,30,0,.8*Y,.4*Y);mtop=my+23}
  else if(mt=='slava'){b(mx+1,my-1,0,9,12,8,g,{tx:.5,tz:.5});b(mx+1,my+10.5,0,3.5,8,3.5,GRAY2,{tx:.4,tz:.4});b(mx+1,my+12,0,1.4,4.5,9.5,DARK,{rot:.4});yard(mx+1,my+5,12,2);whip(mx+1,my+18,7);b(-15,7,0,8,14,7.5,g,{tx:.5,tz:.5});whip(-15,20,9);dome(mx+7,my-1,0,1.9*Y,2.7*Y);mtop=my+25;
    if(E.k=='slava')for(const k of[1,-1])for(let i=0;i<4;i++)for(let j=0;j<2;j++)cy(4+i*8.5-3.5,8+j*2.6,(8.7+j*.200)*k,4+i*8.5+5.5,10.2+j*2.6,(8.7+j*.200)*k,1.25*Y,1.25*Y,g2,9)}
  else if(mt=='uni'){b(mx+4,my-1,0,12,5,11,g,{tx:.72,tz:.6});cy(mx+4,my+3.5,0,mx+4,my+17,0,1.05*Y,.900*Y,WHITE,10);yard(mx+4,my+4.5,6);mtop=my+19}
  else{b(mx+1,my,0,5,12,5,g,{tx:.4,tz:.4});yard(mx+.600,my+5.5,11,3);b(mx+.6,my+12,0,.7,2.2,5,DARK,{rot:.6});whip(mx+.4,my+13,8);dome(mx+5,my+.200,0,1.3*Y,2*Y);mtop=my+22}
  /* 照射雷达 */
  for(const[x,y]of[[hx+hl*.1,y2+1.9],[(E.hg||-43)+7,14]])if(E.arr=='spy'||E.arr=='spy6'||E.arr=='tico'||mt=='f100'){cy(x,y,0,x,y+1.8,0,.55*Y,.45*Y);m.cyl([(x+.300)*X,(y+2.6)*Y,0],[(x+1)*X,(y+2.9)*Y,0],.6*Y,1.2*Y,10,WHITE)}
  /* 烟囱 */
  for(const x of E.fun){b(x,6.6,0,13,6.4,14.2,g,{tx:.95,tz:.86});b(x,13,0,9.5,7.2,8.4,g,{tx:.74,tz:.74,ox:-.900});b(x-.900,20,0,6.5,.8,5.6,DARK);for(const k of[1,-1]){for(let i=0;i<2;i++)cy(x-2.6+i*3,20.2,k*1.3,x-2.9+i*3,21.9,k*1.3,.75*Y,.7*Y,DARK,8);for(let i=0;i<4;i++)b(x-3+i*2,14.2,k*3.95,1.3,2.2,.25,DARK);b(x+1,13,k*6,3.6,1.2,1.5,[.42,.16,.05],{tx:.8});cy(x+4,12.9,k*6.2,x+6.5,12.9,k*6.2,.42,.42,WHITE,7);cy(x-4,12.9,k*6.2,x-1.5,12.9,k*6.2,.42,.42,WHITE,7)}}
  /* 反舰导弹发射筒 */
  if(E.ssm!==undefined)for(const k of[1,-1])for(let i=0;i<4;i++)cy(E.ssm+(i&1)*2.2-1,(E.ssm>20?9.6:13.2)+(i>>1)*1.05,-3.6*k,E.ssm+(i&1)*2.2-1,(E.ssm>20?11.3:15.5)+(i>>1)*1.05,4*k,.42,.42,g2,8);
  if(E.dome)dome(E.dome,14.6,0,2.6*Y,3.6*Y);
  if(E.aft=='slab'){cy(-28,13,0,-28,17,0,1.8*Y,1.3*Y,g2,10);b(-28,17,0,2,5,12.5,DARK,{tz:.86,rot:.5})}
  /* 机库 */
  const hg=E.hg,hgh=7.5;b(hg,6.5,0,14.5,hgh,16.8,g,{tx:.96,tz:.88});for(const k of[1,-1]){b(hg-7.25,7,k*4,.4,5.4,6,[.34,.2,.1],{em:.35});dome(hg+3,14.2,k*5,.9*Y,1.3*Y)}b(hg-7,14,0,1.5,.9,7,GRAY2);I.P(hg*X,9.5*Y,0,12*X,16.3*Z,4);
  m.box((hg-6.9)*X,13.3*Y,0,.2,.35,10*Z,[1,.75,.45],{em:1.1});
  /* 舷窗、救生筏、缆桩 */
  for(const k of[1,-1]){for(let i=0;i<13;i++)if(i%4!=1){const p=hullPt(st,(-66+i*9.3)*X,.62,k);m.box(p[0],p[1],p[2],.5,.42,.35,WARM,{em:.8})}for(let i=0;i<6;i++){const p=hullPt(st,(-34+i*3)*X,1,k);m.cyl([p[0]-.8,p[1]+1,p[2]*.93],[p[0]+.8,p[1]+1,p[2]*.93],.42,.42,7,WHITE)}const a=hullPt(st,64*X,.7,k);m.box(a[0],a[1]-.6,a[2],1.8,1.5,.6,DARK)}
  /* 飞行甲板边网与直升机 */
  const px=(-77+(hg+77-7)/2)*X;for(const k of[1,-1])m.box(px,E.fb*.965,8.9*Z*k,(hg+66)*X,.1,1.6,g2);m.add(MODEL.helo,TM(px+1,E.fb*.965,0,.02,.92));
  for(let i=0;i<8;i++)for(const k of[1,-1])m.box(px-9+i*2.6,E.fb*.96,k*5.4*Z,.4,.14,.4,[.4,1,.6],{em:1});
  E.itop=mtop*Y;E.mxr=mx*X;return m}

/* ============================================================
   甲板涂装：画进同一张图集
   ============================================================ */
let ATC=null;const ATS=COARSE?.5:1;
function atlas(){if(ATC)return ATC;ATC=document.createElement('canvas');ATC.width=AT.W*ATS;ATC.height=AT.H*ATS;const g=ATC.getContext('2d');g.setTransform(ATS,0,0,ATS,0,0);return ATC}
const paintIn=(r,f)=>{const g=atlas().getContext('2d');g.save();g.beginPath();g.rect(r.x,r.y,r.w,r.h);g.clip();g.translate(r.x,r.y);if(r.X){g.scale(r.w/2/r.X,r.h/2/r.Z);g.translate(r.X,r.Z)}f(g,(x0,z0,x1,z1,w,s,d)=>{g.strokeStyle=s;g.lineWidth=w;g.setLineDash(d||[]);g.beginPath();g.moveTo(x0,z0);g.lineTo(x1,z1);g.stroke();g.setLineDash([])});g.restore()};
const grime=(g,X,Z,n)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?'20,22,25':'120,126,132'},${rnd(.02,.075)})`;g.beginPath();g.ellipse(rnd(-X,X),rnd(-Z,Z),rnd(1,18),rnd(.4,4),rnd(-.2,.2),0,TAU);g.fill()}};
const DKC={us:'#4a4f55',cn:'#54595c',jp:'#45494d',ru:'#574a45',uk:'#4e5357',fr:'#50555a',in:'#4c5254'};
function paintCarrier(C,slot,no,hcK){paintIn(AT.cv[slot],(g,ln)=>{
  const L=C.L/2,W='#dfe3e2',Y='#d3b24a';g.fillStyle=DKC[hcK]||'#4a4f55';g.fillRect(-172,-44,344,88);grime(g,172,44,520);
  for(let i=-170;i<172;i+=12.5)ln(i,-44,i,44,.1,'rgba(20,22,25,.5)');for(let i=-44;i<44;i+=11)ln(-172,i,172,i,.08,'rgba(20,22,25,.4)');
  /* 系留点 */g.fillStyle='rgba(18,20,23,.55)';for(let x=-168;x<170;x+=4.2)for(let z=-42;z<43;z+=4.2)g.fillRect(x,z,.3,.3);
  /* 甲板边线 */for(const e of[C.P,C.S]){g.strokeStyle='rgba(214,220,221,.75)';g.lineWidth=.3;g.beginPath();e.forEach((p,i)=>{const z=p[1]-Math.sign(p[1])*1.1;i?g.lineTo(p[0],z):g.moveTo(p[0],z)});g.stroke()}
  if(C.ang){const[ax,az,aa,al,aw]=C.ang,h=aw/2;g.save();g.translate(ax,az);g.rotate(aa);g.fillStyle='rgba(38,41,45,.6)';g.fillRect(0,-h,al,aw);for(let i=0;i<90;i++)ln(rnd(26,al*.45),R1()*3.4,rnd(al*.4,al*.9),R1()*3.8,rnd(.2,.7),'rgba(12,13,15,.24)');
    ln(0,-h,al-3,-h,.7,W);ln(0,h,al-3,h,.7,W);ln(0,0,al-3,0,.65,hcK=='cn'||hcK=='ru'?W:Y,[7,4]);for(let i=0;i<7;i++)ln(2,-h+1.5+i*(aw-3)/6,12,-h+1.5+i*(aw-3)/6,1,W);if(al>170)for(let i=0;i<4;i++)ln(48+i*12.5,-h-.5,48+i*12.5,h+.5,.3,'#a9b1b5');ln(4,h+2.6,al*.86,h+2.6,.5,'#b9483a',[4,4]);
    if(hcK=='cn'||hcK=='ru'){g.strokeStyle=W;g.lineWidth=.45;g.beginPath();g.arc(66,0,4,0,TAU);g.stroke()}g.restore()}
  if(C.line){const[a,b,z]=C.line;g.fillStyle='rgba(38,41,45,.4)';g.fillRect(a,z-8,b-a,16);ln(a,z,b,z,.7,'#dcc35a');for(const k of[-8,8])ln(a,z+k,b,z+k,.45,W,[6,3]);ln(a,z+10.5,b,z+10.5,.35,'#b9483a',[3,3])}
  C.cats.forEach(([x0,z0,x1,z1])=>{ln(x0,z0,x1,z1,1.5,'rgba(22,24,27,.85)');ln(x0,z0,x1,z1,.32,'#b9c0c4');const a=Math.atan2(z1-z0,x1-x0);for(const k of[-6.5,6.5])ln(x0-Math.sin(a)*k,z0+Math.cos(a)*k,x1-Math.sin(a)*k,z1+Math.cos(a)*k,.3,'rgba(210,216,217,.65)',[4,4]);g.save();g.translate(x0-5,z0);g.rotate(a);g.fillStyle='#666d73';g.fillRect(-9,-5.6,6,11.2);g.strokeStyle='#c8a94c';g.lineWidth=.4;g.strokeRect(-9,-5.6,6,11.2);g.restore()});
  if(!C.cats.length)(C.to||[]).forEach(([x0,z0,x1,z1],i)=>{if(C.line)return;ln(x0,z0,x1,z1,.7,W);for(const k of[-7,7])ln(x0,z0+k,x1,z1+k,.35,Y,[5,3]);ln(x0,z0-7,x0,z0+7,.9,'#c9584a');for(const j of[-1,1]){g.fillStyle='rgba(28,30,33,.75)';g.fillRect(x0-1,z0+j*2.6-.9,3,1.8)}});
  if(C.ski)for(let i=0;i<7;i++){const x=lerp(C.ski.x0,L-3,i/6),a=Math.max(edgeAt(C.P,x)+1.5,C.ski.z0),b=Math.min(edgeAt(C.S,x)-1.5,C.ski.z1);ln(x,a,x,b,i?.22:.6,i?'rgba(200,206,208,.45)':Y)}
  for(const[x,z,l,w]of C.lifts){g.fillStyle='rgba(74,80,86,.92)';g.fillRect(x-l/2,z-w/2,l,w);for(let i=1;i<4;i++)ln(x-l/2+i*l/4,z-w/2,x-l/2+i*l/4,z+w/2,.12,'rgba(20,22,25,.6)');g.strokeStyle='#cbb050';g.lineWidth=.55;g.setLineDash([2,1.4]);g.strokeRect(x-l/2,z-w/2,l,w);g.setLineDash([])}
  /* 直升机与垂直降落点 */let n=1;for(const[x,z]of C.spot||[[L*.55,-2],[-L*.58,14],[-L*.8,20]]){g.strokeStyle=W;g.lineWidth=.45;g.beginPath();g.arc(x,z,5.5,0,TAU);g.stroke();ln(x-3,z,x+3,z,.35,W);ln(x,z-3,x,z+3,.35,W);g.fillStyle='rgba(226,231,231,.85)';g.font='700 3px Arial';g.textAlign='center';g.fillText(String(n++),x-7.5,z+5.5)}
  /* 舰岛警戒线 */g.strokeStyle='#b9483a';g.lineWidth=.45;g.strokeRect(C.ix-30*C.L/300,C.iz-7.5,60*C.L/300,15);
  for(let i=0;i<14;i++){g.fillStyle='rgba(16,17,19,.12)';g.beginPath();g.ellipse(rnd(-L,L*.5),rnd(-20,20),rnd(3,12),rnd(.5,1.5),rnd(-.2,.2),0,TAU);g.fill()}
  const t=String(no).replace(/^[A-Z]+-/,'');if(t){const[x,z,s]=C.num;g.fillStyle='rgba(226,231,231,.93)';g.save();g.translate(x,z);g.rotate(PI/2);g.font=`700 ${t.length>3?s*.66:s}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,0);g.restore()}})}
function paintEscort(E,slot,hcK){paintIn(AT.esc[slot],(g,ln)=>{const W='#dfe3e2';g.fillStyle=hcK=='ru'?'#5d3a33':hcK=='cn'?'#5a4a48':'#54595f';g.fillRect(-98,-12.5,196,25);grime(g,98,12.5,150);
  for(const c of E.cellR){g.fillStyle='#33383c';g.fillRect(c[0]-.75,c[2]-.75,1.5,1.5);g.fillStyle='#838b90';g.fillRect(c[0]-.61,c[2]-.61,1.22,1.22);g.fillStyle='rgba(30,33,36,.5)';g.fillRect(c[0]-.5,c[2]+.45,1,.08)}
  const px=(-77+(E.hg+70)/2)*E.sx,l=(E.hg+66)*E.sx,w=16*E.sz;g.fillStyle='rgba(60,65,70,.9)';g.fillRect(px-l/2,-w/2,l,w);g.strokeStyle=W;g.lineWidth=.4;g.strokeRect(px-l/2,-w/2,l,w);g.beginPath();g.arc(px,0,Math.min(5.8,w*.36),0,TAU);g.stroke();ln(px-l/2,0,px+l/2,0,.3,W);ln(px,-w/2,px,w/2,.3,W);ln(px-5,-4,px+5,4,.25,W);ln(px-5,4,px+5,-4,.25,W);
  for(let x=20;x<90;x+=9)ln(x,-12,x,12,.08,'rgba(20,22,25,.5)')})}
/* 舷号贴花：透明底，字带阴影；网格贴合船壳 */
function paintNum(cell,no,cn){const r=AT.num[cell],g=atlas().getContext('2d');g.clearRect(r.x,r.y,r.w,r.h);const t=String(no).replace(/^[A-Z]+-/,'');if(!t)return;g.save();g.font=`700 92px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';const k=Math.min(1,230/g.measureText(t).width);g.translate(r.x+r.w/2,r.y+r.h/2+4);g.scale(k,1);if(!cn){g.fillStyle='#15181b';g.fillText(t,4,4)}g.fillStyle='#f2f5f5';g.fillText(t,0,0);g.restore()}
function numMesh(st,x,len,v0,v1,cell){const m=new Mesh(),r=AT.num[cell],c=[.72,.74,.74],N=7;for(const k of[1,-1])for(let i=0;i<N;i++){const P=(j,v)=>{const p=hullPt(st,x-len/2+len*j/N,v,k),q=hullPt(st,x-len/2+len*j/N,v-.03,k);return[p[0],p[1],p[2]+k*.14]},u=j=>(r.x+4+(k>0?j/N:1-j/N)*(r.w-8))/AT.W,T0=(r.y+3)/AT.H,T1=(r.y+r.h-3)/AT.H;
    const a=P(i,v1),b=P(i,v0),d=P(i+1,v0),e=P(i+1,v1),uvs=new Map([[a,[u(i),T0]],[b,[u(i),T1]],[d,[u(i+1),T1]],[e,[u(i+1),T0]]]),add=(p,q,s)=>{const n=nrm(crs([q[0]-p[0],q[1]-p[1],q[2]-p[2]],[s[0]-p[0],s[1]-p[1],s[2]-p[2]]));if(n[2]*k<0){n[0]*=-1;n[1]*=-1;n[2]*=-1}for(const o of[p,q,s]){const t=uvs.get(o);m.v.push(...o,...n,t[0],t[1],...c,0)}};add(a,b,d);add(a,d,e)}return m}

function buildModels(){
  MODEL.helo=heloMesh();for(const k in JETS)MODEL['j_'+k]=jetMesh(k);gunModels();
  const rot=new Mesh();rot.box(0,0,0,1,2.4,1,GRAY2);rot.box(0,2,0,1,3,9.5,DARK,{tz:.85});MODEL.radar=rot;
