const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const fmt = (n, d = 0) => n.toLocaleString('cs-CZ', {minimumFractionDigits: d, maximumFractionDigits: d});
// shortcut: chybějící prvek vrátí prázdný div, takže moduly jiných stránek tiše nic nedělají; při větším webu rozdělit app.js po stránkách
const $ = s => document.querySelector(s) || document.createElement('div');

/* ---------- data ---------- */
const STATS = [
  {v: '150 mil. °C', t: 'teplota plazmatu v ITER, 10× víc než jádro Slunce'},
  {v: '1 337 s', t: 'nejdelší plazma v tokamaku: WEST, Francie, 2025'},
  {v: '69 MJ', t: 'rekordní energie z fúze: JET, Anglie, 2023'},
  {v: '3,15 MJ', t: 'z 2,05 MJ laseru: první zapálení, NIF, 2022'}
];
const WORDS = ['bez CO₂.', 'z mořské vody.', 'bez rizika výbuchu.', 'na miliony let.'];
const MQ1 = ['☀️ 150 milionů °C', '⚡ 1 g paliva ≈ 14 t uhlí', '🌊 palivo z mořské vody', '🛡️ nemůže vybuchnout', '🌱 nulové CO₂'];
const MQ2 = ['ITER 🇪🇺', 'SPARC 🇺🇸', 'NIF 🇺🇸', 'WEST 🇫🇷', 'EAST 🇨🇳', 'KSTAR 🇰🇷', 'COMPASS-U 🇨🇿', 'JT-60SA 🇯🇵'];
const EVENTS = [
  {y: '1991', h: 'JET poprvé spaluje deuterium s tritiem', p: 'Evropský tokamak v Culhamu jako první na světě řízeně uvolní energii z D-T fúze.', done: 1},
  {y: '2022', h: 'NIF: první zapálení 🎉', p: 'Laserová laboratoř v Kalifornii získá z paliva 3,15 MJ, víc než 2,05 MJ, které do terče poslaly lasery.', done: 1},
  {y: '2023', h: 'JET končí rekordem 69 MJ', p: 'Poslední pokus po 40 letech provozu: nejvíc energie z fúze v jednom pulzu.', done: 1},
  {y: '2025', h: 'WEST drží plazma 22 minut', p: 'Francouzský tokamak udrží horké plazma 1 337 sekund. Dlouhý provoz je pro elektrárnu klíčový.', done: 1},
  {y: '2027', h: 'SPARC: první plazma', p: 'Kompaktní tokamak s vysokoteplotními supravodivými magnety od CFS. Cíl: víc energie z plazmatu, než do něj jde (Q > 1).'},
  {y: '2028', h: 'Helion slibuje proud pro Microsoft', p: 'Startup podepsal smlouvu na dodávky elektřiny z fúze. Nejodvážnější termín v oboru.'},
  {y: '2034', h: 'ITER zahajuje výzkumný provoz', p: 'Největší fúzní experiment světa, 35 zemí, jih Francie. Plný D-T provoz plánuje od roku 2039.'},
  {y: '2040+', h: 'První demonstrační elektrárny', p: 'Evropský DEMO, britský STEP a soukromé projekty mají poprvé dodávat proud do sítě.'}
];
const SITES = [
  {n: 'ITER', d: 'Cadarache, Francie', lat: 43.7, lon: 5.76},
  {n: 'JET', d: 'Culham, Anglie (ukončen)', lat: 51.66, lon: -1.23},
  {n: 'NIF', d: 'Livermore, USA', lat: 37.69, lon: -121.7},
  {n: 'SPARC', d: 'Devens, USA', lat: 42.54, lon: -71.6},
  {n: 'Helion', d: 'Everett, USA', lat: 47.98, lon: -122.2},
  {n: 'Wendelstein 7-X', d: 'Greifswald, Německo', lat: 54.07, lon: 13.4},
  {n: 'COMPASS-U', d: 'Praha, Česko', lat: 50.1, lon: 14.47},
  {n: 'EAST', d: 'Che-fej, Čína', lat: 31.9, lon: 117.2},
  {n: 'KSTAR', d: 'Tedžon, Korea', lat: 36.4, lon: 127.4},
  {n: 'JT-60SA', d: 'Naka, Japonsko', lat: 36.5, lon: 140.6}
];

/* ---------- fyzika: energie 1 g D-T (17,6 MeV na reakci, 5 u na reakci) ---------- */
const J_PER_G = 6.022e23 / 5 * 17.6 * 1.602e-13; // ≈ 3,39e11 J
const COAL_J_PER_T = 25e9, ETA = .35, D_G_PER_L = .033;
function fuel(kwh) {
  const thermal = kwh * 3.6e6 / ETA;
  const g = thermal / J_PER_G;
  return {g, waterL: g * 2 / 5 / D_G_PER_L, coalT: thermal / COAL_J_PER_T};
}
// self-check výpočtu: 1 g ≈ 339 GJ, 3 500 kWh ≈ 0,106 g paliva a 1,44 t uhlí
console.assert(Math.abs(J_PER_G / 1e9 - 339) < 1 && Math.abs(fuel(3500).g - .106) < .002 && Math.abs(fuel(3500).coalT - 1.44) < .01, 'výpočet paliva nesedí');

$('#coal').textContent = '≈ ' + fmt(Math.round(J_PER_G / COAL_J_PER_T)) + ' t';
$('#coalnote').textContent = `Výpočet: 1 g D-T ≈ ${fmt(J_PER_G / 1e9)} GJ (17,6 MeV na reakci), černé uhlí ≈ 25 GJ/t.`;

/* ---------- render ---------- */
$('#stats').innerHTML = STATS.map(s => `<div class="stat reveal"><b class="num" data-shuffle>${s.v}</b><span>${s.t}</span></div>`).join('');
const mq = (id, arr) => { const h = arr.map(x => `<span>${x}</span><span>✦</span>`).join(''); $(id).innerHTML = h + h; };
mq('#mq1', MQ1); mq('#mq2', MQ2);
$('#timeline').innerHTML = EVENTS.map(e =>
  `<div class="ev reveal ${e.done ? 'done' : ''}"><div class="y num">${e.y}</div><div class="box"><h3>${e.h}<span class="pill ${e.done ? 'ok' : 'plan'}">${e.done ? '✓ splněno' : '◌ plán'}</span></h3><p>${e.p}</p></div></div>`).join('');
$('#sites').innerHTML = SITES.map((s, i) => `<li><button type="button" data-i="${i}" aria-pressed="false"><b>${s.n}</b><span>${s.d}</span></button></li>`).join('');

/* ---------- kawai: blur-in po písmenkách ---------- */
document.querySelectorAll('.split').forEach(el => {
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  let i = 0;
  const wrap = node => [...node.childNodes].forEach(ch => {
    if (ch.nodeType !== 3) return wrap(ch);
    const frag = document.createDocumentFragment();
    ch.textContent.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(part.includes(' ') ? ' ' : ' '); return; }
      const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      [...part].forEach(c => { const s = document.createElement('span'); s.className = 'c'; s.style.setProperty('--i', i++); s.textContent = c; w.append(s); });
      frag.append(w);
    });
    ch.replaceWith(frag);
  });
  wrap(el);
});

/* ---------- kawai: typewriter s měnícími se slovy ---------- */
(function typer() {
  const el = $('#typed');
  if (!el.isConnected) return;
  if (RM) { el.textContent = WORDS[0]; return; }
  let w = 0, n = 0, del = false;
  (function tick() {
    const word = WORDS[w];
    n += del ? -1 : 1; el.textContent = word.slice(0, n);
    let wait = del ? 35 : 70;
    if (!del && n === word.length) { del = true; wait = 1600; }
    else if (del && n === 0) { del = false; w = (w + 1) % WORDS.length; wait = 300; }
    setTimeout(tick, wait);
  })();
})();

/* ---------- kawai: shuffle text ---------- */
const GLYPHS = '0123456789#%@&*+=<>/';
let ringPower = .2; // 0–1, nastavuje kalkulačka
function shuffle(el) {
  const final = el.dataset.final ?? (el.dataset.final = el.textContent);
  if (RM) return;
  const start = performance.now(), dur = 1100;
  const tick = now => {
    const p = Math.min(1, (now - start) / dur), keep = Math.floor(p * final.length);
    const G = el.closest('.stats') ? '01' : GLYPHS; // kawai Binary Decode u statistik
    el.textContent = [...final].map((c, k) => k < keep || /[\s.,°]/.test(c) ? c : G[Math.random() * G.length | 0]).join('');
    if (p < 1) requestAnimationFrame(tick); else el.textContent = final;
  };
  requestAnimationFrame(tick);
}

/* ---------- objevení při scrollu ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const t = e.target;
  t.classList.add('in', 'go');
  t.querySelectorAll('[data-shuffle]').forEach(shuffle);
  if (t.matches('[data-shuffle]')) shuffle(t);
  io.unobserve(t);
}), {threshold: .15});
document.querySelectorAll('.reveal,.split,[data-shuffle]').forEach(el => io.observe(el));
$('[data-auto]').classList.add('go');

/* ---------- progress čtení + parallax blobů (jeden scroll handler) ---------- */
const blobs = [...document.querySelectorAll('.blob')];
let ticking = false;
const onScroll = [];
addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (!RM) blobs.forEach(b => { const r = b.parentElement.getBoundingClientRect(); b.style.transform = `translateY(${r.top * +b.dataset.speed}px)`; });
    onScroll.forEach(f => f());
    ticking = false;
  });
}, {passive: true});

/* ---------- světlo za kurzorem, magnetická tlačítka, 3D tilt + spotlight ---------- */
if (FINE && !RM) {
  const glow = $('#glow');
  addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
  document.querySelectorAll('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .3}px,${(e.clientY - r.top - r.height / 2) * .4}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
  document.querySelectorAll('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--x', x + 'px'); c.style.setProperty('--y', y + 'px');
      c.style.transform = `rotateX(${(y / r.height - .5) * -10}deg) rotateY(${(x / r.width - .5) * 12}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* ---------- částice: konfety, ohňostroj (originkit fireworks), jiskry (originkit clickeffects), oheň za kurzorem (21st fire-trail) ---------- */
const FX = [];
let fxRun = false;
const COLS = ['#ffd23f', '#ff5a36', '#ff4fa3', '#7b3cff', '#19d3c5'];
function fxLoop() {
  const c = $('#confetti'); if (!c.getContext) return;
  const ctx = c.getContext('2d');
  if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; }
  ctx.clearRect(0, 0, c.width, c.height);
  for (let i = FX.length - 1; i >= 0; i--) {
    const p = FX[i];
    p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy; p.life -= p.decay; p.r += p.vr;
    if (p.life <= 0 || p.y > c.height + 30) { FX.splice(i, 1); continue; }
    ctx.globalAlpha = Math.min(1, p.life);
    ctx.fillStyle = p.c;
    if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * p.life, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  if (FX.length) requestAnimationFrame(fxLoop); else fxRun = false;
}
function emit(list) {
  if (RM) return;
  FX.push(...list);
  if (FX.length > 900) FX.splice(0, FX.length - 900); // strop kvůli výkonu
  if (!fxRun) { fxRun = true; requestAnimationFrame(fxLoop); }
}
const part = (o) => ({vx: 0, vy: 0, g: 0, drag: 1, life: 1, decay: .02, r: 0, vr: 0, s: 3, kind: 'dot', c: COLS[Math.random() * 5 | 0], ...o});
function confetti(x = innerWidth / 2, y = innerHeight / 2) {
  emit(Array.from({length: 150}, () => part({x, y, kind: 'conf', vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, g: .45, drag: .99, decay: .006, r: Math.random() * 6.3, vr: (Math.random() - .5) * .4, s: 6 + Math.random() * 6})));
}
function burst(x, y, n = 14, speed = 5, cols = COLS) {
  emit(Array.from({length: n}, (_, i) => { const a = i / n * 6.283 + Math.random() * .3, v = speed * (.6 + Math.random() * .6); return part({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: .92, decay: .035, s: 2.6, c: cols[i % cols.length]}); }));
}
function fireworks() {
  for (let k = 0; k < 5; k++) setTimeout(() => {
    const x = innerWidth * (.2 + Math.random() * .6), y = innerHeight * (.15 + Math.random() * .35), col = [COLS[k % 5], '#fff'];
    emit(Array.from({length: 70}, (_, i) => { const a = i / 70 * 6.283, v = 3 + Math.random() * 4; return part({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .06, drag: .975, decay: .012, s: 2.4, c: col[i % 2]}); }));
  }, k * 260);
}
// jiskry při každém kliknutí kamkoli
addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || e.isPrimary) burst(e.clientX, e.clientY, 12, 4.5); }, {passive: true});
// žhavé jiskry za kurzorem v hero sekci úvodu
(function fireTrail() {
  const hero = document.querySelector('.hero');
  if (!hero || !FINE || RM) return;
  let last = 0;
  hero.addEventListener('pointermove', e => {
    const now = performance.now(); if (now - last < 16) return; last = now;
    emit([0, 1].map(() => part({x: e.clientX + (Math.random() - .5) * 8, y: e.clientY + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 1.2, vy: -1 - Math.random() * 1.8, drag: .985, decay: .025, s: 2 + Math.random() * 3, c: Math.random() < .5 ? '#ffd23f' : '#ff7a3d'})));
  });
})();
document.querySelectorAll('.hero .btn.primary').forEach(b => b.addEventListener('click', e => confetti(e.clientX, e.clientY)));
$('#share').addEventListener('click', async e => {
  fireworks(); confetti(e.clientX, e.clientY);
  const url = location.href.split('#')[0];
  try {
    if (navigator.share) { await navigator.share({title: document.title, url}); $('#shared').textContent = '🎉 Díky za sdílení!'; }
    else { await navigator.clipboard.writeText(url); $('#shared').textContent = '✓ Odkaz zkopírován, pošli ho dál!'; }
  } catch { $('#shared').textContent = url; }
});

/* ---------- vlna po kliknutí na tlačítko (21st waterripple) ---------- */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn'); if (!b || RM) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
  s.className = 'rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.append(s); setTimeout(() => s.remove(), 700);
});

/* ---------- kalkulačka ---------- */
(function calc() {
  if (!document.getElementById('kwhIn')) return; // jinde by prázdný prvek dal NaN do ringPower
  const inp = $('#kwhIn'), presets = document.querySelectorAll('.presets button');
  let shown = {g: 0, waterL: 0, coalT: 0}, anim = 0, lastStones = -1;
  const gOut = $('#gOut');
  let slotT = 0;
  const slot = txt => { // kawai Slot Drop: číslice spadnou jako na automatu
    gOut.setAttribute('aria-label', txt);
    gOut.innerHTML = [...txt].map((c, i) => `<span class="slot" style="--i:${i}" aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  };
  const paint = v => {
    $('#waterOut').textContent = fmt(v.waterL, 1) + ' l';
    $('#coalOut').textContent = fmt(v.coalT, 1) + ' t';
  };
  function update() {
    const kwh = +inp.value, target = fuel(kwh);
    $('#kwhOut').textContent = fmt(kwh);
    presets.forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === kwh));
    const stones = Math.max(1, Math.round(target.coalT * 10));
    if (stones !== lastStones) { $('#pile').innerHTML = '<i>🪨</i>'.repeat(stones); lastStones = stones; }
    $('#pileLabel').textContent = `Uhlí: ${fmt(stones)} × 🪨 po 100 kg. Fúzní palivo: zrnko menší než čočka.`;
    ringPower = Math.min(1, kwh / 20000);
    clearTimeout(slotT); slotT = setTimeout(() => slot(fmt(target.g, target.g < 1 ? 2 : 1) + ' g'), RM ? 0 : 140);
    cancelAnimationFrame(anim);
    if (RM) { paint(shown = target); return; }
    const from = {...shown}, t0 = performance.now();
    (function step(now) {
      const p = Math.min(1, (now - t0) / 500), e = 1 - (1 - p) ** 3;
      shown = {g: from.g + (target.g - from.g) * e, waterL: from.waterL + (target.waterL - from.waterL) * e, coalT: from.coalT + (target.coalT - from.coalT) * e};
      paint(shown);
      if (p < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  inp.addEventListener('input', update);
  presets.forEach(b => b.addEventListener('click', () => { inp.value = b.dataset.k; update(); }));
  update();
})();

/* pomocník: canvas s ohledem na DPR + běží jen když je vidět */
function loop(canvas, draw) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, vis = false, raf = 0;
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    if (RM || !vis) draw(ctx, w, h, 0);
  };
  const frame = t => { draw(ctx, w, h, t); if (vis && !RM) raf = requestAnimationFrame(frame); };
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis && !RM) raf = requestAnimationFrame(frame); }).observe(canvas);
  return {redraw: () => draw(ctx, w, h, performance.now())};
}

/* ---------- 21st: shaderové plazma v hero ---------- */
(function plasma() {
  const c = $('#plasma');
  const gl = c.getContext && c.getContext('webgl', {antialias: false, alpha: false});
  if (!gl) return; // zůstane CSS gradient
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
  void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;vec2 p=uv*3.;
  for(int i=1;i<7;i++){float f=float(i);
    p+=vec2(.6/f*sin(f*p.y+t*.25+.3*f)+m.x*.35,.5/f*cos(f*p.x+t*.2+.5*f)+m.y*.35);}
  float v=.5+.5*sin(p.x+p.y);float w=.5+.5*sin(p.x*1.3-p.y*.7+t*.15);
  vec3 c=mix(vec3(.08,.03,.2),vec3(.48,.24,1.),smoothstep(.2,.9,v));
  c=mix(c,vec3(1.,.31,.64),smoothstep(.55,1.,w)*.55);
  c=mix(c,vec3(1.,.55,.21),smoothstep(.82,1.,v)*.8);
  c*=smoothstep(1.6,.2,length(uv*vec2(.7,1.1)));
  gl_FragColor=vec4(c*.9,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
  const mouse = {x: 0, y: 0, tx: 0, ty: 0};
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = .5 - e.clientY / innerHeight; });
  let vis = true;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !RM) requestAnimationFrame(f); }).observe(c);
  const fit = () => { c.width = c.clientWidth * .6; c.height = c.clientHeight * .6; gl.viewport(0, 0, c.width, c.height); };
  new ResizeObserver(() => { fit(); f(performance.now()); }).observe(c);
  function f(now) {
    mouse.x += (mouse.tx - mouse.x) * .04; mouse.y += (mouse.ty - mouse.y) * .04;
    gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, RM ? 8 : now / 1000); gl.uniform2f(uM, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (vis && !RM) requestAnimationFrame(f);
  }
  fit(); requestAnimationFrame(f);
})();

/* ---------- originkit Accretion Disc → tokamak, řízený scrollem (scrollytelling) ---------- */
let heat = 0; // 0–3 podle aktivního kroku
(function steps() {
  const lis = [...document.querySelectorAll('#steps li')];
  const set = i => { heat = i; lis.forEach((l, k) => l.classList.toggle('active', k === i)); $('#stagelabel').textContent = `krok ${i + 1} ze 4`; };
  const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(lis.indexOf(e.target)); }), {rootMargin: '-45% 0px -45% 0px'});
  lis.forEach(l => sio.observe(l));
  set(0);
})();

(function torus() {
  if (!$('#torus').getContext) return;
  const N = innerWidth < 860 ? 900 : 1800, R = 1, r = .36;
  // barvy jádra / středu / okraje podle kroku: studená fialová → rozžhavená žlutobílá
  const PAL = [
    [[200, 170, 255], [123, 60, 255], [25, 211, 197]],
    [[255, 170, 220], [255, 79, 163], [123, 60, 255]],
    [[255, 220, 170], [255, 90, 54], [255, 79, 163]],
    [[255, 250, 210], [255, 210, 63], [255, 90, 54]]
  ];
  const P = Array.from({length: N}, () => ({u: Math.random() * 6.283, v: Math.random() * 6.283, rr: r * Math.sqrt(Math.random()), s: .6 + Math.random() * .8}));
  let last = 0, hs = 0;
  loop($('#torus'), (ctx, w, h, t) => {
    const dt = last ? Math.min(50, t - last) : 16; last = t;
    hs += (heat - hs) * (RM ? 1 : .05);
    const pal = PAL[Math.round(hs)], speed = .5 + hs * .5;
    ctx.clearRect(0, 0, w, h);
    const S = Math.min(w, h) * .36, cx = w / 2, cy = h / 2, tilt = .55, spin = t * .00012;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const proj = (x, y, z) => {
      const xr = x * Math.cos(spin) - z * Math.sin(spin), zr = x * Math.sin(spin) + z * Math.cos(spin);
      const y2 = y * ct - zr * st, z2 = y * st + zr * ct, k = 3.2 / (3.2 + z2);
      return [cx + xr * S * k, cy + y2 * S * k, z2, k];
    };
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 12; i++) {
      const u = i / 12 * 6.283;
      ctx.beginPath();
      for (let j = 0; j <= 40; j++) {
        const v = j / 40 * 6.283, rc = r + .2;
        const [x, y] = proj((R + rc * Math.cos(v)) * Math.cos(u), rc * Math.sin(v) * 1.1, (R + rc * Math.cos(v)) * Math.sin(u));
        j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = heat >= 1 ? 'rgba(25,211,197,.35)' : 'rgba(200,180,255,.15)'; ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const [lw, a] of [[S * .34, .05], [S * .18, .07], [S * .06, .12]]) {
      ctx.beginPath();
      for (let j = 0; j <= 80; j++) { const u = j / 80 * 6.283; const [x, y] = proj(R * Math.cos(u), 0, R * Math.sin(u)); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.lineWidth = lw; ctx.strokeStyle = `rgba(${pal[1]},${a * (1 + hs * .4)})`; ctx.stroke();
    }
    for (const p of P) {
      if (!RM) { p.u += .0011 * dt * p.s * speed; p.v += .0042 * dt * p.s * speed; }
      const [x, y, z, k] = proj((R + p.rr * Math.cos(p.v)) * Math.cos(p.u), p.rr * Math.sin(p.v), (R + p.rr * Math.cos(p.v)) * Math.sin(p.u));
      const core = 1 - p.rr / r;
      ctx.fillStyle = `rgba(${core > .55 ? pal[0] : core > .25 ? pal[1] : pal[2]},${(core > .55 ? .6 : .45) * k})`;
      const sz = (1.3 + core * 2) * k * (z < 0 ? 1.15 : .9);
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
    // krok 3: neutrony vylétají ven
    if (heat >= 2 && !RM) for (let i = 0; i < 14; i++) {
      const a = (t * .0004 + i * .449) % 1, ang = i * 2.4;
      const [x, y] = proj(Math.cos(ang) * (R + a * .9), Math.sin(i) * .1, Math.sin(ang) * (R + a * .9));
      ctx.fillStyle = `rgba(25,211,197,${1 - a})`; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  });
})();

/* ---------- originkit Globe ---------- */
(function globe() {
  const canvas = $('#globe');
  if (!canvas.getContext) return;
  const dots = [];
  for (let la = -84; la <= 84; la += 6) {
    const n = Math.max(6, Math.round(60 * Math.cos(la * Math.PI / 180)));
    for (let k = 0; k < n; k++) dots.push([la * Math.PI / 180, k / n * 2 * Math.PI]);
  }
  const rad = d => d * Math.PI / 180;
  let rot = rad(-15), target = null, sel = -1, drag = null, idle = 0;
  let tilt = rad(35), tiltT = tilt; // náklon se dorovná na zeměpisnou šířku vybraného místa
  const g = loop(canvas, (ctx, w, h, t) => {
    tilt += (tiltT - tilt) * (RM ? 1 : .08);
    if (target !== null) {
      const d = ((target - rot + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      rot += d * .08; if (Math.abs(d) < .002) target = null;
    } else if (!drag && !RM && t > idle) rot -= .0022;
    ctx.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * .44, cx = w / 2, cy = h / 2;
    const pr = (la, lo) => {
      const x = Math.cos(la) * Math.sin(lo + rot), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo + rot);
      const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
      return [cx + x * R, cy - y2 * R, z2];
    };
    const gr = ctx.createRadialGradient(cx - R * .3, cy - R * .4, R * .1, cx, cy, R * 1.08);
    gr.addColorStop(0, 'rgba(123,60,255,.55)'); gr.addColorStop(.7, 'rgba(255,79,163,.12)'); gr.addColorStop(1, 'rgba(20,12,53,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R * 1.08, 0, 7); ctx.fill();
    for (const [la, lo] of dots) {
      const [x, y, z] = pr(la, lo);
      ctx.fillStyle = z > 0 ? `rgba(25,211,197,${.2 + z * .6})` : 'rgba(200,190,255,.06)';
      const s = z > 0 ? 1.8 : 1; ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    ctx.font = '600 14px General Sans, system-ui'; ctx.textBaseline = 'middle';
    SITES.forEach((s, i) => {
      const [x, y, z] = pr(rad(s.lat), rad(s.lon));
      if (z < -.05) return;
      const on = i === sel, pulse = RM ? 0 : (t / 900 + i * .3) % 1;
      ctx.strokeStyle = `rgba(255,210,63,${(1 - pulse) * .9})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, 4 + pulse * 16, 0, 7); ctx.stroke();
      ctx.fillStyle = on ? '#fff' : '#ffd23f'; ctx.beginPath(); ctx.arc(x, y, on ? 6 : 4, 0, 7); ctx.fill();
      if (on) {
        ctx.fillStyle = '#fff'; ctx.fillText(s.n, x + 12, y);
        for (let k = 0; k < 3; k++) { const ph = RM ? k / 3 : (t / 1400 + k / 3) % 1; ctx.strokeStyle = `rgba(25,211,197,${(1 - ph) * .8})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 6 + ph * 40, 0, 7); ctx.stroke(); }
      }
    });
  });
  canvas.addEventListener('pointerdown', e => { drag = {x: e.clientX, r: rot}; target = null; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (drag) { rot = drag.r + (e.clientX - drag.x) * .008; if (RM) g.redraw(); } });
  const end = () => { drag = null; idle = performance.now() + 2500; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  $('#sites').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    sel = +b.dataset.i;
    document.querySelectorAll('#sites button').forEach(x => x.setAttribute('aria-pressed', x === b));
    target = -rad(SITES[sel].lon); tiltT = rad(SITES[sel].lat); idle = performance.now() + 4000;
    if (RM) { rot = target; target = null; tilt = tiltT; g.redraw(); }
  });
})();

/* ---------- menu ☰ na mobilu ---------- */
(function menu() {
  const b = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (!b) return;
  b.addEventListener('click', () => { const o = nav.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? '✕' : '☰'; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) b.click(); });
})();

/* ---------- šipky ← → mezi stránkami (ne v polích formuláře) ---------- */
addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.target.closest('input,textarea,select,[contenteditable]')) return;
  const a = document.querySelector(e.key === 'ArrowRight' ? '[data-key=next]' : e.key === 'ArrowLeft' ? '[data-key=prev]' : null);
  if (a) location.href = a.href;
});

/* ---------- přechody mezi stránkami: přerušený přechod (např. stránka na pozadí) není chyba ---------- */
const quiet = vt => vt && [vt.ready, vt.finished, vt.updateCallbackDone].forEach(p => p && p.catch(() => {}));
addEventListener('pageswap', e => quiet(e.viewTransition));
addEventListener('pagereveal', e => quiet(e.viewTransition));


/* ================= vylepšení „poslední dílo“ ================= */

/* ---------- intro preloader (21st arc-preloader): jen při první návštěvě v relaci ---------- */
(function intro() {
  const el = document.getElementById('intro');
  if (!el || !document.documentElement.classList.contains('intro')) { el && el.remove(); return; }
  const n = document.getElementById('introN'), t0 = performance.now(), dur = 1100;
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
    n.textContent = '100';
    el.classList.add('out');
    setTimeout(() => { el.remove(); document.documentElement.classList.remove('intro'); }, 700);
  };
  (function tick(now) { if (done) return; const p = Math.min(1, (now - t0) / dur); n.textContent = Math.round((1 - (1 - p) ** 2) * 100); p < 1 ? requestAnimationFrame(tick) : finish(); })(t0);
  el.addEventListener('click', finish);
  addEventListener('keydown', finish, {once: true});
})();

/* ---------- marquee reaguje na rychlost scrollu (21st scroll-velocity-text) ---------- */
(function velocity() {
  const tracks = [...document.querySelectorAll('.marquee.velo .track')];
  if (!tracks.length || RM) return;
  const st = tracks.map((t, i) => ({t, x: 0, dir: i % 2 ? 1 : -1}));
  let lastY = scrollY, v = 0;
  tracks.forEach(t => { t.style.animation = 'none'; });
  (function f() {
    const dy = scrollY - lastY; lastY = scrollY;
    v += (Math.max(-60, Math.min(60, dy)) - v) * .1;
    for (const o of st) {
      const half = o.t.scrollWidth / 2;
      o.x += o.dir * (1.1 + Math.abs(v) * .5);
      if (o.x < -half) o.x += half; if (o.x > 0) o.x -= half;
      o.t.style.transform = `translateX(${o.x}px) skewX(${v * -.35}deg)`;
    }
    requestAnimationFrame(f);
  })();
})();

/* ---------- Proč: nadpis se při scrollu plní barvou (21st scroll-fill-headline) ---------- */
(function fill() {
  const el = document.querySelector('.fill'); if (!el) return;
  const f = () => { const r = el.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .9 - r.top) / (innerHeight * .55))); el.style.setProperty('--p', (RM ? 100 : p * 100) + '%'); };
  onScroll.push(f); f();
})();

/* ---------- Závod: osa se kreslí se scrollem (21st svg-follow-scroll) ---------- */
(function draw() {
  const el = document.getElementById('timeline'); if (!el || RM) return;
  const f = () => { const r = el.getBoundingClientRect(); el.style.setProperty('--draw', Math.max(0, Math.min(1, (innerHeight * .75 - r.top) / r.height)).toFixed(3)); };
  onScroll.push(f); f();
})();

/* ---------- patička: wordmark se rozsvítí pod myší ---------- */
document.querySelectorAll('.wordmark').forEach(w => w.parentElement.addEventListener('pointermove', e => {
  const r = w.getBoundingClientRect();
  w.style.setProperty('--x', e.clientX - r.left + 'px'); w.style.setProperty('--y', e.clientY - r.top + 'px');
}));

/* ---------- Proč: živé Slunce s erupcemi (originkit solar-flare) ---------- */
(function sun() {
  const c = document.getElementById('sun'); if (!c || !c.getContext) return;
  const cells = Array.from({length: 220}, () => ({la: Math.asin(Math.random() * 2 - 1), lo: Math.random() * 6.283, s: .03 + Math.random() * .05, k: Math.random()}));
  const flares = Array.from({length: 6}, (_, i) => ({a: i * 1.05 + Math.random(), w: .12 + Math.random() * .12, h: 1.25 + Math.random() * .35, sp: .3 + Math.random() * .6}));
  loop(c, (ctx, w, h, t) => {
    const R = Math.min(w, h) * .29, cx = w / 2, cy = h / 2, rot = t * .00004;
    ctx.clearRect(0, 0, w, h);
    let g = ctx.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.62);
    g.addColorStop(0, 'rgba(255,160,60,.55)'); g.addColorStop(.4, 'rgba(255,90,54,.18)'); g.addColorStop(1, 'rgba(255,79,163,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.62, 0, 7); ctx.fill(); // záře se musí vejít do canvasu, jinak je vidět hrana
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 120; i++) { // paprsky koróny
      const a = i / 120 * 6.283 + rot * 2, l = R * (1.08 + .22 * (.5 + .5 * Math.sin(i * 12.9 + t * .0012)));
      ctx.strokeStyle = 'rgba(255,170,80,.12)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * .98, cy + Math.sin(a) * R * .98); ctx.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); ctx.stroke();
    }
    for (const f of flares) { // protuberance: smyčky plazmatu nad okrajem
      const a = f.a + rot * 3, hh = R * (f.h + .12 * Math.sin(t * .001 * f.sp + f.a)), a1 = a - f.w, a2 = a + f.w;
      for (const [lw, al] of [[9, .12], [3.5, .5]]) {
        ctx.strokeStyle = `rgba(255,${lw > 5 ? 90 : 150},70,${al})`; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R);
        ctx.bezierCurveTo(cx + Math.cos(a1 - .1) * hh, cy + Math.sin(a1 - .1) * hh, cx + Math.cos(a2 + .1) * hh, cy + Math.sin(a2 + .1) * hh, cx + Math.cos(a2) * R, cy + Math.sin(a2) * R);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    g = ctx.createRadialGradient(cx - R * .25, cy - R * .25, R * .05, cx, cy, R);
    g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, '#ffd23f'); g.addColorStop(.75, '#ff7a2d'); g.addColorStop(1, '#d9301a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    for (const p of cells) { // granulace povrchu, otáčí se se Sluncem
      const lo = p.lo + rot * 6, z = Math.cos(p.la) * Math.cos(lo); if (z < 0) continue;
      const x = cx + Math.cos(p.la) * Math.sin(lo) * R, y = cy - Math.sin(p.la) * R, fl = .5 + .5 * Math.sin(t * .002 + p.k * 20);
      ctx.fillStyle = p.k > .5 ? `rgba(255,250,210,${.18 * fl * z})` : `rgba(170,30,10,${.22 * fl * z})`;
      ctx.beginPath(); ctx.arc(x, y, R * p.s * (.6 + .4 * z), 0, 7); ctx.fill();
    }
    ctx.restore();
  });
})();

/* ---------- Kalkulačka: neonové kruhy za výsledkem (21st shader-animation) ---------- */
(function rings() {
  const c = document.getElementById('rings'); if (!c || !c.getContext) return;
  let pw = ringPower;
  loop(c, (ctx, w, h, t) => {
    pw += (ringPower - pw) * .05;
    ctx.clearRect(0, 0, w, h);
    const cx = w * .72, cy = h * .32, maxR = Math.hypot(w, h) * .8, n = 7 + Math.round(pw * 10);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const ph = ((i / n) + t * .00012 * (1 + pw * 2)) % 1, r = ph * maxR, a = (1 - ph) * (.25 + pw * .35);
      const col = ['255,90,54', '255,79,163', '123,60,255', '255,210,63'][i % 4];
      ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = 2 + (1 - ph) * 6;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  });
})();

/* ---------- Závod: synthwave krajina se Sluncem na obzoru (originkit wire-terrain) ---------- */
(function terrain() {
  const c = document.getElementById('terrain'); if (!c || !c.getContext) return;
  loop(c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const hy = h * .62, sr = Math.min(w, h) * .3, sx = w * .62;
    // Slunce s pruhy
    const g = ctx.createLinearGradient(0, hy - sr * 1.6, 0, hy);
    g.addColorStop(0, '#ffd23f'); g.addColorStop(1, '#ff4fa3');
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, hy); ctx.clip();
    ctx.shadowColor = 'rgba(255,120,80,.9)'; ctx.shadowBlur = 40;
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, hy - sr * .35, sr, 0, 7); ctx.fill();
    ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 7; i++) { const y = hy - sr * .35 + i * sr * .16 - sr * .05, hgt = 2 + i * 1.6; ctx.fillRect(sx - sr, y, sr * 2, hgt); }
    ctx.restore();
    // terén: perspektivní mřížka, která jede k divákovi
    ctx.fillStyle = 'rgba(20,12,53,.92)'; ctx.fillRect(0, hy, w, h - hy);
    ctx.strokeStyle = 'rgba(25,211,197,.85)'; ctx.lineWidth = 1.2; ctx.shadowColor = '#19d3c5'; ctx.shadowBlur = 8;
    const off = RM ? 0 : (t * .00045) % 1;
    for (let i = 0; i < 14; i++) { const z = (i + off) / 14, y = hy + (h - hy) * z * z; ctx.globalAlpha = .25 + z * .75; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
    for (let i = -18; i <= 18; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * w * .012, hy); ctx.lineTo(w / 2 + i * w * .16, h); ctx.stroke(); }
    ctx.shadowBlur = 0;
    // hory na obzoru
    ctx.fillStyle = '#140c35'; ctx.beginPath(); ctx.moveTo(0, hy);
    for (let x = 0; x <= w; x += w / 40) { const k = x / w; ctx.lineTo(x, hy - Math.abs(Math.sin(k * 9) * Math.sin(k * 3.3)) * h * .12 * (k < .45 || k > .8 ? 1 : .25)); }
    ctx.lineTo(w, hy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,79,163,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(w, hy); ctx.stroke();
  });
})();
