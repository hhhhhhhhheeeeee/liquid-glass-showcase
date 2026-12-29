/* ============================================================
   舰队防空：远程与中程拦截弹、箔条、近防炮、舰炮、激光
   ============================================================ */
const SAMT={sm:{v:760,turn:2.5,rmin:1500,rmax:6400,life:12,pit:130,w:19,mul:1},essm:{v:640,turn:4,rmin:420,rmax:2600,life:7,pit:75,w:12,mul:1},ram:{v:560,turn:5,rmin:260,rmax:1500,life:4.5,pit:0,w:7,mul:.85},aam:{v:820,turn:4.2,rmin:240,rmax:2300,life:5.5,pit:0,w:7,mul:1.05}};
function fireSam(s,m,kind){
  const K=SAMT[kind];let l,sl=kind=='ram';if(!sl&&!(s.vls&&s.cells))sl=true;if(sl){const r=pick(s.lau.length?s.lau:[['ram',0,s.deck+4,0]]);l=[r[1],r[2]+2,r[3]]}else l=pick(s.cells);
  const p=xf(s.M,...l);const q={x:p[0],y:p[1],z:p[2],d:[0,1,0],v:62,t:0,st:0,tg:m,kind,K,s,F:s.F,sl};
  if(sl){const h=Math.atan2(m.z-p[2],m.x-p[0]);q.d=nrm([Math.cos(h),.42,Math.sin(h)]);q.st=1;q.v=150;s.ammoR--;ignite(q);for(let i=0;i<8;i++)smoke(p[0],p[1],p[2],-q.d[0]*rnd(20,70)+R1()*9,rnd(-6,10),-q.d[2]*rnd(20,70)+R1()*9,rnd(1.4,3),3,22,SM_W,.62)}
  else{s.ammoV--;/* 冷弹射白烟与舱口火光 */for(let i=0;i<9*FQ;i++)smoke(p[0],p[1],p[2],R1()*15,rnd(16,52),R1()*15,rnd(1.6,3.4),2.5,rnd(16,26),[.9,.92,.95],.85);flash(p[0],p[1]+3,p[2],17,.13,[5,3,1.4])}
