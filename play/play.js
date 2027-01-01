/* 𖹭 MAE TAO · everything you can play with
   Physics by matter-js (MIT), icons by Lucide (ISC). The look is all CSS, in play.css.
   Uses the site's own helpers from index.html: S, $, esc, imgSrc, featured, openBook, petals, toast, calmFx, purr, logo. */
(() => {
'use strict';
const M = window.Matter;
const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t, a, b) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const playing = () => { window.mtPlaying = Date.now(); };   // tells the newsletter pop-up to wait
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  book: '<path d="M12 5v16"/><path d="M20 19a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4a5 5 0 0 0-4 2 5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  cal: '<path d="M12.127 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5.125"/><path d="M14.62 17.8A2.25 2.25 0 1 1 18 14.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z"/><path d="M16 2v3"/><path d="M3 9h18"/><path d="M8 2v3"/>',
  chat: '<path d="M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1"/>',
  lock: '<circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
  heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  scroll: '<path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
  bag: '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>',
  disc: '<circle cx="12" cy="12" r="10"/><path d="M6 12c0-1.7.7-3.2 1.8-4.2"/><circle cx="12" cy="12" r="2"/><path d="M18 12c0 1.7-.7 3.2-1.8 4.2"/>',
  film: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/>',
  bed: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
  flag: '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
  palette: '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/>',
  vol: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
  mute: '<path d="M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"/><path d="m16.5 14.5 5-5"/><path d="m16.5 9.5 5 5"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>',
  spark: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/>',
  play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
  pause: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>'
};

/* ------------------------------------------------ sounds: all made on the spot, no files */
const Snd = (() => {
  let c, last = 0;
  const on = () => { try { return localStorage.getItem('mt.sound') !== '0'; } catch { return true; } };
  addEventListener('pointerdown', () => { try { c = c || new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); } catch {} }, { capture: true, passive: true });
  const ok = () => c && c.state === 'running' && on() && !calmFx();
  const tone = (f0, f1, dur, vol, type = 'sine', at = 0) => { if (!ok()) return; const t = c.currentTime + .005 + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .6);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02); };
  const puff = (dur, vol, freq) => { if (!ok()) return; const n = c.sampleRate * dur | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start(); };
  const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
  return { on,
    pock(v = 1) { const n = performance.now(); if (n - last < 45) return; last = n; tone(430, 165, .13, .32 * clamp(v, .1, 1)); },
    note(i) { const f = scale[i % scale.length]; tone(f, f, .5, .13, 'triangle'); tone(f * 2, f * 2, .25, .04); },
    thump(v = 1) { puff(.2, .5 * clamp(v, .15, 1), 480); tone(120, 60, .15, .18 * v); },
    tick() { tone(1500, 900, .06, .12, 'square'); puff(.08, .2, 3000); },
    win() { [0, 2, 4, 5].forEach((n, i) => setTimeout(() => this.note(n), i * 95)); } };
})();

/* a small physics stage shared by the court and the pillow wall */
function stage(box, { gravity = 1, onHit, onStep } = {}) {
  const eng = M.Engine.create({ enableSleeping: true }); eng.gravity.y = gravity;
  const items = new Set(); let raf = 0, last = 0, acc = 0, visible = false, drag = null;
  const STEP = 1000 / 60;
  const draw = () => items.forEach(b => { b.node.style.transform = `translate3d(${(b.position.x - b.w / 2).toFixed(1)}px,${(b.position.y - b.h / 2).toFixed(1)}px,0) rotate(${b.angle.toFixed(3)}rad) scale(${b.sc || 1})`; });
  const loop = t => {
    raf = 0; if (!visible) return;
    acc = Math.min(acc + Math.min(50, t - (last || t)), 50); last = t;
    while (acc >= STEP) { M.Engine.update(eng, STEP); acc -= STEP; onStep && onStep(); }
    draw();
    if (drag || [...items].some(b => !b.isSleeping && !b.isStatic)) raf = requestAnimationFrame(loop); else last = 0;
  };
  const wake = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; visible ? wake() : (cancelAnimationFrame(raf), raf = 0); }).observe(box);
  M.Events.on(eng, 'collisionStart', e => e.pairs.forEach(p => onHit && onHit(p.bodyA, p.bodyB, p)));
  const at = e => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const api = {
    eng, items, wake, at, draw,
    add(node, body, w, h) { Object.assign(body, { node, w, h }); node.style.width = w + 'px'; node.style.height = h + 'px'; items.add(body); M.Composite.add(eng.world, body); wake(); return body; },
    remove(b) { items.delete(b); M.Composite.remove(eng.world, b); b.node.remove(); },
    wakeAll() { items.forEach(b => M.Sleeping.set(b, false)); wake(); },
    settle(n = 260) { for (let i = 0; i < n; i++) { M.Engine.update(eng, STEP); onStep && onStep(); } draw(); },
    // grab it, drag it, let go to throw it. a quick press without moving counts as a tap
    grab(b, { tap, toss, start } = {}) {
      b.node.addEventListener('pointerdown', e => {
        if (e.button) return; e.stopPropagation(); playing();
        const p = at(e), t0 = performance.now(), x0 = e.clientX, y0 = e.clientY; let moved = false;
        try { b.node.setPointerCapture(e.pointerId); } catch {}
        M.Sleeping.set(b, false); start && start(b);
        const c = M.Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: .16, damping: .12, length: 0 });
        drag = c; let linked = false;
        const mv = ev => { if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) { moved = true; M.Composite.add(eng.world, c); linked = true; } const q = at(ev); c.pointA.x = q.x; c.pointA.y = q.y; M.Sleeping.set(b, false); wake(); };
        const up = ev => {
          b.node.removeEventListener('pointermove', mv); b.node.removeEventListener('pointerup', up); b.node.removeEventListener('pointercancel', up); drag = null;
          if (linked) { M.Composite.remove(eng.world, c); const v = b.velocity, s = Math.hypot(v.x, v.y); if (s > 26) M.Body.setVelocity(b, { x: v.x * 26 / s, y: v.y * 26 / s }); toss && toss(b, s); }
          else if (ev.type === 'pointerup' && performance.now() - t0 < 500) tap && tap(b, at(ev));
          playing(); wake();
        };
        b.node.addEventListener('pointermove', mv); b.node.addEventListener('pointerup', up); b.node.addEventListener('pointercancel', up); wake();
      });
    }
  };
  return api;
}

/* ------------------------------------------------ the court */
const Court = (() => {
  const cc = $('#court'); if (!cc || !M) return null;
  const toys = cc.appendChild(el('div', 'cc-toys')), h1 = $('.cc-h1'), b = featured();
  let st, W = 0, H = 0, floorY = 0, statics = [], chars = [], balls = [], stickers = [], book;
  const LETTER = 2, FLOOR = 4, STUFF = 1;

  // split the headline into letters that can be hit (screen readers still get the plain sentence)
  h1.setAttribute('aria-label', h1.textContent.replace('𖹭', '').replace(/\s+/g, ' ').trim());
  ['.l1', '.js-name'].forEach(q => { const n = h1.querySelector(q); n.setAttribute('aria-hidden', 'true'); n.innerHTML = [...n.textContent].map(c => c === ' ' ? ' ' : `<span class="ch">${esc(c)}</span>`).join(''); });
  chars = [...h1.querySelectorAll('.ch'), h1.querySelector('.ast')];

  /* the book: six sides, drag to spin */
  const bk = $('#ccBook'); let ry = 30, rx = -5, vy = 0, spin = 0, hold = false;
  (() => {
    const im = u => imgSrc(u) ? `style="background-image:url('${esc(imgSrc(u))}')"` : '';
    bk.innerHTML = `<div class="ob"><i class="of" ${im(b.cover)}></i><i class="ok" ${im(b.back || b.cover)}></i><i class="os" ${im(b.spine)}></i><i class="oe"></i><i class="ot"></i><i class="ou"></i></div><span class="say" aria-hidden="true">${fine ? 'drag to spin me' : 'swipe to spin me'}<svg viewBox="0 0 46 30"><path d="M3 5c8 16 20 20 38 16"/><path d="m33 13 9 8-10 6"/></svg></span>`;
    bk.tabIndex = 0; bk.setAttribute('role', 'button'); bk.setAttribute('aria-label', `${b.title}: open the book. Arrow keys spin it.`);
    const set = () => { bk.style.setProperty('--ry', ry.toFixed(2) + 'deg'); bk.style.setProperty('--rx', rx.toFixed(2) + 'deg'); bk.style.setProperty('--sh', (((-ry * 1.4 + 80) % 360 + 360) % 360).toFixed(1)); };
    const tick = () => { spin = 0; if (hold) return;
      const home = Math.round((ry - 30) / 360) * 360 + 30;
      vy *= .955; if (Math.abs(vy) < 3) vy += (home - ry) * .012; ry += vy; rx += (-5 - rx) * .08;
      if (Math.abs(vy) < .03 && Math.abs(home - ry) < .1) { ry = home; vy = 0; set(); return; }
      set(); spin = requestAnimationFrame(tick); };
    const kick = v => { vy += v; if (calmFx()) { ry += v * 8; vy = 0; set(); return; } if (!spin) spin = requestAnimationFrame(tick); };
    bk.kick = kick; set();
    bk.onpointerdown = e => { if (e.button) return; playing(); hold = true; let x = e.clientX, y = e.clientY, far = 0; vy = 0; try { bk.setPointerCapture(e.pointerId); } catch {}
      const mv = ev => { const dx = ev.clientX - x, dy = ev.clientY - y; x = ev.clientX; y = ev.clientY; far += Math.abs(dx) + Math.abs(dy); if (far > 6) bk.classList.add('touched'); vy = dx * .55; ry += dx * .55; rx = clamp(rx - dy * .22, -28, 24); set(); };
      const up = ev => { hold = false; bk.onpointermove = bk.onpointerup = bk.onpointercancel = null; if (far < 6 && ev.type === 'pointerup') { petals(ev.clientX, ev.clientY, 14); openBook(b.id, 'about'); return; } kick(0); };
      bk.onpointermove = mv; bk.onpointerup = up; bk.onpointercancel = up; };
    bk.onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); bk.classList.add('touched'); kick(e.key === 'ArrowLeft' ? -14 : 14); } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBook(b.id, 'about'); } };
  })();

  /* scoreboard: hit a letter or the book and the point is yours. miss and it's Mae's */
  const board = cc.appendChild(el('div', 'cc-board', `<span class="srv">you</span><b data-s="0">0</b><span>${esc(S.name.split(' ')[0])}</span><b data-s="1">0</b>`));
  board.setAttribute('role', 'status'); board.setAttribute('aria-label', 'score');
  const say = cc.appendChild(el('div', 'cc-say', `${fine ? 'click' : 'tap'} anywhere to serve 𖹭`)); say.setAttribute('aria-hidden', 'true');
  let pts = [0, 0]; const cells = board.querySelectorAll('b');
  const label = () => { const [x, y] = pts; if (x >= 3 && y >= 3) return x === y ? ['deuce', 'deuce'] : x > y ? ['adv', '40'] : ['40', 'adv']; return [x, y].map(n => ['0', '15', '30', '40'][Math.min(n, 3)]); };
  const show = () => label().forEach((t, i) => { if (cells[i].textContent !== t) { cells[i].textContent = t; cells[i].classList.remove('flp'); void cells[i].offsetWidth; cells[i].classList.add('flp'); } });
  const quip = t => { say.style.opacity = 0; setTimeout(() => { say.textContent = t; say.style.opacity = 1; }, 220); };
  function point(who) {
    pts[who]++; const [x, y] = pts;
    if (Math.max(x, y) >= 4 && Math.abs(x - y) >= 2) {
      cells[0].textContent = who ? '40' : 'game'; cells[1].textContent = who ? 'game' : '40'; cells[who].classList.add('flp');
      if (who) quip('game, Mae. rematch?'); else { quip('game, you. I demand a rematch'); Snd.win(); const r = cc.getBoundingClientRect(); petals(r.left + r.width / 2, r.top + r.height * .5, 60); chars.forEach((c, i) => setTimeout(() => bump(c, i, 0), i * 45)); }
      pts = [0, 0]; setTimeout(show, 2600); return;
    }
    show(); if (x === y && x >= 3) quip('deuce. of course it is'); else if (x + y === 1) quip(who ? 'my point. aim for the letters' : 'your point 𖹭 keep going');
  }

  function bump(c, i, dx) {
    if (calmFx()) return;
    const r = (Math.random() * 14 + 6) * (dx < 0 ? -1 : 1);
    c.animate([{ transform: 'none', color: 'inherit' }, { transform: `translate(${dx * 1.4}px,-20px) rotate(${r}deg) scale(1.12,.9)`, color: 'var(--hi2)', offset: .16 }, { transform: `translateY(6px) rotate(${-r * .5}deg) scale(.94,1.07)`, offset: .42 }, { transform: 'translateY(-3px)', offset: .68 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
  }
  const pow = (x, y, t) => { const n = toys.appendChild(el('span', 'pow', esc(t))); n.style.left = x - 20 + 'px'; n.style.top = y - 30 + 'px'; setTimeout(() => n.remove(), 900); };

  function onHit(A, B) {
    const ball = A.ball ? A : B.ball ? B : null, o = ball === A ? B : A; if (!ball) { const v = Math.max(A.speed, B.speed); if (v > 5) Snd.pock(v / 26); return; }
    const v = ball.speed;
    if (o.ch != null) { if (v > 2) { bump(chars[o.ch], o.ch, ball.velocity.x); Snd.note(o.ch); } score(ball, 0); }
    else if (o.isBook) { if (v > 2) { bk.kick(clamp(ball.velocity.x, -14, 14) * 1.3 || 8); Snd.pock(v / 14); } score(ball, 0); }
    else { if (v > 2.5) Snd.pock(v / 18); if (o.isFloor) score(ball, 1); }
  }
  function score(ball, who) { if (!ball.live) return; ball.live = false; if (!who) pow(ball.position.x, ball.position.y, ['ace!', 'pock!', 'ooh', 'yes!'][Math.random() * 4 | 0]); point(who); }

  /* static shapes: floor, walls, every letter, the book */
  function measure() {
    const r = cc.getBoundingClientRect(); W = r.width; H = r.height; floorY = H - (W < 900 ? 22 : 30);
    M.Composite.remove(st.eng.world, statics); statics = [];
    const S0 = (x, y, w, h, o = {}) => { const { angle = 0, ...rest } = o; const bd = M.Bodies.rectangle(x, y, w, h, { isStatic: true, restitution: .6, friction: .6, ...rest }); if (angle) M.Body.setAngle(bd, angle); statics.push(bd); return bd; };
    S0(W / 2, floorY + 60, W * 3, 120, { isFloor: true, collisionFilter: { category: FLOOR } });
    S0(-40, H / 2, 80, H * 4); S0(W + 40, H / 2, 80, H * 4);
    chars.forEach((c, i) => { const q = c.getBoundingClientRect(), fs = parseFloat(getComputedStyle(c).fontSize); if (!q.width) return;
      const cap = /[a-z,']/.test(c.textContent) && !/[hlitdbfk]/.test(c.textContent) ? .53 : .72, hh = fs * cap, base = q.top - r.top + q.height * .5 + fs * .31;   // rough ink box of the letter
      S0(q.left - r.left + q.width / 2, base - hh / 2, Math.max(8, q.width * .84), hh, { ch: i, restitution: .78, collisionFilter: { category: LETTER } }); });
    const q = bk.getBoundingClientRect(); if (q.width) book = S0(q.left - r.left + q.width / 2, q.top - r.top + q.height / 2, q.width * .9, q.height, { isBook: true, restitution: .7, collisionFilter: { category: LETTER } });
    if (q.width && W >= 900) { const h = q.height * .5, x = q.left - r.left + q.width / 2, w = q.width * .62, t = M.Bodies.fromVertices(x, floorY - h / 3, [[{ x: -w, y: 0 }, { x: 0, y: -h }, { x: w, y: 0 }]], { isStatic: true, friction: 0, restitution: .2, collisionFilter: { category: FLOOR } }); statics.push(t); }   // an invisible ramp, so nothing settles in front of the cover
    const sy = say.getBoundingClientRect(); if (W >= 900) S0(sy.right - r.left + 12, floorY - 48, 8, 96, { friction: 0, restitution: .5, collisionFilter: { category: FLOOR } });   // and a little post, so nothing rolls onto "click anywhere to serve"
    const k = board.getBoundingClientRect(); S0(k.left - r.left + k.width / 2, k.top - r.top + k.height / 2, k.width, k.height, { restitution: .45, chamfer: { radius: 14 }, collisionFilter: { category: FLOOR } });   // things can land on the scoreboard, never behind it
    M.Composite.add(st.eng.world, statics);
  }

  function ball(x, y, v, live) {
    const d = W < 900 ? 32 : 40, n = toys.appendChild(el('div', 'toy ball')), bd = st.add(n, M.Bodies.circle(x, y, d / 2, { restitution: .74, friction: .06, frictionAir: .004, density: .0012, slop: .02, collisionFilter: { category: STUFF, mask: -1 } }), d, d);
    Object.assign(bd, { ball: true, live }); if (v) { M.Body.setVelocity(bd, v); M.Body.setAngularVelocity(bd, v.x * .03); }
    st.grab(bd, { start: q => { q.live = false; q.collisionFilter.mask = -1; }, toss: (q, s) => { if (s > 4) { q.live = true; later(q); } }, tap: q => { q.live = true; M.Body.setVelocity(q, { x: (Math.random() - .5) * 12, y: -16 }); Snd.pock(.8); later(q); } });
    balls.push(bd); if (balls.length > (W < 900 ? 7 : 12)) { const old = balls.shift(); old.node.animate([{ opacity: 1 }, { opacity: 0 }], 350).onfinish = () => st.remove(old); }
    later(bd); return bd;
  }
  // a ball that comes to rest on top of a word drops to the floor after a moment, so the words stay readable
  const later = q => { clearTimeout(q.tm); q.tm = setTimeout(() => { q.collisionFilter.mask = ~LETTER; M.Sleeping.set(q, false); st.wake(); }, 2600); };

  // served from the baseline, through the spot you tapped
  function serve(x, y) {
    playing(); const from = { x: clamp(x + (x < W / 2 ? 1 : -1) * Math.min(230, W * .3), 40, W - 40), y: H - 90 }, T = 25, g = .2778;
    const q = ball(from.x, from.y, { x: (x - from.x) / T * 1.05, y: (y - from.y - .5 * g * T * T) / T * 1.05 }, true);
    q.node.animate([{ scale: 2.1 }, { scale: 1 }], { duration: 380, easing: 'ease-out' });
    const r = toys.appendChild(el('i', 'ring')); r.style.left = x + 'px'; r.style.top = y + 'px'; setTimeout(() => r.remove(), 500);
    Snd.pock(1); $('.cc-net').classList.remove('twang');
  }
  cc.addEventListener('click', e => {
    if (e.target.closest('a,button,.toy,.cc-book,.cc-board')) return; const p = st.at(e);
    if (calmFx()) { point(chars.some(c => { const q = c.getBoundingClientRect(); return e.clientX > q.left && e.clientX < q.right && e.clientY > q.top && e.clientY < q.bottom; }) ? 0 : 1); return; }
    const n = $('.cc-net').getBoundingClientRect(); serve(p.x, p.y);
    if (e.clientY > n.top && e.clientY < n.bottom) { void $('.cc-net').offsetWidth; $('.cc-net').classList.add('twang'); }
  });

  /* stickers and balls drop in */
  const heartSVG = `<svg viewBox="0 0 100 92"><defs><pattern id="stkS" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="13" height="13" fill="#f2a9b8"/><rect width="6.5" height="13" fill="#f9d3da"/></pattern></defs><path d="M50 86C27 71 9 57 9 38C9 24 20 14 33 14C41 14 47 19 50 25C53 19 59 14 67 14C80 14 91 24 91 38C91 57 73 71 50 86Z" fill="url(#stkS)" stroke="#c66a77" stroke-width="5" stroke-linejoin="round"/></svg>`;
  function sticker(node, w, h, x, o = {}, tap) {
    node.classList.add('toy'); toys.appendChild(node);
    const shape = o.round ? M.Bodies.circle(x, -80 - Math.random() * 260, w / 2 * .92, opts()) : M.Bodies.rectangle(x, -80 - Math.random() * 260, w * .9, h * .92, { ...opts(), chamfer: { radius: Math.min(w, h) * .18 } });
    function opts() { return { restitution: .42, friction: .5, frictionAir: .008, density: .0016, angle: (Math.random() - .5) * .4, collisionFilter: { category: STUFF, mask: ~LETTER } }; }
    const q = st.add(node, shape, w, h); q.home = x / W; q.lean = (Math.random() - .5) * .22; stickers.push(q);
    st.grab(q, { toss: (_, s) => { if (s > 6) Snd.pock(.5); }, tap: p => { M.Body.setVelocity(p, { x: (Math.random() - .5) * 8, y: -11 }); M.Body.setAngularVelocity(p, (Math.random() - .5) * .25); tap && tap(p); } });
    return q;
  }
  function fill() {
    const s = W < 900 ? .74 : W < 1200 ? .84 : 1, big = W >= 900, mid = p => { const r = p.node.getBoundingClientRect(); return [r.left + r.width / 2, r.top]; };
    const im = (src, cls = 'sticker') => { const n = el('div', cls); n.innerHTML = `<img src="${esc(src)}" alt="" draggable="false">`; return n; };
    if (imgSrc(b.badge)) sticker(im(imgSrc(b.badge)), 104 * s, 83 * s, W * (big ? .53 : .3), {}, p => pow(p.position.x, p.position.y - 40, 'deuce!'));
    sticker(im('decor/cat.webp'), 118 * s, 84 * s, big ? W * .93 : W - 72, {}, p => purr(p.node));
    const hrt = el('div', 'sticker', heartSVG); sticker(hrt, 62 * s, 57 * s, W * (big ? .48 : .62), { round: true }, p => petals(...mid(p), 26));
    if (big && imgSrc(S.photo)) { const pl = im(imgSrc(S.photo), 'pola'); pl.dataset.cap = 'me 𖹭'; sticker(pl, 88 * s, 112 * s, W * .6, {}, p => { pow(p.position.x, p.position.y - 50, 'hi!'); }); }
    for (let i = 0; i < (big ? 4 : 2); i++) { const q = ball(W * (big ? [.57, .49, .7, .86][i] : [.45, .7][i]), -60 - i * 90); q.collisionFilter.mask = ~LETTER; }
  }

  function init() {
    st = stage(cc, { onHit, onStep() { stickers.forEach(q => { if (q.isSleeping) return; let a = q.angle % (Math.PI * 2); if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2; if (Math.abs(a - q.lean) > .03) M.Body.setAngularVelocity(q, q.angularVelocity * .9 - clamp(a - q.lean, -1, 1) * .034); }); st.items.forEach(q => { if (q.position.y > H + 200 || q.position.x < -200 || q.position.x > W + 200) { M.Body.setPosition(q, { x: W * (q.home || .5), y: -60 }); M.Body.setVelocity(q, { x: 0, y: 0 }); } }); } });
    st.onHit = onHit; measure(); fill();
    if (calmFx()) st.settle(700);
    else chars.forEach((c, i) => c.animate([{ transform: `translateY(-${340 + i * 12}px) rotate(${(i % 2 ? 1 : -1) * 26}deg)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translateY(0) scale(1.12,.84)', offset: .58 }, { transform: 'translateY(-16px) scale(.96,1.05)', offset: .76 }, { transform: 'none' }], { duration: 900, delay: 90 + i * 48, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'backwards' }));
    let wOld = W; addEventListener('resize', () => { clearTimeout(init.t); init.t = setTimeout(() => { if (current !== 'home') return; measure(); if (Math.abs(W - wOld) > 4) { [...stickers, ...balls].forEach(q => { M.Body.setPosition(q, { x: clamp(q.position.x * W / wOld, 40, W - 40), y: Math.min(q.position.y, floorY - 60) }); }); wOld = W; } st.wakeAll(); }, 160); });
  }

  /* letters lean away from the cursor, and the whole scene has depth */
  let mx = 0, my = 0, pend = false;
  if (fine) {
    cc.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (pend || calmFx()) return; pend = true; requestAnimationFrame(() => { pend = false; const r = cc.getBoundingClientRect();
      cc.style.setProperty('--px', ((mx - r.left) / r.width * 2 - 1).toFixed(3)); cc.style.setProperty('--py', ((my - r.top) / r.height * 2 - 1).toFixed(3));
      chars.forEach(c => { const q = c._r || (c._r = (() => { const k = c.getBoundingClientRect(); return { x: k.left + k.width / 2 - r.left, y: k.top + k.height / 2 - r.top }; })()); const dx = q.x - (mx - r.left), dy = q.y - (my - r.top), d = Math.hypot(dx, dy), R = 150;
        if (d < R) { const f = (1 - d / R) ** 2 * 30; c.style.translate = `${(dx / (d || 1) * f).toFixed(1)}px ${(dy / (d || 1) * f).toFixed(1)}px`; c.style.rotate = (dx / R * 16 * (1 - d / R)).toFixed(1) + 'deg'; c._on = 1; } else if (c._on) { c.style.translate = c.style.rotate = ''; c._on = 0; } }); }); });
    cc.addEventListener('pointerleave', () => chars.forEach(c => { c.style.translate = c.style.rotate = ''; c._on = 0; }));
    addEventListener('resize', () => chars.forEach(c => c._r = null));
  }
  addEventListener('scroll', () => { if (current === 'home' && scrollY < 1000) cc.style.setProperty('--sy', scrollY); }, { passive: true });

  // first visit to another tab first? wait until the court is on screen and the fonts are in
  let started = false;
  const start = () => { if (started || current !== 'home') return; started = true; document.fonts.ready.then(() => requestAnimationFrame(init)); };
  addEventListener('mt:view', e => { if (e.detail === 'home') started ? setTimeout(() => { if (st) { measure(); st.wakeAll(); } }, 60) : start(); });
  const splash = $('#splash'); setTimeout(start, splash ? 1500 : 0);
  return {
    replay() {   // "call it a let": everything rewinds and the point starts again
      const s = document.body.appendChild(el('div', 'letstamp', '<b>call it<br>a let</b>')); setTimeout(() => s.remove(), 1550); pts = [0, 0]; setTimeout(show, 500); quip('play it again 𖹭');
      if (st) { balls.slice().forEach(q => st.remove(q)); balls = []; stickers.forEach(q => { M.Sleeping.set(q, false); M.Body.setVelocity(q, { x: (W * q.home - q.position.x) * .03, y: -19 - Math.random() * 5 }); M.Body.setAngularVelocity(q, (Math.random() - .5) * .3); }); st.wake(); setTimeout(() => { for (let i = 0; i < 3; i++) ball(W * (.35 + i * .2), -60 - i * 60); }, 700); } chars.forEach((c, i) => setTimeout(() => bump(c, i, 0), i * 40)); bk.kick(36); Snd.win(); },
    deuce() { pts = [3, 3]; show(); quip('deuce. of course it is'); }
  };
})();

/* ------------------------------------------------ washi tapes */
(() => {
  const box = $('#tapes'), b = featured(), t = b.tropes || [];
  const mk = (cls, words) => { const row = words.map(w => `<span>${esc(w)}</span><i>𖹭</i>`).join(''), n = el('div', 'tp ' + cls, `<div>${row.repeat(4)}</div>`); box.appendChild(n); return n; };
  const A = [...t, 'one hotel room', 'one season', 'one wall of pillows'], B = [b.title, b.status === 'out now' ? 'out now' : b.status, b.genre, 'some points you get to play again'];
  mk('b', B); mk('a', A);
  const an = () => [...box.querySelectorAll('.tp div')].flatMap(d => d.getAnimations());
  let hov = null, last = scrollY, v = 0, run = 0;
  const step = () => { v *= .92; an().forEach(a => a.playbackRate = (a.effect.target.parentNode === hov ? -2.4 : 1) + clamp(v, -14, 14)); run = Math.abs(v) > .05 ? requestAnimationFrame(step) : 0; };
  addEventListener('scroll', () => { if (current !== 'home') { last = scrollY; return; } v += (scrollY - last) * .05; last = scrollY; if (!run) run = requestAnimationFrame(step); }, { passive: true });
  box.querySelectorAll('.tp').forEach(n => { n.onpointerenter = () => { hov = n; step(); }; n.onpointerleave = () => { hov = null; step(); }; });
})();

/* ------------------------------------------------ the three little games */
const book = featured();
$('#toyBox').innerHTML = `<div class="shead rv in"><div><h2 class="h2">play with the <em>book</em></h2><p class="sub">Three tiny games from ${esc(book.title)}. You don't need to know any tennis.</p></div></div>
  <div class="bento">
    <article class="bx bx-rep" id="tRep"></article><article class="bx bx-wall" id="tWall"></article><article class="bx bx-call" id="tCall"></article></div>`;

/* 1 · the replay. every caption is Mae's own text from chapter one */
const Replay = (() => {
  const box = $('#tRep'); let t = 0, on = false, raf = 0, last = 0, views = 4100000, seen = false;
  const caps = [[0, 'Buenos Aires, 2018. The Youth Olympic Games. A press tent with bad lighting and a blue backdrop that’s coming unstuck at one corner.'], [.2, 'Someone off camera asks about the future of the partnership.'], [.36, 'Right before he leans into the mic, he turns his head toward the edge of the frame…'], [.5, '…toward something or someone standing just out of shot. And his face does a thing I’ve never been able to name.'], [.68, 'He says, “I’m done carrying her. I’m playing for me now.”'], [.9, 'Ten years, and I still don’t know what he was looking at.']];
  box.innerHTML = `<div class="bxh"><h3>the three seconds</h3><p class="how">Drag the ball and work out what Stephen was looking at.</p></div>
  <div class="rp-vid" id="rpVid"><div class="rp-pan"><svg viewBox="0 0 360 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b3b9dd"/><stop offset=".5" stop-color="#8a92c4"/><stop offset="1" stop-color="#5f669b"/></linearGradient><radialGradient id="lt" cx=".22" cy=".05" r=".9"><stop offset="0" stop-color="#fff6e2" stop-opacity=".85"/><stop offset=".5" stop-color="#fff6e2" stop-opacity=".12"/><stop offset="1" stop-color="#fff6e2" stop-opacity="0"/></radialGradient><radialGradient id="eg" cx="1" cy=".42" r=".5"><stop offset="0" stop-color="#ffe3b8" stop-opacity=".95"/><stop offset="1" stop-color="#ffe3b8" stop-opacity="0"/></radialGradient>
    <pattern id="bp" width="76" height="76" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><circle cx="20" cy="20" r="8" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/><path d="M14 15q6 5 0 11M26 14q-6 5 0 11" stroke="#fff" stroke-opacity=".28" stroke-width="1.5" fill="none"/><path d="M50 62c-7-5-12-9-12-14 0-4 3-6 6-6 3 0 5 1 6 4 1-3 3-4 6-4 3 0 6 2 6 6 0 5-5 9-12 14z" fill="#fff" fill-opacity=".13"/></pattern></defs>
    <rect width="360" height="420" fill="#2a1d26"/><g id="camG"><rect x="-120" y="-60" width="600" height="540" fill="url(#bd)"/><rect x="-120" y="-60" width="600" height="540" fill="url(#bp)"/><path d="M-40-60l30 540M70-60l-14 540M300-60l20 540" stroke="#3d447a" stroke-opacity=".22" stroke-width="9"/>
      <g id="peel"><path d="M360-62H262q34 62 100 96z" fill="#21161c"/><path d="M262-62q34 62 100 96-62-6-82-38-15-25-18-58z" fill="#d9ddf2"/><path d="M262-62q34 62 100 96-62-6-82-38-15-25-18-58z" fill="#3d447a" opacity=".22"/></g>
      <rect x="-120" y="-60" width="600" height="540" fill="url(#lt)"/>
      <g id="bodyG">
        <path d="M150 262h60v46q-30 26-60 0z" fill="#d9a184"/><path d="M152 282q28 24 56-3v-17h-56z" fill="#b77c66" opacity=".55"/>
        <path d="M40 460c4-88 22-128 66-144 20-8 36-16 42-26q32 30 64 0c8 12 24 18 44 26 42 17 60 56 64 144z" fill="#29315c"/>
        <path d="M148 290q32 36 64 0l14 10q-18 44-46 50-28-6-46-50z" fill="#f6f2f4"/><path d="M134 300q18 44 46 50l-4 110h-10q-6-90-44-152zM226 300q-18 44-46 50l4 110h10q6-90 44-152z" fill="#343d70"/>
        <path d="M84 330c-20 24-28 70-30 130M95 324c-20 26-28 74-29 136M106 319c-20 28-28 78-28 141" stroke="#fff" stroke-width="4" fill="none"/><path d="M276 330c20 24 28 70 30 130M265 324c20 26 28 74 29 136M254 319c20 28 28 78 28 141" stroke="#fff" stroke-width="4" fill="none"/>
        <path d="M146 300l30 92M214 300l-30 92" stroke="#e48a9c" stroke-width="9"/><circle cx="180" cy="402" r="21" fill="#cfd3de" stroke="#9aa0b4" stroke-width="3"/><circle cx="180" cy="402" r="14" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2"/><path d="M180 393l2.600 5.800 6.300.6-4.800 4.200 1.500 6.200-5.600-3.300-5.600 3.300 1.500-6.200-4.800-4.200 6.300-.6z" fill="#fff"/>
        <g id="hdG">
          <path d="M121 204c-13-46-5-90 22-104 10-15 28-17 38-11 14-11 38-6 47 7 20 10 27 42 17 72-1 14-4 26-8 36z" fill="#33201f"/>
          <g id="earG"><ellipse cx="121" cy="208" rx="11" ry="18" fill="#cf9377"/><path d="M118 200q7 7 1 18" stroke="#a8694f" stroke-width="2.500" fill="none"/></g>
          <path id="faceP" d="M129 172c0-32 20-48 51-48s51 16 51 50c0 24-2 44-7 59-2 7-7 13-13 19l-15 15c-5 5-10 7-16 7s-11-2-16-7l-15-15c-6-6-11-12-13-19-5-15-7-37-7-61z" fill="#e2ab8d"/>
          <path id="jaw" d="M134 226l3 9c2 6 7 12 12 17l15 15c5 5 10 7 16 7s11-2 16-7l15-15c6-6 11-12 13-19 3-9 5-20 6-32-3 14-8 24-15 32l-16 15c-6 5-12 8-19 8s-13-3-19-8l-17-15c-4-4-7-5-10-7z" fill="#c98b6e" opacity=".55"/>
          <g id="feat"><g id="brow" stroke="#33201f" stroke-width="6.500" stroke-linecap="round" fill="none"><path d="M141 187q12-8 26-3"/><path d="M193 184q14-5 26 3"/></g>
            <g id="eyes"><ellipse cx="155" cy="203" rx="10" ry="6.500" fill="#fffaf7"/><ellipse cx="206" cy="203" rx="10" ry="6.500" fill="#fffaf7"/><g id="pup"><circle cx="155" cy="203" r="5.800" fill="#3b2723"/><circle cx="206" cy="203" r="5.800" fill="#3b2723"/><circle cx="157" cy="201" r="1.700" fill="#fff"/><circle cx="208" cy="201" r="1.700" fill="#fff"/></g><path d="M143 200q12-9 24-1M194 199q12-8 24 1" stroke="#33201f" stroke-width="3.400" fill="none" stroke-linecap="round"/></g>
            <path id="nose" d="M182 200q5 20 7 27-5 6-14 3" stroke="#b77c66" stroke-width="3.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
            <path id="mth" d="M165 248q16 4 31 0" stroke="#9c4f4a" stroke-width="4.600" fill="none" stroke-linecap="round"/><ellipse id="mth2" cx="181" cy="249" rx="11" ry="0" fill="#6d2c30"/><ellipse cx="140" cy="226" rx="12" ry="7" fill="#e58f83" opacity=".38"/><ellipse cx="221" cy="226" rx="11" ry="7" fill="#e58f83" opacity=".38"/></g>
          <g id="hairF"><path d="M122 184c-11-36-2-72 24-84-10-3-15-10-15-20 8 7 17 9 25 7 4-6 11-9 18-9-2-7 1-14 8-19 0 8 3 13 9 17 9-3 18-1 24 4 2-6 8-10 15-10-4 6-4 12-2 18 20 12 27 46 16 84-2 5-4 9-7 12 1-13-2-24-7-33-6 1-11-2-14-9-4 9-14 14-24 9-3 7-12 11-22 6-4 7-14 10-23 7-9 5-20 9-25 20z" fill="#442a27"/><path d="M146 116q14-16 36-12M176 124q20 0 30-15M208 102q12 4 18 16M140 138q6-8 16-12" stroke="#6f4840" stroke-width="3.6" fill="none" stroke-linecap="round" opacity=".8"/></g>
        </g></g>
      <g id="mics"><g transform="rotate(-9 84 420)"><rect x="76" y="376" width="15" height="80" rx="5" fill="#171013"/><rect x="66" y="336" width="35" height="52" rx="17" fill="#e48a9c"/><rect x="68" y="376" width="31" height="17" rx="4" fill="#fffaf7"/></g><g transform="rotate(5 262 420)"><rect x="254" y="384" width="15" height="80" rx="5" fill="#171013"/><rect x="245" y="348" width="34" height="48" rx="17" fill="#c9d65c"/><rect x="247" y="384" width="30" height="16" rx="4" fill="#fffaf7"/></g><g transform="rotate(14 318 420)"><rect x="312" y="392" width="13" height="70" rx="5" fill="#171013"/><rect x="302" y="356" width="33" height="46" rx="16" fill="#3a2b2f"/></g></g></g>
    <rect id="glow" width="360" height="420" fill="url(#eg)" style="mix-blend-mode:soft-light" opacity="0"/></svg>
    <div class="rp-edge"><b>nice try.</b><p>You'll have to read it to find out.</p><button class="btn pale" data-a="sample">read chapter one</button></div></div>
    <div class="rp-hud"><span class="rec">REPLAY</span><span id="rpViews"></span></div><span class="rp-slow">slower…</span><button class="btn pale rp-look" data-a="peek">look where he's looking</button></div>
  <p class="rp-cap" id="rpCap" aria-live="polite"></p>
  <div class="rp-bar"><button class="rp-play" data-a="play" aria-label="play the replay"></button><div class="rp-track"><input type="range" min="0" max="1000" value="0" aria-label="scrub through the video"></div><output></output></div>
  <div class="rp-foot"><button class="btn pale" data-a="sample">read chapter one</button><button class="btn line" data-a="again">watch it again</button></div>`;
  const q = s => box.querySelector(s), vid = q('#rpVid'), rng = q('input'), out = q('output'), cap = q('#rpCap'), set = (id, tr) => q('#' + id).setAttribute('transform', tr);
  let ci = -1;
  const peek = on => { vid.classList.toggle('peek', on); q('.rp-look').textContent = on ? 'back to Stephen' : "look where he's looking"; };
  function draw() {
    const k = ease(t, .36, .5) * (1 - ease(t, .6, .68)), zoom = 1 + ease(t, .32, .5) * .34 - ease(t, .62, .72) * .2, lean = ease(t, .64, .72), talk = t > .69 && t < .88 ? Math.abs(Math.sin(t * 170)) : 0, br = Math.sin(t * 40) * 1.2;
    set('camG', `translate(${180 - 180 * zoom - k * 20} ${195 - 200 * zoom}) scale(${zoom})`);
    set('bodyG', `translate(${k * 5} ${br + lean * 16}) translate(180 400) scale(${1 + lean * .05}) translate(-180 -400)`);
    set('hdG', `translate(${k * 7} ${lean * 5}) rotate(${k * 5 + lean * -2} 180 270)`);
    set('faceP', `translate(${k * 7} 0)`); set('jaw', `translate(${k * 7} 0)`);
    set('feat', `translate(${180 + k * 25} 0) scale(${1 - k * .17} 1) translate(-180 0)`);
    set('pup', `translate(${k * 4} 0)`); set('brow', `translate(0 ${-k * 5 + lean * 2})`);
    set('hairF', `translate(${k * 11} 0)`); set('earG', `translate(${k * 9} 0)`); set('nose', `translate(${k * 6} 0)`);
    set('peel', `rotate(${Math.sin(t * 55) * 1.6} 300 -60)`);
    q('#mth').style.opacity = talk > .15 ? 0 : 1; q('#mth2').setAttribute('ry', talk * 6); q('#glow').style.opacity = k;
    vid.classList.toggle('turn', k > .6); vid.classList.toggle('slow', t > .33 && t < .64 && on); if (t < .33 || t > .7) peek(false);
    box.style.setProperty('--t', t); rng.value = t * 1000; const s = Math.floor(t * 30); out.textContent = '0:' + String(s).padStart(2, '0'); rng.setAttribute('aria-valuetext', s + ' seconds');
    let i = caps.length - 1; while (caps[i][0] > t) i--; if (i !== ci) { ci = i; cap.textContent = caps[i][1]; if (!calmFx()) cap.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 320); }
    q('#rpViews').textContent = views.toLocaleString('en') + ' views';
  }
  const btn = () => { const b = q('.rp-play'); b.innerHTML = svg(on ? I.pause : I.play); b.setAttribute('aria-label', on ? 'pause' : 'play the replay'); };
  const tick = n => { raf = 0; if (!on) return; const d = Math.min(60, n - (last || n)); last = n; playing(); t += d / 1000 * (t > .33 && t < .64 ? .046 : .085); if (t >= 1) { t = 1; on = false; btn(); } draw(); if (on) raf = requestAnimationFrame(tick); };
  const play = p => { on = p; last = 0; if (on) { if (t >= .995) { t = 0; } if (t < .02) views++; if (!raf) raf = requestAnimationFrame(tick); } btn(); draw(); };
  const scrub = v => { play(false); t = clamp(v, 0, 1); playing(); draw(); };
  rng.oninput = () => scrub(rng.value / 1000);
  let sx = null, st0 = 0;
  vid.onpointerdown = e => { if (e.target.closest('button')) return; sx = e.clientX; st0 = t; try { vid.setPointerCapture(e.pointerId); } catch {} };
  vid.onpointermove = e => { if (sx === null || Math.abs(e.clientX - sx) < 4) return; scrub(st0 + (e.clientX - sx) / vid.clientWidth * .8); };
  vid.onpointerup = vid.onpointercancel = e => { if (sx !== null && Math.abs(e.clientX - sx) < 4 && e.type === 'pointerup') play(!on); sx = null; };
  box.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; if (a === 'play') play(!on); if (a === 'again') { t = 0; peek(false); play(true); } if (a === 'peek') { play(false); peek(!vid.classList.contains('peek')); } if (a === 'sample') openBook(book.id, 'sample'); });
  new IntersectionObserver(es => { if (es[0].isIntersecting) { if (!seen && !calmFx()) { seen = true; play(true); } } else if (on) play(false); }, { threshold: .55 }).observe(vid);
  btn(); draw();
  return { start() { box.scrollIntoView({ block: 'center', behavior: calmFx() ? 'auto' : 'smooth' }); t = 0; setTimeout(() => play(true), 500); } };
})();

/* 2 · the pillow wall */
const KINDS = ['', 'pink str', 'sage btnn', 'pink btnn', 'lav', 'str', 'btnn', 'pink', 'sage', 'lav btnn'];
const feathers = (layer, x, y, n = 5) => { if (calmFx()) return; for (let i = 0; i < n; i++) { const f = layer.appendChild(el('i', 'fea')); f.style.cssText = `left:${x + Math.random() * 40 - 20}px;top:${y}px;--fx:${Math.random() * 180 - 90}px;--fy:${20 + Math.random() * 50}px;--fd:${1.8 + Math.random() * 1.6}s`; setTimeout(() => f.remove(), 3500); } };
const Wall = (() => {
  const box = $('#tWall'); if (!M) { box.remove(); return null; }
  box.innerHTML = `<div class="pw-win" aria-hidden="true"></div><div class="bxh"><h3>the pillow wall</h3><p class="how">It's supposed to keep them apart. Throw the pillows off the bed.</p></div>
    <div class="pw-msg"><p id="pwTime"></p><q>Too bad she still can't stand him.</q><div class="acts"><button class="btn pale" data-a="blurb">read the blurb</button><button class="btn line" data-a="again">rebuild the wall</button></div></div>
    <div class="pw-bed" aria-hidden="true"></div><div class="pw-layer" id="pwLayer"></div>`;
  const layer = $('#pwLayer'); let st, W, H, t0 = 0, left = 0, done = false, built = false;
  function off(p, vx, vy) { if (p.off) return; p.off = true; left--; if (!t0) t0 = performance.now();
    M.Sleeping.set(p, false); p.collisionFilter.mask = 0; p.node.style.zIndex = 9; p.node.classList.add('gone'); p.sc = 1.1; M.Body.setVelocity(p, { x: vx, y: vy }); M.Body.setAngularVelocity(p, vx * .018 + (Math.random() - .5) * .1);
    feathers(layer, p.position.x, p.position.y); Snd.thump(.8); st.items.forEach(o => { if (!o.off && M.Vector.magnitude(M.Vector.sub(o.position, p.position)) < p.w * 1.3) { M.Sleeping.set(o, false); M.Body.setVelocity(o, { x: vx * .16, y: -2.2 }); } });
    st.wake(); if (!done && left <= total * .34) finish(); }
  let total = 0;
  function finish() { done = true; const s = Math.max(1, Math.round((performance.now() - t0) / 1000));
    [...st.items].filter(p => !p.off).forEach((p, i) => setTimeout(() => off(p, (p.position.x - W / 2) * .05 + (Math.random() - .5) * 6, -10 - Math.random() * 5), 90 + i * 70));
    setTimeout(() => { box.classList.add('down'); $('#pwTime').textContent = `Your wall lasted ${s} second${s === 1 ? '' : 's'}. Theirs lasted exactly three nights.`; Snd.win(); }, 520); }
  function build() {
    built = true; done = false; t0 = 0; box.classList.remove('down'); W = box.clientWidth; H = box.clientHeight;
    if (!st) st = stage(box, { onHit(a, b) { const v = Math.max(a.speed || 0, b.speed || 0); if (v > 4) Snd.thump(v / 20); } });
    [...st.items].forEach(p => st.remove(p)); M.Composite.clear(st.eng.world, false);
    const bed = H - 62, per = W < 480 ? 4 : 6, pw = Math.min(128, (W * .9) / per), ph = pw * .58, rows = Math.max(3, Math.floor((bed - 104) / (ph * .985)));
    M.Composite.add(st.eng.world, [M.Bodies.rectangle(W / 2, bed + 40, W * .94, 80, { isStatic: true, friction: .9 }), M.Bodies.rectangle(-30, H / 2, 60, H * 3, { isStatic: true }), M.Bodies.rectangle(W + 30, H / 2, 60, H * 3, { isStatic: true })]);
    let k = 0; total = 0;
    for (let r = 0; r < rows; r++) { const n = per - (r % 2), x0 = W / 2 - (n - 1) * pw / 2;
      for (let i = 0; i < n; i++) { const d = el('div', 'pil ' + KINDS[(k * 3 + r) % KINDS.length]); k++; layer.appendChild(d); const w = pw * .985, h = ph;
        const p = st.add(d, M.Bodies.rectangle(x0 + i * pw, bed - ph / 2 - r * ph * .985, w * .97, h * .95, { chamfer: { radius: h * .22 }, restitution: .08, friction: .95, frictionStatic: 2, frictionAir: .02, density: .0009, angle: (Math.random() - .5) * .03 }), w, h); total++;
        st.grab(p, { tap: (b, at) => { const dx = b.position.x - at.x; off(b, (Math.abs(dx) < 8 ? (Math.random() - .5) * 22 : Math.sign(dx) * (7 + Math.random() * 6)), -12 - Math.random() * 4); },
          toss: (b, s) => { if (s > 5) off(b, clamp(b.velocity.x, -22, 22), clamp(b.velocity.y - 3, -20, 8)); else st.wakeAll(); } }); } }
    left = total; st.settle(30); [...st.items].forEach(p => M.Sleeping.set(p, true)); st.draw();
    if (!calmFx()) [...st.items].forEach((p, i) => p.node.animate([{ translate: '0 -360px', opacity: 0 }, { opacity: 1, offset: .3 }, { translate: '0 0' }], { duration: 520, delay: i * 28, easing: 'cubic-bezier(.5,0,.6,1.25)', fill: 'backwards' }));
  }
  box.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'again') build(); if (a === 'blurb') openBook(book.id, 'about'); });
  new IntersectionObserver(es => { if (es[0].isIntersecting && !built) build(); }, { threshold: .25 }).observe(box);
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; if (built && current === 'home') { clearTimeout(build.t); build.t = setTimeout(build, 250); } else built = false; } });
  return { go() { box.scrollIntoView({ block: 'center', behavior: calmFx() ? 'auto' : 'smooth' }); } };
})();

/* 3 · in, out or let: you're the line judge */
const Lines = (() => {
  const box = $('#tCall'), N = 5;
  box.innerHTML = `<svg class="lc-svg" aria-hidden="true"></svg><div class="lc-top"><div><h3>you call it</h3><p class="how" id="lcHow">Did the serve land in or out? If it clips the net first, it's a let.</p></div><div class="lc-dots">${'<i></i>'.repeat(N)}</div></div>
    <div class="lc-say" id="lcSay" role="status"></div><div class="lc-keys" id="lcKeys"></div>`;
  const sv = box.querySelector('svg'), say = $('#lcSay'), keys = $('#lcKeys'), dots = box.querySelectorAll('.lc-dots i');
  let W, H, F, hy, n = 0, right = 0, cur = null, raf = 0, busy = false, cam = { x: 2, y: 3.1, z: -3.9 };
  const P = (x, y, z) => { const d = z - cam.z; return [W / 2 + F * (x - cam.x) / d, hy + F * (cam.y - y) / d, F / d]; };
  const line = (a, b, w, c = '#fffdf6') => { const p = P(...a), q = P(...b), v = [p, q].map(k => k[2] * w / 2); const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return `<path d="M${p[0] + nx * v[0]} ${p[1] + ny * v[0]}L${q[0] + nx * v[1]} ${q[1] + ny * v[1]} ${q[0] - nx * v[1]} ${q[1] - ny * v[1]} ${p[0] - nx * v[0]} ${p[1] - ny * v[0]}z" fill="${c}"/>`; };
  const quad = (pts, f) => `<path d="M${pts.map(p => P(...p).slice(0, 2).map(v => v.toFixed(1)).join(' ')).join('L')}z" fill="${f}"/>`;
  function court() {
    W = box.clientWidth; H = box.clientHeight; if (!W) return; const sm = W < 480; F = W * (sm ? .98 : .8); hy = H * (sm ? .31 : .24); cam = sm ? { x: 2.1, y: 3.6, z: -4.6 } : { x: 2, y: 3.2, z: -4.1 };
    sv.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const stripes = []; for (let i = -3; i < 22; i += 2) stripes.push(quad([[-9, 0, i], [13, 0, i], [13, 0, i + 1], [-9, 0, i + 1]], 'rgba(255,255,255,.07)'));
    let mesh = ''; for (let x = -5.5; x <= 9.5; x += .32) { const a = P(x, 0, 6.4), b = P(x, .95, 6.4); mesh += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; } for (let y = .15; y < .95; y += .16) { const a = P(-5.5, y, 6.4), b = P(9.5, y, 6.4); mesh += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }
    const hz = P(0, 0, 40)[1], cols = ['#f0c1c7', '#e6e7dc', '#dbb4bc', '#fbe3e2', '#c7c8b9', '#efcdc9'], hair = ['#3a2b2f', '#5a3a41', '#7a4b54', '#2f2427', '#8a5a4a'], skin = ['#f0c9b0', '#d9a184', '#b77c5e', '#e8b89a', '#9a6248']; let crowd = '', eyes = '';
    for (let r = 0; r < 2; r++) for (let i = 0, gap = sm ? 25 : 27; i * gap < W + 40; i++) { const x = i * gap - 8 + r * gap / 2, y = hz - 30 + r * 15, k = i * 7 + r * 3; if (k % 11 === 4) continue;
      crowd += `<path d="M${x - 11} ${y + 24}q0-15 11-15t11 15v14h-22z" fill="${cols[k % 6]}"/><circle cx="${x}" cy="${y}" r="8.5" fill="${skin[k % 5]}"/><path d="M${x - 9} ${y + (k % 3 ? 1 : 5)}q-1-11 9-11t9 11q-4-6-9-6t-9 6z" fill="${hair[k % 5]}"/>`; eyes += `M${x - 3} ${y + 2}h.01M${x + 3} ${y + 2}h.01`; }
    sv.innerHTML = `<rect x="-400" y="${hz}" width="${W + 800}" height="${H * 2}" fill="#55654a"/><rect x="-400" y="-300" width="${W + 800}" height="${hz + 300}" fill="#55654a"/><g>${crowd}<path id="lcEyes" d="${eyes}" stroke="#2f2427" stroke-width="2.6" stroke-linecap="round"/></g><rect x="-400" y="${hz}" width="${W + 800}" height="${H * 2}" fill="#7d9069"/><rect x="-400" y="${hz - 6}" width="${W + 800}" height="10" fill="#465540"/>${stripes.join('')}
      ${quad([[0, 0, 2.2], [4.1, 0, 2.2], [4.1, 0, 6.4], [0, 0, 6.4]], 'rgba(244,239,170,.2)')}
      ${line([-4.1, 0, -2.6], [-4.1, 0, 17], .1)}${line([4.1, 0, -2.6], [4.1, 0, 17], .1)}${line([-4.1, 0, 2.2], [4.1, 0, 2.2], .1)}${line([0, 0, 2.2], [0, 0, 11], .1)}${line([-4.1, 0, 10.6], [4.1, 0, 10.6], .1)}${line([-4.1, 0, 17], [4.1, 0, 17], .1)}
      <g id="lcMark"></g><ellipse id="lcShB" fill="rgba(40,55,32,.4)"/><g id="lcBack"></g><g class="lc-net" id="lcNet"><path d="${mesh}" stroke="rgba(50,64,40,.4)" stroke-width="1"/>${line([-5.5, .95, 6.4], [9.5, .95, 6.4], .1)}${line([2, 0, 6.4], [2, .95, 6.4], .05)}</g><g id="lcFront"></g>`;
    place(1.8, .5, 1, true);
  }
  const ballHTML = (x, y, r, spin) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${spin.toFixed(0)}) scale(${(r / 10).toFixed(3)})"><circle r="10" fill="#d9e46e"/><circle cx="-3" cy="-3.500" r="5.500" fill="#f6fbc4" opacity=".8"/><path d="M-7.500-6.600q6.500 6.600 0 13.200M7.500-6.600q-6.500 6.600 0 13.200" stroke="#fff" stroke-width="1.700" fill="none"/></g>`;
  function place(x, y, z, hide) { if (hide) { ['lcBack', 'lcFront'].forEach(i => box.querySelector('#' + i).innerHTML = ''); box.querySelector('#lcShB').setAttribute('rx', 0); return; }
    const p = P(x, y + .12, z), g = P(x, 0, z), r = Math.max(4.5, p[2] * .13); box.querySelector(z > 6.4 ? '#lcBack' : '#lcFront').innerHTML = ballHTML(p[0], p[1], r, z * 130); box.querySelector(z > 6.4 ? '#lcFront' : '#lcBack').innerHTML = '';
    box.querySelector('#lcEyes').setAttribute('transform', `translate(${clamp((p[0] - W / 2) / W * 9, -3.5, 3.5).toFixed(1)} ${clamp((p[1] - hy) / H * 4, 0, 1.6).toFixed(1)})`);
    const s = box.querySelector('#lcShB'), k = clamp(1 - y * .25, .25, 1); s.setAttribute('cx', g[0]); s.setAttribute('cy', g[1]); s.setAttribute('rx', r * 1.15 * k); s.setAttribute('ry', r * .42 * k); }
  const tell = t => say.innerHTML = t ? `<span>${esc(t)}</span>` : '';
  const serveBtn = t => { keys.innerHTML = `<button class="key serve" data-k="serve">${t}</button>`; };
  const callBtns = dis => keys.innerHTML = ['in', 'out', 'let'].map(k => `<button class="key ${k}" data-k="${k}" ${dis ? 'disabled' : ''}>${k}</button>`).join('');
  const zoom = (x, y, k, ms) => { const a = sv.getAttribute('viewBox').split(' ').map(Number), w = W / k, h = H / k, b = k === 1 ? [0, 0, W, H] : [x - w / 2, y - h * .42, w, h], t0 = performance.now(); if (calmFx()) return sv.setAttribute('viewBox', b.join(' ')); (function f(t) { const e = ease((t - t0) / ms, 0, 1); sv.setAttribute('viewBox', a.map((v, i) => lerp(v, b[i], e).toFixed(2)).join(' ')); if (e < 1) requestAnimationFrame(f); })(t0); };
  function serve() {
    playing(); busy = true; tell(''); zoom(0, 0, 1, 250); callBtns(true); box.querySelector('#lcMark').innerHTML = '';
    const kind = n === 0 ? 'in' : n === 1 ? 'let' : ['in', 'out', 'let', 'out', 'in'][Math.random() * 5 | 0], m = lerp(.55, .22, n / (N - 1)) * (.75 + Math.random() * .5), edge = ['front', 'side', 'mid'][Math.random() * 3 | 0];
    let x = .9 + Math.random() * 2.2, z = 3 + Math.random() * 2; const sg = kind === 'out' ? -1 : 1;
    if (kind === 'let') { x = .8 + Math.random() * 2.4; z = 3.6 + Math.random() * 1.2; } else if (edge === 'front') z = 2.2 + sg * m; else if (edge === 'side') x = 4.1 - sg * m; else x = sg * m;
    cur = { kind, x, z }; const s0 = { x: -1.6, y: 2.7, z: 15.5 }, zn = 6.4, tn = (s0.z - zn) / (s0.z - z), xn = lerp(s0.x, x, tn), T1 = 620, t0 = performance.now(); Snd.pock(.5);
    const yN = kind === 'let' ? .98 : 1.3, c = (yN - lerp(s0.y, 0, tn)) / (4 * tn * (1 - tn)); let clipped = false, landed = false;
    const Tn = T1 * tn * 1.15, T2 = kind === 'let' ? 760 : (T1 - T1 * tn) * 1.5, T3 = 520;
    const step = now => { const t = now - t0; let p;
      if (t < Tn) { const u = t / Tn * tn; p = [lerp(s0.x, x, u), lerp(s0.y, 0, u) + 4 * c * u * (1 - u), lerp(s0.z, z, u)]; }
      else if (t < Tn + T2) { const v = (t - Tn) / T2; if (kind === 'let' && !clipped) { clipped = true; const nt = box.querySelector('#lcNet'); nt.classList.remove('hit'); void nt.getBoundingClientRect(); nt.classList.add('hit'); Snd.tick(); } const h = kind === 'let' ? .95 : .12; p = [lerp(xn, x, v), Math.max(0, yN * (1 - v) + 4 * h * v * (1 - v)), lerp(zn, z, v)]; }
      else { const v = Math.min(1, (t - Tn - T2) / T3); if (!landed) { landed = true; Snd.pock(.9); const g = P(x, 0, z); box.querySelector('#lcMark').innerHTML = `<ellipse cx="${g[0]}" cy="${g[1]}" rx="${g[2] * .15}" ry="${g[2] * .062}" fill="#4d5c41" opacity=".0"/>`; } p = [x + v * .9 * (x > 2 ? .7 : .4), Math.sin(Math.min(1, v) * Math.PI * .9) * 1.15, z - v * 4.6]; if (v >= 1) { place(0, 0, 0, true); ready(); return; } }
      place(...p); raf = requestAnimationFrame(step); };
    if (calmFx()) { place(x, 0, z); ready(); if (kind === 'let') tell('It clipped the net on the way over.'); } else raf = requestAnimationFrame(step);
  }
  const ready = () => { busy = false; callBtns(false); tell('Your call!'); };
  function judge(k) {
    if (!cur || busy) return; busy = true; playing(); const ok = k === cur.kind, g = P(cur.x, 0, cur.z); place(0, 0, 0, true); callBtns(true);
    box.querySelector('#lcMark').innerHTML = `<ellipse cx="${g[0]}" cy="${g[1]}" rx="${g[2] * .15}" ry="${g[2] * .062}" fill="#33402b" opacity=".85"/><ellipse cx="${g[0]}" cy="${g[1]}" rx="${g[2] * .34}" ry="${g[2] * .15}" fill="none" stroke="#f6b3c0" stroke-width="2"/>`;
    zoom(g[0], g[1], 2.5, 520); dots[n].className = ok ? 'ok' : 'no'; right += ok; n++; const was = { in: 'It was in.', out: 'It was out.', let: 'It was a let. It clipped the net and still landed in.' }[cur.kind];
    tell((ok ? { in: 'Yes! In, just.', out: 'Yes! Out, just.', let: 'Yes! A let. Nobody wins it, you get to play it again.' }[k] : 'Not quite. ' + was)); ok ? (Snd.win(), dots[n - 1].animate([{ transform: 'scale(1.7)' }, { transform: 'none' }], 300)) : Snd.thump(.5); cur = null;
    setTimeout(() => { busy = false; if (n < N) serveBtn('next serve'); else { zoom(0, 0, 1, 400); tell(right === N ? 'Five out of five. You can umpire my next book.' : right >= 3 ? `${right} out of 5. Good eye.` : `${right} out of 5. About as fair to Stephen as Avery is.`); keys.innerHTML = `<button class="key serve" data-k="again">play again</button>`; if (right >= 3) { const r = box.getBoundingClientRect(); petals(r.left + r.width / 2, r.top + r.height / 2, 40); } } }, 1150);
  }
  keys.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; if (k === 'again') { n = right = 0; dots.forEach(d => d.className = ''); serve(); } else if (k === 'serve') serve(); else judge(k); };
  const io = new ResizeObserver(() => { if (box.clientWidth && (box.clientWidth !== W || box.clientHeight !== H)) { cancelAnimationFrame(raf); busy = false; cur = null; court(); if (n < N) { tell(''); serveBtn(n ? 'next serve' : 'serve'); } } }); io.observe(box);
  serveBtn('serve');
  return { go() { box.scrollIntoView({ block: 'center', behavior: calmFx() ? 'auto' : 'smooth' }); } };
})();

/* ------------------------------------------------ silly things the menu can do */
function pillowFight() {
  if (!M) return; const box = document.body.appendChild(el('div', 'pfight')), st = stage(box, { onHit(a, b) { const v = Math.max(a.speed || 0, b.speed || 0); if (v > 7) Snd.thump(v / 24); } }), W = innerWidth, H = innerHeight;
  const floor = M.Bodies.rectangle(W / 2, H + 40, W * 2, 80, { isStatic: true, friction: .9 }); M.Composite.add(st.eng.world, [floor, M.Bodies.rectangle(-30, H / 2, 60, H * 6, { isStatic: true }), M.Bodies.rectangle(W + 30, H / 2, 60, H * 6, { isStatic: true })]);
  const n = W < 700 ? 16 : 34; for (let i = 0; i < n; i++) { const w = 110 + Math.random() * 60, h = w * .6, d = box.appendChild(el('div', 'pil ' + KINDS[i % KINDS.length])); st.add(d, M.Bodies.rectangle(Math.random() * W, -80 - i * 60, w, h, { chamfer: { radius: h * .25 }, restitution: .2, friction: .8, angle: Math.random() * 6 }), w, h); }
  setTimeout(() => { M.Composite.remove(st.eng.world, floor); st.wakeAll(); }, 4300); setTimeout(() => box.remove(), 6200); toast('pillow fight!');
}
function heartRain() { for (let i = 0; i < 7; i++) setTimeout(() => petals(innerWidth * (.1 + Math.random() * .8), innerHeight * (.3 + Math.random() * .3), 26), i * 190); }

/* ------------------------------------------------ dock: looks, sparkles, sound */
(() => {
  const d = $('#themer'), m = $('#dkMain'), s = $('#sndBtn'); m.innerHTML = svg(I.palette);
  m.addEventListener('click', () => { if (fine) return; const o = d.classList.toggle('open'); m.setAttribute('aria-expanded', o); });
  // opens on hover and waits a moment before it folds away, so changing the look doesn't shut it in your face
  let shut = 0; const fold = o => { d.classList.toggle('open', o); m.setAttribute('aria-expanded', o); };
  if (fine) { d.addEventListener('pointerenter', () => { clearTimeout(shut); fold(true); }); d.addEventListener('pointerleave', () => { clearTimeout(shut); shut = setTimeout(() => fold(false), 1300); }); }
  m.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const o = d.classList.toggle('open'); m.setAttribute('aria-expanded', o); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#themer')) { d.classList.remove('open'); m.setAttribute('aria-expanded', false); } });
  const mark = () => { s.innerHTML = svg(Snd.on() ? I.vol : I.mute); s.classList.toggle('on', Snd.on()); };
  window.toggleSound = () => { try { localStorage.setItem('mt.sound', Snd.on() ? '0' : '1'); } catch {} mark(); toast(Snd.on() ? 'sound on' : 'sound off'); Snd.note(3); };
  s.onclick = window.toggleSound; mark();
})();

/* ------------------------------------------------ Ctrl+K: jump anywhere, or do something silly */
(() => {
  const goTo = h => () => { location.hash = h; }, home = f => () => { if (current !== 'home') { location.hash = 'home'; setTimeout(f, 700); } else f(); };
  const vibe = (t, n) => ['change the look', n, 'palette', () => setVibe(t)];
  const items = [
    ['go to', 'home', 'home', goTo('home')], ['go to', 'the book', 'book', goTo('books')], ['go to', 'about me', 'user', goTo('about')], ['go to', 'events & letters', 'cal', goTo('events')], ['go to', 'community', 'chat', goTo('community')], ['go to', 'the secret shelf', 'lock', goTo('bonus')], ['go to', 'the newsletter', 'mail', goTo('newsletter')], ['go to', 'write to me', 'heart', goTo('contact')],
    ['read & listen', 'read chapter one', 'scroll', () => openBook(book.id, 'sample'), 'sample'], ['read & listen', 'buy the book', 'bag', () => openBook(book.id, 'buy'), 'ebook kindle paperback'], ['read & listen', "hear the book's playlist", 'disc', () => { location.hash = 'community'; setTimeout(() => document.querySelector('#cmTabs [data-tab="music"]')?.click(), 250); }, 'music songs cd'],
    ['play', 'the three seconds', 'film', home(() => Replay.start()), 'replay stephen video'], ['play', 'the pillow wall', 'bed', home(() => Wall && Wall.go()), 'bed'], ['play', 'you call it', 'flag', home(() => Lines.go()), 'in out let tennis'],
    vibe('t-candy', 'pink sunset'), vibe('t-sage', 'grass court'), vibe('t-dusk', 'book cover dusk'), vibe('t-night', 'night match'), ['change the look', 'sound on or off', 'vol', () => toggleSound()],
    ['be silly', 'call it a let', 'undo', home(() => { scrollTo({ top: 0 }); Court && Court.replay(); }), 'rewind again'], ['be silly', 'pillow fight', 'bed', pillowFight], ['be silly', 'make it rain hearts', 'heart', heartRain], ['be silly', 'deuce', 'spark', home(() => { scrollTo({ top: 0 }); Court && Court.deuce(); })]
  ];
  let box, sel = 0, shown = [], back;
  const close = () => { if (!box) return; box.remove(); box = null; back && back.focus && back.focus({ preventScroll: true }); };
  const run = i => { const it = shown[i]; if (!it) return; close(); setTimeout(it[3], 60); };
  const mark = scroll => box.querySelectorAll('.ckl button').forEach((b, i) => { b.classList.toggle('on', i === sel); b.setAttribute('aria-selected', i === sel); if (i === sel && scroll) b.scrollIntoView({ block: 'nearest' }); });
  function list(q) { q = q.trim().toLowerCase(); shown = items.filter(i => !q || q.split(/\s+/).every(w => (i[0] + ' ' + i[1] + ' ' + (i[4] || '')).toLowerCase().includes(w))); sel = 0; let g = '';
    box.querySelector('.ckl').innerHTML = shown.length ? shown.map((it, i) => `${it[0] !== g ? `<h4>${g = it[0]}</h4>` : ''}<button role="option" data-i="${i}" tabindex="-1"><span class="i">${svg(I[it[2]])}</span>${esc(it[1])}</button>`).join('') : '<div class="none">Nothing by that name. Try “pillow” or “dusk”.</div>'; mark(); }
  function open() { if (box) return close(); back = document.activeElement; playing(); box = document.body.appendChild(el('div', 'cmdk', `<div class="ckb" role="dialog" aria-modal="true" aria-label="quick menu"><input type="text" placeholder="where to?" aria-label="search the site" autocomplete="off" spellcheck="false"><div class="ckl" role="listbox"></div></div>`)); list('');
    const inp = box.querySelector('input'); inp.focus(); inp.oninput = () => list(inp.value);
    box.onclick = e => { const b = e.target.closest('[data-i]'); if (b) run(+b.dataset.i); else if (e.target === box) close(); };
    box.onpointermove = e => { const b = e.target.closest('[data-i]'); if (b && +b.dataset.i !== sel) { sel = +b.dataset.i; mark(); } };
    box.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % (shown.length || 1); mark(true); } if (e.key === 'Enter') { e.preventDefault(); run(sel); } if (e.key === 'Tab') e.preventDefault(); }; }
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } });
  addEventListener('hashchange', close);
  const k = $('#navK'); k.onclick = open; k.querySelector('kbd').textContent = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K';
})();

/* ------------------------------------------------ everything reacts, on every page */
(() => {
  // the rally ball in the top bar
  const nav = $('.navin'), r = nav.appendChild(el('div', 'rally', '<i class="tball"></i><b>0</b>')), lab = r.querySelector('b'); r.setAttribute('aria-hidden', 'true'); let was = '0';
  const rally = () => { const max = document.documentElement.scrollHeight - innerHeight, p = max > 60 ? clamp(scrollY / max, 0, 1) : 0; r.classList.toggle('on', max > 200 && scrollY > 30); r.style.setProperty('--p', p.toFixed(4));
    const t = p > .985 ? 'game!' : p > .72 ? '40' : p > .48 ? '30' : p > .22 ? '15' : '0'; if (t !== was) { was = t; lab.textContent = t; lab.classList.remove('flp'); void lab.offsetWidth; lab.classList.add('flp'); } };
  addEventListener('scroll', rally, { passive: true }); addEventListener('resize', rally); addEventListener('mt:view', rally);

  // the pill that slides between tabs
  const L = $('#links'), pill = L.insertBefore(el('i', 'npill'), L.firstChild); L.classList.add('slid');
  const slide = () => { const a = L.querySelector('a.on'); pill.style.opacity = a ? 1 : 0; if (!a || !a.offsetWidth) return; for (const [k, v] of [['--nx', a.offsetLeft], ['--ny', a.offsetTop], ['--nw', a.offsetWidth], ['--nh', a.offsetHeight]]) pill.style.setProperty(k, v + 'px'); };
  addEventListener('mt:view', slide); addEventListener('resize', slide); document.fonts.ready.then(slide); slide();

  if (fine) {
    // magnets: buttons lean towards the cursor and spring back
    let mag = null;
    addEventListener('pointermove', e => { const t = calmFx() ? null : e.target.closest?.('.btn,.links a,.soc3d,.navk,.cmtabs button,.key,.rp-play,.brand'); if (mag && mag !== t) { mag.classList.remove('mag'); mag.style.translate = ''; mag = null; } if (!t) return; mag = t;
      const q = t.getBoundingClientRect(), ox = parseFloat(t.style.translate) || 0, oy = parseFloat((t.style.translate || '').split(' ')[1]) || 0; t.classList.add('mag'); t.style.translate = `${((e.clientX - (q.left - ox + q.width / 2)) * .24).toFixed(1)}px ${((e.clientY - (q.top - oy + q.height / 2)) * .34).toFixed(1)}px`; }, { passive: true });

    // tilt + glare on the note cards, secret shelf and Mae's photo; a rose light round the edge of every card
    let tl = null;
    addEventListener('pointermove', e => { const t = calmFx() ? null : e.target.closest?.('.qcard,.bitem,.portrait'); if (tl && tl !== t) { tl.classList.remove('tilting'); tl = null; }
      if (t) { tl = t; if (!t.querySelector(':scope>.glare')) t.appendChild(el('i', 'glare')); const q = t.parentElement.getBoundingClientRect(), k = t.classList.contains('portrait') ? q : t.getBoundingClientRect(), gx = clamp((e.clientX - k.left) / k.width, 0, 1), gy = clamp((e.clientY - k.top) / k.height, 0, 1); t.classList.add('tilt', 'tilting'); t.style.setProperty('--gx', gx.toFixed(3)); t.style.setProperty('--gy', gy.toFixed(3)); t.style.setProperty('--rx', (gx * 2 - 1).toFixed(3)); t.style.setProperty('--ry', (gy * 2 - 1).toFixed(3)); }
      const c = e.target.closest?.('main .card,.bx'); if (c && !c.matches('.brewing,.bitem')) { let b = c.querySelector(':scope>.beam'); if (!b) b = c.appendChild(el('i', 'beam')); const q = c.getBoundingClientRect(); b.style.setProperty('--bx', e.clientX - q.left + 'px'); b.style.setProperty('--by', e.clientY - q.top + 'px'); } }, { passive: true });
  }

  // flip Mae's photo over like a real print
  const pw = $('.pwrap'), po = $('#portrait');
  if (pw && po && po.querySelector('img')) { const f = el('button', 'flipper'); f.type = 'button'; f.setAttribute('aria-label', `photo of ${S.name}, flip it over`); pw.insertBefore(f, po); f.appendChild(po); f.appendChild(el('span', 'pback', '<b>me, Cebu</b><span>currently, allegedly,<br>stretching</span><span class="stampy">book two<br>loading</span>')); f.onclick = e => { f.classList.toggle('back'); Snd.pock(.5); petals(e.clientX || innerWidth / 3, e.clientY || innerHeight / 2, 12); };
    const tag = $('#ptag'); if (tag) pw.appendChild(el('span', 'peekhint', 'flip me over')); }
})();
})();
