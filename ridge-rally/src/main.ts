import './game/style.css'; import { LEVELS, World } from './world/world'; import { Game } from './game/game'; import { load } from './game/save'; import { morphCar } from './vehicle/morph'; import { CARS } from './game/data';
const el = document.getElementById('load')!, bar = el.querySelector<HTMLElement>('.bar i')!, msg = el.querySelector('p')!, q = new URLSearchParams(location.search), dbg = q.has('test');
const fail = (t: string) => { msg.className = 'err'; msg.textContent = t; el.classList.remove('done'); };
async function boot() {
  const sv = load(); if (q.has('q')) sv.set.level = +q.get('q')!; let w: World; try { w = new World(document.getElementById('view') as HTMLCanvasElement, LEVELS[sv.set.level]); } catch { fail('这台设备没有可用的 WebGL2，无法运行三维画面。请换用新版 Chrome、Edge、Safari 或 Firefox，并确认硬件加速已开启。'); return; }
  document.getElementById('view')!.addEventListener('webglcontextlost', e => { e.preventDefault(); fail('显卡重置了画面。刷新页面即可继续，进度已保存。'); });
  try { await w.load((f, m) => { bar.style.transform = `scaleX(${f})`; msg.textContent = m; }); for (const c of CARS) if (c.morph) w.a.car[c.id] = morphCar(w.a.car.caracal, c.morph); const g = new Game(w); if (dbg) { (window as any).__rr = g; g.debug.on(); (window as any).__ready = true; el.hidden = true; } else { bar.style.transform = 'scaleX(1)'; msg.textContent = '准备发车'; await new Promise(r => setTimeout(r, 30)); g.frame(1 / 60); g.frame(1 / 60); g.run(); el.classList.add('done'); setTimeout(() => el.hidden = true, 800); } } catch (e) { console.error(e); fail('加载失败：' + (e as Error).message + '。请检查网络后刷新。'); }
}
boot();
