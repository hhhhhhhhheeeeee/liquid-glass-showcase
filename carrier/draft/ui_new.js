/* 选舰面板：各国航母逐舰切换 */
let ySide='a';
function yard(v){const on=v??!document.body.classList.contains('yard');document.body.classList.toggle('yard',on);press('#bYard',()=>on);if(on){if(G.manual)setManual(false);focusShip(null);ySide=duel()&&G.vf?'b':'a';drawYard();yardCam()}else if(!G.tracking)view('fleet')}
function yardCam(){const F=fleets[duel()&&ySide=='b'?1:0];if(!F)return;untrack();const port=VW<VH,d=F.C.L*(port?1.75:1.28),y=-.52,off=port?0:.2;G.vf=F.side;Object.assign(cam,{gyaw:cam.yaw+wrap(y-cam.yaw),gpit:.3,gd:d,gfov:.72,gx:F.cv.x+Math.sin(y)*d*off,gy:port?-F.C.L*.34:12,gz:F.cv.z-Math.cos(y)*d*off})}
function drawYard(){const id=CFG[ySide],h=hullOf(id),C=CLS[h.cls],two=duel();
  $('#ySide').hidden=!two;press('#ySide button',b=>b.dataset.s==ySide);
  $('#yList').innerHTML=Object.keys(NAV).map(n=>`<h3>${NAV[n].n}</h3><div>${HULLS.filter(x=>x.nat==n).map(x=>`<button data-id="${x.id}" aria-pressed="${x.id==id}"${x.st=='现役'?'':' class="off"'}>${x.n}${x.no?`<small>${x.no}</small>`:''}</button>`).join('')}</div>`).join('');
  const st=hullOf(id).st;$('#yInfo').innerHTML=`<h2>${h.n}${/首舰/.test(h.n)?'':'号'} <small>${h.no}</small></h2><p>${C.n}　${NAV[h.nat].n}　<em class="${st=='现役'?'':'k'}">${st}</em></p><dl>${[['尺寸',C.dim],['满载排水量',C.t],['动力',C.pw],['起飞方式',C.ln],['舰载机',C.ac],['近防武器',C.arm],['护航',NAV[h.nat].esc.slice(0,CFG.esc).map(e=>e[1]+' '+e[2]).join('、')]].map(a=>`<dt>${a[0]}</dt><dd>${a[1]}</dd>`).join('')}</dl>`;
  press('#yEsc button',b=>+b.dataset.n==CFG.esc);press('#yAir',()=>!!CFG.air);press('#yLas',()=>!!CFG.las)}
function refleet(){saveCfg();const t=G.ts;resetAll();setTS(t||1);G.vf=duel()&&ySide=='b'?1:0;drawYard();yardCam()}
$('#yList').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.id==CFG[ySide])return;CFG[ySide]=b.dataset.id;const y=$('#yList').scrollTop;refleet();$('#yList').scrollTop=y;log(`已换为 ${fleets[G.vf].cv.n} 编队`,'g')};
$('#ySide').onclick=e=>{const b=e.target.closest('button');if(b){ySide=b.dataset.s;drawYard();yardCam()}};
$('#yEsc').onclick=e=>{const b=e.target.closest('button');if(b){CFG.esc=+b.dataset.n;refleet()}};
$('#yAir').onclick=()=>{CFG.air=CFG.air?0:1;refleet()};$('#yLas').onclick=()=>{CFG.las=CFG.las?0:1;saveCfg();drawYard()};
$('#bYard').onclick=()=>yard();$('#yClose').onclick=()=>yard(false);

/* 逐舰查看 */
function focusShip(s){G.focus=s;if(s){G.vf=s.F.side;G.tracking=false;G.track=null;press('#cams [data-c]',()=>false);const port=VW<VH;Object.assign(cam,{gx:s.x,gy:s.top*.4,gz:s.z,gd:s.hl*(port?3.7:2.9),gpit:.2,gfov:.7})}card()}
function cycleShip(k=1){if(G.manual)return;const L=ships.filter(s=>!s.gone&&s.hp>0);if(!L.length)return;const i=L.indexOf(G.focus);focusShip(L[(i+k+L.length)%L.length])}
function card(){const s=G.focus,el=$('#card');el.classList.toggle('on',!!s);press('#cams [data-c=ship]',()=>!!s);if(!s)return;
  const cnt={};for(const t of s.tur){if(t.G.laser&&!CFG.las)continue;const k=t.G.n+(t.G.laser?(s.lasReal?' HELIOS':' 推演加装'):''),c=cnt[k]=cnt[k]||[0,0];c[1]++;if(t.ok&&s.hp>0)c[0]++}
  setH($('#cTxt'),`<h2>${s.n} <small>${s.no}</small></h2><p>${s.cls}　${s.ty}${s.E?'　'+s.E.t:''}</p><dl><dt>舰体</dt><dd class="${s.hp/s.max<.4?'k':''}">${s.hp>0?Math.ceil(s.hp/s.max*100)+'%':'沉没'}</dd>${s.cellN?`<dt>垂发 ${s.cellN} 单元</dt><dd>防空弹 ${box()?'无限':s.ammoV}</dd>`:''}${s.lau.length?`<dt>近程导弹</dt><dd>${box()?'无限':s.ammoR}</dd>`:''}${Object.keys(cnt).map(k=>`<dt>${k}</dt><dd class="${cnt[k][0]<cnt[k][1]?'k':''}">${cnt[k][0]} / ${cnt[k][1]}</dd>`).join('')}${s.big?`<dt>舰载机</dt><dd>${CFG.air&&s.C.jets?`待命 ${s.F.pool} 升空 ${planes.filter(p=>p.F==s.F&&p.st!='hold').length}`:'仅直升机'}</dd>`:''}</dl>`)}
$('#cPrev').onclick=()=>cycleShip(-1);$('#cNext').onclick=()=>cycleShip(1);$('#cX').onclick=()=>{focusShip(null);view('fleet')};
/* 对抗模式中的上帝指令 */
$('#orders').onclick=e=>{const b=e.target.closest('button');if(!b||!duel())return;const F=fleets[+b.dataset.f];if(!F||G.over)return;const o=b.dataset.o;if(o=='auto'){F.auto=!F.auto;press(`#orders [data-f="${F.side}"][data-o=auto]`,()=>F.auto);hint(`${sideN(F)} ${F.auto?'恢复自动指挥':'停止自动进攻，防空照常'}`,3);return}
  const ok=o=='air'?orderAir(F,G.target&&G.target.F!=F?G.target:undefined):orderShips(F,8);if(!ok)hint(o=='air'?'该编队没有可出动的突击机':'反舰导弹已用尽或舰艇已失去战力',3)};

