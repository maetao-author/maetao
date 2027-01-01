/* 𖹭 the pop-up book on the home page.
   Words: the popup: part of the settings block in index.html. Paper pictures: pop/img/. Looks: pop/home.css.
   How it folds: every page is hinged on one fold. While a page turns from flat (0°) to standing (90°) it becomes the
   back wall of the next scene, and the paper pieces of that scene stand up with it, like in a real pop-up book. */
(() => {
const root = document.getElementById('popup'); if (!root) return;
const P_ = S.popup, B = featured(), IMG = 'pop/img/', N = 5;
const stick = $('#puStick'), view = $('#puView'), bk = $('#puBk'), caps = $('#puCaps'), tabs = $('#puTabs');
const still = () => calmFx(), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const phone = () => innerWidth <= 760;
const SPRING = CSS.supports('transition-timing-function', 'linear(0,1)') ? 'linear(0,.22 5%,.79 13%,1.09 20%,1.19 26%,1.15 32%,1.02 42%,.96 50%,.97 58%,1.005 72%,1)' : 'cubic-bezier(.34,1.7,.5,1)';

/* ---------- the paper pieces: x = from the middle, d = how far in front of the fold. m = what changes on a phone ---------- */
const img = (n, cls = '') => `<img class="${cls}" data-src="${IMG}${n}.webp" alt="" draggable="false">`;
const LET = [['M', 330, -410, -277], ['a', 220, -226, -153], ['e', 220, -84, -57], ['T', 270, 122, 82], ['a', 220, 276, 187], ['o', 220, 418, 283]];
const SCENES = [
  { wall: 'wall0', floor: 'fl0', pieces: [
    { n: 'flL', w: 470, h: 605, x: -428, d: 120, tap: 'sway', m: { w: 340, h: 438, x: -252 } },
    { n: 'flR', w: 470, h: 605, x: 428, d: 120, tap: 'sway', m: { w: 340, h: 438, x: 252 } },
    { id: 'mae', w: 362, h: 579, x: 0, d: 215, html: () => `<button class="pu-mae" type="button" aria-label="Tap Mae and she says something">${img('mae')}</button><span class="pu-say" id="puSay" aria-live="polite"></span>`, m: { w: 356, h: 570 } },
    ...LET.map(([c, w, x, mx], i) => ({ id: 'l' + i, w: w * .7, h: 231, x, d: 405 + (i % 2) * 14, b: -36, html: () => `<button class="pu-letter" type="button" tabindex="-1" aria-hidden="true">${img('L' + c)}</button>`, m: { w: w * .475, h: 157, x: mx, b: -25 } })),
    { n: 'low', w: 1240, h: 118, x: 0, d: 610, strip: 1, b: -14 }
  ] },
  { wall: 'wall1', floor: 'fl1', pieces: [
    { n: 'city', w: 1240, h: 264, x: 0, d: 62, strip: 1 },
    { id: 'hang', w: 820, h: 250, x: 0, d: 262, b: 424, html: () => `<div class="pu-hang">${P_.hangers.map(([a, b], i) => `<button type="button" class="pu-tag t${i}" aria-label="${esc(a)}: ${esc(b)}"><span class="in"><span class="a">${esc(a)}</span><span class="b">${esc(b)}</span></span></button>`).join('')}</div>`, m: { w: 660, h: 250, b: 484 } },
    { n: 'palmL', w: 456, h: 570, x: -430, d: 170, tap: 'sway', m: { w: 400, h: 500, x: -232 } },
    { n: 'palmR', w: 456, h: 570, x: 430, d: 170, tap: 'sway', m: { w: 400, h: 500, x: 232 } },
    { id: 'lampL', w: 138, h: 450, x: -300, d: 235, html: () => `${img('lamp')}<i class="pu-glow"></i>`, m: { w: 120, h: 392, x: -196 } },
    { id: 'lampR', w: 138, h: 450, x: 300, d: 235, html: () => `${img('lamp')}<i class="pu-glow"></i>`, m: { w: 120, h: 392, x: 196 } },
    { n: 'hedge', w: 1240, h: 118, x: 0, d: 290, strip: 1 },
    { id: 'book', w: 250, h: 375, x: 0, d: 420, b: 16, html: () => `<div class="pu-book" id="puBook" role="button" tabindex="0" aria-label="${esc(B.title)}. Drag to spin it, tap to open it."><i class="f">${img('book-front')}</i><i class="b">${img('book-back')}</i><i class="s">${img('book-spine')}</i><i class="e"></i><i class="t"></i></div>`, m: { w: 236, h: 354 } },
    { id: 'pull', w: 230, h: 92, x: 420, d: 560, html: () => `<button class="pu-pull" id="puPull" type="button" aria-pressed="false" aria-label="Pull the tab to switch on the lights"><span id="puPullT">pull me</span></button>`, m: { w: 200, h: 88, x: 200, d: 600 } }
  ] },
  { wall: 'wall2', floor: 'fl2', pieces: [
    { n: 'isles', w: 1240, h: 330, x: 0, d: 62, strip: 1 },
    { n: 'w1', w: 1400, h: 190, x: 0, d: 160, strip: 1, cls: 'wv a', over: 1 },
    { id: 'fish1', w: 150, h: 98, x: -300, d: 210, html: () => img('fish', 'pu-fish'), m: { x: -210 } },
    { n: 'w2', w: 1400, h: 190, x: 0, d: 265, strip: 1, cls: 'wv b', over: 1 },
    { id: 'boat', w: 330, h: 322, x: 0, d: 335, b: 4, html: () => `<div class="pu-boat" id="puBoat">${img('boat')}</div>`, m: { w: 300, h: 293 } },
    { n: 'w3', w: 1400, h: 196, x: 0, d: 400, strip: 1, cls: 'wv c', over: 1 },
    { id: 'fish2', w: 170, h: 110, x: 260, d: 455, html: () => img('fish', 'pu-fish'), m: { x: 180 } }
  ] },
  { wall: 'wall3', floor: 'fl3', pieces: [
    { n: 'roofs', w: 1240, h: 430, x: 0, d: 62, strip: 1 },
    { n: 'sideL', w: 282, h: 478, x: -452, d: 165, tap: 'hop', m: { w: 250, h: 424, x: -262 } },
    { n: 'sideR', w: 282, h: 478, x: 452, d: 165, tap: 'hop', m: { w: 250, h: 424, x: 262 } },
    { id: 'house', w: 650, h: 575, x: 0, d: 262, html: () => `${img('house')}<div class="pu-wins">${P_.windows.slice(0, 6).map((w, i) => `<button type="button" class="pu-win" data-w="${i}" style="left:${(140 + (i % 3) * 190) / 7.8}%;top:${(234 + Math.floor(i / 3) * 210) / 6.9}%" aria-label="window ${i + 1}" aria-expanded="false"><span class="rm">${img('in' + ({ cup: 0, flowers: 1, books: 2, cat: 3, teapot: 4, heart: 5 }[w.art] ?? 5))}${w.art === 'cat' ? '<img class="ct" data-src="decor/cat.webp" alt="">' : ''}</span><i class="l"></i><i class="r"></i></button>`).join('')}</div>`, m: { w: 660, h: 584 } },
    { n: 'street', w: 1240, h: 168, x: 0, d: 470, strip: 1, b: -18 }
  ] },
  { wall: 'wall4', floor: 'fl4', pieces: [
    { n: 'cl1', w: 1240, h: 300, x: 0, d: 62, strip: 1, cls: 'dr a' },
    { id: 'env', w: 560, h: 368, x: 0, d: 250, b: 40, html: () => `<button class="pu-env" id="puEnv" type="button" aria-expanded="false" aria-label="Open the envelope">${img('envB', 'bk')}<span class="lt"><b>${esc(P_.letter.inside)}</b><i>𖹭</i></span>${img('envF', 'fr')}${img('flap', 'fl')}${img('seal', 'se')}</button>`, m: { w: 540, h: 354 } },
    { n: 'cl2', w: 1240, h: 190, x: 0, d: 470, strip: 1, b: -16, cls: 'dr b' }
  ] }
];

/* ---------- build ---------- */
bk.innerHTML = `<div class="pu-base"></div><div class="pu-edge"></div><div class="pu-back"></div>` + Array.from({ length: N + 1 }, (_, k) => { const j = k - 1;
  return `<div class="pu-pg" data-p="${j}"><div class="fc" data-floor="${j}">${j < 0 ? '<img class="art" alt="" id="puCover">' : `<img class="art" data-src="${IMG}${SCENES[j].floor}.webp" alt="" draggable="false">`}<div class="shs"></div><div class="sd"></div></div>${j < N - 1 ? `<div class="bc" data-wall="${j + 1}"><img class="art" data-src="${IMG}${SCENES[j + 1].wall}.webp" alt="" draggable="false">${j + 1 === 1 ? '<div class="pu-dusk"></div>' : ''}<div class="sd"></div></div>` : ''}</div>`;
}).join('');
const pages = [...bk.querySelectorAll('.pu-pg')], base = bk.querySelector('.pu-base'), edge = bk.querySelector('.pu-edge'), backB = bk.querySelector('.pu-back');
$('#puCover').src = IMG + (phone() ? 'coverM' : 'cover') + '.webp';
let U = 1, W = 1240, H = 640, pieces = [];   // U = pixels per paper unit: 1 on computers, .5 on phones (must match --u in home.css)
function addPiece(si, o){
  const e = el(`<div class="pu-ly${o.strip ? ' strip' : ''}${o.tap ? ' tapme' : ''} ${o.cls || ''}"${o.id ? ` id="pu-${o.id}"` : ''}><div class="in">${o.html ? o.html() : o.strip && !o.over ? `<img data-src="${IMG}${o.n}.webp" alt="" draggable="false">` : img(o.n)}</div></div>`);
  const sh = el('<i></i>'); pages[si + 1].querySelector('.shs').appendChild(sh); bk.appendChild(e);
  const q = { e, sh, si, o, a: 0, v: 0, k: 150 + Math.random() * 120, c: 9 + Math.random() * 4 }; pieces.push(q); place(q); return q;
}
function place(q){
  const g = phone() ? { ...q.o, ...q.o.m } : q.o; q.g = { w: g.strip && !g.over ? W : g.w * U, h: g.h * U, x: (g.x || 0) * U, d: g.d * U, b: (g.b || 0) * U };
  const { w, h, x, d } = q.g, s = q.e.style; s.width = w + 'px'; s.height = h + 'px'; s.marginLeft = (x - w / 2) + 'px'; s.top = -h + 'px';
  q.lim = clamp((H - d) / (h + q.g.b), .12, 1);
  const r = q.sh.style; r.left = (W / 2 + x - w * .46) + 'px'; r.width = w * .92 + 'px'; r.top = (d - 6 * U) + 'px'; r.opacity = g.b > 100 ? 0 : g.strip ? .5 : .8;
}
SCENES.forEach((s, i) => s.pieces.forEach(o => addPiece(i, o)));
const need = i => { const go = e => { if (e.dataset.src) { e.src = e.dataset.src; e.removeAttribute('data-src'); } };
  pieces.forEach(q => { if (q.si === i) q.e.querySelectorAll('img[data-src]').forEach(go); }); bk.querySelectorAll(`[data-floor="${i}"] img[data-src],[data-wall="${i}"] img[data-src]`).forEach(go); };
need(0); addEventListener('load', () => { need(1); setTimeout(() => { need(2); need(3); need(4); }, 900); });

/* captions */
const btns = a => `<div class="row">${a}</div>`, open1 = `<button class="btn" type="button" data-do="sample">read the first page</button><button class="btn alt" type="button" data-do="buy">get the book</button>`;
const CAP = [
  `<h2>${esc(P_.hello.title)}</h2><div><p>${esc(P_.hello.text)}</p></div>`,
  `<h2>${esc(P_.book.title)}</h2><div><p>${esc(P_.book.text)}</p>${btns(open1)}</div>`,
  `<h2 id="puSeaH"></h2><div><p id="puSeaP"></p><label class="pu-sail"><span>sail the boat</span><input type="range" id="puSail" min="0" max="1000" value="0" aria-label="Sail the boat"></label></div>`,
  `<h2 id="puStH"></h2><div><p id="puStP"></p><div class="row" id="puStB"></div></div>`,
  `<h2 id="puLeH">${esc(P_.letter.title)}</h2><div><p id="puLeP">${esc(P_.letter.text)}</p><form id="puForm" novalidate><input type="email" name="em" placeholder="your email" autocomplete="email" aria-label="your email" required><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn" type="submit">send me the chapter</button></form></div>`
];
caps.innerHTML = CAP.map((h, i) => `<div class="pu-cap c${i}" data-c="${i}">${h}</div>`).join('');
const capE = [...caps.children], NAMES = ['Mae', 'the book', 'the sea', 'the street', 'the letter'];
tabs.innerHTML = NAMES.map((n, i) => `<button type="button" class="k${i}" data-i="${i}"><span>${n}</span></button>`).join('');

/* ---------- size ---------- */
let sc = 1, fold = 400, VH = 800, capH = 200, TILT = 20;
function fit(){
  if (!stick.clientHeight) return;
  const ph = phone(), vw = stick.clientWidth; VH = stick.clientHeight; U = ph ? .5 : 1; W = ph ? 360 : 1240; H = ph ? 350 : 640; TILT = ph ? 25 : 19;
  root.style.setProperty('--W', W + 'px'); root.style.setProperty('--H', H + 'px');
  capH = Math.max(...capE.map(c => c.offsetHeight)) + (ph ? 26 : 34);
  caps.style.height = capH + 'px';
  const nav = document.querySelector('.navin').getBoundingClientRect().height + (ph ? 20 : 34), th = TILT * Math.PI / 180, K = 4600 * U;
  const up = H * Math.cos(th) * K / (K - H * Math.sin(th)), dn = (H * Math.sin(th) + 40 * U) * K / (K - H * Math.cos(th)), fw = W * K / (K - H * Math.cos(th));
  const room = VH - nav - capH;
  sc = Math.min(room / (up + dn), ph ? vw * 1.07 / fw : vw * .9 / fw, 1.25 / U);
  const used = (up + dn) * sc; fold = nav + (room - used) * (ph ? .42 : .5) + up * sc;
  view.style.perspective = K * sc + 'px'; view.style.perspectiveOrigin = `50% ${fold}px`; bk.style.top = fold + 'px';
  root.style.height = VH + seg() * (N - 1) + VH * .3 + 'px';
  pieces.forEach(place); boatTo(sail, true); wake();
}
const seg = () => VH * (phone() ? 1.05 : 1.2);

/* ---------- scroll to page: each page rests for a while, then turns ---------- */
const where = () => -root.getBoundingClientRect().top;
const pageAt = y => { const u = clamp(y / seg(), 0, N - 1), i = Math.min(N - 2, Math.floor(u)), f = u - i; return i + smooth(f, .2, .86); };
const goPage = i => scrollTo({ top: scrollY + root.getBoundingClientRect().top + i * seg() + (i ? 2 : 0), behavior: still() ? 'auto' : 'smooth' });
let p = 0, target = 0, intro = 1, shown = -1, raf = 0, last = 0, mx = 0, my = 0, tx = 0, ty = 0, spin = 0, onScreen = false, touching = 0;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), ROOMS = {
  't-candy': ['#76293a', '#f5c6a0', '#c3d3f1', '#36483d', '#1c2146'], 't-sage': ['#4f5d47', '#ead9b8', '#c5d8cf', '#7f2f3e', '#26394a'], 't-night': ['#3a121d', '#5c3040', '#26365f', '#1b2a24', '#0e1130'] }, INKS = ['#fff1ea', '#4a1a27', '#22305c', '#fbe3e2', '#fff1ea'];
let ROOM = []; const theme = () => { const t = Object.keys(ROOMS).find(k => document.body.classList.contains(k)) || 't-candy'; if (ROOM.t === t) return; ROOM = ROOMS[t].map(rgb); ROOM.t = t; }; theme();
new MutationObserver(() => { theme(); wake(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

function frame(now){
  raf = 0; const dt = Math.min(.033, (now - last) / 1000 || .016); last = now;
  target = pageAt(where()); const calm = still();
  if (calm) target = Math.round(target);
  if (intro < 1 && introGo) { intro = Math.min(1, intro + dt / 1.9); }
  p = calm ? target : p + (target - p) * (1 - Math.exp(-dt * 10)); if (Math.abs(target - p) < .0004) p = target;
  mx += (tx - mx) * (1 - Math.exp(-dt * 7)); my += (ty - my) * (1 - Math.exp(-dt * 7));
  const q = intro < 1 ? lerp(-1, p, smooth(intro, .12, 1)) : p, moving = draw(q, dt, calm);
  if (onScreen && (moving || p !== target || (intro < 1 && introGo) || Math.abs(tx - mx) + Math.abs(ty - my) > .003)) wake(); else last = 0;
}
const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

function draw(q, dt, calm){
  const i = clamp(Math.floor(q), -1, N - 2), t = clamp(q - i), al = t * 90, rad = al * Math.PI / 180, sin = Math.sin(rad), cos = Math.cos(rad), closed = clamp(-q);
  const cur = Math.round(q);
  /* the whole book, as you look at it */
  const tilt = lerp(TILT, 58, smooth(closed)) + Math.sin(t * Math.PI) * (i < 0 ? 0 : 5) - my * 4, roll = mx * 9;
  bk.style.transform = `translate3d(0,${lerp(0, -H * sc * .42, smooth(closed))}px,0) scale3d(${sc},${sc},${sc}) rotateX(${-tilt}deg) rotateY(${roll}deg)`;
  const cv = i < 0 ? al : 90; backB.style.transform = `translateZ(${-14 * U * (cv / 90)}px) rotateX(${90 + cv}deg)`; backB.style.visibility = i < 0 && t < .02 ? 'hidden' : 'visible';
  pages.forEach((pg, k) => { const j = k - 1, a = j < i ? 90 : j === i ? al : 0, on = j === i || j === i + 1 && t > .001 || j === i - 1 || j === i + 1 && t === 1;
    pg.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
    const s = a / 90; pg.style.transform = `translate3d(0,${(1 - s) * k * 1.2 * U}px,${s * k * 1.2 * U}px) rotateX(${90 + a}deg)`;
    pg.style.setProperty('--f', j === i + 1 ? .62 * (1 - sin) : 0); pg.style.setProperty('--w', j === i ? .6 * (1 - sin) : 0); pg.style.setProperty('--u', j === i ? .25 * sin : 0);
    pg.style.setProperty('--sh', j === i ? cos : j === i + 1 ? sin : 1); });
  /* the pieces standing on them */
  let moving = false;
  for (const o of pieces) {
    const { d, h, b } = o.g, open = o.si === i + 1, shut = o.si === i, yes = open && t > .004 || shut && t < .996;
    if (!yes) { if (o.on) { o.e.style.visibility = 'hidden'; o.on = false; } o.a = open ? 0 : 90; o.v = 0; continue; }
    if (!o.on) { o.e.style.visibility = 'visible'; o.on = true; }
    let k, y, z, r, c;
    if (open || t < .02) { const want = open ? al : 90;
      if (calm) { o.a = want; o.v = 0; } else for (let n = 0; n < 2; n++) { o.v += ((want - o.a) * o.k - o.v * o.c) * dt / 2; o.a += o.v * dt / 2; }
      const top = want + 12 * smooth(want, 74, 90); if (o.a > top) { o.a = top; o.v = Math.min(0, o.v); } if (o.a < 0) o.a = 0;
      if (Math.abs(want - o.a) > .05 || Math.abs(o.v) > .5) moving = true; else { o.a = want; o.v = 0; }
      k = lerp(o.lim, 1, smooth(o.a, 20, 82)); y = 0; z = d; r = o.a - 90; c = k;
    } else { o.a = 90; o.v = 0; k = lerp(1, o.lim, smooth(al, 8, 70)); y = -d * sin; z = d * cos; r = 0; c = k; }
    const up = -b * (o.o.b > 100 ? k : 1);
    o.e.style.transform = `translate3d(0,${y}px,${z}px) rotateX(${r}deg) translateY(${up}px) scale(${o.o.strip ? 1 : c},${c})`;
  }
  /* room colour, captions, tabs */
  const m = clamp(q, 0, N - 1), a0 = Math.floor(m), A = ROOM[a0], Z = ROOM[Math.min(N - 1, a0 + 1)], f = smooth(m - a0, .25, .75);
  stick.style.backgroundColor = `rgb(${A.map((v, n) => Math.round(lerp(v, Z[n], f)))})`; stick.style.setProperty('--ink0', INKS[clamp(cur, 0, N - 1)]);
  capE.forEach((c, n) => { const o = clamp(1.25 - Math.abs(q - n) * 3.4); if (c._o === o) return; c._o = o; c.style.opacity = o; c.style.visibility = o > .02 ? 'visible' : 'hidden'; c.style.transform = `translateY(${(1 - o) * (q < n ? 26 : -18)}px)`; });
  if (cur !== shown) { shown = cur; tabs.querySelectorAll('button').forEach((b, n) => b.classList.toggle('on', n === cur) || b.setAttribute('aria-current', n === cur)); pieces.forEach(o => { o.e.inert = o.si !== cur; o.e.classList.toggle('live', o.si === cur); }); need(clamp(cur, 0, N - 1)); need(clamp(cur + 1, 0, N - 1)); root.dataset.at = cur; }
  return moving;
}

/* finish a half-turned page when someone stops scrolling in the middle of it */
let idle; const settle = () => { clearTimeout(idle); idle = setTimeout(() => { if (touching || still() || !onScreen) return; const u = where() / seg(); if (u <= 0 || u >= N - 1) return; const f = u - Math.floor(u); if (f > .24 && f < .84) goPage(Math.round(pageAt(where()))); }, 260); };
addEventListener('scroll', () => { if (onScreen) { wake(); settle(); } }, { passive: true });
addEventListener('touchstart', () => { touching = 1; clearTimeout(idle); }, { passive: true }); ['touchend', 'touchcancel'].forEach(t => addEventListener(t, () => { touching = 0; settle(); }, { passive: true }));
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; root.classList.toggle('off', !onScreen); document.body.classList.toggle('pu-on', onScreen && e.intersectionRatio > .5); if (onScreen) wake(); }, { threshold: [0, .3, .5, .7] }).observe(stick);
let rw = 0, rh = 0; new ResizeObserver(() => { const w = stick.clientWidth, h = stick.clientHeight; if (w !== rw || h !== rh) { rw = w; rh = h; fit(); } }).observe(stick);
document.fonts?.ready.then(fit);
tabs.onclick = e => { const b = e.target.closest('button'); if (b) goPage(+b.dataset.i); };

/* look around: the mouse leans the book, a sideways drag turns it like an object */
if (matchMedia('(hover:hover)').matches) stick.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || still()) return; tx = (e.clientX / innerWidth - .5) * 1.1; ty = (e.clientY / innerHeight - .5) * .9; wake(); });
let sx = null, sy = 0, bx = 0; view.addEventListener('pointerdown', e => { if (e.target.closest('#puBook,#puBoat,#puPull')) return; sx = e.clientX; sy = e.clientY; bx = tx; });
addEventListener('pointermove', e => { if (sx === null || still()) return; const d = e.clientX - sx; if (Math.abs(d) < 8) return; tx = clamp(bx + d / innerWidth * 5, -2.6, 2.6); wake(); });
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { if (sx === null) return; sx = null; tx = clamp(tx, -.5, .5) * (phone() ? 0 : 1); wake(); }));

/* ---------- things to touch ---------- */
let played = 0; const play = () => played = Date.now(), mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const anim = (e, k, ms = 1100, o = {}) => { if (still()) return; e.getAnimations().forEach(a => a.id === 'toy' && a.cancel()); const a = e.animate(k, { duration: ms, easing: SPRING, ...o }); a.id = 'toy'; return a; };
const boing = (e, deg) => anim(e, [{ transform: `rotateX(${deg}deg)` }, { transform: 'rotateX(0deg)' }], 1300);

/* page one: she talks, the letters fall over and spring back, the ground grows flowers */
let sayN = 0, sayT; const say = $('#puSay');
function speak(){ const l = P_.bubble; say.textContent = l[sayN++ % l.length]; say.classList.remove('on'); void say.offsetWidth; say.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('on'), 4200); }
const maeB = bk.querySelector('.pu-mae'); maeB.onclick = () => { play(); speak(); boing(maeB, -14); };
const letters = [...bk.querySelectorAll('.pu-letter')]; letters.forEach((b, i) => b.onclick = () => { play(); anim(b, [{ transform: 'rotateX(-88deg)', easing: 'ease-in' }, { transform: 'rotateX(0)' }], 1500); letters.forEach((c, n) => { if (n !== i) setTimeout(() => boing(c, -26 / (1 + Math.abs(n - i) * .6)), 60 * Math.abs(n - i)); }); });
bk.querySelectorAll('.tapme').forEach(e => e.addEventListener('click', () => { play(); const g = e.querySelector('.in'); anim(g, [{ transform: 'rotateZ(5deg) rotateX(-16deg)' }, { transform: 'none' }], 1500); }));
let grown = []; const FL = ['f1', 'f4', 'f2', 'f5', 'f3', 'f6'];
bk.querySelector('[data-floor="0"]').addEventListener('click', e => { if (shown !== 0) return; play(); const s = .5 + Math.random() * .28;
  const q = addPiece(0, { n: FL[grown.length % 6], w: 200 * s, h: 320 * s, x: (e.offsetX - W / 2) / U, d: clamp(e.offsetY / U, 60, H / U - 8), cls: 'grown' }); q.o.m = null; need(0); q.a = still() ? 90 : 4; q.k = 120; q.c = 7; q.e.classList.add('live'); q.on = false;
  grown.push(q); if (grown.length > 26) { const old = grown.shift(); old.e.remove(); old.sh.remove(); pieces = pieces.filter(x => x !== old); } wake(); });

/* page two: tags to flip, a tab to pull, a book to spin */
bk.querySelectorAll('.pu-tag').forEach(t => t.onclick = () => { play(); t.classList.toggle('on'); });
const pull = $('#puPull'); let pd = null; const lights = on => { root.classList.toggle('lit', on); pull.setAttribute('aria-pressed', on); $('#puPullT').textContent = on ? 'lights on' : 'pull me'; };
pull.addEventListener('pointerdown', e => { pd = { x: e.clientX, m: 0 }; pull.setPointerCapture(e.pointerId); pull.classList.add('held'); play(); });
pull.addEventListener('pointermove', e => { if (!pd) return; pd.m = (e.clientX - pd.x) / sc / U; pull.style.setProperty('--pl', clamp(pd.m + (root.classList.contains('lit') ? 40 : 0), -6, 100) * U + 'px'); });
const letgo = () => { if (!pd) return; const m = pd.m, was = root.classList.contains('lit'); pd = null; pull.classList.remove('held'); pull.style.removeProperty('--pl'); pull._t = Date.now(); lights(Math.abs(m) < 8 ? !was : was ? m > -30 : m > 30); };
pull.addEventListener('pointerup', letgo); pull.addEventListener('pointercancel', letgo); pull.onclick = () => { if (Date.now() - (pull._t || 0) > 400) lights(!root.classList.contains('lit')); };
const book = $('#puBook'); let ry = -26, rv = 0, bd = null, br = 0; const setB = () => book.style.setProperty('--ry', ry + 'deg'); setB();
const coast = () => { br = 0; if (bd) return; rv *= .95; ry += rv; const near = Math.round((ry + 26) / 360) * 360 - 26; if (Math.abs(rv) < .9) ry += (near - ry) * .07; setB(); if (Math.abs(rv) > .02 || Math.abs(near - ry) > .1) br = requestAnimationFrame(coast); };
book.addEventListener('pointerdown', e => { bd = { x: e.clientX, r: ry, m: 0 }; rv = 0; book.setPointerCapture(e.pointerId); play(); });
book.addEventListener('pointermove', e => { if (!bd) return; const n = bd.r + (e.clientX - bd.x) * .9; bd.m = Math.max(bd.m, Math.abs(e.clientX - bd.x)); rv = clamp(n - ry, -22, 22); ry = n; setB(); });
const drop = e => { if (!bd) return; const m = bd.m; bd = null; if (e.type === 'pointerup' && m < 7) { rv = 0; openBook(B.id, 'sample'); } if (!br) br = requestAnimationFrame(coast); }; book.addEventListener('pointerup', drop); book.addEventListener('pointercancel', drop);
book.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBook(B.id, 'sample'); } if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { rv = e.key === 'ArrowLeft' ? -18 : 18; if (!br) br = requestAnimationFrame(coast); } });
caps.addEventListener('click', e => { const d = e.target.closest('[data-do]')?.dataset.do; if (d) openBook(B.id, d); });

/* page three: the boat and the story */
const sea = P_.sea, sailIn = $('#puSail'), boat = $('#puBoat'), boatP = pieces.find(q => q.o.id === 'boat'); let sail = 0, stop = -1, lean = 0;
function boatTo(v, quiet){ const way = Math.sign(v - sail); sail = clamp(v); const half = phone() ? 95 : 400; boatP.g.x = lerp(-half, half, sail); boatP.e.style.marginLeft = (boatP.g.x - boatP.g.w / 2) + 'px'; boatP.sh.style.left = (W / 2 + boatP.g.x - boatP.g.w * .46) + 'px';
  sailIn.value = Math.round(sail * 1000); sailIn.style.setProperty('--v', sail * 100 + '%'); if (!quiet && way) { boat.style.setProperty('--ln', way * 7 + 'deg'); clearTimeout(lean); lean = setTimeout(() => boat.style.setProperty('--ln', '0deg'), 180); }
  const n = Math.min(sea.length - 1, Math.round(sail * (sea.length - 1))); if (n !== stop) { stop = n; const c = capE[2]; $('#puSeaH').textContent = sea[n].title; $('#puSeaP').textContent = sea[n].text; if (!quiet) { c.classList.remove('chg'); void c.offsetWidth; c.classList.add('chg'); } sailIn.setAttribute('aria-valuetext', sea[n].title); } }
sailIn.oninput = () => { play(); boatTo(sailIn.value / 1000); };
let bo = null; boat.addEventListener('pointerdown', e => { bo = { x: e.clientX, s: sail }; boat.setPointerCapture(e.pointerId); play(); }); boat.addEventListener('pointermove', e => { if (bo) boatTo(bo.s + (e.clientX - bo.x) / sc / ((phone() ? 95 : 400) * 2)); }); ['pointerup', 'pointercancel'].forEach(t => boat.addEventListener(t, () => bo = null));
const fish = [...bk.querySelectorAll('.pu-fish')]; const leap = (f, x) => { if (still()) return; if (x != null) { const q = pieces.find(o => o.e.contains(f)); q.e.style.marginLeft = (x - W / 2 - q.g.w / 2) + 'px'; } anim(f, [{ transform: 'translate(-45%,75%) rotate(-60deg)', opacity: 1, easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: 'translate(0,-175%) rotate(4deg)', opacity: 1, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: 'translate(45%,80%) rotate(68deg)', opacity: 1 }], 1150, { easing: 'linear' }); };
let fi = 0; bk.querySelector('[data-floor="2"]').addEventListener('click', e => { play(); leap(fish[fi++ % 2], e.offsetX); });
view.addEventListener('click', e => { if (shown === 2 && !e.target.closest('.pu-ly,[data-floor="2"]')) { play(); leap(fish[fi++ % 2], W / 2 + (e.clientX - innerWidth / 2) / sc); } });
setInterval(() => { if (shown === 2 && onScreen && !document.hidden) leap(fish[fi++ % 2], W * (.2 + Math.random() * .6)); }, 3800);

/* page four: who's home */
const stH = $('#puStH'), stP = $('#puStP'), stB = $('#puStB'), wins = [...bk.querySelectorAll('.pu-win')];
function home(i){ const w = P_.windows[i], r = w && w.quote && (S.quotes || []).find(x => x.name === w.quote);
  const [t, x] = i < 0 ? [P_.street.title, P_.street.text] : r ? [r.text, '', r] : [w.title, w.text]; capE[3].classList.toggle('said', !!r); stH.textContent = r ? '“' + t + '”' : t; stP.textContent = r ? `${r.name}, ${r.handle}` : x || '';
  stB.innerHTML = w && w.link ? `<a class="btn" href="${esc(safeUrl(w.link) || '#community')}">${esc(w.button || 'come in')}</a>` : ''; if (i >= 0) { capE[3].classList.remove('chg'); void capE[3].offsetWidth; capE[3].classList.add('chg'); } }
home(-1); wins.forEach((b, i) => b.onclick = () => { play(); const on = !b.classList.contains('on'); wins.forEach(x => { if (x !== b) { x.classList.remove('on', 'now'); x.setAttribute('aria-expanded', false); } }); b.classList.toggle('on', on); b.setAttribute('aria-expanded', on); home(on ? i : -1); });
/* tallest quote decides how much room the words get, so nothing jumps */
{ let best = -1, len = 0; P_.windows.forEach((w, i) => { const r = w.quote && (S.quotes || []).find(x => x.name === w.quote); if (r && r.text.length > len) { len = r.text.length; best = i; } }); if (best >= 0) { const g = capE[3].cloneNode(true); g.classList.add('said', 'ghost'); g.removeAttribute('data-c'); g.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); const r = S.quotes.find(x => x.name === P_.windows[best].quote); g.querySelector('h2').textContent = '“' + r.text + '”'; g.querySelector('p').textContent = r.name; g.setAttribute('aria-hidden', 'true'); caps.appendChild(g); capE.push(g); } }

/* page five: the envelope, falling stars, the sign-up */
const env = $('#puEnv'); env.onclick = () => { play(); const on = env.classList.toggle('on'); env.setAttribute('aria-expanded', on); if (on && !phone()) setTimeout(() => $('#puForm').em.focus({ preventScroll: true }), 900); };
bk.querySelector('[data-wall="4"]').addEventListener('click', e => { if (still()) return; play(); const s = el('<i class="pu-star"></i>'); s.style.left = e.offsetX + 'px'; s.style.top = e.offsetY + 'px'; e.currentTarget.appendChild(s); setTimeout(() => s.remove(), 1000); });
$('#puForm').onsubmit = e => { e.preventDefault(); const f = e.target, em = f.em.value.trim(); if (f.website.value) return; if (!/^\S+@\S+\.\S+$/.test(em)) { f.em.focus(); anim(f, [{ transform: 'translateX(-10px)' }, { transform: 'none' }], 700); return toast('that email looks a little off'); }
  play(); subscribe(em, f.querySelector('button')); if (!env.classList.contains('on')) env.click(); $('#puLeP').textContent = P_.letter.thanks; f.em.value = ''; };
window.mtBusy = () => onScreen && (Date.now() - played < 9000 || shown === 4 || intro < 1);

/* ---------- opening night: the cover lifts by itself the first time ---------- */
let introGo = false; if (!still() && !/static/.test(location.search) && scrollY < 40 && (!location.hash || location.hash === '#home')) { intro = 0; root.classList.add('closed');
  const t0 = performance.now(); (function wait(){ const sp = document.getElementById('splash'); if ((sp && performance.now() - t0 < 4200) || !onScreen || performance.now() - t0 < 500) return setTimeout(wait, 80); setTimeout(() => { introGo = true; root.classList.remove('closed'); wake(); setTimeout(() => { if (shown === 0) speak(); }, 2500); }, 450); })(); }
fit();
})();
