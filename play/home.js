/* 𖹭 everything you can poke, throw, swipe or play on the home page.
   The words come from home: { ... } in the settings block of index.html.
   Needs: gsap + ScrollTrigger (scroll and springs) and matter.js (the court physics), all in play/lib/. */
(() => {
'use strict';
const H = S.home || {}, BOOK = featured();
const IMG = 'play/img/';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const phone = () => innerWidth <= 820;
const make = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const rich = t => esc(t).replace(/&lt;(\/?em)&gt;/g, '<$1>');   // settings text may use <em>…</em> and nothing else
const part = (name, fn) => { try { return fn(); } catch (e) { console.error('home: ' + name, e); } };
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

let lastPlay = -1e9; const touchy = () => { lastPlay = performance.now(); };
window.mtBusy = () => performance.now() - lastPlay < 8000;

/* ---- sound: a soft "pock", only after someone touches something ---- */
let ac; addEventListener('pointerdown', () => { if (!calmFx()) try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }, { passive: true });
let lastPock = 0;
function pock(vol = .3, f = 420){
  if (!ac || calmFx() || ac.state !== 'running') return; const n = performance.now(); if (n - lastPock < 45) return; lastPock = n;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .4, t + .09);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .14);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .16);
}
const buzz = ms => { if (!calmFx() && navigator.vibrate) try { navigator.vibrate(ms); } catch {} };
const surface = () => document.body.classList.contains('t-sage') ? 'grass' : document.body.classList.contains('t-night') ? 'night' : 'clay';

/* ============================================================
   1 · the court: her name, a ball machine, a sleepy umpire and a few things to throw.
   "call it a let" plays the last minute backwards until everything is where it started. */
const Court = part('court', () => {
  const hero = $('#court'), play = $('#plPlay'); if (!hero) return;
  const { Engine, Bodies, Body, Composite, Constraint, Events, Sleeping } = Matter;
  let engine, W = 0, FY = 0, items = [], frames = [], statics = [], visible = true, rew = null, raf = 0, last = 0, acc = 0, lets = 0;

  /* the letters: each one is a little SVG, cut to the exact size of its ink so it stands on the clay */
  document.body.appendChild(make(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <pattern id="plCandy" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="26" height="26" style="fill:var(--pl-c1)"/><rect width="13" height="26" style="fill:var(--pl-c2)"/></pattern>
    <linearGradient id="plGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity=".05"/><stop offset=".46" stop-color="#7d3442" stop-opacity="0"/><stop offset="1" stop-color="#7d3442" stop-opacity=".26"/></linearGradient></defs></svg>`));
  const FONT = `"Bricolage Grotesque"`;
  function measure(){
    const c = document.createElement('canvas').getContext('2d'); c.font = `800 200px ${FONT}, sans-serif`;
    return [...S.name].map(ch => { const m = c.measureText(ch); return { ch, L: m.actualBoundingBoxLeft / 200, R: m.actualBoundingBoxRight / 200, A: m.actualBoundingBoxAscent / 200, D: m.actualBoundingBoxDescent / 200 }; });
  }
  function letterSVG(m, fs, o, w, h){
    const x = (o + m.L * fs).toFixed(1), y = (o + m.A * fs).toFixed(1), ch = esc(m.ch), deep = Math.round(fs * .085), st = Math.max(1, Math.round(deep / 9));
    const t = (attr) => `<text x="${x}" y="${y}" ${attr}>${ch}</text>`; let ex = '';
    for (let i = deep; i > 0; i -= st) ex += t(`transform="translate(${(i * .34).toFixed(1)} ${i})" style="fill:var(--pl-edge);stroke:var(--pl-edge)" stroke-width="${o * 2}"`);
    return `<svg viewBox="0 0 ${w} ${h}" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="${fs}" stroke-linejoin="round">${ex}${t(`fill="#fffaf7" stroke="#fffaf7" stroke-width="${o * 2}"`)}${t('fill="url(#plCandy)"')}${t('fill="url(#plGloss)"')}</svg>`;
  }
  const bounce = () => ({ clay: .74, grass: .42, night: .6 })[surface()];
  function add(node, body, home, extra = {}){ const it = Object.assign({ node, body, home }, extra); node._it = it; body._it = it; play.appendChild(node); items.push(it); Composite.add(engine.world, body); paint(it); return it; }
  const paint = it => { const p = it.body.position; it.node.style.transform = `translate(${(p.x - it.w / 2).toFixed(1)}px,${(p.y - it.h / 2).toFixed(1)}px) rotate(${it.body.angle.toFixed(4)}rad)`; };

  function toy(kind, x, y, k = 1){
    const spec = { ball: ['ball.webp', 46, 46, 1], clay: ['ball-clay.webp', 46, 46, 1], orange: ['orange.webp', 62, 62, 1], band: ['sweatband.webp', 76, 71, 0], key: ['keytag.webp', 128, 84, 0], badge: ['badge.webp', 104, 80, 0] }[kind];
    const w = spec[1] * k, h = spec[2] * k, opt = { restitution: bounce() * (spec[3] ? 1 : .5), friction: .3, frictionAir: .006, density: spec[3] ? .0011 : .0013, sleepThreshold: 50 };
    const body = spec[3] ? Bodies.circle(x, y, w / 2, opt) : Bodies.rectangle(x, y, w * .92, h * (kind === 'key' ? .5 : .92), { ...opt, chamfer: { radius: 8 } });
    const node = make(`<div class="pl-b toy pl-drag" style="width:${w}px;height:${h}px"><img src="${IMG + spec[0]}" alt=""></div>`);
    return add(node, body, { x, y, a: 0 }, { w, h, kind });
  }
  function build(){
    cancelAnimationFrame(raf); raf = 0; if (rew) { rew.kill(); rew = null; hero.classList.remove('rew'); }
    items.forEach(i => i.node.remove()); items = []; frames = [];
    W = hero.clientWidth; const Hh = hero.clientHeight, small = phone();
    FY = play.parentElement.querySelector('.pl-clay').offsetTop + Hh * (small ? .035 : .055);
    engine = Engine.create({ enableSleeping: true }); engine.gravity.y = 1.15;
    const wall = (x, y, w, h) => Bodies.rectangle(x, y, w, h, { isStatic: true, friction: .7 });
    statics = [wall(W / 2, FY + 60, W + 800, 120), wall(-60, FY - 1200, 120, 3600), wall(W + 60, FY - 1200, 120, 3600)];
    Composite.add(engine.world, statics);
    // her name
    const ms = measure(), gap = .012, space = .27, unit = ms.reduce((a, m) => a + (m.ch === ' ' ? space : m.L + m.R + .075 + gap), 0);
    const fs = Math.min((small ? W * .9 : Math.min(W * .66, 900)) / unit, Hh * .42), o = fs * .034; let x = (W - unit * fs) / 2;
    ms.forEach((m, i) => {
      if (m.ch === ' ') { x += space * fs; return; }
      const w = Math.round((m.L + m.R) * fs + o * 2), h = Math.round((m.A + m.D) * fs + o * 2), cx = x + w / 2, cy = FY - h / 2;
      const node = make(`<div class="pl-b ltr pl-drag" style="width:${w}px;height:${h}px">${letterSVG(m, fs, o, w, h)}</div>`);
      const body = Bodies.rectangle(cx, cy, w, h, { chamfer: { radius: Math.min(w, h) * .16 }, density: .0042, friction: .55, frictionStatic: 1.4, restitution: .18, sleepThreshold: 40 });
      add(node, body, { x: cx, y: cy, a: 0 }, { w, h, kind: 'letter' });
      if (!calmFx()) gsap.from(node.firstElementChild, { scaleY: .1, scaleX: 1.3, y: -h * .4, opacity: 0, duration: .9, delay: .12 + i * .06, ease: 'elastic.out(1,.5)', transformOrigin: '50% 100%' });
      x += (m.L + m.R + .075 + gap) * fs;
    });
    const first = items[0]; const hi = $('#plHi'); hi.style.left = (small ? W * .365 : Math.max(14, first.home.x - first.w / 2 + 40)) + 'px'; hi.style.top = (first.home.y - first.h / 2 - (small ? 56 : 78)) + 'px';
    // things to throw
    const k = small ? .78 : 1, set = small ? ['orange', 'clay'] : ['band', 'orange', 'key', 'clay', 'badge'];
    if (!calmFx()) set.forEach((kd, i) => toy(kd, W * (.3 + .48 * ((i * .37 + .08) % 1)), -90 - i * (small ? 120 : 150), k));
    Events.on(engine, 'collisionStart', e => e.pairs.forEach(p => {
      const v = Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y); if (v < 3.2) return;
      const a = p.bodyA._it, b = p.bodyB._it, L = [a, b].find(i => i && i.kind === 'letter');
      pock(clamp(v / 60, .03, .28), L ? 300 : 430);
      if (L && v > 5) gsap.fromTo(L.node.firstElementChild, { scaleX: 1.1, scaleY: .88 }, { scaleX: 1, scaleY: 1, duration: .7, ease: 'elastic.out(1,.35)', transformOrigin: '50% 100%', overwrite: true });
    }));
    wake();
  }

  /* the loop: physics + a recording of every frame, so a let can play it back */
  function record(){ const f = new Float32Array(items.length * 3); let moved = false, prev = frames[frames.length - 1];
    items.forEach((it, i) => { const b = it.body; f[i * 3] = b.position.x; f[i * 3 + 1] = b.position.y; f[i * 3 + 2] = b.angle;
      if (!prev || prev.length <= i * 3 || Math.abs(prev[i * 3] - f[i * 3]) + Math.abs(prev[i * 3 + 1] - f[i * 3 + 1]) > .08 || Math.abs(prev[i * 3 + 2] - f[i * 3 + 2]) > .002) moved = true; });
    if (moved) { frames.push(f); if (frames.length > 3600) frames = frames.filter((_, i) => i % 2 === 0 || i === frames.length - 1); }
    return moved; }
  let still = 0, watch = () => {};
  function tick(t){
    raf = 0; if (!visible || rew) return;
    acc += Math.min(50, t - last || 16.7); last = t; let n = 0;
    while (acc >= 16.6 && n++ < 3) { Engine.update(engine, 16.666); acc -= 16.666; }
    items.forEach(paint); watch(); still = record() || grabbed ? 0 : still + 1;
    if (still < 90) raf = requestAnimationFrame(tick);
  }
  function wake(){ still = 0; if (!engine) return; if (!raf && visible && !rew) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  const rouse = () => { items.forEach(i => Sleeping.set(i.body, false)); wake(); };

  /* grab and throw */
  let grabbed = null;
  function point(e){ const r = play.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  play.addEventListener('pointerdown', e => {
    if (rew || e.button > 0) return; touchy();
    const n = e.target.closest('.pl-b'); if (!n) return; const it = n._it, p = point(e), b = it.body;
    Sleeping.set(b, false); const c = Math.cos(-b.angle), s = Math.sin(-b.angle), dx = p.x - b.position.x, dy = p.y - b.position.y;
    const con = Constraint.create({ pointA: p, bodyB: b, pointB: { x: dx * c - dy * s, y: dx * s + dy * c }, stiffness: it.kind === 'letter' ? .16 : .22, damping: .12, length: 0 });
    con.angleB = b.angle; con.pointB = { x: dx, y: dy };
    Composite.add(engine.world, con); grabbed = { it, con, id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), far: 0 }; n.style.zIndex = 5; rouse();
  });
  addEventListener('pointermove', e => { if (!grabbed || e.pointerId !== grabbed.id) return; touchy(); grabbed.con.pointA = point(e); grabbed.far = Math.max(grabbed.far, Math.hypot(e.clientX - grabbed.x0, e.clientY - grabbed.y0)); Sleeping.set(grabbed.it.body, false); wake(); }, { passive: true });
  function drop(e){ if (!grabbed || e.pointerId !== grabbed.id) return; const g = grabbed; grabbed = null; Composite.remove(engine.world, g.con); g.it.node.style.zIndex = '';
    const b = g.it.body, v = b.velocity, sp = Math.hypot(v.x, v.y); if (sp > 34) Body.setVelocity(b, { x: v.x * 34 / sp, y: v.y * 34 / sp });
    if (e.type === 'pointerup' && g.far < 7 && performance.now() - g.t0 < 320) { poke(g.it, e); }
    eager(); wake(); }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  function poke(it){
    const L = it.kind === 'letter'; pock(.25, L ? 300 : 430); buzz(8);
    Body.setVelocity(it.body, { x: rnd(-3.5, 3.5), y: L ? -rnd(10, 13) : -rnd(12, 17) }); Body.setAngularVelocity(it.body, rnd(-.09, .09));
    if (it.kind === 'orange') { it.taps = (it.taps || 0) + 1; if (it.taps === 2) { it.node.firstElementChild.src = IMG + 'peel.webp'; gsap.fromTo(it.node.firstElementChild, { rotate: -540, scale: .4 }, { rotate: 0, scale: 1.5, duration: .9, ease: 'back.out(1.6)' }); toast('one long spiral 𖹭'); } }
    rouse();
  }
  /* tap the air to serve another ball */
  let served = [];
  function serve(x, y, shove){
    if (rew || !engine) return; touchy(); let it;
    if (served.length >= (phone() ? 8 : 14)) { it = served.shift(); Body.setPosition(it.body, { x, y }); } else it = toy(Math.random() < .3 ? 'clay' : 'ball', x, y, phone() ? .78 : 1);
    served.push(it); Sleeping.set(it.body, false); const d = W / 2 - x;
    Body.setVelocity(it.body, shove || { x: clamp(d / 34, -13, 13) + rnd(-1.5, 1.5), y: -rnd(5, 10) }); Body.setAngularVelocity(it.body, rnd(-.3, .3)); pock(.3); eager(); rouse();
  }
  hero.addEventListener('click', e => { if (!e.target.closest('button,a,.pl-b')) { const p = point(e); serve(p.x, Math.min(p.y, FY - 40)); } });

  /* the umpire's button */
  const btn = $('#plLet'); let eagerDone = false;
  function eager(){ if (eagerDone) return; eagerDone = true; setTimeout(() => btn.classList.add('ping'), 1800); }
  function rewind(quiet){
    if (rew) return; btn.classList.remove('ping'); eagerDone = true; touchy(); lets++;
    const call = $('#plCall'); const fx = !calmFx();
    if (fx) gsap.timeline().fromTo(call, { opacity: 0, scale: 1.7, rotate: -10 }, { opacity: 1, scale: 1, rotate: -5, duration: .32, ease: 'back.out(2)' }).to(call, { opacity: 0, scale: .9, duration: .3 }, '+=.75');
    pock(.35, 620); buzz([12, 40, 12]);
    const end = () => { items.slice(base()).forEach(i => { Composite.remove(engine.world, i.body); i.node.remove(); }); items = items.slice(0, base()); served = [];
      items.forEach(it => { const b = it.body; Body.setPosition(b, it.home); Body.setAngle(b, 0); Body.setVelocity(b, { x: 0, y: 0 }); Body.setAngularVelocity(b, 0); Sleeping.set(b, false); paint(it);
        if (it.kind === 'orange' && it.taps) { it.taps = 0; it.node.firstElementChild.src = IMG + 'orange.webp'; gsap.set(it.node.firstElementChild, { clearProps: 'transform' }); } });
      frames = []; rew = null; hero.classList.remove('rew'); wake();
      if (!quiet) $('#plLetHint').textContent = ['replay the point', 'and again?', 'some points you get to play again', 'you can do this all day'][Math.min(lets - 1, 3)]; };
    const n = frames.length; if (n < 4 || !fx) return end();
    hero.classList.add('rew'); const st = { k: n - 1 };
    rew = gsap.to(st, { k: 0, duration: clamp(n / 200, .9, 2.5), ease: 'power1.inOut', onUpdate(){ const f = frames[Math.round(st.k)]; if (!f) return;
      items.forEach((it, i) => { if (i * 3 >= f.length) { it.node.style.visibility = 'hidden'; return; } it.node.style.visibility = ''; it.node.style.transform = `translate(${f[i * 3] - it.w / 2}px,${f[i * 3 + 1] - it.h / 2}px) rotate(${f[i * 3 + 2]}rad)`; }); }, onComplete: end });
  }
  let baseN = 0; const base = () => baseN;
  btn.addEventListener('click', () => rewind());
  $('#plLetHint').textContent = H.letHint || '';
  const start = () => { build(); baseN = items.length; served = []; };

  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); }, { threshold: .02 }).observe(hero);
  let rw = innerWidth, rt; addEventListener('resize', () => { if (Math.abs(innerWidth - rw) < 12) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(() => { if (hero.clientWidth) start(); }, 250); });
  new MutationObserver(() => items.forEach(i => { if (i.kind !== 'letter') i.body.restitution = bounce(); })).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const ready = document.fonts ? Promise.race([document.fonts.load(`800 120px ${FONT}`, S.name), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
  const begin = () => ready.then(() => { if (hero.clientWidth) start(); });
  begin();

  /* words */
  $('#plSay').textContent = 'I write ' + S.tagline;
  $('#heroSample').onclick = () => openBook(BOOK.id, 'sample');
  $('#heroBook').onclick = e => { e.preventDefault(); $('#story').scrollIntoView({ behavior: calmFx() ? 'auto' : 'smooth' }); };

  /* the ball machine: fires from its mouth, and its eyes follow whatever moved last */
  const mach = $('#plMach'), rec = mach.querySelector('.rec'), eyes = mach.querySelectorAll('i'), ump = $('#plUmp'), cat = ump.querySelector('.cat'), bub = ump.querySelector('.pl-bub');
  const at = (el, fx, fy) => { const a = play.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width * fx, y: b.top - a.top + b.height * fy, w: b.width, h: b.height }; };
  let mouth = { x: 0, y: 0 }, nap = { x: 0, y: 0, w: 0, h: 0 }, lastCall = 0; const place = () => { mouth = at(rec, .5, .5); nap = at(cat, .5, .5); };
  const look = (x, y) => { const dx = x - mouth.x, dy = y - mouth.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160); eyes.forEach(e => { e.style.setProperty('--ex', (dx / d * k * 42).toFixed(1) + '%'); e.style.setProperty('--ey', (dy / d * k * 42).toFixed(1) + '%'); }); };
  function fire(n = 3){ place(); for (let i = 0; i < n; i++) setTimeout(() => { if (!visible) return; const m = at(rec, .5, .64); serve(m.x, m.y, { x: rnd(7, 15) * (phone() ? .62 : 1), y: -rnd(10, 17) });
      if (!calmFx()) gsap.fromTo(rec, { scaleX: 1.14, scaleY: .84 }, { scaleX: 1, scaleY: 1, duration: .55, ease: 'elastic.out(1.1,.35)', overwrite: true, transformOrigin: '50% 100%' }); }, i * 170); }
  mach.onclick = () => { touchy(); fire(); };
  /* the umpire: asleep until you poke it, or hit it */
  function call(t, hit){ const L = H.umpire || []; if (!L.length && !t) return; bub.textContent = t || L[lets0++ % L.length]; bub.classList.remove('on'); void bub.offsetWidth; bub.classList.add('on'); ump.classList.add('up'); clearTimeout(call.t); call.t = setTimeout(() => { bub.classList.remove('on'); ump.classList.remove('up'); }, 2400);
    if (!calmFx()) gsap.fromTo(cat, hit ? { scaleX: 1.2, scaleY: .7 } : { scaleX: .88, scaleY: 1.18 }, { scaleX: 1, scaleY: 1, duration: .8, ease: 'elastic.out(1.1,.35)', transformOrigin: '50% 100%', overwrite: true }); }
  let lets0 = 0; ump.onclick = () => { touchy(); pock(.15, 620); call(); };
  watch = () => { const n = served[served.length - 1]; if (n && !matchMedia('(pointer:fine)').matches) look(n.body.position.x, n.body.position.y);
    if (performance.now() - lastCall > 2600) for (const it of served) { const p = it.body.position, v = it.body.velocity; if (Math.abs(p.x - nap.x) < nap.w * .5 && Math.abs(p.y - nap.y) < nap.h * .55 && Math.hypot(v.x, v.y) > 2) { lastCall = performance.now(); call('Out.', true); break; } } };
  btn.addEventListener('click', () => setTimeout(() => call('Let.'), 500));
  addEventListener('resize', place); setTimeout(place, 1200);
  if (!calmFx()) setTimeout(() => { if (scrollY < 80 && !served.length) fire(phone() ? 3 : 4); }, 1900);
  if (matchMedia('(pointer:fine)').matches) hero.addEventListener('pointermove', e => { if (calmFx()) return; const k = (e.clientX / innerWidth - .5), a = play.getBoundingClientRect(); look(e.clientX - a.left, e.clientY - a.top); [mach, ump].forEach((c, i) => c.style.setProperty('--px', (k * (i ? -14 : -20)) + 'px')); hero.querySelector('.pl-sun').style.transform = `translateX(${k * 30}px)`; }, { passive: true });
  return { rewind, serve: () => fire(1), begin, size: () => W };
});

/* ============================================================ 2 · scoreboard strip: follows your scroll, drag it if you like */
part('ticker', () => {
  const box = $('#plTick'), rows = H.scoreboard || []; if (!rows.length) return box.remove();
  const one = rows.map(([t, n]) => `<span>${esc(t)}<b>${esc(n)}</b></span>`).join('');
  box.innerHTML = `<div>${one + one + one + one}</div>`; const tr = box.firstElementChild;
  let x = 0, v = 0, hold = false, sy = scrollY, px = 0, on = false, dir = -1;
  new IntersectionObserver(e => { if (e[0].isIntersecting && !on) { on = true; requestAnimationFrame(run); } else if (!e[0].isIntersecting) on = false; }).observe(box);
  addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (on) { v += clamp(d, -60, 60) * -.05; if (d) dir = d > 0 ? -1 : 1; } }, { passive: true });
  box.addEventListener('pointerdown', e => { hold = true; px = e.clientX; }); addEventListener('pointermove', e => { if (hold) { x += e.clientX - px; v = (e.clientX - px) * .8; px = e.clientX; } }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { hold = false; }));
  let hover = 1; box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = .15; }); box.addEventListener('pointerleave', () => hover = 1);
  function run(){ if (!on) return; const w = tr.scrollWidth / 4; if (!hold) { x += (calmFx() ? 0 : dir * 1.1 * hover) + v; v *= .93; } if (x < -w) x += w; if (x > 0) x -= w; tr.style.transform = `translateX(${x}px) skewX(${clamp(-v * .9, -12, 12)}deg)`; requestAnimationFrame(run); }
});

/* ============================================================ 3 · the book: turns while you scroll, spins when you drag it */
part('story', () => {
  const sec = $('#story'), steps = H.story || [], bk = $('#plBk'), fmt = BOOK.formats || [];
  const page = String(BOOK.sample || '').slice(0, 720).split(/\n\s*\n/).map(p => `<p>${esc(p.trim())}</p>`).join('');
  bk.innerHTML = `<div class="bb"><img src="${IMG}book-back.webp" width="800" height="1200" alt="" loading="lazy"></div><div class="sp"><img src="${IMG}book-spine.webp" width="100" height="1200" alt="" loading="lazy"></div>
    <div class="ed"></div><div class="tp"></div><div class="bt"></div><div class="pg"><b>chapter one</b>${page}</div>
    <div class="pl-lid"><div class="fr"><img src="${IMG}book-front.webp" width="800" height="1200" alt="${esc(BOOK.title)} cover"></div><div class="in">${esc(BOOK.dedication || '')}</div></div>`;
  const buy = fmt.filter(f => safeUrl(f.link)).map((f, i) => `<a class="btn ${i ? '' : 'dark'}" href="${esc(safeUrl(f.link))}" target="_blank" rel="noopener">${esc(f.label)} ${esc(f.price || '')}</a>`).join('');
  $('#plSteps').innerHTML = steps.map((s, i) => `<div class="pl-step"><h2>${rich(s.h)}</h2>${s.p ? `<p>${esc(s.p)}</p>` : ''}${i === steps.length - 1 ? `<div class="row">${buy}<button class="btn rose" type="button" data-read>keep reading</button></div>` : ''}</div>`).join('');
  const rd = $('#plSteps [data-read]'); if (rd) rd.onclick = () => openBook(BOOK.id, 'sample');
  $('#plBkw').appendChild(make('<span class="pl-hint">drag the book to spin it</span>'));
  const st = { ry: -26, rx: 5, lid: 0, x: 0, s: 1 }; let spin = { v: 0 };
  const draw = () => { bk.style.transform = `translateX(${st.x}%) scale(${st.s}) rotateX(${st.rx}deg) rotateY(${st.ry + spin.v}deg)`; bk.style.setProperty('--lid', st.lid + 'deg'); bk.style.setProperty('--gl', ((st.ry + spin.v) % 60) * 1.6); };
  const els = gsap.utils.toArray('#plSteps .pl-step'), n = els.length, cols = [['#fbe3e2', '#3a2b2f'], ['#c3cdb9', '#2f2427'], ['#8c3c4a', '#fffaf7'], ['#f0c1c7', '#3a2b2f']];
  const pose = [{ ry: -26 }, { ry: 198 }, { ry: 325 }, { ry: 346 }];
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: draw, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: calmFx() ? true : .5, invalidateOnRefresh: true } });
  gsap.set(els[0], { autoAlpha: 1 }); gsap.set(sec, { '--pl-bg': cols[0][0], '--pl-fg': cols[0][1] });
  for (let i = 1; i < n; i++){
    const t = i - .32;
    tl.to(st, { ry: pose[i % 4].ry, duration: .85, ease: 'sine.inOut' }, t - .3).to(els[i - 1], { autoAlpha: 0, yPercent: -14, duration: .22 }, t).fromTo(els[i], { autoAlpha: 0, yPercent: 16 }, { autoAlpha: 1, yPercent: 0, duration: .26 }, t + .18)
      .to(sec, { '--pl-bg': cols[i % 4][0], '--pl-fg': cols[i % 4][1], duration: .3 }, t);
  }
  if (n > 2) tl.fromTo('#plKey', { autoAlpha: 0, rotate: 90, y: -260 }, { autoAlpha: 1, rotate: -8, y: 0, duration: .5, ease: 'back.out(1.6)' }, 1.95).to('#plKey', { autoAlpha: 0, y: 200, rotate: 60, duration: .3 }, n - 1.35);
  tl.to(st, { lid: -152, x: () => phone() ? 41 : 24, s: () => phone() ? .8 : 1, rx: 3, duration: .55, ease: 'sine.inOut' }, n - 1.05).to({}, { duration: .45 });
  draw();
  // drag to spin; it swings back on its own
  const w = $('#plBkw'); let drag = null, back;
  w.addEventListener('pointerdown', e => { drag = { x: e.clientX, v: 0, far: 0 }; back && back.kill(); touchy(); w.setPointerCapture(e.pointerId); });
  w.addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; drag.x = e.clientX; drag.v = d; drag.far += Math.abs(d); spin.v += d * .7; touchy(); draw(); });
  const up = () => { if (!drag) return; const d = drag; drag = null; if (d.far < 5 && st.lid < -60) return openBook(BOOK.id, 'sample');
    const turn = d.far < 5 ? 360 : d.v * 14, aim = Math.round((spin.v + turn) / 360) * 360; back = gsap.to(spin, { v: aim, duration: calmFx() ? 0 : 1.5, ease: 'elastic.out(1,.6)', onUpdate: draw, onComplete(){ spin.v = 0; draw(); } }); };
  w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up);
});

/* ============================================================ 4 · paint a racket. The one you make is the one you hold in the game */
const Racket = part('racket', () => {
  const cv = $('#plRk'), g = cv.getContext('2d'), K = 2, img = new Image(), out = document.createElement('canvas'), og = out.getContext('2d');
  const X0 = 45, Y0 = 43, DX = 22.3, DY = 24.5, NC = 15, NR = 18, key = 'mt.racket';   // where the strings sit in racket.webp
  const COLS = { rose: '#d4606f', pink: '#f2a9b8', butter: '#e3ec86', sage: '#8fa183', cream: '#fffaf7', navy: '#26375f' };
  const inside = (c, r) => { const x = X0 + (c + .5) * DX - 210, y = Y0 + (r + .5) * DY - 262; return (x * x) / (163 * 163) + (y * y) / (222 * 222) < 1; };
  const from = rows => { const a = Array(NC * NR).fill(''), oy = Math.floor((NR - rows.length) / 2), ox = Math.floor((NC - rows[0].length) / 2); rows.forEach((l, r) => [...l].forEach((ch, c) => { if (ch === '#') a[(r + oy) * NC + c + ox] = 1; })); return a; };
  const ART = { heart: ['.###...###.', '#####.#####', '###########', '###########', '###########', '.#########.', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
    bow: ['###.....###', '#####.#####', '###########', '#####.#####', '###.###.###', '...##.##...', '..##...##..', '.###...###.', '.##.....##.'],
    let: ['##.........#.', '##.........#.', '##..####..###', '##.##..##..#.', '##.######..#.', '##.##......#.', '##.##...#..#.', '##..####...##'] };
  let st = { p: 'rose', f: 'pink', c: null }; try { const o = JSON.parse(localStorage.getItem(key)); if (o && Array.isArray(o.c) && o.c.length === NC * NR && COLS[o.p] && COLS[o.f]) st = o; } catch {}
  if (!st.c) st.c = from(ART.heart).map(v => v ? 'cream' : '');
  const save = () => { try { localStorage.setItem(key, JSON.stringify(st)); } catch {} };
  const tint = (col, path) => { og.save(); og.beginPath(); path(og); og.clip('evenodd'); og.globalCompositeOperation = 'multiply'; og.fillStyle = col; og.fillRect(0, 0, 420, 991); og.restore(); };
  function paint(){ if (!img.width) return; out.width = 420 * K; out.height = 991 * K; og.setTransform(K, 0, 0, K, 0, 0);
    og.drawImage(img, 0, 0, 420, 991);
    tint(COLS[st.f], c => { c.rect(0, 0, 420, 991); c.ellipse(210, 262, 178, 241, 0, 0, 7); c.closePath(); });   // everything but the strings (even-odd below)
    og.globalCompositeOperation = 'destination-in'; og.drawImage(img, 0, 0, 420, 991);
    og.globalCompositeOperation = 'destination-over'; st.c.forEach((v, i) => { if (!v || !COLS[v]) return; const c = i % NC, r = (i / NC) | 0; if (!inside(c, r)) return; og.fillStyle = COLS[v]; og.globalAlpha = .93; og.fillRect(X0 + c * DX + .6, Y0 + r * DY + .6, DX - 1.2, DY - 1.2); }); og.globalAlpha = 1; og.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, cv.width, cv.height); g.drawImage(out, 0, 0); }
  const cell = e => { const b = cv.getBoundingClientRect(), w = cv.offsetWidth, h = cv.offsetHeight, t = -parseFloat(getComputedStyle(cv).getPropertyValue('--tilt') || 0) * Math.PI / 180, dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2;
    const x = (dx * Math.cos(t) - dy * Math.sin(t) + w / 2) / w * 420, y = (dx * Math.sin(t) + dy * Math.cos(t) + h / 2) / h * 991, c = Math.floor((x - X0) / DX), r = Math.floor((y - Y0) / DY); return c >= 0 && c < NC && r >= 0 && r < NR && inside(c, r) ? r * NC + c : -1; };
  let s = null; const put = e => { const i = cell(e); if (i < 0) return; if (s.on === null) s.on = st.c[i] !== st.p; const v = s.on ? st.p : ''; if (st.c[i] === v || i === s.i) return; s.i = i; st.c[i] = v; pock(.12, 380 + (i % NC) * 26); buzz(4); paint(); };
  cv.addEventListener('pointerdown', e => { s = { on: null, i: -1, e }; touchy(); if (e.pointerType === 'mouse') { cv.setPointerCapture(e.pointerId); put(e); } });
  cv.addEventListener('pointermove', e => { if (!s) return; touchy(); if (s.e) { put(s.e); s.e = null; } (e.getCoalescedEvents?.() || [e]).forEach(put); });
  cv.addEventListener('pointerup', () => { if (s && s.e) put(s.e); s = null; save(); }); cv.addEventListener('pointercancel', () => { s = null; });
  const wob = () => { if (!calmFx()) gsap.fromTo(cv, { '--wob': 5 }, { '--wob': 0, duration: .9, ease: 'elastic.out(1.2,.3)', overwrite: true }); };
  const swatches = (box, k, label) => { box.innerHTML = `<span>${label}</span>` + Object.keys(COLS).map(c => `<button type="button" data-c="${c}" style="--c:${COLS[c]}" aria-label="${c}"></button>`).join(''); const mark = () => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === st[k])); mark();
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; touchy(); st[k] = b.dataset.c; mark(); pock(.16, 460); if (k === 'f') { paint(); wob(); } save(); }; };
  swatches($('#plPaint'), 'p', 'paint'); swatches($('#plGrip'), 'f', 'frame and grip');
  function stamp(a){ touchy(); st.c = a.map((v, i) => v ? st.p : ''); save(); pock(.2, 520); buzz(8); if (calmFx()) return paint(); const goal = st.c, o = { r: 0 }; st.c = goal.map(() => ''); gsap.to(o, { r: NR, duration: .55, ease: 'none', onUpdate(){ goal.forEach((v, i) => { if (((i / NC) | 0) <= o.r) st.c[i] = v; }); paint(); }, onComplete(){ st.c = goal; paint(); save(); } }); wob(); }
  function letter(ch){ const c = document.createElement('canvas'); c.width = NC * 8; c.height = NR * 8; const q = c.getContext('2d', { willReadFrequently: true }); q.font = `800 112px "Bricolage Grotesque",sans-serif`; q.textAlign = 'center'; const m = q.measureText(ch); q.fillText(ch, c.width / 2, c.height / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); const d = q.getImageData(0, 0, c.width, c.height).data;
    return Array.from({ length: NC * NR }, (_, i) => { const x = (i % NC) * 8, y = ((i / NC) | 0) * 8; let n = 0; for (let a = 0; a < 8; a += 2) for (let b = 0; b < 8; b += 2) if (d[((y + b) * c.width + x + a) * 4 + 3] > 120) n++; return n > 7 ? 1 : ''; }); }
  const box = $('#plStamp'); box.innerHTML = `<span>stencil</span><button class="btn" type="button" data-a="heart">heart</button><button class="btn" type="button" data-a="bow">bow</button><button class="btn" type="button" data-a="let">let</button><label class="btn">your initial<input type="text" maxlength="1" id="plInit" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="your initial"></label>`;
  box.onclick = e => { const b = e.target.closest('[data-a]'); if (b) stamp(from(ART[b.dataset.a])); };
  $('#plInit').oninput = e => { const v = e.target.value.trim().toUpperCase(); e.target.value = v; if (v) stamp(letter(v)); };
  $('#plWipe').onclick = () => { touchy(); st.c = st.c.map(() => ''); paint(); save(); wob(); };
  $('#plTake').onclick = () => { const t = $('#plTv').getBoundingClientRect(); scrollTo({ top: t.top + scrollY - Math.max(84, (innerHeight - t.height) / 2), behavior: calmFx() ? 'auto' : 'smooth' }); };
  img.onload = paint; img.src = IMG + 'racket.webp';
  return { out };
});

/* ============================================================ 5 · Truth or Let: three-quarter-view tennis on a canvas */
part('game', () => {
  const tv = $('#plTv'), cv = $('#plCv'), g = cv.getContext('2d'), msg = $('#plMsg'), sb = $('#plSb'), flash = $('#plFlash');
  const pic = n => { const i = new Image(); i.src = IMG + n; return i; };
  const I = { mc: pic('machine.webp'), rk: pic('racket.webp'), ball: pic('ball.webp') };
  let W = 0, Hh = 0, bg, on = false, raf = 0, last = 0, mode = 'idle', pts = [0, 0], rally = 0, ball = null, me = 0, want = 0, swing = 0, sx = 0, sWant = 0, sSwing = 0, trail = [], dust = [], asked = new Set(), pv = 0, keys = 0, serving = 0;
  const sc = z => 1 / (1 + 1.45 * z), hw = () => Math.min(W * .47, Hh * .78), HY = .3, NY = .95;
  const X = (x, z) => W / 2 + x * hw() * sc(z), Y = (y, z) => Hh * (HY + (NY - HY) * sc(z)) - y * Hh * .52 * sc(z);
  const C = () => { const c = getComputedStyle(document.body); return k => c.getPropertyValue(k).trim(); };
  function size(){ const r = tv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1); W = r.width; Hh = r.height; cv.width = W * d; cv.height = Hh * d; g.setTransform(d, 0, 0, d, 0, 0); paintBg(d); draw(); }
  function paintBg(d){
    bg = document.createElement('canvas'); bg.width = W * d; bg.height = Hh * d; const b = bg.getContext('2d'); b.scale(d, d); const c = C();
    const sky = b.createLinearGradient(0, 0, 0, Hh * .5); sky.addColorStop(0, '#2b1d27'); sky.addColorStop(1, '#8c3c4a'); b.fillStyle = sky; b.fillRect(0, 0, W, Hh);
    const cols = ['#f0c1c7', '#fbe3e2', '#d98f97', '#a9b8a8', '#fff4ee']; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { const y = Hh * (.06 + r() * .3); b.globalAlpha = .1 + r() * .35; b.fillStyle = cols[i % 5]; b.beginPath(); b.arc(r() * W, y, 2 + r() * 9, 0, 7); b.fill(); }
    b.globalAlpha = 1;
    [.14, .86].forEach(x => { const q = b.createRadialGradient(W * x, Hh * .07, 0, W * x, Hh * .07, Hh * .5); q.addColorStop(0, 'rgba(255,244,238,.85)'); q.addColorStop(.1, 'rgba(255,226,214,.35)'); q.addColorStop(1, 'rgba(255,226,214,0)'); b.fillStyle = q; b.fillRect(0, 0, W, Hh); });
    const wy = Y(0, 1.12); b.fillStyle = '#4f5b49'; b.fillRect(0, wy - Hh * .13, W, Hh * .2); b.fillStyle = '#eef1e8'; b.globalAlpha = .55; b.font = `800 ${Math.round(Hh * .042)}px "Bricolage Grotesque",sans-serif`; b.textBaseline = 'middle'; for (let x = -40; x < W; x += Hh * .84) b.fillText('some points you get to play again', x, wy - Hh * .065); b.globalAlpha = 1;
    b.fillStyle = c('--pl-hedge2') || '#8c9a85'; b.fillRect(0, wy, W, Hh);
    const poly = (p, f) => { b.fillStyle = f; b.beginPath(); p.forEach(([x, z], i) => b[i ? 'lineTo' : 'moveTo'](X(x, z), Y(0, z))); b.fill(); };
    const cl = b.createLinearGradient(0, wy, 0, Hh); cl.addColorStop(0, c('--pl-court')); cl.addColorStop(1, c('--pl-court2')); poly([[-1.12, 1.06], [1.12, 1.06], [1.12, -.3], [-1.12, -.3]], cl);
    b.strokeStyle = '#fff4ee'; b.lineCap = 'round'; const ln = (a, e, w) => { b.lineWidth = w; b.beginPath(); b.moveTo(X(a[0], a[1]), Y(0, a[1])); b.lineTo(X(e[0], e[1]), Y(0, e[1])); b.stroke(); };
    b.globalAlpha = .9; ln([-1, 1], [1, 1], 3); ln([-1, 1], [-1, -.1], 5); ln([1, 1], [1, -.1], 5); ln([-.78, 1], [-.78, -.1], 4); ln([.78, 1], [.78, -.1], 4); ln([-.78, .76], [.78, .76], 3); ln([-.78, .25], [.78, .25], 4); ln([0, .76], [0, .25], 3.5); b.globalAlpha = 1;
    const gr = new Image(); gr.onload = () => { b.globalCompositeOperation = 'overlay'; b.fillStyle = b.createPattern(gr, 'repeat'); b.fillRect(0, wy, W, Hh); b.globalCompositeOperation = 'source-over'; draw(); }; gr.src = IMG + 'grain.png';
  }
  /* ball paths: out to the machine it stays in the air, back to you it bounces once */
  const fly = (x0, x1, out, D) => { ball = { x0, x1, out, D, u: 0, h0: .32, done: false }; };
  function pos(b){ const u = b.u, x = b.x0 + (b.x1 - b.x0) * u, z = b.out ? u * .66 : .66 * (1 - u); let y;
    if (b.out) y = .32 + .1 * u + .34 * 4 * u * (1 - u); else { const k = .68; if (u < k) { const v = u / k; y = .42 * (1 - v) + .2 * 4 * v * (1 - v) * (1 - v * .4); } else { const v = (u - k) / (1 - k); y = .32 * v + .12 * 4 * v * (1 - v); } } return { x, y: Math.max(0, y), z }; }
  const names = ['love', '15', '30', '40'];
  function scoreNames(){ const [a, b] = pts; if (a >= 3 && b >= 3) return a === b ? ['40', '40'] : a > b ? ['adv', '40'] : ['40', 'adv']; return [names[a], names[b]]; }
  function board(){ const [a, b] = scoreNames(); sb.innerHTML = `<div class="sv"><i></i>you<b>${a}</b></div><div><i></i>machine<b>${b}</b></div>`; }
  function shout(t, ms = .6){ flash.textContent = t; gsap.killTweensOf(flash); gsap.timeline().fromTo(flash, { opacity: 0, scale: 1.6, rotate: -7 }, { opacity: 1, scale: 1, rotate: -4, duration: .28, ease: 'back.out(2.2)' }).to(flash, { opacity: 0, duration: .25 }, '+=' + ms); }
  const say = html => { msg.innerHTML = html; msg.classList.add('on'); tv.classList.remove('live'); }, hush = () => msg.classList.remove('on');
  const act = (k, f) => { const b = msg.querySelector(`[data-${k}]`); if (b) b.onclick = f; };

  function idle(){ mode = 'idle'; pts = [0, 0]; asked.clear(); board(); say(`<h3>Your serve.</h3><p>${matchMedia('(pointer:coarse)').matches ? 'Slide your finger to move the racket.' : 'Move your mouse to move the racket.'} Get the ball past the machine.</p><div class="row"><button class="btn dark" data-go>serve</button></div>`); act('go', serve); }
  function serve(){ hush(); tv.classList.add('live'); touchy(); rally = 0; trail = []; mode = 'rally'; swing = 1; pock(.35); const t = (me > 0 ? -1 : 1) * rnd(.1, .45); sWant = t; fly(me, t, true, .95); run(); if (!matchMedia('(pointer:coarse)').matches) cv.focus({ preventScroll: true }); }
  function hitBack(){   // you hit it
    const off = ball.x1 - me, side = clamp(off * 2.1 + pv * .05 + rnd(-.16, .16) - ball.x1 * .35, -.86, .86); rally++; swing = 1; buzz(10); pock(.4, 460); puff(ball.x1, .0, 7);
    const D = Math.max(.62, .96 - rally * .035); fly(ball.x1, side, true, D); sWant = clamp(side, -.8, .8);
  }
  function machine(){   // can it reach? the longer the rally, the slower it gets
    const reach = .3 - Math.min(.25, rally * .034), miss = Math.abs(ball.x1 - sx) > reach && rally > 0;
    if (miss) { const b = ball; ball = { ...b, gone: true, t: 0 }; return point(0); }
    sSwing = 1; pock(.3, 360); const t = clamp(rnd(-.72, .72) - me * .25, -.74, .74); fly(ball.x1, t, false, Math.max(.78, 1.18 - rally * .035));
  }
  function point(who){ mode = 'over'; tv.classList.remove('live'); touchy();
    if (who === 0) { pts[0]++; board(); const won = pts[0] >= 4 && pts[0] - pts[1] >= 2; shout(won ? 'game!' : rally < 2 ? 'ace!' : 'yours!'); const r = tv.getBoundingClientRect(); petals(r.left + r.width / 2, r.top + r.height * .45, won ? 60 : 22); setTimeout(won ? win : ask, 950); }
    else { shout('out'); setTimeout(lost, 850); } }
  function ask(){ const all = (H.truths || []).map((q, i) => [q, i]); let left = all.filter(([, i]) => !asked.has(i)); if (!left.length) { asked.clear(); left = all; } if (!left.length) return serve();
    const two = left.sort(() => Math.random() - .5).slice(0, 2);
    say(`<h3>Your point. Ask me something.</h3><div class="ask" style="margin-top:12px">${two.map(([q, i]) => `<button class="btn" data-q="${i}">${esc(q.ask)}</button>`).join('')}</div>`);
    msg.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = H.truths[+b.dataset.q]; asked.add(+b.dataset.q); sSwing = .6; run(); const isLet = /^let\.?$/i.test(q.say);
      say(`<p style="margin:0">${esc(q.ask)}</p><div class="said">“${esc(q.say)}”</div>${isLet ? '<p class="ch">so you play the point again</p>' : ''}<div class="row"><button class="btn dark" data-go>${isLet ? 'replay the point' : 'next point'}</button></div>`);
      gsap.from(msg.querySelector('.said'), { scale: .5, opacity: 0, duration: .5, ease: 'back.out(2)' });
      act('go', () => { if (isLet) { pts[0] = Math.max(0, pts[0] - 1); board(); } serve(); }); }); }
  function lost(){ say(`<h3>Point, machine.</h3><p>It never gets tired. You get to call lets, though.</p><div class="row"><button class="btn dark" data-let>call it a let</button><button class="btn ghost" data-give>let it have the point</button></div>`);
    act('let', () => { shout('let!', .4); serve(); });
    act('give', () => { pts[1]++; board(); if (pts[1] >= 4 && pts[1] - pts[0] >= 2) { say(`<h3>Game, machine.</h3><div class="said">“Beep.”</div><p class="ch">its whole victory speech</p><div class="row"><button class="btn dark" data-go>call it a let</button></div>`); act('go', idle); } else serve(); }); }
  function win(){ const q = H.lastQuestion || {}; say(`<h3>Game, you. My turn to ask.</h3><div class="said">“${esc(q.ask)}”</div><div class="row"><button class="btn" data-yes>yes</button><button class="btn dark" data-let>let</button></div>`);
    const fin = big => { say(`<div class="said">${esc(big)}</div><div class="row"><button class="btn dark" data-read>read the first page</button><button class="btn" data-go>play again</button></div>`); act('read', () => openBook(BOOK.id, 'sample')); act('go', idle); };
    act('yes', () => fin(q.yes)); act('let', () => fin(q.let)); }

  function puff(x, z, n){ for (let i = 0; i < n; i++) dust.push({ x: X(x, z), y: Y(.02, z), vx: rnd(-2.2, 2.2), vy: rnd(-2.6, -.4), r: rnd(2, 6), a: .7 }); }
  function run(){ if (!raf && on) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function step(t){ raf = 0; const dt = Math.min(.034, (t - last) / 1000); last = t;
    if (keys) want = clamp(want + keys * dt * 2.6, -.95, .95);
    const old = me; me += (want - me) * Math.min(1, dt * 20); pv = pv * .7 + (me - old) / Math.max(dt, .001) * .3;
    sx += clamp(sWant - sx, -dt * (1.05 - Math.min(.8, rally * .05)), dt * (1.05 - Math.min(.8, rally * .05))); swing *= Math.pow(.002, dt); sSwing *= Math.pow(.01, dt);
    if (ball) { const pu = ball.u; ball.u += dt / ball.D; const p = pos(ball); if (!ball.gone) { trail.push(p); if (trail.length > 11) trail.shift(); } else trail.shift();
      if (!ball.out && pu < .68 && ball.u >= .68) { puff(p.x, p.z, 9); pock(.16, 240); }
      if (mode === 'rally' && ball.u >= 1) { if (ball.out) machine(); else if (Math.abs(ball.x1 - me) < (phone() ? .36 : .31)) hitBack(); else { ball.gone = true; point(1); } }
      if (ball && ball.u > 1.5) ball = null; }
    dust = dust.filter(d => { d.x += d.vx; d.y += d.vy; d.vy += .09; d.a -= dt * 1.6; return d.a > 0; });
    draw(); if (on && (mode === 'rally' || ball || dust.length || swing > .02 || sSwing > .02 || Math.abs(want - me) > .002)) raf = requestAnimationFrame(step); }
  function drawBall(p){ const s = sc(Math.max(-.45, p.z)), r = Hh * .036 * s; g.fillStyle = 'rgba(60,20,30,.34)'; g.beginPath(); g.ellipse(X(p.x, p.z), Y(0, p.z), r * 1.1, r * .38, 0, 0, 7); g.fill();
    trail.forEach((q, i) => { g.globalAlpha = i / trail.length * .3; g.fillStyle = '#eef4a8'; g.beginPath(); g.arc(X(q.x, q.z), Y(q.y, q.z), Hh * .034 * sc(q.z) * (i / trail.length), 0, 7); g.fill(); }); g.globalAlpha = 1;
    if (I.ball.complete) { g.save(); g.translate(X(p.x, p.z), Y(p.y, p.z)); g.rotate(ball.u * 9); g.drawImage(I.ball, -r, -r, r * 2, r * 2); g.restore(); } }
  function draw(){ if (!W || !bg) return; g.drawImage(bg, 0, 0, W, Hh);
    const p = ball && pos(ball), far = p && p.z > .5; if (far && ball.gone) drawBall(p);
    // the ball machine, rolling along behind the net. Its eyes stay on the ball
    if (I.mc.complete && I.mc.width) { const h = Hh * .47, w = h * I.mc.width / I.mc.height, bx = X(sx, .6), by = Hh * .735, sad = ball && ball.gone && ball.out; g.fillStyle = 'rgba(40,14,22,.3)'; g.beginPath(); g.ellipse(bx, by - h * .012, w * .5, Hh * .018, 0, 0, 7); g.fill();
      g.save(); g.translate(bx, by); g.rotate((sWant - sx) * .16 + (sad ? .09 : 0)); g.scale(1 + sSwing * .13, 1 - sSwing * .13); g.drawImage(I.mc, -w / 2, -h, w, h);
      const ex = p ? clamp((X(p.x, p.z) - bx) / (w * .9), -1, 1) : 0, ey = sad ? 1 : p ? clamp((Y(p.y, p.z) - (by - h * .5)) / (h * .6), -1, 1) : .2; g.fillStyle = '#3a2b2f'; [-.132, .132].forEach(k => { g.beginPath(); g.arc(w * k + ex * w * .03, -h * .504 + ey * h * .023, w * .037, 0, 7); g.fill(); }); g.restore(); }
    if (far && !ball.gone) drawBall(p);
    // net
    const nz = .5, top = Y(.2, nz), bot = Y(0, nz), L = X(-1.25, nz), R = X(1.25, nz); g.save(); g.fillStyle = 'rgba(47,20,28,.5)'; g.fillRect(L, top, R - L, bot - top); g.strokeStyle = 'rgba(255,240,236,.34)'; g.lineWidth = 1; g.beginPath(); for (let x = L; x < R; x += 9) { g.moveTo(x, top); g.lineTo(x, bot); } for (let y = top; y < bot; y += 9) { g.moveTo(L, y); g.lineTo(R, y); } g.stroke(); g.fillStyle = '#fffaf7'; g.fillRect(L, top - 5, R - L, 11); g.fillRect(W / 2 - 5, top, 10, bot - top); g.restore();
    if (p && !far) drawBall(p);
    dust.forEach(d => { g.globalAlpha = d.a * .7; g.fillStyle = '#ffd9d3'; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    // your racket
    if (I.rk.complete && I.rk.width) { const mine = Racket && Racket.out.width > 400 ? Racket.out : I.rk, w = Math.max(84, hw() * .5), h = w * I.rk.height / I.rk.width; g.save(); g.translate(X(me, 0), Y(.3, 0)); g.rotate(clamp(pv * .07, -.5, .5) + me * .3 + swing * .5); const k = 1 - swing * .16; g.scale(k, k); g.globalAlpha = .96; g.drawImage(mine, -w / 2, -h * .29, w, h); g.restore(); } }

  const aim = e => { const r = cv.getBoundingClientRect(); want = clamp((e.clientX - r.left - W / 2) / hw(), -.95, .95); run(); };
  cv.addEventListener('pointermove', e => { aim(e); if (mode === 'rally') touchy(); }); cv.addEventListener('pointerdown', e => { aim(e); if (mode === 'rally') try { cv.setPointerCapture(e.pointerId); } catch {} });
  cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') keys = -1; else if (e.key === 'ArrowRight') keys = 1; else if (e.key === ' ' && mode === 'idle') serve(); else return; e.preventDefault(); run(); }); cv.addEventListener('keyup', () => keys = 0);
  new ResizeObserver(size).observe(tv); new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) run(); }, { threshold: .15 }).observe(tv);
  new MutationObserver(size).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  Object.values(I).forEach(i => i.addEventListener('load', draw)); document.fonts && document.fonts.ready.then(size); idle();
  window._mtGame = { state: () => ({ mode, pts, me, rally, ball: ball && { ...ball } }), aim: x => { want = x; } };   // used by the site's own checks
});

/* ============================================================ 6 · the swipe cards */
part('swipe', () => {
  const deck = $('#plDeck'), T = H.tropes || [], pass = $('#plPass'); let i = 0, yes = [], top = null;
  const art = { rackets: [['racket.webp', 'width:50%;left:6%;top:44%;rotate:-27deg'], ['racket.webp', 'width:50%;right:6%;top:44%;rotate:27deg']], ball: [['ball.webp', 'width:17%;left:7%;bottom:52%;opacity:.28'], ['ball.webp', 'width:25%;left:15%;bottom:36%;opacity:.5'], ['ball.webp', 'width:62%;right:7%;bottom:6%']], keytag: [['keytag.webp', 'width:92%;left:4%;bottom:9%;rotate:-7deg']], badge: [['badge.webp', 'width:88%;left:6%;bottom:8%;rotate:-5deg']] };
  function build(){ i = 0; yes = []; pass.style.visibility = ''; deck.innerHTML = '<div class="pl-res" id="plRes"></div>';
    T.forEach((t, k) => { const a = art[t.art]; const c = make(`<div class="pl-card pl-drag" style="--c:${esc(t.c)};--k:${esc(t.k || '#fffaf7')};z-index:${20 - k}"><h4>${esc(t.t)}</h4><p>${esc(t.p)}</p>${a ? a.map(([f, css]) => `<img src="${IMG + f}" style="${css}" alt="" loading="lazy">`).join('') : `<svg viewBox="0 0 24 24" style="position:absolute;left:12%;bottom:-3%;width:76%;rotate:-9deg;fill:none;stroke:#d98f97;stroke-width:2.2;stroke-linejoin:round" aria-hidden="true"><path d="M12 20C6 16 3 12.6 3 9a4.6 4.6 0 0 1 9-1.5A4.6 4.6 0 0 1 21 9c0 3.6-3 7-9 11z"/></svg>`}<span class="st y">my type</span><span class="st n">not for me</span></div>`); c._t = t; deck.appendChild(c); drag(c); });
    lay(0); }
  const cards = () => [...deck.querySelectorAll('.pl-card:not(.gone)')];
  function lay(d = .5){ const cs = cards(); top = cs[0]; cs.forEach((c, k) => gsap.to(c, { x: 0, y: k * 11, rotate: [0, 3.5, -3, 5, -4][k % 5], scale: 1 - k * .035, duration: d, ease: 'back.out(1.5)' })); if (!cs.length) done(); }
  function drag(c){ let s = null;
    c.addEventListener('pointerdown', e => { if (c !== top) return; touchy(); s = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0 }; c.setPointerCapture(e.pointerId); gsap.killTweensOf(c); });
    c.addEventListener('pointermove', e => { if (!s) return; s.dx = e.clientX - s.x; gsap.set(c, { x: s.dx, y: (e.clientY - s.y) * .35, rotate: s.dx * .07 }); c.querySelector('.y').style.opacity = clamp(s.dx / 80, 0, 1); c.querySelector('.n').style.opacity = clamp(-s.dx / 80, 0, 1); });
    const up = () => { if (!s) return; const v = s.dx / Math.max(60, performance.now() - s.t), f = Math.abs(s.dx) > 95 || Math.abs(v) > .55; const d = s.dx; s = null; if (f) fling(d > 0); else { c.querySelectorAll('.st').forEach(x => x.style.opacity = 0); lay(); } };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); }
  function fling(ok){ const c = top; if (!c) return; top = null; c.classList.add('gone'); c.querySelector(ok ? '.y' : '.n').style.opacity = 1; if (ok) yes.push(c._t.t); pock(.25, ok ? 480 : 240); buzz(8);
    gsap.to(c, { x: (ok ? 1 : -1) * Math.max(520, innerWidth * .7), y: -40, rotate: ok ? 34 : -34, duration: calmFx() ? .01 : .5, ease: 'power2.in', onComplete: () => c.remove() }); setTimeout(lay, 130); }
  function done(){ pass.style.visibility = 'hidden'; const n = yes.length, r = $('#plRes'), pc = Math.round(n / T.length * 100);
    r.innerHTML = `<strong>${pc}%</strong><p>${n === T.length ? `You and ${esc(BOOK.title)} should get a room. There's one bed.` : n ? `You picked ${yes.slice(0, -1).map(esc).join(', ')}${n > 1 ? ' and ' : ''}${esc(yes[n - 1])}. ${esc(BOOK.title)} has all of it.` : 'Nothing? Call a let and try that again.'}</p><div class="row"><button class="btn dark" data-b>see the book</button><button class="btn" data-l>call it a let</button></div>`;
    r.classList.add('on'); r.querySelector('[data-b]').onclick = () => openBook(BOOK.id); r.querySelector('[data-l]').onclick = build; if (!calmFx()) gsap.from(r.children, { y: 26, opacity: 0, stagger: .07, duration: .5, ease: 'back.out(1.6)' });
    const b = r.getBoundingClientRect(); if (n) petals(b.left + b.width / 2, b.top + 120, 30); }
  pass.querySelector('.y').onclick = () => fling(true); pass.querySelector('.n').onclick = () => fling(false); build();
});

/* ============================================================ 6 · reader notes: pick one up and throw it */
part('notes', () => {
  const box = $('#quotes'); let z = 2;
  box.querySelectorAll('.qcard').forEach(c => { let s = null; const tilt = parseFloat(c.style.getPropertyValue('--tilt')) || 0; c.classList.add('pl-drag');
    c.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; touchy(); gsap.killTweensOf(c); s = { x: e.clientX, y: e.clientY, x0: +gsap.getProperty(c, 'x'), y0: +gsap.getProperty(c, 'y'), vx: 0, vy: 0, lx: e.clientX, ly: e.clientY }; c.setPointerCapture(e.pointerId); c.classList.add('held', 'in'); c.style.opacity = 1; c.style.zIndex = ++z; gsap.to(c, { scale: 1.05, duration: .2 }); });
    c.addEventListener('pointermove', e => { if (!s) return; s.vx = s.vx * .6 + (e.clientX - s.lx) * .4; s.vy = s.vy * .6 + (e.clientY - s.ly) * .4; s.lx = e.clientX; s.ly = e.clientY; gsap.set(c, { x: s.x0 + e.clientX - s.x, y: s.y0 + e.clientY - s.y, rotate: clamp(s.vx * 1.1, -16, 16) + tilt }); });
    const up = () => { if (!s) return; const q = s; s = null; c.classList.remove('held'); const b = box.getBoundingClientRect(), r = c.getBoundingClientRect(), cx = +gsap.getProperty(c, 'x'), cy = +gsap.getProperty(c, 'y');
      const tx = clamp(cx + q.vx * 13, cx + b.left - r.left - 30, cx + b.right - r.right + 30), ty = clamp(cy + q.vy * 13, cy + b.top - r.top - 40, cy + b.bottom - r.bottom + 40); gsap.to(c, { x: tx, y: ty, rotate: tilt + clamp(q.vx * 1.4, -14, 14), scale: 1, duration: calmFx() ? 0 : .8, ease: 'power3.out' }); };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); });
  $('#plTidy').onclick = () => box.querySelectorAll('.qcard').forEach((c, i) => gsap.to(c, { x: 0, y: 0, scale: 1, rotate: parseFloat(c.style.getPropertyValue('--tilt')) || 0, duration: calmFx() ? 0 : 1, delay: i * .05, ease: 'elastic.out(1,.65)' }));
});

/* ============================================================ 7 · Mae's player card (home + about), and the letter */
function playerCard(slot){
  const src = imgSrc(S.photo); if (!slot || !src) return;
  const [a, ...b] = S.name.split(' ');
  slot.innerHTML = `<div class="pcardw"><button type="button" class="pcard" aria-label="${esc(S.name)}'s player card. Press to flip it.">
    <div class="pf"><div class="pic"><img src="${esc(src)}" alt="${esc(S.name)}" loading="lazy"><div class="nm"><b>${esc(a)}<br>${esc(b.join(' '))}</b><img src="${IMG}badge.webp" alt="Deuce Series" width="320" height="246"></div><div class="foil"></div><div class="glare"></div></div></div>
    <div class="pb2"><h3>player file</h3><dl>${(H.card || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></button><span class="tapme">tap to flip, drag to spin</span></div>`;
  const c = slot.querySelector('.pcard'), st = { r: 0, tx: 0, ty: 0 }; let s = null, flat = true;
  const draw = () => { c.style.transform = `rotateX(${st.tx}deg) rotateY(${st.r + st.ty}deg)`; };
  const turn = r => gsap.to(st, { r, duration: calmFx() ? 0 : 1.1, ease: 'elastic.out(1,.7)', onUpdate: draw });
  const shine = e => { const b = c.parentElement.getBoundingClientRect(), x = clamp((e.clientX - b.left) / b.width, 0, 1), y = clamp((e.clientY - b.top) / b.height, 0, 1); c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%'); return [x, y]; };
  c.addEventListener('pointermove', e => { const [x, y] = shine(e); c.style.setProperty('--fo', .42); if (s) { const d = e.clientX - s.x; s.x = e.clientX; s.v = d; s.far += Math.abs(d); st.r += d * .75; draw(); touchy(); } else if (e.pointerType === 'mouse' && !calmFx()) gsap.to(st, { tx: (.5 - y) * 22, ty: (x - .5) * 26, duration: .4, onUpdate: draw, overwrite: 'auto' }); });
  c.addEventListener('pointerleave', () => { c.style.setProperty('--fo', .1); gsap.to(st, { tx: 0, ty: 0, duration: .9, ease: 'elastic.out(1,.5)', onUpdate: draw }); });
  c.addEventListener('pointerdown', e => { s = { x: e.clientX, v: 0, far: 0 }; gsap.killTweensOf(st); c.setPointerCapture(e.pointerId); });
  const up = () => { if (!s) return; const q = s; s = null; if (q.far >= 6) turn(Math.round((st.r + q.v * 9) / 180) * 180); else flat = q.far < 6; c._drag = q.far >= 6; };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('click', () => { if (c._drag) { c._drag = false; return; } pock(.18, 360); turn((Math.round(st.r / 180) + 1) * 180); });
}
part('card', () => { playerCard($('#plCard')); playerCard($('.about .pwrap')); $('#plAbout').textContent = H.about || S.bio[0]; });
part('letter', () => {
  const env = $('#plEnv'), f = $('#plForm'); $('#plMag').textContent = H.letter || '';
  const open = () => { env.classList.add('open'); pock(.2, 520); }; env.querySelector('.seal').onclick = open; env.querySelector('.fl1').onclick = open; f.addEventListener('focusin', () => env.classList.add('open'));
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => env.classList.add('open'), calmFx() ? 0 : 1400); } }, { threshold: .7 }).observe(env);
  f.addEventListener('submit', async e => { e.preventDefault(); if (f.website.value) return; const em = f.em.value.trim(), b = f.querySelector('button'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em)) { toast('that email looks a little off 𖹭'); return f.em.focus(); }
    b.disabled = true; try { if (window.mtSubscribe) await window.mtSubscribe(em, '', 'home letter'); else subscribe(em, b); } catch (x) { toast(x.message); } b.disabled = false; });
});

/* ============================================================ 8 · everywhere: jump box, magnetic buttons, leaning cards, page strips */
part('jump', () => {
  const pal = make(`<div class="pl-pal" role="dialog" aria-modal="true" aria-label="jump to anything"><div><input type="text" placeholder="where to?" aria-label="where to?" autocomplete="off" spellcheck="false"><ul></ul></div></div>`); document.body.appendChild(pal);
  const inp = pal.querySelector('input'), ul = pal.querySelector('ul'), to = h => () => { location.hash = h; }, at = id => () => { if (current !== 'home') location.hash = 'home'; setTimeout(() => $(id).scrollIntoView({ behavior: 'smooth' }), 80); };
  const theme = t => () => $(`#themer [data-t=${t}]`).click();
  const A = [['play Truth or Let', 'beat the ball machine', at('#truthorlet')], ['paint a racket', 'then play with it', at('#racket')], ['read the first page', 'chapter one', () => openBook(BOOK.id, 'sample')], ['get the book', 'Kindle or paperback', () => openBook(BOOK.id, 'buy')], ['call it a let', 'rewind the court', () => { at('#court')(); setTimeout(() => Court && Court.rewind(), 700); }], ['serve a ball', '', () => { at('#court')(); setTimeout(() => { for (let i = 0; i < 4; i++) setTimeout(() => Court.serve(), i * 160); }, 700); }],
    ['about Mae', 'page', to('about')], ['the book and the shop', 'page', to('books')], ['events and letters', 'page', to('events')], ['community', 'page', to('community')], ['secret shelf', 'page', to('bonus')], ['newsletter', 'page', to('newsletter')], ['write to Mae', 'page', to('contact')],
    ['play on clay', 'pink, bouncy', theme('t-candy')], ['play on grass', 'sage, low bounce', theme('t-sage')], ['play at night', 'lights on', theme('t-night')]];
  let list = A, k = 0, prev;
  const draw = () => { const q = inp.value.trim().toLowerCase(); list = A.filter(a => (a[0] + ' ' + a[1]).toLowerCase().includes(q)); k = clamp(k, 0, Math.max(0, list.length - 1)); ul.innerHTML = list.map((a, i) => `<li class="${i === k ? 'on' : ''}"><button type="button" data-i="${i}">${esc(a[0])}<small>${esc(a[1])}</small></button></li>`).join('') || '<li><button type="button" disabled>nothing by that name. Try “let”.</button></li>'; };
  const open = () => { prev = document.activeElement; k = 0; inp.value = ''; draw(); pal.classList.add('on'); setTimeout(() => inp.focus(), 60); }, shut = () => { pal.classList.remove('on'); prev && prev.focus && prev.focus({ preventScroll: true }); }, pick = i => { const a = list[i]; if (a) { shut(); a[2](); } };
  $('#plK').onclick = open; inp.oninput = () => { k = 0; draw(); }; pal.addEventListener('click', e => { if (e.target === pal) return shut(); const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); });
  addEventListener('keydown', e => { const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); pal.classList.contains('on') ? shut() : open(); return; }
    if (!pal.classList.contains('on')) return; if (e.key === 'Escape') shut(); else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % Math.max(1, list.length); draw(); ul.querySelector('.on')?.scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter') { e.preventDefault(); pick(k); } });
});
part('everywhere', () => {
  let foldNow = () => {};
  const mark = () => { document.body.dataset.page = current; foldNow(); const home = current === 'home'; requestAnimationFrame(() => { ScrollTrigger.refresh(); if (home && Court && !Court.size()) Court.begin(); }); };
  const go0 = window.go; window.go = v => { go0(v); mark(); }; mark();
  addEventListener('load', () => ScrollTrigger.refresh());
  const label = { 't-candy': 'clay court: everything bounces', 't-sage': 'grass court: low and skiddy', 't-night': 'night match: lights on' };
  document.querySelectorAll('#themer [data-t]').forEach(b => { b.title = label[b.dataset.t]; b.setAttribute('aria-label', label[b.dataset.t]); b.textContent = ''; b.addEventListener('click', () => toast(label[b.dataset.t])); });
  // the three little courts fold into one once you scroll, so they never sit on top of anything
  const th = $('#themer'); let openUntil = 0; const fold = () => th.classList.toggle('mini', performance.now() > openUntil && (scrollY > innerHeight * .5 || current !== 'home'));
  th.addEventListener('click', e => { if (th.classList.contains('mini')) { e.stopPropagation(); e.preventDefault(); openUntil = performance.now() + 6000; fold(); setTimeout(fold, 6100); } }, true);
  addEventListener('scroll', fold, { passive: true }); foldNow = fold; fold();
  // and on a phone it steps aside while there is something to play with underneath it
  const under = new Set(), io = new IntersectionObserver(es => { es.forEach(e => under[e.isIntersecting ? 'add' : 'delete'](e.target)); th.classList.toggle('away', under.size > 0); }, { rootMargin: '-82% 0px 0px 0px' }); ['#racket', '#truthorlet', '#plEnv'].forEach(q => io.observe($(q)));
  $('#plAgain').onclick = () => { if (current !== 'home') location.hash = 'home'; scrollTo({ top: 0, behavior: calmFx() ? 'auto' : 'smooth' }); setTimeout(() => Court && Court.rewind(), 900); };
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  // buttons lean toward the mouse, cards tip with it
  const pull = '.btn,.pl-let,.pl-k,.soc3d,.pl-pass button'; let cur = null;
  document.addEventListener('pointermove', e => { if (calmFx()) return; const b = e.target.closest?.(pull);
    if (cur && cur !== b) { const c = cur; cur = null; gsap.to(c, { '--gx': '0px', '--gy': '0px', duration: .6, ease: 'elastic.out(1,.4)' }); }
    if (b) { cur = b; const r = b.getBoundingClientRect(); b.style.translate = 'var(--gx,0px) var(--gy,0px)'; gsap.to(b, { '--gx': clamp((e.clientX - r.left - r.width / 2) * .22, -12, 12) + 'px', '--gy': clamp((e.clientY - r.top - r.height / 2) * .28, -9, 9) + 'px', duration: .25, overwrite: 'auto' }); }
    const t = e.target.closest?.('.solo,.brewing,.two>.card,.contact>.card,.news,.mt-row>*'); if (t) { t.classList.add('tilt'); const r = t.getBoundingClientRect(); t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 4 + 'deg'); t.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 4 + 'deg'); } }, { passive: true });
  document.addEventListener('pointerout', e => { const t = e.target.closest?.('.tilt'); if (t && !t.contains(e.relatedTarget)) { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); } });
});
})();
