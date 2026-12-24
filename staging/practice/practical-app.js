window.SITE_STAGE = true;
/* Built from U3-Practical-Practice.html by build-app.py. Do not edit; edit the vault file and publish. */
// Unit 1 phase-change sim as a component: window.PhaseSim(host, opts) -> api.
// Used by U1-Phase-Change-Sim.html (the explore page, layout 'page') and by the targets practice
// (U3-Practical-Practice.html, layout 'pic': fits the 900 x 580 practice picture). One source for both.
// The model, molecules and drawing are described in U1-Phase-Change-Sim.html's header comment (v1-v4, 2026-12-15).
//
// opts: layout 'page' | 'pic'; hide { status, therm, bars, graph } (each covers that readout); onStepEnd(code);
//   plus the explore page's URL options as strings: E, heat, step, stepOnly, go, speed, fast, view, graph, macro, advance, debug.
// api: showCurve(dir, { at, glow, letters }), curveAt(x, y) (12/16), jump(code, { go, stepOnly }) (code h0-h4 heating steps, c4-c0 cooling steps), stop(), setHide(h),
//   set({ view, graph, speed, macro }), energy, temp, seg, running, STEP_NAME, root.
(function () {
'use strict';
if (window.PhaseSim) return;
const CSS = `
.psim { font-family: Lexend, "Segoe UI", Helvetica, Arial, sans-serif; color: #222; }
.psim canvas { display: block; width: 100%; height: auto; }
.psim button { font-family: inherit; font-size: 17px; padding: 8px 14px; border-radius: 10px; border: 2px solid #555; background: #fff; cursor: pointer; color: #222; }
.psim button.on { background: #333; color: #fff; border-color: #333; }
.psim button:disabled { opacity: 0.4; cursor: default; }
.psim button.heat.on { background: #E8590C; border-color: #E8590C; }
.psim button.cool.on { background: #1C7ED6; border-color: #1C7ED6; }
.psim .small { font-size: 15px; padding: 5px 10px; }
.psim .label { font-size: 15px; color: #555; }
.psim .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
.psim .panel { border: 1px solid #ddd; border-radius: 10px; padding: 8px; margin-bottom: 12px; position: relative; background: #fff; }
.psim .steps .row { gap: 5px; margin-bottom: 5px; }
.psim button.step { font-size: 14px; padding: 4px 8px; border-width: 1.5px; }
.psim .steplab { width: 62px; }
.psim .tabs button { border-radius: 10px 10px 0 0; border-bottom: none; }
.psim [data-id="status"] { font-size: 24px; font-weight: 700; min-height: 34px; margin: 0 0 4px 40px; }
.psim .cover { position: absolute; inset: 0; border-radius: 10px; background: #E9ECEF; display: flex; align-items: center; justify-content: center;
  font-size: 34px; font-weight: 700; color: #777; }
.psim .cover[hidden] { display: none; }
.psim.page { display: grid; grid-template-columns: minmax(0, 1fr) minmax(320px, 1fr); gap: 20px; align-items: start; }
.psim.pic { display: grid; grid-template-columns: 500px 384px; gap: 16px; width: 900px; height: 580px; box-sizing: border-box; padding: 4px; background: #fff; }
.psim.pic [data-id="status"] { font-size: 20px; min-height: 28px; margin: 0 0 2px 36px; }
.psim.pic .panel { padding: 4px; margin-bottom: 8px; }
.psim.pic .row { margin-bottom: 6px; gap: 5px; flex-wrap: nowrap; }
.psim.pic button { font-size: 13px; padding: 4px 6px; white-space: nowrap; }
.psim.pic .tabs button { font-size: 13px; padding: 3px 8px; }
`;
const STEP_ROWS = `<div class="label" style="margin-bottom:4px">Jump to a step:</div>
  <div class="row"><span class="label steplab">Heating:</span>
    <button class="step" data-step="h0">Ice warms</button><button class="step" data-step="h1">Melting</button><button class="step" data-step="h2">Liquid warms</button><button class="step" data-step="h3">Boiling</button><button class="step" data-step="h4">Vapor warms</button></div>
  <div class="row" style="margin-bottom:0"><span class="label steplab">Cooling:</span>
    <button class="step" data-step="c4">Vapor cools</button><button class="step" data-step="c3">Condensation</button><button class="step" data-step="c2">Liquid cools</button><button class="step" data-step="c1">Freezing</button><button class="step" data-step="c0">Ice cools</button></div>`;
const GRAPH = (cls) => `<div class="tabs row" style="margin-bottom:0">
      <button class="${cls}" data-graph="time">Temperature over time</button>
      <button class="${cls}" data-graph="energy">Temperature and total energy</button>
    </div>
    <div class="panel" style="border-top-left-radius:0"><canvas data-id="graph" width="520" height="300"></canvas><div class="cover" data-cover="graph" hidden>?</div></div>`;
const BARS = `<div class="panel"><canvas data-id="bars" width="520" height="220"></canvas><div class="cover" data-cover="bars" hidden>?</div></div>`;
const TPL = {
  page: `<section>
    <div data-id="status"></div>
    <canvas data-id="box" width="560" height="520"></canvas>
    <div class="panel steps" style="margin:4px 0 0 40px">${STEP_ROWS}</div>
  </section>
  <section>
    <div class="row">
      <button class="cool" data-heat="-1">❄️ Remove heat</button>
      <button data-heat="0">Stop</button>
      <button class="heat" data-heat="1">🔥 Add heat</button>
    </div>
    <div class="row">
      <span class="label">Speed:</span>
      <button class="small" data-speed="slow">🐢 Slow</button><button class="small" data-speed="normal">Normal</button><button class="small" data-speed="fast">⏩ Fast</button>
      <button data-id="reset" class="small" style="margin-left:auto">Start over</button>
    </div>
    <div class="row">
      <span class="label">Molecules:</span>
      <button class="small" data-view="h2o">H₂O</button><button class="small" data-view="dot">Circles</button>
      <button data-id="macro" class="small">Show ice and water</button>
    </div>
    ${BARS}
    ${GRAPH('small')}
  </section>`,
  pic: `<div>
    <div data-id="status"></div>
    <canvas data-id="box" width="560" height="520"></canvas>
  </div>
  <div>
    <div class="row">
      <button data-act="replay" hidden>▶ Run it again</button>
      <button data-speed="slow">🐢 Slow</button><button data-speed="normal">Normal</button>
      <button data-view="h2o">H₂O</button><button data-view="dot">Circles</button>
    </div>
    ${BARS}
    ${GRAPH('')}
  </div>`
};
function injectCSS() {
  if (document.getElementById('psim-css')) return;
  const s = document.createElement('style'); s.id = 'psim-css'; s.textContent = CSS; document.head.appendChild(s);
}
window.PhaseSim = function (host, opts) {
  opts = opts || {};
  injectCSS();
  const root = document.createElement('div');
  root.className = 'psim ' + (opts.layout === 'pic' ? 'pic' : 'page');
  root.innerHTML = TPL[opts.layout === 'pic' ? 'pic' : 'page'];
  if (host) host.appendChild(root);
  const $ = id => root.querySelector('[data-id="' + id + '"]');
  const P = { get: k => opts[k] === undefined || opts[k] === null ? null : String(opts[k]) };
  const FONT = 'Lexend, "Segoe UI", Helvetica, Arial, sans-serif';

  // ---------- energy model (per gram of water, measured from ice at -40 °C) ----------
  const TMIN = -40, TMAX = 140, C_ICE = 2.09, LF = 334, C_W = 4.18, LV = 2257, C_ST = 2.01;
  const E1 = C_ICE * (0 - TMIN), E2 = E1 + LF, E3 = E2 + C_W * 100, E4 = E3 + LV, E5 = E4 + C_ST * (TMAX - 100);
  function model(E) {
    if (E <= E1) return { T: TMIN + E / C_ICE, fs: 1, fg: 0, seg: 'ice' };
    if (E < E2) return { T: 0, fs: 1 - (E - E1) / LF, fg: 0, seg: 'melt' };
    if (E <= E3) return { T: (E - E2) / C_W, fs: 0, fg: 0, seg: 'water' };
    if (E < E4) return { T: 100, fs: 0, fg: (E - E3) / LV, seg: 'boil' };
    return { T: 100 + (E - E4) / C_ST, fs: 0, fg: 1, seg: 'steam' };
  }
  const RATE = 20;                                  // J/g per second of sim time
  const keFrac = T => (T + 100) / (TMAX + 100);     // never zero
  const peFrac = E => 0.06 + 0.94 * (Math.min(Math.max(E - E1, 0), LF) + Math.min(Math.max(E - E3, 0), LV)) / (LF + LV);
  // display speed, px/s (exaggerated); same temperature = same speed in every phase. Steeper than a straight line so that each
  // warming or cooling step shows a speed change you can see (Adam, 12/16: water vapor cooling down, "the speed change is not
  // visibly obvious"): ice 8 -> 40 from -40 to 0 °C, liquid 40 -> 120 to 100 °C, vapor 120 -> 240 to 140 °C.
  const VT = [[-40, 8], [0, 40], [100, 120], [140, 240]];
  const vT = T => { for (let i = 1; i < VT.length; i++) if (T <= VT[i][0] || i === VT.length - 1) { const [a, va] = VT[i - 1], [b, vb] = VT[i]; return Math.max(4, va + (vb - va) * (T - a) / (b - a)); } };
  // The liquid's molecules are packed, so they change direction all the time, and that jostling looks faster than smooth
  // travel at the same speed (Adam, 12/16: during condensation "the liquid water molecules look faster than the water vapor").
  // Measured 12/16 at 100 °C: same path speed (141 vs 145 px/s), but the liquid travels half as far. The liquid is shown a
  // little slower to look the same. ~Claude's number, judged by eye only by Adam: change LIQ_LOOK if it still looks wrong.
  const LIQ_LOOK = 0.75;

  // ---------- geometry ----------
  const X0 = 40, X1 = 440, YT = 40, YF = 420, W = X1 - X0;
  const D = 20;                  // ice: distance between neighbouring molecules
  const RL = 21;                 // free molecules: contact distance
  const AL = 448, AS = Math.round(1.299 * D * D), RHO = AL / AS;   // area per molecule: liquid < ice, so ice floats
  const HALF = 52.25 * Math.PI / 180, HD = 6.8, RO = 6, RH = 3.6;
  const SQ3 = Math.sqrt(3);

  // honeycomb sites (local coords, y up)
  // The places span the whole container (Adam, 12/16: freezing "should naturally freeze where the liquid water is already",
  // not into an ice-cube shape). Heating starts from an ice cube (BLOCK); cooling ends in a layer across the container (LAYER).
  const sites = (function () {
    const BW = W - 15, BH = 160, raw = [];
    for (let j = -4; j < 12; j++) for (let i = -12; i < 22; i++) {
      const bx = i * SQ3 * D + j * SQ3 * D / 2, by = j * 1.5 * D;
      raw.push({ x: bx, y: by, sub: 0 }, { x: bx, y: by + D, sub: 1 });
    }
    let s = raw.filter(p => p.x >= -0.1 && p.x <= BW && p.y >= -0.1 && p.y <= BH);
    const nbs = arr => arr.forEach(p => { p.nb = arr.filter(q => q !== p && Math.abs(Math.hypot(q.x - p.x, q.y - p.y) - D) < 0.5); });
    for (let k = 0; k < 10; k++) { nbs(s); const keep = s.filter(p => p.nb.length >= 2); if (keep.length === s.length) break; s = keep; }
    nbs(s);
    const mx = Math.min(...s.map(p => p.x)), my = Math.min(...s.map(p => p.y));
    s.forEach((p, i) => { p.x -= mx; p.y -= my; p.i = i; p.ang = p.sub === 0 ? Math.PI / 2 : 37.75 * Math.PI / 180; });
    s.forEach(p => { p.nb = p.nb.map(q => q.i); });
    return s;
  })();
  const BLOCKW = Math.max(...sites.map(p => p.x));
  const BX = X0 + (W - BLOCKW) / 2;
  const CX = BLOCKW / 2, CY = Math.max(...sites.map(p => p.y)) / 2, SY = Math.max(...sites.map(p => p.y));
  const BLOCK = (function () {   // the ice cube: the middle 250 px, every molecule held by at least 2 neighbours
    let b = sites.filter(p => Math.abs(p.x - CX) <= 125);
    for (let k = 0; k < 10; k++) { const keep = b.filter(p => p.nb.filter(j => b.indexOf(sites[j]) >= 0).length >= 2); if (keep.length === b.length) break; b = keep; }
    return b.map(p => p.i);
  })();
  const N = BLOCK.length;
  // the same molecules as a layer across the container: whole rows of places from the top down; the last, part-full row is
  // spread evenly across the width (ends included), so the layer's bottom is flat
  const LAYER = (function () {
    const lv = {}; sites.forEach(p => { const k = Math.round(p.y); (lv[k] = lv[k] || []).push(p); });
    const out = [];
    Object.keys(lv).map(Number).sort((a, b) => b - a).forEach(k => {
      const row = lv[k].sort((a, b) => a.x - b.x), r = N - out.length;
      if (r <= 0) return;
      if (r >= row.length) { row.forEach(p => out.push(p.i)); return; }
      for (let q = 0; q < r; q++) out.push(row[r === 1 ? 0 : Math.round(q * (row.length - 1) / (r - 1))].i);
    });
    return out;
  })();

  // ---------- state ----------
  let hide = {}, E = 0, simT = 0, heat = 0, speed = 'normal', view = 'h2o', graphTab = 'time', macro = P.get('macro') !== '0';   // on unless macro=0 (Adam, 12/16: "show ice and water should be on by default")
  let mols = [], occ = new Array(sites.length).fill(-1), bubbles = [], hist = [], lastRec = -1, eMin = 0, eMax = 0;
  let curve = null;   // the whole-curve graph (showCurve), or null
  let paused = false, pauseSign = false;   // pause(): nothing moves and the clock stops (the graph doesn't run on); pauseSign: a big ⏸ (Adam, 12/16)
  let surfaceY = YF, crystalBottomY = YF, solidMinY = 0, cryBox = null;

  const rnd = (a, b) => a + Math.random() * (b - a);
  function randVel(m, v) { const a = rnd(0, 2 * Math.PI); m.vx = v * Math.cos(a); m.vy = v * Math.sin(a); }
  function newMol(id, i) { return { id, ph: 's', site: i, x: 0, y: 0, vx: 0, vy: 0, ang: sites[i].ang, av: 0, p1: rnd(0, 6.3), p2: rnd(0, 6.3), k1: rnd(0.8, 1.2), k2: rnd(0.8, 1.2), A: 1, fx: 0, fy: 0, sz: rnd(0.86, 1.14) }; }
  const count = (...phs) => mols.reduce((n, m) => n + (phs.indexOf(m.ph) >= 0 ? 1 : 0), 0);

  // ---------- where things are ----------
  function layout() {
    const occSites = sites.filter(p => occ[p.i] >= 0);
    const nL = count('l', 'b');
    const AL_tot = count('l') * AL + bubbles.reduce((a, bb) => a + Math.max(AL, Math.PI * bb.r * bb.r), 0);
    if (!occSites.length) { cryBox = null; surfaceY = YF - AL_tot / W; return; }
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    occSites.forEach(p => { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); });
    solidMinY = minY;
    const hc = maxY - minY + D, bw = maxX - minX + D, Ac = occSites.length * AS;
    const d = Math.min(hc, RHO * Ac / bw);          // how deep the ice sits in the liquid when it floats
    const sFloat = (AL_tot + bw * d) / W;
    let hb, s;
    if (nL > 0 && sFloat >= d) { s = sFloat; hb = s - d; }
    else { hb = 0; s = AL_tot / Math.max(40, W - bw); }
    surfaceY = YF - s;
    crystalBottomY = YF - hb - D / 2;
    cryBox = { x0: BX + minX - D / 2, x1: BX + maxX + D / 2, y0: crystalBottomY - (maxY - minY) - D / 2, y1: crystalBottomY + D / 2 };
  }
  function sitePos(i) { const p = sites[i]; return { x: BX + p.x, y: crystalBottomY - (p.y - solidMinY) }; }
  function occNb(i) { return sites[i].nb.reduce((n, j) => n + (occ[j] >= 0 ? 1 : 0), 0); }

  // ---------- phase changes, one molecule at a time ----------
  function centroid() {
    let x = 0, y = 0, n = 0;
    sites.forEach(p => { if (occ[p.i] >= 0) { x += p.x; y += p.y; n++; } });
    return n ? { x: x / n, y: y / n } : { x: CX, y: CY };
  }
  function meltOne(v) {
    const c = centroid(); let best = null, bs = 1e9;
    mols.forEach(m => {
      if (m.ph !== 's') return;
      const p = sites[m.site], s = occNb(m.site) * 1000 - Math.hypot(p.x - c.x, p.y - c.y) + rnd(0, 8);
      if (s < bs) { bs = s; best = m; }
    });
    if (!best) return false;
    const pos = sitePos(best.site);
    occ[best.site] = -1; best.site = -1; best.ph = 'l'; best.x = pos.x; best.y = pos.y; randVel(best, v); best.av = rnd(-3, 3);
    return true;
  }
  function freezeOne() {
    const liquid = mols.filter(m => m.ph === 'l');
    if (!liquid.length) return false;
    const any = occ.some(o => o >= 0);
    if (!any) {
      // the first molecule: ice starts at the top of the places in the middle (ice floats, so the layer forms at the surface)
      let first = -1, bs = -1e9;
      sites.forEach(p => { const s = p.y * 10 - Math.abs(p.x - CX) + rnd(0, 8); if (s > bs) { bs = s; first = p.i; } });
      occ[first] = 0; layout();
      const tp = sitePos(first);
      let m = liquid[0], bd = 1e9;
      liquid.forEach(q => { const d = Math.hypot(q.x - tp.x, q.y - tp.y); if (d < bd) { bd = d; m = q; } });
      occ[first] = m.id; m.site = first; m.ph = 'f';
      return true;
    }
    // after that: the open place on the crystal's edge that is closest to a liquid molecule, and that molecule joins it
    // (places that touch more of the crystal count as a little closer; higher places count as much closer, so the ice spreads
    // across the surface as a sheet first, then grows down into the water)
    let target = -1, mol = null, bs = 1e9;
    sites.forEach(p => {
      if (occ[p.i] >= 0) return;
      const n = occNb(p.i); if (n === 0) return;
      const tp = sitePos(p.i);
      const up = 30 * (SY - p.y) - 0.3 * Math.abs(p.x - CX);   // and a little toward the ends, so a part-full bottom row still reaches both sides
      liquid.forEach(q => { const s = Math.hypot(q.x - tp.x, q.y - tp.y) - 10 * (n - 1) + up; if (s < bs) { bs = s; target = p.i; mol = q; } });
    });
    if (target < 0) return false;
    occ[target] = mol.id; mol.site = target; mol.ph = 'f';
    return true;
  }
  const MAXB = 3;   // bubbles at once (Adam, 12/16: with many bubbles the liquid got pushed up above them; "fewer bubbles will get the point across")
  function boilOne(v) {
    const liquid = mols.filter(m => m.ph === 'l');
    if (!liquid.length) return false;
    if (bubbles.length >= MAXB) {   // enough bubbles: a molecule at the top of the liquid escapes straight into the air instead
      const m = liquid.reduce((a, q) => q.y < a.y ? q : a), a = rnd(-0.6, 0.6);
      m.ph = 'g'; m.vx = v * Math.sin(a); m.vy = -v * Math.cos(a); m.av = v / 30;
      return true;
    }
    // bubbles form at the heated bottom and rise through the liquid
    const deep = liquid.filter(m => m.y > YF - 40);
    const pool = deep.length ? deep : liquid, m = pool[Math.floor(Math.random() * pool.length)];
    m.ph = 'b'; m.vx = 0; m.vy = 0;
    const a = rnd(0, 2 * Math.PI);
    bubbles.push({ x: Math.max(X0 + RB, Math.min(X1 - RB, m.x)), y: Math.max(m.y, YF - 24), r: 3, mol: m, wob: rnd(0, 6.3), lx: 0, ly: 0, lvx: v * Math.cos(a), lvy: v * Math.sin(a) });
    return true;
  }
  function condenseOne() {
    let m = null;
    mols.forEach(q => { if (q.ph === 'g' && (!m || q.y > m.y)) m = q; });
    if (!m) return false;
    m.ph = 'l';
    return true;
  }
  function convert(maxSteps) {
    const st = model(E), v = vT(st.T);
    const nSt = Math.round(N * st.fs), nGt = Math.round(N * st.fg);
    for (let k = 0; k < maxSteps; k++) {
      const nS = count('s', 'f'), nG = count('g', 'b');
      let did = false;
      if (nS > nSt) did = meltOne(v) || did;
      else if (nS < nSt) did = freezeOne() || did;
      if (nG < nGt) did = boilOne(v) || did;
      else if (nG > nGt) did = condenseOne() || did;
      if (!did) break;
      layout();
    }
  }

  // ---------- start / start over ----------
  function init(e0, shape) {   // shape 'layer': the ice is a layer across the container (it froze there); otherwise an ice cube
    E = Math.max(0, Math.min(E5, e0)); simT = 0; hist = []; curve = null; lastRec = -1; eMin = eMax = E; bubbles = [];
    occ = sites.map(() => -1); mols = (shape === 'layer' ? LAYER : BLOCK).map((si, id) => { occ[si] = id; return newMol(id, si); });
    const st = model(E), v = vT(st.T);
    layout();
    const nSt = Math.round(N * st.fs), nGt = Math.round(N * st.fg);
    while (count('s') > nSt) meltOne(v);
    layout();
    // spread the free molecules out: liquid in the liquid region, vapor through the box
    const liquid = mols.filter(m => m.ph === 'l');
    liquid.slice(0, nGt).forEach(m => { m.ph = 'g'; });
    layout();
    mols.forEach(m => {
      if (m.ph === 'l') { m.x = rnd(X0 + 15, X1 - 15); m.y = rnd(Math.max(surfaceY, YT + 15), YF - 12); }
      if (m.ph === 'g') { m.x = rnd(X0 + 15, X1 - 15); m.y = rnd(YT + 15, Math.max(YT + 20, surfaceY - 10)); }
      if (m.ph === 'l' || m.ph === 'g') { randVel(m, v); m.av = rnd(-3, 3); }
    });
    for (let k = 0; k < 240; k++) physics(1 / 120);   // let them settle before the first frame
    record(true);
  }

  // ---------- motion ----------
  const RB = 28;                 // full bubble radius
  const KREP = 1600, KATT = 220, GL = 300, KC = 40;
  function physics(dt) {
    const st = model(E), v = vT(st.T);
    const free = mols.filter(m => m.ph === 'l' || m.ph === 'g');
    const solids = mols.filter(m => m.ph === 's');
    const sp = solids.map(m => sitePos(m.site));
    free.forEach(m => { m.fx = 0; m.fy = 0; });
    for (let i = 0; i < free.length; i++) {
      const a = free[i];
      for (let j = i + 1; j < free.length; j++) {
        // contact distances vary a little from molecule to molecule, so the liquid can't settle into neat rows
        const b = free[j], dx = b.x - a.x, dy = b.y - a.y, r = Math.hypot(dx, dy), rc = RL * (a.sz + b.sz) / 2;
        if (r < 0.01 || r > 1.6 * RL) continue;
        let f = 0;
        if (r < rc) f = KREP * (rc - r);
        else if (a.ph === 'l' && b.ph === 'l') f = -KATT;
        const ux = dx / r, uy = dy / r;
        a.fx -= f * ux; a.fy -= f * uy; b.fx += f * ux; b.fy += f * uy;
      }
      for (let k = 0; k < sp.length; k++) {
        const dx = a.x - sp[k].x, dy = a.y - sp[k].y, r = Math.hypot(dx, dy);
        if (r < RL && r > 0.01) { const f = KREP * 1.5 * (RL - r); a.fx += f * dx / r; a.fy += f * dy / r; }
      }
      if (a.ph === 'l') {
        bubbles.forEach(bb => {
          const dx = a.x - bb.x, dy = a.y - bb.y, r = Math.hypot(dx, dy), R = bb.r + 9;
          if (r < R && r > 0.01) { const f = KREP * 2.5 * (R - r); a.fx += f * dx / r; a.fy += f * dy / r; }
        });
        a.fy += GL;
        if (a.y < surfaceY + 10) a.fy += Math.min(2500, KC * (surfaceY + 10 - a.y) * 10);
      }
    }
    const cap = 2 * v + 60;
    free.forEach(m => {
      m.vx += m.fx * dt; m.vy += m.fy * dt;
      const s = Math.hypot(m.vx, m.vy); if (s > cap) { m.vx *= cap / s; m.vy *= cap / s; }
      m.x += m.vx * dt; m.y += m.vy * dt; m.ang += m.av * dt;
      const r = 9;
      if (m.x < X0 + r) { m.x = X0 + r; m.vx = Math.abs(m.vx); }
      if (m.x > X1 - r) { m.x = X1 - r; m.vx = -Math.abs(m.vx); }
      if (m.y < YT + r) { m.y = YT + r; m.vy = Math.abs(m.vy); }
      if (m.y > YF - r) { m.y = YF - r; m.vy = -Math.abs(m.vy); }
      // nothing gets inside the ice block: move it to the nearest edge
      const c = cryBox;
      if (c && m.x > c.x0 - 6 && m.x < c.x1 + 6 && m.y > c.y0 - 6 && m.y < c.y1 + 6) {
        // a layer across the whole container has no room at its sides: then only up or down
        const dl = c.x0 - 6 > X0 + 10 ? m.x - (c.x0 - 6) : 1e9, dr = c.x1 + 6 < X1 - 10 ? c.x1 + 6 - m.x : 1e9, du = m.y - (c.y0 - 6), dd = c.y1 + 6 - m.y;
        const mn = Math.min(dl, dr, du * 4, c.y1 < YF - 20 ? dd : 1e9);   // slide off the sides rather than sit on top
        if (mn === dl) { m.x = c.x0 - 6; m.vx = -Math.abs(m.vx); }
        else if (mn === dr) { m.x = c.x1 + 6; m.vx = Math.abs(m.vx); }
        else if (mn === du * 4) { m.y = c.y0 - 6; m.vy = -Math.abs(m.vy); }
        else { m.y = c.y1 + 6; m.vy = Math.abs(m.vy); }
      }
    });
    // keep each group's average speed at the temperature's speed
    ['l', 'g'].forEach(ph => {
      const g = free.filter(m => m.ph === ph); if (!g.length) return;
      const mean = g.reduce((s, m) => s + Math.hypot(m.vx, m.vy), 0) / g.length, vt = ph === 'l' ? LIQ_LOOK * v : v;
      if (mean < 1) { g.forEach(m => randVel(m, vt)); return; }
      const k = 1 + (vt / mean - 1) * Math.min(1, 12 * dt);
      g.forEach(m => { m.vx *= k; m.vy *= k; m.av = Math.sign(m.av || 1) * v / 30; });
    });
    // ice molecules vibrate in place, at the same speed as free molecules at that temperature
    const A = Math.min(4, Math.max(1, v / 14)), w = v / A;
    mols.forEach(m => { if (m.ph === 's') { m.p1 += m.k1 * w * dt; m.p2 += m.k2 * w * dt; m.A = A; } });
    // molecules moving into the ice structure
    mols.forEach(m => {
      if (m.ph !== 'f') return;
      const tp = sitePos(m.site), dx = tp.x - m.x, dy = tp.y - m.y, r = Math.hypot(dx, dy), step = Math.max(60, 1.5 * v) * dt;
      if (r <= step + 1) { m.ph = 's'; m.x = tp.x; m.y = tp.y; m.ang = sites[m.site].ang; }
      else { m.x += dx / r * step; m.y += dy / r * step; m.ang += (sites[m.site].ang - m.ang) * Math.min(1, 6 * dt); }
    });
    // bubbles rise and pop at the surface
    bubbles = bubbles.filter(bb => {
      // first the bubble pushes its neighbours away to make room, then it rises
      if (bb.r < RB) { bb.r = Math.min(RB, bb.r + 40 * dt); bb.y = Math.min(bb.y, YF - bb.r - 2); }
      else { bb.y -= 40 * dt; bb.wob += 4 * dt; bb.x += Math.sin(bb.wob) * 8 * dt; }
      bb.x = Math.max(X0 + bb.r, Math.min(X1 - bb.r, bb.x));
      // inside, the molecule moves freely, at the same speed as everything else at this temperature
      const m = bb.mol, lim = Math.max(0, bb.r - 8);
      bb.lx += bb.lvx * dt; bb.ly += bb.lvy * dt;
      const d = Math.hypot(bb.lx, bb.ly);
      if (d > lim && d > 0) {
        const nx = bb.lx / d, ny = bb.ly / d, dot = bb.lvx * nx + bb.lvy * ny;
        if (dot > 0) { bb.lvx -= 2 * dot * nx; bb.lvy -= 2 * dot * ny; }
        bb.lx = nx * lim; bb.ly = ny * lim;
      }
      const sp = Math.hypot(bb.lvx, bb.lvy) || 1; bb.lvx *= v / sp; bb.lvy *= v / sp;
      m.x = bb.x + bb.lx; m.y = bb.y + bb.ly; m.ang += v / 30 * dt;
      if (bb.r >= RB && bb.y <= surfaceY + 4) {
        m.ph = 'g'; m.vx = Math.max(-0.7 * v, Math.min(0.7 * v, bb.lvx)); m.vy = -Math.sqrt(Math.max(0, v * v - m.vx * m.vx)); m.av = v / 30;
        return false;
      }
      return true;
    });
  }

  // ---------- drawing ----------
  const box = $('box'), bx = box.getContext('2d');
  const bars = $('bars'), brx = bars.getContext('2d');
  const graph = $('graph'), gx = graph.getContext('2d');
  function hiDPI(c, ctx) {
    const r = window.devicePixelRatio || 1, w = c.width, h = c.height;
    c.width = w * r; c.height = h * r; c.style.aspectRatio = w + ' / ' + h; ctx.scale(r, r);
    c.dataset.w = w; c.dataset.h = h;   // drawing size before the screen scaling (the practice tutorials map points with it)
  }
  hiDPI(box, bx); hiDPI(bars, brx); hiDPI(graph, gx);

  function drawMol(ctx, x, y, ang) {
    if (view === 'dot') {
      ctx.beginPath(); ctx.arc(x, y, 7, 0, 2 * Math.PI); ctx.fillStyle = '#4A90D9'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#2C5F99'; ctx.stroke(); return;
    }
    [ang - HALF, ang + HALF].forEach(a => {
      ctx.beginPath(); ctx.arc(x + HD * Math.cos(a), y + HD * Math.sin(a), RH, 0, 2 * Math.PI);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#777'; ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(x, y, RO, 0, 2 * Math.PI); ctx.fillStyle = '#D9443A'; ctx.fill();
    ctx.lineWidth = 1.2; ctx.strokeStyle = '#8F2A23'; ctx.stroke();
  }
  function drawBox(now) {
    const st = model(E), v = vT(st.T), t = now / 1000;
    bx.clearRect(0, 0, 560, 520);
    // container with a lid (closed: the vapor stays inside)
    bx.fillStyle = '#F7FAFD'; bx.fillRect(X0, YT, W, YF - YT);
    bx.lineWidth = 4; bx.strokeStyle = '#444'; bx.strokeRect(X0 - 2, YT - 2, W + 4, YF - YT + 4);
    bx.fillStyle = '#666'; bx.fillRect(X0 - 8, YT - 12, W + 16, 8);
    // where each ice molecule is right now (vibrating around its place)
    const pos = {};
    mols.forEach(m => {
      if (m.ph !== 's') return;
      const p = sitePos(m.site);
      m.x = p.x + m.A * Math.sin(m.p1); m.y = p.y + m.A * Math.sin(m.p2);
      m.ang = sites[m.site].ang + 0.15 * Math.sin(0.7 * m.p1 + m.p2);
      pos[m.site] = m;
    });
    // the structure: lines between neighbouring ice molecules
    bx.lineWidth = 2.5; bx.strokeStyle = 'rgba(28, 126, 214, 0.45)'; bx.setLineDash([5, 4]);
    bx.beginPath();
    Object.keys(pos).forEach(k => {
      const a = pos[k];
      sites[a.site].nb.forEach(j => { if (j > a.site && pos[j]) { bx.moveTo(a.x, a.y); bx.lineTo(pos[j].x, pos[j].y); } });
    });
    bx.stroke(); bx.setLineDash([]);
    // bubbles
    bubbles.forEach(bb => {
      bx.beginPath(); bx.arc(bb.x, bb.y, bb.r, 0, 2 * Math.PI); bx.fillStyle = 'rgba(255,255,255,0.9)'; bx.fill();
      const growing = bb.r < RB;
      bx.lineWidth = growing ? 4 : 2.5; bx.strokeStyle = growing ? 'rgba(112,72,232,0.95)' : 'rgba(28,126,214,0.9)'; bx.stroke();
    });
    mols.forEach(m => drawMol(bx, m.x, m.y, m.ang));
    if (macro) drawMacro();
    if (paused && pauseSign) {   // a big pause sign, top middle of the container
      bx.fillStyle = 'rgba(255, 255, 255, 0.82)'; bx.beginPath(); bx.roundRect(X0 + W / 2 - 62, YT + 30, 124, 128, 14); bx.fill();
      bx.fillStyle = 'rgba(52, 58, 64, 0.88)'; bx.beginPath(); bx.roundRect(X0 + W / 2 - 30, YT + 44, 22, 74, 4); bx.roundRect(X0 + W / 2 + 8, YT + 44, 22, 74, 4); bx.fill();
      bx.font = '700 18px ' + FONT; bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.fillText('Paused', X0 + W / 2, YT + 140);
    }
    if (hide.therm) drawThermCover(); else drawThermometer(st.T);
    drawHeater(t);
  }
  // what you would see without a microscope: liquid water and ice drawn over the molecules (water vapor is invisible)
  function hull(pts) {
    const p = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y), cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lo = [], up = [];
    p.forEach(q => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    p.slice().reverse().forEach(q => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function drawMacro() {
    const liquid = mols.filter(m => m.ph === 'l');
    if (liquid.length) {
      const nb = 16, bw = W / nb, top = new Array(nb).fill(null);
      liquid.forEach(m => { const i = Math.min(nb - 1, Math.max(0, Math.floor((m.x - X0) / bw))); if (top[i] === null || m.y < top[i]) top[i] = m.y; });
      const t2 = top.map((y, i) => y !== null ? Math.max(y - 11, surfaceY - 25)
        : (top[i - 1] != null && top[i + 1] != null ? Math.max((top[i - 1] + top[i + 1]) / 2 - 11, surfaceY - 25) : YF));
      const sm = t2.map((y, i) => (t2[Math.max(0, i - 1)] + 2 * y + t2[Math.min(nb - 1, i + 1)]) / 4);
      bx.beginPath(); bx.moveTo(X0, YF); bx.lineTo(X0, sm[0]);
      sm.forEach((y, i) => bx.lineTo(X0 + (i + 0.5) * bw, y));
      bx.lineTo(X1, sm[nb - 1]); bx.lineTo(X1, YF); bx.closePath();
      bx.fillStyle = 'rgba(51, 133, 224, 0.5)'; bx.fill();
      bubbles.forEach(bb => { bx.beginPath(); bx.arc(bb.x, bb.y, bb.r, 0, 2 * Math.PI); bx.fillStyle = 'rgba(255,255,255,0.6)'; bx.fill(); });
    }
    const pts = mols.filter(m => m.ph === 's').map(m => sitePos(m.site));
    if (!pts.length) return;
    bx.fillStyle = 'rgba(222, 240, 255, 0.72)'; bx.strokeStyle = 'rgba(90, 150, 210, 0.95)'; bx.lineWidth = 2;
    if (pts.length < 3) { pts.forEach(q => { bx.beginPath(); bx.arc(q.x, q.y, 12, 0, 2 * Math.PI); bx.fill(); bx.stroke(); }); return; }
    const h = hull(pts), cx = h.reduce((a, q) => a + q.x, 0) / h.length, cy = h.reduce((a, q) => a + q.y, 0) / h.length;
    bx.beginPath();
    h.forEach((q, i) => { const d = Math.hypot(q.x - cx, q.y - cy) || 1, x = q.x + (q.x - cx) / d * 12, y = q.y + (q.y - cy) / d * 12; if (i) bx.lineTo(x, y); else bx.moveTo(x, y); });
    bx.closePath(); bx.lineJoin = 'round'; bx.fill(); bx.stroke();
  }
  function drawThermometer(T) {
    const x = 492, top = YT + 10, bot = YF - 20, yOf = c => bot - (c - TMIN) / (TMAX - TMIN) * (bot - top);
    bx.fillStyle = '#fff'; bx.strokeStyle = '#555'; bx.lineWidth = 2;
    bx.beginPath(); bx.roundRect(x - 8, top - 8, 16, bot - top + 16, 8); bx.fill(); bx.stroke();
    bx.beginPath(); bx.arc(x, bot + 18, 15, 0, 2 * Math.PI); bx.fillStyle = '#E03131'; bx.fill(); bx.stroke();
    bx.fillStyle = '#E03131'; bx.fillRect(x - 4, yOf(T), 8, bot + 8 - yOf(T));
    bx.font = '12px ' + FONT; bx.textAlign = 'left'; bx.textBaseline = 'middle';
    for (let c = TMIN; c <= TMAX; c += 20) {
      const y = yOf(c), big = c === 0 || c === 100;
      bx.strokeStyle = '#555'; bx.lineWidth = big ? 2 : 1;
      bx.beginPath(); bx.moveTo(x + 8, y); bx.lineTo(x + (big ? 18 : 13), y); bx.stroke();
      bx.fillStyle = big ? '#222' : '#777'; bx.font = (big ? '600 13px ' : '11px ') + FONT;
      bx.fillText(String(c), x + 21, y);
    }
    bx.font = '700 18px ' + FONT; bx.textAlign = 'center'; bx.fillStyle = '#222';
    bx.fillText(Math.round(T) + ' °C', x + 8, YT - 18);
  }
  function drawThermCover() {
    const x = 492, top = YT + 10, bot = YF - 20;
    bx.fillStyle = '#E9ECEF'; bx.strokeStyle = '#999'; bx.lineWidth = 2;
    bx.beginPath(); bx.roundRect(x - 8, top - 8, 16, bot - top + 16, 8); bx.fill(); bx.stroke();
    bx.beginPath(); bx.arc(x, bot + 18, 15, 0, 2 * Math.PI); bx.fill(); bx.stroke();
    bx.font = '700 18px ' + FONT; bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.fillStyle = '#555';
    // hide.therm 'start': covered while it runs, with the starting temperature showing (Adam, 12/16: a prediction should show it)
    if (hide.therm === 'start' && startT !== null) { bx.font = '700 16px ' + FONT; bx.fillText('Start: ' + String(startT).replace('-', '−') + ' °C', x - 2, YT - 18); }
    else bx.fillText('? °C', x + 8, YT - 18);
  }
  function drawHeater(t) {
    const y = YF + 18, hv = heat || (curve && curve.dot ? curve.dir : 0);   // a marked part of the whole curve: heat is still going in (or out) there, though nothing runs
    if (hv === 1) {
      for (let i = 0; i < 7; i++) {
        const x = X0 + 30 + i * (W - 60) / 6, h = 26 + 6 * Math.sin(t * 9 + i * 1.7);
        bx.beginPath(); bx.moveTo(x - 10, y + 50); bx.quadraticCurveTo(x - 12, y + 50 - h * 0.6, x, y + 50 - h);
        bx.quadraticCurveTo(x + 12, y + 50 - h * 0.6, x + 10, y + 50); bx.closePath(); bx.fillStyle = '#F76707'; bx.fill();
        bx.beginPath(); bx.moveTo(x - 5, y + 50); bx.quadraticCurveTo(x - 5, y + 50 - h * 0.4, x, y + 50 - h * 0.6);
        bx.quadraticCurveTo(x + 5, y + 50 - h * 0.4, x + 5, y + 50); bx.closePath(); bx.fillStyle = '#FCC419'; bx.fill();
      }
      arrowLabel('Heat in', '#E8590C', true, t);
    } else if (hv === -1) {
      bx.fillStyle = '#A5D8FF'; bx.fillRect(X0, y + 28, W, 22); bx.strokeStyle = '#1C7ED6'; bx.lineWidth = 2; bx.strokeRect(X0, y + 28, W, 22);
      arrowLabel('Heat out', '#1C7ED6', false, t);
    } else {
      bx.fillStyle = '#DEE2E6'; bx.fillRect(X0, y + 28, W, 22);
    }
  }
  function arrowLabel(text, color, up, t) {
    bx.fillStyle = color; bx.strokeStyle = color; bx.lineWidth = 3;
    const y0 = YF + 6, y1 = YF + 40, off = (t * 20) % 8;
    [X0 + 60, X1 - 60].forEach(x => {
      const a = up ? y1 - off : y0 + off, b = up ? y0 - off : y1 + off - 8;
      bx.beginPath(); bx.moveTo(x, a); bx.lineTo(x, b); bx.stroke();
      const d = up ? -1 : 1;
      bx.beginPath(); bx.moveTo(x - 7, b - d * 2); bx.lineTo(x + 7, b - d * 2); bx.lineTo(x, b + d * 8); bx.closePath(); bx.fill();
    });
    bx.font = '700 16px ' + FONT; bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.fillText(text, (X0 + X1) / 2, YF + 26);
  }

  function drawBars() {
    const st = model(E), into = st.seg === 'melt' || st.seg === 'boil' ? 'pe' : 'ke';
    brx.clearRect(0, 0, 520, 220);
    const items = [{ k: 'ke', x: 170, label: 'Kinetic energy', sub: '(movement)', f: keFrac(st.T), c: '#E8590C' },
                   { k: 'pe', x: 350, label: 'Potential energy', sub: '(stored)', f: peFrac(E), c: '#7048E8' }];
    // the box is labeled as the water's energy, in the phase it is in now (Adam, 12/16: 'Energy of the [phase] water'); when the
    // phase is part of the question (the status line is covered), just 'the water'
    const WHO = { ice: 'the ice', melt: 'the ice and liquid water', water: 'the liquid water', boil: 'the liquid water and water vapor', steam: 'the water vapor' };
    brx.fillStyle = '#222'; brx.font = '700 16px ' + FONT; brx.textAlign = 'center'; brx.textBaseline = 'middle';
    brx.fillText('Energy of ' + (hide.status ? 'the water' : WHO[st.seg]), 260, 14);
    const top = 70, h = 96, bw = 56;
    items.forEach(it => {
      const active = heat !== 0 && it.k === into;
      brx.fillStyle = '#F1F3F5'; brx.fillRect(it.x - bw / 2, top, bw, h);
      brx.fillStyle = it.c; brx.fillRect(it.x - bw / 2, top + h * (1 - it.f), bw, h * it.f);
      brx.lineWidth = active ? 4 : 1.5; brx.strokeStyle = active ? '#222' : '#999'; brx.strokeRect(it.x - bw / 2, top, bw, h);
      brx.fillStyle = '#222'; brx.font = '600 15px ' + FONT; brx.textAlign = 'center'; brx.textBaseline = 'top';
      brx.fillText(it.label, it.x, top + h + 8); brx.font = '13px ' + FONT; brx.fillStyle = '#555'; brx.fillText(it.sub, it.x, top + h + 28);
    });
    if (heat !== 0) {
      // beside the bar the heat goes into or comes out of: an up arrow for heat in, a down arrow for heat out (Adam, 12/16 18:28:
      // "should be next to the energy bars, rather than above"; was an arrow above the bar, pointing into it or out of it)
      const tgt = items.find(it => it.k === into), color = heat > 0 ? '#E8590C' : '#1C7ED6', x = tgt.x + bw / 2 + 16;
      brx.fillStyle = color; brx.font = '700 16px ' + FONT; brx.textAlign = 'left'; brx.textBaseline = 'middle';
      brx.fillText(heat > 0 ? 'Heat in' : 'Heat out', x + 14, top + h / 2);
      brx.strokeStyle = color; brx.lineWidth = 4;
      const from = heat > 0 ? top + h - 4 : top + 4, to = heat > 0 ? top + 4 : top + h - 4, dir = Math.sign(to - from);
      brx.beginPath(); brx.moveTo(x, from); brx.lineTo(x, to - dir * 10); brx.stroke();
      brx.beginPath(); brx.moveTo(x, to); brx.lineTo(x - 9, to - dir * 14); brx.lineTo(x + 9, to - dir * 14); brx.closePath(); brx.fill();
    }
  }

  // graph: temperature over time, or temperature against the total energy put in
  const G = { x0: 56, x1: 505, y0: 20, y1: 250 };
  function gy(T) { return G.y1 - (T - TMIN) / (TMAX - TMIN) * (G.y1 - G.y0); }
  function record(force) {
    if (!force && simT - lastRec < 0.25) return;
    lastRec = simT; hist.push([simT, model(E).T]);
    if (hist.length > 4000) hist = hist.filter((p, i) => i % 2 === 0);
  }
  function drawGraph() {
    gx.clearRect(0, 0, 520, 300);
    gx.font = '12px ' + FONT; gx.textBaseline = 'middle'; gx.textAlign = 'right';
    for (let c = TMIN; c <= TMAX; c += 20) {
      const y = gy(c), big = c === 0 || c === 100;
      gx.strokeStyle = big ? '#adb5bd' : '#eceff1'; gx.lineWidth = 1;
      gx.beginPath(); gx.moveTo(G.x0, y); gx.lineTo(G.x1, y); gx.stroke();
      gx.fillStyle = big ? '#222' : '#888'; gx.font = (big ? '600 13px ' : '11px ') + FONT; gx.fillText(c + '°', G.x0 - 6, y);
    }
    gx.strokeStyle = '#333'; gx.lineWidth = 2; gx.beginPath(); gx.moveTo(G.x0, G.y0); gx.lineTo(G.x0, G.y1); gx.lineTo(G.x1, G.y1); gx.stroke();
    gx.save(); gx.translate(14, (G.y0 + G.y1) / 2); gx.rotate(-Math.PI / 2); gx.textAlign = 'center'; gx.fillStyle = '#222'; gx.font = '600 13px ' + FONT;
    gx.fillText('Temperature (°C)', 0, 0); gx.restore();
    gx.textAlign = 'center'; gx.fillStyle = '#222'; gx.font = '600 13px ' + FONT;
    gx.lineWidth = 3; gx.strokeStyle = '#E03131';
    let px, py;
    if (curve && graphTab === 'time') {   // the whole heating or cooling curve, drawn at once (showCurve)
      const xOf = t => G.x0 + t / curve.tMax * (G.x1 - G.x0);
      gx.fillText('Time →', (G.x0 + G.x1) / 2, G.y1 + 30);
      if (curve.glow) { const g = curve.segs.find(q => q.code === curve.glow);
        gx.save(); gx.strokeStyle = 'rgba(255,212,59,0.75)'; gx.lineWidth = 16; gx.lineCap = 'round'; gx.beginPath(); gx.moveTo(xOf(g.t0), gy(g.T0)); gx.lineTo(xOf(g.t1), gy(g.T1)); gx.stroke(); gx.restore(); }
      gx.lineWidth = 3; gx.strokeStyle = '#E03131'; gx.beginPath();
      curve.segs.forEach((q, i) => { if (!i) gx.moveTo(xOf(q.t0), gy(q.T0)); gx.lineTo(xOf(q.t1), gy(q.T1)); }); gx.stroke();
      if (curve.letters) curve.segs.forEach((q, i) => {
        const x = xOf((q.t0 + q.t1) / 2), y = gy((q.T0 + q.T1) / 2) - 24;
        gx.beginPath(); gx.arc(x, y, 12, 0, 2 * Math.PI); gx.fillStyle = '#fff'; gx.fill(); gx.lineWidth = 2; gx.strokeStyle = '#495057'; gx.stroke();
        gx.fillStyle = '#222'; gx.font = '700 14px ' + FONT; gx.fillText('ABCDE'[i], x, y + 1); });
      if (!curve.dot) { gx.lineWidth = 3; return; }
      px = xOf(curve.dot[0]); py = gy(curve.dot[1]); gx.lineWidth = 3;
    } else if (graphTab === 'time') {
      const tMax = Math.max(60, Math.ceil(simT * 1.1 / 30) * 30), xOf = s => G.x0 + s / tMax * (G.x1 - G.x0);
      gx.fillText('Time →', (G.x0 + G.x1) / 2, G.y1 + 30);
      gx.beginPath(); hist.forEach((p, i) => { const x = xOf(p[0]), y = gy(p[1]); if (i) gx.lineTo(x, y); else gx.moveTo(x, y); });
      gx.lineTo(xOf(simT), gy(model(E).T)); gx.stroke();
      px = xOf(simT); py = gy(model(E).T);
    } else {
      const xOf = e => G.x0 + e / E5 * (G.x1 - G.x0);
      gx.fillText('Total energy (heat put in) →', (G.x0 + G.x1) / 2, G.y1 + 30);
      gx.beginPath();
      const steps = 300;
      for (let i = 0; i <= steps; i++) { const e = eMin + (eMax - eMin) * i / steps, x = xOf(e), y = gy(model(e).T); if (i) gx.lineTo(x, y); else gx.moveTo(x, y); }
      gx.stroke();
      px = xOf(E); py = gy(model(E).T);
    }
    gx.beginPath(); gx.arc(px, py, 7, 0, 2 * Math.PI); gx.fillStyle = '#fff'; gx.fill(); gx.lineWidth = 3; gx.strokeStyle = '#222'; gx.stroke();
  }

  function statusText() {
    const st = model(E);
    if (E >= E5 && heat === 0) return 'Water vapor (gas): as hot as this sim goes';
    if (E <= 0 && heat === 0) return 'Ice (solid): as cold as this sim goes';
    if (st.seg === 'ice') return 'Ice (solid)';
    if (st.seg === 'water') return 'Liquid water';
    if (st.seg === 'steam') return 'Water vapor (gas)';
    if (st.seg === 'melt') return heat > 0 ? 'Melting' : heat < 0 ? 'Freezing' : 'Ice and liquid water';
    return heat > 0 ? 'Boiling' : heat < 0 ? 'Condensation' : 'Liquid water and water vapor';
  }

  // ---------- controls ----------
  function setHeat(h, why) {
    if (h === heat) return;
    heat = h;
    root.querySelectorAll('[data-heat]').forEach(b => b.classList.toggle('on', Number(b.dataset.heat) === heat));
  }
  root.querySelectorAll('[data-heat]').forEach(b => b.addEventListener('click', () => setHeat(Number(b.dataset.heat))));
  function setView(v) { view = v; root.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === v)); }
  root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  function setGraph(g) { graphTab = g; root.querySelectorAll('[data-graph]').forEach(b => b.classList.toggle('on', b.dataset.graph === g)); }
  root.querySelectorAll('[data-graph]').forEach(b => b.addEventListener('click', () => setGraph(b.dataset.graph)));
  function setSpeed(sp) { speed = sp; root.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', b.dataset.speed === sp)); }
  root.querySelectorAll('[data-speed]').forEach(b => b.addEventListener('click', () => setSpeed(b.dataset.speed)));
  // jump to the start of one step, heating (h0-h4) or cooling (c4-c0), and run it
  const STEP_E = [0, E1, E2, E3, E4], STEP_END = [E1, E2, E3, E4, E5];
  const STEP_NAME = { h0: 'Ice warms', h1: 'Melting', h2: 'Liquid warms', h3: 'Boiling', h4: 'Vapor warms',
    c4: 'Vapor cools', c3: 'Condensation', c2: 'Liquid cools', c1: 'Freezing', c0: 'Ice cools' };
  let run = null, curStep = null, ran = false, startT = null;   // run: { code, end, rate, done } while one step is running on its own; startT: the step's starting temperature
  // o.go: start heating/cooling now (default true); o.stepOnly: run just this step and stop at its end, at a pace that
  // fits a question (6-14 seconds at Normal; boiling at the explore rate would take almost 2 minutes)
  // o.past: the graph already shows the steps before this one, from the start of the heating or cooling, timed as in showCurve
  // (Adam, 12/16: the whole-sequence predictions should "show the graph up to this point")
  let pastOn = false;
  function jump(code, o) {
    o = o || {};
    const k = Number(code[1]), up = code[0] === 'h', from = up ? STEP_E[k] : STEP_END[k], end = up ? STEP_END[k] : STEP_E[k];
    heat = 99; setHeat(0); paused = false;
    init(from, up ? 'cube' : 'layer'); curStep = code; startT = Math.round(model(from).T); pastOn = !!o.past;
    if (o.past) {
      let t = 0; hist = [];   // (init already recorded this step's start at time 0)
      (up ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0]).slice(0, up ? k : 4 - k).forEach(j => {
        const secs = Math.min(14, Math.max(6, (STEP_END[j] - STEP_E[j]) / RATE));
        if (!hist.length) hist.push([0, model(up ? STEP_E[j] : STEP_END[j]).T]);
        t += secs; hist.push([t, model(up ? STEP_END[j] : STEP_E[j]).T]);
      });
      if (hist.length) { simT = t; lastRec = t; } else hist.push([0, model(from).T]);
    }
    const secs = Math.min(14, Math.max(6, (STEP_END[k] - STEP_E[k]) / RATE));
    run = o.stepOnly ? { code, end, rate: (STEP_END[k] - STEP_E[k]) / secs, done: false } : null;
    ran = o.go !== false;
    if (ran) setHeat(up ? 1 : -1);
    syncCtl();
  }
  root.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => jump(b.dataset.step)));
  if ($('macro')) { $('macro').addEventListener('click', () => { macro = !macro; $('macro').classList.toggle('on', macro); }); if (macro) $('macro').classList.add('on'); }
  if ($('reset')) $('reset').addEventListener('click', () => { setHeat(0, 'reset'); run = null; curStep = null; init(0); syncCtl(); });

  // ---------- main loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!root.isConnected) { requestAnimationFrame(frame); return; }   // not on screen (a practice picture that isn't showing)
    if (!paused) tick(speed === 'slow' ? dt * 0.3 : dt);
    drawBox(now); drawBars(); drawGraph();
    const s = hide.status ? '' : statusText(); if ($('status').textContent !== s) $('status').textContent = s;
    requestAnimationFrame(frame);
  }
  function tick(dt) {
    const k = speed === 'fast' ? 5 : 1;
    if (!(run && run.done)) simT += dt * k;   // graph time; a finished practice step stops the clock, so no flat tail after it
    if (heat) {
      E += heat * (run ? run.rate : RATE) * dt * k;
      if (E >= E5) { E = E5; setHeat(0, 'hottest'); }
      if (E <= 0) { E = 0; setHeat(0, 'coldest'); }
      // running one step (a practice question): stop where the step ends
      if (run && !run.done && (heat > 0 ? E >= run.end : E <= run.end)) { E = run.end; run.done = true; setHeat(0, 'step end'); if (opts.onStepEnd) opts.onStepEnd(run.code); syncCtl(); }
      eMin = Math.min(eMin, E); eMax = Math.max(eMax, E);
    }
    convert(2);
    layout();
    physics(dt / 2); physics(dt / 2);
    record(false);
  }

  setView(P.get('view') === 'dot' ? 'dot' : 'h2o'); setGraph(P.get('graph') === 'energy' ? 'energy' : 'time');
  if (/^[hc][0-4]$/.test(P.get('step') || '')) jump(P.get('step'), { stepOnly: P.get('stepOnly') === '1', go: P.get('go') !== '0' }); else init(Number(P.get('E')) || 0);
  setSpeed(P.get('fast') === '1' ? 'fast' : (P.get('speed') || 'normal'));
  if (P.get('heat')) { heat = 99; setHeat(Number(P.get('heat')) || 0); } else if (!P.get('step')) { heat = 99; setHeat(0); }
  // ?advance=<seconds>: run that much of the sim before the first frame (for testing)
  for (let k = 0, n = Math.round(60 * (Number(P.get('advance')) || 0)); k < n; k++) tick(1 / 60);
  if (P.get('debug') === '1' && opts.layout !== 'pic') document.title = JSON.stringify({ N: N, E: Math.round(E), s: count('s'), f: count('f'), l: count('l'), b: count('b'), g: count('g'), bubbles: bubbles.length, surfaceY: Math.round(surfaceY) });
  requestAnimationFrame(frame);
  function syncCtl() {
    const rb = root.querySelector('[data-act="replay"]');
    if (rb) { rb.hidden = !curStep || !ran; rb.disabled = heat !== 0; }   // on screen once a step has run, greyed while it runs (Adam, 12/16: the tutorial named a button that wasn't there)
  }
  // showCurve(dir, o): the whole heating (dir 1, ice to vapor) or cooling (dir -1) curve on the time graph, drawn at once, with
  // nothing running (the practice site's graph questions and tutorial; Adam, 12/16: graph questions should "emphasize what the
  // graph actually means"). Each part is as wide as that step takes in a practice question. o.at: a step code: the water
  // stands half-way through it and the dot is there (default: the water stands at the end, no dot); o.glow: a step code to
  // highlight; o.letters: A-E over the five parts.
  function showCurve(dir, o) {
    o = o || {};
    const ks = dir > 0 ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0], segs = []; let t = 0;
    ks.forEach(k => { const secs = Math.min(14, Math.max(6, (STEP_END[k] - STEP_E[k]) / RATE)), a = model(dir > 0 ? STEP_E[k] : STEP_END[k]).T, b = model(dir > 0 ? STEP_END[k] : STEP_E[k]).T;
      segs.push({ code: (dir > 0 ? 'h' : 'c') + k, t0: t, t1: t + secs, T0: a, T1: b }); t += secs; });
    const at = o.at || segs[4].code; holdAt(at, o.at ? 0.5 : 1);
    const g = segs.find(q => q.code === at), f = o.at ? 0.5 : 1;
    curve = { dir, segs, tMax: t, letters: !!o.letters, glow: o.glow || null, dot: o.at ? [g.t0 + (g.t1 - g.t0) * f, g.T0 + (g.T1 - g.T0) * f] : null };
    setGraph('time');
  }
  // curveAt(x, y): the step code of the part of the curve at a point on the graph canvas (its own pixels), or null if the
  // point isn't near the line
  function curveAt(x, y) {
    if (!curve) return null;
    const xOf = t => G.x0 + t / curve.tMax * (G.x1 - G.x0);
    const q = curve.segs.find(q => x >= xOf(q.t0) - 4 && x <= xOf(q.t1) + 4); if (!q) return null;
    const f = Math.max(0, Math.min(1, (x - xOf(q.t0)) / (xOf(q.t1) - xOf(q.t0)))), ly = gy(q.T0 + (q.T1 - q.T0) * f);
    return Math.abs(y - ly) < 40 ? q.code : null;
  }
  function holdAt(code, frac) { const k = Number(code[1]), up = code[0] === 'h', from = up ? STEP_E[k] : STEP_END[k], end = up ? STEP_END[k] : STEP_E[k];
    heat = 99; setHeat(0); paused = false; init(from + (end - from) * (frac || 0), up ? 'cube' : 'layer'); curStep = code; run = null; ran = false; syncCtl(); }
  // endOf(code): that step as it looks once it has run: the water at the step's end, its line on the graph, ▶ Run it again ready
  // (Adam, 12/16 17:39: the tutorial's Run it again step "shouldn't force them to wait … It should jump to the end of the animation")
  function endOf(code) { const k = Number(code[1]), up = code[0] === 'h', from = up ? STEP_E[k] : STEP_END[k], end = up ? STEP_END[k] : STEP_E[k];
    const secs = Math.min(14, Math.max(6, (STEP_END[k] - STEP_E[k]) / RATE));
    holdAt(code, 1); hist = [[0, model(from).T], [secs, model(end).T]]; simT = secs; lastRec = secs; pastOn = false;
    run = { code, end, rate: (STEP_END[k] - STEP_E[k]) / secs, done: true }; ran = true; syncCtl(); }
  const again = root.querySelector('[data-act="replay"]');
  if (again) again.addEventListener('click', () => { if (curStep) jump(curStep, { stepOnly: !!run, past: pastOn }); });
  function setHide(h) {
    hide = Object.assign({}, h || {});
    root.querySelectorAll('[data-cover]').forEach(c => { c.hidden = !hide[c.dataset.cover]; });
    root.classList.toggle('nostatus', !!hide.status);
  }
  setHide(opts.hide);
  return {
    root, model, N, STEP_NAME, E: [E1, E2, E3, E4, E5],
    get energy() { return E; }, get temp() { return model(E).T; }, get seg() { return model(E).seg; }, get running() { return heat !== 0; },
    count, jump, setHide, showCurve, curveAt,
    get _mols() { return mols; },   // (tests: where the molecules are)
    stop() { heat = 99; setHeat(0); syncCtl(); },
    // pause(sign): everything stands still and the clock stops, until the next jump or hold; sign (default true): a big ⏸
    pause(sign) { paused = true; pauseSign = sign !== false; },
    // hold(code, frac): that step part-way through (frac 0-1), standing still: no heat, nothing running (the practice tutorial)
    hold: holdAt,
    // ended(code): that step as it looks once it has run, ▶ Run it again ready (the practice tutorial)
    ended: endOf,
    // phaseAt(x, y): the phase of the molecule nearest a point on the container canvas (its own pixels): 's', 'l', 'g' or null
    phaseAt(x, y) { let best = null, bd = 22; mols.forEach(m => { const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; best = m; } });
      return best ? ({ s: 's', f: 's', l: 'l', b: 'l', g: 'g' })[best.ph] || null : null; },
    set(o) { if (o.view) setView(o.view); if (o.graph) setGraph(o.graph); if (o.speed) setSpeed(o.speed);
      if (o.macro !== undefined) { macro = !!o.macro; const b = $('macro'); if (b) b.classList.toggle('on', macro); } }
  };
};
})();

// Unit 1 properties-of-states sim (2026-12-15): what a solid, a liquid and a gas do when (1) their container changes shape and
// (2) you push a plunger on them. Targets 102 (shape and volume), 104 (a gas can be squeezed, a liquid can't), 103 (a solid keeps
// its shape) and 105 (what the molecules look like). Adam, 12/15: "yes, those two moves, go ahead."
// v2 (Adam, 12/15 15:35): one container on screen, and changing it happens around the water; the plunger starts at the top of the
// container, so you see it stop at the liquid or the ice; "Show ice and water" overlay like phase-sim.js; twice the molecules (38).
// Same molecules and look as phase-sim.js (H2O or circles, ice held in a honeycomb structure, same speed at the same temperature).
//
// window.StatesSim(host, opts) -> api. opts: layout 'page' (explore page) or 'pic' (900 x 580, a practice picture), and the
//   explore page's URL options as strings: phase (s / l / g), shape (tall / wide), move (change / push), view (h2o / dot), macro ('1').
// api: setup(phase, shape) puts the water in the medium container with the plunger at the top; shape = the container that
//   run('change') turns it into. run('change' | 'push') does the move once ('pour' = 'change', the v1 name).
//   setHide({ status, macro }); set({ view, macro }); done (the last move has finished); onDone(move) in opts; root.
(function () {
'use strict';
if (window.StatesSim) return;
const CSS = `
.ssim { font-family: Lexend, "Segoe UI", Helvetica, Arial, sans-serif; color: #222; }
.ssim canvas { display: block; width: 100%; height: auto; }
.ssim button { font-family: inherit; font-size: 17px; padding: 8px 14px; border-radius: 10px; border: 2px solid #555; background: #fff; cursor: pointer; color: #222; }
.ssim button.on { background: #333; color: #fff; border-color: #333; }
.ssim button:disabled { opacity: 0.45; cursor: default; }
.ssim .small { font-size: 15px; padding: 5px 10px; }
.ssim .label { font-size: 15px; color: #555; }
.ssim .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
.ssim [data-id="status"] { font-size: 24px; font-weight: 700; min-height: 34px; }
.ssim.pic { width: 900px; height: 580px; box-sizing: border-box; padding: 4px 10px; background: #fff; }
.ssim.pic [data-id="status"] { font-size: 21px; min-height: 30px; }
.ssim.pic .row { margin-bottom: 4px; gap: 6px; flex-wrap: nowrap; }
.ssim.pic button { font-size: 14px; padding: 4px 9px; white-space: nowrap; }
`;
const TPL = {
  page: `<div class="row"><span class="label">What's inside:</span>
      <button data-phase="s">Ice (solid)</button><button data-phase="l">Liquid water</button><button data-phase="g">Water vapor (gas)</button></div>
    <div class="row"><span class="label">Change the container:</span>
      <button class="small" data-shape="box">Medium</button><button class="small" data-shape="tall">Tall and narrow</button><button class="small" data-shape="wide">Wide and flat</button></div>
    <div class="row"><button data-move="push">⬇️ Push the plunger</button>
      <button data-id="reset" class="small">Start over</button>
      <span class="label" style="margin-left:auto">Molecules:</span><button class="small" data-view="h2o">H₂O</button><button class="small" data-view="dot">Circles</button>
      <button class="small" data-id="macro">Show ice and water</button></div>
    <div data-id="status"></div>
    <canvas data-id="box" width="880" height="470"></canvas>`,
  pic: `<div class="row"><div data-id="status"></div><span style="margin-left:auto"></span>
      <button data-act="replay" hidden>▶ Run it again</button><button data-id="macro">Show ice and water</button><button data-view="h2o">H₂O</button><button data-view="dot">Circles</button></div>
    <canvas data-id="box" width="880" height="470"></canvas>`
};
function injectCSS() {
  if (document.getElementById('ssim-css')) return;
  const s = document.createElement('style'); s.id = 'ssim-css'; s.textContent = CSS; document.head.appendChild(s);
}
window.StatesSim = function (host, opts) {
  opts = opts || {};
  injectCSS();
  const pic = opts.layout === 'pic';
  const root = document.createElement('div');
  root.className = 'ssim ' + (pic ? 'pic' : 'page');
  root.innerHTML = TPL[pic ? 'pic' : 'page'];
  if (host) host.appendChild(root);
  const $ = id => root.querySelector('[data-id="' + id + '"]');

  // ---------- the same molecules as phase-sim.js ----------
  const D = 20, RL = 21, AL = 448, HALF = 52.25 * Math.PI / 180, HD = 6.8, RO = 6, RH = 3.6, SQ3 = Math.sqrt(3);
  const KREP = 1600, KATT = 220, GL = 300, KC = 40;
  const vT = T => 8 + 0.95 * (T + 45);                   // same formula as phase-sim.js: same temperature, same speed
  const TEMP = { s: -20, l: 20, g: 110 };
  const NAME = { s: 'Ice (solid)', l: 'Liquid water', g: 'Water vapor (gas)' };
  // a honeycomb block of ice (local coords, y up): 38 molecules (v1 had 19)
  const sites = (function () {
    const BW = 160, BH = 140, raw = [];
    for (let j = -4; j < 12; j++) for (let i = -8; i < 14; i++) {
      const bx = i * SQ3 * D + j * SQ3 * D / 2, by = j * 1.5 * D;
      raw.push({ x: bx, y: by, sub: 0 }, { x: bx, y: by + D, sub: 1 });
    }
    let s = raw.filter(p => p.x >= -0.1 && p.x <= BW && p.y >= -0.1 && p.y <= BH);
    const nbs = arr => arr.forEach(p => { p.nb = arr.filter(q => q !== p && Math.abs(Math.hypot(q.x - p.x, q.y - p.y) - D) < 0.5); });
    for (let k = 0; k < 10; k++) { nbs(s); const keep = s.filter(p => p.nb.length >= 2); if (keep.length === s.length) break; s = keep; }
    nbs(s);
    const mx = Math.min(...s.map(p => p.x)), my = Math.min(...s.map(p => p.y));
    s.forEach((p, i) => { p.x -= mx; p.y -= my; p.i = i; p.ang = p.sub === 0 ? Math.PI / 2 : 37.75 * Math.PI / 180; });
    s.forEach(p => { p.nb = p.nb.map(q => q.i); });
    return s;
  })();
  const N = sites.length, BLOCKW = Math.max(...sites.map(p => p.x)), BLOCKH = Math.max(...sites.map(p => p.y));

  // ---------- one container; its shape can change around the water ----------
  const FLOOR = 440, CX = 440;
  const SHAPES = { box: { x0: 280, x1: 600, top: 130 }, tall: { x0: 346, x1: 534, top: 90 }, wide: { x0: 160, x1: 720, top: 300 } };
  const GAS_SQUEEZE = 1.8;                                                   // a pushed gas: 1.8 x the liquid's space

  let phase = 's', shape = 'tall', cur = 'box', C = Object.assign({}, SHAPES.box), view = opts.view === 'dot' ? 'dot' : 'h2o', hide = {};
  let macro = !(opts.macro === '0' || opts.macro === false);   // on unless macro=0 (Adam, 12/16: "show ice and water should be on by default")
  let mols = [], block = null, pY = C.top, pTarget = C.top, pStopped = false, pushed = false;
  let move = null, ms = {}, mt = 0, done = false, lastMove = null, morph = null;
  let paused = false;   // prepare('change'): everything stands still under a big pause sign while the container changes (Adam, 12/16)
  const rnd = (a, b) => a + Math.random() * (b - a);
  const speed = () => vT(TEMP[phase]);
  function randVel(m, v) { const a = rnd(0, 2 * Math.PI); m.vx = v * Math.cos(a); m.vy = v * Math.sin(a); }
  function newMol(i) { return { id: i, x: 0, y: 0, vx: 0, vy: 0, ang: rnd(0, 6.3), av: 0, site: i, p1: rnd(0, 6.3), p2: rnd(0, 6.3), k1: rnd(0.8, 1.2), k2: rnd(0.8, 1.2), A: 1, fx: 0, fy: 0, sz: rnd(0.86, 1.14) }; }
  const surfaceY = () => FLOOR - N * AL / (C.x1 - C.x0);
  const sitePos = m => { const s = sites[m.site]; return { x: block.x + s.x + m.A * Math.sin(m.p1), y: block.y - s.y + m.A * Math.sin(m.p2), ang: s.ang + 0.15 * Math.sin(0.7 * m.p1 + m.p2) }; };
  // where the plunger meets what's inside (the ice's top, the liquid's surface)
  const contactY = () => phase === 's' ? block.y - BLOCKH - 11 : Math.min(...mols.map(m => m.y)) - 12;

  function setup(ph, sh, from) {
    phase = ph || phase; shape = SHAPES[sh] ? sh : shape; cur = SHAPES[from] ? from : 'box';
    C = Object.assign({}, SHAPES[cur]);
    move = null; morph = null; mt = 0; done = false; pY = pTarget = C.top; pStopped = false; pushed = false; paused = false;
    mols = sites.map((s, i) => newMol(i));
    block = null;
    if (phase === 's') {
      block = { x: CX - BLOCKW / 2, y: FLOOR - 10 };
      mols.forEach(m => { m.ang = sites[m.site].ang; });
    } else if (phase === 'l') {
      const cols = Math.floor((C.x1 - C.x0 - 12) / RL);
      mols.forEach((m, i) => { m.x = C.x0 + 12 + (i % cols) * RL + (Math.floor(i / cols) % 2) * RL / 2 + rnd(-2, 2); m.y = FLOOR - 11 - Math.floor(i / cols) * RL * 0.87; randVel(m, speed()); m.av = speed() / 30; });
      for (let k = 0; k < 150; k++) physics(1 / 60);                       // settle before it's shown
    } else {
      mols.forEach(m => { m.x = rnd(C.x0 + 12, C.x1 - 12); m.y = rnd(C.top + 16, FLOOR - 12); randVel(m, speed()); m.av = speed() / 30; });
      for (let k = 0; k < 30; k++) physics(1 / 60);
    }
    syncCtl();
  }
  function run(mv, sh) {
    if (move) return;
    if (mv === 'pour') mv = 'change';
    if (sh && SHAPES[sh]) shape = sh;
    if (mv === 'change' && shape === cur) return;
    if (paused && mv === 'change') {   // unpause: the container has already changed; now the molecules respond
      paused = false; move = mv; ms = {}; lastMove = mv; mt = 0; done = false;
      morph = { from: Object.assign({}, C), to: SHAPES[shape], t: 1.0, dur: 1.8 }; syncCtl(); return;
    }
    if (pushed) setup(phase, shape, cur);   // after a push the plunger goes back to the top first
    move = mv; ms = {}; lastMove = mv; mt = 0; done = false;
    if (mv === 'push') {
      pushed = true; ms.before = phase === 'g' ? pY : contactY();     // the top of what's inside, before the push
      if (phase === 'g') { pStopped = false; pTarget = FLOOR - GAS_SQUEEZE * N * AL / (C.x1 - C.x0); }
      else { pStopped = true; pTarget = contactY(); }                 // a liquid or a solid: the plunger stops when it reaches it
    } else {
      morph = { from: Object.assign({}, C), to: SHAPES[shape], t: 0, dur: 1.8 };
    }
    syncCtl();
  }
  // prepare('change'): pause, then change the container's shape around the still molecules. run('change') unpauses.
  function prepare(mv, sh) {
    if (move || mv !== 'change') return;
    if (sh && SHAPES[sh]) shape = sh;
    if (shape === cur) return;
    paused = true; morph = { from: Object.assign({}, C), to: SHAPES[shape], t: 0, dur: 1.8 }; syncCtl();
  }
  function finish() { move = null; done = true; if (lastMove === 'change') cur = shape; syncCtl(); if (opts.onDone) opts.onDone(lastMove); }

  // ---------- moving ----------
  const ease = t => t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
  function step(dt) {
    if (paused) {   // the container changes shape; nothing inside moves
      if (morph) { morph.t = Math.min(morph.dur, morph.t + dt); const k = ease(morph.t / morph.dur);
        ['x0', 'x1', 'top'].forEach(p => { C[p] = morph.from[p] + (morph.to[p] - morph.from[p]) * k; }); pY = pTarget = C.top; }
      return;
    }
    if (move === 'change') {
      mt += dt;
      const f = morph; f.t += dt;
      const k = ease(Math.min(1, f.t / f.dur));
      ['x0', 'x1', 'top'].forEach(p => { C[p] = f.from[p] + (f.to[p] - f.from[p]) * k; });
      pY = pTarget = C.top;                                                 // the plunger rides on top of the container
      if (f.t >= f.dur + (phase === 'l' ? 1.2 : 0.6)) { morph = null; finish(); }
    } else if (move === 'push') {
      mt += dt;
      const v = phase === 'g' ? 80 : 110;
      if (pY < pTarget) { pY = Math.min(pTarget, pY + v * dt); if (pY >= pTarget) ms.hit = mt; }
      else {
        if (ms.hit === undefined) ms.hit = mt;
        if (mt - ms.hit > (pStopped ? 2.0 : 1.0)) finish();
      }
    }
  }

  function physics(dt) {
    const v = speed();
    if (phase === 's') {
      const Am = Math.min(4, Math.max(1, v / 14)), w = v / Am;
      mols.forEach(m => { m.p1 += m.k1 * w * dt; m.p2 += m.k2 * w * dt; m.A = Am; });
      return;
    }
    mols.forEach(m => { m.fx = 0; m.fy = 0; });
    const sy = surfaceY();
    for (let i = 0; i < mols.length; i++) {
      const a = mols[i];
      for (let j = i + 1; j < mols.length; j++) {
        const b = mols[j], dx = b.x - a.x, dy = b.y - a.y, r = Math.hypot(dx, dy), rc = RL * (a.sz + b.sz) / 2;
        if (r < 0.01 || r > 1.6 * RL) continue;
        let f = 0;
        if (r < rc) f = KREP * (rc - r); else if (phase === 'l') f = -KATT;
        const ux = dx / r, uy = dy / r;
        a.fx -= f * ux; a.fy -= f * uy; b.fx += f * ux; b.fy += f * uy;
      }
      if (phase === 'l') {
        a.fy += GL;
        if (a.y < sy + 10) a.fy += Math.min(2500, KC * (sy + 10 - a.y) * 10);
      }
    }
    const cap = 2 * v + 60;
    mols.forEach(m => {
      m.vx += m.fx * dt; m.vy += m.fy * dt;
      const s = Math.hypot(m.vx, m.vy); if (s > cap) { m.vx *= cap / s; m.vy *= cap / s; }
      m.x += m.vx * dt; m.y += m.vy * dt; m.ang += m.av * dt;
      const r = 9, top = pY + 4;
      if (m.x < C.x0 + r) { m.x = C.x0 + r; m.vx = Math.abs(m.vx); }
      if (m.x > C.x1 - r) { m.x = C.x1 - r; m.vx = -Math.abs(m.vx); }
      if (m.y < top + r) { m.y = top + r; m.vy = Math.abs(m.vy); }
      if (m.y > FLOOR - r) { m.y = FLOOR - r; m.vy = -Math.abs(m.vy); }
    });
    // keep the average speed at the temperature's speed
    const mean = mols.reduce((s, m) => s + Math.hypot(m.vx, m.vy), 0) / mols.length;
    if (mean < 1) mols.forEach(m => randVel(m, v));
    else { const k = 1 + (v / mean - 1) * Math.min(1, 12 * dt); mols.forEach(m => { m.vx *= k; m.vy *= k; m.av = Math.sign(m.av || 1) * v / 30; }); }
  }

  // ---------- drawing ----------
  const box = $('box'), bx = box.getContext('2d');
  (function hiDPI() { const r = window.devicePixelRatio || 1, w = box.width, h = box.height; box.width = w * r; box.height = h * r; box.style.aspectRatio = w + ' / ' + h; bx.scale(r, r); box.dataset.w = w; box.dataset.h = h; })();   // dataset: drawing size before the retina scaling
  function drawMol(x, y, ang) {
    if (view === 'dot') {
      bx.beginPath(); bx.arc(x, y, 7, 0, 2 * Math.PI); bx.fillStyle = '#4A90D9'; bx.fill(); bx.lineWidth = 1.5; bx.strokeStyle = '#2C5F99'; bx.stroke(); return;
    }
    [ang - HALF, ang + HALF].forEach(a => {
      bx.beginPath(); bx.arc(x + HD * Math.cos(a), y + HD * Math.sin(a), RH, 0, 2 * Math.PI);
      bx.fillStyle = '#fff'; bx.fill(); bx.lineWidth = 1.2; bx.strokeStyle = '#777'; bx.stroke();
    });
    bx.beginPath(); bx.arc(x, y, RO, 0, 2 * Math.PI); bx.fillStyle = '#D9443A'; bx.fill(); bx.lineWidth = 1.2; bx.strokeStyle = '#8F2A23'; bx.stroke();
  }
  // what you would see without a microscope: liquid water and ice drawn over the molecules (water vapor is invisible)
  function hull(pts) {
    const p = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y), cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lo = [], up = [];
    p.forEach(q => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    p.slice().reverse().forEach(q => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function drawMacro() {
    if (phase === 'l') {
      const W = C.x1 - C.x0, nb = Math.max(4, Math.round(W / 30)), bw = W / nb, top = new Array(nb).fill(null), sy = surfaceY();
      mols.forEach(m => { const i = Math.min(nb - 1, Math.max(0, Math.floor((m.x - C.x0) / bw))); if (top[i] === null || m.y < top[i]) top[i] = m.y; });
      const t2 = top.map((y, i) => y !== null ? Math.max(y - 11, sy - 25)
        : (top[i - 1] != null && top[i + 1] != null ? Math.max((top[i - 1] + top[i + 1]) / 2 - 11, sy - 25) : FLOOR));
      const sm = t2.map((y, i) => (t2[Math.max(0, i - 1)] + 2 * y + t2[Math.min(nb - 1, i + 1)]) / 4);
      bx.beginPath(); bx.moveTo(C.x0, FLOOR); bx.lineTo(C.x0, sm[0]);
      sm.forEach((y, i) => bx.lineTo(C.x0 + (i + 0.5) * bw, y));
      bx.lineTo(C.x1, sm[nb - 1]); bx.lineTo(C.x1, FLOOR); bx.closePath();
      bx.fillStyle = 'rgba(51, 133, 224, 0.5)'; bx.fill();
    } else if (phase === 's' && block) {
      const pts = sites.map(q => ({ x: block.x + q.x, y: block.y - q.y })), h = hull(pts),   // the resting places: the outline doesn't wiggle
        cx = h.reduce((a, q) => a + q.x, 0) / h.length, cy = h.reduce((a, q) => a + q.y, 0) / h.length;
      bx.fillStyle = 'rgba(222, 240, 255, 0.72)'; bx.strokeStyle = 'rgba(90, 150, 210, 0.95)'; bx.lineWidth = 2;
      bx.beginPath();
      h.forEach((q, i) => { const d = Math.hypot(q.x - cx, q.y - cy) || 1, x = q.x + (q.x - cx) / d * 12, y = q.y + (q.y - cy) / d * 12; if (i) bx.lineTo(x, y); else bx.moveTo(x, y); });
      bx.closePath(); bx.lineJoin = 'round'; bx.fill(); bx.stroke();
    }
  }
  function draw(now) {
    bx.clearRect(0, 0, 880, 470);
    // paused: where the container was, as a faint dashed outline (the molecules haven't moved yet)
    if (paused && morph) { const o = morph.from; bx.lineWidth = 2; bx.strokeStyle = '#ADB5BD'; bx.setLineDash([8, 6]);
      bx.beginPath(); bx.moveTo(o.x0 - 2, o.top - 2); bx.lineTo(o.x0 - 2, FLOOR + 2); bx.lineTo(o.x1 + 2, FLOOR + 2); bx.lineTo(o.x1 + 2, o.top - 2); bx.stroke(); bx.setLineDash([]); }
    // the container
    bx.fillStyle = '#F7FAFD'; bx.fillRect(C.x0, C.top, C.x1 - C.x0, FLOOR - C.top);
    bx.lineWidth = 4; bx.strokeStyle = '#444';
    bx.beginPath(); bx.moveTo(C.x0 - 2, C.top - 2); bx.lineTo(C.x0 - 2, FLOOR + 2); bx.lineTo(C.x1 + 2, FLOOR + 2); bx.lineTo(C.x1 + 2, C.top - 2); bx.stroke();
    // ice: molecules wiggle around their places in the structure
    if (phase === 's' && block) {
      const pos = mols.map(sitePos);
      bx.lineWidth = 2.5; bx.strokeStyle = 'rgba(28, 126, 214, 0.45)'; bx.setLineDash([5, 4]); bx.beginPath();
      sites.forEach((s, i) => s.nb.forEach(j => { if (j > i) { bx.moveTo(pos[i].x, pos[i].y); bx.lineTo(pos[j].x, pos[j].y); } }));
      bx.stroke(); bx.setLineDash([]);
      pos.forEach(p => drawMol(p.x, p.y, p.ang));
    } else mols.forEach(m => drawMol(m.x, m.y, m.ang));
    if (macro && !hide.macro) drawMacro();
    // the plunger: a plate that fits the container, a rod and a handle. Stopped at a liquid or a solid, it shakes a little.
    const t = now / 1000, stuck = move === 'push' && pStopped && ms.hit !== undefined && mt - ms.hit < 0.35;
    const py = pY + (stuck ? 1.5 * Math.sin(t * 60) : 0), cx = (C.x0 + C.x1) / 2;
    bx.fillStyle = '#8A8F96'; bx.fillRect(cx - 5, py - 56, 10, 50);
    bx.fillStyle = '#555'; bx.fillRect(cx - 40, py - 66, 80, 12);
    bx.fillStyle = '#9AA1A9'; bx.fillRect(C.x0 + 1, py - 8, C.x1 - C.x0 - 2, 10); bx.lineWidth = 1.5; bx.strokeStyle = '#555'; bx.strokeRect(C.x0 + 1, py - 8, C.x1 - C.x0 - 2, 10);
    if (ms.before !== undefined && (move === 'push' || (done && lastMove === 'push'))) {   // where the top of what's inside was before
      bx.lineWidth = 2; bx.strokeStyle = '#E8590C'; bx.setLineDash([7, 5]);
      bx.beginPath(); bx.moveTo(C.x0 - 34, ms.before); bx.lineTo(C.x0 - 4, ms.before); bx.moveTo(C.x1 + 4, ms.before); bx.lineTo(C.x1 + 34, ms.before); bx.stroke(); bx.setLineDash([]);
      bx.fillStyle = '#C2410C'; bx.font = '600 15px Lexend, "Segoe UI", Helvetica, Arial, sans-serif'; bx.textAlign = 'right'; bx.textBaseline = 'middle';
      bx.fillText('before', C.x0 - 40, ms.before);
    }
    if (paused) {   // a big pause sign, left of the container
      bx.fillStyle = 'rgba(52, 58, 64, 0.85)'; bx.beginPath(); bx.roundRect(48, 170, 22, 78, 4); bx.roundRect(82, 170, 22, 78, 4); bx.fill();
      bx.font = '700 18px Lexend, "Segoe UI", Helvetica, Arial, sans-serif'; bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.fillText('Paused', 76, 270);
    }
    if (move === 'push' || (done && lastMove === 'push')) {          // the push: an arrow beside the handle
      const bob = move ? 4 * Math.sin(t * 8) : 0, ax = cx + 62, ay = py - 70 + bob;
      bx.fillStyle = '#E8590C'; bx.beginPath(); bx.moveTo(ax - 9, ay); bx.lineTo(ax + 9, ay); bx.lineTo(ax + 9, ay + 26);
      bx.lineTo(ax + 18, ay + 26); bx.lineTo(ax, ay + 46); bx.lineTo(ax - 18, ay + 26); bx.lineTo(ax - 9, ay + 26); bx.closePath(); bx.fill();
    }
  }

  // ---------- controls ----------
  function syncCtl() {
    root.querySelectorAll('[data-phase]').forEach(b => b.classList.toggle('on', b.dataset.phase === phase));
    root.querySelectorAll('[data-shape]').forEach(b => { b.classList.toggle('on', b.dataset.shape === (move === 'change' ? shape : cur)); b.disabled = !!move; });
    root.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === view));
    root.querySelectorAll('[data-move]').forEach(b => { b.disabled = !!move; });
    const mb = $('macro'); if (mb) { mb.classList.toggle('on', macro); mb.hidden = !!hide.macro; }
    const rb = root.querySelector('[data-act="replay"]'); if (rb) rb.hidden = !done;
    const s = hide.status ? '' : NAME[phase]; if ($('status').textContent !== s) $('status').textContent = s;
  }
  root.querySelectorAll('[data-phase]').forEach(b => b.addEventListener('click', () => { if (!move) setup(b.dataset.phase, shape, cur); }));
  root.querySelectorAll('[data-shape]').forEach(b => b.addEventListener('click', () => run('change', b.dataset.shape)));
  root.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => run(b.dataset.move)));
  root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; syncCtl(); }));
  if ($('macro')) $('macro').addEventListener('click', () => { macro = !macro; syncCtl(); });
  if ($('reset')) $('reset').addEventListener('click', () => { if (!move) setup(phase, shape, 'box'); });
  const rb = root.querySelector('[data-act="replay"]'); if (rb) rb.addEventListener('click', () => { if (lastMove && !move) { setup(phase, shape); run(lastMove); } });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (root.isConnected) { step(dt); if (!paused) { physics(dt / 2); physics(dt / 2); } draw(now); }
    requestAnimationFrame(frame);
  }
  setup(['s', 'l', 'g'].includes(opts.phase) ? opts.phase : 's', SHAPES[opts.shape] ? opts.shape : 'tall');
  if (['change', 'pour', 'push'].includes(opts.move)) run(opts.move);
  requestAnimationFrame(frame);

  return {
    root, N, setup, run, prepare,
    setHide(h) { hide = h || {}; syncCtl(); },
    set(o) { if (o.view) view = o.view; if (o.macro !== undefined) macro = !!o.macro; syncCtl(); },
    get done() { return done; }, get phase() { return phase; }, get shape() { return shape; }
  };
};
})();

// Unit 2 flame sim as a component: window.FlameSim(host, opts) -> api.
// DRAFT v2, 2026-12-18 (Claude). Replaces the closed-box v1 (combustion-sim.js, retired 2026-12-23 by Adam; file kept) after Adam's
// direction 2026-12-18: "less abstract, more of a controlled flame. A bunsen burner, zoom in and show a single methane
// molecule reacting with oxygen, then the continued reaction as reactants are added and products rise away; relate it to the
// fire triangle (how/why the flame might go out). Relatively easy to swap out for candle wax or other fossil fuels."
// NOT reviewed, NOT published. Explore page: U2-Flame-Sim.html (this folder).
//
// One piece at a time (TEACHING-BIBLE § 3.11), so it runs as four steps; only the current step's controls show:
//   1 The burner      a gas (Bunsen) burner letting out methane, not lit yet; "Zoom in" zooms in above the tube.
//   2 One molecule    one methane and two oxygen molecules (labelled) mix; nothing happens. Next steps through: a spark
//                     heats them (they move faster; the flame starts) -> the heat breaks them apart into atoms (an atom key
//                     appears: carbon, hydrogen, oxygen) -> the atoms join up in new ways -> new molecules form (CO2 + 2 H2O,
//                     labelled) and heat and light come out (only as the new molecules form: M-ATOM-07). An equation strip
//                     shows the molecules before / after, by name and formula. (Adam 2026-12-18: identify the three atoms,
//                     the molecules before and after, and a spark to start the flame.)
//   3 The flame       the same reaction over and over: methane keeps coming up from the burner, oxygen comes in from the air
//                     at the sides, the hot new molecules rise away. Labels say which is which.
//   4 Put it out      the open explore mode, with the unit's cause-and-effect brain frame (FUEL, OXYGEN, HEAT ->
//                     FIRE (chemical reaction) -> light and heat; CO2 and water vapor), no thought bubbles (Adam 2026-12-18,
//                     in place of a fire triangle). A cause box goes dashed + "missing" when it's gone; the fire and effect
//                     boxes go dashed when it's out. The box count is fixed (a given frame, not one students build).
//                     Turn the gas off (fuel), put a
//                     jar over it (oxygen: the air in the jar gets used up), spray water (heat). "Light it" (a spark) adds
//                     heat to start it again. The flame keeps itself hot: each reaction's heat keeps the next ones going.
//                     The heat box was "INITIAL HEAT" until 2026-12-23 (Adam OK'd "HEAT": after water, what's missing is
//                     the flame's own heat, not the starting spark). "Light it" holds the spark's heat for SPARK_HOLD (2 s),
//                     like a lighter (12/18: a 0.5 s spark missed a quick relight). Under the jar, reactions stop once
//                     oxygen < O2_LOW, so the status agrees with the frame's OXYGEN box (12/18).
//
// Model (steps 3-4): molecules flow in (methane from the tube, oxygen from both sides), drift with the flow and jiggle
// (faster when hot), and bump each other. The flame's temperature is one number (Tf): each reaction adds heat, heat is lost
// to the surroundings all the time, water takes heat away fast. A methane-oxygen bump inside the flame reacts only while
// Tf >= 600 °C and a second oxygen molecule is close by. If reactions stop, Tf falls and the flame stays out until lit.
//
// Simplifications (deliberate; say so if a question leans on them):
//   - No nitrogen (real air is mostly N2, which doesn't burn). 2D molecules; methane drawn as a flat cross.
//   - The zoom is enormous (a flame is millions of molecules wide); the zoomed view is a window, not to scale.
//   - Oxygen only from the sides (diffusion flame). The burner's air hole is drawn but does nothing.
//   - One reaction step (real burning goes through many short-lived in-between molecules). Temperatures are rough.
//   - Water is drawn as drops that cool the flame; steam is not shown.
//
// Fuel swap later: KINDS + the reaction recipe (makeEvent's product list) are the only methane-specific parts.
// opts / URL: step (1-4), speed (slow), letters (0 = off), gas (0), jar (1), water (1), advance (s), debug (1).
// api: root, setStep(n), set({ gas, jar, water, speed, letters }), light(), reset(), tick(dt), state.
// Layout 'pic' (opts.layout, 2026-12-23): the Unit 2 practice tab "One molecule burns" (U3-Practical-Practice.html). Fits the
// 900 x 580 practice picture: step 2 only, the zoomed view plus the molecules before / after drawn top to bottom beside it
// (drawEqV), and its own ▶ Watch again. The page drives it with play(a, b, { mark }), hold(n, { mark, again }) and where();
// mark = a big ⏸ while the picture waits for a prediction. FlameSim.KINDS / COLOR / RAD are exported so the page's own
// still pictures (tab "Atoms and molecules") draw the same molecules. 12/23: the two oxygen molecules in step 2 moved apart
// (S2_TO) so their labels don't run into the methane.
// 12/24 (piece 3b): play / hold take o.bars: energy bars (FUEL: chemical potential energy; AROUND IT (the air): heat, light) in
// place of Before / After; they change as the new molecules form (stage 4). api.BARS (their boxes), api.energy.
(function () {
'use strict';
if (window.FlameSim) return;
const CSS = `
.fsim { font-family: Lexend, "Segoe UI", Helvetica, Arial, sans-serif; color: #222; display: grid;
  grid-template-columns: minmax(0, 600px) minmax(320px, 1fr); gap: 22px; align-items: start; }
.fsim canvas { display: block; width: 100%; height: auto; }
.fsim button { font-family: inherit; font-size: 17px; padding: 8px 14px; border-radius: 10px; border: 2px solid #555; background: #fff; cursor: pointer; color: #222; }
.fsim button.on { background: #333; color: #fff; border-color: #333; }
.fsim button:disabled { opacity: 0.35; cursor: default; }
.fsim button.primary { background: #1971C2; border-color: #1971C2; color: #fff; font-size: 20px; padding: 10px 20px; }
.fsim button.small { font-size: 14px; padding: 5px 10px; }
.fsim button.step { font-size: 14px; padding: 5px 10px; border-color: #bbb; color: #555; }
.fsim button.step.on { background: #495057; border-color: #495057; color: #fff; }
.fsim .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 12px; }
.fsim .label { font-size: 14px; color: #555; }
.fsim .caption { font-size: 22px; line-height: 1.45; min-height: 100px; margin: 6px 0 14px; }
.fsim .status { font-size: 26px; font-weight: 700; min-height: 38px; margin-bottom: 8px; }
.fsim .panel { border: 1px solid #ddd; border-radius: 10px; padding: 6px; margin-bottom: 12px; background: #fff; }
.fsim [hidden] { display: none !important; }
.fsim .ctl button { min-width: 170px; }
.fsim [data-id="frame"] { max-width: 760px; }
.fsim .settings { margin-top: 18px; padding-top: 10px; border-top: 1px solid #eee; }
/* layout 'pic' (2026-12-23): the practice picture, 900 x 580: the zoomed view, and the molecules before / after beside it */
.fsim.pic { grid-template-columns: 572px 308px; gap: 10px; width: 900px; height: 580px; box-sizing: border-box; padding: 4px; background: #fff; }
.fsim.pic .row { justify-content: center; margin: 4px 0 0; }
.fsim.pic [data-id="again2"] { font-size: 17px; padding: 6px 14px; }
/* layout 'pic', "Put it out" (2026-12-23, piece 2): the brain frame on the left, the flame on the right; status and one button under it */
.fsim.pic.out { grid-template-columns: 410px 480px; }
.fsim.pic.out > section:first-child { order: 2; }
.fsim.pic .ostat { font-size: 24px; font-weight: 700; text-align: center; min-height: 34px; margin-top: 4px; }
.fsim.pic .orow button { font-size: 18px; padding: 6px 16px; }
`;
const TPL = `<section>
    <canvas data-id="view" width="600" height="600"></canvas>
    <canvas data-id="eq" width="600" height="112" data-show="2"></canvas>
  </section>
  <section>
    <div class="row">
      <button class="step" data-step="1">1 · The burner</button><button class="step" data-step="2">2 · One molecule</button>
      <button class="step" data-step="3">3 · The flame</button><button class="step" data-step="4">4 · Put it out</button>
    </div>
    <div class="caption" data-id="caption"></div>
    <div class="row"><button class="primary" data-id="next">Next ▶</button><button data-id="again" hidden>↺ Watch again</button></div>
    <div data-show="4">
      <div class="status" data-id="status"></div>
      <div class="row ctl">
        <button data-ctl="gas">Turn the gas off</button><button data-ctl="jar">Put a jar over it</button>
      </div>
      <div class="row ctl">
        <button data-ctl="water">💧 Spray water</button><button data-ctl="light">⚡ Light it</button>
      </div>
      <div class="panel"><canvas data-id="frame" width="760" height="300"></canvas></div>
    </div>
    <div class="row settings" data-show="3,4">
      <span class="label">Speed:</span><button class="small" data-speed="slow">🐢 Slow</button><button class="small" data-speed="normal">Normal</button>
      <button class="small" data-id="letters">Atom letters</button>
      <button class="small" data-id="reset" style="margin-left:auto">Start over</button>
    </div>
  </section>`;
// layout 'pic': the page's controls stay in the DOM (the code wires them up) but hidden; only step 2 is used
const TPL_PIC = `<section><canvas data-id="view" width="600" height="600"></canvas>
    <div data-id="ostat" class="ostat" hidden></div>
    <div class="row orow"><button data-id="act" hidden></button><button data-id="again3" hidden>▶ Watch again</button></div></section>
  <section><canvas data-id="eqv" width="308" height="470"></canvas><canvas data-id="frm2" width="410" height="572" hidden></canvas>
    <div class="row"><button data-id="again2" hidden>▶ Watch again</button></div></section>
  <div hidden>` + TPL.replace('data-id="view"', 'data-id="view-page"') + `</div>`;
function injectCSS() {
  if (document.getElementById('fsim-css')) return;
  const s = document.createElement('style'); s.id = 'fsim-css'; s.textContent = CSS; document.head.appendChild(s);
}

// ---------- molecules (same drawings as combustion-sim.js v1) ----------
const RAD = { C: 10.5, O: 10, H: 6.5 };
const COLOR = { C: ['#343A40', '#111', '#fff'], O: ['#D9443A', '#8F2A23', '#fff'], H: ['#fff', '#777', '#333'] };   // fill, edge, letter
const HW = { x: 10.3, y: 8.1 };
const KINDS = {
  CH4: { name: 'Methane', formula: 'CH₄', mass: 16, r: 22,
    atoms: [['C', 0, 0], ['H', 16, 0], ['H', -16, 0], ['H', 0, 16], ['H', 0, -16]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  O2: { name: 'Oxygen', formula: 'O₂', mass: 32, r: 18,
    atoms: [['O', -8.5, 0], ['O', 8.5, 0]], bonds: [[0, 1, 2]] },
  CO2: { name: 'Carbon dioxide', formula: 'CO₂', mass: 44, r: 28,
    atoms: [['O', -18, 0], ['C', 0, 0], ['O', 18, 0]], bonds: [[0, 1, 2], [1, 2, 2]] },
  H2O: { name: 'Water vapor', formula: 'H₂O', mass: 18, r: 16,
    atoms: [['O', 0, -3], ['H', -HW.x, -3 + HW.y], ['H', HW.x, -3 + HW.y]], bonds: [[0, 1, 1], [0, 2, 1]] }
};
const RECIPE = { fuel: 'CH4', ox: 2, products: ['CO2', 'H2O', 'H2O'] };   // CH4 + 2 O2 -> CO2 + 2 H2O

window.FlameSim = function (host, opts) {
  opts = opts || {};
  injectCSS();
  const root = document.createElement('div');
  const PIC = opts.layout === 'pic';
  root.className = 'fsim' + (PIC ? ' pic' : '');
  root.innerHTML = PIC ? TPL_PIC : TPL;
  if (host) host.appendChild(root);
  const $ = id => root.querySelector('[data-id="' + id + '"]');
  const P = k => opts[k] === undefined || opts[k] === null ? null : String(opts[k]);
  const FONT = 'Lexend, "Segoe UI", Helvetica, Arial, sans-serif';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;

  // ---------- the zoomed-in view ----------
  const W = 600, H = 600;
  const TUBE_L = 205, TUBE_R = 395, TUBE_TOP = 540, WALL = 14;       // the top of the burner's tube, at the bottom of the view
  const ZX = 300, ZY = 350, ZRX = 200, ZRY = 250;                      // the flame: where reactions can happen
  const T_ROOM = 293, T_IGN = 873, T_MAX = 2300, T_SPARK = 1150;      // kelvin: 20 °C, 600 °C (methane catches fire), hottest, a spark
  const DT_REACT = 230, LOSS_F = 0.15, WATER_RATE = 900;               // K per reaction; fraction of the excess lost per s; K/s taken by water
  const GAS_RATE = 1.2, AIR_RATE = 2.8, JAR_AIR = 0;                  // methane per s; oxygen per s; extra oxygen in the jar's air
  const P_REACT = 0.3, REACH2 = 150, CATCH = 14;                                  // chance per bump (per substep); how close the second oxygen must be
  const RING = 62, T_BREAK = 0.45, T_MOVE = 0.75, T_FLASH = 0.8;      // reaction animation (as v1)
  const SPARK_HOLD = 2;
  const MAX_MOL = 70, O2_LOW = 6;   // under the jar, fewer oxygen molecules than this counts as no oxygen

  let step = 0, speed = 'normal', letters = P('letters') !== '0';
  let mols = [], events = [], flashes = [], drops = [], reactTimes = [];
  let Tf = T_ROOM, gas = true, jar = false, water = false, jarAir = 0, sparkT = 0, spawnF = 0, spawnO = 0, side = false;
  let glow = 0, reactions = 0, lastReact = -99, simT = 0, nextId = 1, flowReady = false;
  let zoomT = -1;                 // step 1: < 0 not zooming, else seconds into the zoom
  let outMode = false, frozen = false, markOn = false, reveal = true, sc = null;   // layout 'pic', "Put it out" (scene())
  let s2 = null;                  // step 2's timeline
  let barsOn = false;
  const BARS = { chem: { x: 24, y: 100, w: 260, h: 44 }, heat: { x: 24, y: 344, w: 260, h: 38 }, light: { x: 24, y: 420, w: 260, h: 38 } };             // layout 'pic', piece 3b: the energy bars in place of Before / After (play / hold o.bars)

  const view = $('view'), vx = view.getContext('2d');
  const eq = $('eq'), ex = eq.getContext('2d');
  const frameC = $('frame'), fx = frameC.getContext('2d');
  function hiDPI(c, ctx) {
    const r = window.devicePixelRatio || 1, w = c.width, h = c.height;
    c.width = w * r; c.height = h * r; c.style.aspectRatio = w + ' / ' + h; ctx.scale(r, r);
  }
  hiDPI(view, vx); hiDPI(eq, ex); hiDPI(frameC, fx);
  const eqv = $('eqv'), evx = eqv && eqv.getContext('2d');
  if (eqv) hiDPI(eqv, evx);
  const frm2 = $('frm2'), f2x = frm2 && frm2.getContext('2d');   // layout 'pic', "Put it out": the frame beside the flame
  if (frm2) hiDPI(frm2, f2x);

  // ---------- drawing molecules ----------
  function drawAtom(ctx, el, x, y, s) {
    s = s || 1;
    const [fill, edge, ink] = COLOR[el];
    ctx.beginPath(); ctx.arc(x, y, RAD[el] * s, 0, 2 * Math.PI); ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 1.3 * s; ctx.strokeStyle = edge; ctx.stroke();
    if (letters && s >= 0.9) {
      ctx.fillStyle = ink; ctx.font = '700 ' + (el === 'H' ? 9 : 12) * s + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(el, x, y + 0.5);
    }
  }
  function drawBond(ctx, a, b, n, alpha, s) {
    s = s || 1;
    ctx.strokeStyle = 'rgba(60,60,60,' + alpha + ')'; ctx.lineWidth = 3 * s;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ox = -dy / d * 3.2 * s, oy = dx / d * 3.2 * s;
    (n === 2 ? [-1, 1] : [0]).forEach(k => { ctx.beginPath(); ctx.moveTo(a.x + ox * k, a.y + oy * k); ctx.lineTo(b.x + ox * k, b.y + oy * k); ctx.stroke(); });
  }
  function molAtoms(kind, x, y, ang, s) {
    s = s || 1; const c = Math.cos(ang), sn = Math.sin(ang);
    return KINDS[kind].atoms.map(([el, ax, ay]) => ({ el, x: x + (ax * c - ay * sn) * s, y: y + (ax * sn + ay * c) * s }));
  }
  function drawMolAt(ctx, kind, x, y, ang, s) {
    const pts = molAtoms(kind, x, y, ang, s);
    KINDS[kind].bonds.forEach(([i, j, n]) => drawBond(ctx, pts[i], pts[j], n, 1, s));
    pts.forEach(p => drawAtom(ctx, p.el, p.x, p.y, s));
  }

  // ---------- one reaction: CH4 + 2 O2 -> CO2 + 2 H2O (used by step 2 and by the flame) ----------
  // parts: [{ kind, x, y, ang }] (the fuel, then the oxygens). th: where the CO2 goes (angle from the middle).
  function makeEvent(parts, s, th) {
    s = s || 1;
    const atoms = [].concat(...parts.map(m => molAtoms(m.kind, m.x, m.y, m.ang, s).map(a => Object.assign(a, { mx: m.x, my: m.y }))));
    const cx = atoms.reduce((a, q) => a + q.x, 0) / atoms.length, cy = atoms.reduce((a, q) => a + q.y, 0) / atoms.length;
    if (th === undefined) th = rnd(0, 2 * Math.PI);
    const prods = RECIPE.products.map((kind, i) => {
      const a = th + i * 2 * Math.PI / RECIPE.products.length;
      return { kind, x: cx + 34 * s * Math.cos(a), y: cy + 34 * s * Math.sin(a), ang: s > 1 ? 0 : rnd(0, 2 * Math.PI), dir: a };
    });
    const slots = [];
    prods.forEach(p => molAtoms(p.kind, p.x, p.y, p.ang, s).forEach(a => slots.push(a)));
    const used = new Set();
    slots.forEach(sl => {   // each atom goes to the nearest open place for its kind of atom
      let best = -1, bd = 1e9;
      atoms.forEach((q, i) => { if (q.el !== sl.el || used.has(i)) return; const d = Math.hypot(q.x - sl.x, q.y - sl.y); if (d < bd) { bd = d; best = i; } });
      used.add(best); atoms[best].tx = sl.x; atoms[best].ty = sl.y;
    });
    atoms.forEach(q => { q.x0 = q.x; q.y0 = q.y; q.sx = q.x + (q.x - q.mx) * 0.6; q.sy = q.y + (q.y - q.my) * 0.6; });
    return { atoms, parts: parts.map(m => ({ kind: m.kind, x: m.x, y: m.y, ang: m.ang })), prods, cx, cy, s, t: 0 };
  }
  function drawEventPhase(ctx, e, phase, u) {
    const s = e.s;
    if (phase === 'break') {   // bonds fade, atoms drift apart
      u = ease(u);
      const pos = e.atoms.map(q => ({ el: q.el, x: lerp(q.x0, q.sx, u), y: lerp(q.y0, q.sy, u) }));
      let k = 0;
      e.parts.forEach(p => { const K = KINDS[p.kind], n = K.atoms.length, sub = pos.slice(k, k + n); K.bonds.forEach(([i, j, b]) => drawBond(ctx, sub[i], sub[j], b, 1 - u, s)); k += n; });
      pos.forEach(q => drawAtom(ctx, q.el, q.x, q.y, s));
    } else {                   // atoms move to their new partners
      u = ease(u);
      e.atoms.forEach(q => drawAtom(ctx, q.el, lerp(q.sx, q.tx, u), lerp(q.sy, q.ty, u), s));
    }
  }
  function drawFlash(ctx, x, y, u, big) {   // light leaving: a glow and short rays going out
    const k = big || 1, r = (20 + 70 * u) * k, a = 1 - u;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255, 250, 200,' + 0.95 * a + ')'); g.addColorStop(0.5, 'rgba(255, 212, 59,' + 0.7 * a + ')'); g.addColorStop(1, 'rgba(255, 212, 59, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(245, 159, 0,' + a + ')'; ctx.lineWidth = 3 * k;
    for (let i = 0; i < 8; i++) {
      const ang = i * Math.PI / 4 + 0.3, r0 = (26 + 90 * u) * k, r1 = r0 + 16 * k;
      ctx.beginPath(); ctx.moveTo(x + r0 * Math.cos(ang), y + r0 * Math.sin(ang)); ctx.lineTo(x + r1 * Math.cos(ang), y + r1 * Math.sin(ang)); ctx.stroke();
    }
  }

  // ---------- the burner, seen from outside (step 1 and the small picture in the corner) ----------
  // (x, y) = middle of the base on the table; s = scale. Local units: the tube's top is at y = -150.
  function drawBurner(c, x, y, s, st, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#C2410C'; c.lineWidth = 7; c.lineCap = 'round';                     // the gas hose
    c.beginPath(); c.moveTo(10, -20); c.quadraticCurveTo(60, -26, 70, -6); c.lineTo(110, -4); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#495057'; c.beginPath(); c.roundRect(-55, -14, 110, 14, 4); c.fill();  // base
    const g = c.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, '#868E96'); g.addColorStop(0.5, '#CED4DA'); g.addColorStop(1, '#868E96');
    c.fillStyle = g; c.fillRect(-11, -150, 22, 137);                                       // tube
    c.fillStyle = '#868E96'; c.fillRect(-14, -46, 28, 18);                                 // collar with its air hole
    c.fillStyle = '#343A40'; c.beginPath(); c.ellipse(0, -37, 4, 5, 0, 0, 2 * Math.PI); c.fill();
    const f = st.flame;
    if (f > 0.02) {
      const fl = 1 + 0.05 * Math.sin(t * 13) + 0.03 * Math.sin(t * 29);
      c.beginPath(); c.moveTo(-17, -150); c.quadraticCurveTo(-22, -150 - 60 * f * fl, 0, -150 - 112 * f * fl); c.quadraticCurveTo(22, -150 - 60 * f * fl, 17, -150); c.closePath();
      c.fillStyle = 'rgba(132, 148, 252, 0.55)'; c.fill();
      c.beginPath(); c.moveTo(-10, -150); c.quadraticCurveTo(-11, -150 - 25 * f, 0, -150 - 46 * f * fl); c.quadraticCurveTo(11, -150 - 25 * f, 10, -150); c.closePath();
      c.fillStyle = 'rgba(54, 79, 199, 0.9)'; c.fill();
    }
    if (st.water) {
      c.fillStyle = '#339AF0';
      for (let i = 0; i < 14; i++) { const dx = ((i * 37) % 90) - 45, dy = ((t * 260 + i * 53) % 260) - 330; c.beginPath(); c.ellipse(dx, dy, 2.2, 4, 0, 0, 2 * Math.PI); c.fill(); }
    }
    if (st.jar) {
      c.fillStyle = 'rgba(165, 216, 255, 0.22)'; c.strokeStyle = 'rgba(28, 126, 214, 0.75)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-72, 0); c.lineTo(-72, -280); c.quadraticCurveTo(-72, -300, -52, -300); c.lineTo(52, -300); c.quadraticCurveTo(72, -300, 72, -280); c.lineTo(72, 0); c.fill(); c.stroke();
    }
    if (st.zoom) {
      c.setLineDash([6, 4]); c.strokeStyle = '#E8590C'; c.lineWidth = 3; c.beginPath(); c.arc(0, -185, 35, 0, 2 * Math.PI); c.stroke(); c.setLineDash([]);
    }
    c.restore();
  }
  function drawInset(t) {   // where we are: a small burner with the zoom circle
    vx.save();
    vx.fillStyle = 'rgba(255,255,255,0.92)'; vx.strokeStyle = '#ADB5BD'; vx.lineWidth = 1.5;
    vx.beginPath(); vx.roundRect(8, 8, 132, 190, 8); vx.fill(); vx.stroke();
    vx.beginPath(); vx.rect(8, 8, 132, 190); vx.clip();
    drawBurner(vx, 74, 190, 0.55, { flame: step === 2 ? s2Glow() : glow, jar: step === 4 && jar, water: step === 4 && water, zoom: true }, t);
    vx.restore();
  }

  // ---------- step 1: the burner, and the zoom ----------
  const BX = 300, BY = 560, BS = 1.8, ZPX = BX, ZPY = BY - 185 * BS, ZR = 35 * BS, Z_TIME = 1.6;
  function drawStep1(t) {
    vx.clearRect(0, 0, W, H);
    const u = zoomT < 0 ? 0 : ease(zoomT / Z_TIME), z = Math.exp(u * Math.log((W / 2) / ZR));
    vx.save();
    vx.fillStyle = '#F8F9FA'; vx.fillRect(0, 0, W, H);
    vx.translate(W / 2, H / 2); vx.scale(z, z); vx.translate(-lerp(W / 2, ZPX, u), -lerp(H / 2, ZPY, u));
    vx.fillStyle = '#DEE2E6'; vx.fillRect(-2000, BY, 4600, 400);   // table
    drawBurner(vx, BX, BY, BS, { flame: 0, zoom: zoomT < 0 }, t);   // not lit yet: step 2's spark lights it
    vx.restore();
    if (zoomT >= 0) { const a = ease((zoomT / Z_TIME - 0.55) / 0.45); if (a > 0) { vx.globalAlpha = a; vx.fillStyle = '#F8F9FA'; vx.fillRect(0, 0, W, H); drawTube(); vx.globalAlpha = 1; } }
  }

  // ---------- step 2: one methane molecule ----------
  const S2 = 1.5;   // drawn bigger
  const S2_TEXT = [
    'Methane gas from the burner mixes with oxygen from the air. Nothing happens yet.',
    'A spark heats them up. Hot molecules move faster.',
    'The heat breaks the molecules apart into atoms.',
    'The atoms join up in new ways.',
    'New molecules form: carbon dioxide and water vapor. Heat and light come out.'];
  const S2_TIME = [2.4, 1.4, 1.3, 1.7, 2.6];
  const S2_NEXT = ['⚡ Make a spark', 'Next ▶', 'Next ▶', 'Next ▶'];   // the button after each stage (after the last: on to the flame)
  const S2_FROM = [[300, 680, 0.6], [-40, 290, 1.2], [640, 290, -0.9]], S2_TO = [[300, 400, 0.3], [200, 345, 0.5], [400, 345, -0.4]];
  const NAMES = { CH4: 'methane', O2: 'oxygen', CO2: 'carbon dioxide', H2O: 'water vapor' };
  function startStep2() {
    const parts = [{ kind: 'CH4' }, { kind: 'O2' }, { kind: 'O2' }].map((p, i) => Object.assign(p, { x: S2_TO[i][0], y: S2_TO[i][1], ang: S2_TO[i][2] }));
    s2 = { stage: 0, t: 0, playing: true, ev: makeEvent(parts, S2, -Math.PI / 2) };
  }
  function s2Glow() { return !s2 || s2.stage === 0 ? 0 : s2.stage === 1 ? ease(s2.t / S2_TIME[1]) : 1; }
  function drawFlameGlow(g) {
    if (g <= 0.01) return;
    vx.save(); vx.translate(300, 430); vx.scale(1, 1.35);
    const gr = vx.createRadialGradient(0, 0, 10, 0, 0, 260);
    gr.addColorStop(0, 'rgba(76, 110, 245,' + 0.3 * g + ')'); gr.addColorStop(0.55, 'rgba(132, 94, 247,' + 0.14 * g + ')'); gr.addColorStop(1, 'rgba(132, 94, 247, 0)');
    vx.fillStyle = gr; vx.beginPath(); vx.arc(0, 0, 260, 0, 2 * Math.PI); vx.fill(); vx.restore();
  }
  function drawTube() {
    vx.fillStyle = '#868E96'; vx.fillRect(TUBE_L - WALL, TUBE_TOP, WALL, H - TUBE_TOP); vx.fillRect(TUBE_R, TUBE_TOP, WALL, H - TUBE_TOP);
  }
  function labelMol(kind, x, y) {   // name, then formula, under a molecule
    vx.textAlign = 'center'; vx.textBaseline = 'middle'; vx.lineJoin = 'round';
    [[NAMES[kind], '600 18px ', '#222', 0], [KINDS[kind].formula, '16px ', '#555', 21]].forEach(([txt, f, col, dy]) => {
      vx.font = f + FONT; vx.lineWidth = 5; vx.strokeStyle = 'rgba(248,249,250,0.95)'; vx.strokeText(txt, x, y + dy); vx.fillStyle = col; vx.fillText(txt, x, y + dy);
    });
  }
  function drawAtomKey() {   // the three kinds of atoms
    const x = W - 158, y = 8;
    vx.fillStyle = 'rgba(255,255,255,0.95)'; vx.strokeStyle = '#ADB5BD'; vx.lineWidth = 1.5;
    vx.beginPath(); vx.roundRect(x, y, 150, 140, 8); vx.fill(); vx.stroke();
    vx.fillStyle = '#222'; vx.font = '700 16px ' + FONT; vx.textAlign = 'left'; vx.textBaseline = 'middle'; vx.fillText('Atoms', x + 14, y + 20);
    [['C', 'carbon'], ['H', 'hydrogen'], ['O', 'oxygen']].forEach(([el, nm], i) => {
      const yy = y + 52 + i * 32; drawAtom(vx, el, x + 28, yy, 1.3);
      vx.fillStyle = '#222'; vx.font = '600 16px ' + FONT; vx.textAlign = 'left'; vx.textBaseline = 'middle'; vx.fillText(nm, x + 52, yy);
    });
  }
  function drawSpark(x0, y0, x1, y1, a) {   // a zigzag spark from (x0, y0) to (x1, y1)
    vx.strokeStyle = 'rgba(250, 176, 5,' + a + ')'; vx.lineWidth = 5; vx.lineJoin = 'round'; vx.beginPath(); vx.moveTo(x0, y0);
    for (let i = 1; i <= 6; i++) { const u = i / 6, side = i % 2 ? 1 : -1; vx.lineTo(lerp(x0, x1, u) + side * 14 * (1 - u), lerp(y0, y1, u) + side * 10 * (1 - u)); }
    vx.stroke();
  }
  function drawStep2(t) {
    vx.clearRect(0, 0, W, H); vx.fillStyle = '#F8F9FA'; vx.fillRect(0, 0, W, H);
    drawFlameGlow(s2Glow()); drawTube();
    const e = s2.ev, st = s2.stage, u = s2.t / S2_TIME[st];
    if (st <= 1) {   // the molecules come in (stage 0), then the spark makes them jiggle faster (stage 1)
      const k = st === 0 ? ease(u) : 1, amp = st === 0 ? 3 : 3 + 5 * ease(u), sp = st === 0 ? 7 : 7 + 12 * ease(u);
      e.parts.forEach((p, i) => {
        const f = S2_FROM[i], to = S2_TO[i];
        const x = lerp(f[0], to[0], k) + amp * Math.sin(t * sp + i * 2), y = lerp(f[1], to[1], k) + amp * 0.7 * Math.cos(t * sp * 1.3 + i);
        drawMolAt(vx, p.kind, x, y, lerp(f[2], to[2], k) + (st === 1 ? 0.25 * Math.sin(t * sp + i) : 0), S2);
        if (st === 1 || u > 0.85) labelMol(p.kind, lerp(f[0], to[0], k), lerp(f[1], to[1], k) + (p.kind === 'CH4' ? 50 : 40));
      });
      if (st === 1 && u < 0.6) { const a = 1 - u / 0.6; drawSpark(60, 590, 290, 455, a); drawFlash(vx, 290, 455, u / 0.6, 0.8); }
    } else if (st === 2) drawEventPhase(vx, e, 'break', u);
    else if (st === 3) drawEventPhase(vx, e, 'move', u);
    else {   // the new molecules move apart, then drift up slowly
      const tt = s2.t;
      e.prods.forEach((p, i) => {
        const out = 80 * (1 - Math.exp(-3 * tt)), rise = 18 * Math.max(0, tt - 0.8), j = 2 * Math.sin(t * 5 + i * 2);
        const x = p.x + out * Math.cos(p.dir) + j, y = p.y + out * Math.sin(p.dir) - rise;
        drawMolAt(vx, p.kind, x, y, p.ang + 0.15 * Math.sin(t * 2 + i), S2);
        if (tt > 0.9) labelMol(p.kind, x, y + (p.kind === 'CO2' ? 36 : 40));
      });
      if (tt < 1) drawFlash(vx, e.cx, e.cy, tt / 1, 1.6);
    }
    if (st >= 2) drawAtomKey();
    drawInset(t);
    if (s2.mark) drawPauseMark();
  }
  function drawEq() {
    ex.clearRect(0, 0, 600, 112);
    if (!s2) return;
    const formed = s2.stage === 4, y = 40;
    const item = (kind, x) => {
      drawMolAt(ex, kind, x, y, 0, 0.85); ex.textAlign = 'center'; ex.textBaseline = 'middle';
      ex.fillStyle = '#333'; ex.font = '600 15px ' + FONT; ex.fillText(KINDS[kind].formula, x, 80);
      ex.fillStyle = '#555'; ex.font = '12px ' + FONT; ex.fillText(NAMES[kind], x, 100);
    };
    const plus = x => { ex.fillStyle = '#555'; ex.font = '700 22px ' + FONT; ex.textAlign = 'center'; ex.textBaseline = 'middle'; ex.fillText('+', x, y); };
    item('CH4', 44); plus(90); item('O2', 132); plus(174); item('O2', 216);
    ex.strokeStyle = formed ? '#222' : '#CED4DA'; ex.fillStyle = ex.strokeStyle; ex.lineWidth = 4;
    ex.beginPath(); ex.moveTo(252, y); ex.lineTo(296, y); ex.stroke(); ex.beginPath(); ex.moveTo(308, y); ex.lineTo(294, y - 8); ex.lineTo(294, y + 8); ex.closePath(); ex.fill();
    if (formed) { item('CO2', 360); plus(414); item('H2O', 464); plus(514); item('H2O', 560); }
    else { ex.fillStyle = '#ADB5BD'; ex.font = '700 34px ' + FONT; ex.textAlign = 'center'; ex.textBaseline = 'middle'; ex.fillText('?', 440, y); }
  }
  function drawEqV() {   // layout 'pic': the same, top to bottom, beside the view
    if (!evx) return;
    evx.clearRect(0, 0, 308, 470);
    if (!s2) return;
    if (barsOn) { drawBarsV(); return; }
    const formed = s2.stage === 4;
    const head = (txt, y) => { evx.fillStyle = '#222'; evx.font = '700 19px ' + FONT; evx.textAlign = 'center'; evx.textBaseline = 'middle'; evx.fillText(txt, 154, y); };
    const item = (kind, x, y) => {
      drawMolAt(evx, kind, x, y, 0, 0.95); evx.textAlign = 'center'; evx.textBaseline = 'middle';
      evx.fillStyle = '#333'; evx.font = '600 16px ' + FONT; evx.fillText(KINDS[kind].formula, x, y + 42);
      evx.fillStyle = '#555'; evx.font = '13px ' + FONT; evx.fillText(NAMES[kind], x, y + 62);
    };
    const plus = (x, y) => { evx.fillStyle = '#555'; evx.font = '700 22px ' + FONT; evx.textAlign = 'center'; evx.textBaseline = 'middle'; evx.fillText('+', x, y); };
    evx.fillStyle = '#F8F9FA'; evx.beginPath(); evx.roundRect(2, 2, 304, 192, 10); evx.fill(); evx.beginPath(); evx.roundRect(2, 262, 304, 206, 10); evx.fill();
    head('Before', 26); item('CH4', 52, 92); plus(104, 92); item('O2', 156, 92); plus(208, 92); item('O2', 260, 92);
    evx.strokeStyle = formed ? '#222' : '#CED4DA'; evx.fillStyle = evx.strokeStyle; evx.lineWidth = 4;
    evx.beginPath(); evx.moveTo(154, 204); evx.lineTo(154, 240); evx.stroke(); evx.beginPath(); evx.moveTo(154, 254); evx.lineTo(145, 238); evx.lineTo(163, 238); evx.closePath(); evx.fill();
    head('After', 288);
    if (formed) { item('CO2', 52, 354); plus(104, 354); item('H2O', 156, 354); plus(208, 354); item('H2O', 260, 354); }
    else { evx.fillStyle = '#ADB5BD'; evx.font = '700 44px ' + FONT; evx.textAlign = 'center'; evx.textBaseline = 'middle'; evx.fillText('?', 154, 360); }
  }
  // Piece 3b (2026-12-24; Adam's calls 12/24 10:39): energy bars beside the one molecule, in place of Before / After. Two sides of
  // one change: the FUEL (methane) loses chemical potential energy; AROUND IT (the air) gains heat energy and light energy, as the
  // new molecules form (stage 4). Same scale, so what the fuel loses is what the air gains (heat 70 %, light 30 %: rough). The
  // spark's heat is left out on purpose (Adam OK'd). While the page waits for a prediction (s2.mark) the bars show ? only.
  // BARS = the bars' boxes in the eqv canvas's 308 x 470 units (the page's tutorial taps).
  function relF() { return !s2 || s2.stage < 4 ? 0 : ease(s2.t / 1.1); }
  function drawBarsV() {
    const f = relF(), unk = !!s2.mark, B = BARS;
    const head = (txt, y) => { evx.fillStyle = '#222'; evx.font = '700 19px ' + FONT; evx.textAlign = 'center'; evx.textBaseline = 'middle'; evx.fillText(txt, 154, y); };
    const bar = (b, label, frac, col) => {
      evx.fillStyle = '#222'; evx.font = '600 16px ' + FONT; evx.textAlign = 'left'; evx.textBaseline = 'alphabetic'; evx.fillText(label, b.x, b.y - 10);
      evx.fillStyle = '#F1F3F5'; evx.fillRect(b.x, b.y, b.w, b.h);
      if (unk) { evx.fillStyle = '#ADB5BD'; evx.font = '700 26px ' + FONT; evx.textAlign = 'center'; evx.textBaseline = 'middle'; evx.fillText('?', b.x + b.w / 2, b.y + b.h / 2 + 1); }
      else { evx.fillStyle = col; evx.fillRect(b.x, b.y, b.w * Math.max(0, Math.min(1, frac)), b.h); }
      evx.lineWidth = 2; evx.strokeStyle = '#868E96'; evx.strokeRect(b.x, b.y, b.w, b.h);
    };
    evx.fillStyle = '#F8F9FA'; evx.beginPath(); evx.roundRect(2, 2, 304, 192, 10); evx.fill(); evx.beginPath(); evx.roundRect(2, 262, 304, 206, 10); evx.fill();
    head('FUEL (methane)', 30); bar(B.chem, 'Chemical potential energy', 1 - f, '#2F9E44');
    const on = s2.stage === 4 && s2.t < 1.6 && !unk;
    evx.strokeStyle = on ? '#222' : '#CED4DA'; evx.fillStyle = evx.strokeStyle; evx.lineWidth = on ? 6 : 4;
    evx.beginPath(); evx.moveTo(154, 204); evx.lineTo(154, 240); evx.stroke(); evx.beginPath(); evx.moveTo(154, 256); evx.lineTo(144, 238); evx.lineTo(164, 238); evx.closePath(); evx.fill();
    head('AROUND IT (the air)', 292); bar(B.heat, 'Heat energy', 0.7 * f, '#E8590C'); bar(B.light, 'Light energy', 0.3 * f, '#F59F00');
  }
  function drawPauseMark(x, y) {   // the picture waits for a prediction (layout 'pic'; like the water sim's big pause)
    x = x === undefined ? 300 : x; y = y === undefined ? 64 : y;
    vx.save(); vx.fillStyle = 'rgba(33, 37, 41, 0.78)'; vx.beginPath(); vx.arc(x, y, 40, 0, 2 * Math.PI); vx.fill();
    vx.fillStyle = '#fff'; vx.fillRect(x - 15, y - 19, 10, 38); vx.fillRect(x + 5, y - 19, 10, 38); vx.restore();
  }

  // ---------- steps 3-4: the flame, over and over ----------
  function addMol(kind, x, y, vxx, vyy) {
    const K = KINDS[kind];
    const m = { id: nextId++, kind, r: K.r, x, y, vx: vxx, vy: vyy, ang: rnd(0, 2 * Math.PI), av: rnd(-1.2, 1.2), h: 0, born: simT };
    mols.push(m); return m;
  }
  const inZone = m => ((m.x - ZX) / ZRX) ** 2 + ((m.y - ZY) / ZRY) ** 2 < 1;
  function initFlow(lit) {
    mols = []; events = []; flashes = []; drops = []; reactTimes = []; reactions = 0; lastReact = -99; simT = 0; outBy = null;
    gas = true; jar = false; water = false; jarAir = 0; sparkT = 0; spawnF = 0; spawnO = 0;
    Tf = lit ? 1350 : T_ROOM; glow = lit ? 1 : 0;
    for (let i = 0; i < 7; i++) addMol('O2', rnd(30, 570), rnd(250, 520), rnd(-30, 30), rnd(-30, 0));
    for (let i = 0; i < 4; i++) addMol('CH4', rnd(TUBE_L + 25, TUBE_R - 25), rnd(420, 580), 0, -55);
    // run 10 s (held lit for the first 6) so it opens on a steady flame; try again if it went out anyway
    for (let tries = 0; tries < 4; tries++) {
      for (let k = 0; k < 60 * 10; k++) { if (lit && k < 360) Tf = Math.max(Tf, T_SPARK); tickFlow(1 / 60); }
      if (!lit || burning()) break;
    }
    flowReady = true; syncCtl();
  }
  function react(f, o1) {
    let o2 = null, bd = REACH2;
    mols.forEach(m => { if (m.kind !== 'O2' || m === o1) return; const d = Math.hypot(m.x - f.x, m.y - f.y); if (d < bd) { bd = d; o2 = m; } });
    if (!o2) return false;
    const parts = [f, o1, o2];
    mols = mols.filter(m => !parts.includes(m));
    const e = makeEvent(parts, 1);
    e.cx = Math.max(60, Math.min(W - 60, e.cx)); e.cy = Math.max(60, Math.min(H - 60, e.cy));
    e.vx = parts.reduce((a, m) => a + m.vx, 0) / 3 * 0.2; e.vy = parts.reduce((a, m) => a + m.vy, 0) / 3 * 0.2;
    events.push(e);
    return true;
  }
  function finishEvent(e) {
    e.done = true;
    e.prods.forEach(p => {
      const a = p.dir + rnd(-0.4, 0.4), v = 150;
      const m = addMol(p.kind, p.x, p.y, v * Math.cos(a) + e.vx, v * Math.sin(a) + e.vy); m.ang = p.ang; m.h = 1; m.av = rnd(-2, 2);
    });
    flashes.push({ x: e.cx, y: e.cy, t: 0 });
    Tf = Math.min(T_MAX, Tf + DT_REACT);
    reactions++; lastReact = simT; reactTimes.push(simT);
  }
  function tickFlow(dt) {
    simT += dt;
    // what comes in: methane up the tube (gas on); oxygen from the sides (from the air; under the jar, only what the jar holds)
    if (gas) { spawnF += GAS_RATE * dt; while (spawnF >= 1) { spawnF--; addMol('CH4', rnd(TUBE_L + 26, TUBE_R - 26), H + 26, rnd(-8, 8), -60); } }
    if (!jar || jarAir > 0) {
      spawnO += AIR_RATE * dt;
      while (spawnO >= 1) {
        spawnO--; if (jar) { if (jarAir <= 0) break; jarAir--; }
        side = !side; addMol('O2', side ? (jar ? 20 : -18) : (jar ? W - 20 : W + 18), rnd(280, 520), side ? 45 : -45, -10);
      }
    }
    // the flame's temperature
    Tf -= (Tf - T_ROOM) * LOSS_F * (jar ? 0.5 : 1) * dt;   // the jar holds some heat in
    if (water) Tf = Math.max(T_ROOM - 20, Tf - WATER_RATE * dt);
    sparkT = Math.max(0, sparkT - dt);
    if (sparkT > 0) Tf = Math.max(Tf, T_SPARK);   // the spark is held there for SPARK_HOLD s, like a lighter, so lighting right
                                                 // after turning the gas back on still catches (a 0.5 s spark: 2/20, 2026-12-18)
    reactTimes = reactTimes.filter(t => simT - t < 2);
    // under the jar, once the oxygen is below O2_LOW the flame can't go on (a real flame goes out with some oxygen left);
    // without this the last few oxygen molecules kept it burning while the frame already said OXYGEN missing (2026-12-18)
    const lit = Tf >= T_IGN && triangle().oxygen, rate = reactTimes.length / 2;
    glow += (Math.min(1, rate / 1.2) - glow) * Math.min(1, dt * 2.5);
    const hz = Math.max(0, Math.min(1, (Tf - T_ROOM) / 1900));
    const n = 3, h = dt / n;
    for (let sub = 0; sub < n; sub++) {
      mols.forEach(m => {
        const zin = inZone(m);
        if (m.kind === 'CH4' || m.kind === 'O2') m.h += ((zin ? hz : 0) - m.h) * Math.min(1, 2 * h);
        else m.h = Math.max(0, m.h - 0.12 * h);
        if (water) m.h *= Math.exp(-3 * h);
        // drift with the flow: methane goes up, oxygen is pulled in at the sides, hot gas rises
        let tvx = 0, tvy = 0;
        if (m.kind === 'CH4') tvy = -55;
        else if (m.kind === 'O2') { const off = ZX - m.x; tvx = Math.sign(off) * 42 * Math.min(1, Math.abs(off) / 80); tvy = -32; }
        else tvy = -60 - 70 * m.h;
        if (zin) tvy -= 35 * glow;
        if (jar) { tvy *= 0.3; if (m.kind === 'O2') tvy = (ZY + 60 - m.y) * 0.4; }   // under the jar there's no draft upward; the air in it swirls into the flame
        const sig = 70 * (0.55 + m.h), k = 1.4;
        m.vx += (tvx - m.vx) * k * h + gauss() * sig * Math.sqrt(h);
        m.vy += (tvy - m.vy) * k * h + gauss() * sig * Math.sqrt(h);
        m.x += m.vx * h; m.y += m.vy * h; m.ang += m.av * h;
        // the tube's walls and the table
        if (m.y + m.r > TUBE_TOP) {
          if (m.x > TUBE_L && m.x < TUBE_R) { if (m.x < TUBE_L + m.r) { m.x = TUBE_L + m.r; m.vx = Math.abs(m.vx); } if (m.x > TUBE_R - m.r) { m.x = TUBE_R - m.r; m.vx = -Math.abs(m.vx); } }
          else if (m.x > TUBE_L - WALL - m.r && m.x <= TUBE_L) { m.x = TUBE_L - WALL - m.r; m.vx = -Math.abs(m.vx); }
          else if (m.x >= TUBE_R && m.x < TUBE_R + WALL + m.r) { m.x = TUBE_R + WALL + m.r; m.vx = Math.abs(m.vx); }
        }
        if (m.y > H - m.r && m.vy > 0 && !(m.x > TUBE_L && m.x < TUBE_R && m.y > H)) { m.vy = -Math.abs(m.vy); }
        if (jar) {   // under the jar nothing leaves the view
          if (m.x < m.r) { m.x = m.r; m.vx = Math.abs(m.vx); } if (m.x > W - m.r) { m.x = W - m.r; m.vx = -Math.abs(m.vx); }
          if (m.y < m.r) { m.y = m.r; m.vy = Math.abs(m.vy); }
        }
      });
      mols = mols.filter(m => m.y > -40 && m.x > -40 && m.x < W + 40);
      if (jar && mols.length > MAX_MOL) {   // under the jar, gas leaks out under its rim: drop the oldest new molecule (then the oldest methane)
        let i = mols.findIndex(m => m.kind === 'CO2' || m.kind === 'H2O'); if (i < 0) i = mols.findIndex(m => m.kind === 'CH4'); mols.splice(i >= 0 ? i : 0, 1);
      }
      // bumps, and reactions
      for (let i = 0; i < mols.length; i++) for (let j = i + 1; j < mols.length; j++) {
        const a = mols[i], b = mols[j]; if (!a || !b) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d === 0 || d > a.r + b.r + CATCH) continue;
        if (lit && ((a.kind === 'CH4' && b.kind === 'O2') || (a.kind === 'O2' && b.kind === 'CH4')) && inZone(a) && inZone(b) && Math.random() < P_REACT) {
          if (react(a.kind === 'CH4' ? a : b, a.kind === 'O2' ? a : b)) { i = -1; break; }
        }
        const min = a.r + b.r - 6; if (d >= min) continue;
        const nx = dx / d, ny = dy / d, rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        const ma = KINDS[a.kind].mass, mb = KINDS[b.kind].mass, over = (min - d) / 2;
        a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
        if (rv < 0) { const J = 2 * rv / (ma + mb); a.vx += J * mb * nx; a.vy += J * mb * ny; b.vx -= J * ma * nx; b.vy -= J * ma * ny; }
      }
      // molecules bounce off a reaction that is happening, so it can be watched
      events.forEach(e => mols.forEach(m => {
        const dx = m.x - e.cx, dy = m.y - e.cy, d = Math.hypot(dx, dy) || 1, min = RING + m.r - 4;
        if (d >= min) return;
        const nx = dx / d, ny = dy / d, vn = m.vx * nx + m.vy * ny;
        m.x = e.cx + nx * min; m.y = e.cy + ny * min;
        if (vn < 0) { m.vx -= 2 * vn * nx; m.vy -= 2 * vn * ny; }
      }));
      events.forEach(e => { e.t += h; e.cx += e.vx * h; e.cy += e.vy * h; e.atoms.forEach(q => { q.sx += e.vx * h; q.sy += e.vy * h; q.tx += e.vx * h; q.ty += e.vy * h; q.x0 += e.vx * h; q.y0 += e.vy * h; }); e.prods.forEach(p => { p.x += e.vx * h; p.y += e.vy * h; }); if (!e.done && e.t >= T_BREAK + T_MOVE) finishEvent(e); });
      events = events.filter(e => !e.done);
    }
    flashes.forEach(f => f.t += dt); flashes = flashes.filter(f => f.t < T_FLASH);
    if (water) for (let i = 0; i < 2; i++) drops.push({ x: rnd(20, 580), y: -10, v: rnd(380, 480) });
    drops.forEach(d => d.y += d.v * dt); drops = drops.filter(d => d.y < H + 10);
  }
  function counts() {
    const c = { CH4: 0, O2: 0, CO2: 0, H2O: 0 };
    mols.forEach(m => c[m.kind]++);
    return c;
  }
  // burning: reacting now, or reacted in the last 3 s and still hot enough (so it doesn't flicker between reactions)
  function burning() {
    if (events.length > 0) return true;
    const tr = triangle();
    if (!tr.oxygen) return false;   // keeps the status in step with the frame's OXYGEN box
    if (simT - lastReact < 1) return true;
    if (simT - lastReact >= 3) return false;
    return tr.fuel && tr.heat;
  }
  function triangle() {
    const c = counts();
    return { fuel: gas || mols.some(m => m.kind === 'CH4' && inZone(m)), oxygen: !jar || c.O2 + jarAir >= O2_LOW, heat: Tf >= T_IGN };
  }
  // What the frame marks missing (2026-12-23): the cause that put the fire out, while it is still gone. Once it is back (gas on,
  // jar off), whatever is still missing (the flame has cooled: heat). Without this, turning the gas off showed FUEL and then
  // HEAT missing a few seconds later (the gas cools), which muddles "the fuel ran out".
  let outBy = null;
  function frameTri() {
    const tr = triangle(), keys = ['fuel', 'oxygen', 'heat'];
    if (burning()) { outBy = null; return tr; }
    if (!outBy || tr[outBy]) outBy = keys.find(k => !tr[k]) || null;
    return outBy ? { fuel: outBy !== 'fuel', oxygen: outBy !== 'oxygen', heat: outBy !== 'heat' } : tr;
  }
  function statusText(ft) {
    if (burning()) return 'Burning 🔥';
    const tr = ft || triangle();
    if (!tr.fuel) return 'Out: no fuel';
    if (!tr.oxygen) return 'Out: no oxygen';
    if (!tr.heat) return 'Out: not hot enough';
    return 'Going out…';
  }
  function drawFlow(t, under) {
    if (!under) vx.clearRect(0, 0, W, H);
    vx.fillStyle = '#F8F9FA'; vx.fillRect(0, 0, W, H);
    drawFlameGlow(glow);
    if (jar) { vx.fillStyle = 'rgba(165, 216, 255, 0.18)'; vx.fillRect(0, 0, W, H); }
    drawTube();
    events.forEach(e => {
      vx.beginPath(); vx.arc(e.cx, e.cy, RING, 0, 2 * Math.PI); vx.fillStyle = 'rgba(255, 243, 191, 0.75)'; vx.fill();
      vx.lineWidth = 2; vx.strokeStyle = 'rgba(240, 140, 0, 0.6)'; vx.setLineDash([6, 5]); vx.stroke(); vx.setLineDash([]);
    });
    mols.forEach(m => drawMolAt(vx, m.kind, m.x, m.y, m.ang, 1));
    events.forEach(e => { if (e.t < T_BREAK) drawEventPhase(vx, e, 'break', e.t / T_BREAK); else drawEventPhase(vx, e, 'move', (e.t - T_BREAK) / T_MOVE); });
    flashes.forEach(f => drawFlash(vx, f.x, f.y, f.t / T_FLASH, 1));
    if (water) {
      vx.fillStyle = 'rgba(51, 154, 240, 0.08)'; vx.fillRect(0, 0, W, H);
      vx.fillStyle = '#339AF0'; drops.forEach(d => { vx.beginPath(); vx.ellipse(d.x, d.y, 4, 9, 0, 0, 2 * Math.PI); vx.fill(); });
    }
    if (sparkT > 0) {   // a spark at the bottom of the flame
      const a = Math.min(1, sparkT / 0.5); vx.strokeStyle = 'rgba(250, 176, 5,' + a + ')'; vx.lineWidth = 5;
      vx.beginPath(); vx.moveTo(120, 560); vx.lineTo(170, 520); vx.lineTo(150, 505); vx.lineTo(215, 470); vx.lineTo(195, 455); vx.lineTo(270, 430); vx.stroke();
      drawFlash(vx, 270, 430, 1 - a, 1.4);
    }
    if (jar) {
      vx.strokeStyle = 'rgba(28, 126, 214, 0.55)'; vx.lineWidth = 8; vx.strokeRect(4, 4, W - 8, H - 8);
      pill('Under the jar', W / 2, 26, '#1C7ED6');
    }
    if (step === 4 && !gas) pill('The gas is turned off', W / 2, 512, '#495057');
    if (step === 4 && water) pill('💧 Water spraying', W / 2, 26 + (jar ? 34 : 0), '#1971C2');
    if (step === 3 && !under) {
      pill('↑ Carbon dioxide and water vapor rise away', 340, 26, '#495057');
      pill('Methane from the burner ↑', 300, 512, '#2F9E44');
      pill('Oxygen from the air →', 108, 568, '#C92A2A'); pill('← Oxygen from the air', 492, 568, '#C92A2A');
    }
    if (!under) drawInset(t);
  }
  function pill(text, x, y, color) {
    vx.font = '600 15px ' + FONT; const w = vx.measureText(text).width + 18;
    vx.fillStyle = 'rgba(255,255,255,0.9)'; vx.strokeStyle = color; vx.lineWidth = 2;
    vx.beginPath(); vx.roundRect(x - w / 2, y - 14, w, 28, 14); vx.fill(); vx.stroke();
    vx.fillStyle = color; vx.textAlign = 'center'; vx.textBaseline = 'middle'; vx.fillText(text, x, y + 1);
  }
  // The unit's cause-and-effect brain frame, without a perspective bubble; boxes go dashed when missing. Results (Adam 2026-12-23):
  // two boxes, NEW MOLECULES and ENERGY RELEASED, each with two thought bubbles for the specifics (as the U2 layout frames put
  // the energy form in a bubble). Two shapes: G_WIDE (the explore box, bubbles beside) and G_TALL (the practice picture, beside
  // the flame, bubbles above and below). reveal = false: the cause boxes all look present (a question is asking which is missing).
  const G_WIDE = { w: 760, h: 300, fs: 16, causes: [[8, 30, 150, 60], [8, 120, 150, 60], [8, 210, 150, 60]], fire: [206, 102, 180, 96],
    fireText: ['FIRE', '(chemical reaction)'], eff: [[436, 38, 138, 68], [436, 194, 138, 68]], effText: [['NEW', 'MOLECULES'], ['ENERGY', 'RELEASED']],
    bub: [[[670, 40, 118, 48, ['carbon dioxide']], [670, 104, 118, 48, ['water vapor']]], [[670, 196, 118, 48, ['light']], [670, 260, 118, 48, ['heat']]]] };
  const G_TALL = { w: 410, h: 572, fs: 17, causes: [[4, 160, 98, 62], [4, 255, 98, 62], [4, 350, 98, 62]], fire: [128, 226, 130, 120],
    fireText: ['FIRE', '(chemical', 'reaction)'], eff: [[288, 150, 118, 70], [288, 352, 118, 70]], effText: [['NEW', 'MOLECULES'], ['ENERGY', 'RELEASED']],
    bub: [[[208, 64, 118, 68, ['carbon', 'dioxide']], [340, 64, 104, 68, ['water', 'vapor']]], [[222, 508, 98, 54, ['light']], [340, 508, 98, 54, ['heat']]]] };
  function drawFrame(c, G, reveal, tr) {
    const on = burning(), ok3 = reveal === false ? { fuel: true, oxygen: true, heat: true } : tr;
    c.clearRect(0, 0, G.w, G.h);
    const box = (r, lines, ok, o) => {
      o = o || {}; const [x, y, w, h] = r;
      c.beginPath(); c.roundRect(x, y, w, h, 10);
      c.fillStyle = ok ? (o.fill || '#E9ECEF') : '#fff'; c.fill();
      c.lineWidth = o.center ? 3.5 : 2; c.strokeStyle = ok ? '#343A40' : '#ADB5BD'; c.setLineDash(ok ? [] : [7, 6]); c.stroke(); c.setLineDash([]);
      const fs = o.small ? G.fs - 2 : G.fs, lh = fs * 1.25, miss = o.missing && !ok, n = lines.length + (miss ? 1 : 0);
      const y0 = y + h / 2 - (n - 1) * lh / 2;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      let par = false;   // a part in brackets, even over two lines, is the smaller label
      lines.forEach((l, i) => { if (l[0] === '(') par = true; const sub = par; c.font = (sub ? '500 ' + (fs - 3) : '700 ' + fs) + 'px ' + FONT; c.fillStyle = ok ? '#222' : '#ADB5BD'; c.fillText(l, x + w / 2, y0 + i * lh); });
      if (miss) { c.font = '700 ' + (fs - 3) + 'px ' + FONT; c.fillStyle = '#C92A2A'; c.fillText('missing', x + w / 2, y0 + lines.length * lh); }
    };
    const arrow = (x1, y1, x2, y2, ok) => {
      const col = ok ? '#6C7A9C' : '#CED4DA', a = Math.atan2(y2 - y1, x2 - x1);
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - 10 * Math.cos(a), y2 - 10 * Math.sin(a)); c.stroke();
      c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 13 * Math.cos(a - 0.4), y2 - 13 * Math.sin(a - 0.4)); c.lineTo(x2 - 13 * Math.cos(a + 0.4), y2 - 13 * Math.sin(a + 0.4)); c.closePath(); c.fill();
    };
    const bubble = (b, from, ok) => {   // a cloud (bumps around an ellipse), with a trail of small circles back to its box
      const [cx, cy, w, h, lines] = b, ink = ok ? '#495057' : '#CED4DA', n = 10, rx = w / 2 - h * 0.16, ry = h / 2 - h * 0.16, rb = h * 0.24;
      const bumps = []; for (let i = 0; i < n; i++) { const t = i * 2 * Math.PI / n; bumps.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t), rb * (1 + 0.12 * (i % 2))]); }
      const fill = (grow, col) => { c.fillStyle = col; bumps.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r + grow, 0, 2 * Math.PI); c.fill(); });
        c.beginPath(); c.ellipse(cx, cy, rx + grow, ry + grow, 0, 0, 2 * Math.PI); c.fill(); };
      fill(2, ink); fill(0, '#fff');   // the outline of the whole cloud: everything a little bigger in ink, then everything in white
      const ang = Math.atan2(from[1] - cy, from[0] - cx), ex = cx + (w / 2 + 2) * Math.cos(ang) * 0.92, ey = cy + (h / 2 + 2) * Math.sin(ang) * 0.92;
      [0.35, 0.7].forEach((u, i) => { c.beginPath(); c.arc(lerp(ex, from[0], u), lerp(ey, from[1], u), 5 - 1.8 * i, 0, 2 * Math.PI); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = ink; c.stroke(); });
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '500 ' + (G.fs - 1) + 'px ' + FONT; c.fillStyle = ok ? '#222' : '#ADB5BD';
      lines.forEach((l, i) => c.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * (G.fs + 2)));
    };
    // causes (left), each with its own arrow into the event
    const [fx0, fy0, fw, fh] = G.fire, keys = ['fuel', 'oxygen', 'heat'];
    G.causes.forEach((r, i) => {
      box(r, [['FUEL', '(methane)'], ['OXYGEN'], ['HEAT']][i], ok3[keys[i]], { missing: true });
      arrow(r[0] + r[2] + 4, r[1] + r[3] / 2, fx0 - 4, fy0 + fh * (0.22 + 0.28 * i), ok3[keys[i]]);
    });
    box(G.fire, G.fireText, on, { center: true, fill: '#FFE8CC' });
    // results (right), each with its two thought bubbles
    G.eff.forEach((r, i) => {
      arrow(fx0 + fw + 4, fy0 + fh * (0.35 + 0.3 * i), r[0] - 4, r[1] + r[3] / 2, on);
      const up = G.bub[i][0][1] < r[1], side = G.bub[i][0][0] > r[0] + r[2];
      G.bub[i].forEach(b => bubble(b, side ? [r[0] + r[2], b[1]] : [r[0] + r[2] / 2, up ? r[1] : r[1] + r[3]], on));
      box(r, G.effText[i], on);
    });
  }

  // ---------- steps and controls ----------
  const STEP_TEXT = {
    1: 'This gas burner lets out methane gas. It is not lit yet. Zoom in to see the gas up close.',
    3: 'The same thing happens again and again. Methane keeps coming from the burner. Oxygen comes in from the air. The new molecules are hot, and they rise away.',
    4: 'A fire needs fuel, oxygen and heat. Find three ways to put the flame out. Then light it again.' };
  function setCaption(t) { if ($('caption').textContent !== t) $('caption').textContent = t; }
  function setStep(n) {
    step = n;
    root.querySelectorAll('[data-step]').forEach(b => b.classList.toggle('on', Number(b.dataset.step) === n));
    root.querySelectorAll('[data-show]').forEach(el => { el.hidden = !el.dataset.show.split(',').includes(String(n)); });
    $('again').hidden = true; $('next').hidden = false; $('next').disabled = false;
    if (n === 1) { zoomT = -1; $('next').textContent = '🔍 Zoom in'; setCaption(STEP_TEXT[1]); }
    if (n === 2) { startStep2(); $('next').textContent = 'Next ▶'; $('next').disabled = true; setCaption(S2_TEXT[0]); }
    if (n === 3) { if (!flowReady) initFlow(true); $('next').textContent = 'Next: put it out ▶'; setCaption(STEP_TEXT[3]); }
    if (n === 4) { if (!flowReady) initFlow(true); $('next').hidden = true; setCaption(STEP_TEXT[4]); }
  }
  $('next').addEventListener('click', () => {
    if (step === 1) { if (zoomT < 0) { zoomT = 0; $('next').disabled = true; } return; }
    if (step === 2) {
      if (s2.playing) return;
      if (s2.stage < 4) { s2.stage++; s2.t = 0; s2.playing = true; $('next').disabled = true; setCaption(S2_TEXT[s2.stage]); }
      else setStep(3);
      return;
    }
    if (step === 3) setStep(4);
  });
  $('again').addEventListener('click', () => setStep(2));
  root.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => setStep(Number(b.dataset.step))));
  function syncCtl() {
    const q = c => root.querySelector('[data-ctl="' + c + '"]');
    q('gas').textContent = gas ? 'Turn the gas off' : 'Turn the gas on';
    q('jar').textContent = jar ? 'Take the jar off' : 'Put a jar over it';
    q('water').textContent = water ? '💧 Stop the water' : '💧 Spray water';
    q('water').classList.toggle('on', water);
  }
  function setGas(v) { gas = !!v; syncCtl(); }
  function setJar(v) { if (!!v === jar) return; jar = !!v; jarAir = jar ? JAR_AIR : 0; syncCtl(); }
  function setWater(v) { water = !!v; syncCtl(); }
  function light() { sparkT = SPARK_HOLD; Tf = Math.max(Tf, T_SPARK); }
  root.querySelector('[data-ctl="gas"]').addEventListener('click', () => setGas(!gas));
  root.querySelector('[data-ctl="jar"]').addEventListener('click', () => setJar(!jar));
  root.querySelector('[data-ctl="water"]').addEventListener('click', () => setWater(!water));
  root.querySelector('[data-ctl="light"]').addEventListener('click', light);
  function setSpeed(sp) { speed = sp; root.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', b.dataset.speed === sp)); }
  root.querySelectorAll('[data-speed]').forEach(b => b.addEventListener('click', () => setSpeed(b.dataset.speed)));
  function setLetters(on) { letters = on; $('letters').classList.toggle('on', on); }
  $('letters').addEventListener('click', () => setLetters(!letters));
  function reset() { initFlow(true); }
  $('reset').addEventListener('click', reset);

  // ---------- main loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
    if (root.isConnected) {
      if (step === 1) {
        if (zoomT >= 0) { zoomT += dt; if (zoomT >= Z_TIME + 0.2) setStep(2); }
        drawStep1(t);
      } else if (step === 2) {
        if (s2.playing) {
          s2.t += dt;
          if (s2.t >= S2_TIME[s2.stage]) {
            if (s2.ext && s2.until !== null && s2.stage < s2.until) { s2.stage++; s2.t = 0; }   // play(a, b): on to the next stage
            else if (s2.ext) { s2.t = S2_TIME[s2.stage]; s2.playing = false; s2.mark = s2.markEnd; if ($('again2')) $('again2').hidden = s2.mark || !s2.last; }
            else {
              s2.t = S2_TIME[s2.stage]; s2.playing = false; $('next').disabled = false;
              if (s2.stage === 4) { $('next').textContent = 'Next: the whole flame ▶'; $('again').hidden = false; } else $('next').textContent = S2_NEXT[s2.stage];
            }
          }
        }
        drawStep2(t); drawEq(); drawEqV();
      } else {
        const d = speed === 'slow' ? dt * 0.3 : dt;
        if (!frozen) tickFlow(d);
        drawFlow(t);
        if (frozen && markOn) drawPauseMark(530, 74);
        const ft = step === 4 ? frameTri() : null;
        if (step === 4 && !PIC) { const s = statusText(ft); if ($('status').textContent !== s) $('status').textContent = s; drawFrame(fx, G_WIDE, true, ft); }
        if (outMode) {
          drawFrame(f2x, G_TALL, reveal, ft);
          const s = reveal ? statusText(ft) : burning() ? 'Burning 🔥' : 'The flame is out';
          if ($('ostat').textContent !== s) $('ostat').textContent = s;
        }
      }
      if (P('debug') === '1') document.title = JSON.stringify({ step, T: Math.round(Tf - 273), n: reactions, mol: counts(), glow: +glow.toFixed(2) });
    }
    requestAnimationFrame(frame);
  }
  setSpeed(P('speed') === 'slow' ? 'slow' : 'normal'); setLetters(letters);
  const st0 = PIC ? 2 : Math.max(1, Math.min(4, Number(P('step')) || 1));
  if (st0 >= 3) initFlow(true);
  setStep(st0);
  if (P('gas') === '0') setGas(false); if (P('jar') === '1') setJar(true); if (P('water') === '1') setWater(true);
  for (let k = 0, n = Math.round(60 * (Number(P('advance')) || 0)); k < n; k++) tickFlow(1 / 60);
  requestAnimationFrame(frame);

  // Step 2 under the practice page's control (layout 'pic', 2026-12-23). play(a, b): run stages a..b, then stop (o.mark: then
  // show the ⏸, waiting for a prediction). hold(n): stand at the end of stage n (o.mark: with the ⏸). where(): the molecules
  // and atoms as drawn now, in the view's 600 x 600 units (for tutorial taps). Stages: 0 mix, 1 spark, 2 break apart, 3 join up, 4 new molecules.
  function ensure2() { setOut(false); if (step !== 2 || !s2) setStep(2); }
  function play(a, b, o) {
    ensure2(); o = o || {}; barsOn = !!o.bars;
    Object.assign(s2, { stage: a, t: 0, playing: true, until: b === undefined ? a : b, ext: true, mark: false, markEnd: !!o.mark, last: o.mark ? null : [a, b === undefined ? a : b] });
    if ($('again2')) $('again2').hidden = true;
  }
  function hold(n, o) {
    ensure2(); o = o || {}; barsOn = !!o.bars;
    Object.assign(s2, { stage: n, t: S2_TIME[n], playing: false, until: null, ext: true, mark: !!o.mark, markEnd: !!o.mark, last: o.mark ? null : (o.again || null) });
    if ($('again2')) $('again2').hidden = !s2.last;
  }
  if ($('again2')) $('again2').addEventListener('click', () => { if (s2 && s2.last) play(s2.last[0], s2.last[1], { bars: barsOn }); });
  // "Put it out" under the practice page's control (layout 'pic', piece 2, 2026-12-23). scene(o) shows the flame (step 4) with
  // the brain frame beside it. o.setup: what has already happened, run fast from a steady flame (ops below); o.live: what
  // happens now, in real time. o.mark: stop after the setup under a ⏸ (live waits). o.still: stop without the ⏸ (tutorial taps). o.cont: if the picture is standing at
  // the same setup under a ⏸, go on from it (no jump). o.reveal: the frame's cause boxes and the status say what is missing
  // (false while a question asks that). o.again: show ▶ Watch again (setup + live again). o.btn: one control under the flame
  // for the tutorial ('jar' | 'gas' | 'water' | 'light' | 'waterOff' | 'gasOn' | 'jarOff'; press(ctl) does the same).
  // ops: 'jar', 'jarOff', 'gasOff', 'gasOn', 'water', 'waterOff', 'light', 'wait:<seconds>', 'out' (until the flame is out).
  const BTN = { jar: 'Put a jar over it', jarOff: 'Take the jar off', gasOff: 'Turn the gas off', gasOn: 'Turn the gas on',
    water: '💧 Spray water', waterOff: '💧 Stop the water', light: '⚡ Light it' };
  function op(o) {
    if (o === 'jar') setJar(true); else if (o === 'jarOff') setJar(false); else if (o === 'gasOff') setGas(false); else if (o === 'gasOn') setGas(true);
    else if (o === 'water') setWater(true); else if (o === 'waterOff') setWater(false); else if (o === 'light') light();
    else if (/^wait:/.test(o)) for (let k = 0, n = Math.round(60 * Number(o.slice(5))); k < n; k++) tickFlow(1 / 60);
    else if (o === 'out') for (let k = 0; k < 60 * 40; k++) { const tr = triangle(); if (!burning() && !(tr.fuel && tr.oxygen && tr.heat)) break; tickFlow(1 / 60); }   // until the flame is out (at most 40 s)
  }
  function setOut(on) {
    if (!PIC || on === outMode) return;
    outMode = on; root.classList.toggle('out', on);
    $('eqv').hidden = on; $('frm2').hidden = !on; $('ostat').hidden = !on;
    if (on) $('again2').hidden = true; else { $('again3').hidden = true; $('act').hidden = true; frozen = false; }
  }
  function scene(o) {
    o = o || {}; setOut(true);
    const key = JSON.stringify(o.setup || []);
    if (!(o.cont && sc && sc.key === key && frozen)) {
      if (step !== 4) { step = 4; }
      initFlow(true); (o.setup || []).forEach(op);
    }
    sc = { key, o }; frozen = !!(o.mark || o.still); markOn = !!o.mark; reveal = o.reveal !== false;
    if (!frozen) (o.live || []).forEach(op);
    $('again3').hidden = !o.again || frozen;
    const b = $('act'); b.hidden = !o.btn; b.disabled = false; if (o.btn) { b.textContent = BTN[o.btn]; b.dataset.op = o.btn; }
  }
  function press(ctl) { op(ctl); const b = $('act'); if (b && b.dataset.op === ctl) b.disabled = true; }
  if (PIC) {
    $('act').addEventListener('click', e => press(e.currentTarget.dataset.op));
    $('again3').addEventListener('click', () => { if (sc) scene(Object.assign({}, sc.o, { mark: false, cont: false })); });
  }
  function where() {
    if (step >= 3) return { mols: mols.map(m => ({ kind: m.kind, x: m.x, y: m.y, ang: m.ang })), atoms: [] };   // the flame (tutorial taps)
    if (step !== 2 || !s2) return { mols: [], atoms: [] };
    const e = s2.ev, st = s2.stage, u = s2.playing ? Math.min(1, s2.t / S2_TIME[st]) : 1;
    if (st <= 1) return { mols: e.parts.map((p, i) => ({ kind: p.kind, x: S2_TO[i][0], y: S2_TO[i][1] })), atoms: [].concat(...e.parts.map(p => molAtoms(p.kind, p.x, p.y, p.ang, S2))) };
    if (st === 2) return { mols: [], atoms: e.atoms.map(q => ({ el: q.el, x: lerp(q.x0, q.sx, ease(u)), y: lerp(q.y0, q.sy, ease(u)) })) };
    if (st === 3) return { mols: [], atoms: e.atoms.map(q => ({ el: q.el, x: lerp(q.sx, q.tx, ease(u)), y: lerp(q.sy, q.ty, ease(u)) })) };
    const tt = s2.t, pm = e.prods.map(p => { const out = 80 * (1 - Math.exp(-3 * tt)), rise = 18 * Math.max(0, tt - 0.8);
      return { kind: p.kind, x: p.x + out * Math.cos(p.dir), y: p.y + out * Math.sin(p.dir) - rise, ang: p.ang }; });
    return { mols: pm, atoms: [].concat(...pm.map(m => molAtoms(m.kind, m.x, m.y, m.ang, S2))) };
  }

  return {
    root, KINDS, setStep, light, reset, tick: tickFlow, play, hold, where, scene, press, G_TALL, BARS,
    get energy() { return { bars: barsOn, released: relF() }; },
    set(o) {
      if (o.gas !== undefined) setGas(o.gas); if (o.jar !== undefined) setJar(o.jar); if (o.water !== undefined) setWater(o.water);
      if (o.speed) setSpeed(o.speed); if (o.letters !== undefined) setLetters(!!o.letters);
    },
    get s2() { return s2 && { stage: s2.stage, playing: s2.playing, mark: s2.mark }; },
    get state() { return { step, outMode, frozen, gas, jar, water, shown: frameTri(), burning: burning(), T: Math.round(Tf - 273), reactions, counts: counts(), triangle: triangle(), status: statusText(), s2: s2 && { stage: s2.stage, playing: s2.playing } }; }
  };
};
// the molecule drawings' numbers, for pages that draw the same molecules themselves (the practice page's Unit 2 pictures)
window.FlameSim.KINDS = KINDS; window.FlameSim.COLOR = COLOR; window.FlameSim.RAD = RAD;
})();

(function () {
  var d = document, l = d.createElement('link'), st = d.createElement('style');
  l.rel = 'stylesheet'; l.href = "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap"; d.head.appendChild(l);
  st.textContent = "\n  :root { --teal: #1F8A9E; --font: Lexend, \"Segoe UI\", Helvetica, Arial, sans-serif; }\n  html, body { margin: 0; background: #fff; font-family: var(--font); color: #222; }\n  header { padding: 10px 20px 0; }\n  h1 { font-size: 28px; margin: 0 0 8px; }\n  /* top bar on every view: Home \u00b7 Daily review \u00b7 Vocab, then where you are (Adam, 2026-11-29) */\n  #topnav { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; padding-bottom: 8px; border-bottom: 3px solid var(--teal); }\n  #topnav button, #topnav a { font-family: var(--font); font-size: 17px; font-weight: 600; padding: 7px 14px; border: 3px solid var(--teal);\n               border-radius: 10px; background: #fff; color: var(--teal); cursor: pointer; text-decoration: none; }\n  #topnav button.on { background: var(--teal); color: #fff; }\n  #topnav button:disabled { opacity: 0.4; cursor: default; }\n  #topnav a[hidden] { display: none; }\n  #topnav a.off { opacity: 0.4; pointer-events: none; }   /* locked while behind on lessons (2026-12-04) */\n  #where { font-size: 17px; margin-left: 6px; }\n  #where .step { color: #888; } #where .step.on { color: var(--teal); font-weight: 700; } #where .step.ok { color: #1e8449; }\n  #home { padding: 12px 20px 20px; max-width: 1100px; }\n  #home[hidden], body.view-home main, body.view-home #key { display: none; }\n  #home .cols { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }   /* one column since 2026-12-05: My targets is full width */\n  @media (max-width: 900px) { #home .cols { grid-template-columns: 1fr; } }\n  .homeHead { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }\n  #introBtn { font-family: var(--font); font-size: 16px; font-weight: 600; padding: 6px 14px; border: 2px solid var(--teal); border-radius: 10px;\n              background: #fff; color: var(--teal); cursor: pointer; margin-bottom: 8px; }\n  /* the site intro (Adam, 2026-11-29): dims everything but one part of Home */\n  #introDim { position: fixed; inset: 0; background: rgba(20, 30, 40, 0.55); z-index: 50; }\n  #introDim[hidden], #introCard[hidden] { display: none; }\n  .spot { position: relative; z-index: 51; background: #fff; box-shadow: 0 0 0 5px #E0A800; border-radius: 12px; }\n  #introCard { position: fixed; right: 20px; bottom: 20px; width: min(440px, calc(100vw - 40px)); z-index: 52; background: #fff;\n               border: 3px solid var(--teal); border-radius: 14px; padding: 12px 16px; font-size: 18px; line-height: 1.45; box-shadow: 0 6px 24px rgba(0,0,0,0.25); }\n  #introCount { color: var(--teal); font-weight: 600; font-size: 15px; }\n  #introTitle { font-size: 21px; font-weight: 700; flex: 1; }\n  #introBtns { display: flex; gap: 8px; align-items: center; }\n  #introBtns button { font-family: var(--font); font-size: 17px; font-weight: 700; padding: 7px 14px; border-radius: 10px; border: 3px solid var(--teal);\n                      background: var(--teal); color: #fff; cursor: pointer; }\n  #introBtns #introVocab { font-size: 17px; font-weight: 700; padding: 7px 14px; border-radius: 10px; border: 3px solid var(--teal); background: var(--teal); color: #fff; text-decoration: none; }\n  #introBtns #introVocab[hidden], #introBtns #introNext[hidden] { display: none; }\n  #introBtns #introBack { background: #fff; color: var(--teal); }\n  #introBtns #introBack:disabled { opacity: 0.35; cursor: default; }\n  #introBtns #introSkip { margin-left: auto; background: none; border: none; color: #666; font-size: 15px; font-weight: 400; text-decoration: underline; padding: 4px; }\n  #introBtns #introSkip[hidden] { display: none; }\n  #home h2 { font-size: 21px; margin: 4px 0 8px; color: var(--teal); }\n  .lesson { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border: 2px solid #cfd8dc; border-radius: 12px; margin-bottom: 8px; font-size: 18px; }\n  .lesson small { display: block; font-size: 14px; color: #555; }\n  .lesson .lstate { margin-left: auto; font-size: 16px; text-align: right; }\n  .lesson.done { border-color: #1e8449; background: #f4f9f5; } .lesson.done .lstate { color: #1e8449; font-weight: 600; }\n  .lesson.open { border-color: var(--teal); border-width: 3px; } .lesson.open .lstate { color: var(--teal); font-weight: 700; }\n  .lesson.locked { color: #888; background: #f6f6f6; }\n  .lesson button { font-family: var(--font); font-size: 16px; font-weight: 700; padding: 6px 14px; border-radius: 10px; border: 3px solid var(--teal);\n                   background: var(--teal); color: #fff; cursor: pointer; flex: none; }\n  .lesson.done button { background: #fff; color: var(--teal); }\n  main { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(340px, 1fr); gap: 16px; padding: 12px 20px 20px; align-items: start; }\n  @media (max-width: 900px) { main { grid-template-columns: 1fr; } }\n  #pic svg { width: 100%; height: auto; display: block; max-height: calc(100vh - 150px); }\n  #pic { position: relative; }\n  /* rating and done screens stand alone: no leftover picture beside them (Adam, 2026-11-29) */\n  body.rvscreen main { grid-template-columns: minmax(0, 820px); }\n  body.rvscreen #pic { display: none; }\n  #skylab { position: absolute; inset: 0; z-index: 5; background: #fff; border: 3px solid #E0A800; border-radius: 14px; padding: 10px 16px;\n            overflow: auto; font-size: 17px; }\n  #skylab[hidden] { display: none; }\n  #skylab .head { display: flex; align-items: center; gap: 12px; }\n  #skylab h2 { font-size: 21px; margin: 0; flex: 1; }\n  #skylab .body { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(220px, 1fr); gap: 16px; align-items: start; }\n  #skylab #labSky svg { width: 100%; height: auto; max-height: none; border: 1px solid #ddd; border-radius: 10px; cursor: grab; touch-action: none; }\n  #skylab label { display: block; font-weight: 700; margin: 8px 0 0; }\n  #skylab label span { font-weight: 400; color: #555; }\n  #skylab input[type=range] { width: 100%; accent-color: #E0A800; }\n  /* time slider: gray for night, gold for daylight (set from the latitude and time of year) */\n  #labTime { -webkit-appearance: none; appearance: none; background: transparent; height: 26px; }\n  #labTime::-webkit-slider-runnable-track { height: 12px; border-radius: 6px; background: var(--track, #E0A800); border: 1px solid #bbb; }\n  #labTime::-moz-range-track { height: 12px; border-radius: 6px; background: var(--track, #E0A800); border: 1px solid #bbb; }\n  #labTime::-webkit-slider-thumb { -webkit-appearance: none; width: 24px; height: 24px; margin-top: -7px; border-radius: 50%; background: #fff; border: 4px solid #E0A800; }\n  #labTime::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; background: #fff; border: 4px solid #E0A800; }\n  #labTimeKey { display: flex; justify-content: space-between; font-size: 13px; color: #666; margin-top: -2px; }\n  /* Sunlight adds heat: the explorer's slider, under the picture */\n  #heatCtl { display: flex; align-items: center; gap: 12px; margin: 6px 4px; font-size: 18px; }\n  #heatCtl[hidden] { display: none; }\n  #orbCtl { display: flex; align-items: center; gap: 10px; margin: 6px 4px; font-size: 17px; flex-wrap: wrap; }\n  #orbCtl[hidden] { display: none; }\n  #orbCtl input { flex: 1; min-width: 160px; } #orbCtl output { font-weight: 700; min-width: 130px; }\n  #orbCtl .orbHint { font-size: 15px; color: #555; } #orbResetBtn[hidden] { display: none; }\n  #orbCtl button:disabled { opacity: 0.45; cursor: default; }\n  #orbCtl .orbSpeed { display: flex; gap: 6px; align-items: center; } #orbCtl [data-speed].on { background: #1F8A9E; color: #fff; border-color: #1F8A9E; }\n  #heatCtl label { font-weight: 700; } #heatCtl output { font-weight: 700; min-width: 92px; color: #7a5c00; }\n  #heatCtl .track { flex: 1; } #heatCtl .key { display: flex; justify-content: space-between; padding: 0 16px; font-size: 13px; color: #666; }\n  #heatCtl .key span { width: 0; display: flex; justify-content: center; white-space: nowrap; }\n  #heatTime { -webkit-appearance: none; appearance: none; background: transparent; width: 100%; height: 36px; margin: 0; cursor: pointer; }\n  #heatTime::-webkit-slider-runnable-track { height: 12px; border-radius: 6px; border: 1px solid #bbb; background: linear-gradient(to right, #9aa3b5 calc(25% + 8px), #F5C542 calc(25% + 8px) calc(75% - 8px), #9aa3b5 calc(75% - 8px)); }\n  #heatTime::-moz-range-track { height: 12px; border-radius: 6px; border: 1px solid #bbb; background: linear-gradient(to right, #9aa3b5 calc(25% + 8px), #F5C542 calc(25% + 8px) calc(75% - 8px), #9aa3b5 calc(75% - 8px)); }\n  #heatTime::-webkit-slider-thumb { -webkit-appearance: none; width: 32px; height: 32px; margin-top: -11px; border-radius: 50%; background: #FFC20E; border: 4px solid #9a7400; box-sizing: border-box; }\n  #heatTime::-moz-range-thumb { width: 24px; height: 24px; border-radius: 50%; background: #FFC20E; border: 4px solid #9a7400; }\n  #skylab button { font-family: var(--font); font-size: 15px; padding: 5px 12px; border-radius: 8px; border: 2px solid #444; background: #fff; cursor: pointer; }\n  #labRead { background: #FFF6D6; border-left: 6px solid #E0A800; border-radius: 6px; padding: 8px 12px; margin: 10px 0; }\n  #labSide svg.sideview { max-width: 300px; }\n  #labPatch { font-size: 16px; margin-top: 6px; } #labPatch div { min-height: 2.6em; }\n  svg.heatbar { width: 100%; max-width: 320px; height: auto; display: block; max-height: none; margin-top: 4px; }\n  #labReset[hidden] { display: none; }\n  svg.nycsky { cursor: grab; touch-action: none; }\n  #labSky svg, svg.nycsky { user-select: none; -webkit-user-select: none; }\n  svg.sideview { width: 100%; max-width: 320px; height: auto; display: block; max-height: none; }\n  #sky .nycbtn { font-family: var(--font); font-size: 15px; padding: 4px 12px; border-radius: 8px; border: 2px solid #E0A800; background: #fff; color: #7a5c00; cursor: pointer; font-weight: 600; margin: 4px 0 12px; }\n  svg text { font-family: var(--font); }\n  #picbar { display: flex; align-items: center; gap: 12px; font-size: 15px; color: #555; }\n  #draghint[hidden], #reset[hidden], #beamBtn[hidden] { display: none; }\n  #reset, #beamBtn { font-family: var(--font); font-size: 15px; padding: 4px 12px; border: 2px solid #444; border-radius: 8px; background: #fff; cursor: pointer; }\n  #picinfo { color: #999; font-size: 12px; margin-left: auto; }\n  #compassBtn { font-family: var(--font); font-size: 15px; padding: 4px 12px; border: 2px solid #d7263d; border-radius: 8px; background: #fff; color: #d7263d; cursor: pointer; font-weight: 600; }\n  #compassBtn.on { background: #d7263d; color: #fff; }\n  #compassBtn[hidden], #landBtn[hidden] { display: none; }\n  #landBtn { font-family: var(--font); font-size: 15px; padding: 4px 12px; border: 2px solid #5f8a3a; border-radius: 8px; background: #fff; color: #4d7a2a; cursor: pointer; font-weight: 600; }\n  #landBtn.on { background: #5f8a3a; color: #fff; }\n  #orbBtn { font-family: var(--font); font-size: 15px; padding: 4px 12px; border: 2px solid #7B3FA0; border-radius: 8px; background: #fff; color: #7B3FA0; cursor: pointer; font-weight: 600; }\n  #orbBtn[hidden] { display: none; }\n  #orbCtl button { font-family: var(--font); font-size: 15px; padding: 4px 12px; border: 2px solid #444; border-radius: 8px; background: #fff; cursor: pointer; font-weight: 600; }\n  #svg.turn { cursor: grab; touch-action: none; }\n  #svg.turn:active { cursor: grabbing; }\n  #panel { font-size: 20px; line-height: 1.45; }\n  #intro { background: #EAF5F7; border-radius: 12px; padding: 10px 14px; font-size: 17px; margin: 0 0 12px; }\n  #qcount { color: var(--teal); font-weight: 600; font-size: 16px; }\n  #qtext { font-size: 22px; margin: 4px 0 12px; }\n  #choices { display: flex; flex-wrap: wrap; gap: 10px; }\n  #choices.scale { display: grid; grid-template-columns: repeat(3, 1fr); }\n  #choices.grid8 { display: grid; grid-template-columns: repeat(3, 104px); grid-template-rows: repeat(3, 58px); gap: 8px; }\n  #choices.grid8 button { min-width: 0; padding: 2px; }\n  #choices.grid8 button.mid { font-size: 14px; line-height: 1.15; }\n  #choices.list { display: grid; grid-template-columns: 1fr; }\n  #choices.list.cols2 { grid-template-columns: 1fr 1fr; }   /* four longer choices: two rows of two, so the hint stays on screen (12/23) */\n  #choices.pics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; } #choices.pics button { padding: 6px; } #choices.pics svg { display: block; width: 100%; height: auto; }\n  #choices.list button { text-align: left; font-size: 20px; }\n  #choices.times { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }\n  #choices.times button { font-size: 16px; min-width: 0; padding: 6px 4px; line-height: 1.2; }\n  #choices.times button small { font-size: 13px; }\n  #choices button.sel { border-color: var(--teal); background: #DDF1F4; box-shadow: inset 0 0 0 2px var(--teal); }\n  #check { font-family: var(--font); font-size: 18px; font-weight: 700; padding: 8px 16px; margin-top: 10px; border-radius: 12px;\n           border: 3px solid var(--teal); background: #fff; color: var(--teal); cursor: pointer; }\n  #check:disabled { opacity: 0.4; cursor: default; }\n  #check[hidden] { display: none; }\n  body.touring #check { display: none; }\n  /* while an answer's sky diagram is showing, clear away what isn't needed (Adam, 2026-11-25) */\n  body.answering #introRow, body.answering #qcount, body.answering #score, body.answering #tourBtn { display: none; }\n  #choices button { font-family: var(--font); font-size: 22px; font-weight: 700; min-width: 64px; min-height: 52px; padding: 6px 14px;\n                    border: 3px solid #444; border-radius: 12px; background: #fff; color: #222; cursor: pointer; }\n  #choices button small { display: block; font-size: 14px; font-weight: 400; color: #555; }\n  #choices button:hover:not(:disabled) { background: #f2f2f2; }\n  #choices button.wrong { border-color: #c0392b; background: #fdecea; color: #c0392b; text-decoration: line-through; }\n  #choices button.right { border-color: #1e8449; background: #1e8449; color: #fff; }\n  #choices button.right small { color: #e8f8ee; }\n  #choices button:disabled { cursor: default; }\n  /* pick-one answers are dragged into the box under the question; a tap does nothing (Adam, 2026-12-18) */\n  #ansRow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 0 0 12px; } #ansRow[hidden] { display: none; }\n  #ansRow .dhint { font-size: 16px; color: #555; }\n  #ansSlot { min-width: 220px; min-height: 52px; padding: 6px 14px; border: 3px dashed #b08900; border-radius: 12px; background: #fff; font-size: 22px; font-weight: 700;\n             display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }\n  #ansSlot.hot { background: #fff6cf; border-style: solid; }\n  #ansSlot.no { border: 3px solid #c0392b; background: #fdecea; color: #c0392b; text-decoration: line-through; }\n  #ansSlot.set { border: 3px solid #1e8449; background: #1e8449; color: #fff; } #ansSlot.set small { color: #e8f8ee; }\n  #ansSlot small, button.ghost small { display: block; font-size: 14px; font-weight: 400; } #ansSlot svg { display: block; width: 160px; height: auto; }\n  #choices button.drag { cursor: grab; touch-action: none; user-select: none; } #choices button.drag:disabled { cursor: default; } #choices button.lift { opacity: .35; }\n  button.ghost { position: fixed; z-index: 9999; pointer-events: none; cursor: grabbing; box-shadow: 0 6px 14px rgba(0,0,0,.25); font-family: var(--font); font-size: 22px; font-weight: 700;\n                 padding: 6px 14px; border: 3px solid #444; border-radius: 12px; background: #fff; color: #222; margin: 0; } button.ghost svg { display: block; width: 100%; height: auto; }\n  #feedback { min-height: 30px; margin: 14px 0 8px; font-size: 19px; }\n  #feedback.try { color: #a04000; }\n  #feedback.done { background: #f4f9f5; border-left: 6px solid #1e8449; padding: 8px 12px; border-radius: 6px; }\n  #feedback.done.missed { background: #fdf6ec; border-left-color: #e67e22; }\n  #sky svg { width: 100%; max-width: 380px; display: block; border-radius: 10px; border: 1px solid #ddd; cursor: grab; touch-action: none; }\n  #sky .skyhint { font-size: 14px; color: #555; margin: 4px 0 12px; }\n  #next { font-family: var(--font); font-size: 20px; font-weight: 700; padding: 10px 18px; border-radius: 12px;\n          border: 3px solid var(--teal); background: var(--teal); color: #fff; cursor: pointer; }\n  #next[hidden] { display: none; }\n  #score { margin-top: 18px; color: #555; font-size: 16px; }\n  body.clean header, body.clean #panel, body.clean #picbar { display: none; }\n  body.clean main { display: block; padding: 0; }\n  body.clean #pic svg { max-height: none; }\n  #tourBtn { font-family: var(--font); font-size: 16px; font-weight: 600; padding: 6px 14px; margin: 0 0 10px; border: 2px solid var(--teal);\n             border-radius: 10px; background: #fff; color: var(--teal); cursor: pointer; }\n  #tourBtn[hidden], #tour[hidden] { display: none; }\n  #tour { border: 3px solid var(--teal); border-radius: 14px; padding: 12px 16px; background: #fff; font-size: 18px; line-height: 1.45; }\n  #tourCount { color: var(--teal); font-weight: 600; font-size: 15px; }\n  #tourTitle { font-size: 22px; margin: 2px 0 6px; }\n  #tourText { margin: 0 0 10px; }\n  #tourText .u2look { font-family: var(--font); font-size: 17px; font-weight: 700; padding: 6px 14px; border-radius: 10px; border: 3px solid var(--teal); background: #fff; color: var(--teal); cursor: pointer; }\n  #tourAsk { background: #FFF6D6; border-left: 6px solid #E0A800; border-radius: 6px; padding: 8px 12px; margin: 0 0 6px; font-weight: 600; }\n  #tourAsk:empty { display: none; }\n  #tourCtl { display: flex; align-items: center; gap: 12px; margin: 0 0 8px; }\n  #tourCtl[hidden] { display: none; }\n  #tourPlay { font-family: var(--font); font-size: 17px; font-weight: 700; padding: 6px 14px; border-radius: 10px; border: 3px solid #7B3FA0;\n              background: #7B3FA0; color: #fff; cursor: pointer; min-width: 112px; }\n  #tourTime { flex: 1; accent-color: #7B3FA0; }\n  #tourMsg { min-height: 26px; font-size: 17px; margin: 0 0 8px; }\n  /* drag the answer into its box (Adam, 2026-12-09 14:05: \"switch to dragging\"; replaced typing) */\n  #tourAsk .dslot { display: inline-block; min-width: 130px; min-height: 1.5em; padding: 2px 10px; margin: 0 4px; border: 3px dashed #b08900; border-radius: 10px; background: #fff; vertical-align: middle; text-align: center; font-weight: 700; }\n  #tourAsk .dslot.hot { background: #fff6cf; border-style: solid; }\n  #tourAsk .dslot.no { color: #8a2a1a; } #tourAsk .dslot.held { border-style: solid; } #tourAsk .dslot.set { border: 3px solid #1e8449; background: #eaf7ee; color: #1e6b34; }\n  #tourAsk .dbank { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 10px 0 4px; font-weight: 400; }\n  #tourAsk .dhint { font-size: 16px; color: #555; }\n  .dchip { display: inline-block; padding: 5px 14px; border: 2px solid #7a6a3a; border-radius: 10px; background: #fffdf5; font-weight: 600; font-size: 17px; color: #333; cursor: grab; touch-action: none; user-select: none; box-shadow: 0 2px 0 #d8cfb4; }\n  .dchip.lift { opacity: .35; } .rtwatch #tourAsk .dchip { opacity: .4; cursor: default; box-shadow: none; } .dchip.off { cursor: default; opacity: .5; box-shadow: none; }\n  .dchip.ghost { position: fixed; z-index: 9999; pointer-events: none; cursor: grabbing; box-shadow: 0 6px 14px rgba(0,0,0,.25); }\n  #tourMsg.ok { color: #1e8449; font-weight: 700; }\n  #tourMsg.no { color: #a04000; }\n  #tourBtns { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }\n  #tourBtns button { font-family: var(--font); font-size: 18px; font-weight: 700; padding: 8px 16px; border-radius: 10px; cursor: pointer;\n                     border: 3px solid var(--teal); background: var(--teal); color: #fff; }\n  #tourBtns button:disabled { opacity: 0.35; cursor: default; }\n  #tourBtns #tourBack { background: #fff; color: var(--teal); }\n  #tourBtns #tourZoom { background: #fff; color: #7A5230; border-color: #7A5230; }\n  #tourBtns #tourZoom[hidden] { display: none; }\n  /* free mode (2026-12-09) */\n  #freeBox[hidden], #frSky[hidden] { display: none; }\n  #freeBox .frow { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 0 0 10px; }\n  #freeBox button { font-family: var(--font); font-size: 15px; font-weight: 700; padding: 5px 10px; border-radius: 10px; cursor: pointer; border: 3px solid #7A5230; background: #fff; color: #7A5230; }\n  #freeBox #frPlay { background: #7B3FA0; border-color: #7B3FA0; color: #fff; min-width: 104px; }\n  #freeBox button.tg.on { background: #7A5230; color: #fff; }\n  #freeBox #frTime { flex: 1; min-width: 140px; accent-color: #7B3FA0; }\n  #frClock { font-weight: 700; color: #7B3FA0; width: 100%; }\n  #frSky { border: 3px solid #7A5230; border-radius: 12px; background: #fff; padding: 4px; margin: 0 0 10px; }\n  #frSkySvg { display: block; width: 100%; height: auto; touch-action: none; cursor: grab; }\n  #frSky .frhint { font-size: 14px; color: #666; text-align: center; }\n  #frStampTxt { font-size: 17px; font-weight: 600; text-align: center; } #frStampTxt:empty { display: none; }\n  /* review notes (offline copies and ?teach=1 only; never on the students' page) */\n  #tourBtns button.rvn { margin-left: 0; background: #fff; color: #444; border: 2px solid #999; font-size: 14px; font-weight: 600; padding: 5px 10px; }\n  #tourBtns button.rvn.has, #tourBtns button.rvn.on { background: #FFF4D6; border-color: #E0A800; color: #222; }\n  #tourBtns button.rvn[hidden] { display: none; }\n  #rvBar { position: fixed; left: 16px; bottom: 16px; z-index: 50; display: flex; gap: 8px; } #rvBar[hidden] { display: none; }\n  body.staged #rvBar { bottom: 48px; } body.staged #rvBox { bottom: 92px; }   /* above the school page's red 'Staging copy' badge */\n  #rvBox { position: fixed; left: 16px; bottom: 60px; width: min(440px, calc(100vw - 32px)); background: #FFFBEA; border: 3px solid #E0A800; border-radius: 12px; padding: 10px; z-index: 50; box-shadow: 0 4px 18px rgba(0,0,0,.2); }\n  #rvBox[hidden] { display: none; }\n  #rvBox textarea { width: 100%; box-sizing: border-box; height: 130px; font-family: var(--font); font-size: 16px; margin-top: 6px; }\n  #rvBox .row, #rvDlg .row { display: flex; gap: 8px; align-items: center; } #rvBox .row span, #rvDlg .row span { flex: 1; color: #555; font-size: 14px; }\n  #rvBox button, #rvDlg button { font-family: var(--font); font-size: 15px; padding: 5px 12px; border-radius: 8px; border: 2px solid #444; background: #fff; cursor: pointer; }\n  #rvDlg { width: min(760px, calc(100vw - 32px)); border: 3px solid #1F8A9E; border-radius: 12px; font-family: var(--font); }\n  #rvDlg textarea { width: 100%; box-sizing: border-box; height: 50vh; font-family: ui-monospace, Menlo, monospace; font-size: 13px; margin: 8px 0; }\n  #cerCard { border: 3px solid #e0b800; border-radius: 14px; background: #fff8d6; padding: 10px 16px; margin: 0 0 16px; font-size: 17px; }\n  #cerCard .hwTop { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; margin-bottom: 4px; } #cerCard h3 { margin: 0; font-size: 20px; }\n  #cerCard a { font-size: 17px; font-weight: 700; padding: 6px 16px; border-radius: 10px; border: 3px solid #b08900; background: #fff; color: #5a4600; text-decoration: none; }\n  #freeCard { border: 3px solid #7A5230; border-radius: 14px; background: #f7f1ea; padding: 10px 16px; margin: 0 0 16px; font-size: 17px; }\n  #teachCard { border: 3px dashed #1F8A9E; border-radius: 14px; background: #eef8fa; padding: 10px 16px; margin: 0 0 16px; font-size: 17px; }\n  #teachCard[hidden] { display: none; }\n  #freeCard .hwTop, #teachCard .hwTop { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; margin-bottom: 4px; }\n  #freeCard h3, #teachCard h3 { margin: 0; font-size: 20px; }\n  #freeCard .hwTop + div + .hwTop { margin-top: 14px; }\n  /* the water sim, open to explore (Adam, 12/16 17:39: \"The explore link can go with the Explore Earth and Sky\") */\n  .simView { position: fixed; inset: 0; z-index: 50; background: #fff; overflow: auto; padding: 10px 20px 20px; }\n  .simView .wvTop { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; margin-bottom: 8px; }\n  .simView h2 { margin: 0; font-size: 24px; }\n  .simView .wvTop span { color: #555; font-size: 17px; }\n  .simView .svDone { font-family: var(--font); font-size: 18px; font-weight: 700; padding: 6px 18px; border-radius: 10px; border: 3px solid #1F8A9E; background: #1F8A9E; color: #fff; cursor: pointer; margin-left: auto; }\n  #freeCard button, #teachCard button { font-family: var(--font); font-size: 17px; font-weight: 700; padding: 6px 16px; border-radius: 10px; border: 3px solid #7A5230; background: #fff; color: #7A5230; cursor: pointer; margin: 4px 6px 0 0; }\n  #teachCard button { border-color: #1F8A9E; color: #145f6d; }\n  #tourBtns #tourSkip { margin-left: auto; background: none; border: none; color: #666; font-size: 15px; font-weight: 400; text-decoration: underline; padding: 4px; }\n  body.touring #intro, body.touring #qcount, body.touring #qtext, body.touring #ansRow, body.touring #choices, body.touring #feedback,\n  body.touring #sky, body.touring #next, body.touring #score, body.touring #tourBtn { display: none; }\n  .sayrow { display: flex; gap: 10px; align-items: flex-start; }\n  .sayrow > :first-child { flex: 1; min-width: 0; }\n  .say { flex: none; width: 40px; height: 40px; margin-top: 2px; border: 2px solid var(--teal); border-radius: 50%; background: #fff;\n         color: var(--teal); cursor: pointer; padding: 0; display: flex; align-items: center; justify-content: center; }\n  .say svg { width: 22px; height: 22px; }\n  .say.on { background: var(--teal); color: #fff; }\n  .say[hidden], body.nospeech .say { display: none; }\n  body.touring #sayIntro, body.touring #sayQ, body.touring #sayFb { display: none; }\n  #key { font-size: 15px; padding: 0 20px 20px; }\n  #saved { margin-top: 6px; font-size: 15px; color: #1e8449; }\n  #saved.err { color: #a04000; } #saved.busy { color: #555; }\n  #targets { margin-top: 16px; border: 2px solid var(--teal); border-radius: 12px; padding: 6px 12px; font-size: 16px; }\n  #targets > summary { font-weight: 700; color: var(--teal); cursor: pointer; font-size: 18px; }\n  .tgt { padding: 8px 0; border-top: 1px solid #ddd; }\n  .tgt:first-child { border-top: none; }\n  .tgt.locked { color: #888; display: flex; gap: 14px; align-items: center; }\n  .tgt.locked .tpic { opacity: 0.45; }\n  /* the target pictures (2026-12-05) */\n  .tpic { flex: none; width: 150px; padding: 0; border: 1px solid #ddd; border-radius: 8px; background: #fff; cursor: zoom-in; }\n  .tpic svg { display: block; width: 100%; height: auto; border-radius: 8px; }\n  details.tgt > summary { display: flex; gap: 14px; align-items: center; cursor: pointer; list-style: none; }\n  details.tgt > summary::-webkit-details-marker { display: none; }\n  .tmain { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }\n  .tname { font-size: 17px; } .tsay { font-size: 15px; color: #444; }\n  .tbars { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: #555; }\n  .tbars > span { display: flex; align-items: center; gap: 6px; }\n  .tbars .bar { display: inline-block; width: 120px; margin: 0; } .bar.s1 i { background: #1F8A9E; } .bar.s2 i { background: #7B4FA6; }\n  .tmore::before { content: \"\u25b8 More\"; color: var(--teal); font-weight: 700; font-size: 14px; white-space: nowrap; }\n  details.tgt[open] .tmore::before { content: \"\u25be Less\"; }\n  .tdet { margin: 6px 0 2px 164px; }\n  .tnext { display: flex; gap: 14px; align-items: center; border: 3px solid #E0A800; background: #FFFBEA; border-radius: 10px; padding: 10px 12px; margin: 6px 0 10px; }\n  .tnext .tpic { width: 170px; } .tnBody { flex: 1; min-width: 0; }\n  .tnLab { font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #7a5c00; font-size: 14px; }\n  .tnWhy { color: #444; margin: 2px 0 6px; }\n  .tnext .go { margin-top: 8px; font-family: var(--font); font-size: 18px; font-weight: 700; color: #fff; background: var(--teal); border: none; border-radius: 10px; padding: 8px 20px; cursor: pointer; }\n  .tnext .go:disabled { opacity: 0.45; cursor: default; }\n  .tlater { color: #888; border-top: 1px solid #ddd; padding: 8px 0 4px; font-size: 15px; }\n  /* unit cards and topic groups (step 7, 2026-12-16) */\n  .units { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 6px 0 10px; }\n  .ucard { display: flex; flex-direction: column; align-items: stretch; gap: 3px; text-align: left; font-family: var(--font); font-size: 15px; color: #222;\n    background: #fff; border: 2px solid #ccc; border-radius: 12px; padding: 8px 10px; cursor: pointer; }\n  .ucard:hover, .ucard:focus-visible { border-color: var(--teal); }\n  .ucard.on { border-color: #333; box-shadow: 0 3px 0 #333; }\n  .ucard.soon { cursor: default; opacity: 0.55; }\n  .ucard b { font-size: 17px; } .usub { font-size: 13px; color: #666; } .usum { font-size: 13px; }\n  .strip { display: flex; gap: 3px; margin: 4px 0 2px; } .strip i { flex: 1; height: 16px; border-radius: 3px; background: #e3e6ea; }\n  .strip i.b1 { background: #f4a29a; } .strip i.b2 { background: #f7d36b; } .strip i.b3 { background: #8fd19e; } .strip i.b4 { background: #3c9d5d; }\n  .uhead { margin: 4px 0 2px; font-size: 19px; }\n  .topic { font-size: 13px; font-weight: 700; color: #555; text-transform: uppercase; letter-spacing: 0.04em; margin: 12px 0 2px; }\n  .topic + .tgt { border-top: none; }\n  @media (max-width: 900px) { .units { grid-template-columns: repeat(2, minmax(0, 1fr)); } }\n  #tpicBig { position: fixed; inset: 0; z-index: 50; background: rgba(0,0,0,0.55); display: flex; align-items: center; justify-content: center; padding: 16px; cursor: zoom-out; }\n  #tpicBig[hidden] { display: none; }\n  #tpicBig > div { background: #fff; border-radius: 12px; padding: 12px 16px; width: min(900px, 100%); max-height: 100%; overflow: auto; }\n  #tpicBig svg { display: block; width: 100%; height: auto; }\n  #tpicBig .tpClose { color: #666; font-size: 14px; margin: 4px 0 0; }\n  @media (max-width: 600px) { .tpic { width: 104px; } .tnext { flex-direction: column; align-items: stretch; } .tnext .tpic { width: 100%; } .tdet { margin-left: 0; } .tbars .bar { width: 80px; } .tmore { display: none; } .tsay { font-size: 14px; } details.tgt > summary, .tgt.locked { gap: 10px; } }\n  .tgtHead { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }\n  .steps { display: flex; gap: 8px; margin: 4px 0 2px; }\n  .step { flex: 1; border: 3px solid; border-radius: 10px; padding: 4px 8px; font-size: 15px; line-height: 1.35; }\n  .step.s1 { border-color: #1F8A9E; } .step.s2 { border-color: #7B4FA6; }\n  .step b { display: block; font-size: 14px; } .step.s1 b { color: #156675; } .step.s2 b { color: #5B3580; }\n  .step span { display: block; }\n  button.step { font-family: var(--font); text-align: left; background: #fff; color: #222; cursor: pointer; }\n  button.step:hover, button.step:focus-visible { background: #F2F9FA; }\n  .step .pt { display: inline-block; margin-top: 4px; padding: 2px 10px; border-radius: 8px; background: var(--teal); color: #fff; font-weight: 700; }\n  .nudge { margin-top: 8px; padding: 6px 10px; border-radius: 8px; background: #F2F9FA; font-size: 16px; }\n  .bar { height: 12px; border-radius: 6px; background: #e6e6e6; margin: 3px 0 2px; overflow: hidden; }\n  .bar i { display: block; height: 100%; border-radius: 6px; } .step.s1 .bar i { background: #1F8A9E; } .step.s2 .bar i { background: #7B4FA6; }\n  .watch { margin-top: 4px; background: #FFF6D6; border-left: 5px solid #E0A800; border-radius: 6px; padding: 4px 8px; }\n  .ideafb { display: block; margin-top: 6px; }\n  body.touring #saved { display: none; }   /* My targets lives on Home now (2026-11-29), so lesson states never hide it */\n  .rub { font-weight: 700; color: #1a4f8b; }\n  .band { display: inline-block; font-weight: 700; font-size: 14px; border-radius: 999px; padding: 1px 10px; margin-left: 4px; background: #e3e6ea; color: #222; }\n  .band.b1 { background: #f4a29a; } .band.b2 { background: #f7d36b; } .band.b3 { background: #8fd19e; } .band.b4 { background: #3c9d5d; color: #fff; }\n  .ckdue { font-size: 14px; font-weight: 700; color: #7a5c00; }\n  .tbars b { font-size: 13px; color: #333; min-width: 34px; }\n  .tgtHead .tname { flex: 1; min-width: 0; }\n  /* homework box: daily review (2026-11-29) */\n  #hw { border: 3px solid #E0A800; border-radius: 14px; background: #FFFBEA; padding: 10px 14px; margin: 0 0 12px; font-size: 17px; line-height: 1.4; }\n  #hw[hidden] { display: none; }\n  #hw .hwTop { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; }\n  #hw h2 { font-size: 19px; margin: 0; }\n  #hw .week { display: flex; gap: 5px; }\n  #hw .week span { min-width: 30px; text-align: center; border: 2px solid #c9b46a; border-radius: 8px; padding: 1px 4px; font-size: 14px; background: #fff; }\n  #hw .week span.done { background: #1e8449; border-color: #1e8449; color: #fff; }\n  #hw .week span.today { outline: 3px solid #1a4f8b; outline-offset: 1px; }\n  #hw button { font-family: var(--font); font-size: 17px; font-weight: 700; padding: 6px 14px; border-radius: 10px; border: 3px solid var(--teal);\n               background: var(--teal); color: #fff; cursor: pointer; }\n  #hw .star { color: #8a6d00; font-weight: 600; }\n  #hw .today { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; margin: 6px 0 4px; font-size: 18px; }   /* what to do today, in order (2026-12-10) */\n  #hw .today .it { background: #fff; border: 2px solid #c9b46a; border-radius: 10px; padding: 2px 10px; }\n  #hw .today .it.next { border-color: var(--teal); font-weight: 700; } #hw .today .it.ok { background: #e7f5ec; border-color: #1e8449; color: #1e6b34; }\n  #hw .cxDue { font-size: 16px; color: #5a4a00; margin: 2px 0 4px; }\n  /* two homework tracks (Adam, 2026-11-29): practice questions and vocab words, each with its own days and goal */\n  #hw .hwRow { padding: 6px 0; } #hw .hwRow + .hwRow { border-top: 2px dashed #e3cf86; margin-top: 4px; }\n  #hw h3 { font-size: 17px; margin: 0; }\n  #hw a.btn { font-size: 17px; font-weight: 700; padding: 6px 14px; border-radius: 10px; border: 3px solid var(--teal);\n              background: var(--teal); color: #fff; text-decoration: none; }\n  #hw a.btn.soft, #hw button.soft { background: #fff; color: var(--teal); }\n  #hw .wbars { display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: center; margin-top: 6px; font-size: 15px; }\n  #hw .wbars > span { display: inline-flex; align-items: center; gap: 6px; }\n  #hw .wbar { width: 90px; height: 12px; border-radius: 6px; background: #e6e6e6; overflow: hidden; display: inline-block; }\n  #hw .wbar i { display: block; height: 100%; border-radius: 6px; background: var(--teal); }\n  #hw .tgts { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 6px; font-size: 15px; }\n  /* Homework today (Adam, 2026-12-04; TEACHING-BIBLE \u00a7 3.11): a small table, one row per thing to do; the next one stands out */\n  #hw .hwT { border-collapse: collapse; width: 100%; margin-top: 4px; font-size: 18px; }\n  #hw .hwT th { font-size: 13px; font-weight: 600; color: #8a7a3a; text-align: left; padding: 0 10px 2px; }\n  #hw .hwT td { padding: 9px 10px; border-top: 2px solid #ecdca0; vertical-align: middle; color: #555; }\n  #hw .hwT td.name { font-weight: 700; white-space: nowrap; width: 1%; }\n  #hw .hwT td.mk { width: 1%; white-space: nowrap; }\n  #hw .hwT td.b { text-align: right; width: 1%; white-space: nowrap; }\n  #hw .hwT tr.next td { background: #fff; color: #111; }\n  #hw .hwT tr.next td:first-child { box-shadow: inset 6px 0 0 var(--teal); }\n  #hw .hwT tr.next td.b button, #hw .hwT tr.next td.b a.btn { font-size: 19px; padding: 8px 20px; }\n  @media (max-width: 600px) {   /* phones (2026-12-05): each row wraps instead of the table running off the side */\n    #hw .hwT thead { display: none; } #hw .hwT, #hw .hwT tbody { display: block; width: 100%; }\n    #hw .hwT tr { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 8px 6px; border-top: 2px solid #ecdca0; }\n    #hw .hwT td, #hw .hwT td.name, #hw .hwT td.mk, #hw .hwT td.b { padding: 0; border-top: none; width: auto; }\n    #hw .hwT td:nth-child(2) { flex: 1 1 55%; }\n    #hw .hwT td.b { margin-left: auto; }\n    #hw .hwT tr.next { background: #fff; box-shadow: inset 6px 0 0 var(--teal); padding-left: 12px; }\n    #hw .hwT tr.next td:first-child { box-shadow: none; }\n  }\n  #hw .marks { display: inline-flex; gap: 4px; }\n  #hw .marks i { width: 24px; height: 24px; border: 2px solid #c9b46a; border-radius: 6px; background: #fff; font-style: normal;\n                 display: inline-flex; align-items: center; justify-content: center; color: #fff; font-size: 15px; font-weight: 700; }\n  #hw .marks i.on { background: #1e8449; border-color: #1e8449; }\n  #hw .star { margin-top: 6px; }\n  #hw .lock { font-weight: 700; color: #777; font-size: 16px; }\n  #lessonsBox { border: 2px solid var(--teal); border-radius: 12px; padding: 6px 12px; }\n  #lessonsBox summary { font-weight: 700; color: var(--teal); cursor: pointer; font-size: 18px; }\n  #lessonsBox[open] summary { margin-bottom: 8px; }\n  .utabs { display: flex; gap: 6px; border-bottom: 2px solid var(--teal); margin-bottom: 10px; }\n  .utabs button { font-family: var(--font); font-size: 16px; font-weight: 700; padding: 6px 16px; border: 2px solid #cfd8dc; border-bottom: none;\n    border-radius: 10px 10px 0 0; background: #f6f6f6; color: #555; cursor: pointer; margin-bottom: -2px; }\n  .utabs button.on { background: #fff; color: var(--teal); border-color: var(--teal); border-bottom: 2px solid #fff; }\n  .utabs button:disabled { opacity: 0.5; cursor: default; font-weight: 400; }\n  #rv[hidden] { display: none; }\n  /* looking back at answered questions (2026-12-02) */\n  #lookRow[hidden], #lookBar[hidden], #lookPop[hidden], #lookMiss[hidden] { display: none; }\n  #lookRow { margin: 0 0 6px; }\n  #lookRow button, #lookBtns button { font-family: var(--font); font-size: 16px; font-weight: 600; padding: 5px 12px; border-radius: 10px;\n    border: 2px solid var(--teal); background: #fff; color: var(--teal); cursor: pointer; }\n  #lookBtns button:disabled { opacity: 0.35; cursor: default; }\n  #lookBar { border: 3px solid #7B61C9; background: #F3F0FB; border-radius: 12px; padding: 8px 12px; margin: 0 0 8px; }\n  #lookSay { font-size: 17px; line-height: 1.4; }\n  #lookBtns { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }\n  body.rvscreen #lookRow, body.rvscreen #lookBar, body.touring #lookRow, body.looking #lookRow, body.view-home #lookRow { display: none; }\n  body.looking #tourBtn, body.looking #next, body.looking #check, body.looking #qcount, body.looking #score { display: none; }\n  #rv .hlh { font-size: 19px; margin: 14px 0 4px; }\n  #rv .hl { list-style: none; padding: 0; margin: 4px 0 8px; }\n  #rv .hl li { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 8px; align-items: center; border-top: 1px solid #ddd; padding: 6px 0; }\n  #rv .hl .mk { font-size: 20px; font-weight: 700; } #rv .hl li.ok .mk { color: #1e8449; } #rv .hl li.miss .mk { color: #C0392B; }\n  #rv .hl small { display: block; color: #444; font-size: 15px; margin-top: 2px; }\n  #rv .hl button { font-family: var(--font); font-size: 15px; font-weight: 600; padding: 4px 10px; border-radius: 8px; border: 2px solid var(--teal);\n    background: #fff; color: var(--teal); cursor: pointer; }\n  #rv .hl li.miss button { background: var(--teal); color: #fff; } #rv .hl li.miss button.seen { background: #fff; color: var(--teal); }\n  #lookPop { position: fixed; inset: 0; z-index: 60; background: rgba(20, 30, 40, 0.55); display: flex; align-items: center; justify-content: center; padding: 16px; }\n  #lookPop .card { background: #fff; border: 3px solid #7B61C9; border-radius: 16px; padding: 16px 20px; max-width: 480px; font-size: 18px; line-height: 1.4; }\n  #lookPop h2 { font-size: 22px; margin: 0 0 6px; }\n  #lookPop .go { font-family: var(--font); font-size: 18px; font-weight: 700; padding: 8px 18px; margin-top: 10px; border-radius: 10px;\n    border: 3px solid var(--teal); background: var(--teal); color: #fff; cursor: pointer; }\n  #lookPop #lookPopLater { background: #fff; color: var(--teal); }\n\n  /* Report a problem (Adam, 2026-12-02): \"unclear/confusing\" or \"an error on the site\", saved to the Feedback tab. School page only. */\n  #topnav #navFb { margin-left: auto; border-color: #b9770e; color: #8a4b00; font-size: 15px; }\n  #topnav #navFb[hidden], #fbPop[hidden], #fbForm[hidden], #fbDone[hidden] { display: none; }\n  #fbPop { position: fixed; inset: 0; z-index: 70; background: rgba(20, 30, 40, 0.55); display: flex; align-items: center; justify-content: center; padding: 16px; }\n  #fbPop .card { background: #fff; border: 3px solid #b9770e; border-radius: 16px; padding: 16px 20px; width: 100%; max-width: 520px; box-sizing: border-box;\n                 max-height: calc(100vh - 32px); overflow: auto; font-size: 18px; line-height: 1.4; }\n  #fbPop h2 { font-size: 22px; margin: 0 0 8px; }\n  #fbPop .fbKind { display: block; width: 100%; text-align: left; font-family: var(--font); font-size: 18px; padding: 10px 14px; margin: 8px 0;\n                   border: 3px solid #ccc; border-radius: 10px; background: #fff; color: #222; cursor: pointer; }\n  #fbPop .fbKind.sel { border-color: var(--teal); background: #e8f4f6; font-weight: 700; }\n  #fbPop label { display: block; margin-top: 10px; }\n  #fbPop textarea { width: 100%; box-sizing: border-box; font-family: var(--font); font-size: 17px; padding: 8px; border: 2px solid #ccc; border-radius: 8px; margin-top: 4px; }\n  #fbPop .small { font-size: 15px; color: #555; margin: 6px 0 0; }\n  #fbPop .go { font-family: var(--font); font-size: 18px; font-weight: 700; padding: 8px 18px; margin-top: 12px; border-radius: 10px;\n               border: 3px solid var(--teal); background: var(--teal); color: #fff; cursor: pointer; }\n  #fbPop .go:disabled { opacity: 0.4; cursor: default; }\n  #fbPop .go.alt { background: #fff; color: var(--teal); }\n  #fbMsg { color: #a04000; margin: 8px 0 0; }\n  #fbMsg:empty { display: none; }\n  #rv h2 { font-size: 22px; margin: 0 0 6px; }\n  #rv .rate { padding: 4px 0 8px; }\n  #rv .rateCount { margin: 0; font-size: 15px; color: #666; }\n  #rv .ratePic svg { display: block; width: 100%; max-width: 560px; height: auto; margin: 4px 0 8px; border: 1px solid #ddd; border-radius: 10px; }\n  #rv .rateSay { font-size: 17px; color: #444; margin: 2px 0 0; }\n  #rv .rateBtns { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 6px; }\n  #rv .rateBtns button { font-family: var(--font); font-size: 15px; padding: 6px; border: 2px solid #888; border-radius: 10px; background: #fff; cursor: pointer; text-align: left; }\n  #rv .rateBtns button b { display: block; font-size: 16px; }\n  #rv .rateBtns button.sel { border-color: var(--teal); background: #E3F2F4; outline: 2px solid var(--teal); }\n  #rv .cmp { border-top: 1px solid #ddd; padding: 8px 0; }\n  #rv .msg { margin-top: 4px; padding: 4px 8px; border-radius: 6px; background: #f1f4f8; }\n  #rv .msg.match { background: #DFF3E4; } #rv .msg.high { background: #FFF6D6; } #rv .msg.low { background: #E3F2F4; }\n  #rv .go { font-family: var(--font); font-size: 18px; font-weight: 700; padding: 8px 18px; margin-top: 10px; border-radius: 10px; border: 3px solid var(--teal);\n            background: var(--teal); color: #fff; cursor: pointer; }\n  #rv .go:disabled { opacity: 0.35; cursor: default; }\n  body.rvscreen #introRow, body.rvscreen #qcount, body.rvscreen #qrow, body.rvscreen #ansRow, body.rvscreen #choices, body.rvscreen #check,\n  body.rvscreen #fbrow, body.rvscreen #sky, body.rvscreen #next, body.rvscreen #score, body.rvscreen #tourBtn, body.rvscreen #tour { display: none; }\n  pre#st { font-size: 13px; padding: 20px; }\n\n  /* Practice practical (Adam, 2026-12-04) */\n  #newCard { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; border: 3px solid #2f9e44; border-radius: 14px; background: #ebfbee; padding: 10px 16px; margin: 0 0 16px; }\n  #newCard h3 { margin: 0; font-size: 20px; }\n  #testCard { border: 2px dashed #868e96; border-radius: 12px; padding: 8px 14px; margin: 16px 0 0; font-size: 15px; color: #444; }\n  #testCard button { font-family: var(--font); font-size: 15px; padding: 4px 12px; margin: 4px 8px 0 0; border-radius: 8px; border: 2px solid #868e96; background: #fff; cursor: pointer; }\n  #newCard button { font-family: var(--font); font-size: 17px; font-weight: 700; padding: 6px 16px; border-radius: 10px; border: 3px solid #2f9e44; background: #fff; color: #1e6b34; cursor: pointer; }\n  #newCard button:hover { background: #d3f9d8; }\n  #cxCard details.cxfold > summary { list-style: none; display: flex; align-items: center; gap: 12px; margin: 0; }\n  #cxCard details.cxfold > summary::-webkit-details-marker { display: none; }\n  #cxCard details.cxfold > summary::before { content: \"\u25b8\"; color: #7a3e0c; } #cxCard details.cxfold[open] > summary::before { content: \"\u25be\"; }\n  #cxCard { border: 3px solid #b5651d; border-radius: 14px; background: #fdf3e8; padding: 10px 16px; margin: 0 0 16px; font-size: 17px; }\n  #cxCard .hwTop { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; margin-bottom: 4px; }\n  #cxCard h3 { margin: 0; font-size: 20px; }\n  #cxCard button { font-family: var(--font); font-size: 17px; font-weight: 700; padding: 6px 16px; border-radius: 10px; border: 3px solid #b5651d; background: #fff; color: #7a3e0c; cursor: pointer; }\n  #cxCard button:hover { background: #fbe3c8; } #cxCard td button { white-space: nowrap; }\n  #cxCard summary { cursor: pointer; font-weight: 700; margin-top: 6px; }\n  #cxCard table { border-collapse: collapse; margin-top: 6px; width: 100%; }\n  #cxCard td { border-top: 1px solid #ecd3b8; padding: 6px 8px; vertical-align: middle; }\n  #cxCard td.n { font-weight: 700; white-space: nowrap; }\n  #cxCard .cxq { color: #555; font-size: 15px; }\n  #tourText .rtchip { display: inline-block; border: 2.5px solid; border-radius: 14px; padding: 1px 10px; margin: 4px 3px 0 0; font-weight: 700; background: #fff; font-size: 16px; }\n  #cxCard .cxres { margin-top: 10px; } #cxCard td.res { font-weight: 700; white-space: nowrap; }\n  #cxCard .cxmine summary { font-weight: 600; font-size: 15px; color: #7a3e0c; margin-top: 4px; } #cxCard .cxmine ul { margin: 4px 0 2px; padding-left: 20px; font-size: 15px; }\n  #cxCard .cxsaid { display: block; color: #444; }\n  #cxCard .cxnow { font-weight: 600; color: #1e6b34; } #cxCard #cxShow { font-size: 15px; padding: 3px 12px; margin-left: 10px; } #cxCard .cxtot { margin-top: 8px; font-size: 18px; }\n  #cxCard .ok { color: #1e6b34; font-weight: 700; white-space: nowrap; }\n  #feedback .cxfb { display: block; margin-top: 8px; padding-top: 6px; border-top: 1px solid rgba(0,0,0,.12); font-size: 16px; }\n  #qcount .cxstreak { white-space: nowrap; } #qcount .cxlast { color: #555; font-style: italic; }\n  #qtext .cxstep { margin: 0 0 10px; }\n  .cxnote { display: block; margin-top: 8px; padding: 6px 10px; background: #fff7e0; border-left: 4px solid #e0a800; border-radius: 6px; }\n  #ppCard { border: 3px solid #7b5ea7; border-radius: 14px; background: #f6f1fc; padding: 10px 16px; margin: 0 0 16px; }\n  #ppCard .hwTop { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; }\n  #ppCard h3 { margin: 0; font-size: 20px; }\n  #ppCard.locked { border-color: #c4c4c4; background: #f4f4f4; color: #6b6b6b; } #ppCard.locked h3 { color: #6b6b6b; }\n  #ppCard .lock { font-weight: 700; color: #666; }\n  #ppCard.small { padding: 4px 12px; border-width: 2px; font-size: 16px; } #ppCard.small button { font-size: 15px; padding: 3px 12px; }\n  #ppCard .new { font-size: 13px; background: #7b5ea7; color: #fff; border-radius: 6px; padding: 1px 6px; vertical-align: middle; }\n  #ppCard button { font-family: var(--font); font-size: 17px; font-weight: 700; padding: 6px 16px; border-radius: 10px; border: 3px solid #7b5ea7;\n                   background: #7b5ea7; color: #fff; cursor: pointer; }\n  body.pp #next, body.pp #check, body.pp #score, body.pp #tourBtn, body.pp #lookRow, body.pp #fbrow { display: none; }\n  #ppNav { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }\n  #ppNav[hidden], body.rvscreen #ppNav { display: none; }\n  #ppNav button { font-family: var(--font); font-size: 18px; font-weight: 700; padding: 8px 16px; border-radius: 10px; border: 3px solid var(--teal);\n                  background: #fff; color: var(--teal); cursor: pointer; }\n  #ppNav #ppNext { background: var(--teal); color: #fff; }\n  #ppNav button:disabled { opacity: 0.35; cursor: default; }\n  #ppNav button[hidden] { display: none; }\n  .ppClock { white-space: nowrap; } .ppClock.late { color: #b45309; font-weight: 700; }\n  #rv .go.alt { background: #fff; color: var(--teal); }\n  #rv ul.ppRules { margin: 6px 0 10px; padding-left: 22px; } #rv ul.ppRules li { margin: 4px 0; }\n  #rv ol.ppList { list-style: none; padding: 0; margin: 8px 0; }\n  #rv ol.ppList li { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 5px 8px; border-bottom: 1px solid #e5e5e5; }\n  #rv ol.ppList li.blank { background: #FFF6D6; }\n  #rv ol.ppList small { display: block; color: #555; font-size: 15px; }\n  #rv ol.ppList li.blank small { color: #8a4b00; font-weight: 700; }\n  #rv ol.ppList button { font-family: var(--font); font-size: 15px; padding: 4px 10px; border-radius: 8px; border: 2px solid var(--teal); background: #fff; color: var(--teal); cursor: pointer; white-space: nowrap; }\n  #rv .ppScore { font-size: 24px; margin: 8px 0; padding: 8px 12px; border-radius: 10px; background: #f6f1fc; border: 2px solid #7b5ea7; }\n  #rv table.ppT { border-collapse: collapse; margin: 4px 0 10px; font-size: 16px; }\n  #rv table.ppT td { padding: 3px 10px 3px 0; vertical-align: middle; }\n  #rv table.ppT small { color: #666; }\n  #rv .ppbar { width: 110px; height: 12px; border-radius: 6px; background: #e6e6e6; overflow: hidden; display: inline-block; vertical-align: middle; }\n  #rv .ppbar i { display: block; height: 100%; border-radius: 6px; background: #7b5ea7; }\n"; d.head.appendChild(st);
  d.body.insertAdjacentHTML('afterbegin', "<header>\n  <nav id=\"topnav\"><button id=\"navHome\">\ud83c\udfe0 Home</button><button id=\"navReview\">Daily review</button><a id=\"navVocab\" hidden target=\"_top\">Vocab words \u2192</a><span id=\"where\"></span><button id=\"navFb\" hidden>\ud83d\udea9 Report a problem</button></nav>\n</header>\n<div id=\"rvBar\" hidden><button id=\"rvNote\" class=\"rvn\">Note</button><button id=\"rvCopy\" class=\"rvn\">Copy notes <span id=\"rvCount\"></span></button></div>\n<div id=\"rvBox\" hidden><div class=\"row\"><b>Note on this step</b><span id=\"rvWhere\"></span><button id=\"rvClose\">Done</button></div>\n  <textarea id=\"rvText\" placeholder=\"Type a note for Claude about this step. It is saved on this computer.\"></textarea></div>\n<dialog id=\"rvDlg\"><b>Review notes</b> (paste this to Claude)\n  <textarea id=\"rvAll\" readonly></textarea>\n  <div class=\"row\"><span id=\"rvMsg\"></span><button id=\"rvCopyBtn\">Copy</button><button id=\"rvClear\">Clear all notes</button><button id=\"rvDlgClose\">Close</button></div></dialog>\n<section id=\"home\" hidden>\n  <div class=\"homeHead\"><h1>Earth Science Practice</h1><button id=\"introBtn\">How this site works</button></div>\n  <div id=\"newCard\" hidden></div>   <!-- newly posted review lessons from past units (Adam, 12/16 19:18) -->\n  <div id=\"hw\" hidden></div>   <!-- homework first, above the practical corrections (Adam, 12/11 14:56) -->\n  <div id=\"cxCard\" hidden></div>\n  <div id=\"ppCard\"></div>\n  <div id=\"cerCard\" hidden></div>\n  <div id=\"freeCard\"></div>\n  <div id=\"teachCard\" hidden></div>\n  <div class=\"cols\">\n    <details id=\"lessonsBox\"><summary>Lessons: redo one or look ahead</summary><div id=\"lessons\"></div></details>\n  </div>\n  <details id=\"targets\" open><summary>My targets</summary><div id=\"tgtList\"></div></details>\n  <div id=\"testCard\" hidden></div>   <!-- the teacher's own account only: put it in a state to try a screen (Adam, 12/16 19:23) -->\n</section>\n<main>\n  <section id=\"pic\"><svg id=\"svg\" viewBox=\"0 0 900 580\" role=\"img\" aria-label=\"Practice picture\"></svg>\n    <div id=\"skylab\" hidden>\n      <div class=\"head\"><h2>The Sun's height in New York City <span style=\"font-weight:400;font-size:16px;color:#555\">(spring or fall equinox)</span></h2><button id=\"labClose\">\u2715 Close</button></div>\n      <div class=\"body\">\n        <div><div id=\"labSky\"></div><div class=\"skyhint\">Drag the sky to turn it. <button id=\"labReset\" hidden>Reset view</button><br>The small Suns mark 6, 8, 10, 12, 2, 4 and 6 o'clock.</div><div id=\"labPatch\"></div></div>\n        <div>\n          <label>Time of day: <span id=\"labTimeV\"></span><input type=\"range\" id=\"labTime\" min=\"0\" max=\"24\" step=\"0.25\"></label><div id=\"labTimeKey\"><span>midnight</span><span>noon</span><span>midnight</span></div>\n          <div id=\"labRead\"></div>\n          <div id=\"labSide\"></div>\n        </div>\n      </div>\n    </div>\n    <div id=\"heatCtl\" hidden><label for=\"heatTime\">Move the Sun</label><div class=\"track\"><input type=\"range\" id=\"heatTime\" min=\"0\" max=\"24\" step=\"0.5\" value=\"8\">\n      <div class=\"key\"><span>midnight</span><span>6 AM</span><span>noon</span><span>6 PM</span><span>midnight</span></div></div><output id=\"heatTimeV\" for=\"heatTime\"></output></div>\n    <div id=\"orbCtl\" hidden><button id=\"orbDayBtn\">\u25b6 Next day</button><button id=\"orbYearBtn\">\u25b6 Play the year</button><button id=\"orbStopBtn\" disabled>\u23f8 Pause</button>\n      <input type=\"range\" id=\"orbDay\" min=\"0\" max=\"365\" step=\"0.25\" value=\"0\" aria-label=\"Days passed\"><output id=\"orbDayV\" for=\"orbDay\"></output>\n      <span class=\"orbSpeed\">Year speed: <button data-speed=\"slow\">Slow</button><button data-speed=\"med\">Medium</button><button data-speed=\"fast\">Fast</button></span>\n      <span class=\"orbHint\">Drag the orbit or the close-up to turn it.</span><button id=\"orbResetBtn\" hidden>Reset view</button></div>\n    <div id=\"picbar\"><span id=\"draghint\">Drag the globe to turn it.</span> <button id=\"reset\">Reset view</button> <button id=\"beamBtn\" hidden>Show the afternoon beam</button> <button id=\"compassBtn\">Compasses: on</button> <button id=\"landBtn\">Continents: off</button> <button id=\"orbBtn\" hidden>Spin and orbit sim</button> <button id=\"heatSkyBtn\" class=\"hv\" hidden>Sky: on</button> <button id=\"heatGraphBtn\" class=\"hv\" hidden>Temperature graph: on</button><span id=\"picinfo\"></span></div></section>\n  <section id=\"panel\">\n    <button id=\"tourBtn\" hidden>How to read this picture</button>\n    <div id=\"tour\" hidden>\n      <div id=\"tourCount\"></div>\n      <div class=\"sayrow\"><div id=\"tourTitle\"></div><button class=\"say\" id=\"sayTour\"></button></div>\n      <p id=\"tourText\"></p>\n      <p id=\"tourAsk\"></p>\n      <div id=\"tourCtl\" hidden><button id=\"tourPlay\">\u25b6 Play</button><input type=\"range\" id=\"tourTime\" min=\"0\" max=\"24\" step=\"0.1\" value=\"0\" aria-label=\"Hours passed\"></div>\n      <div id=\"freeBox\" hidden>\n        <div id=\"frSky\" hidden><svg id=\"frSkySvg\" viewBox=\"0 0 440 300\" role=\"img\" aria-label=\"The sky from the city you picked. Drag to look around.\"></svg><div id=\"frStampTxt\"></div><div class=\"frhint\">Drag the sky to look around.</div></div>\n        <div class=\"frow\"><button id=\"frPlay\">\u25b6 Play</button><input type=\"range\" id=\"frTime\" min=\"0\" max=\"24\" step=\"0.05\" value=\"0\" aria-label=\"Turn Earth (hours)\"><span id=\"frClock\"></span></div>\n        <div class=\"frow\"><button id=\"frZones\" class=\"tg\">Time-of-day slices</button><button id=\"frTags\" class=\"tg\">Time labels</button><button id=\"frStamp\" class=\"tg\">Time \u2192 Sun</button><button id=\"frSplit\" class=\"tg\">Sky beside the globe</button><button id=\"frOne\" class=\"tg\">One city</button></div>\n      </div>\n      <div id=\"tourMsg\"></div>\n      <div id=\"tourBtns\"><button id=\"tourBack\">\u2190 Back</button><button id=\"tourNext\">Next \u2192</button><button id=\"tourZoom\" hidden></button><button id=\"tourSkip\">Skip the tour</button></div>\n    </div>\n    <div id=\"rv\" hidden><div class=\"sayrow\"><div id=\"rvBody\"></div><button class=\"say\" id=\"sayRv\"></button></div></div>\n    <div id=\"lookRow\" hidden><button id=\"lookBack\">\u2190 Look back</button></div>\n    <div id=\"lookBar\" hidden><div class=\"sayrow\"><div id=\"lookSay\"></div><button class=\"say\" id=\"sayLook\"></button></div>\n      <div id=\"lookBtns\"><button id=\"lookPrev\">\u2190 Earlier</button><button id=\"lookNext\">Later \u2192</button><button id=\"lookMiss\" hidden>Next mistake \u2192</button><button id=\"lookDone\">Back to my question</button></div></div>\n    <div class=\"sayrow\" id=\"introRow\"><p id=\"intro\"></p><button class=\"say\" id=\"sayIntro\"></button></div>\n    <div id=\"qcount\"></div>\n    <div class=\"sayrow\" id=\"qrow\"><div id=\"qtext\"></div><button class=\"say\" id=\"sayQ\"></button></div>\n    <div id=\"ansRow\" hidden><span class=\"dhint\">Drag one into the box:</span><div id=\"ansSlot\" class=\"dslot\" aria-label=\"Drop your answer here\"></div></div>\n    <div id=\"choices\"></div>\n    <button id=\"check\" hidden disabled>Check my answer</button>\n    <div id=\"ppNav\" hidden><button id=\"ppPrev\">\u2190 Back</button><button id=\"ppNext\">Next \u2192</button><button id=\"ppScr\" hidden>Back to the scramble</button></div>\n    <div class=\"sayrow\" id=\"fbrow\"><div id=\"feedback\"></div><button class=\"say\" id=\"sayFb\" hidden></button></div>\n    <div id=\"sky\"></div>\n    <button id=\"next\" hidden>Next question \u2192</button>\n    <div id=\"score\"></div>\n    <div id=\"saved\" hidden></div>\n  </section>\n</main>\n<div id=\"key\"></div>\n<div id=\"lookPop\" hidden><div class=\"card\"><div class=\"sayrow\"><div><h2>Look at your mistakes</h2><p id=\"lookPopText\"></p></div><button class=\"say\" id=\"sayPop\"></button></div>\n  <button class=\"go\" id=\"lookPopGo\">Look at them \u2192</button> <button class=\"go\" id=\"lookPopLater\">Later</button></div></div>\n<div id=\"fbPop\" hidden role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"fbTitle\"><div class=\"card\">\n  <h2 id=\"fbTitle\">Report a problem</h2>\n  <div id=\"fbForm\">\n    <p style=\"margin:0\">What's the problem? Pick one.</p>\n    <button class=\"fbKind\" data-k=\"unclear\">\ud83d\ude15 Something is unclear or confusing</button>\n    <button class=\"fbKind\" data-k=\"error\">\u26a0\ufe0f Something on the site is wrong (an error)</button>\n    <label for=\"fbNote\">Tell us more if you want (you can skip this):</label>\n    <textarea id=\"fbNote\" rows=\"3\" maxlength=\"500\"></textarea>\n    <p class=\"small\">Your teacher will see what you write and which screen you were on.</p>\n    <p id=\"fbMsg\"></p>\n    <button class=\"go\" id=\"fbSend\" disabled>Send</button> <button class=\"go alt\" id=\"fbCancel\">Cancel</button>\n  </div>\n  <div id=\"fbDone\" hidden><p style=\"margin:0\">Thanks! Your teacher will see this.</p><button class=\"go\" id=\"fbOk\">Close</button></div>\n</div></div>\n<div id=\"introDim\" hidden></div>\n<div id=\"introCard\" hidden>\n  <div id=\"introCount\"></div>\n  <div class=\"sayrow\"><div id=\"introTitle\"></div><button class=\"say\" id=\"sayIntroTour\"></button></div>\n  <p id=\"introText\"></p>\n  <div id=\"introBtns\"><button id=\"introBack\">\u2190 Back</button><button id=\"introNext\">Next \u2192</button><a id=\"introVocab\" target=\"_top\" hidden>Start today's vocab \u2192</a><button id=\"introSkip\">Skip</button></div>\n</div>\n\n\n   <!-- Unit 1's solid / liquid / gas simulation (2026-12-15) -->   <!-- Unit 1's water simulation (bundled into practical-app.js by publish.sh) -->\n   <!-- Unit 2's gas flame (2026-12-23; bundled the same way) -->");
})();

(function () {
"use strict";
const rad = Math.PI / 180, W = 900, H = 580, SVGNS = "http://www.w3.org/2000/svg";

// ---------- random numbers (seeded, so a picture can be shown again) ----------
let rng = Math.random;
function mulberry32(a) { const f = mulberry32raw(a); for (let i = 0; i < 4; i++) f(); return f; }   // warm up: nearby seeds start too alike
function mulberry32raw(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = (a, b) => a + (b - a) * rng();
const pick = arr => arr[Math.floor(rng() * arr.length)];
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const mod = (x, m) => ((x % m) + m) % m;

// ---------- geometry ----------
// World frame: X points at the Sun, Z is north, Y is east at the point under the Sun.
// A city's "al" is its angle east of the noon line, so its clock time is 12 + al/15 hours.
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function pos(lat, al) { const p = lat * rad, a = al * rad; return [Math.cos(p) * Math.cos(a), Math.cos(p) * Math.sin(a), Math.sin(p)]; }
function northV(lat, al) { const p = lat * rad, a = al * rad; return [-Math.sin(p) * Math.cos(a), -Math.sin(p) * Math.sin(a), Math.cos(p)]; }
function eastV(lat, al) { const a = al * rad; return [-Math.sin(a), Math.cos(a), 0]; }
function norm2(v) { const m = Math.hypot(v[0], v[1]); return m ? [v[0] / m, v[1] / m] : [0, 0]; }
function ang2(a, b) { a = norm2(a); b = norm2(b); return Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / rad; }
const sinAlt = c => Math.cos(c.lat * rad) * Math.cos(c.al * rad);      // equinox: how high the Sun is

// Camera: azimuth a (degrees from the Sun direction, toward east) and elevation e (90 = above the North Pole).
// a > 0 puts the Sun on the left of the picture, a < 0 on the right.
function makeCam(aDeg, eDeg, roll) {   // roll (degrees, optional): the picture turned so the globe's axis leans, top to the right (Target 5's tilted globe)
  const a = aDeg * rad, e = eDeg * rad;
  const C = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
  let U = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)], R = cross(U, C);
  if (roll) { const c = Math.cos(roll * rad), s = Math.sin(roll * rad), R0 = R; R = R0.map((x, i) => c * x + s * U[i]); U = U.map((x, i) => c * x - s * R0[i]); }
  return { C, U, R, a: aDeg, e: eDeg, roll: roll || 0 };
}
function mkScene(cam, hasSun, opts) {
  opts = opts || {};
  const R = opts.R || 215, cy = opts.cy !== undefined ? opts.cy : 290;   // opts.cy: Lesson 2's small globes sit anywhere on the orbit
  const sunLeft = opts.sunLeft !== undefined ? opts.sunLeft : cam.R[0] < 0;   // which side the layout was built for
  const cx = opts.cx !== undefined ? opts.cx : (!hasSun ? 450 : (sunLeft ? 370 : 530));
  const P = v => ({ x: cx + R * dot(v, cam.R), y: cy - R * dot(v, cam.U), z: dot(v, cam.C) });
  const D = v => [dot(v, cam.R), -dot(v, cam.U)];
  const lon0 = rnd(0, 30);   // always drawn, so seeded pictures stay the same
  const sv = D([1, 0, 0]);
  return { cam, hasSun, R, cx, cy, P, D, s2: norm2(sv), sunSide: Math.hypot(sv[0], sv[1]), sunLeft, lon0: opts.lon0 !== undefined ? opts.lon0 : lon0 };
}
function rescene(sc, a, e) { return mkScene(makeCam(a, e, sc.cam.roll), sc.hasSun, { R: sc.R, cx: sc.cx, lon0: sc.lon0, sunLeft: sc.sunLeft }); }
const ARM_PX = 38;
function cityG(sc, c, armPx) {
  const q = sc.P(pos(c.lat, c.al)), deg = (armPx || ARM_PX) / sc.R / rad;
  const g = Object.assign(q, { n2: sc.D(northV(c.lat, c.al)), e2: sc.D(eastV(c.lat, c.al)), arm: {}, dir: {}, lab: {} });
  for (const k of ["N", "S", "E", "W"]) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const f = deg * i / 8; let lat = c.lat, al = c.al;
      if (k === "N") lat += f; else if (k === "S") lat -= f;
      else al += (k === "E" ? 1 : -1) * f / Math.cos(c.lat * rad);
      pts.push(sc.P(pos(lat, al)));
    }
    const end = pts[8], prev = pts[7], t = norm2([end.x - prev.x, end.y - prev.y]);
    g.arm[k] = pts; g.dir[k] = norm2([end.x - q.x, end.y - q.y]);
    g.lab[k] = [end.x + t[0] * 13, end.y + t[1] * 13 + 6];
  }
  return g;
}
function compassOK(g) {
  if (g.z < 0.2) return false;
  for (const k in g.arm) { const e = g.arm[k][8]; if (e.z < 0.05 || Math.hypot(e.x - g.x, e.y - g.y) < 14) return false; }
  const nl = Math.hypot(g.n2[0], g.n2[1]), el = Math.hypot(g.e2[0], g.e2[1]);
  if (nl < 0.3 || el < 0.3) return false;
  const a = ang2(g.n2, g.e2); return a > 50 && a < 130;
}
function armsOf(g) { return g.dir; }   // the direction each drawn arm heads off in
function spotPath(c, upto) {   // internal check only (not drawn): points on the globe from city c toward where the Sun is overhead
  const p = pos(c.lat, c.al), X = [1, 0, 0], O = Math.acos(Math.max(-1, Math.min(1, p[0])));
  if (O < 1e-6) return [p];
  const n = 40, end = upto === undefined ? O : Math.min(O, upto), out = [];
  for (let i = 0; i <= n; i++) { const t = end * i / n, a = Math.sin(O - t) / Math.sin(O), b = Math.sin(t) / Math.sin(O);
    out.push([a * p[0] + b * X[0], a * p[1] + b * X[1], a * p[2] + b * X[2]]); }
  return out;
}
// The four arms plus the four gaps between them (NE = halfway between the N and E arms, and so on).
function arms8(g) { const d = g.dir, b = (p, q) => norm2([d[p][0] + d[q][0], d[p][1] + d[q][1]]);
  return { N: d.N, NE: b("N", "E"), E: d.E, SE: b("S", "E"), S: d.S, SW: b("S", "W"), W: d.W, NW: b("N", "W") }; }
// For a Sun-direction question, the surface line from the city toward the overhead-Sun point has to leave along the right arm (or gap) in the
// picture, by a clear margin. The line is drawn on the surface, like the arms, so this holds from any camera angle.
function sunArmOK(sc, g, want, c) {
  const pts = spotPath(c, ARM_PX / sc.R), q = sc.P(pts[pts.length - 1]), v = [q.x - g.x, q.y - g.y];
  const d = Object.entries(arms8(g)).map(([k, a]) => [k, ang2(a, v)]).sort((x, y) => x[1] - y[1]);
  return d[0][0] === want && d[1][1] - d[0][1] >= 10;
}
function spacedOK(gs, minD) {
  for (let i = 0; i < gs.length; i++) for (let j = i + 1; j < gs.length; j++)
    if (Math.hypot(gs[i].x - gs[j].x, gs[i].y - gs[j].y) < minD) return false;
  return true;
}
const inView = (x, y, m) => x > m && x < W - m && y > m && y < H - m;

// ---------- time of day ----------
const CATS = ["sunrise", "morning", "noon", "afternoon", "sunset", "night"];
const SCALE = [["Sunrise", "5–7 AM"], ["Morning", "7–11 AM"], ["Around noon", "11 AM–1 PM"], ["Afternoon", "1–5 PM"], ["Sunset", "5–7 PM"], ["Night", "7 PM–5 AM"]];
const HOURS = { sunrise: [6, 6], morning: [9, 10.33], noon: [11.75, 12.25], afternoon: [13.67, 15], sunset: [18, 18], night: [21, 27] };
const catAl = cat => (rnd(HOURS[cat][0], HOURS[cat][1]) - 12) * 15;
const CAT_PHRASE = { sunrise: "at sunrise", morning: "in the morning", noon: "around noon", afternoon: "in the afternoon", sunset: "at sunset", night: "in the night" };
const DIR8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const DIR_WORD = { N: "north", NE: "northeast", E: "east", SE: "southeast", S: "south", SW: "southwest", W: "west", NW: "northwest" };
// The Sun's compass direction from a city at the equinox (same formula as the Sun Tracker), or null if it isn't clearly one of the 8.
function sunDir8(c) {
  const H = c.al * rad, az = mod(Math.atan2(-Math.sin(H), -Math.sin(c.lat * rad) * Math.cos(H)) / rad, 360);
  const k = Math.round(az / 45) % 8;
  return Math.abs(mod(az - k * 45 + 180, 360) - 180) <= 12 ? DIR8[k] : null;
}
function sunNear(c) {   // free mode (2026-12-09): the Sun's direction at any time: one of the 8, or between two of them (sunDir8 only names clear cases)
  const H = c.al * rad, az = mod(Math.atan2(-Math.sin(H), -Math.sin(c.lat * rad) * Math.cos(H)) / rad, 360), k = Math.round(az / 45) % 8, off = mod(az - k * 45 + 180, 360) - 180;
  if (Math.abs(off) <= 12) return { say: `the Sun is in the ${DIR_WORD[DIR8[k]]} (${DIR8[k]})`, tag: "Sun " + DIR8[k] };
  let [a, b] = [k, (k + (off > 0 ? 1 : 7)) % 8].sort((x, y) => x - y); if (a === 0 && b === 7) [a, b] = [7, 0];
  return { say: `the Sun is between ${DIR_WORD[DIR8[a]]} and ${DIR_WORD[DIR8[b]]} (${DIR8[a]}–${DIR8[b]})`, tag: `Sun ${DIR8[a]}–${DIR8[b]}` };
}
function timeReason(cat, L) {
  return {
    sunrise: `City ${L} is right on the edge between night and day, and Earth's spin is carrying it <i>into</i> the day. That's sunrise.`,
    sunset: `City ${L} is right on the edge between day and night, and Earth's spin is carrying it <i>into</i> the night. That's sunset.`,
    noon: `City ${L} is in the middle of the day side, facing the Sun most directly. That's around noon.`,
    morning: `City ${L} is in daylight, but it hasn't reached the middle of the day side yet. Earth's spin is carrying it toward noon, so it's morning.`,
    afternoon: `City ${L} is in daylight and has already passed the middle of the day side. Earth's spin is carrying it toward sunset, so it's afternoon.`,
    night: `City ${L} is on the dark side, away from the Sun. It's night.`
  }[cat];
}
const TIME_HINT = "Follow the spin arrow. Is the city coming into the day, in the middle of the day, heading into the night, or in the dark?";
function sunDirReason(cat, dir, L, compass) {
  if (cat === "night") return `City ${L} is on the night side, so the Sun is not out.`;
  const when = { sunrise: "At sunrise the Sun is due east.", noon: "Around noon the Sun is due south (for cities north of the equator).", sunset: "At sunset the Sun is due west.",
    morning: `In the morning the Sun is in the eastern part of the sky, and (north of the equator) it's also toward the south: <b>${DIR_WORD[dir]}</b>.`,
    afternoon: `In the afternoon the Sun is in the western part of the sky, and (north of the equator) it's also toward the south: <b>${DIR_WORD[dir]}</b>.` }[cat];
  if (!compass) return when;
  const where = dir.length === 1 ? `its <b>${dir}</b> arm` : `the gap between its <b>${dir[0]}</b> and <b>${dir[1]}</b> arms`;
  return `${when} On city ${L}'s compass, that's ${where}.`;
}
const sunHint = (c, compass) => c.cat === "night" ? `Is city ${c.letter} on the day side or the night side?`
  : compass ? `Find city ${c.letter}'s compass. Which arm, or which gap between two arms, points toward the Sun?`
  : `First work out the time of day in city ${c.letter}. Where is the Sun at that time of day?`;
const DIR_CHOICES = DIR8.map(d => [d]).concat([["The Sun is not out"]]);
const sunAns = c => c.cat === "night" ? 8 : DIR8.indexOf(sunDir8(c));
// Target 8. Level 1 = sunrise, noon, sunset (E, S, W); level 2 = the diagonals and night.
// Tags: the mirror direction (E for W, SE for SW) = spin; with a compass drawn, the Sun's side read off the screen = screen.
function sunQ(c, compass, extra, sc) {
  const q = { text: `From ${bold(c.letter)}, which direction is the Sun?`, choices: DIR_CHOICES, grid: true, answer: sunAns(c),
    hint: sunHint(c, compass), reason: sunDirReason(c.cat, sunDir8(c), c.letter, compass) + (extra || ""), focus: c };
  const dir = c.cat === "night" ? null : sunDir8(c), ideas = [];
  if (dir && MIRROR[c.cat] && DMIRROR[dir]) ideas.push([DIR8.indexOf(DMIRROR[dir]), "spin"]);
  if (dir && compass && sc) ideas.push([DIR8.indexOf(screenDir(sc.s2)), "screen"]);
  return tg(q, 8, ["sunrise", "noon", "sunset"].includes(c.cat) ? 1 : 2, "Sun direction", ideas);
}

// ---------- drawing ----------
function el(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function text(parent, x, y, s, attrs) { const t = el("text", Object.assign({ x, y }, attrs || {}), parent); t.textContent = s; return t; }
let COMPASS_ON = true;   // the "Compasses" button: on = a compass on every city you can see, off = none (Adam, 2026-11-24)
const HALO = { "paint-order": "stroke", stroke: "#fff", "stroke-width": 5, "stroke-linejoin": "round" };
function curve(pts) { let d = "", pen = false;
  for (const p of pts) { if (p.z >= -0.001) { d += (pen ? "L" : "M") + p.x.toFixed(1) + "," + p.y.toFixed(1); pen = true; } else pen = false; }
  return d; }
function latPts(sc, lat, a0, a1) { const out = []; a0 = a0 === undefined ? 0 : a0; a1 = a1 === undefined ? 360 : a1;
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 2)); for (let i = 0; i <= n; i++) out.push(sc.P(pos(lat, a0 + (a1 - a0) * i / n))); return out; }
function lonPts(sc, al, l0, l1) { const out = []; l0 = l0 === undefined ? -90 : l0; l1 = l1 === undefined ? 90 : l1;
  const n = Math.max(2, Math.ceil(Math.abs(l1 - l0) / 2)); for (let i = 0; i <= n; i++) out.push(sc.P(pos(l0 + (l1 - l0) * i / n, al))); return out; }

function defs(svg) {
  const d = el("defs", {}, svg);
  const mk = (id, col, size) => el("marker", { id, viewBox: "0 0 10 10", refX: 7, refY: 5, markerWidth: size, markerHeight: size, orient: "auto-start-reverse" }, d)
    .appendChild(el("path", { d: "M0,0 L10,5 L0,10 z", fill: col }));
  mk("ahSun", "#E07B10", 4); mk("ahN", "#d7263d", 4.5); mk("ahSpin", "#7B3FA0", 4); mk("ahRay", "#1F3B57", 4);
}

// The night side: the visible half of the day/night circle, closed along the globe's edge on the dark side.
function nightPath(sc) {
  const { cam, cx, cy, R } = sc, pts = [];
  const tau = Math.atan2(cam.C[2], cam.C[1]);
  for (let i = 0; i <= 90; i++) { const t = tau - Math.PI / 2 + Math.PI * i / 90; const p = sc.P([0, Math.cos(t), Math.sin(t)]); pts.push([p.x, p.y]); }
  const ang = q => Math.atan2(-(q[1] - cy), q[0] - cx);
  const b1 = ang(pts[0]), b2 = ang(pts[pts.length - 1]);
  let delta = mod(b1 - b2, 2 * Math.PI), dir = 1;
  const mid = b2 + delta / 2;
  if (Math.cos(mid) * cam.R[0] + Math.sin(mid) * cam.U[0] > 0) { dir = -1; delta = 2 * Math.PI - delta; }
  for (let i = 1; i <= 72; i++) { const b = b2 + dir * delta * i / 72; pts.push([cx + R * Math.cos(b), cy - R * Math.sin(b)]); }
  return "M" + pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L") + "Z";
}

function drawSun(svg, sc) {
  const { cx, cy, R, s2 } = sc;
  if (sc.sunSide < 0.3) {     // looking almost along the sunlight
    const front = sc.cam.C[0] > 0;
    text(svg, W / 2, 30, front ? "The Sun is behind you, shining onto this side of Earth" : "The Sun is behind Earth, shining on the far side",
      Object.assign({ "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "#9a7400" }, HALO));
    return;
  }
  // The Sun is huge and far away: draw it as a giant disk mostly off the edge of the picture, so only a slice shows
  // along the side the light comes from (Adam, 2026-11-24: a small icon read as "the Sun is over there, by the spot").
  const tx = s2[0] > 1e-6 ? (W - cx) / s2[0] : s2[0] < -1e-6 ? -cx / s2[0] : Infinity;
  const ty = s2[1] > 1e-6 ? (H - cy) / s2[1] : s2[1] < -1e-6 ? -cy / s2[1] : Infinity;
  const tB = Math.min(tx, ty) - 48, Rs = 1600;
  const ex = cx + s2[0] * tB, ey = cy + s2[1] * tB, scx = ex + s2[0] * Rs, scy = ey + s2[1] * Rs;
  const g = el("g", {}, svg);
  el("circle", { cx: scx, cy: scy, r: Rs + 16, fill: "#FFD23F", "fill-opacity": 0.3 }, g);
  el("circle", { cx: scx, cy: scy, r: Rs, fill: "#FFD23F", stroke: "#E0A800", "stroke-width": 4 }, g);
  const vert = Math.abs(s2[0]) > Math.abs(s2[1]);   // slice runs up and down the side, or across the top/bottom
  const lx = Math.max(24, Math.min(W - 24, ex + s2[0] * 26)), ly = Math.max(24, Math.min(H - 24, ey + s2[1] * 26));   // keep the label on screen
  text(g, lx, ly + 7, "Sun", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: "#8a6400",
    transform: vert ? `rotate(${s2[0] > 0 ? 90 : -90} ${lx} ${ly})` : "" });
}
// Parallel sunlight: one arrow lands where the Sun is straight overhead, and one lands north, east, south and west of that (Adam, 2026-11-24).
function sunArrows(svg, sc) {
  const { cx, cy, R } = sc, d = 35 * rad, c = Math.cos(d), s = Math.sin(d);
  for (const p of [[1, 0, 0], [c, 0, s], [c, s, 0], [c, 0, -s], [c, -s, 0]]) {
    const end = sc.P(p);
    if (end.z < -0.01) continue;                       // on the far side of the globe
    const st = sc.P([p[0] + 0.75, p[1], p[2]]);
    let sx = st.x, sy = st.y;
    const dx = sx - end.x, dy = sy - end.y, len = Math.hypot(dx, dy);
    if (len < 25) continue;                            // looking almost straight down the beam
    if (len > 70) { sx = end.x + dx / len * 70; sy = end.y + dy / len * 70; }   // short: light landing here
    else if (Math.hypot(sx - cx, sy - cy) > R + 62) {       // start just outside the globe, like the kit's sunlight arrows
      let lo = 0, hi = 1;
      for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; (Math.hypot(end.x + dx * m - cx, end.y + dy * m - cy) > R + 62 ? hi = m : lo = m); }
      sx = end.x + dx * lo; sy = end.y + dy * lo;
    }
    const back = 6;
    const ex = end.x + dx / len * back, ey = end.y + dy / len * back;
    el("line", { x1: sx, y1: sy, x2: ex, y2: ey, stroke: "#fff", "stroke-width": 7, "stroke-opacity": 0.7 }, svg);
    el("line", { x1: sx, y1: sy, x2: ex, y2: ey, stroke: "#F28C28", "stroke-width": 4, "marker-end": "url(#ahSun)" }, svg);
  }
}
// How direct the sunlight is: a warm glow, strongest where the Sun is straight overhead, fading to the night edge.
let shadeMemo = { key: "", url: "" };   // the glow only depends on the camera, so reuse it (the spin animation redraws often)
function shadeImage(sc) {
  const key = sc.cam.C.map(v => v.toFixed(5)).join() + "," + sc.cam.U.map(v => v.toFixed(5)).join() + "," + sc.R;
  if (shadeMemo.key === key) return shadeMemo.url;
  shadeMemo = { key, url: shadeImage0(sc) }; return shadeMemo.url;
}
function shadeImage0(sc) {
  const { cam, R } = sc, n = Math.round(2 * R), cv = document.createElement("canvas"); cv.width = cv.height = n;
  const ctx = cv.getContext("2d"), img = ctx.createImageData(n, n), d = img.data;
  for (let j = 0; j < n; j++) { const y = 1 - 2 * (j + 0.5) / n;
    for (let i = 0; i < n; i++) { const x = 2 * (i + 0.5) / n - 1, r2 = x * x + y * y; if (r2 >= 1) continue;
      const z = Math.sqrt(1 - r2), s = x * cam.R[0] + y * cam.U[0] + z * cam.C[0];
      if (s <= 0) continue;
      const k = (j * n + i) * 4; d[k] = 255; d[k + 1] = 196; d[k + 2] = 50; d[k + 3] = Math.round(255 * 0.8 * s * s * s); } }
  ctx.putImageData(img, 0, 0); return cv.toDataURL();
}
function beamTo(svg, sc, g) {   // one beam of sunlight to one city, parallel to all the others
  const { cx, cy, R, s2 } = sc;
  const t = R + 62 - ((g.x - cx) * s2[0] + (g.y - cy) * s2[1]);
  const sx = g.x + s2[0] * t, sy = g.y + s2[1] * t, ex = g.x + s2[0] * 12, ey = g.y + s2[1] * 12;
  el("line", { x1: sx, y1: sy, x2: ex, y2: ey, stroke: "#fff", "stroke-width": 8, "stroke-opacity": 0.8 }, svg);
  el("line", { x1: sx, y1: sy, x2: ex, y2: ey, stroke: "#F28C28", "stroke-width": 4, "marker-end": "url(#ahSun)" }, svg);
}
function spinGeom(sc, lat) {
  const az = Math.atan2(sc.cam.C[1], sc.cam.C[0]) / rad;
  const pts = latPts(sc, lat, az - 80, az + 80).filter(p => p.z > 0.02);
  const m = sc.P(pos(lat - 9, az)), o = sc.P(pos(lat, az));
  const v = norm2([m.x - o.x, m.y - o.y]);
  return { pts, label: [m.x + v[0] * 14, m.y + v[1] * 14 + 6] };
}
function spinArrow(svg, sc, lat) {
  const { pts, label } = spinGeom(sc, lat);
  if (pts.length < 4) return;
  el("path", { d: curve(pts), fill: "none", stroke: "#fff", "stroke-width": 8 }, svg);
  el("path", { d: curve(pts), fill: "none", stroke: "#7B3FA0", "stroke-width": 4, "marker-end": "url(#ahSpin)" }, svg);   // kit rotation purple
  text(svg, label[0], label[1], "Earth spins this way", Object.assign({ "text-anchor": "middle", "font-size": 15, "font-weight": 600, fill: "#7B3FA0" }, HALO));
}
// Cities must stay clear of the North Pole label and of the spin arrow and its label.
function clearOK(sc, gs, spinLat) {
  const np = sc.P([0, 0, 1]);
  for (const g of gs) {
    if (np.z > 0.05 && Math.abs(g.x - np.x) < 75 && g.y - np.y > -45 && g.y - np.y < 30) return false;
    if (spinLat === undefined) continue;
    const { pts, label } = spinGeom(sc, spinLat);
    if (Math.abs(g.x - label[0]) < 105 && Math.abs(g.y - label[1] + 5) < 32) return false;
    if (pts.some(p => Math.hypot(p.x - g.x, p.y - g.y) < 40)) return false;
  }
  return true;
}
function drawCompass(svg, g) {
  const grp = el("g", {}, svg);
  for (const k of ["S", "E", "W", "N"]) {
    const d = curve(g.arm[k].map(p => ({ x: p.x, y: p.y, z: 1 })));
    el("path", { d, fill: "none", stroke: "#fff", "stroke-width": 8, "stroke-linecap": "round" }, grp);
    el("path", Object.assign({ d, fill: "none", stroke: k === "N" ? "#d7263d" : "#222", "stroke-width": k === "N" ? 4 : 3, "stroke-linecap": "round" },
      k === "N" ? { "marker-end": "url(#ahN)" } : {}), grp);
    text(grp, g.lab[k][0], g.lab[k][1], k, Object.assign({ "text-anchor": "middle", "font-size": Math.hypot(g.arm[k][8].x - g.x, g.arm[k][8].y - g.y) > 26 ? 19 : 15, "font-weight": 700, fill: k === "N" ? "#d7263d" : "#222" }, HALO));
  }
}
function bubbleAt(sc, g, withCompass, L) {
  let off;
  if (withCompass) { const A = armsOf(g); off = norm2([A.S[0] + A.W[0], A.S[1] + A.W[1]]); off = [off[0] * (L + 14), off[1] * (L + 14)]; }
  else if (sc.hasSun) { off = norm2([-sc.s2[0], -sc.s2[1] - 0.9]); off = [off[0] * 26, off[1] * 26]; }
  else off = [20, -20];
  return [g.x + off[0], g.y + off[1]];
}
// Nothing drawn for one city (its letter, its compass letters) may sit on another city's dot or letter.
function marksOK(sc, cs, gs, L) {
  L = L || 32;
  const marks = cs.map((c, i) => {
    const g = gs[i], pts = [bubbleAt(sc, g, c.compass, L)];
    if (c.compass) for (const k in g.lab) pts.push([g.lab[k][0], g.lab[k][1] - 6]);
    return { dot: [g.x, g.y], pts };
  });
  for (let i = 0; i < marks.length; i++) for (let j = 0; j < marks.length; j++) {
    if (i === j) continue;
    for (const p of marks[i].pts) {
      if (Math.hypot(p[0] - marks[j].dot[0], p[1] - marks[j].dot[1]) < 26) return false;
      if (Math.hypot(p[0] - marks[j].pts[0][0], p[1] - marks[j].pts[0][1]) < 32) return false;
    }
  }
  return true;
}
// A city on the far side: no dot or compass, just a small arrowhead at the edge pointing toward it,
// and its letter in a dashed circle, so students know to turn the globe (Adam, 2026-11-24).
function drawBehind(svg, sc, g, letter) {
  const { cx, cy, R } = sc;
  let v = [g.x - cx, g.y - cy]; v = Math.hypot(v[0], v[1]) < 4 ? [0, -1] : norm2(v);
  const pp = [-v[1], v[0]], at = k => [cx + v[0] * (R + k), cy + v[1] * (R + k)];
  const b = at(6), tip = at(22);
  el("polygon", { points: [[tip[0], tip[1]], [b[0] + pp[0] * 9, b[1] + pp[1] * 9], [b[0] - pp[0] * 9, b[1] - pp[1] * 9]].map(q => q.map(n => n.toFixed(1)).join(",")).join(" "),
    fill: "#d7263d", "fill-opacity": 0.75, stroke: "#fff", "stroke-width": 2 }, svg);
  let [bx, by] = at(42); bx = Math.max(18, Math.min(W - 18, bx)); by = Math.max(18, Math.min(H - 18, by));
  el("circle", { cx: bx, cy: by, r: 14, fill: "#fff", stroke: "#666", "stroke-width": 2, "stroke-dasharray": "4 3" }, svg);
  text(svg, bx, by + 6, letter, { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "#666" });
}
function drawCity(svg, sc, g, letter, withCompass, L) {
  L = L || 32;
  if (withCompass) drawCompass(svg, g);
  el("circle", { cx: g.x, cy: g.y, r: 7, fill: "#d7263d", stroke: "#fff", "stroke-width": 2.5 }, svg);
  if (letter == null) return;   // the target pictures (2026-12-05) have cities with no letter
  const [bx, by] = bubbleAt(sc, g, withCompass, L);
  if (letter.length > 1) el("rect", { x: bx - letter.length * 6.5 - 8, y: by - 15, width: letter.length * 13 + 16, height: 30, rx: 15, fill: "#fff", stroke: "#222", "stroke-width": 2.5 }, svg);
  else el("circle", { cx: bx, cy: by, r: 15, fill: "#fff", stroke: "#222", "stroke-width": 2.5 }, svg);
  text(svg, bx, by + 7, letter, { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: "#222" });
}

// With compasses on, shrink a city's compass when another city is close, so they don't overlap.
function cityGs(sc, pic) {
  const front = g => g.z > 0.02, gs = pic.cities.map(c => cityG(sc, c));
  const gd = gs.map((g, i) => {
    if (!COMPASS_ON || !front(g)) return g;
    let near = Infinity; gs.forEach((h, j) => { if (j !== i && front(h)) near = Math.min(near, Math.hypot(g.x - h.x, g.y - h.y)); });
    return cityG(sc, pic.cities[i], Math.max(18, Math.min(ARM_PX, near * 0.36)));
  });
  return { gs, gd };
}
// ---------- continents (the "Continents" button; Adam, 2026-11-24) ----------
// Coastlines from Natural Earth 1:110m land (public domain), simplified to whole degrees; small islands left out.
// Each picture turns the map by its own amount (picture number x 137.5 degrees), so cities land on varied places.
// Shapes are clipped where they go over the edge of the globe, and the cut follows the globe's outline.
let LAND_ON = false;
const LAND = "-60,-80 -60,-81 -66,-81 -60,-80|-45,-78 -43,-80 -50,-81 -54,-80 -49,-78 -45,-78|-68,-71 -69,-72 -71,-73 -75,-72 -74,-71 -72,-71 -72,-70 -70,-69 -68,-71|-59,-64 -62,-65 -62,-66 -66,-68 -62,-71 -61,-74 -71,-77 -77,-77 -74,-78 -78,-78 -78,-79 -58,-83 -29,-80 -30,-79 -36,-79 -35,-78 -18,-75 -16,-74 -16,-74 -15,-73 -7,-71 0,-72 8,-70 11,-71 13,-70 27,-70 34,-69 39,-70 55,-66 61,-68 69,-68 70,-69 68,-70 69,-71 68,-72 70,-72 74,-70 88,-66 90,-67 100,-67 103,-66 106,-67 114,-66 117,-67 133,-66 135,-65 137,-67 145,-67 149,-68 171,-71 171,-72 169,-74 164,-76 165,-78 167,-79 162,-79 160,-81 169,-84 180,-85 180,-90 -180,-90 -180,-85 -179,-84 -170,-84 -158,-85 -143,-85 -154,-84 -153,-82 -157,-81 -146,-80 -155,-79 -158,-78 -158,-77 -151,-77 -146,-76 -146,-75 -145,-75 -114,-74 -112,-75 -101,-75 -104,-73 -75,-74 -67,-72 -69,-70 -68,-67 -63,-65 -58,-63 -59,-64|-68,-54 -65,-55 -68,-56 -73,-54 -75,-53 -71,-54 -69,-53 -68,-54|145,-41 148,-41 148,-43 146,-44 145,-41 145,-41|173,-41 174,-41 173,-44 168,-47 167,-46 167,-45 173,-41|175,-36 177,-38 179,-38 175,-41 174,-40 175,-37 173,-35 175,-36|50,-14 50,-16 47,-25 44,-25 43,-21 44,-16 48,-15 49,-12 50,-14|144,-14 145,-15 146,-19 149,-20 153,-26 153,-32 149,-38 146,-39 145,-38 144,-39 141,-38 138,-36 138,-34 137,-35 138,-33 136,-35 134,-33 131,-31 117,-35 115,-34 116,-32 115,-29 113,-26 114,-26 113,-24 114,-22 114,-23 121,-20 126,-14 130,-15 131,-13 133,-12 132,-11 136,-12 136,-15 140,-18 142,-11 144,-14|109,-7 111,-6 116,-8 111,-8 105,-7 106,-6 109,-7|134,-1 135,-3 138,-2 145,-4 151,-10 148,-10 145,-8 143,-9 138,-8 139,-7 138,-5 134,-4 133,-4 132,-3 134,-2 131,-1 134,-1|125,1 124,0 120,0 121,-1 123,-1 122,-2 123,-5 121,-5 121,-3 120,-6 119,-5 119,-3 120,1 125,1|106,-6 103,-4 95,5 97,5 104,0 103,-1 106,-3 106,-6|118,2 119,1 118,1 116,-4 115,-4 110,-3 109,0 110,2 110,2 117,7 119,5 117,3 118,2|126,8 125,6 124,8 123,7 122,7 122,8 125,9 125,10 126,8|81,6 80,7 80,10 81,9 82,8 81,6|121,19 123,17 122,14 124,14 124,13 123,13 120,15 121,19|-73,20 -68,19 -71,18 -74,18 -72,19 -73,20 -73,20|-80,23 -74,20 -78,20 -77,20 -79,22 -82,23 -85,22 -82,23 -80,23|141,37 140,35 136,33 135,35 131,34 132,33 131,31 129,33 133,35 136,36 137,37 139,38 140,41 141,41 142,40 141,37|144,44 145,44 146,43 140,42 142,46 144,44|-56,51 -57,50 -53,49 -53,47 -54,48 -55,47 -59,48 -57,51 -56,52 -56,51|144,51 145,49 143,49 143,48 144,46 142,46 142,50 142,54 144,51|-7,52 -10,52 -10,54 -8,55 -6,55 -7,52|-3,59 -4,58 -2,58 -3,56 2,53 1,51 -6,50 -3,51 -5,52 -3,54 -6,55 -6,57 -5,59 -3,59|-85,66 -80,64 -83,64 -87,64 -85,66|-15,66 -14,65 -19,63 -23,64 -22,64 -24,65 -22,65 -24,66 -24,66 -15,66|-175,67 -170,66 -173,65 -173,64 -176,65 -179,66 -180,65 -180,69 -175,67|-91,69 -91,68 -89,69 -87,67 -86,70 -83,70 -81,69 -81,68 -86,67 -87,65 -93,62 -95,59 -93,59 -92,57 -82,55 -82,53 -80,51 -79,53 -80,55 -77,57 -79,59 -77,60 -78,62 -74,62 -70,61 -69,59 -68,58 -65,60 -62,56 -57,55 -56,52 -60,50 -66,50 -71,47 -65,49 -64,49 -65,48 -64,46 -62,46 -61,47 -60,46 -65,44 -66,44 -64,45 -67,45 -71,43 -70,42 -74,41 -72,41 -74,41 -75,39 -76,39 -76,37 -76,39 -77,38 -76,36 -81,31 -80,25 -84,30 -89,30 -90,29 -94,30 -97,28 -98,22 -96,19 -94,18 -92,19 -90,21 -87,22 -89,16 -83,15 -84,11 -81,9 -80,10 -77,9 -75,11 -72,12 -72,9 -70,12 -68,11 -62,11 -62,10 -57,6 -54,6 -51,4 -50,2 -50,0 -45,-2 -45,-3 -40,-3 -36,-5 -35,-7 -39,-13 -41,-22 -48,-25 -49,-29 -54,-34 -56,-35 -58,-34 -57,-37 -59,-39 -62,-39 -63,-41 -65,-41 -63,-43 -67,-46 -68,-46 -66,-47 -69,-51 -68,-52 -71,-54 -75,-52 -76,-49 -74,-47 -76,-47 -74,-44 -73,-44 -73,-42 -74,-43 -74,-37 -71,-32 -70,-20 -71,-17 -76,-15 -80,-7 -81,-6 -80,-3 -81,-2 -81,-1 -77,4 -78,8 -80,9 -81,7 -86,10 -87,13 -104,18 -105,20 -106,23 -114,32 -115,32 -115,30 -109,23 -110,23 -112,25 -112,26 -115,28 -114,29 -117,33 -121,35 -124,40 -125,48 -123,47 -123,49 -127,51 -128,52 -134,58 -147,61 -152,59 -151,61 -158,56 -165,54 -158,58 -157,59 -162,59 -162,60 -166,62 -165,63 -161,64 -162,64 -161,65 -165,64 -168,66 -162,66 -167,68 -157,71 -137,69 -128,70 -109,67 -108,68 -109,68 -108,69 -106,69 -101,68 -98,69 -96,68 -96,67 -94,69 -96,70 -95,72 -91,69|-114,73 -110,73 -108,72 -108,73 -105,73 -104,71 -101,70 -103,70 -102,69 -107,69 -116,69 -117,70 -112,70 -118,71 -116,71 -119,72 -114,73|-87,73 -86,73 -82,74 -81,72 -78,73 -72,72 -68,70 -67,69 -69,69 -62,67 -64,65 -68,66 -65,63 -65,63 -69,64 -66,62 -75,65 -79,65 -74,65 -73,68 -79,70 -89,70 -90,72 -88,74 -86,74 -87,73|-100,74 -97,73 -98,73 -97,73 -97,72 -98,71 -102,73 -100,73 -102,73 -100,74|-93,73 -95,72 -95,74 -91,74 -93,73|-120,71 -123,71 -126,72 -124,74 -125,74 -122,74 -116,73 -120,71|145,76 139,75 137,75 139,76 145,76|-98,77 -98,75 -101,76 -103,76 -98,77|-108,76 -106,76 -106,75 -116,75 -118,75 -115,76 -109,75 -110,76 -108,76|58,71 54,71 51,72 56,75 61,76 69,77 58,74 55,72 58,71|-95,77 -89,76 -81,76 -80,75 -80,75 -92,75 -94,76 -97,77 -95,77|-116,78 -117,77 -123,76 -116,78|107,77 114,76 109,74 123,73 123,74 127,74 131,71 132,72 140,71 139,72 140,73 159,71 161,69 168,70 170,69 171,69 170,70 179,69 180,69 180,65 177,65 179,63 174,62 170,60 164,60 162,58 163,58 162,55 157,51 156,57 164,61 164,63 160,61 159,62 157,61 154,60 155,59 142,59 135,55 140,54 141,52 138,46 135,43 132,43 128,40 129,37 129,35 126,34 126,37 127,37 125,38 125,40 121,39 122,41 118,39 119,37 122,37 119,35 122,32 122,28 116,23 111,21 110,20 109,22 106,20 109,13 109,12 105,9 105,10 100,13 99,9 103,6 104,1 101,3 100,6 98,8 99,11 97,17 94,16 94,18 91,23 87,21 86,20 80,16 80,10 78,8 74,16 73,21 70,21 66,25 57,26 56,27 55,26 52,28 50,30 48,30 51,25 52,26 52,24 54,24 56,26 57,24 60,22 55,17 43,13 43,17 35,28 35,30 34,28 32,30 37,22 37,19 43,12 43,12 45,10 51,12 51,9 47,3 40,-3 39,-6 41,-15 35,-20 35,-24 33,-26 32,-29 28,-33 20,-35 18,-34 14,-22 12,-17 14,-11 12,-5 9,-1 9,4 9,5 6,4 4,6 -2,5 -9,5 -17,12 -18,15 -16,18 -17,22 -14,26 -10,30 -9,33 -6,36 -2,35 1,37 10,37 11,37 10,34 19,30 22,33 29,31 34,31 36,37 28,37 26,39 34,42 38,41 42,42 37,45 39,47 35,46 36,45 34,44 32,45 33,46 31,47 28,43 29,41 23,40 24,38 23,38 22,36 19,40 20,42 13,46 13,44 18,40 17,40 16,38 15,40 9,44 3,43 3,42 1,41 0,39 -2,37 -5,36 -9,37 -9,43 -1,44 -1,46 -5,49 -2,49 -2,50 1,50 5,53 8,54 9,57 11,58 11,56 10,55 11,54 20,54 21,55 22,57 24,57 24,58 23,59 29,60 23,60 21,61 22,63 25,65 22,66 18,63 17,61 19,60 17,59 16,56 13,55 10,59 8,58 6,59 5,62 15,68 25,71 28,71 31,70 30,70 31,70 40,68 41,67 40,66 33,67 35,66 35,64 37,64 37,65 40,65 42,66 44,66 45,67 43,69 46,68 47,68 46,67 46,67 54,69 60,68 61,69 61,70 69,68 69,69 67,69 67,71 69,73 73,73 72,71 74,68 71,66 72,66 75,68 74,70 74,71 73,71 75,73 76,71 76,72 78,72 82,72 81,74 87,74 86,74 87,75 101,76 104,78 107,77|105,78 99,78 102,79 105,78|18,80 22,79 19,79 17,77 13,78 10,80 18,80|25,80 27,80 26,80 18,80 25,80|100,79 91,80 96,81 100,80 100,79|-87,80 -86,79 -91,78 -96,80 -97,80 -95,81 -92,81 -87,80|-68,83 -62,82 -77,79 -75,79 -80,77 -78,77 -89,76 -88,77 -88,78 -85,78 -88,78 -85,79 -87,80 -82,80 -88,81 -92,82 -68,83|-27,84 -21,83 -31,82 -12,81 -20,80 -18,80 -20,79 -18,77 -22,77 -20,76 -20,75 -21,75 -19,74 -24,73 -22,72 -25,72 -22,71 -26,71 -26,70 -22,70 -40,65 -43,63 -43,60 -46,61 -49,61 -54,66 -54,67 -51,70 -55,70 -54,71 -51,71 -56,72 -55,73 -57,75 -61,76 -69,76 -71,77 -67,77 -73,78 -66,79 -68,80 -60,82 -45,82 -47,83 -43,83 -27,84";
let LAND_V = null;   // built the first time continents are drawn
const landRings = () => LAND_V || (LAND_V = LAND.split("|").map(r => {   // unit vectors, with no gap wider than 2 degrees so edges stay on the sphere
  const pts = r.split(" ").map(q => q.split(",").map(Number)).map(([lo, la]) => pos(la, lo)), out = [];
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], n = Math.ceil(Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) / rad / 2);
    for (let k = 0; k < n; k++) out.push(norm3([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n])); });
  return out;
}));
function drawLand(svg, sc, shift) {
  const c = Math.cos(shift * rad), s = Math.sin(shift * rad);
  let d = "";
  for (const ring of landRings()) d += ringPath(sc, ring.map(v => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]));
  if (d) el("path", { d, fill: "#cfe0b0", stroke: "#93b06c", "stroke-width": 1.2, "stroke-linejoin": "round" }, svg);
}
// One closed ring of points on the globe (no gap wider than about 2 degrees) -> an SVG path of its front side, cut along the globe's edge.
function ringPath(sc, vs) {
  const C = sc.cam.C, out = [];
  const limbAng = v => Math.atan2(-dot(v, sc.cam.U), dot(v, sc.cam.R));
  const limbPt = a => [sc.cx + sc.R * Math.cos(a), sc.cy + sc.R * Math.sin(a)];
  const arc = (a0, a1, out) => { let d = a1 - a0; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;   // the short way round
    const n = Math.ceil(Math.abs(d) / (3 * rad)); for (let k = 1; k < n; k++) out.push(limbPt(a0 + d * k / n)); };
  {
    let lastExit = null, firstEntry = null, firstIdx = -1;
    for (let i = 0; i < vs.length; i++) {
      const a = vs[i], b = vs[(i + 1) % vs.length], za = dot(a, C), zb = dot(b, C);
      if (za >= 0) { const q = sc.P(a); out.push([q.x, q.y]); }
      if ((za >= 0) !== (zb >= 0)) {   // this edge crosses the edge of the globe
        const t = za / (za - zb), m = norm3([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]), ang = limbAng(m);
        if (za >= 0) { out.push(limbPt(ang)); lastExit = ang; }
        else { if (lastExit !== null) arc(lastExit, ang, out); else if (firstEntry === null) { firstEntry = ang; firstIdx = out.length; }
          out.push(limbPt(ang)); lastExit = null; }
      }
    }
    if (!out.length) return "";
    if (lastExit !== null && firstEntry !== null) arc(lastExit, firstEntry, out);   // close the last cut back to the first
    return "M" + out.map(q => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L") + "Z";
  }
}
// sc + picture: { cities: [{lat, al, letter, compass, beam}], latLine, lonLine, paths: [[i, j, "lat"|"lon"]], spin, arrows, insets, compassL }
function drawGlobe(svg, sc, pic) {
  defs(svg);
  const { cx, cy, R } = sc;
  if (sc.hasSun) drawSun(svg, sc);
  const axle = (a, b) => { const p = sc.P(a), q = sc.P(b); el("line", { x1: p.x, y1: p.y, x2: q.x, y2: q.y, stroke: "#8a8f98", "stroke-width": 7, "stroke-linecap": "round" }, svg); };
  if (pic.axle) axle([0, 0, 1.22], [0, 0, -1.22]);   // a classroom globe's axle (Target 5's tilted globe); the globe covers the middle
  el("circle", { cx, cy, r: R, fill: "#d9ecf8" }, svg);
  if (LAND_ON) drawLand(svg, sc, pic.landShift || 0);
  if (sc.hasSun) el("image", { href: shadeImage(sc), x: cx - R, y: cy - R, width: 2 * R, height: 2 * R }, svg);
  const grat = el("g", { fill: "none", stroke: "#6f97b8", "stroke-width": 1.2, "stroke-opacity": 0.5 }, svg);
  for (const lat of [-60, -40, -20, 20, 40, 60, 80]) el("path", { d: curve(latPts(sc, lat)) }, grat);
  for (let k = 0; k < 12; k++) el("path", { d: curve(lonPts(sc, sc.lon0 + 30 * k, -80, 80)) }, grat);
  if (pic.hemiShade) hemiShade(svg, sc, pic.hemiShade);   // Lesson 10's tutorial: one hemisphere shaded
  el("path", { d: curve(latPts(sc, 0)), fill: "none", stroke: "#2f5f8a", "stroke-width": 2.5, "stroke-dasharray": "10 7" }, svg);
  if (pic.latLine !== undefined) el("path", { d: curve(latPts(sc, pic.latLine)), fill: "none", stroke: "#1F3B57", "stroke-width": 4 }, svg);
  if (pic.lonLine !== undefined) el("path", { d: curve(lonPts(sc, pic.lonLine)), fill: "none", stroke: "#1F3B57", "stroke-width": 4 }, svg);
  for (const [i, j, kind] of (pic.paths || [])) {
    const a = pic.cities[i], b = pic.cities[j];
    const pts = kind === "lat" ? latPts(sc, a.lat, a.al, b.al) : kind === "lon" ? lonPts(sc, a.al, a.lat, b.lat)
      : latPts(sc, a.lat, a.al, b.al).concat(lonPts(sc, b.al, a.lat, b.lat));   // diagonal: along the latitude line, then up or down the longitude line
    el("path", { d: curve(pts), fill: "none", stroke: "#555", "stroke-width": 2.5, "stroke-dasharray": "3 6", "stroke-linecap": "round" }, svg);
  }
  if (sc.hasSun) el("path", { d: nightPath(sc), fill: "#1d2a44", "fill-opacity": 0.5 }, svg);
  if (pic.zones && pic.zones.length) drawZones(svg, sc, pic.zones, pic.tags || pic.pop);   // the T4 reteach's time-of-day slices
  if (pic.zones && pic.zones.length && pic.lonLine !== undefined) el("path", { d: curve(lonPts(sc, pic.lonLine)), fill: "none", stroke: "#1F3B57", "stroke-width": 5 }, svg);   // the noon longitude, on top of its slice
  if (pic.rays) drawRays(svg, sc, pic);   // Target 5's reteach: the 8 directions as arrows across the globe (under the labels and cities)
  el("circle", { cx, cy, r: R, fill: "none", stroke: "#2f5f8a", "stroke-width": 3 }, svg);
  // equator label, at the lowest visible point of the equator
  const eqs = latPts(sc, 0).filter(p => p.z >= -0.001).sort((p, q) => q.y - p.y);
  if (eqs.length) text(svg, eqs[0].x, eqs[0].y - 10, "equator", Object.assign({ "text-anchor": "middle", "font-size": 15, fill: "#2f5f8a", "font-weight": 600 }, HALO));
  if (pic.latNums) drawLatNums(svg, sc);   // Lesson 10: the latitude lines numbered
  const np = sc.P([0, 0, 1]);
  if (pic.axle) for (const z of [1, -1]) if (sc.P([0, 0, z]).z > 0) axle([0, 0, z], [0, 0, 1.22 * z]);   // the axle's ends on the near side
  if (pic.poleTips) drawPoleTips(svg, sc);   // Lesson 10: both poles named at the ends of the axle
  else if (np.z > 0.05) {
    el("circle", { cx: np.x, cy: np.y, r: 6, fill: "#222" }, svg);
    if (pic.axle) text(svg, np.x - 14, np.y + 6, "North Pole", Object.assign({ "text-anchor": "end", "font-size": 16, "font-weight": 700, fill: "#222" }, HALO));   // beside the pole: the axle goes up through it
    else text(svg, np.x, np.y - 13, "North Pole", Object.assign({ "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: "#222" }, HALO));
  }
  if (pic.spin) spinArrow(svg, sc, pic.spinLat === undefined ? 66 : pic.spinLat);
  const { gs, gd } = cityGs(sc, pic);
  if (sc.hasSun && pic.arrows) sunArrows(svg, sc);
  const front = g => g.z > 0.02;
  const shown = (c) => !pic.focus || c === pic.focus;   // after the answer, only the city the question was about
  if (sc.sunSide >= 0.45) pic.cities.forEach((c, i) => { if (c.beam && front(gs[i]) && shown(c)) beamTo(svg, sc, gs[i]); });   // skip when looking along the sunlight
  const lab = c => pic.label && c.letter !== pic.label ? null : c.letter;   // the T4 reteach's city items: only the asked city's letter
  pic.cities.forEach((c, i) => { if (!shown(c)) return; front(gs[i]) ? drawCity(svg, sc, gd[i], lab(c), COMPASS_ON && (!pic.station || c.compass) && (!pic.rose || c.letter === pic.rose), pic.compassL) : lab(c) !== null && drawBehind(svg, sc, gs[i], c.letter); });
  if (pic.tags) pic.cities.forEach((c, i) => { if (front(gs[i]) && !(pic.stamp === true && c.letter === pic.pop)) zoneTag(svg, sc, gs[i], catOfAl(c.al)); });   // the stamp says it for the picked city
  if (pic.insets) drawInsets(svg, sc, pic.cities, pic.order);
}

// Small grid at each city: the same beam lands on more squares when it comes in at a lower angle.
function drawInsets(svg, sc, cities, order) {
  const rank = c => order ? order.indexOf(c.letter) : c.letter.charCodeAt(0);
  const x0 = sc.sunLeft ? 640 : 20, list = cities.slice().sort((a, b) => rank(a) - rank(b));
  text(svg, x0 + 120, 34, "The grid at each city", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "#222" });
  list.forEach((c, i) => {
    const y = 50 + i * 128, cell = 16, gx = x0 + 62, gy = y + 18;
    el("rect", { x: x0, y, width: 240, height: 116, rx: 10, fill: "#fff", stroke: "#bbb", "stroke-width": 2 }, svg);
    if (c.letter.length > 1) text(svg, x0 + 30, y + 64, c.letter, { "text-anchor": "middle", "font-size": 16, "font-weight": 700 });
    else { el("circle", { cx: x0 + 30, cy: y + 58, r: 15, fill: "#fff", stroke: "#222", "stroke-width": 2.5 }, svg);
      text(svg, x0 + 30, y + 65, c.letter, { "text-anchor": "middle", "font-size": 20, "font-weight": 700 }); }
    for (let r = 0; r < 5; r++) for (let k = 0; k < 10; k++)
      el("rect", { x: gx + k * cell, y: gy + r * cell, width: cell, height: cell, fill: "#fff", stroke: "#9ab", "stroke-width": 1 }, svg);
    if (sinAlt(c) <= 0.005) { text(svg, gx + 5 * cell, gy + 2.5 * cell + 6, "no sunlight", Object.assign({ "text-anchor": "middle", "font-size": 16, "font-weight": 600, fill: "#556" }, HALO)); return; }   // only during the tutorial's spin
    const s = Math.max(0.2, sinAlt(c));
    el("ellipse", { cx: gx + 5 * cell, cy: gy + 2.5 * cell, rx: Math.min(5 * cell, cell / s), ry: cell, fill: "#F28C28", "fill-opacity": (0.22 + 0.7 * s).toFixed(2), stroke: "#C46A12", "stroke-width": 2 }, svg);
  });
}

// Two flashlights on one sheet of grid paper: from above (the traced patches) and from the side (the angles).
// focus (optional): the flashlight a finished NYC question was about. Then only that flashlight shows, and the freed
// space holds NYC's sky and NYC's sunlight from the side, drawn like the flashlight, to compare (Adam, 2026-11-25).
let PP_NOTHUMB = false;   // the practice practical: no NYC sky to tap, as on the real practical
function drawFlash(svg, angles, focus, only) {   // only: a question about one flashlight, so the other is hidden (Adam, 2026-11-29)
  defs(svg);
  const one = focus ? focus - 1 : null;
  if (one === null && !PP_NOTHUMB) {
  // New York City's sky in the corner: tap it to open the sky explorer (Adam, 2026-11-25)
    { const g = el("g", { id: "nycThumb", style: "cursor:pointer", role: "button", "aria-label": "Open New York City's sky" }, svg);
    el("rect", { x: 34, y: 462, width: 404, height: 114, rx: 12, fill: "#FFFBEA", stroke: "#E0A800", "stroke-width": 2.5 }, g);
    const mini = el("svg", { x: 38, y: 466, width: 160, height: 108, viewBox: "0 0 440 300" }, g);
    paintSky(mini, { lat: 40.7, al: -30 }, { basis: camBasis(0, 24), title: "", sub: "", label: "", marks: [6, 8, 10, 12, 14, 16, 18], decl: 0 });
    text(g, 208, 504, "New York City's sky", { "font-size": 19, "font-weight": 700, fill: "#222" });
    text(g, 208, 530, "Tap to see how high the", { "font-size": 15, fill: "#555" });
    text(g, 208, 550, "Sun is at different times", { "font-size": 15, fill: "#555" });
    g.addEventListener("click", () => openSkyLab({ hour: 10 })); }
  }
  text(svg, 236, 40, "Looking down at the grid paper", { "text-anchor": "middle", "font-size": 19, "font-weight": 700 });
  const gx = 40, gy = 62, cell = 28, cols = 14, rows = one === null ? 14 : 7;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++)
    el("rect", { x: gx + k * cell, y: gy + r * cell, width: cell, height: cell, fill: "#fff", stroke: "#9ab", "stroke-width": 1 }, svg);
  el("rect", { x: gx, y: gy, width: cols * cell, height: rows * cell, fill: "none", stroke: "#567", "stroke-width": 2 }, svg);
  (one !== null ? [one] : only ? [only - 1] : [0, 1]).forEach((i, slot) => {
    const a = angles[i], s = Math.sin(a * rad), ycen = gy + (one === null ? (i === 0 ? 3.5 : 10.5) : 3.5) * cell, xcen = gx + 7.6 * cell;
    const patch = el("ellipse", { cx: xcen, cy: ycen, rx: cell / s, ry: cell, fill: "#F28C28", "fill-opacity": (a < LOW ? 0.12 : 0.22 + 0.7 * s).toFixed(2), stroke: "#C46A12", "stroke-width": 3, "stroke-dasharray": "7 4" }, svg);
    if (a < LOW) {   // 1 degree: the real ellipse (57 times as long as it is wide), cut off where the paper ends, with arrows: it keeps going
      el("rect", { x: gx, y: gy, width: cols * cell, height: rows * cell }, el("clipPath", { id: "paperClip" }, svg));
      patch.setAttribute("clip-path", "url(#paperClip)");
      for (const [x1, x2] of [[gx - 4, gx - 30], [gx + cols * cell + 4, gx + cols * cell + 30]])
        el("line", { class: "more", x1, y1: ycen, x2, y2: ycen, stroke: "#E07B10", "stroke-width": 5, "marker-end": "url(#ahSun)" }, svg);
      text(svg, xcen + 14, ycen + 6, "The light keeps going.", { class: "more", "text-anchor": "middle", "font-size": 17, "font-weight": 600, fill: "#8A4B0F" });
    }
    el("circle", { cx: gx + 1.1 * cell, cy: ycen, r: 17, fill: "#fff", stroke: "#222", "stroke-width": 2.5 }, svg);
    text(svg, gx + 1.1 * cell, ycen + 7, String(i + 1), { "text-anchor": "middle", "font-size": 21, "font-weight": 700 });
    flashSide(svg, a, i, (one === null ? i : slot) === 0 ? 20 : 305);   // a lone flashlight keeps its usual place
  });
  if (one !== null) {   // NYC's sky under the grid, and NYC's sunlight from the side under the flashlight
    const A = nycSun(angles[one]);
    const mini = el("svg", { x: 24, y: 268, width: 420, height: 286, viewBox: "0 0 440 300" }, svg);
    mini.setAttribute("class", "nycsky");
    ANS.twin = A.twin !== undefined;   // two times: both Suns show, with one beam at a time (button: ANS.pm; Adam, 2026-11-30)
    const pm = () => ANS.twin && ANS.pm;
    ANS.paint = () => paintSky(mini, { lat: 40.7, al: ((pm() ? A.twin : A.hour) - 12) * 15 }, { basis: camBasis(ANS.a, ANS.e), decl: 0, marks: [6, 8, 10, 12, 14, 16, 18],
      twin: pm() ? A.hour : A.twin, oneBeam: true, title: "New York City's sky", sub: A.sub, label: "NYC", patch: true, angle: true });
    dragSky(mini, ANS, () => { ANS.paint(); $("reset").hidden = false; });
    ANS.paint();
    el("rect", { x: 24, y: 268, width: 420, height: 286, rx: 10, fill: "none", stroke: "#ddd", "stroke-width": 1.5 }, svg);
    sunSide(svg, A.deg, 305, A.caption, A.when);
  }
}
// Below LOW degrees (only 1) the patch runs off the paper, and the side views are drawn another way: see lowSide.
const LOW = 5;
const angleAt = (a, top) => a < LOW ? [674, top + 258] : [770 - 74 * Math.cos(a * rad / 2), top + 232 - 66 * Math.sin(a * rad / 2)];   // the middle of a side view's angle label
function flashSide(svg, a, i, top) {   // one flashlight seen from the side
  if (a < LOW) return lowSide(svg, a, i, top);
  const s = Math.sin(a * rad);
  const paperY = top + 232, Px = 770, w = 20, Lb = 112;
  text(svg, 675, top + 22, `Flashlight ${i + 1}, from the side`, { "text-anchor": "middle", "font-size": 18, "font-weight": 700 });
  const d = [Math.cos(a * rad), Math.sin(a * rad)], perp = [-d[1], d[0]];
  const lx = Px - d[0] * Lb, ly = paperY - d[1] * Lb, hw = w / s;
  el("polygon", { points: [[lx + perp[0] * w, ly + perp[1] * w], [lx - perp[0] * w, ly - perp[1] * w], [Px + hw, paperY], [Px - hw, paperY]].map(p => p.map(v => v.toFixed(1)).join(",")).join(" "),
    fill: "#FFD27A", "fill-opacity": 0.75 }, svg);
  el("line", { x1: 480, y1: paperY, x2: 880, y2: paperY, stroke: "#567", "stroke-width": 5 }, svg);
  for (let x = 480; x <= 880; x += 20) el("line", { x1: x, y1: paperY, x2: x, y2: paperY + 8, stroke: "#567", "stroke-width": 1.5 }, svg);
  el("line", { x1: Px - hw, y1: paperY, x2: Px + hw, y2: paperY, stroke: "#E07B10", "stroke-width": 8 }, svg);
  text(svg, 500, paperY + 30, "grid paper", { "font-size": 15, fill: "#567" });
  const fg = el("g", { transform: `translate(${lx.toFixed(1)},${ly.toFixed(1)}) rotate(${a})` }, svg);
  el("rect", { x: -78, y: -17, width: 64, height: 34, rx: 6, fill: "#555" }, fg);
  el("polygon", { points: "-16,-17 0,-25 0,25 -16,17", fill: "#888" }, fg);
  const bx = lx - d[0] * 46 - perp[0] * 46, by = ly - d[1] * 46 - perp[1] * 46;   // beside the flashlight, on the side away from the paper
  el("circle", { cx: bx, cy: by, r: 16, fill: "#fff", stroke: "#222", "stroke-width": 2.5 }, svg);
  text(svg, bx, by + 7, String(i + 1), { "text-anchor": "middle", "font-size": 20, "font-weight": 700 });
  // angle between the paper and the beam
  const ar = 48, a0 = Math.PI, a1 = Math.PI + a * rad;   // screen angles: left along the paper, then up toward the flashlight
  const p0 = [Px + ar * Math.cos(a0), paperY + ar * Math.sin(a0)], p1 = [Px - ar * Math.cos(a * rad), paperY - ar * Math.sin(a * rad)];
  el("path", { d: `M${p0[0]},${p0[1]} A${ar},${ar} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`, fill: "none", stroke: "#222", "stroke-width": 2.5 }, svg);
  const [tx, ty] = angleAt(a, top);
  text(svg, tx, ty + 6, a + "°", Object.assign({ "text-anchor": "middle", "font-size": 20, "font-weight": 700 }, HALO));
}
// The 1-degree flashlight from the side. The same beam (same width), really tilted 1 degree. Its middle would not reach the
// paper for 24 more beam widths, so the flashlight lies just above the paper and the beam's bottom edge is what lands first.
// The lit paper starts there and runs off the right edge. The front rim is no wider than the beam, so it clears the paper.
function lowSide(svg, a, i, top) {
  const paperY = top + 232, paperTop = paperY - 2.5, w = 20, right = 880, lx = 566, t = Math.tan(a * rad);
  const ly = paperTop - 1.5 - w * Math.cos(a * rad), dx = w * Math.sin(a * rad), hit = lx - dx + 1.5 / t;
  text(svg, 675, top + 22, `Flashlight ${i + 1}, from the side`, { "text-anchor": "middle", "font-size": 18, "font-weight": 700 });
  el("polygon", { class: "beam", points: [[lx + dx, ly - w * Math.cos(a * rad)], [right, ly - w * Math.cos(a * rad) + (right - lx - dx) * t], [right, paperTop], [hit, paperTop], [lx - dx, paperTop - 1.5]]
    .map(p => p.map(v => v.toFixed(2)).join(",")).join(" "), fill: "#FFD27A", "fill-opacity": 0.75 }, svg);
  el("line", { x1: 480, y1: paperY, x2: right, y2: paperY, stroke: "#567", "stroke-width": 5 }, svg);
  for (let x = 480; x <= right; x += 20) el("line", { x1: x, y1: paperY, x2: x, y2: paperY + 8, stroke: "#567", "stroke-width": 1.5 }, svg);
  el("rect", { class: "lit", x: hit, y: paperTop, width: right - hit, height: 7, fill: "#FDE3C8", stroke: "#E07B10", "stroke-width": 1 }, svg);   // very pale: spread out
  el("line", { class: "more", x1: 800, y1: paperY - 22, x2: 892, y2: paperY - 22, stroke: "#E07B10", "stroke-width": 5, "marker-end": "url(#ahSun)" }, svg);
  text(svg, right, paperY - 56, "The light keeps going.", { class: "more", "text-anchor": "end", "font-size": 16, "font-weight": 600, fill: "#8A4B0F" });
  text(svg, 500, paperY + 30, "grid paper", { "font-size": 15, fill: "#567" });
  const fg = el("g", { class: "flashlight", transform: `translate(${lx},${ly.toFixed(2)}) rotate(${a})` }, svg);
  el("rect", { x: -78, y: -17, width: 64, height: 34, rx: 6, fill: "#555" }, fg);
  el("polygon", { points: `-16,-17 0,${-w} 0,${w} -16,17`, fill: "#888" }, fg);
  el("circle", { cx: 520, cy: ly - 46, r: 16, fill: "#fff", stroke: "#222", "stroke-width": 2.5 }, svg);
  text(svg, 520, ly - 39, String(i + 1), { "text-anchor": "middle", "font-size": 20, "font-weight": 700 });
  lowAngle(svg, hit, paperY + 5, angleAt(a, top), a + "°");
}
function lowAngle(svg, x, y, [tx, ty], label) {   // too thin for an arc: the angle goes under the ground, with a pointer to where a flashlight's light lands
  if (x !== null) el("line", { x1: x, y1: y + 14, x2: x, y2: y, stroke: "#222", "stroke-width": 2.5 }, svg);
  text(svg, tx, ty + 6, label, Object.assign({ "text-anchor": "middle", "font-size": 20, "font-weight": 700 }, HALO));
  text(svg, tx + 20, ty + 5, label === "0°" ? "flat" : "almost flat", { "font-size": 15, fill: "#555" });
}
// A low Sun (under LOW degrees) from the side: the Sun sits on the ground line, and its light comes in at its real angle.
function lowSun(svg, deg, x0, x1, gy, r) {
  const y1 = gy - 13, y0 = y1 - (x1 - x0) * Math.tan(deg * rad);
  el("line", { class: "ray", x1: x0, y1: y0, x2: x1, y2: y1, stroke: "#F28C28", "stroke-width": 5, "marker-end": "url(#ahSun)" }, svg);
  el("circle", { cx: x0, cy: gy - r - 4, r, fill: "#FFD23F", stroke: "#E0A800", "stroke-width": 3 }, svg);
}
// NYC's sunlight from the side, drawn like a flashlight side view (same ground line, arc and label), so the two compare directly.
function sunSide(svg, deg, top, caption, when) {
  const paperY = top + 232, Px = 770, L = 150, d = [Math.cos(deg * rad), Math.sin(deg * rad)];
  text(svg, 675, top + 22, caption, { "text-anchor": "middle", "font-size": 18, "font-weight": 700 });
  if (when) text(svg, 675, top + 44, when, { "text-anchor": "middle", "font-size": 16, "font-weight": 600, fill: "#9a7400" });
  el("line", { x1: 480, y1: paperY, x2: 880, y2: paperY, stroke: "#7A5230", "stroke-width": 5 }, svg);
  text(svg, 500, paperY + 30, "the ground in NYC", { "font-size": 15, fill: "#7A5230" });
  if (deg < LOW) { lowSun(svg, deg, 530, 820, paperY, 18); lowAngle(svg, null, 0, [694, top + 258], Math.round(deg) + "°"); return; }
  const sx = Px - d[0] * L, sy = paperY - d[1] * L;
  el("line", { x1: sx, y1: sy, x2: Px - d[0] * 8, y2: paperY - d[1] * 8, stroke: "#F28C28", "stroke-width": 6, "marker-end": "url(#ahSun)" }, svg);
  el("circle", { cx: sx, cy: sy, r: 18, fill: "#FFD23F", stroke: "#E0A800", "stroke-width": 3 }, svg);
  const ar = 48, p0 = [Px - ar, paperY], p1 = [Px - ar * d[0], paperY - ar * d[1]], mid = deg * rad / 2;
  el("path", { d: `M${p0[0]},${p0[1]} A${ar},${ar} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`, fill: "none", stroke: "#222", "stroke-width": 2.5 }, svg);
  text(svg, Px - (ar + 26) * Math.cos(mid), paperY - (ar + 18) * Math.sin(mid) + 6, Math.round(deg) + "°", Object.assign({ "text-anchor": "middle", "font-size": 20, "font-weight": 700 }, HALO));
}
// When NYC's equinox Sun is at a flashlight's angle: twice (morning and afternoon), only at noon (about 49°), or never.
function nycSun(a) {
  const top = sunHeight(40.7, 0, 12), never = a > top + 2;   // 50 counts as noon's 49
  const hour = a < top ? 12 - Math.acos(Math.sin(a * rad) / Math.cos(40.7 * rad)) / rad / 15 : 12, twin = !never && hour < 11.9 ? 24 - hour : undefined;
  const at = h => clockAt(h).replace(":00", "");   // 1 degree is about 5 minutes after sunrise and before sunset: shown as 6 AM and 6 PM (Adam, 2026-11-30: "close enough")
  return { a, top, never, hour, twin, deg: a < top ? a : top, edge: a < LOW,
    sub: twin ? `${at(hour)} and ${at(twin)}` : "Noon",
    caption: never ? "NYC's highest Sun, from the side" : "NYC's Sun, from the side",
    when: never ? "at noon: the highest it gets" : twin ? `${a < LOW ? "around" : "at"} ${at(hour)} and ${at(twin)}` : "at noon" };
}

// The Sun's path seen from one city: a sky dome over a ground circle (kit sky-dome colors), shown with the answer to
// connect the globe view and the sky view. The dome is seen from the same direction as the globe camera sees the city,
// with the same "up", so north and the Sun sit the same way in both pictures; dragging either one turns both (Adam, 2026-11-24).
// The camera is never allowed below 8 degrees over the city's horizon (when the city is near the globe's edge or behind it).
function skyBasis(c) {
  const cam = st.prob.view.cur.cam, u = pos(c.lat, c.al), n = northV(c.lat, c.al), e = eastV(c.lat, c.al);
  const loc = v => [dot(v, e), dot(v, n), dot(v, u)];   // into the city's frame: x = east, y = north, z = up
  let C = loc(cam.C); const lo = 8 * rad;
  if (C[2] < Math.sin(lo)) { const h = Math.hypot(C[0], C[1]), H = h > 1e-6 ? [C[0] / h, C[1] / h] : [0, 1];
    C = [H[0] * Math.cos(lo), H[1] * Math.cos(lo), Math.sin(lo)]; }
  let U = loc(cam.U); const d = dot(U, C); U = norm3([U[0] - d * C[0], U[1] - d * C[1], U[2] - d * C[2]]);
  return { C, Uv: U, Rv: cross(U, C) };
}
function drawSky(box, c) {
  let svg = box.querySelector("svg");
  if (!svg || svg.dataset.city !== c.letter + c.al) {
    box.innerHTML = "";
    svg = el("svg", { viewBox: "0 0 440 300", role: "img", "aria-label": "The Sun's path in the sky" }, box);
    svg.dataset.city = c.letter + c.al;
    dragTurns(svg, 440);   // dragging the sky turns the globe camera, and the sky follows it
    const hint = document.createElement("div"); hint.className = "skyhint"; hint.textContent = "Drag the globe or the sky to turn both."; box.appendChild(hint);
  }
  paintSky(svg, c);
}
// o (all optional): basis (camera; default = match the globe), title, sub, label (the city's letter; "" = none),
// decl (the Sun's declination in degrees: 0 = equinox), marks (clock hours to mark on the path), angle (draw the Sun's height in degrees),
// patch (NYC's skies only: a ground grid, the beam of sunlight and its patch; the arrow then runs down the middle of the beam),
// simple (Sunlight adds heat: only N, E, S and W, drawn on top, and "straight overhead" marked on the dome while the Sun is up, and no sunlight arrow from a Sun on the horizon)
function paintSky(svg, c, o) {
  o = o || {};
  const opt = o, lettersAt = o.patch || o.simple ? 1.24 : 1.14, onTop = [], taken = [];   // lettersAt: how far out the compass letters are; onTop: text NYC's skies draw last; taken: [x, y, half width] of labels the angle label has to stay off
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const w = 440, Dc = 3.2;   // perspective: the camera stands Dc dome-radii away
  // local frame: x = east, y = north, z = up. C points from the dome toward the camera (same as the globe camera's).
  const { C, Rv, Uv } = o.basis || skyBasis(c);
  const raw = v => { const r = [v[0] - C[0] * Dc, v[1] - C[1] * Dc, v[2] - C[2] * Dc], d = -dot(r, C);
    return [dot(r, Rv) / d, -dot(r, Uv) / d]; };
  // The dome tilts with the globe, so fit it to the box: sample the dome and the compass labels, then scale and center.
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const grow = v => { const q = raw(v); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); };
  for (let al = 0; al <= 90; al += 15) for (let az = 0; az < 360; az += 15) {
    const k = al ? 1 : lettersAt, A = az * rad, L = al * rad; grow([Math.sin(A) * Math.cos(L) * k, Math.cos(A) * Math.cos(L) * k, Math.sin(L)]); }
  const f = Math.min(390, (w - 50) / (x1 - x0), 236 / (y1 - y0));
  const cx = w / 2 - f * (x0 + x1) / 2, cy = 168 - f * (y0 + y1) / 2;   // box below the title strip: y 40 to 296
  if (o.geo) Object.assign(o.geo, { cx, cy, f });   // where the ground's center is and how big it is (the reteach zoom lands on it)
  const P = v => { const q = raw(v);
    return { x: cx + f * q[0], y: cy + f * q[1], z: dot(v, C) }; };
  const azalt = (az, alt) => [Math.sin(az) * Math.cos(alt), Math.cos(az) * Math.cos(alt), Math.sin(alt)];
  const ring = (alt, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(P(azalt(2 * Math.PI * i / n, alt))); return o; };
  const lat = (o.decl === undefined ? Math.max(3, c.lat) : c.lat) * rad, dl = (o.decl || 0) * rad, sunV = H => {
    const v = [-Math.cos(dl) * Math.sin(H), Math.cos(lat) * Math.sin(dl) - Math.sin(lat) * Math.cos(dl) * Math.cos(H),
      Math.sin(lat) * Math.sin(dl) + Math.cos(lat) * Math.cos(dl) * Math.cos(H)];
    return [v, Math.asin(Math.max(-1, Math.min(1, v[2])))];
  };
  const [nowV, nowAlt] = sunV(c.al * rad), up = nowAlt > -0.01;
  const pl = pts => pts.map(q => q.x.toFixed(1) + "," + q.y.toFixed(1)).join(" ");
  el("rect", { x: 0, y: 0, width: w, height: 300, fill: up ? "#ffffff" : "#e8ebf2" }, svg);
  // dome: drawn as guide arcs (E-overhead-W, N-overhead-S, and rings at 30 and 60 degrees up) over the ground circle
  const hz = ring(0, 120);
  el("polygon", { points: pl(hz), fill: "#efe6d8", stroke: "none" }, svg);   // ground
  const vert = az0 => { const o = []; for (let i = 0; i <= 90; i++) { const t = Math.PI * i / 90; o.push(P([Math.sin(az0) * Math.cos(t), Math.cos(az0) * Math.cos(t), Math.sin(t)])); } return o; };
  el("polyline", { points: pl(vert(Math.PI / 2)), fill: "none", stroke: "#8fb3cf", "stroke-width": 1.5 }, svg);   // E - overhead - W
  el("polyline", { points: pl(vert(0)), fill: "none", stroke: "#8fb3cf", "stroke-width": 1.5 }, svg);             // N - overhead - S
  for (const alt of [30, 60]) el("polyline", { points: pl(ring(alt * rad, 90)), fill: "none", stroke: "#8fb3cf", "stroke-width": 1, "stroke-dasharray": "3 4" }, svg);
  const suns = [c.al].concat(o.twin === undefined || o.oneBeam ? [] : [(o.twin - 12) * 15]).map(al => sunV(al * rad)[0]);
  if (o.patch) skyLight(svg, P, suns);
  if (!up) el("rect", { x: 0, y: 0, width: w, height: 300, fill: "#2b3a55", "fill-opacity": 0.12 }, svg);
  el("polyline", { points: pl(hz), fill: "none", stroke: "#7A5230", "stroke-width": 4 }, svg);
  // compass points on the ground
  ["N", "NE", "E", "SE", "S", "SW", "W", "NW"].forEach((k, i) => {
    if (opt.simple && k.length > 1) return;
    const q = P(azalt(i * Math.PI / 4, 0)), o = P([Math.sin(i * Math.PI / 4) * lettersAt, Math.cos(i * Math.PI / 4) * lettersAt, 0]);
    el("circle", { cx: q.x, cy: q.y, r: 3, fill: "#7A5230" }, svg);
    if (opt.patch) {   // NYC's skies: next to the stick figure, not behind it
      if (Math.abs(o.x - cx) < 24 && o.y > cy - 75 && o.y < cy + 10) o.x = cx + (P(nowV).x < cx - 1 ? 30 : -30);
      taken.push([o.x, o.y, 14]); }
    onTop.push(text(svg, o.x, o.y + 6, k, Object.assign({ "text-anchor": "middle", "font-size": k.length > 1 ? 14 : 18, "font-weight": 700, fill: k === "N" ? "#d7263d" : "#5a3d20" }, HALO)));
  });
  // the Sun's path: a little bolder on the near side of the dome than on the far side
  const path = []; for (let H = -180; H <= 180; H += 2) { const [v, a] = sunV(H * rad); path.push(Object.assign(P(v), { a })); }
  const near = [], far = []; path.forEach((q, i) => { if (i && q.a > -0.002 && path[i - 1].a > -0.002) (q.z >= 0 ? near : far).push([path[i - 1], q]); });
  far.forEach(([p0, p1]) => el("line", { x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, stroke: "#E0A800", "stroke-width": 3.5, "stroke-opacity": 0.85, "stroke-dasharray": "8 6" }, svg));
  near.forEach(([p0, p1]) => el("line", { x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, stroke: "#E0A800", "stroke-width": 4.5, "stroke-dasharray": "10 6" }, svg));
  // the city in the middle, with a stick figure standing there, facing south (Adam, 2026-11-24)
  const back = o.patch ? el("g", {}, svg) : null, layer = v => back && dot(v, C) < 0 ? back : svg;   // NYC's skies: a Sun on the far side goes behind the figure
  el("circle", { cx, cy, r: 7, fill: "#d7263d", stroke: "#fff", "stroke-width": 2.5 }, svg);
  { const h = 0.5, fig = (a, b) => { const p0 = P(a), p1 = P(b); el("line", { x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, stroke: "#222", "stroke-width": 3, "stroke-linecap": "round" }, svg); };
    fig([-0.08, 0, 0], [0, 0, h * 0.45]); fig([0.08, 0, 0], [0, 0, h * 0.45]);          // legs
    fig([0, 0, h * 0.45], [0, 0, h * 0.8]);                                             // body
    fig([-0.12, 0, h * 0.62], [0.12, 0, h * 0.62]);                                     // arms
    const hd = P([0, 0, h * 0.92]), hd2 = P([0, 0, h * 0.8]);
    el("circle", { cx: hd.x, cy: hd.y, r: Math.max(5, Math.abs(hd.y - hd2.y)), fill: "#fff", stroke: "#222", "stroke-width": 3 }, svg); }
  const label = o.label === undefined ? c.letter : o.label;
  if (label) { const wd = Math.max(26, label.length * 12 + 8), [lx, ly] = o.patch ? [cx - 40, cy + 20] : [cx - 22, cy + 5];   // off the patch
    el("rect", { x: lx - wd / 2, y: ly, width: wd, height: 26, rx: 13, fill: "#fff", stroke: "#222", "stroke-width": 2.5 }, svg);
    taken.push([lx, ly + 19, wd / 2]);
    text(svg, lx, ly + 19, label, { "text-anchor": "middle", "font-size": 17, "font-weight": 700 }); }
  for (const h of o.marks || []) {   // small Suns at chosen clock times (solar time), with the time
    const [v, a] = sunV((h - 12) * 15 * rad); if (a < 0.003 || Math.abs((h - 12) * 15 - c.al) < 0.5) continue;
    const q = P(v); el("circle", { cx: q.x, cy: q.y, r: 7, fill: "#FFE58A", stroke: "#E0A800", "stroke-width": 2 }, layer(v));
    const my = opt.patch && taken.some(([x, y, hw]) => Math.abs(q.x - x) < hw + 8 && Math.abs(q.y - 12 - y) < 18) ? q.y + 22 : q.y - 12;   // under its dot if a letter is in the way
    text(layer(v), q.x, my, `${h % 12 || 12}`, Object.assign({ "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: "#9a7400" }, HALO));
    taken.push([q.x, my, 10], [q.x, q.y + 5, 9]);
  }
  if (o.angle && nowAlt > HORIZON * rad) {   // the Sun's height: an arc from the ground up to the sunlight, with its degrees
    const az = Math.atan2(nowV[0], nowV[1]), g0 = P([0, 0, 0]), gr = P(azalt(az, 0));
    el("line", { x1: g0.x, y1: g0.y, x2: gr.x, y2: gr.y, stroke: "#5a3d20", "stroke-width": 2.5, "stroke-dasharray": "6 5" }, svg);
    const arcPts = []; for (let i = 0; i <= 24; i++) { const v = azalt(az, nowAlt * i / 24); arcPts.push(P([v[0] * 0.42, v[1] * 0.42, v[2] * 0.42])); }
    el("polyline", { class: "angleArc", points: pl(arcPts), fill: "none", stroke: "#222", "stroke-width": 3 }, svg);
    const sq = P(nowV); taken.push([cx, cy - 10, 12], [cx, cy - 32, 14], [cx, cy - 54, 14], [sq.x, sq.y + 5, 18], [sq.x, sq.y - 10, 18]);
    const spots = [];   // beside the arc if it fits there; otherwise the nearest clear place (a low Sun's goes above the beam)
    for (const up2 of nowAlt < 10 * rad ? [20 * rad, 30 * rad] : [nowAlt / 2, nowAlt / 4]) for (const r of [0.62, 0.5, 0.75])
      for (const dx of [0, 38, -38]) { const v = azalt(az, up2), p = P([v[0] * r, v[1] * r, v[2] * r]); spots.push({ x: p.x + dx, y: p.y }); }
    const lq = spots.find(p => taken.every(([x, y, hw]) => Math.abs(p.x - x) > hw + 20 || Math.abs(p.y + 7 - y) > 20)) || spots[1];
    onTop.push(text(svg, lq.x, lq.y + 7, Math.round(nowAlt / rad) + "°", Object.assign({ "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: "#222" }, HALO)));
  }
  if (up) {
    const q = P(nowV);
    // sunlight arrow from the Sun to the figure: shows the angle the light comes in at (Adam, 2026-11-24)
    defs(svg);
    // aimed at the figure's head; with a low Sun the end comes down toward the ground, so the arrow always slopes down from the Sun
    // (Adam, 2026-12-09: at sunrise and sunset "the arrow is rising"). A Sun 30° or more up: unchanged.
    const tip = v => o.patch ? P([v[0] * 0.14, v[1] * 0.14, v[2] * 0.14]) : P([v[0] * 0.12, v[1] * 0.12, v[2] * 0.12 + 0.12 * Math.max(0, Math.min(1, v[2] / 0.5))]), t = tip(nowV);
    if (!o.simple || nowAlt > HORIZON * rad) {   // simple: no arrow at 6:00, to match its "no sunlight in"
    el("line", { x1: q.x, y1: q.y, x2: t.x, y2: t.y, stroke: "#fff", "stroke-width": 8, "stroke-opacity": 0.8 }, layer(nowV));
    el("line", { x1: q.x, y1: q.y, x2: t.x, y2: t.y, stroke: "#F28C28", "stroke-width": 4.5, "marker-end": "url(#ahSun)" }, layer(nowV)); }
    el("circle", { cx: q.x, cy: q.y, r: 15, fill: "#FFD23F", stroke: "#E0A800", "stroke-width": 3 }, layer(nowV));
    if (o.twin !== undefined) {   // the same height later in the day
      const [tv, ta] = sunV((o.twin - 12) * 15 * rad);
      if (ta > 0 && o.oneBeam) { const q2 = P(tv);   // the other time's Sun: no beam, patch or arrow
        el("circle", { class: "otherSun", cx: q2.x, cy: q2.y, r: 15, fill: "#FFF0B3", stroke: "#E0A800", "stroke-width": 3, "stroke-dasharray": "5 4" }, layer(tv)); }
      else if (ta > 0) { const q2 = P(tv), t2 = tip(tv);
        el("line", { x1: q2.x, y1: q2.y, x2: t2.x, y2: t2.y, stroke: "#fff", "stroke-width": 8, "stroke-opacity": 0.8 }, layer(tv));
        el("line", { x1: q2.x, y1: q2.y, x2: t2.x, y2: t2.y, stroke: "#F28C28", "stroke-width": 4.5, "marker-end": "url(#ahSun)" }, layer(tv));
        el("circle", { cx: q2.x, cy: q2.y, r: 15, fill: "#FFD23F", stroke: "#E0A800", "stroke-width": 3 }, layer(tv)); }
    }
  }
  else if (!o.quietNight) text(svg, cx, o.patch ? 44 : 60, "The Sun is below the horizon", Object.assign({ "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "#2b3a55" }, HALO));
  if (o.simple && up) {   // as on the Sun Tracker: the Sun never gets up to this point in NYC
    const z = P([0, 0, 1]); el("circle", { class: "overhead", cx: z.x, cy: z.y, r: 5, fill: "#2C7BC4" }, svg);
    text(svg, z.x, z.y - 13, "straight overhead", Object.assign({ "text-anchor": "middle", "font-size": 16, fill: "#1d5c93" }, HALO));
  }
  if (o.patch || o.simple) onTop.forEach(e => svg.appendChild(e));
  const title = o.title === undefined ? (c.skyName || `The sky from city ${c.letter}`) : o.title, sub = o.sub === undefined ? CAT_PHRASE[c.cat].replace(/^./, m => m.toUpperCase()) : o.sub;
  if (title) text(svg, 8, 22, title, { "font-size": 16, "font-weight": 700, fill: "#333" });
  if (sub) text(svg, w - 8, 22, sub, { "text-anchor": "end", "font-size": 16, "font-weight": 600, fill: "#9a7400" });
}
// ---------- the beam of sunlight and its patch on the ground (2026-11-30) ----------
// The same beam as "How direct? (3D)" in U3-One-Day-Animation.html: round, as wide as 2 grid squares (its area), with the
// same colors for how concentrated the light is. Nothing caps the patch's length: it is only cut where the drawing ends.
const HORIZON = 0.25;   // degrees. Nearer the horizon than this = "right at the horizon" everywhere (6 AM and 6 PM): light skims the ground, no beam or patch
const SKY_CELL = 0.2, beamR = cell => cell * Math.sqrt(2 / Math.PI);
const HEAT = [[0, "#FFF3C4"], [0.3, "#FFC20E"], [0.6, "#F28C28"], [1, "#D7263D"]];   // by sin(the light's angle): spread out to concentrated
function heat(k) {
  let i = 1; while (i < HEAT.length - 1 && k > HEAT[i][0]) i++;
  const [k0, c0] = HEAT[i - 1], [k1, c1] = HEAT[i], t = Math.min(1, Math.max(0, (k - k0) / (k1 - k0))), ch = (c, j) => parseInt(c.slice(1 + 2 * j, 3 + 2 * j), 16);
  return "rgb(" + [0, 1, 2].map(j => Math.round(ch(c0, j) + (ch(c1, j) - ch(c0, j)) * t)).join(",") + ")";
}
function hull(pts) {   // the outline around a set of points
  const s = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const h = []; list.forEach(p => { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); }); return h.slice(0, -1); };
  return half(s).concat(half(s.slice().reverse()));
}
// Where a round beam (radius R) lands on flat ground when its angle's sine is s: an ellipse R / s long and R wide (half
// sizes), as points [u, w]: u = along the light, centered on c, w = across. Points past lo(w)..hi(w) are moved to that
// edge and marked on: false, so the cut is never drawn as if it were the patch's own edge.
function lightPatch(R, s, c, lo, hi) {
  const at = t => ({ u: c + R / s * Math.cos(t), w: R * Math.sin(t) }), inside = q => q.u >= lo(q.w) && q.u <= hi(q.w), out = [];
  const N = 180, T = k => 2 * Math.PI * k / N;
  for (let k = 0; k < N; k++) {
    const q = at(T(k)), on = inside(q);
    out.push({ u: Math.max(lo(q.w), Math.min(hi(q.w), q.u)), w: q.w, on });
    if (on !== inside(at(T(k + 1)))) {   // the exact point where the ellipse meets the edge
      let a = T(k), b = T(k + 1); for (let j = 0; j < 40; j++) { const m = (a + b) / 2; if (inside(at(m)) === on) a = m; else b = m; }
      out.push(Object.assign(at(on ? a : b), { on: true }));
    }
  }
  return out;
}
// Draw a patch's fill and its own edge (p2 = [u, w] to a point on the screen)
const pathOf = (pts, p2) => "M" + pts.map(q => { const r = p2(q); return r.x.toFixed(3) + "," + r.y.toFixed(3); }).join("L") + "Z";
function patchEdge(svg, pts, p2) {
  let d = ""; pts.forEach((q, i) => { const n = pts[(i + 1) % pts.length]; if (q.on && n.on) { const a = p2(q), b = p2(n); d += `M${a.x.toFixed(2)},${a.y.toFixed(2)}L${b.x.toFixed(2)},${b.y.toFixed(2)}`; } });
  el("path", { class: "patchEdge", d, fill: "none", stroke: "#8A4B0F", "stroke-opacity": 0.8, "stroke-width": 2 }, svg);
}
function keepsGoing(svg, u, dir, p2, cell = SKY_CELL) {   // an arrowhead on the ground: the patch goes on past here
  el("path", { class: "more", d: "M" + [[-0.6, -0.75], [0.15, 0], [-0.6, 0.75]].map(([a, b]) => { const r = p2({ u: u + dir * a * cell, w: b * cell }); return r.x.toFixed(2) + "," + r.y.toFixed(2); }).join("L"),
    fill: "none", stroke: "#8A4B0F", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
}
// The sky's ground grid, then each Sun's patch and beam. Drawn under the Sun's path, the labels and the stick figure.
function skyLight(svg, P, suns) {
  const G = 0.97, R = beamR(SKY_CELL), E = w => Math.sqrt(Math.max(0, G * G - w * w)), disc = [];
  for (let i = 0; i < 90; i++) disc.push(P([G * Math.cos(i * 4 * rad), G * Math.sin(i * 4 * rad), 0]));
  el("polygon", { points: disc.map(q => q.x.toFixed(1) + "," + q.y.toFixed(1)).join(" "), fill: "#fff", "fill-opacity": 0.6 }, svg);
  const lights = suns.filter(v => v[2] > Math.sin(HORIZON * rad)).map(v => {
    const ch = Math.hypot(v[0], v[1]), ax = ch > 1e-9 ? [v[0] / ch, v[1] / ch] : [0, 1];   // along the ground, toward the Sun
    const at = (u, w, z) => P([ax[0] * u - ax[1] * w, ax[1] * u + ax[0] * w, z]);
    return { s: v[2], ch, at, p2: q => at(q.u, q.w, 0), pts: lightPatch(R, v[2], 0, w => -E(w), E) };
  });
  lights.forEach(L => {
    const pts = L.pts.map(L.p2);   // the beam: its patch, its round end at the Sun, and (low Sun) where its top edge leaves the drawing
    for (let i = 0; i < 72; i++) {
      const f = i * 5 * rad, w = R * Math.cos(f), b = R * Math.sin(f), u0 = -b * L.s, z0 = b * L.ch;   // this ray: [u0 + t * ch, w, z0 + t * s]
      if (z0 + L.s >= 0) pts.push(L.at(u0 + L.ch, w, z0 + L.s));
      if (-b / L.s < -E(w)) pts.push(L.at(-E(w), w, z0 + (-E(w) - u0) / L.ch * L.s));
    }
    el("polygon", { class: "beam", points: hull(pts.map(q => [q.x, q.y])).map(q => q[0].toFixed(2) + "," + q[1].toFixed(2)).join(" "),
      fill: "#FFC20E", "fill-opacity": 0.28, stroke: "#E0A800", "stroke-opacity": 0.7, "stroke-width": 1.5 }, svg);
  });
  lights.forEach(L => el("path", { class: "patch", d: pathOf(L.pts, L.p2), fill: heat(L.s) }, svg));   // over the beam, so its color matches the color bar
  for (let k = -4; k <= 4; k++) { const g = k * SKY_CELL, e = E(g);
    for (const [a, b] of [[[g, -e, 0], [g, e, 0]], [[-e, g, 0], [e, g, 0]]]) { const p = P(a), q = P(b);
      el("line", { x1: p.x, y1: p.y, x2: q.x, y2: q.y, stroke: "#7A5230", "stroke-opacity": 0.3, "stroke-width": 1 }, svg); } }
  lights.forEach(L => {
    patchEdge(svg, L.pts, L.p2);
    if (L.pts.some(q => !q.on)) [1, -1].forEach(dir => keepsGoing(svg, dir * 0.7, dir, L.p2));
  });
}
// ---------- the tutorial's one flashlight in 3D (Adam, 2026-11-30) ----------
// Same beam, patch and colors as NYC's sky, in grid squares (1 = one square). TILT = the angle showing, or null (every other step).
let TILT = null;
const TILTS = [90, 45, 30, 15, 1], TILT_BTN = i => ({ x: 175 + i * 112, y: 522, w: 100, h: 48 });
const TX = 8, TY = 3, TILT_BACK = 2.7;   // the grid reaches 8 squares left and right and 3 front and back; the flashlight is 2.7 squares long
// Where the flashlight is: lens = the middle of its front, v = from the paper back up the beam, c = where the beam's middle
// lands. Below LOW degrees it lies just above the grid, so the beam's middle lands far past the edge (nothing is shortened).
function tiltShape(a) {
  const R = beamR(1), v = [-Math.cos(a * rad), 0, Math.sin(a * rad)];
  const lens = a < LOW ? [-4.6, 0, R * Math.cos(a * rad) + 0.02] : [1 + 4.2 * v[0], 0, 4.2 * v[2]];
  return { R, v, lens, c: a < LOW ? lens[0] + lens[2] / Math.tan(a * rad) : 1 };
}
function drawTilt(svg, a) {
  const { R, v, lens, c } = tiltShape(a), B = camBasis(180, 24), P = q => { const k = 1120 / (24 - dot(q, B.C)); return { x: 450 + k * dot(q, B.Rv), y: 412 - k * dot(q, B.Uv) }; };   // looking straight at the side, so flat looks flat; perspective keeps it 3D
  const p2 = q => P([q.u, q.w, 0]), poly = (pts, at) => el("polygon", Object.assign({ points: pts.map(q => q.x.toFixed(2) + "," + q.y.toFixed(2)).join(" ") }, at), svg);
  const round = (d, r) => Array.from({ length: 48 }, (_, i) => { const t = i * 7.5 * rad, w = r * Math.cos(t), b = r * Math.sin(t);   // a circle d squares behind the lens
    return [lens[0] + v[0] * d + b * v[2], w, lens[2] + v[2] * d - b * v[0]]; });
  const shell = (pts, at) => poly(hull(pts.map(q => { const p = P(q); return [p.x, p.y]; })).map(([x, y]) => ({ x, y })), at);
  const n = timesLong(a), pts = lightPatch(R, v[2], c, () => -TX, () => TX), cut = pts.some(q => !q.on);
  text(svg, 24, 36, a === 90 ? "90°: straight down. This patch is the smallest." : `${a}°: the patch is ${n} times as long as at 90°.`, { "font-size": 21, "font-weight": 700 });
  if (cut) text(svg, 24, 64, "It runs off the grid and keeps going.", { class: "more", "font-size": 19, "font-weight": 600, fill: "#8A4B0F" });
  const bar = heatBar(v[2], "tiltGrad"); bar.removeAttribute("class"); for (const [key, val] of [["x", 590], ["y", 14], ["width", 290], ["height", 46]]) bar.setAttribute(key, val); svg.appendChild(bar);
  poly([[-TX, -TY], [TX, -TY], [TX, TY], [-TX, TY]].map(([u, w]) => p2({ u, w })), { class: "tiltGrid", fill: "#fff", stroke: "#567", "stroke-width": 2.5 });
  const beam = round(0, R).map(q => P(q)).concat(pts.map(p2));
  round(0, R).forEach(([x, y, z]) => { const end = z - (TX - x) * Math.tan(a * rad); if (a < 90 && end > 0) beam.push(P([TX, y, end])); });   // light that leaves the drawing still above the grid
  poly(hull(beam.map(q => [q.x, q.y])).map(([x, y]) => ({ x, y })), { class: "beam", fill: "#FFC20E", "fill-opacity": a < LOW ? 0.12 : 0.3, stroke: "#E0A800", "stroke-opacity": 0.7, "stroke-width": 1.5 });
  el("path", { class: "patch", d: pathOf(pts, p2), fill: heat(v[2]) }, svg);
  for (let i = -TX; i <= TX; i++) for (const [q, r] of [[{ u: i, w: -TY }, { u: i, w: TY }]].concat(Math.abs(i) <= TY ? [[{ u: -TX, w: i }, { u: TX, w: i }]] : [])) {
    const p = p2(q), t = p2(r); el("line", { x1: p.x, y1: p.y, x2: t.x, y2: t.y, stroke: "#567", "stroke-opacity": 0.45, "stroke-width": 1 }, svg); }
  patchEdge(svg, pts, p2);
  if (cut) keepsGoing(svg, TX - 0.5, 1, p2, 0.9);
  shell(round(0, R).concat(round(0.6, 0.62)), { fill: "#888" });
  shell(round(0.6, 0.62).concat(round(TILT_BACK, 0.62)), { fill: "#555" });
  if (dot(v, B.C) > 0) shell(round(TILT_BACK, 0.62), { fill: "#777" });
  if (a < LOW) { const q = P([-1.8, 0, 2.2]); text(svg, q.x, q.y, a + "°", Object.assign({ "text-anchor": "middle", "font-size": 26, "font-weight": 700 }, HALO)); text(svg, q.x + 26, q.y, "almost flat", { "font-size": 17, fill: "#555" }); }
  else {
    const arc = []; for (let i = 0; i <= 24; i++) { const t = a * i / 24 * rad; arc.push(P([c - 2.2 * Math.cos(t), 0, 2.2 * Math.sin(t)])); }
    el("polyline", { class: "angleArc", points: arc.map(q => q.x.toFixed(2) + "," + q.y.toFixed(2)).join(" "), fill: "none", stroke: "#222", "stroke-width": 3 }, svg);
    const g = P([c, 0, 0]), e = P([c - 3.2, 0, 0]), h = a * rad / 2, q = P([c - 2.9 * Math.cos(h), 0, 2.9 * Math.sin(h)]);
    el("line", { x1: g.x, y1: g.y, x2: e.x, y2: e.y, stroke: "#222", "stroke-width": 2, "stroke-dasharray": "6 5" }, svg);
    text(svg, q.x, q.y + 8, a + "°", Object.assign({ "text-anchor": "middle", "font-size": 26, "font-weight": 700 }, HALO));
  }
  TILTS.forEach((t, i) => { const b = TILT_BTN(i), g = el("g", { style: "cursor:pointer", role: "button", "aria-label": t + " degrees" }, svg);
    el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 12, fill: t === a ? "#1F8A9E" : "#fff", stroke: "#1F8A9E", "stroke-width": 3 }, g);
    text(g, b.x + b.w / 2, b.y + 32, t + "°", { "text-anchor": "middle", "font-size": 23, "font-weight": 700, fill: t === a ? "#fff" : "#1F8A9E" });
    g.addEventListener("click", () => { TILT = t; render(); }); });
}
// NYC's skies (the slider sky, and the one after an answer) have their own camera that students can drag (Adam, 2026-11-30):
// a = around the dome, e = how high, 5 degrees (nearly from the side, never below the horizon) to 85. Starts looking south.
const SKY_VIEW = { a: 0, e: 24 };
const turnSky = (cam, dx, dy) => ({ a: cam.a + dx * 0.5, e: Math.max(5, Math.min(85, cam.e + dy * 0.4)) });   // dx, dy = how far the finger moved
const ANS = { a: 0, e: 24, paint: null, pm: false, twin: false };   // the sky shown after an answer: its camera, and which beam shows (pm = afternoon)
function dragSky(svg, cam, paint) {   // mouse or touch
  let dr = null;
  svg.addEventListener("pointerdown", ev => { dr = { x: ev.clientX, y: ev.clientY, a: cam.a, e: cam.e }; try { svg.setPointerCapture(ev.pointerId); } catch (e) { } });
  // dragging right turns the near side of the dome to the right, with the finger (was backwards; Adam, 2026-11-25)
  svg.addEventListener("pointermove", ev => { if (!dr) return; Object.assign(cam, turnSky(dr, ev.clientX - dr.x, ev.clientY - dr.y)); paint(); });
  ["pointerup", "pointercancel"].forEach(n => svg.addEventListener(n, () => { dr = null; }));
}
function camBasis(aDeg, eDeg) {   // a sky camera of its own: a = walk around the dome (0 = north side, looking south), e = how high
  const A = aDeg * rad, E = eDeg * rad, C = [Math.sin(A) * Math.cos(E), Math.cos(A) * Math.cos(E), Math.sin(E)];
  const Rv = norm3(cross([0, 0, 1], C)); return { C, Rv, Uv: cross(C, Rv) };
}
const norm3 = v => { const m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; };

// ---------- question helpers ----------
// order (optional): show the letter buttons in the order the cities appear on the map; otherwise A, B, C…
function qLetter(text, letters, ans, hint, reason, order) {
  const ch = (order ? order.filter(l => letters.includes(l)) : letters.slice().sort()).map(l => [l]);
  return { text, choices: ch, answer: ch.findIndex(c => c[0] === ans), hint, reason };
}
const bold = L => `<b>city ${L}</b>`;

// ---------- targets and wrong ideas (2026-11-27) ----------
// Every question counts toward one U3 p. 3 target, at level 1 (the easier cases) or 2 (the trickier ones). The site only
// shows levels 1-2 (picking the answer); levels 3-4 (explaining it) come from CERs and tests (Adam, 2026-11-27).
// A wrong choice is tagged with an idea only when the picture shows which idea it is; other wrong choices are just wrong.
// Unit 1 targets (2026-12-15): ids 101-112, short names Claude's; "I can" lines word for word as Adam pasted them on 12/15
// (the U1 #8 list)
const U1_TARGETS = { 101: "Matter", 102: "Shape and volume", 103: "Solid vs. liquid", 104: "Gas vs. liquid volume", 105: "Draw the molecules",
  106: "Kinetic vs. potential energy", 107: "Heat and temperature", 108: "Name the phase changes", 109: "Molecules in phase changes",
  110: "Where the energy goes", 111: "Heating and cooling water", 112: "Temperature stays the same" };
// U1 targets with questions so far; the other U1 targets show under "Coming later" on My targets (P3_TARGETS keeps all 12)
const U1_LIVE = [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112];
// Unit 2 targets (2026-12-23): ids 202-210 = targets 2-10 of the U2 #9 study guide (the Google Doc "U2 #9 - Unit 2 Study Guide",
// not the vault draft); short names Claude's. Target 1 (name a phase change) is Unit 1's target 108 (Adam, 12/23: "I think we
// can combine these"), so 201 isn't used. Adam approves each piece before it goes live ("they can go live as I approve them"):
// until U2_ON, the Unit 2 parts show only on staging (window.SITE_STAGE, set by publish.sh's STAGE run) and the vault copy (file:).
const U2_ON = false;
const U2_SHOW = U2_ON || !!window.SITE_STAGE || location.protocol === "file:";
const U2_TARGETS = { 202: "Types of changes", 203: "Same or new molecules", 204: "Gaining or losing energy", 205: "Kinds of energy",
  206: "What wax is made of", 207: "Why the candle gets smaller", 208: "Where light and heat come from", 209: "Why fire needs oxygen", 210: "Fossil fuels" };
const U2_PRACTICE = U2_SHOW ? [202, 203, 204, 205, 206, 208, 209, 210] : [];   // U2 targets with questions so far (piece 1; 209: piece 2; 202, 204, 205: piece 3a; 210: piece 4)
const TARGETS = { 1: "The three causes", 2: "Sunlight adds heat", 3: "Rotation vs. revolution", 4: "Day and night", 5: "Directions on a globe", 6: "Equator, poles, hemispheres", 8: "Where the Sun is", 9: "Direct sunlight",
  ...Object.fromEntries(U1_LIVE.map(k => [k, U1_TARGETS[k]])), ...Object.fromEntries(U2_PRACTICE.map(k => [k, U2_TARGETS[k]])) };
// each target's "I can" sentence, word for word from the U3 p. 3 Doc (shown on the self-rating screen; Adam, 2026-11-29)
const TARGET_SAY = {
  101: "I can explain what makes something matter.",
  102: "I can describe the shape and volume of a solid, a liquid, and a gas.",
  103: "I can use molecules to explain why a solid keeps its shape but a liquid can change shape.",
  104: "I can use molecules to explain why a gas can change its volume but a liquid can't.",
  105: "I can draw the molecules in a solid, a liquid, and a gas, and label how they are arranged and how they move.",
  106: "I can explain the difference between kinetic and potential energy.",
  107: "I can explain what heat is and what temperature tells us.",
  108: "I can name the four phase changes and say what phase each one starts and ends in.",
  109: "I can describe what the molecules do during each phase change.",
  110: "I can explain where the energy goes during each phase change.",
  111: "I can describe what happens to water's molecules and temperature as heat is added and as heat is removed.",
  112: "I can explain why the temperature stays the same while water melts or boils, and say what that temperature is.",
  // Unit 2: word for word from the U2 #9 study guide (Google Doc)
  202: "I can tell if a change is a temperature change, a phase change, or fire, and if it is physical or chemical.",
  203: "I can tell if a change makes the same kind of molecules or a new kind of molecules, from words or from a molecule picture.",
  204: "I can tell if something is gaining or losing energy.",
  205: "I can name the kind of energy: heat energy, phase-change potential energy, or chemical potential energy.",
  206: "I can explain what wax is made of, and what new molecules it becomes when it burns.",
  207: "I can explain why wax melts and turns into a gas, and why the candle gets smaller even though the wax is gaining energy.",
  208: "I can explain where the light and heat of a flame come from.",
  209: "I can explain why a fire needs oxygen to burn.",
  210: "I can name coal, oil, and natural gas (methane) as fossil fuels, and say which one is a solid, which is a liquid, and which is a gas.",
  1: "I can name the three things that set the temperature at a place and time: Is the Sun up? How direct is the sunlight? How long is the Sun up?",
  2: "I can explain that sunlight is the only thing that adds heat to Earth. The ground absorbs sunlight and warms, and Earth always gives off heat.",
  3: "I can tell rotation (Earth spins once a day) apart from revolution (Earth goes around the Sun once a year).",
  4: "I can use Earth's rotation to explain day and night, and why it is warmer during the day.",
  5: "I can use north, south, east, and west on a globe, not just on a flat map.",
  6: "I can find the equator, the poles, and the hemispheres.",
  8: "I can use directions to tell where the Sun is in the sky from a model globe and flashlight Sun.",
  9: "I can explain why direct sunlight heats the ground more than spread-out sunlight." };
const IDEAS = {
  spin: { watch: "Earth spins toward the east. Follow the arrow.",
    fb: "Lots of people mix up which way Earth spins. Follow the arrow: cities come into the day at the sunrise edge." },
  screen: { watch: "Use the city's compass, not the top of the screen.",
    fb: "Lots of people read directions off the screen. On a globe, use the city's own compass: north always points to the North Pole." },
  bigger: { watch: "A bigger patch means the light is spread out, so each square gets less.",
    fb: "Lots of people think a bigger patch of light means more energy. It's the same light spread over more squares, so each square gets less." },
  overhead: { watch: "In NYC the Sun is never straight overhead, not even at noon.",
    fb: "Lots of people think the Sun is straight overhead at noon. In NYC it never is." },
  // Unit 1 (2026-12-15). ⚠ results/Code.gs IDEAS must list these too, or every save is refused.
  // (12/16 QA, Adam OK'd 18:17: these three were written for heating only, and showed on cooling steps too; now both directions)
  kinetic: { watch: "During a phase change, the energy going in or coming out is potential energy, not kinetic.",
    fb: "Lots of people think heat always changes how fast the molecules move. During a phase change, the energy going in or coming out is potential energy, so the molecules keep their speed and the temperature stays the same." },
  potup: { watch: "When the temperature changes, it's kinetic energy that changes.",
    fb: "Lots of people think potential energy changes when the temperature changes. When the temperature changes, the molecules speed up or slow down: that's kinetic energy." },
  tempchange: { watch: "During a phase change, the temperature stays the same.",
    fb: "Lots of people think heat going in or coming out always changes the temperature. During a phase change the temperature stays the same until the change is finished." },
  direction: { watch: "Check whether heat is going in or coming out.",
    fb: "Melting and boiling happen when heat goes in. Freezing and condensation happen when heat comes out." },
  air: { watch: "The bubbles in boiling water are water vapor.",
    fb: "Lots of people think the bubbles are air or heat. They are water vapor: water molecules that broke free of the liquid." },
  shrink: { watch: "Squeezing a gas pushes its molecules closer together. The molecules themselves stay the same size.",
    fb: "Lots of people think the molecules get smaller when a gas is squeezed. They stay the same size: the empty space between them gets smaller." },
  taller: { watch: "A liquid keeps its volume. Taller in a narrow container doesn't mean more.",
    fb: "Lots of people think a liquid takes up more space when it's taller. In a narrow container it's taller, but it's the same amount: it takes up the same space." },
  packed: { watch: "Ice takes up more space than liquid water. A solid is about structure, not packing.",
    fb: "Lots of people think the molecules in a solid are packed tighter. In ice they're held in an open structure, so ice takes up more space and floats." },
  // Unit 2 (2026-12-23). ⚠ results/Code.gs IDEAS must list these too, or every save is refused.
  gone: { watch: "In burning, no atoms disappear. They join up into new molecules.",
    fb: "Lots of people think burning makes things disappear. The atoms are all still there: they join up into new molecules, carbon dioxide and water vapor. Those are gases you can't see." },
  newatoms: { watch: "Burning makes new kinds of molecules, not new kinds of atoms.",
    fb: "Lots of people think burning makes new atoms. The atoms stay the same: the same carbon, hydrogen and oxygen atoms join up in new ways." },
  phasefire: { watch: "Burning is a chemical change, not a phase change.",
    fb: "Lots of people think a fuel just melts or turns into a gas when it burns. Burning is a chemical change: the atoms join up into new kinds of molecules, and light and heat come out." },
  spark: { watch: "The spark or match only starts the fire.",
    fb: "Lots of people think the light and heat come from the spark or the match. That only starts the fire: the light and heat come out as new molecules form, in the chemical reaction." },
  oxfuel: { watch: "Oxygen isn't the fuel. It joins the fuel to make new molecules.",   // piece 2, Put it out (2026-12-23)
    fb: "Lots of people think oxygen is what burns. The fuel (like methane or wax) is what burns. Oxygen joins with the fuel's atoms to make the new molecules, carbon dioxide and water vapor." },
  // piece 3a, Sort the change (2026-12-24): the U2 retrospective's findings (burning = gaining energy; "heat energy" for a phase change; "cools down" as a phase change)
  burngain: { watch: "A fuel loses energy when it burns. The air around it gains the heat and light.",   // reworded 12/24 (Adam OK'd, piece 3b)
    fb: "Lots of people think a fuel gains energy when it burns, because it gets so hot. But the fuel loses its chemical potential energy, and the air around it gains the heat and light." },
  heatphase: { watch: "In a phase change, the energy is phase-change potential energy, not heat energy.",
    fb: "Lots of people answer heat energy for every change. In a phase change the temperature stays the same: the energy that goes in or comes out is phase-change potential energy." },
  tempphase: { watch: "Getting warmer or cooler, in the same phase, is a temperature change.",
    fb: "Lots of people call cooling down or warming up a phase change. If it stays a solid, a liquid or a gas and only gets warmer or cooler, it's a temperature change. A phase change goes between solid, liquid and gas." }
};
const MIRROR = { sunrise: "sunset", sunset: "sunrise", morning: "afternoon", afternoon: "morning" };
const DMIRROR = { E: "W", W: "E", SE: "SW", SW: "SE", NE: "NW", NW: "NE" };
// The 8-point direction of a picture vector (y down), read as if the top of the screen were north.
const screenDir = v => ["E", "NE", "N", "NW", "W", "SW", "S", "SE"][Math.round(mod(Math.atan2(-v[1], v[0]) / rad, 360) / 45) % 8];
// ideas: [[choice index, tag], ...]. A choice two rules disagree about gets no tag, and the answer never gets one.
function tg(q, target, level, kind, ideas) {
  const out = {}, clash = {};
  (ideas || []).forEach(([i, tag]) => {
    if (i < 0 || i === q.answer || (q.multi && q.multi.includes(i))) return;
    if (out[i] && out[i] !== tag) clash[i] = true; else out[i] = tag;
  });
  Object.keys(clash).forEach(i => delete out[i]);
  return Object.assign(q, { target, level, kind, ideas: out });
}
const letterIdx = (q, L) => L ? q.choices.findIndex(c => c[0] === L) : -1;
const timeIdeas = cat => MIRROR[cat] ? [[CATS.indexOf(MIRROR[cat]), "spin"]] : [];

// ---------- lesson id 0: directions between cities ----------
function genDirections() {
  const polar = rng() < 0.45;
  for (let t = 0; t < 8000; t++) {
    const cam = polar ? makeCam(rnd(0, 360), 90) : makeCam(rnd(0, 360), rnd(15, 60));
    const sc = mkScene(cam, false, { R: 240 });
    const az = Math.atan2(cam.C[1], cam.C[0]) / rad;             // put the cities on the face toward the camera
    // Cities spread out at random (Adam, 2026-11-24). Each new city is due E/W, due N/S, or clearly diagonal from one
    // already placed, so every question has a clean answer out of the 8 directions.
    const n = rng() < 0.3 ? 3 : 4;
    const cs = [{ lat: rnd(10, 62), al: az + rnd(-55, 55), compass: true }], pairs = [];
    for (let k = 1; k < n; k++) {
      const ai = Math.floor(rng() * cs.length), A = cs[ai];
      const r = rng();
      if (r < 0.25) cs.push({ lat: A.lat + rnd(-1, 1), al: A.al + (rng() < 0.5 ? -1 : 1) * rnd(40, 110), compass: true }), pairs.push([ai, k, "lat"]);
      else { const d = r < 0.6 ? rnd(25, 45) : rnd(20, 38); let lat = A.lat + (rng() < 0.5 ? -d : d); if (lat < 8 || lat > 68) lat = 2 * A.lat - lat;   // flip to stay on the globe
        if (r < 0.6) { cs.push({ lat, al: A.al + rnd(-1, 1), compass: true }); pairs.push([ai, k, "lon"]); }
        else { cs.push({ lat, al: A.al + (rng() < 0.5 ? -1 : 1) * rnd(35, 90), compass: true }); pairs.push([ai, k, "diag"]); } }
    }
    if (cs.some(c => c.lat < 8 || c.lat > 68)) continue;
    if (pairs.some(([i, j]) => !cityDir(cs[i], cs[j]))) continue;
    const gs = cs.map(c => cityG(sc, c));
    let spread = 0; gs.forEach(a => gs.forEach(b => spread = Math.max(spread, Math.hypot(a.x - b.x, a.y - b.y))));
    if (spread < 260) continue;
    if (!gs.every(compassOK) || !spacedOK(gs, 105) || !gs.every(g => inView(g.x, g.y, 60)) || !clearOK(sc, gs) || !marksOK(sc, cs, gs)) continue;
    const letters = shuffle(["A", "B", "C", "D"].slice(0, cs.length)); cs.forEach((c, i) => c.letter = letters[i]);
    const qs = []; let trap = 0;   // n - 1 pairs, so 2 or 3 questions
    for (const [i0, j0, kind] of shuffle(pairs).slice(0, 3)) {
      const [i, j] = rng() < 0.5 ? [i0, j0] : [j0, i0];
      const A = cs[i], B = cs[j];
      const dir = cityDir(A, B);
      const v = [gs[j].x - gs[i].x, gs[j].y - gs[i].y];
      const naive = ["E", "NE", "N", "NW", "W", "SW", "S", "SE"][Math.round(mod(Math.atan2(-v[1], v[0]) / rad, 360) / 45) % 8];
      const naiveWord = { N: "above", NE: "up and to the right of", E: "to the right of", SE: "down and to the right of",
        S: "below", SW: "down and to the left of", W: "to the left of", NW: "up and to the left of" }[naive];
      if (naive !== dir) trap++;
      const ns = dir.includes("N") ? "N" : dir.includes("S") ? "S" : null, ew = dir.includes("E") ? "E" : dir.includes("W") ? "W" : null;
      const why = kind === "lat"
        ? `City ${B.letter} is on the same latitude line as city ${A.letter} (a line that circles the globe east–west). Going from ${A.letter} along that line toward ${B.letter} follows ${A.letter}'s <b>${dir}</b> arm, so ${B.letter} is ${DIR_WORD[dir]} of ${A.letter}.`
        : kind === "lon"
        ? `City ${B.letter} is on the same longitude line as city ${A.letter} (a line that runs to the North Pole). ${B.letter} is ${dir === "N" ? "closer to" : "farther from"} the North Pole, so it is ${DIR_WORD[dir]} of ${A.letter}.`
        : `City ${B.letter} is ${ns === "N" ? "closer to" : "farther from"} the North Pole than city ${A.letter}, so it's to the ${DIR_WORD[ns]}. It's also to the ${DIR_WORD[ew]}: going around the globe from ${A.letter} toward ${B.letter} follows ${A.letter}'s <b>${ew}</b> arm. Put together: ${B.letter} is <b>${DIR_WORD[dir]}</b> of ${A.letter}.`;
      // Target 5: level 1 from above the North Pole, level 2 in a tilted side view. Reading the screen as a map = screen.
      qs.push(tg({ text: `From ${bold(A.letter)}, which direction is ${bold(B.letter)}?`, choices: DIR8.map(d => [d]), grid: true, answer: DIR8.indexOf(dir),
        hint: `Put your finger on city ${A.letter} and follow the dotted line to ${B.letter}. Does it go along ${A.letter}'s N or S arm, its E or W arm, or some of both?`,
        reason: why + (naive !== dir ? ` On the screen ${B.letter} looks ${naiveWord} ${A.letter}, but on a globe north always points to the North Pole.` : ""),
        from: i, to: j }, 5, polar ? 1 : 2, "direction between cities", [[DIR8.indexOf(naive), "screen"]]));
    }
    if (polar && trap === 0) continue;   // from above, at least one pair must fool a "top of the screen is north" reader
    const pic = { cities: cs, paths: pairs };
    return { view: { sc, pic }, questions: qs };
  }
  return null;
}

function cityDir(A, B) {
  const north = B.lat - A.lat, east = (mod(B.al - A.al + 180, 360) - 180) * Math.cos((A.lat + B.lat) / 2 * rad);
  const ang = mod(Math.atan2(north, east) / rad, 360), k = Math.round(ang / 45) % 8;   // 0 = east, 90 = north
  return Math.abs(mod(ang - k * 45 + 180, 360) - 180) <= 16 ? ["E", "NE", "N", "NW", "W", "SW", "S", "SE"][k] : null;
}

// Cameras for the tabs with sunlight. side: +1 = Sun on the left, -1 = Sun on the right.
function sunCam(kind) {
  const side = rng() < 0.5 ? 1 : -1;
  if (kind === "above") return makeCam(90 * side, 90);
  if (kind === "high") return makeCam(side * rnd(65, 90), rnd(55, 80));
  return makeCam(side * rnd(70, 90), rnd(12, 35));
}

// ---------- lesson id 1: one city under the Sun ----------
function genOneCity() {
  const cat = pick(CATS);   // all six times of day equally often
  for (let t = 0; t < 400; t++) {
    const sc = mkScene(sunCam(pick(["above", "above", "high", "side"])), true);
    const c = { cat, lat: rnd(25, 58), al: catAl(cat), letter: pick(["A", "B", "C", "D", "E"]), compass: true, beam: cat !== "night" };
    const g = cityG(sc, c);
    if (!compassOK(g) || !inView(g.x, g.y, 70) || !clearOK(sc, [g], 66)) continue;
    if (cat !== "night" && (!sunDir8(c) || !sunArmOK(sc, g, sunDir8(c), c))) continue;
    const L = c.letter, qs = [sunQ(c, true, "", sc)];
    qs.push(tg({ text: `What time of day is it in ${bold(L)}?`, choices: SCALE, scale: true, answer: CATS.indexOf(cat), hint: TIME_HINT, reason: timeReason(cat, L), focus: c },
      4, 1, "time of day, one city", timeIdeas(cat)));
    const pic = { cities: [c], spin: true, arrows: true };
    return { view: { sc, pic }, questions: qs };
  }
  return null;
}

// ---------- lesson id 2: who's next? ----------
function genNext() {
  for (let t = 0; t < 600; t++) {
    const sc = mkScene(sunCam(pick(["above", "above", "high"])), true);
    const n = rng() < 0.5 ? 4 : 5, als = [];
    for (let k = 0; k < 60 && als.length < n; k++) {
      const a = rnd(-180, 180);
      if (Math.abs(Math.abs(a) - 90) < 14) continue;
      if (als.every(b => Math.abs(mod(a - b + 180, 360) - 180) >= 32)) als.push(a);
    }
    if (als.length < n) continue;
    const cs = als.map(al => ({ lat: rnd(28, 55), al, compass: false }));
    const night = cs.filter(c => Math.cos(c.al * rad) < 0), day = cs.filter(c => Math.cos(c.al * rad) > 0);
    if (night.length < 2 || day.length < 2) continue;
    const gs = cs.map(c => cityG(sc, c));
    if (!gs.every(g => g.z > 0.15 && inView(g.x, g.y, 50)) || !spacedOK(gs, 70) || !clearOK(sc, gs, 66) || !marksOK(sc, cs, gs)) continue;
    const best = (list, f) => { const s = list.map(c => [c, f(c)]).sort((x, y) => x[1] - y[1]); return s.length > 1 && s[1][1] - s[0][1] < 20 ? null : s[0][0]; };
    const srNext = best(night, c => mod(-90 - c.al, 360)), ssNext = best(day, c => mod(90 - c.al, 360));
    const ssJust = best(night, c => mod(c.al - 90, 360)), srJust = best(day, c => mod(c.al + 90, 360));
    if (!srNext || !ssNext || !ssJust || !srJust) continue;
    const letters = shuffle(["A", "B", "C", "D", "E"].slice(0, n)); cs.forEach((c, i) => c.letter = letters[i]);
    const hint = "Find the edge where cities go from night into day, and the edge where they go from day into night. Then follow the spin arrow.";
    // Target 4, level 2. If Earth spun the other way, each answer would be the city at the other edge on the same side (spin).
    const nx = (q, spunBack, kind) => tg(q, 4, 2, kind, [[letterIdx(q, spunBack.letter), "spin"]]);
    const qs = [
      nx(qLetter("Which city will see <b>sunrise</b> next?", letters, srNext.letter, hint,
        `Follow the spin arrow. Cities on the night side are moving toward the edge where night turns into day. City ${srNext.letter} is the closest one to that edge, so it sees sunrise next.`), ssJust, "who's next: sunrise next"),
      nx(qLetter("Which city will see <b>sunset</b> next?", letters, ssNext.letter, hint,
        `Follow the spin arrow. Cities on the day side are moving toward the edge where day turns into night. City ${ssNext.letter} is the closest one to that edge, so it sees sunset next.`), srJust, "who's next: sunset next")
    ];
    if (rng() < 0.5) qs.push(nx(qLetter("Which city had <b>sunset</b> most recently?", letters, ssJust.letter, hint,
      `City ${ssJust.letter} is in the night, and it's the night city closest to the edge where day turns into night. It crossed that edge most recently.`), srNext, "who's next: sunset just now"));
    else qs.push(nx(qLetter("Which city had <b>sunrise</b> most recently?", letters, srJust.letter, hint,
      `City ${srJust.letter} is in the day, and it's the day city closest to the edge where night turns into day. It crossed that edge most recently.`), ssNext, "who's next: sunrise just now"));
    const pic = { cities: cs, spin: true, arrows: true };
    return { view: { sc, pic }, questions: qs };
  }
  return null;
}

// ---------- lesson id 3: two flashlights on grid paper ----------
function genFlash() {
  let angles;   // never 15 with 30: both are "morning", so the time-of-day question can't tell them apart (Adam, 2026-11-24)
  do angles = shuffle([90, 45, 30, 15, 1]).slice(0, 2); while (angles.includes(15) && angles.includes(30));   // back to 45, answered "Midday" (Adam, 2026-11-29; 50 from 11-25 to 11-29)
  const [a1, a2] = angles, more = a1 > a2 ? 1 : 2, less = 3 - more;
  const kind = pick(["more direct", "less direct", "more energy", "less energy"]);
  const ans = kind.startsWith("more") ? more : less;
  const text = { "more direct": "Which flashlight's light is <b>more direct</b>?", "less direct": "Which flashlight's light is <b>less direct</b>?",
    "more energy": "Which flashlight puts <b>more energy</b> on each square?", "less energy": "Which flashlight puts <b>less energy</b> on each square?" }[kind];
  const hi = angles[more - 1], lo = angles[less - 1];
  const reason = `Flashlight ${more} shines at ${hi}°, closer to straight down (90°). Its light lands on fewer squares, so each square gets more energy: it's more direct. Flashlight ${less}'s light (${lo}°) is spread over more squares${lo < LOW ? ", so many that it runs off the paper" : ""}.`;
  // Target 9, level 1. On an energy question the only wrong choice is the one a "bigger patch = more energy" reader picks.
  const qs = [tg({ text, choices: [["Flashlight 1"], ["Flashlight 2"]], answer: ans - 1,
    hint: lo < LOW ? "One patch of light runs off the paper, so it covers even more squares than you can see. The same light on fewer squares means more energy on each one."   // never count squares that aren't there
      : "Count the squares each patch of light covers. The same light on fewer squares means more energy on each one.", reason },
    9, 1, "two flashlights: " + kind, kind.endsWith("energy") ? [[2 - ans, "bigger"]] : [])];
  // Answer with descriptive times, one or two of them, so students see the morning and afternoon match (Adam, 2026-11-25).
  // Equinox heights in NYC: 7 AM 11°, 9 AM 32°, 10:35 AM and 1:25 PM 45°, noon 49°. 45° is answered "Midday" (about 10:30 AM–1:30 PM),
  // a range rather than exactly noon (Adam, 2026-11-29: "the answer should emphasize mid-day").
  // 1° (Adam, 2026-11-30, "so that sunrise/sunset are valid answers"): the Sun is 1° up about 5 minutes after sunrise and before
  // sunset, shown as 6 AM and 6 PM ("close enough"). The words say "around" and "right at the horizon", never "1° at 6:00".
  const nycAns = { 1: [0, 6], 15: [1, 5], 30: [2, 4], 45: [3], 90: [7] };
  const nycWhy = (a, n) => a === 90 ? "90° is straight down. The Sun is never straight overhead in NYC." :
    a === 45 ? `Flashlight ${n}'s light is at 45°. In NYC the Sun is that high only in the <b>middle of the day</b>: about 10:30 AM on the way up and 1:30 PM on the way down. In between, around noon, it gets a little higher (about 49°), as high as it ever gets on the equinox. Midday sunlight is the most direct NYC gets.` :
    a === 1 ? `Flashlight ${n}'s light is almost flat, at 1°. In NYC, sunlight is almost flat <b>around sunrise</b> (6 AM), and again <b>around sunset</b> (6 PM), when the Sun is right at the horizon. Morning and afternoon mirror each other: the Sun climbs until noon, then comes back down the same way.` :
    a === 15 ? `Flashlight ${n}'s light comes in low, at 15°. In NYC the Sun is that low <b>early in the morning</b> (about 7 AM), and again <b>late in the afternoon</b> (about 5 PM). Morning and afternoon mirror each other: the Sun climbs until noon, then comes back down the same way.` :
    `Flashlight ${n}'s light is at 30°. In NYC the Sun is that high <b>in the middle of the morning</b> (about 9 AM), and again <b>in the middle of the afternoon</b> (about 3 PM). Morning and afternoon mirror each other: the Sun climbs until noon, then comes back down the same way.`;
  for (const i of shuffle([0, 1]).slice(0, rng() < 0.5 ? 1 : 2))
    // Target 9, level 2. For the 90-degree flashlight, any time at all = "the Sun is overhead at noon" (overhead).
    qs.push(tg({ text: `In NYC, when is sunlight most like flashlight ${i + 1}'s light? <b>Pick one or two times.</b>`, choices: NYC_TIMES, times: true,
      multi: nycAns[angles[i]], answer: nycAns[angles[i]][0], nycAngle: angles[i], flash: i + 1,
      hint: "The Sun climbs all morning, is highest at noon, then comes back down the same way in the afternoon. Tap New York City's sky (bottom left) to see how high the Sun is at different times.",
      hint2: "One of those is right. The Sun is just as high at one more time of day. Find it.", reason: nycWhy(angles[i], i + 1) },
      9, 2, "NYC time for a " + angles[i] + "° flashlight", angles[i] === 90 ? [0, 1, 2, 3, 4, 5, 6].map(k => [k, "overhead"]) : []));
  const prob = { questions: qs, angles, flashFocus: null, flashOnly: null };
  prob.draw = svg => TILT ? drawTilt(svg, TILT) : drawFlash(svg, angles, prob.flashFocus, prob.flashOnly);
  return prob;
}

// Morning on the top row, afternoon on the bottom row, matching times stacked; midday spans both rows.
const NYC_TIMES = [["Sunrise", "6 AM"], ["Early morning", "7 AM"], ["Mid-morning", "9 AM"], ["Midday", "10:30–1:30"],
  ["Mid-afternoon", "3 PM"], ["Late afternoon", "5 PM"], ["Sunset", "6 PM"], ["Impossible in NYC"]];
const TIME_POS = [[1, 1], [1, 2], [1, 3], ["1 / span 2", 4], [2, 3], [2, 2], [2, 1], [3, "1 / -1"]];
// The practical's own time choices, for corrections (Adam, 2026-12-08: the practical had one Morning and one Afternoon)
const PT_TIMES = [["Sunrise"], ["Morning"], ["Around noon"], ["Afternoon"], ["Sunset"], ["Impossible in NYC"]];
const PT_MAP = [0, 1, 1, 2, 3, 3, 4, 5];   // NYC_TIMES → the practical's time choices

// ---------- lesson id 4: same latitude ----------
function genSameLat() {
  for (let t = 0; t < 600; t++) {
    const sc = mkScene(sunCam(pick(["above", "above", "high"])), true);
    const L = rnd(30, 52);
    const cats = shuffle([pick(["sunrise", "sunset"]), "morning", "noon", "afternoon", "night"]);
    const cs = cats.map(cat => ({ cat, lat: L, al: catAl(cat), compass: false }));
    const m = cs.find(c => c.cat === "morning"), a = cs.find(c => c.cat === "afternoon");
    if (Math.abs(Math.abs(m.al) - Math.abs(a.al)) < 12) continue;
    const gs = cs.map(c => cityG(sc, c));
    if (!gs.every(g => g.z > 0.15 && inView(g.x, g.y, 60)) || !spacedOK(gs, 80) || !clearOK(sc, gs, 66)) continue;
    const letters = shuffle(["A", "B", "C", "D", "E"]); cs.forEach((c, i) => c.letter = letters[i]);
    // Buttons follow the cities around the latitude line, the way Earth spins, from the city nearest the top (Adam, 2026-11-24)
    const top = cs[gs.reduce((bi, g, i) => g.y < gs[bi].y ? i : bi, 0)];
    const order = cs.slice().sort((x, y) => mod(x.al - top.al, 360) - mod(y.al - top.al, 360)).map(c => c.letter);
    const qL = (t, l, an, h, r) => qLetter(t, l, an, h, r, order);
    const by = cat => cs.find(c => c.cat === cat);
    const lit = cs.filter(c => ["morning", "noon", "afternoon"].includes(c.cat));
    const qs = [];
    // 1: time of day
    // Target 4, level 2. Tag: the city (or time) on the other side of noon = spin.
    if (rng() < 0.5) { const cat = pick(["morning", "afternoon", "noon", cats.includes("sunrise") ? "sunrise" : "sunset", "night"]);
      const q = Object.assign(qL(`Which city is <b>${CAT_PHRASE[cat]}</b>?`, letters, by(cat).letter, TIME_HINT, timeReason(cat, by(cat).letter)), { focus: by(cat) });
      const other = MIRROR[cat] && by(MIRROR[cat]);
      qs.push(tg(q, 4, 2, "same latitude: which city is " + cat, other ? [[letterIdx(q, other.letter), "spin"]] : [])); }
    else { const c = pick(cs); qs.push(tg({ text: `What time of day is it in ${bold(c.letter)}?`, choices: SCALE, scale: true, answer: CATS.indexOf(c.cat), hint: TIME_HINT, reason: timeReason(c.cat, c.letter), focus: c },
      4, 2, "same latitude: time of day", timeIdeas(c.cat))); }
    // 2: where the Sun is
    const dirCands = cs.filter((c, i) => c.cat === "night" || (sunDir8(c) && compassOK(gs[i]) && sunArmOK(sc, gs[i], sunDir8(c), c)));
    if (rng() < 0.6 && dirCands.length) {
      const c = pick(dirCands); c.compass = true;
      qs.push(sunQ(c, true, "", sc));
    } else {
      const sr = by("sunrise"), ss = by("sunset");
      const opts = [];
      if (sr) opts.push(["Which city sees the Sun in the <b>east</b>?", sr.letter, `The Sun is due east at sunrise, and city ${sr.letter} is at sunrise. Later in the morning the Sun has moved toward the south (southeast).`]);
      if (ss) opts.push(["Which city sees the Sun in the <b>west</b>?", ss.letter, `The Sun is due west at sunset, and city ${ss.letter} is at sunset. Earlier in the afternoon the Sun is more toward the south (southwest).`]);
      opts.push(["Which city <b>can't see the Sun</b> right now?", by("night").letter, `City ${by("night").letter} is on the night side.`]);
      const o = pick(opts); qs.push(tg(qL(o[0], letters, o[1], "First work out the time of day in each city.", o[2]),
        8, /can't see/.test(o[0]) ? 2 : 1, "same latitude: which city sees the Sun " + (/east/.test(o[0]) ? "east" : /west/.test(o[0]) ? "west" : "not at all")));
    }
    // 3: how direct
    const noon = by("noon"), far = lit.slice().sort((x, y) => Math.abs(y.al) - Math.abs(x.al))[0];
    const k = pick(["mostDirect", "mostEnergy", "least"]), n0 = qs.length;
    if (k === "mostDirect") qs.push(qL("Which city has the <b>most direct</b> sunlight?", letters, noon.letter,
      "Which city is facing the Sun most straight on?", `City ${noon.letter} is around noon, in the middle of the day side, so the sunlight hits it most straight on. The same latitude line, but a different time of day.`));
    else if (k === "mostEnergy") qs.push(qL("Which city is absorbing the <b>most energy</b>?", letters, noon.letter,
      "More direct light puts more energy on each square. Which city gets the most direct light?", `City ${noon.letter} is around noon, so its light is the most direct and lands on the fewest squares. That's the most energy on each square.`));
    else { const ls = lit.map(c => c.letter).sort();
      qs.push(qL(`Of cities ${ls.join(", ").replace(/, ([^,]*)$/, " and $1")}, which is absorbing the <b>least energy</b>?`, ls, far.letter,
        "The farther a city is from noon, the lower the Sun and the more the light spreads out.",
        `City ${far.letter} is the farthest of the three from noon (it's ${CAT_PHRASE[far.cat]}, closer to ${far.cat === "morning" ? "sunrise" : "sunset"}). Its light comes in at the lowest angle and spreads over the most squares.`)); }
    if (qs[n0]) tg(qs[n0], 9, 2, "same latitude: " + k);   // target 9, level 2
    cs.forEach(c => { c.beam = c.cat !== "night"; });   // sunrise and sunset cities get a beam that just skims in
    if (!marksOK(sc, cs, gs)) continue;
    const pic = { cities: cs, spin: true, latLine: L };
    return { view: { sc, pic }, questions: qs.filter(Boolean) };
  }
  return null;
}

// ---------- lesson id 5: same longitude ----------
function genSameLon() {
  const templates = [[0, 20, 40, 60], [5, 25, 45, 60], [0, 18, 38, 58], [10, 30, 50, 60]];
  const variant = rng() < 0.5;   // Adam, 2026-11-24: sometimes a time other than noon
  for (let t = 0; t < 3000; t++) {
    const side = rng() < 0.5 ? 1 : -1;
    const sc = mkScene(makeCam(side * rnd(50, 88), rnd(20, 48)), true, { R: 235 });
    const al = variant ? (rng() < 0.5 ? -1 : 1) * rnd(22, 60) : rnd(-6, 6);   // 8-10:30 AM or 1:30-4 PM
    const cs = pick(templates).map(lat => ({ lat: lat + rnd(-1, 1), al, compass: false, beam: true }));
    const gs = cs.map(c => cityG(sc, c));
    if (!gs.every(g => g.z > 0.15 && inView(g.x, g.y, 50)) || !spacedOK(gs, 62) || !clearOK(sc, gs, -18)) continue;
    const perp = [-sc.s2[1], sc.s2[0]], offs = gs.map(g => g.x * perp[0] + g.y * perp[1]).sort((x, y) => x - y);
    if (offs.some((o, i) => i && o - offs[i - 1] < 24)) continue;
    // No compasses here (none on stations 13-14): the Sun's direction comes from the time of day.
    const cat = variant ? (al > 0 ? "afternoon" : "morning") : "noon";
    cs.forEach(c => c.cat = cat);
    const dirCands = cs.filter(c => c.lat >= 15 && sunDir8(c) && (cat === "noon" ? sunDir8(c) === "S" : sunDir8(c).length === 2));
    const dc = dirCands.length ? pick(dirCands) : null;
    if (!marksOK(sc, cs, gs)) continue;
    const letters = shuffle(["A", "B", "C", "D"]); cs.forEach((c, i) => c.letter = letters[i]);
    // Grid boxes and answer buttons run top to bottom in the same order as the cities on the screen (Adam, 2026-11-24)
    const order = cs.map((c, i) => [c.letter, gs[i].y]).sort((x, y) => x[1] - y[1]).map(x => x[0]);
    const low = cs.slice().sort((x, y) => x.lat - y.lat)[0], high = cs.slice().sort((x, y) => y.lat - x.lat)[0];
    const tc = pick(cs), qs = [];
    qs.push(tg({ text: `What time of day is it in ${bold(tc.letter)}?`, choices: SCALE, scale: true, answer: CATS.indexOf(cat), hint: TIME_HINT,
      reason: `All four cities are on the same longitude line, a line from pole to pole. Cities on the same longitude line have the same time of day. ` +
        (cat === "noon" ? "This line is in the middle of the day side, so it's around noon in every one of them."
          : cat === "morning" ? "This line hasn't reached the middle of the day side yet (follow the spin arrow), so it's morning in every one of them."
          : "This line has already passed the middle of the day side (follow the spin arrow), so it's afternoon in every one of them.") , focus: tc },
      4, 2, "same longitude: time of day", timeIdeas(cat)));
    const dirQ = c => sunQ(c, false, cat === "noon" ? " (Not for a city right on the equator: at noon there, the Sun is straight overhead.)" : "", sc);
    const latQ = {
      mostDirect: () => qLetter("Which city has the <b>most direct</b> sunlight?", letters, low.letter, "Look at the grid at each city. Where does the light land on the fewest squares?",
        `City ${low.letter} is closest to the equator. At the same time of day, the light hits it most straight on, so it lands on the fewest squares.`, order),
      leastDirect: () => qLetter("Which city has the <b>least direct</b> sunlight?", letters, high.letter, "Look at the grid at each city. Where is the light spread over the most squares?",
        `City ${high.letter} is closest to the North Pole. The light hits it at a low, slanted angle and spreads over the most squares.`, order),
      mostEnergy: () => qLetter("Which city is absorbing the <b>most energy</b>?", letters, low.letter, "More direct light puts more energy on each square. Which city gets the most direct light?",
        `City ${low.letter} is closest to the equator, so its light is the most direct. The light lands on the fewest squares, so each square gets the most energy.`, order),
      leastEnergy: () => qLetter("Which city is absorbing the <b>least energy</b>?", letters, high.letter, "Less direct light spreads out over more squares. Which city's light is the most spread out?",
        `City ${high.letter} is closest to the North Pole, so its light is the least direct. The light is spread over the most squares, so each square gets the least energy.`, order)
    };
    const ks = shuffle(Object.keys(latQ)), lq = k => tg(latQ[k](), 9, 2, "same longitude: " + k);   // target 9, level 2
    if (dc) { qs.push(dirQ(dc)); qs.push(lq(ks[0])); }
    else { qs.push(lq(ks[0])); qs.push(lq(ks[1])); }
    const pic = { cities: cs, spin: true, spinLat: -18, lonLine: al, insets: true, order };
    return { view: { sc, pic }, questions: qs };
  }
  return null;
}

// ---------- the three causes (Target 1; Adam, 2026-11-30) ----------
// Drawn to the Act II symbol kit (ACT2-VISUAL-KEY; frame = slide u3p2wex). One picture = a Level 1 and a Level 2 question;
// the drawing follows the question. Cause names are word for word from U3 p. 3.
const KIT = { sun: "#FFC20E", light: "#F28C28", pale: "#FDE3C8", earth: "#3B82C4", night: "#2F3640", ground: "#7A5230", day: "#FFD95A" };
const CAUSES = [
  { name: "Is the Sun up?", sub: "Rotation: day and night", col: "#1F8A9E", why: "Earth's rotation makes day and night." },
  { name: "How direct is the sunlight?", sub: "Angle of sunlight: direct or spread out", col: "#F28C28", why: "The angle of the sunlight makes it direct or spread out." },
  { name: "How long is the Sun up?", sub: "Hours of daylight (Unit 4)", col: "#3949AB", why: "This is the hours of daylight. You'll learn more about it in Unit 4." }
];
const NOT_CAUSES = ["How close is the Sun?", "How big is the Sun?", "How fast does Earth spin?", "Is the Moon up?"];
const SKIES = ["direct", "left", "right", "night"];   // Sun straight up; slanted from the left or right; Sun not up
const skyUp = k => k !== "night", skyDirect = k => k === "direct";
// Which of causes 1 and 2 differ. Cause 2 can only be compared when the Sun is up in both.
const skyDiff = (a, b) => skyUp(a) !== skyUp(b) ? [0] : skyUp(a) && skyDirect(a) !== skyDirect(b) ? [1] : [];
function genCauses() {
  const m = Math.floor(rng() * 3), choices = shuffle([CAUSES[m].name].concat(shuffle(NOT_CAUSES).slice(0, 3)));
  const qs = [tg({ text: "Which cause is <b>missing</b> from the frame?", choices: choices.map(c => [c]), list: true, answer: choices.indexOf(CAUSES[m].name),
    hint: "Look at the small picture in the empty box. What does it show?",
    reason: `It's cause ${m + 1}. ${CAUSES[m].why}`, show: { frame: m } }, 1, 1, "missing cause " + (m + 1))];
  const d = rng() < 0.5 ? 0 : 1, slant = pick(["left", "right"]);
  const pair = shuffle(d === 0 ? [pick(["direct", slant]), "night"] : ["direct", slant]), L = i => "AB"[i];
  const on = skyDirect(pair[0]) ? 0 : 1, up = skyUp(pair[0]) ? 0 : 1;
  qs.push(tg({ text: "Which cause is <b>different</b> in these two pictures?", choices: [["1. " + CAUSES[0].name], ["2. " + CAUSES[1].name]], list: true, answer: d,
    hint: "Check cause 1 first. Is the Sun up in both pictures? If it is, check cause 2.",
    reason: d === 0 ? `The Sun is up in picture ${L(up)}, but not in picture ${L(1 - up)}. At night there is no sunlight to be direct or spread out.`
      : `The Sun is up in both pictures. In picture ${L(on)} the sunlight is direct. In picture ${L(1 - on)} it is spread out over more squares.`,
    show: { pair } }, 1, 2, "different cause " + (d + 1)));
  const prob = { questions: qs, causes: true, shown: null };   // shown: { q, done }, set by showFocus
  prob.draw = svg => {
    const now = prob.shown && prob.questions.includes(prob.shown.q) ? prob.shown : { q: prob.questions[0], done: false };
    const v = CAUSE_SHOW || Object.assign({ done: now.done }, now.q.show);
    if (v.pair) drawPair(svg, v.pair, v.done); else drawFrame(svg, v.frame, v.done);
  };
  return prob;
}
let CAUSE_SHOW = null;   // the tutorial's own picture: { frame: null } (nothing missing) or { pair }
const FBOX = i => ({ x: 20, y: 24 + i * 184, w: 500, h: 164 }), TBOX = { x: 620, y: 170, w: 260, h: 386 }, PCARD = i => ({ x: 15 + i * 445, y: 20, w: 425, h: 400 });
function kitArrow(svg, x1, y1, x2, y2, col, w, head) {   // a straight arrow with its tip exactly at (x2, y2)
  const a = Math.atan2(y2 - y1, x2 - x1), p = (r, t) => (x2 + r * Math.cos(t)).toFixed(1) + "," + (y2 + r * Math.sin(t)).toFixed(1);
  el("line", { x1, y1, x2: x2 - head * 0.8 * Math.cos(a), y2: y2 - head * 0.8 * Math.sin(a), stroke: col, "stroke-width": w }, svg);
  el("polygon", { points: [x2 + "," + y2, p(head, a + Math.PI - 0.42), p(head, a + Math.PI + 0.42)].join(" "), fill: col }, svg);
}
function kitSun(svg, x, y, r) {
  const p = (q, t) => (x + q * Math.cos(t)).toFixed(1) + "," + (y + q * Math.sin(t)).toFixed(1);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; el("polygon", { points: [p(r * 1.6, a), p(r * 1.12, a - 0.26), p(r * 1.12, a + 0.26)].join(" "), fill: KIT.sun, stroke: "#C99700", "stroke-width": 1 }, svg); }
  el("circle", { cx: x, cy: y, r, fill: KIT.sun, stroke: "#C99700", "stroke-width": 2 }, svg);
}
function causeIcon(svg, i, cx, cy) {
  if (i === 0) {
    kitArrow(svg, cx - 78, cy, cx - 34, cy, KIT.light, 5, 18);
    el("circle", { cx, cy, r: 28, fill: KIT.earth }, svg);
    el("path", { d: `M${cx},${cy - 28} A28,28 0 0 1 ${cx},${cy + 28} Z`, fill: KIT.night }, svg);
    el("circle", { cx, cy, r: 28, fill: "none", stroke: "#222", "stroke-width": 2.5 }, svg);
  } else if (i === 1) {
    for (let k = 0; k < 4; k++) el("rect", { x: cx - 88 + k * 28, y: cy + 14, width: 28, height: 24, fill: k === 1 || k === 2 ? KIT.light : "#fff", stroke: "#888", "stroke-width": 2 }, svg);
    [-52, -32, -12].forEach(dx => kitArrow(svg, cx + dx, cy - 38, cx + dx, cy + 11, KIT.light, 4, 14));
  } else [[0, 34, KIT.night], [34, 68, KIT.day], [102, 34, KIT.night]].forEach(([dx, w, fill]) => el("rect", { x: cx - 96 + dx, y: cy - 16, width: w, height: 32, fill }, svg));
}
function drawFrame(svg, missing, done) {   // missing: 0-2, or null for the whole frame
  CAUSES.forEach((c, i) => {
    const b = FBOX(i), gone = missing === i && !done, cy = b.y + b.h / 2, tx = b.x + 72;
    kitArrow(svg, b.x + b.w, cy, TBOX.x - 3, i === 0 ? Math.max(cy, TBOX.y + 22) : cy, "#444", 5, 20);
    el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 24, fill: missing === i ? (done ? "#E8F5EC" : "#FFF6D6") : "#fff", stroke: c.col, "stroke-width": 6, "stroke-dasharray": gone ? "14 9" : "none" }, svg);
    el("circle", { cx: b.x + 38, cy: b.y + 40, r: 22, fill: c.col }, svg);
    text(svg, b.x + 38, b.y + 49, String(i + 1), { "text-anchor": "middle", "font-size": 25, "font-weight": 700, fill: "#fff" });
    if (gone) text(svg, tx, b.y + 50, "____________?", { "font-size": 26, "font-weight": 700, fill: "#222" });
    else { text(svg, tx, b.y + 49, c.name, { "font-size": 26, "font-weight": 700, fill: "#222" });
      const at = c.sub.indexOf(": "), lines = i === 1 ? [c.sub.slice(0, at + 1), c.sub.slice(at + 2)] : [c.sub];
      lines.forEach((t, k) => text(svg, tx, b.y + 90 + k * 26, t, { "font-size": 19, fill: "#444" })); }
    causeIcon(svg, i, b.x + b.w - (i === 1 ? 46 : i === 0 ? 62 : 58), b.y + 108);
  });
  el("rect", { x: TBOX.x, y: TBOX.y, width: TBOX.w, height: TBOX.h, fill: "#fff", stroke: "#222", "stroke-width": 6 }, svg);
  ["Temperature", "on Earth"].forEach((t, k) => text(svg, TBOX.x + TBOX.w / 2, TBOX.y + 185 + k * 38, t, { "text-anchor": "middle", "font-size": 31, "font-weight": 700, fill: "#222" }));
  el("path", { d: "M682,118 C640,122 634,78 668,72 C664,36 712,24 734,44 C756,16 806,24 812,50 C850,46 868,88 838,102 C836,130 792,136 776,120 C752,140 702,138 682,118 Z", fill: "#fff", stroke: "#555", "stroke-width": 3.5 }, svg);
  [[716, 142, 8], [706, 157, 5]].forEach(([cx, cy, r]) => el("circle", { cx, cy, r, fill: "#fff", stroke: "#555", "stroke-width": 3 }, svg));
  text(svg, 750, 90, "WHY?", { "text-anchor": "middle", "font-size": 28, "font-weight": 700, fill: "#222" });
}
// One picture of a Level 2 pair. Squares are S wide; the beam is 2 squares wide, so it covers 2 squares straight down and
// 2 / sin 30 = 4 squares at 30 degrees. The arrows are the same distance apart in the beam either way.
const PS = 36, SUN_D = 225;
const SKY_PLACE = "Near the equator";   // on both pictures, so the place never differs; the Sun can be straight overhead there, never in NYC (Adam, 2026-11-30)
function skyGeom(kind) {   // in squares and pixels, from the middle of the card's ground line
  const ang = kind === "direct" ? 90 : 30, side = kind === "left" ? -1 : 1, s = Math.sin(ang * rad);
  const mid = kind === "direct" ? 0 : -side * PS, n = Math.round(2 / s);   // a slanted patch sits one square away from the Sun
  return { n, mid, dir: kind === "direct" ? [0, -1] : [side * Math.cos(ang * rad), -s], feet: [-1, 0, 1].map(k => mid + k * 0.8 * PS / s) };
}
function drawSkyCard(svg, i, kind, done) {
  const c = PCARD(i), gy = c.y + 320, cx = c.x + c.w / 2, g = el("g", { "data-sky": kind }, svg);
  el("rect", { x: c.x, y: c.y, width: c.w, height: c.h, rx: 18, fill: skyUp(kind) ? "#F3F9FD" : KIT.night }, g);
  if (skyUp(kind)) {
    const G = skyGeom(kind);
    kitSun(g, cx + G.mid + G.dir[0] * SUN_D, gy + G.dir[1] * SUN_D, 24);
    for (let k = 0; k < 8; k++) { const x = (k - 4) * PS, lit = Math.abs(x + PS / 2 - G.mid) < G.n * PS / 2;
      el("rect", { x: cx + x, y: gy, width: PS, height: PS, fill: lit ? (kind === "direct" ? KIT.light : KIT.pale) : "#fff", stroke: "#777", "stroke-width": 2, "data-lit": lit ? 1 : 0 }, g); }
    G.feet.forEach(x => { const len = 165 - (x - G.mid) * G.dir[0];   // the three arrows start side by side, so none touches the Sun
      kitArrow(g, cx + x + G.dir[0] * len, gy + G.dir[1] * len, cx + x + G.dir[0] * 2, gy + G.dir[1] * 2, KIT.light, 5, 18); });
  } else [[60, 70], [130, 120], [215, 60], [290, 130], [360, 80], [90, 190], [330, 210], [200, 170]].forEach(([x, y]) => el("circle", { cx: c.x + x, cy: c.y + y, r: 2.5, fill: "#fff" }, g));
  const top = gy + (skyUp(kind) ? PS : 0), bot = c.y + c.h;   // the ground fills the bottom of the card
  el("path", { d: `M${c.x},${top} H${c.x + c.w} V${bot - 18} a18,18 0 0 1 -18,18 H${c.x + 18} a18,18 0 0 1 -18,-18 Z`, fill: KIT.ground }, g);
  el("rect", { x: c.x, y: c.y, width: c.w, height: c.h, rx: 18, fill: "none", stroke: "#444", "stroke-width": 4 }, g);
  el("circle", { cx: c.x + 34, cy: c.y + 34, r: 22, fill: "#fff", stroke: "#222", "stroke-width": 3 }, g);
  text(g, c.x + 34, c.y + 43, "AB"[i], { "text-anchor": "middle", "font-size": 26, "font-weight": 700, fill: "#222" });
  text(g, c.x + c.w / 2, c.y + 41, SKY_PLACE, { "text-anchor": "middle", "font-size": 20, "font-weight": 600, fill: skyUp(kind) ? "#222" : "#fff", "data-place": 1 });
  if (done) [[0, skyUp(kind) ? "The Sun is up" : "The Sun is not up"], [1, !skyUp(kind) ? "No sunlight to compare" : skyDirect(kind) ? "Direct" : "Spread out"]].forEach(([k, t]) => {
    const y = c.y + c.h + 36 + k * 46;
    el("circle", { cx: c.x + 24, cy: y - 8, r: 18, fill: CAUSES[k].col }, g);
    text(g, c.x + 24, y, String(k + 1), { "text-anchor": "middle", "font-size": 21, "font-weight": 700, fill: "#fff" });
    text(g, c.x + 54, y, t, { "font-size": 22, "font-weight": 600, fill: "#222" });
  });
}
function drawPair(svg, pair, done) { pair.forEach((k, i) => drawSkyCard(svg, i, k, done)); }

// ---------- sunlight adds heat (Target 2; Adam, 2026-11-30) ----------
// The same energy model as U3-One-Day-Animation.html (SUN_IN and MODEL there): NYC on the equinox, hours by the Sun (noon =
// highest). Sunlight in goes with the Sun's height (noon = 1). Heat out = 0.15 x the ground's temperature, which changes by
// in - out. It runs for 40 days, so every day ends up the same. Coldest about 6:20 AM, warmest about 3:30 PM.
const sunIn = t => Math.max(0, Math.cos(Math.PI * (t - 12) / 12));
const heatOut = (() => {
  const RATE = 0.15, N = 960, dt = 24 / N; let T = 0.32 / RATE, a = [];
  for (let d = 0; d < 40; d++) { a = []; for (let i = 0; i < N; i++) { a.push(T); T += dt * (sunIn(i * dt) - RATE * T); } }
  a.push(a[0]);
  return t => { const i = Math.min(N - 1, Math.floor(t / dt)); return RATE * (a[i] + (a[i + 1] - a[i]) * (t / dt - i)); };
})();
const ARROW = 0.2, arrowsFor = x => Math.round(x / ARROW + 1e-9);   // the tiny extra: 8 AM is exactly 2.5 arrows, so it can't round differently on another computer
// say: "warming" or "cooling" only when the arrows and the model agree, else "same". clear: they also differ by a whole
// arrow or more in the model, so it's safe to ask about.
function heatAt(hour) {
  const t = mod(hour, 24), i = sunIn(t), o = heatOut(t), nIn = arrowsFor(i), nOut = Math.max(1, arrowsFor(o));
  const say = nIn !== nOut && (nIn > nOut) === (i > o) ? (i > o ? "warming" : "cooling") : "same";
  return { t, in: nIn, out: nOut, say, clear: say !== "same" && Math.abs(i - o) >= ARROW };
}
// The times questions ask about (a time listed more than once comes up more often). Level 2 has both halves of the day and
// both answers at the same Sun height (7:30 AM is warming, 4:30 PM is cooling), so students have to compare the arrows.
const HEAT_Q = { day: [11, 11.5, 12, 12.5, 13], night: [20, 21, 22, 23, 24],
  warming: [14, 14, 14, 13.5, 8, 7.5], cooling: [17, 17, 16.5, 17.5] };
const hourName = t => t === 12 ? "noon" : mod(t, 24) === 0 ? "midnight" : clockAt(t).replace(":00", "");
const nArrows = n => `${n} arrow${n === 1 ? "" : "s"}`;
function heatReason(t) {
  const h = heatAt(t), hi = nArrows(h.in), ho = nArrows(h.out);
  if (t < 6 || t > 18) return `The Sun isn't up, so no sunlight comes in. But heat still goes out (${ho}). So the ground cools.`;
  if (h.say === "cooling") return `More heat goes out (${ho}) than sunlight comes in (${hi}). So the ground cools, even though the Sun is up.`;
  if (t > 13) return `The Sun is past its highest point. But more sunlight still comes in (${hi}) than heat goes out (${ho}). So the ground is still warming.`;
  if (t < 11) return `The Sun is low, but the ground is cool, so only a little heat goes out (${ho}). More sunlight comes in (${hi}). So the ground warms.`;
  return `More sunlight comes in (${hi}) than heat goes out (${ho}). So the ground warms.`;
}
function genHeat() {
  const balance = (t, level) => tg({ text: `It's <b>${hourName(t)}</b>. Is the ground <b>warming</b> or <b>cooling</b>?`, choices: [["Warming"], ["Cooling"]],
    answer: heatAt(t).say === "warming" ? 0 : 1, hint: "Count the arrows. Is there more IN or more OUT?", reason: heatReason(t), show: { t }, again: level === 1 ? "balance" : t },
    2, level, "warming or cooling at " + hourName(t));
  const day = rng() < 0.5, t1 = pick(day ? HEAT_Q.day : HEAT_Q.night), qs = [];
  if (rng() < 0.5) {   // each wrong picture has one thing wrong: no heat out, or the wrong sunlight
    const h = heatAt(t1), cards = shuffle([[h.in, h.out, "Fits"], [h.in, 0, "No heat out"], [day ? 0 : 5, h.out, day ? "No sunlight in" : "Sunlight at night"]]);
    qs.push(tg({ text: `Which picture fits <b>${hourName(t1)}</b>?`, choices: cards.map((c, i) => ["Picture " + "ABC"[i]]), answer: cards.findIndex(c => c[2] === "Fits"),
      hint: "First look at the Sun. Is it up? Then check the heat out. Does it ever stop?",
      reason: (day ? `At ${hourName(t1)}, the Sun is high, so a lot of sunlight comes in. ` : `At ${hourName(t1)}, the Sun isn't up, so no sunlight comes in. `) + "Heat still goes out. Heat out never stops.",
      show: { t: t1, cards }, again: "fits" }, 2, 1, "which picture fits " + hourName(t1)));
  } else qs.push(balance(t1, 1));
  qs.push(balance(pick(rng() < 0.5 ? HEAT_Q.warming : HEAT_Q.cooling), 2));
  const prob = { questions: qs, heat: true, shown: null };   // shown: { q, done }, set by showFocus
  prob.draw = svg => {
    const now = prob.shown && prob.questions.includes(prob.shown.q) ? prob.shown : { q: prob.questions[0], done: false };
    drawHeat(svg, HEAT_SHOW || Object.assign({ ask: now.q.show.cards ? null : true, done: now.done }, now.q.show));
  };
  return prob;
}
// New pictures take turns: not the same kind of Level 1 question or the same Level 2 time twice in a row, and not the same
// Level 2 answer 3 times in a row. Other lessons' pictures never count as repeats.
const heatLast = { 1: [], 2: [] };
const heatRepeats = p => u1Repeats(p) || !!(p && p.heat) && p.questions.some(q => { const [b, a] = heatLast[q.level].slice(-2).reverse();
  return (b && b.again === q.again) || (q.level === 2 && a && a.answer === q.answer && b.answer === q.answer); });
function heatNote(p) { u1Note(p); if (p && p.heat) p.questions.forEach(q => heatLast[q.level].push({ again: q.again, answer: q.answer })); }

let HEAT_SHOW = null;   // the tutorial's or the explorer's own picture: { t, move (the slider), say (warming or cooling) } or { pair }
const HEAT_CAM = { a: 30, e: 14 };   // where NYC's sky is seen from: E on the left and W on the right, as on the Sun Tracker
const HBOX = { x: 456, y: 14, w: 432, h: 500 }, HPAIR = i => ({ x: 15 + i * 445, y: 250, w: 425, h: 318 }), HCARD = i => ({ x: 12 + i * 296, y: 292, w: 284, h: 246 });
// Every ground picture has the same 8 places, filled from the left: 5 for sunlight in, then a gap, then 3 for heat out.
function heatPlaces(b) {
  const pad = b.w * 0.035, gap = b.w * 0.07, s = (b.w - 2 * pad - gap) / 8, row = (n, x0) => Array.from({ length: n }, (_, k) => x0 + s * (k + 0.5));
  return { s, mid: b.x + pad + 5 * s + gap / 2, gy: b.y + b.h - Math.min(84, b.h * 0.2), top: b.y + 56, in: row(5, b.x + pad), out: row(3, b.x + pad + 5 * s + gap) };
}
function wavyArrow(svg, x, y1, y2, w, amp, head) {   // heat out: a wavy red arrow straight up, its tip at (x, y2)
  const end = y2 + head * 0.8, n = 6, h = (y1 - end) / n; let d = `M${x},${y1}`;
  for (let i = 0; i < n; i++) d += ` Q${(x + (i % 2 ? -2 : 2) * amp).toFixed(1)},${(y1 - h * (i + 0.5)).toFixed(1)} ${x},${(y1 - h * (i + 1)).toFixed(1)}`;
  el("path", { d, fill: "none", stroke: "#D7263D", "stroke-width": w, "stroke-linejoin": "round" }, svg);
  el("polygon", { points: `${x},${y2} ${x - head * 0.45},${end + 2} ${x + head * 0.45},${end + 2}`, fill: "#D7263D" }, svg);
}
function drawGround(svg, b, nIn, nOut) {
  const H = heatPlaces(b), big = b.w > 400, g = el("g", { class: "heatGround" }, svg), bot = b.y + b.h;
  el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 18, fill: "#fff" }, g);
  el("path", { d: `M${b.x},${H.gy} H${b.x + b.w} V${bot - 18} a18,18 0 0 1 -18,18 H${b.x + 18} a18,18 0 0 1 -18,-18 Z`, fill: KIT.ground }, g);
  text(g, b.x + b.w / 2, bot - 14, "ground", { "text-anchor": "middle", "font-size": big ? 20 : 17, "font-weight": 600, fill: "#fff" });
  el("line", { x1: H.mid, y1: b.y + 14, x2: H.mid, y2: H.gy, stroke: "#999", "stroke-width": 2, "stroke-dasharray": "5 6" }, g);
  [["Sunlight IN", H.in, "#A8500A"], ["Heat OUT", H.out, "#B3152B"]].forEach(([t, xs, fill]) =>
    text(g, (xs[0] + xs[xs.length - 1]) / 2, b.y + 36, t, { "text-anchor": "middle", "font-size": big ? 23 : 17, "font-weight": 700, fill }));
  H.in.slice(0, nIn).forEach(x => kitArrow(el("g", { class: "heatIn" }, g), x, H.top, x, H.gy + (big ? 20 : 14), KIT.light, big ? 8 : 6, big ? 26 : 19));
  H.out.slice(0, nOut).forEach(x => wavyArrow(el("g", { class: "heatOut" }, g), x, H.gy, H.top, big ? 6 : 4.5, big ? 8 : 5.5, big ? 26 : 19));
  el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 18, fill: "none", stroke: "#444", "stroke-width": 4 }, g);
  return g;
}
function heatSky(svg, t, x, y, w) {   // NYC's sky at time t
  const box = el("svg", { class: "heatSky", x, y, width: w, height: w * 300 / 440, viewBox: "48 42 344 234.5" }, svg);   // cropped, so the dome fills the box
  paintSky(box, { lat: 40.7, al: (mod(t, 24) - 12) * 15 }, { basis: camBasis(HEAT_CAM.a, HEAT_CAM.e), decl: 0, marks: [6, 8, 10, 12, 14, 16, 18], title: "", sub: "", label: "NYC", simple: true });
  el("rect", { x, y, width: w, height: w * 300 / 440, rx: 8, fill: "none", stroke: "#ccc", "stroke-width": 1.5 }, svg);
}
function heatSun(t) { const d = sunHeight(40.7, 0, t); return Math.abs(d) < HORIZON ? "Sun: on the horizon" : d < 0 ? "Sun: not up" : `Sun: ${Math.round(d)}° high`; }
const heatTitle = t => hourName(t).replace(/^./, m => m.toUpperCase());
function heatBadge(svg, b, i) {
  el("circle", { cx: b.x + 24, cy: b.y - 24, r: 19, fill: "#fff", stroke: "#222", "stroke-width": 3 }, svg);
  text(svg, b.x + 24, b.y - 15.5, "ABC"[i], { "text-anchor": "middle", "font-size": 25, "font-weight": 700, fill: "#222" });
}
function heatBalance(svg, h, x, y, w) {   // the answer in words and color, from the arrows and the model together
  const same = h.say === "same";
  el("rect", { class: "heatSay", x, y, width: w, height: 92, rx: 14, fill: same ? "#F1F1F1" : h.say === "warming" ? "#FDE3C8" : "#D6E4F0", stroke: "#444", "stroke-width": 3 }, svg);
  (same ? ["IN and OUT are", "about the same"] : [`More ${h.say === "warming" ? "IN than OUT" : "OUT than IN"}:`, "the ground is " + h.say])
    .forEach((t, k) => text(svg, x + w / 2, y + 39 + k * 33, t, { "text-anchor": "middle", "font-size": 25, "font-weight": k || same ? 700 : 400, fill: "#222" }));
}
// The ground's temperature over the day, from the same model as the arrows (heatOut / RATE), no units. Adam, 2026-12-09 12:28:
// "This should probably have the temperature graph at the top, instead of the sky views, with the two times marked and arrows
// going to the energy balance images below" and, for the questions, "both the temperature graph and the sky view, and maybe
// they can toggle on and off". Returns where each marked time sits on the curve.
const heatTemp = t => heatOut(mod(t, 24)) / 0.15;
const HEAT_TRANGE = (() => { let lo = 1e9, hi = -1e9; for (let t = 0; t <= 24; t += 0.25) { const v = heatTemp(t); lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; })();
function heatGraph(svg, b, marks, big) {
  const g = el("g", { class: "heatGraph" }, svg), fs = big ? 17 : 14, x0 = b.x + (big ? 66 : 52), x1 = b.x + b.w - 12, y0 = b.y + (big ? 34 : 26), y1 = b.y + b.h - (big ? 30 : 24);
  const X = t => x0 + (x1 - x0) * t / 24, [lo, hi] = HEAT_TRANGE, Y = v => y1 - (y1 - y0) * (v - lo) / (hi - lo);
  el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: "#fff", stroke: "#ccc", "stroke-width": 1.5 }, g);
  [[0, 6], [18, 24]].forEach(([a, c]) => el("rect", { x: X(a), y: y0, width: X(c) - X(a), height: y1 - y0, fill: "#1d2a44", "fill-opacity": 0.1 }, g));   // night
  text(g, b.x + 12, b.y + (big ? 24 : 19), "Ground temperature over one day", { "font-size": fs + 1, "font-weight": 700, fill: "#222" });
  text(g, x0 - 8, y0 + 6, "warmer", { "text-anchor": "end", "font-size": fs - 1, fill: "#555" });
  text(g, x0 - 8, y1, "cooler", { "text-anchor": "end", "font-size": fs - 1, fill: "#555" });
  el("line", { x1: x0, y1: y1, x2: x1, y2: y1, stroke: "#888", "stroke-width": 1.5 }, g); el("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: "#888", "stroke-width": 1.5 }, g);
  [[0, "midnight"], [6, "6 AM"], [12, "noon"], [18, "6 PM"], [24, "midnight"]].forEach(([t, s]) => {
    el("line", { x1: X(t), y1: y1, x2: X(t), y2: y1 + 5, stroke: "#888", "stroke-width": 1.5 }, g);
    text(g, X(t), y1 + fs + 4, s, { "text-anchor": t === 0 ? "start" : t === 24 ? "end" : "middle", "font-size": fs - 1, fill: "#555" }); });
  let d = ""; for (let t = 0; t <= 24.001; t += 0.25) d += (d ? " L" : "M") + X(t).toFixed(1) + "," + Y(heatTemp(t)).toFixed(1);
  el("path", { d, fill: "none", stroke: "#D7263D", "stroke-width": big ? 4 : 3.5, "stroke-linejoin": "round" }, g);
  return marks.map(t => { const p = { x: X(mod(t, 24) || (t ? 24 : 0)), y: Y(heatTemp(t)) };
    el("line", { x1: p.x, y1: y0, x2: p.x, y2: y1, stroke: "#444", "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    el("circle", { cx: p.x, cy: p.y, r: big ? 9 : 7, fill: "#fff", stroke: "#222", "stroke-width": 3 }, g); return p; });
}
const HEAT_VIEW_KEY = "u3pp-heat-view";
let HEAT_VIEW = { sky: true, graph: true }; try { const v = JSON.parse(localStorage.getItem(HEAT_VIEW_KEY)); if (v) HEAT_VIEW = Object.assign(HEAT_VIEW, v); } catch (e) { }
// v: { t, say or done (show warming or cooling), ask (an empty box for it), cards (the 3 pictures to pick from) } or { pair: [time, time] }
function drawHeat(svg, v) {
  if (v.pair) {   // the graph across the top, each time marked, an arrow from each mark down to its picture
    const ps = heatGraph(svg, { x: 15, y: 6, w: 870, h: 196 }, v.pair, true);
    v.pair.forEach((t, i) => { const b = HPAIR(i), h = heatAt(t), p = ps[i], bx = b.x + b.w / 2, lx = Math.max(b.x + 4, Math.min(b.x + b.w - 4, bx));
      drawGround(svg, b, h.in, h.out);
      kitArrow(svg, p.x, p.y + 12, lx, b.y - 6, "#555", 3.5, 14);
      text(svg, i ? b.x + b.w - 8 : b.x + 8, 230, `${heatTitle(t)} · ${heatSun(t)}`, { "text-anchor": i ? "end" : "start", "font-size": 20, "font-weight": 700, fill: "#7a5c00" }); });
    return; }
  const h = heatAt(v.t);
  text(svg, 14, 46, heatTitle(v.t), { "font-size": 36, "font-weight": 700, class: "heatClock" });
  text(svg, v.cards ? 14 : 440, v.cards ? 112 : 44, heatSun(v.t), { class: "heatHigh", "text-anchor": v.cards ? "start" : "end", "font-size": 22, "font-weight": 600, fill: "#7a5c00" });
  text(svg, 14, 74, "New York City, spring or fall equinox", { "font-size": 17, fill: "#555" });
  if (v.cards) {
    if (HEAT_VIEW.sky) heatSky(svg, v.t, 460, 4, 350);
    if (HEAT_VIEW.graph) heatGraph(svg, HEAT_VIEW.sky ? { x: 14, y: 160, w: 436, h: 84 } : { x: 460, y: 8, w: 425, h: 270 }, [v.t], false);
    text(svg, 14, 150, "More arrows = more energy", { "font-size": 20, "font-weight": 600, fill: "#444" });
    v.cards.forEach(([i, o, why], k) => { const b = HCARD(k), g = drawGround(svg, b, i, o); heatBadge(svg, b, k);
      if (v.done) { if (why === "Fits") el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 18, fill: "none", stroke: "#1e8449", "stroke-width": 8 }, svg); else g.setAttribute("opacity", 0.6);
        text(svg, b.x + b.w / 2, b.y + b.h + 34, (why === "Fits" ? "✓ " : "✗ ") + why, { "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: why === "Fits" ? "#1e8449" : "#A04000" }); } });
    return;
  }
  if (HEAT_VIEW.sky && HEAT_VIEW.graph) { heatSky(svg, v.t, 71, 90, 310); heatGraph(svg, { x: 10, y: 302, w: 432, h: 100 }, [v.t], false); }
  else if (HEAT_VIEW.sky) heatSky(svg, v.t, 10, 92, 432);
  else if (HEAT_VIEW.graph) heatGraph(svg, { x: 10, y: 100, w: 432, h: 296 }, [v.t], false);
  drawGround(svg, HBOX, h.in, h.out);
  text(svg, HBOX.x + HBOX.w / 2, 554, "More arrows = more energy", { "text-anchor": "middle", "font-size": 21, "font-weight": 600, fill: "#444" });
  if (v.say || v.done) heatBalance(svg, h, 10, 408, 432);
  else if (v.ask) { el("rect", { x: 10, y: 408, width: 432, height: 92, rx: 14, fill: "#fff", stroke: "#888", "stroke-width": 3, "stroke-dasharray": "12 8" }, svg);
    text(svg, 226, 463, "Warming or cooling?", { "text-anchor": "middle", "font-size": 25, "font-weight": 600, fill: "#555" }); }
}

// ---------- lesson id 7: rotation vs. revolution (target 3) ----------
// Adam, 2026-11-30: "mostly vocab": picture questions that set the level, and a simple sim: Earth spins as it orbits, with a
// day counter and buttons to show only the spin or only the orbit. Turned on 2026-12-14 for class Tue 12/15.
// The picture: the Sun and Earth's orbit seen from above the North Pole (both motions go counterclockwise from there), and on
// the right a big Earth from the same view, with one red city, to watch the spin. A day = one spin; a year = 365 days.
const ORB = { cx: 265, cy: 296, R: 205, sunR: 40, er: 22, big: { x: 712, y: 318, r: 118 } };
const ORB_YEAR = 365;
const orbAng = d => 2 * Math.PI * d / ORB_YEAR;                         // how far around the Sun after d days (0 = right, counterclockwise)
const orbAt = d => [ORB.cx + ORB.R * Math.cos(orbAng(d)), ORB.cy - ORB.R * Math.sin(orbAng(d))];
let ORB_SHOW = null, ORB_TOUR = null;   // ORB_TOUR: a tutorial step's own picture (orbShow)   // the sim: { day, mode: "both" | "spin" | "orbit", fast } (tutorial steps and the "Spin and orbit sim" button)
// Adam, 2026-12-14: "should use the 3d globe from the other sims"; "does not have the tilt accurately reflected"; "Day 0 should be an
// equinox, and also we should see real calendar days"; "drag on the earth to pan the camera, and on the orbit view as well".
// Each Earth is the site's globe (drawGlobe's layers: continents, grid lines, the glow, the night half) with the real tilt.
// The orbit's frame: x = right and y = up in the straight-down picture, z = up out of the orbit (its north side). Day 0 is the
// March equinox (Mar 20) with Earth on the right. The North Pole leans 23.4 degrees toward the picture's bottom, the same way all
// year: sideways to the sunlight at the equinoxes (day 0 on the right, ~day 182 on the left), toward the Sun in June (Earth at
// the top) and away in December (Earth at the bottom). The orbit is drawn as a circle covered at an even speed (NOT TO SCALE).
const ORB_TILT = 23.44, ORB_CITY = { lat: 40.7, lon: -74 };   // the red city sits where New York City is on the map
const ORB_START = Date.UTC(2026, 2, 20);   // day 0: the March equinox (a year with no Feb 29 after it, so day 365 is Mar 20 again)
const orbDate = d => new Date(ORB_START + Math.floor(d + 1e-6) * 864e5).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const ORB_AX = (() => { const e = ORB_TILT * rad; return { X: [1, 0, 0], Y: [0, Math.cos(e), Math.sin(e)], Z: [0, -Math.sin(e), Math.cos(e)] }; })();   // Earth's own axes, in the orbit's frame
const orbToEarth = w => [dot(w, ORB_AX.X), dot(w, ORB_AX.Y), dot(w, ORB_AX.Z)];
const orbFromEarth = v => [0, 1, 2].map(i => v[0] * ORB_AX.X[i] + v[1] * ORB_AX.Y[i] + v[2] * ORB_AX.Z[i]);
const ORB_TOP = { a: -90, e: 90 };   // straight down on the orbit (the questions always use it)
// The sim's starting views (Adam, 2026-12-14 14:13, from a screenshot): the orbit seen from 30 degrees up, from the side away
// from day 0's Earth, so Earth starts at the back of the orbit with the Sun in front; the close-up straight down, turned the same
// way, so the sunlight comes from the bottom and the North Pole leans right. "Reset view" comes back here.
const ORB_SIM_V = { a: 180, e: 30 }, ORB_SIM_V2 = { a: 180, e: 90 };
const orbCamE = v => makeCam(v.a, v.e);   // a view, as a camera in the orbit's frame
const orbSunE = sunAng => [Math.cos(sunAng), Math.sin(sunAng), 0];   // sunAng: the Sun's direction from Earth, in the orbit's plane
const orbSunAl = sunAng => { const S = orbToEarth(orbSunE(sunAng)); return Math.atan2(S[1], S[0]) / rad; };   // the Sun's direction around Earth's axis
const orbPsiFor = (sunAng, hourDeg) => orbSunAl(sunAng) + hourDeg - ORB_CITY.lon;   // how far the map is turned so the city's sun time is hourDeg (0 = noon, 180 = midnight)
function orbPsi(day, mode) {   // the map's turn in the sim; "orbit" mode: Earth doesn't spin, so the map keeps day 0's turn
  if (mode === "orbit") return orbPsiFor(sunFrom(...orbAt(0)), 180);
  return orbPsiFor(sunFrom(...orbAt(mode === "spin" ? 0 : day)), 360 * (day % 1) - 180);
}
const orbCityDay = (psi, sunAng) => dot(orbFromEarth(pos(ORB_CITY.lat, ORB_CITY.lon + psi)), orbSunE(sunAng)) > 0;   // is the red city in daylight?
function orbNightPath(x, y, r, S) {   // the night part of the globe's disk; S = the sunlight's direction in the picture (right, up, toward you)
  if (S[2] > 0.995) return null;
  if (S[2] < -0.995) return `M${x - r},${y}A${r},${r} 0 1 0 ${x + r},${y}A${r},${r} 0 1 0 ${x - r},${y}Z`;
  const n1 = Math.hypot(S[0], S[1]), e1 = [S[1] / n1, -S[0] / n1, 0];   // where the day/night line meets the globe's edge
  let e2 = cross(S, e1); if (e2[2] < 0) e2 = e2.map(v => -v);   // the half of the day/night line on the near side
  const pts = [];
  for (let i = 0; i <= 60; i++) { const t = Math.PI * i / 60; pts.push([Math.cos(t) * e1[0] + Math.sin(t) * e2[0], Math.cos(t) * e1[1] + Math.sin(t) * e2[1]]); }
  const fa = Math.atan2(-e1[1], -e1[0]), m = [-S[0] / n1, -S[1] / n1], dir = Math.cos(fa + Math.PI / 2) * m[0] + Math.sin(fa + Math.PI / 2) * m[1] > 0 ? 1 : -1;
  for (let i = 1; i < 60; i++) { const f = fa + dir * Math.PI * i / 60; pts.push([Math.cos(f), Math.sin(f)]); }   // around the edge on the night side
  return "M" + pts.map(q => (x + r * q[0]).toFixed(1) + "," + (y - r * q[1]).toFixed(1)).join("L") + "Z";
}
function orbEarth(svg, x, y, r, sunAng, psi, opts) {   // sunAng: the Sun's direction (orbit plane, radians); psi: the map's turn (degrees), or null (no city); opts.view: the camera
  opts = opts || {};
  const c = orbCamE(opts.view || ORB_TOP), cam = { R: orbToEarth(c.R), U: orbToEarth(c.U), C: orbToEarth(c.C), a: 0, e: 0, roll: 0 };
  const sc = mkScene(cam, true, { R: r, cx: x, cy: y, lon0: 0, sunLeft: false }), SE = orbSunE(sunAng), S = [dot(SE, c.R), dot(SE, c.U), dot(SE, c.C)];
  const g = el("g", { class: opts.cls || "orbEarth" }, svg), big = r > 40, city = psi !== null && psi !== undefined, shift = city ? psi : 0;
  const ax = big ? 1.3 : 1.6, axle = (u, v) => { const a = sc.P(u), b = sc.P(v); el("line", { class: "orbAxle", x1: a.x.toFixed(1), y1: a.y.toFixed(1), x2: b.x.toFixed(1), y2: b.y.toFixed(1), stroke: "#8a8f98", "stroke-width": big ? 7 : 3, "stroke-linecap": "round" }, g); };
  if (opts.axle) axle([0, 0, ax], [0, 0, -ax]);   // the axis as a classroom globe's axle (as in Lesson 10), so the tilt shows from any side; the globe covers the middle
  el("circle", { cx: x, cy: y, r, fill: "#d9ecf8" }, g);   // the globe's center (the self-test reads the first circle)
  if (r >= 20 && !opts.blur) drawLand(g, sc, shift);   // spinning fast: the continents would only flicker
  if (big) { const q = S.map(v => Math.round(v * 50) / 50);   // the glow (rounded, so the image can be reused while the year plays)
    el("image", { href: shadeImage({ cam: { R: [q[0]], U: [q[1]], C: [q[2]] }, R: r }), x: x - r, y: y - r, width: 2 * r, height: 2 * r }, g); }
  if (big) {
    const grat = el("g", { fill: "none", stroke: "#6f97b8", "stroke-width": 1.2, "stroke-opacity": 0.5 }, g);
    for (const lat of [-60, -40, -20, 20, 40, 60, 80]) el("path", { d: curve(latPts(sc, lat)) }, grat);
    if (!opts.blur) for (let k = 0; k < 12; k++) el("path", { d: curve(lonPts(sc, shift + 30 * k, -80, 80)) }, grat);
    el("path", { d: curve(latPts(sc, 0)), fill: "none", stroke: "#2f5f8a", "stroke-width": 2.5, "stroke-dasharray": "10 7" }, g);   // the equator
  }
  const night = orbNightPath(x, y, r, S); if (night) el("path", { d: night, fill: "#1d2a44", "fill-opacity": 0.5 }, g);
  el("circle", { cx: x, cy: y, r, fill: "none", stroke: "#2f5f8a", "stroke-width": big ? 3 : 2 }, g);
  if (opts.axle) for (const z of [1, -1]) if (sc.P([0, 0, z]).z > 0) axle([0, 0, z], [0, 0, ax * z]);   // the axle's ends on the near side
  const np = sc.P([0, 0, 1]);
  if (np.z > 0.02) el("circle", { class: "orbPole", cx: np.x.toFixed(1), cy: np.y.toFixed(1), r: big ? 6 : r >= 20 ? 3 : 2, fill: "#222" }, g);   // the North Pole
  if (city) {
    if (opts.blur) el("path", { d: curve(latPts(sc, ORB_CITY.lat)), fill: "none", stroke: "#d7263d", "stroke-width": big ? 7 : 3, "stroke-opacity": 0.45 }, g);
    else { const cp = sc.P(pos(ORB_CITY.lat, ORB_CITY.lon + psi));
      if (cp.z > 0.02) el("circle", { class: "orbCity", cx: cp.x.toFixed(1), cy: cp.y.toFixed(1), r: big ? 8 : 4, fill: "#d7263d", stroke: "#fff", "stroke-width": big ? 2.5 : 1.5 }, g); }
  }
  return g;
}
function orbSpinArrow(svg, x, y, r, col, w, cls) {   // counterclockwise around a center, most of the way round
  const a0 = 200 * rad, a1 = 470 * rad, P = a => [x + r * Math.cos(a), y - r * Math.sin(a)], [x0, y0] = P(a0), [x1, y1] = P(a1);
  const g = el("g", { class: cls || "spinArrowQ", "data-kind": "rotation" }, svg);
  const arcD = `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 1 0 ${x1.toFixed(1)},${y1.toFixed(1)}`;
  el("path", { d: arcD, fill: "none", stroke: "#fff", "stroke-width": w + 4 }, g);   // a white edge, as on the globe's spin arrow
  el("path", { d: arcD, fill: "none", stroke: col, "stroke-width": w, "stroke-linecap": "round" }, g);
  const t = [-Math.sin(a1), -Math.cos(a1)], h = w * 2.6, n = [t[1], -t[0]];   // the tip points along the circle, counterclockwise
  el("polygon", { points: [[x1 + t[0] * h, y1 + t[1] * h], [x1 + n[0] * h * 0.6, y1 + n[1] * h * 0.6], [x1 - n[0] * h * 0.6, y1 - n[1] * h * 0.6]].map(p => p.map(v => v.toFixed(1)).join(",")).join(" "), fill: col }, g);
  return g;
}
// The sim's rotation arrow (Adam, 2026-12-14 14:24: "should turn with the Earth to go around the equator"): a ring in the equator's
// plane, a little bigger than the globe, seen by the same camera, so it tilts with the axis and turns with the view. The part behind
// the globe is hidden. It runs three quarters of the way round, eastward (counterclockwise seen from above the North Pole), and its tip
// is on the side facing you. (The question pictures keep the flat arrow: they always look straight down.)
function orbSpinRing(svg, x, y, r, gap, view, col, w, cls) {
  const c = orbCamE(view || ORB_TOP), C = orbToEarth(c.C), Rr = orbToEarth(c.R), Ur = orbToEarth(c.U), k = (r + gap) / r;
  const P = f => { const v = [k * Math.cos(f), k * Math.sin(f), 0]; return { x: x + r * dot(v, Rr), y: y - r * dot(v, Ur), z: dot(v, C) }; };
  const fc = Math.hypot(C[0], C[1]) > 0.05 ? Math.atan2(C[1], C[0]) : 0, f0 = fc - 200 * rad, f1 = fc + 70 * rad;   // fc: the side facing you
  const seen = q => q.z >= 0 || Math.hypot(q.x - x, q.y - y) > r + w / 2;   // behind the globe's disk: hidden
  const g = el("g", { class: cls || "orbSpinRing", "data-kind": "rotation" }, svg), runs = []; let cur = null;
  for (let i = 0; i <= 120; i++) { const q = P(f0 + (f1 - f0) * i / 120);
    if (seen(q)) { if (!cur) runs.push(cur = []); cur.push(q); } else cur = null; }
  for (const run of runs) if (run.length > 1) { const d = "M" + run.map(q => q.x.toFixed(1) + "," + q.y.toFixed(1)).join("L");
    el("path", { d, fill: "none", stroke: "#fff", "stroke-width": w + 4, "stroke-linejoin": "round" }, g);
    el("path", { d, fill: "none", stroke: col, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }, g); }
  const e = P(f1), b = P(f1 - 0.06), m = Math.hypot(e.x - b.x, e.y - b.y);
  if (seen(e) && m > 0.01) { const t = [(e.x - b.x) / m, (e.y - b.y) / m], n = [-t[1], t[0]], h = w * 2.6;
    el("polygon", { points: [[e.x + t[0] * h, e.y + t[1] * h], [e.x + n[0] * h * 0.6, e.y + n[1] * h * 0.6], [e.x - n[0] * h * 0.6, e.y - n[1] * h * 0.6]].map(p => p.map(v => v.toFixed(1)).join(",")).join(" "), fill: col }, g); }
  return g;
}
function orbPathArrow(svg, d0, d1, col, w, cls) {   // along the orbit, from day d0 to day d1 (counterclockwise)
  const g = el("g", { class: cls || "orbitArrowQ", "data-kind": "revolution" }, svg), [x0, y0] = orbAt(d0), [x1, y1] = orbAt(d1), big = orbAng(d1) - orbAng(d0) > Math.PI ? 1 : 0;
  el("path", { d: `M${x0.toFixed(1)},${y0.toFixed(1)} A${ORB.R},${ORB.R} 0 ${big} 0 ${x1.toFixed(1)},${y1.toFixed(1)}`, fill: "none", stroke: col, "stroke-width": w, "stroke-linecap": "round" }, g);
  const a = orbAng(d1), t = [-Math.sin(a), -Math.cos(a)], h = w * 2.6, n = [t[1], -t[0]];
  el("polygon", { points: [[x1 + t[0] * h, y1 + t[1] * h], [x1 + n[0] * h * 0.6, y1 + n[1] * h * 0.6], [x1 - n[0] * h * 0.6, y1 - n[1] * h * 0.6]].map(p => p.map(v => v.toFixed(1)).join(",")).join(" "), fill: col }, g);
  return g;
}
function orbBase(svg, opts) {   // the Sun and Earth's path, drawn like the symbol kit (ACT2-VISUAL-KEY): the orbit nearly a circle
  opts = opts || {};
  el("circle", { cx: ORB.cx, cy: ORB.cy, r: ORB.R, fill: "none", stroke: opts.green ? "#2E9E5B" : "#9aa5b1", "stroke-width": opts.green ? 3 : 2, "stroke-dasharray": opts.green ? "" : "7 7", class: "orbPath" }, svg);
  kitSun(svg, ORB.cx, ORB.cy, ORB.sunR * 0.72);
  text(svg, ORB.cx, ORB.cy + 7, "Sun", { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "#5a4300" });
  text(svg, 14, 24, "Looking down on the North Pole", { "font-size": 16, fill: "#555" });
  text(svg, W - 12, H - 10, "NOT TO SCALE", { "text-anchor": "end", "font-size": 13, "font-weight": 700, fill: "#888", "letter-spacing": 1 });
}
// Months on the orbit (Adam, 2026-12-14 19:42, for students with weak number sense: count months or seasons instead of working out
// fractions of 365): Mar, Jun, Sep, Dec at the quarter points (days 0, 91, 182, 274: Mar 20, Jun 19, Sep 18, Dec 19), a tick on the
// path and the name beside it. P(day) -> the point; place(q) -> where the name goes; skip(day): hidden under a big Earth or its arrow.
const ORB_MONTHS = [[0, "Mar"], [ORB_YEAR / 4, "Jun"], [ORB_YEAR / 2, "Sep"], [3 * ORB_YEAR / 4, "Dec"]];
const orbNear = (a, b, n) => Math.abs(mod(a - b + ORB_YEAR / 2, ORB_YEAR) - ORB_YEAR / 2) < n;
function orbMonths(svg, P, place, skip) {
  const g = el("g", { class: "orbMonths" }, svg);
  ORB_MONTHS.forEach(([d, m]) => { if (skip && skip(d)) return; const q = P(d), L = place(q);
    el("circle", { cx: q.x.toFixed(1), cy: q.y.toFixed(1), r: 4.5, fill: "#666" }, g);
    text(g, L.x, L.y + 6, m, Object.assign({ "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "#555", class: "orbMonth" }, HALO)); });
}
const sunFrom = (x, y) => Math.atan2(-(ORB.cy - y), ORB.cx - x);   // screen angle (counterclockwise) from a point toward the Sun
// q.show: { kind: "arrow", which } | { kind: "rot" } | { kind: "rev" } | { kind: "daynight" } | { kind: "since", f } | { kind: "where", spots: [[letter, days]], n }
function drawOrbitQ(svg, v, done) {
  Object.assign(ORB, { cx: 450, cy: 296, R: 205 });   // the questions: the orbit in the middle (the sim moves it left and down, for the close-up and the counters)
  orbBase(svg);
  const one = v.kind !== "since" && v.kind !== "where";   // one big Earth on the orbit: no month under it or its spin arrow
  orbMonths(svg, d => { const [x, y] = orbAt(d); return { x, y }; }, q => { const u = [ORB.cx - q.x, ORB.cy - q.y], m = Math.hypot(...u); return { x: q.x + u[0] / m * 54, y: q.y + u[1] / m * 50 }; },   // inside the orbit, clear of a Start or Now Earth
    d => one && orbNear(d, v.day || 40, 30));
  const lab = (x, y, s, col, a) => text(svg, x, y, s, Object.assign({ "font-size": 20, "font-weight": 700, fill: col || "#222" }, HALO, a || {}));
  if (v.kind === "since") {
    const d1 = v.f * ORB_YEAR;
    const [x0, y0] = orbAt(0); orbEarth(svg, x0, y0, ORB.er, sunFrom(x0, y0), null, { cls: "orbStart" }).setAttribute("opacity", 0.45);
    lab(x0 + 30, y0 + 7, "Start", "#555");
    if (v.f < 1) { orbPathArrow(svg, 2, d1 - 9, "#444", 4, "orbTrail"); const [x1, y1] = orbAt(d1); orbEarth(svg, x1, y1, ORB.er, sunFrom(x1, y1), null, { cls: "orbNow" });
      lab(x1 + (x1 < ORB.cx ? -30 : 30), y1 + (y1 < ORB.cy ? -26 : 40), "Now", "#222", { "text-anchor": x1 < ORB.cx ? "end" : "start" }); }
    else { orbPathArrow(svg, 6, ORB_YEAR - 10, "#444", 4, "orbTrail"); lab(x0 + 30, y0 + 32, "Now: back at Start", "#222", { "font-size": 18 }); }
    if (done) lab(450, 556, v.f === 1 ? "All the way around: 1 year" : `${["", "1/4", "1/2", "3/4"][Math.round(v.f * 4)]} of the way around`, "#1e8449", { "font-size": 22, "text-anchor": "middle" });
    return;
  }
  if (v.kind === "where") {
    const [x0, y0] = orbAt(0); orbEarth(svg, x0, y0, 13, sunFrom(x0, y0), null, { cls: "orbStart" });
    lab(x0 - 4, y0 + 40, "Start", "#555", { "text-anchor": "middle" });
    v.spots.forEach(([L, d]) => { const [x, y] = orbAt(d), out = 1 + 48 / ORB.R, tx = ORB.cx + (x - ORB.cx) * out, ty = ORB.cy + (y - ORB.cy) * out;
      const g = el("g", { class: "orbSpot", "data-letter": L, "data-day": d }, svg);
      el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 9, fill: "#fff", stroke: "#222", "stroke-width": 2 }, g);
      el("circle", { cx: tx.toFixed(1), cy: ty.toFixed(1), r: 17, fill: "#fff", stroke: done && d === v.ans ? "#1e8449" : "#222", "stroke-width": done && d === v.ans ? 5 : 2.5 }, g);
      text(g, tx, ty + 7, L, { "text-anchor": "middle", "font-size": 21, "font-weight": 700, fill: "#222" }); });
    return;
  }
  // one Earth, big, on the orbit: the arrow and day/night questions
  const d = v.day || 40, [x, y] = orbAt(d), r = 46, s = sunFrom(x, y);
  orbEarth(svg, x, y, r, s, orbPsiFor(s, 126), { cls: "orbNow" });   // the city at about 8:30 PM
  const gray = "#444";   // "which motion?": both arrows the same color, so only the shape tells (no color give-away)
  if (v.kind === "arrow" && v.which === "rotation") orbSpinArrow(svg, x, y, r + 16, gray, 6);
  if (v.kind === "arrow" && v.which === "revolution") orbPathArrow(svg, d + 18, d + 75, gray, 6);
  if (v.kind === "rot") orbSpinArrow(svg, x, y, r + 16, "#7B3FA0", 6);   // named in the question: the kit's colors
  if (v.kind === "rev") orbPathArrow(svg, d + 18, d + 75, "#2E9E5B", 6);
  if (v.kind === "both") { orbSpinArrow(svg, x, y, r + 16, "#7B3FA0", 6); orbPathArrow(svg, d + 18, d + 75, "#2E9E5B", 6); }
  if (v.kind === "count") { orbSpinArrow(svg, x, y, r + 16, "#7B3FA0", 6); orbPathArrow(svg, d + 18, d + 75, "#2E9E5B", 6); }   // both named in the question
  if (v.kind === "pick") {   // "which arrow?": both gray (no color give-away), each with a letter
    const badge = (bx, by, L) => { el("circle", { cx: bx.toFixed(1), cy: by.toFixed(1), r: 17, fill: "#fff", stroke: "#222", "stroke-width": 2.5 }, svg);
      text(svg, bx, by + 7, L, { "text-anchor": "middle", "font-size": 21, "font-weight": 700, fill: "#222", class: "pickLetter" }); };
    orbSpinArrow(svg, x, y, r + 16, gray, 6).setAttribute("data-letter", v.letters[0]);
    orbPathArrow(svg, d + 18, d + 75, gray, 6).setAttribute("data-letter", v.letters[1]);
    const u = [(x - ORB.cx) / ORB.R, (y - ORB.cy) / ORB.R]; badge(x + u[0] * (r + 46), y + u[1] * (r + 46), v.letters[0]);   // outside Earth, away from the Sun
    const [mx, my] = orbAt(d + 46), out = 1 + 34 / ORB.R; badge(ORB.cx + (mx - ORB.cx) * out, ORB.cy + (my - ORB.cy) * out, v.letters[1]);   // just outside the path arrow's middle
  }
  if (done && v.doneText) lab(450, 556, v.doneText, "#1e8449", { "font-size": 20, "text-anchor": "middle" });
  if (done && v.kind === "arrow") lab(450, 556, v.which === "rotation" ? "Spinning around itself: rotation" : "Going around the Sun: revolution", "#1e8449", { "font-size": 22, "text-anchor": "middle" });
  if (done && v.kind === "daynight") lab(450, 556, "Rotation turns each city into the day and the night.", "#1e8449", { "font-size": 19, "text-anchor": "middle" });
}
// The sim: the orbit on the left, a big Earth on the right with the city, and the counters.
function drawOrbitSim(svg, o) {
  Object.assign(ORB, { cx: 240, cy: 335, R: 172 });
  const V = o.view || ORB_SIM_V, c = orbCamE(V), Pj = p => ({ x: ORB.cx + ORB.R * dot(p, c.R), y: ORB.cy - ORB.R * dot(p, c.U), z: dot(p, c.C) });
  const at = d => { const t = orbAng(d); return [Math.cos(t), Math.sin(t), 0]; };
  const mode = o.mode, dPos = mode === "spin" ? 0 : o.day, s = orbAng(dPos) + Math.PI, city = orbPsi(o.day, mode), E = Pj(at(dPos));
  // the orbit, the trail so far, the Sun (the nearer of Sun and Earth drawn last)
  el("path", { class: "orbPath", d: "M" + [...Array(121)].map((_, k) => { const q = Pj(at(ORB_YEAR * k / 120)); return q.x.toFixed(1) + "," + q.y.toFixed(1); }).join("L") + "Z", fill: "none", stroke: "#2E9E5B", "stroke-width": 3 }, svg);
  if (mode !== "spin" && o.day > 14) {
    const end = Math.min(o.day, ORB_YEAR - 1.5) - 9, pts = [];
    for (let d = 0; d <= end; d += 2) pts.push(Pj(at(d)));
    pts.push(Pj(at(end)));
    const g = el("g", { class: "orbTrail", "data-kind": "revolution" }, svg), tip = Pj(at(end + 9)), last = pts[pts.length - 1];
    el("path", { d: "M" + pts.map(q => q.x.toFixed(1) + "," + q.y.toFixed(1)).join("L"), fill: "none", stroke: "#2E9E5B", "stroke-width": 6, "stroke-linecap": "round" }, g);
    const ux = tip.x - last.x, uy = tip.y - last.y, m = Math.hypot(ux, uy) || 1, t = [ux / m, uy / m], n = [-t[1], t[0]], h = 15;
    if (m > 3) el("polygon", { points: [[last.x + t[0] * h * 1.2, last.y + t[1] * h * 1.2], [last.x + n[0] * h * 0.6, last.y + n[1] * h * 0.6], [last.x - n[0] * h * 0.6, last.y - n[1] * h * 0.6]].map(p => p.map(v => v.toFixed(1)).join(",")).join(" "), fill: "#2E9E5B" }, g);
  }
  orbMonths(svg, d => Pj(at(d)), q => { const u = [q.x - ORB.cx, q.y - ORB.cy], m = Math.hypot(...u);   // outside the orbit, away from the Sun
      return m > 60 ? { x: q.x + u[0] / m * 26, y: q.y + u[1] / m * 26 } : { x: q.x, y: q.y + (q.z > 0 ? 28 : -24) }; },   // seen edge-on: below the near month, above the far one
    d => orbNear(d, dPos, 22));
  const sun = () => { kitSun(svg, ORB.cx, ORB.cy, ORB.sunR * 0.72); text(svg, ORB.cx, ORB.cy + 7, "Sun", { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "#5a4300" }); };
  const earth = () => { orbEarth(svg, E.x, E.y, ORB.er, s, city, { blur: o.fast && mode !== "orbit", view: V, axle: true }); if (mode !== "orbit") orbSpinRing(svg, E.x, E.y, ORB.er, 10, V, "#7B3FA0", 3, "orbSpinSmall"); };
  if (E.z < 0) { earth(); sun(); } else { sun(); earth(); }
  text(svg, 14, 24, V.e >= 75 ? "Looking down on the North Pole" : V.e >= 25 ? "Looking down at an angle" : "Looking from the side", { "font-size": 16, fill: "#555" });
  text(svg, W - 12, H - 10, "NOT TO SCALE", { "text-anchor": "end", "font-size": 13, "font-weight": 700, fill: "#888", "letter-spacing": 1 });
  // the big Earth: the same Earth, close up, with its own view
  const B = ORB.big, V2 = o.view2 || ORB_SIM_V2, c2 = orbCamE(V2), SE = orbSunE(s), sx = dot(SE, c2.R), sy = dot(SE, c2.U), sl = Math.hypot(sx, sy);
  el("rect", { class: "orbBox", x: B.x - 170, y: 60, width: 340, height: 490, rx: 10, fill: "#fff", stroke: "#ccc", "stroke-width": 1.5 }, svg);
  text(svg, B.x, 92, "Close up: Earth", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: "#222" });
  const lab = { "text-anchor": "middle", "font-size": 15, "font-weight": 600, fill: "#9a7400" };
  if (sl > 0.3) {   // the sunlight arrow, from the Sun's side of the close-up
    const a2 = Math.atan2(sy, sx);
    kitArrow(svg, B.x + Math.cos(a2) * (B.r + 50), B.y - Math.sin(a2) * (B.r + 50), B.x + Math.cos(a2) * (B.r + 22), B.y - Math.sin(a2) * (B.r + 22), KIT.light, 5, 18);   // inside the close-up's box
    if (Math.abs(Math.cos(a2)) > 0.75) {   // Sun to the side: no room beside the arrow, so the label turns on its side by the box's edge (like drawSun's "Sun")
      const right = Math.cos(a2) > 0, tx = right ? B.x + 144 : B.x - 144, ty = B.y - Math.sin(a2) * (B.r + 36) - 52;
      text(svg, tx, ty, "sunlight", Object.assign({}, lab, HALO, { transform: `rotate(${right ? 90 : -90} ${tx} ${ty})` }));
    } else text(svg, B.x + Math.cos(a2) * (B.r + 40), B.y - Math.sin(a2) * (B.r + 40) + (Math.sin(a2) > 0 ? -22 : 34), "sunlight", Object.assign({}, lab, HALO));
  } else text(svg, B.x, 532, dot(SE, c2.C) > 0 ? "The sunlight comes from behind you." : "The sunlight comes from behind Earth.", Object.assign({}, lab, HALO));
  orbEarth(svg, B.x, B.y, B.r, s, city, { blur: o.fast && mode !== "orbit", cls: "orbBig", view: V2, axle: true });
  if (mode !== "orbit") orbSpinRing(svg, B.x, B.y, B.r, 24, V2, "#7B3FA0", 5, "orbSpinBig");   // 24: clears the globe even where the tilt flattens the ring
  const cityDay = orbCityDay(city, s);
  if (!(o.fast && mode !== "orbit")) text(svg, B.x, 122, cityDay ? "The red city: day" : "The red city: night", { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: cityDay ? "#9a7400" : "#1d2a44" });
  const rots = mode === "orbit" ? 0 : Math.floor(o.day + 1e-6), revs = mode === "spin" ? 0 : o.day / ORB_YEAR;
  text(svg, 14, 56, `${orbDate(mode === "spin" ? 0 : o.day)} · Day ${Math.floor(o.day + 1e-6)}`, { "font-size": 26, "font-weight": 700, fill: "#222", class: "orbDay" });
  text(svg, 14, 82, `Rotations (spins): ${rots}`, { "font-size": 17, "font-weight": 600, fill: "#7B3FA0" });
  text(svg, 14, 104, `Revolutions (trips around the Sun): ${revs >= 1 - 1e-6 ? "1" : revs < 0.005 ? "0" : revs.toFixed(2)}`, { "font-size": 17, "font-weight": 600, fill: "#2E9E5B" });
  if (mode === "spin") text(svg, ORB.cx, 548, "Spin only: Earth stays in one spot.", Object.assign({ "text-anchor": "middle", "font-size": 16, "font-weight": 600, fill: "#7B3FA0" }, HALO));
  if (mode === "orbit") ["Orbit only: Earth doesn't spin,", "so the red city keeps pointing the same way."].forEach((t, i) =>   // two lines: one line ran off the left edge
    text(svg, ORB.cx, 538 + 20 * i, t, Object.assign({ "text-anchor": "middle", "font-size": 16, "font-weight": 600, fill: "#2E9E5B" }, HALO)));
}
function genOrbit() {
  // Adam, 2026-12-14 19:03: not much variety. Each kind is equally likely (the two arrow questions were 40% before); new kinds: name the
  // motion, which lettered arrow, the red city's day and night, and (Level 2) counting rotations against revolutions.
  const rotQs = [
    () => tg({ text: "What motion does the <b>arrow</b> show?", choices: [["Rotation"], ["Revolution"]], answer: 0, hint: "Does the arrow go around Earth itself, or around the Sun?",
      reason: "The arrow goes around Earth itself. Spinning around itself is <b>rotation</b>.", show: { kind: "arrow", which: "rotation", day: rnd(20, 340) } }, 3, 1, "arrow: rotation"),
    () => tg({ text: "What motion does the <b>arrow</b> show?", choices: [["Rotation"], ["Revolution"]], answer: 1, hint: "Does the arrow go around Earth itself, or around the Sun?",
      reason: "The arrow goes along the path around the Sun. Going around something else is <b>revolution</b>.", show: { kind: "arrow", which: "revolution", day: rnd(20, 260) } }, 3, 1, "arrow: revolution"),
    () => tg({ text: "The purple arrow shows Earth's <b>rotation</b>. How long does one rotation take?", choices: [["1 day"], ["1 month"], ["1 year"]], answer: 0, hint: "Each spin brings a city through one day and one night.",
      reason: "Earth spins once a <b>day</b>. One rotation = one day and one night.", show: { kind: "rot", day: rnd(20, 340) } }, 3, 1, "how long: rotation"),
    () => tg({ text: "The green arrow shows Earth's <b>revolution</b>. How long does one revolution take?", choices: [["1 day"], ["1 month"], ["1 year"]], answer: 2, hint: "One trip all the way around the Sun.",
      reason: "Earth goes around the Sun once a <b>year</b>, about 365 days.", show: { kind: "rev", day: rnd(20, 260) } }, 3, 1, "how long: revolution"),
    () => tg({ text: "Which motion makes <b>day and night</b>?", choices: [["Rotation"], ["Revolution"]], answer: 0, hint: "Day and night take 24 hours. Which motion takes 1 day?",
      reason: "<b>Rotation.</b> As Earth spins, each city turns into the sunlight (day) and then away from it (night).", show: { kind: "daynight", day: rnd(20, 340) } }, 3, 1, "day and night")
  ];
  const nameQ = () => { const v = pick([["Earth spins around itself once. What is that motion called?", 0], ["Earth goes around the Sun once. What is that motion called?", 1],
      ["Which motion takes about <b>1 year</b>?", 1], ["Which motion takes <b>1 day</b>?", 0]]);
    return tg({ text: v[0], choices: [["Rotation"], ["Revolution"]], answer: v[1], hint: "Rotation = spinning around itself, once a day. Revolution = going around the Sun, once a year.",
      reason: v[1] ? "Going around the Sun is <b>revolution</b>. One revolution takes about a year." : "Spinning around itself is <b>rotation</b>. One rotation takes a day.",
      show: { kind: "name", day: rnd(20, 340), doneText: v[1] ? "Going around the Sun: revolution" : "Spinning around itself: rotation" } }, 3, 1, "name the motion"); };
  const pickQ = () => { const want = pick(["rotation", "revolution"]), Ls = shuffle(["A", "B"]), L = want === "rotation" ? Ls[0] : Ls[1];   // Ls[0]: the rotation arrow's letter
    return tg({ text: `Which arrow shows <b>${want}</b>?`, choices: [["A"], ["B"]], answer: L === "A" ? 0 : 1,
      hint: want === "rotation" ? "Rotation is spinning around itself. Which arrow goes around Earth itself?" : "Revolution is going around the Sun. Which arrow goes along the path around the Sun?",
      reason: want === "rotation" ? `Arrow ${L} goes around Earth itself: <b>rotation</b>.` : `Arrow ${L} goes along the path around the Sun: <b>revolution</b>.`,
      show: { kind: "pick", day: rnd(20, 260), letters: Ls, want } }, 3, 1, "which arrow: " + want); };
  const cityQ = () => pick([
    () => tg({ text: "The <b>red city</b> went from day, to night, and back to day. Which motion did that?", choices: [["Rotation"], ["Revolution"]], answer: 0,
      hint: "Which motion turns a city toward the Sun and then away from it?", reason: "<b>Rotation.</b> As Earth spins, the red city turns away from the Sun (night) and back toward it (day).",
      show: { kind: "city", day: rnd(20, 340), doneText: "Spinning turns the city into night and day: rotation" } }, 3, 1, "red city: which motion"),
    () => tg({ text: "The <b>red city</b> went from day, to night, and back to day. About how long did that take?", choices: [["1 day"], ["1 month"], ["1 year"]], answer: 0,
      hint: "One spin takes a city through one day and one night.", reason: "One rotation, from day to night and back to day, takes <b>1 day</b>.",
      show: { kind: "city", day: rnd(20, 340), doneText: "One rotation: 1 day" } }, 3, 1, "red city: how long")
  ])();
  const rotQ = pick([() => pick([rotQs[0], rotQs[1]])(), () => pick([rotQs[2], rotQs[3]])(), rotQs[4], cityQ, nameQ, pickQ])();
  const f = pick([0.25, 0.5, 0.75, 1]), q4 = Math.round(f * 4);
  const months = { 1: ["About 3 months", "About 3 days", "About 3 years"], 2: ["About 6 months", "About 6 days", "About 2 years"], 3: ["About 9 months", "About 9 days", "About 9 years"], 4: ["About 1 year", "About 1 day", "About 1 month"] }[q4];
  const spins = { 1: ["About 90", "About 3", "Once"], 2: ["About 180", "About 6", "Once"], 3: ["About 270", "About 9", "Once"], 4: ["About 365", "About 12", "Once"] }[q4];
  const part = ["", "a quarter of the way", "halfway", "three quarters of the way", "all the way"][q4];
  const days = Math.round(f * ORB_YEAR);
  const where = () => {   // Earth spun n times: where is it on its orbit?
    const n = pick([10, 90, 180]), letters = shuffle(["A", "B", "C"]), at = [10, 91, 182], spots = at.map((d, i) => [letters[i], d]);
    const ans = n === 10 ? 10 : n === 90 ? 91 : 182, L = spots.find(s => s[1] === ans)[0];
    return tg({ text: `Earth starts at <b>Start</b> and <b>rotates ${n} times</b>. Where is it on its trip around the Sun?`, choices: ["A", "B", "C"].map(l => [l]), answer: ["A", "B", "C"].indexOf(L),
      hint: "One rotation = one day. A whole trip around the Sun takes about 365 days.",
      reason: n === 10 ? `${n} rotations = ${n} days. In ${n} days Earth moves only a little way around the Sun.` : `${n} rotations = ${n} days. That's about ${n === 90 ? "a quarter" : "half"} of a year, so Earth is about ${n === 90 ? "a quarter of the way" : "halfway"} around the Sun.`,
      show: { kind: "where", spots, n, ans } }, 3, 2, "where after " + n + " rotations");
  };
  const revQ = pick([
    () => tg({ text: "Earth moved from <b>Start</b> to <b>Now</b>. About how long did that take?", choices: months.map(c => [c]), answer: 0, hint: "A whole trip around the Sun takes 1 year. How much of the trip is this?",
      reason: `Earth went ${part} around the Sun. A whole trip is 1 year, so this took ${months[0].toLowerCase()}.`, show: { kind: "since", f } }, 3, 2, "how long: " + q4 + "/4 of the way"),
    () => tg({ text: "Earth moved from <b>Start</b> to <b>Now</b>. About how many times did it <b>rotate</b> (spin) on the way?", choices: spins.map(c => [c]), answer: 0, hint: "Earth spins once every day. How many days did this part of the trip take?",
      reason: `Earth went ${part} around the Sun, about ${days} days. It spins once a day, so about ${days === 365 ? 365 : Math.round(days / 10) * 10} times.`, show: { kind: "since", f } }, 3, 2, "spins: " + q4 + "/4 of the way"),
    where,
    () => tg({ text: "Earth <b>revolved</b> around the Sun once. About how many times did it <b>rotate</b>?", choices: [["About 365"], ["About 12"], ["Once"]], answer: 0,
      hint: "Earth rotates once a day. How many days does one revolution take?", reason: "One revolution takes about 365 days, and Earth rotates once a day: about <b>365</b> rotations.",
      show: { kind: "count", day: rnd(20, 260) } }, 3, 2, "count: rotations in a revolution"),
    () => { const n = pick([90, 180, 270]), k = n / 90 - 1, ch = ["About a quarter of the way", "About halfway", "About three quarters of the way", "All the way around"];
      const opts = [k, ...shuffle([0, 1, 2, 3].filter(i => i !== k)).slice(0, 2)].sort((a, b) => a - b);
      return tg({ text: `Earth <b>rotated</b> about ${n} times. About how far around the Sun did it <b>revolve</b>?`, choices: opts.map(i => [ch[i]]), answer: opts.indexOf(k),
        hint: "One rotation = one day. One revolution (all the way around the Sun) takes about 365 days.",
        reason: `${n} rotations = ${n} days, about ${["a quarter", "half", "three quarters"][k]} of a year. So Earth went ${["about a quarter of the way", "about halfway", "about three quarters of the way"][k]} around the Sun.`,
        show: { kind: "count", day: rnd(20, 260) } }, 3, 2, "count: revolution from " + n + " rotations"); }
  ])();
  const order = shuffle([0, 1, 2]);   // mix the choice order (A, B, C stay in order for the "where" question)
  [rotQ, revQ].forEach(q => { if (q.choices.length !== 3 || q.show.kind === "where") return;
    const right = q.choices[q.answer]; q.choices = order.map(i => q.choices[i]); q.answer = q.choices.indexOf(right); });
  const prob = { questions: [rotQ, revQ], orbit: true, shown: null };
  prob.draw = svg => {
    if (ORB_SHOW) return drawOrbitSim(svg, ORB_SHOW);
    if (ORB_TOUR) return drawOrbitQ(svg, ORB_TOUR, false);   // a tutorial step's own picture
    const now = prob.shown && prob.questions.includes(prob.shown.q) ? prob.shown : { q: prob.questions[0], done: false };
    drawOrbitQ(svg, now.q.show, now.done);
  };
  return prob;
}
// sim controls (the #orbCtl bar under the picture)
let orbFrame = 0, orbPlay = null;
// Year speed (Adam, 2026-12-14 14:18: "the speed should be adjustable, with the slower speeds making it visually clear that rotation is
// happening"): days per second. Slow and Medium show every spin; only Fast blurs the map. The open sim starts at Medium.
const ORB_SPEEDS = { slow: 1, med: 4, fast: ORB_YEAR / 14 };
function orbOpen(o) { ORB_SHOW = Object.assign({ day: 0, mode: "both", fast: false, speed: "med" }, o || {}); $("orbCtl").hidden = false; orbSync(); }
function orbClose() { orbStop(); ORB_SHOW = null; $("orbCtl").hidden = true; }
function orbStop() { cancelAnimationFrame(orbFrame); orbPlay = null; if (ORB_SHOW) ORB_SHOW.fast = false; }
function orbSync() {
  if (!ORB_SHOW) return;
  $("orbDay").value = ORB_SHOW.day; $("orbDayV").textContent = `${orbDate(ORB_SHOW.mode === "spin" ? 0 : ORB_SHOW.day)} · Day ${Math.floor(ORB_SHOW.day + 1e-6)}`;
  $("orbResetBtn").hidden = !ORB_SHOW.view && !ORB_SHOW.view2;
  const d = ORB_SHOW.day;
  $("orbYearBtn").textContent = d >= ORB_YEAR - 1e-6 ? "▶ Play the year again" : d > 1e-6 ? "▶ Continue the year" : "▶ Play the year";
  $("orbStopBtn").disabled = !orbPlay;
  document.querySelectorAll("#orbCtl [data-speed]").forEach(b => b.classList.toggle("on", b.dataset.speed === ORB_SHOW.speed));
}
function orbMoved() { orbSync(); if (tour) tour.moved = true; render(); }
// Adam, 2026-12-14 14:13: Stop couldn't continue, and One year after One day started over. Now both play on from where Earth is;
// only at the end of the year (Mar 20 again) does the next press start over at day 0.
function orbRun(span, secs) {   // play `span` days over `secs` seconds from where Earth is now (never past the end of the year)
  if (!ORB_SHOW) return; orbStop();
  if (ORB_SHOW.day >= ORB_YEAR - 1e-6) ORB_SHOW.day = 0;
  span = Math.min(span, ORB_YEAR - ORB_SHOW.day);
  const d0 = ORB_SHOW.day, t0 = performance.now();
  orbPlay = { span, secs };
  const step = now => { const k = Math.min(1, (now - t0) / (secs * 1000)); ORB_SHOW.day = d0 + span * k; ORB_SHOW.fast = span / secs > 10 && k < 1;   // only Fast blurs
    orbMoved(); if (k < 1 && orbPlay) orbFrame = requestAnimationFrame(step); else { orbPlay = null; ORB_SHOW.fast = false; orbMoved(); } };
  orbFrame = requestAnimationFrame(step);
}
// The year speeds up (Adam, 2026-12-14 18:57: "the movement should slowly accelerate, so it's visible that the Earth is rotating until it
// gets to the fast visual"): it starts at half a day a second and grows smoothly (x e every second) to the chosen speed, about 4 s to Fast.
// Continue after a pause starts slow again; a new speed mid-year is reached the same smooth way, up or down.
const ORB_RAMP0 = 0.5, ORB_RAMP_T = 1;
function orbYearRun() {
  if (!ORB_SHOW) return; orbStop();
  if (ORB_SHOW.day >= ORB_YEAR - 1e-6) ORB_SHOW.day = 0;
  orbPlay = { year: true, rate: Math.min(ORB_RAMP0, ORB_SPEEDS[ORB_SHOW.speed]), last: null };
  const step = now => { const P = orbPlay; if (!P || !ORB_SHOW) return;
    const dt = P.last === null ? 0 : Math.min(0.1, (now - P.last) / 1000), goal = ORB_SPEEDS[ORB_SHOW.speed]; P.last = now;
    P.rate = P.rate < goal ? Math.min(goal, P.rate * Math.exp(dt / ORB_RAMP_T)) : Math.max(goal, P.rate * Math.exp(-dt / ORB_RAMP_T));
    ORB_SHOW.day = Math.min(ORB_YEAR, ORB_SHOW.day + P.rate * dt); const end = ORB_SHOW.day >= ORB_YEAR;
    ORB_SHOW.fast = P.rate > 10 && !end;   // only near Fast does the map blur
    orbMoved(); if (!end && orbPlay) orbFrame = requestAnimationFrame(step); else { orbPlay = null; ORB_SHOW.fast = false; orbMoved(); } };
  orbFrame = requestAnimationFrame(step);
}
function orbTapped(d, r, p) {   // a tap on the two-arrow picture: "rotation", "revolution" or null (whichever arrow is nearer)
  const [x, y] = orbAt(d), dRot = Math.abs(Math.hypot(p[0] - x, p[1] - y) - (r + 16));
  const a = mod(Math.atan2(-(p[1] - ORB.cy), p[0] - ORB.cx), 2 * Math.PI), on = a >= orbAng(d + 14) && a <= orbAng(d + 80);
  const dRev = on ? Math.abs(Math.hypot(p[0] - ORB.cx, p[1] - ORB.cy) - ORB.R) : 99;
  return Math.min(dRot, dRev) > 22 ? null : dRot <= dRev ? "rotation" : "revolution";
}
function orbBtnLabel() { $("orbBtn").textContent = ORB_SHOW ? "Back to the question" : "Spin and orbit sim"; }

// ---------- lesson id 9: equator, poles, hemispheres (target 6) ----------
// Adam, 2026-12-14: a site lesson for target 6 ("I can find the equator, the poles, and the hemispheres"), Lesson 10, with
// latitude numbers. No Sun. A classroom globe's axle shows both poles; the latitude lines are numbered; every city sits on a
// numbered line. Tropics and polar circles wait for Unit 4 (they need the tilt).
const HEMI_LATS = [-60, -40, -20, 20, 40, 60];
const latName = lat => lat === 0 ? "0°" : `${Math.abs(lat)}°${lat > 0 ? "N" : "S"}`;
function poleTip(sc, z) {   // where a pole's label goes: just past the end of the axle, away from the middle of the globe
  const t = sc.P([0, 0, 1.22 * z]), v = norm2([t.x - sc.cx, t.y - sc.cy]);
  return { x: t.x + v[0] * 22, y: t.y + v[1] * 22 + (v[1] > 0 ? 12 : 0), tip: t, pole: sc.P([0, 0, z]) };
}
function drawPoleTips(svg, sc) {
  [[1, "North Pole"], [-1, "South Pole"]].forEach(([z, name]) => {
    const p = poleTip(sc, z);
    if (p.pole.z > 0.05) el("circle", { cx: p.pole.x, cy: p.pole.y, r: 6, fill: "#222" }, svg);
    text(svg, p.x, p.y, name, Object.assign({ "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "#222", class: "poleName" }, HALO));
  });
}
function latLabelAt(sc, lat) {   // the right-hand end of a latitude line, where its number goes
  const pts = latPts(sc, lat).filter(p => p.z > 0.12);
  return pts.length ? pts.reduce((a, b) => (b.x > a.x ? b : a)) : null;
}
function drawLatNums(svg, sc) {
  for (const lat of [-60, -40, -20, 0, 20, 40, 60]) {
    const p = latLabelAt(sc, lat); if (!p) continue;
    text(svg, p.x + 8, p.y + 5, latName(lat), Object.assign({ "font-size": 15, "font-weight": 700, fill: lat === 0 ? "#2f5f8a" : "#3d5f80", class: "latNum" }, HALO));
  }
}
function hemiShade(svg, sc, which) {   // tint one hemisphere: the visible part of the equator, closed along the globe's edge on that pole's side
  const all = latPts(sc, 0), n = all.length, R = sc.R;
  const s0 = all.findIndex((p, i) => p.z >= 0 && all[(i - 1 + n) % n].z < 0);
  if (s0 < 0) return;
  const run = []; for (let k = 0; k < n; k++) { const p = all[(s0 + k) % n]; if (p.z < 0) break; run.push(p); }
  if (run.length < 2) return;
  const a1 = Math.atan2(run[run.length - 1].y - sc.cy, run[run.length - 1].x - sc.cx), a0 = Math.atan2(run[0].y - sc.cy, run[0].x - sc.cx);
  const pole = sc.P([0, 0, which === "N" ? 1 : -1]), want = Math.atan2(pole.y - sc.cy, pole.x - sc.cx);
  const arc = dir => { const out = []; let d = mod((a0 - a1) * dir, 2 * Math.PI); for (let k = 1; k < 60; k++) out.push(a1 + dir * d * k / 60); return out; };
  const off = as => Math.min(...as.map(a => Math.abs(mod(a - want + Math.PI, 2 * Math.PI) - Math.PI)));
  const side = off(arc(1)) < off(arc(-1)) ? arc(1) : arc(-1);
  const d = "M" + run.map(p => p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" L") + side.map(a => " L" + (sc.cx + R * Math.cos(a)).toFixed(1) + "," + (sc.cy + R * Math.sin(a)).toFixed(1)).join("") + " Z";
  el("path", { d, fill: "#3B82C4", "fill-opacity": 0.4, class: "hemiShade", "data-which": which }, svg);
}
function genHemi() {
  for (let t = 0; t < 6000; t++) {
    const sc = mkScene(makeCam(rnd(0, 360), rnd(-15, 20)), false, { R: 190 });   // small enough for both pole names
    const az = sc.cam.a, lats = shuffle(HEMI_LATS.slice()).slice(0, 4);
    if (!lats.some(l => l > 0) || !lats.some(l => l < 0)) continue;
    const cs = lats.map(lat => ({ lat, al: az + rnd(-50, 50), compass: false }));
    const gs = cs.map(c => cityG(sc, c));
    if (!gs.every(g => g.z > 0.3 && inView(g.x, g.y, 60) && g.x < sc.cx + sc.R * 0.6) || !spacedOK(gs, 66)) continue;
    if (!marksOK(sc, cs, gs)) continue;
    const letters = shuffle(["A", "B", "C", "D"]); cs.forEach((c, i) => c.letter = letters[i]);
    const order = cs.map((c, i) => [c.letter, gs[i].y]).sort((x, y) => x[1] - y[1]).map(x => x[0]);
    const nN = cs.filter(c => c.lat > 0).length, absMin = Math.min(...cs.map(c => Math.abs(c.lat))), absMax = Math.max(...cs.map(c => Math.abs(c.lat)));
    const near = cs.filter(c => Math.abs(c.lat) === absMin), far = cs.filter(c => Math.abs(c.lat) === absMax);
    const L = c => c.letter, side = c => c.lat > 0 ? "north" : "south", H = c => c.lat > 0 ? "Northern" : "Southern";
    const l1 = [
      () => { const c = pick(cs); return tg({ text: `Is ${bold(c.letter)} in the <b>Northern</b> or the <b>Southern Hemisphere</b>?`, choices: [["Northern Hemisphere"], ["Southern Hemisphere"]], answer: c.lat > 0 ? 0 : 1,
        hint: "Find the equator (the dashed line). Is the city on the North Pole's side of it, or the South Pole's side?",
        reason: `City ${L(c)} is ${side(c)} of the equator, on the ${c.lat > 0 ? "North" : "South"} Pole's side. So it's in the <b>${H(c)} Hemisphere</b>.`, }, 6, 1, "which hemisphere: one city"); },
      () => { const pole = pick(["North Pole", "South Pole", "equator"]), ch = [["0°"], ["45°N"], ["90°N"], ["90°S"]];
        return tg({ text: `What is the latitude of the <b>${pole}</b>?`, choices: ch, answer: pole === "equator" ? 0 : pole === "North Pole" ? 2 : 3,
          hint: "The equator is 0°. The numbers go up toward each pole, to 90° at the pole.",
          reason: pole === "equator" ? "The equator is <b>0°</b>: it's where latitude starts counting." : `The ${pole} is as far ${pole === "North Pole" ? "north" : "south"} as you can go: <b>${pole === "North Pole" ? "90°N" : "90°S"}</b>.` }, 6, 1, "latitude of the " + pole); }
    ];
    if (nN === 1 || nN === 3) { const want = nN === 1 ? "Northern" : "Southern", c = cs.find(x => H(x) === want);
      l1.push(() => tg(Object.assign(qLetter(`Which city is in the <b>${want} Hemisphere</b>?`, letters, L(c), "Find the equator (the dashed line). Which city is on the other side of it from the rest?",
        `City ${L(c)} is ${side(c)} of the equator, so it's in the ${want} Hemisphere. The other cities are on the other side.`, order), {}), 6, 1, "which city: " + want + " Hemisphere")); }
    // Adam, 2026-12-14 19:03 (more variety): the same hemisphere as a city (Level 1), the two cities the same distance from the equator (Level 2)
    const sameC = cs.filter(c => cs.filter(o => o !== c && (o.lat > 0) === (c.lat > 0)).length === 1);
    if (sameC.length) l1.push(() => { const c = pick(sameC), m = cs.find(o => o !== c && (o.lat > 0) === (c.lat > 0));
      return tg(Object.assign(qLetter(`Which city is in the <b>same hemisphere</b> as ${bold(c.letter)}?`, letters.filter(l => l !== c.letter), L(m),
        `Find the equator (the dashed line). Which city is on the same side of it as city ${L(c)}?`,
        `Cities ${L(c)} and ${L(m)} are both ${side(c)} of the equator, in the <b>${H(c)} Hemisphere</b>.`, order), {}), 6, 1, "same hemisphere as a city"); });
    if (near.length === 1) l1.push(() => tg(Object.assign(qLetter("Which city is <b>closest to the equator</b>?", letters, L(near[0]), "Find the equator (the dashed line, 0°). Which city's line is nearest to it?",
      `City ${L(near[0])} is on the ${latName(near[0].lat)} line, the closest to the equator (0°).`, order), {}), 6, 1, "closest to the equator"));
    const l2 = [
      () => { const c = pick(cs), opts = [c.lat, -c.lat, c.lat + (c.lat > 0 ? 20 : -20), c.lat - (c.lat > 0 ? 20 : -20)].filter(x => Math.abs(x) <= 80 && x !== 0);
        const ch = [...new Set(opts)].slice(0, 4).sort((a, b) => b - a);
        return tg({ text: `What is the latitude of ${bold(c.letter)}?`, choices: ch.map(x => [latName(x)]), answer: ch.indexOf(c.lat),
          hint: "Find the numbered line the city is on. Then check: is it north or south of the equator?",
          reason: `City ${L(c)} is on the ${Math.abs(c.lat)}° line ${side(c)} of the equator: <b>${latName(c.lat)}</b>.`, }, 6, 2, "latitude of a city"); },
      () => { const c = pick(cs); return tg(Object.assign(qLetter(`Which city is at <b>${latName(c.lat)}</b>?`, letters, L(c), `Find the ${Math.abs(c.lat)}° lines. Which one is ${side(c)} of the equator?`,
        `City ${L(c)} is on the ${Math.abs(c.lat)}° line ${side(c)} of the equator.`, order), {}), 6, 2, "which city is at a latitude"); },
      () => { const pole = pick(["North", "South"]), c = cs.slice().sort((a, b) => pole === "North" ? b.lat - a.lat : a.lat - b.lat)[0];
        return tg(Object.assign(qLetter(`Which city is <b>closest to the ${pole} Pole</b>?`, letters, L(c), `The ${pole} Pole is 90°${pole[0]}. Which city has the biggest number on the ${pole.toLowerCase()} side?`,
          `City ${L(c)} is at ${latName(c.lat)}, the farthest ${pole.toLowerCase()} of any city here.`, order), {}), 6, 2, "closest to the " + pole + " Pole"); }
    ];
    if (far.length === 1) l2.push(() => tg(Object.assign(qLetter("Which city is <b>farthest from the equator</b>?", letters, L(far[0]), "Look at the numbers. North or south doesn't matter here: which number is biggest?",
      `City ${L(far[0])} is at ${latName(far[0].lat)}: ${Math.abs(far[0].lat)}° from the equator, farther than any other city.`, order), {}), 6, 2, "farthest from the equator"));
    const pairs = []; cs.forEach((a, i) => cs.forEach((b, j) => { if (j > i) pairs.push([a, b]); }));
    const mir = pairs.filter(([a, b]) => a.lat === -b.lat), pn = ([a, b]) => [a.letter, b.letter].sort().join(" and ");
    if (mir.length === 1) l2.push(() => { const right = pn(mir[0]), opts = [right, ...shuffle(pairs.filter(x => x !== mir[0]).map(pn)).slice(0, 2)].sort();
      return tg({ text: "Which <b>two cities</b> are the <b>same distance</b> from the equator?", choices: opts.map(x => [x]), answer: opts.indexOf(right),
        hint: "Look at the numbers on the cities' lines. Which two have the same number, one north of the equator and one south?",
        reason: `Cities ${right} are both ${Math.abs(mir[0][0].lat)}° from the equator (${latName(mir[0][0].lat)} and ${latName(mir[0][1].lat)}): one north of it, one south.` }, 6, 2, "same distance from the equator"); });
    const qs = [pick(l1)(), pick(l2)()];
    const pic = { cities: cs, station: true, axle: true, poleTips: true, latNums: true, order };
    return { view: { sc, pic }, questions: qs };
  }
  return null;
}

// ---------- lessons that open at class time (Adam, 2026-12-14) ----------
// Lesson 2 and Lesson 10 go live for class Tue 12/15, each section at its own period start, and are due from then. Before
// that: a greyed-out "Opens in class" row, not due, can't be opened, skipped like a coming-soon lesson. Once open they're
// open to everyone, whatever lessons a student has done (they're for class). No section known = the last class's time.
// ?key=1, ?open=1, ?selftest=1 and the teacher's page see them now; the self-test also tries the times (GATE_NOW, GATE_SEC).
const OPENS_1215 = { Orange: "2026-12-15T09:20:00", Purple: "2026-12-15T10:15:00", Green: "2026-12-15T12:40:00", Blue: "2026-12-15T13:35:00" };   // Tue 12/15 period starts (SCHEDULE.md)
var GATE_SEC = null, GATE_NOW = null;   // var, not let: live() can run before this line has
const opensTime = o => new Date(o[GATE_SEC] || Object.values(o).sort().pop()).getTime();
function gateOpen(t) {
  if (!t || !t.opens) return true;
  const ctx = window.VOCAB_CTX || {};
  if (GATE_NOW === null && (ctx.teacher || /[?&](open|key|selftest)=1/.test(location.search + "&" + (ctx.params || "")))) return true;
  return (GATE_NOW === null ? Date.now() : GATE_NOW) >= opensTime(t.opens);
}
const opensSay = t => new Date(opensTime(t.opens)).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" });

// ---------- Unit 1: heating and cooling water (2026-12-15; Adam: review practice in the daily review, like the U3 lessons) ----------
// The picture is the phase-change sim (Unit1-Matter-Energy-Water/phase-sim.js, layout 'pic'), one copy kept for the whole page and
// re-attached on every redraw, so it keeps running between questions. A picture = one step of heating or cooling. A question with
// sim.predict is answered before the step runs (the sim waits at the step's start, with the readout it asks about covered); once
// it's answered, the step runs with everything showing, and the questions after it ask what the student saw.
// Question levels for now: 2 = Use it (predict / name it from what the molecules do), 1 = Read it (read it off the running sim).
// Target ids 101-112 = the 12 Unit 1 targets (U1-REVIEW-QUESTIONS-DRAFT; ids above 100 so they never mix with U3's 1-9).
const OPENS_U1 = { all: "2026-12-17T08:00:00" };   // placeholder (Adam, 12/15: fine "while we work on getting things actually ready"); not a go-live date
// was: the same, in the past (Adam, 12/16: "While the water vapor condenses, what did the temperature do?" is "Mixing tenses").
// sub: what a temperature step heats or cools (Adam, 12/16: call the ice "ice", not "water"). T0: the step's starting
// temperature (phase-sim's range is -40 to 140 °C). say: a phase step's prediction lead (Adam, 12/16: "Make it just 'Water vapor condenses.'").
const PSTEP = {
  h0: { name: "Ice warms", kind: "temp", dir: 1, what: "the ice warms up", was: "the ice warmed up", sub: "the ice", T0: -40 },
  h1: { name: "Melting", kind: "phase", dir: 1, what: "the ice melts", was: "the ice melted", say: "Ice melts.", change: "Melting", T: 0, T0: 0, mol: "break" },
  h2: { name: "Liquid warms", kind: "temp", dir: 1, what: "the liquid water warms up", was: "the liquid water warmed up", sub: "the liquid water", T0: 0 },
  h3: { name: "Boiling", kind: "phase", dir: 1, what: "the water boils", was: "the water boiled", say: "Liquid water boils.", change: "Boiling", T: 100, T0: 100, mol: "apart" },
  h4: { name: "Vapor warms", kind: "temp", dir: 1, what: "the water vapor warms up", was: "the water vapor warmed up", sub: "the water vapor", T0: 100 },
  c4: { name: "Vapor cools", kind: "temp", dir: -1, what: "the water vapor cools down", was: "the water vapor cooled down", sub: "the water vapor", T0: 140 },
  c3: { name: "Condensation", kind: "phase", dir: -1, what: "the water vapor condenses", was: "the water vapor condensed", say: "Water vapor condenses.", change: "Condensation", T: 100, T0: 100, mol: "together" },
  c2: { name: "Liquid cools", kind: "temp", dir: -1, what: "the liquid water cools down", was: "the liquid water cooled down", sub: "the liquid water", T0: 100 },
  c1: { name: "Freezing", kind: "phase", dir: -1, what: "the water freezes", was: "the water froze", say: "Liquid water freezes.", change: "Freezing", T: 0, T0: 0, mol: "join" },
  c0: { name: "Ice cools", kind: "temp", dir: -1, what: "the ice cools down", was: "the ice cooled down", sub: "the ice", T0: 0 }
};
const tSay = t => String(t).replace("-", "−") + " °C";
// how a prediction starts: a phase change is just named; a temperature step says where the temperature starts and what the
// heat does (Adam, 12/16: "the question should specify the starting temperature, rather than leaving it for them to notice")
const predLead = (s, startT) => s.kind === "phase" ? s.say + (startT ? ` It starts at ${tSay(s.T0)}.` : "")
  : `${capS(s.sub)} starts at ${tSay(s.T0)}. Heat ${s.dir > 0 ? "goes into" : "comes out of"} ${s.sub}.`;
const FRAME_HINT = "Look at the Types of Changes frame. Is this a temperature change or a phase change? Read what that kind of change does.";
const PCODES = Object.keys(PSTEP), PPHASE = PCODES.filter(c => PSTEP[c].kind === "phase");
const heatSay = s => s.dir > 0 ? "Heat goes into the water" : "Heat comes out of the water";
// a question from [[label, small?], ...] with the answer at index 0 before shuffling; ideas by label
function u1q(text, choices, ansLabel, ideasByLabel, extra) {
  const ch = extra && extra.ordered ? choices.slice() : shuffle(choices), q = Object.assign({ text, choices: ch, list: true, answer: ch.findIndex(c => c[0] === ansLabel) }, extra);
  q._ideas = Object.entries(ideasByLabel || {}).map(([lab, tag]) => [ch.findIndex(c => c[0] === lab), tag]);
  return q;
}
const ENERGY_CH = [["Kinetic energy", "movement"], ["Potential energy", "stored"], ["Both"], ["Neither"]];
const TEMP_CH = [["It goes up"], ["It goes down"], ["It stays the same"]];
const SPEED_CH = [["Faster"], ["Slower"], ["At the same speed"]];
function genU1Energy() {
  const code = pick(PCODES), s = PSTEP[code], phase = s.kind === "phase";
  const eAns = phase ? "Potential energy" : "Kinetic energy", tAns = phase ? "It stays the same" : s.dir > 0 ? "It goes up" : "It goes down";
  const upDown = s.dir > 0 ? "go up" : "go down", eTarget = phase ? 110 : 106, tTarget = phase ? 112 : 111;
  const pr = pick(["energy", "temp", "speed"]), predictEnergy = pr === "energy", qs = [];
  const eIdeas = phase ? { "Kinetic energy": "kinetic" } : { "Potential energy": "potup" };
  const tIdeas = phase ? { [s.dir > 0 ? "It goes up" : "It goes down"]: "tempchange" } : {};
  // Adam's framing (12/16): heat from the fire goes into the water, and in the water it either stays heat (kinetic energy) or
  // turns into potential energy; the bars are the water's energy
  const eWhy = phase ? (s.dir > 0 ? `During ${s.change.toLowerCase()} the heat turns into potential energy in the water: the molecules pull apart, but they don't speed up.`
      : `During ${s.change.toLowerCase()} the water loses potential energy: the molecules come together, but they don't slow down.`)
    // (12/16 QA: the heat changes the molecules' speed, and the thermometer shows it; was "The temperature goes up, so the molecules speed up")
    : `${s.dir > 0 ? `Heat goes into ${s.sub} and stays heat` : `Heat comes out of ${s.sub}`}: the molecules ${s.dir > 0 ? "speed up" : "slow down"}, so the water's kinetic energy ${s.dir > 0 ? "goes up" : "goes down"}. The thermometer shows it: the temperature ${s.dir > 0 ? "goes up" : "goes down"}.`;
  const tWhy = phase ? `During ${s.change.toLowerCase()} the temperature stays at ${s.T} °C until the change is finished. ${s.dir > 0 ? "The heat turns into potential energy instead." : "The energy that leaves comes out of potential energy instead."}`
    : `Heat ${s.dir > 0 ? "goes into" : "comes out of"} ${s.sub} and no phase is changing, so the molecules ${s.dir > 0 ? "speed up" : "slow down"} and the temperature ${s.dir > 0 ? "goes up" : "goes down"}.`;
  if (predictEnergy) {
    // the Types of Changes frame stays up over the graph, and the first hint points to it (Adam, 12/16)
    qs.push(tg(u1q(`${predLead(s)}<br><b>Predict:</b> which energy will ${upDown}?`, ENERGY_CH, eAns, eIdeas,
      { hint: FRAME_HINT, frame: true,
        reason: eWhy + " Watch it happen.", sim: { step: code, predict: true, watch: phase, hide: phase ? { therm: "start", graph: true, bars: true } : { bars: true } } }), eTarget, 2, "predict energy: " + s.name.toLowerCase(), null));
    qs.push(tg(u1q(`Look at the thermometer. While ${s.was}, what did the temperature do?`, TEMP_CH, tAns, tIdeas,
      { hint: "Watch the red line in the thermometer, or the graph. Press ▶ Run it again if you missed it.", reason: tWhy, sim: { step: code } }), tTarget, 1, "read temperature: " + s.name.toLowerCase(), null));
  } else if (pr === "temp") {
    qs.push(tg(u1q(`${predLead(s, true)}<br><b>Predict:</b> what will the temperature do?`, TEMP_CH, tAns, tIdeas,
      // (12/16 QA, Adam 18:17: the old temperature-step hint took two thinking steps, and these didn't bring up the frame like the speed
      // predictions do)
      { hint: phase ? `Check the frame. Is ${s.change.toLowerCase()} a temperature change or a phase change? What does the temperature do in that kind of change?`
          : `Check the frame. In a temperature change, the temperature goes up or down. Is heat going into ${s.sub} or coming out?`, hintFrame: true, watchAfter: true,
        reason: tWhy + " Watch it happen.", sim: { step: code, predict: true, watch: phase, hide: phase ? { therm: "start", graph: true, bars: true } : { graph: true, bars: true } } }), tTarget, 2, "predict temperature: " + s.name.toLowerCase(), null));
    qs.push(tg(u1q(`Look at the energy bars. While ${s.was}, which energy ${s.dir > 0 ? "went up" : "went down"}?`, ENERGY_CH, eAns, eIdeas,
      { hint: "Look for the bar with the arrow. Press ▶ Run it again if you missed it.", reason: eWhy, sim: { step: code } }), eTarget, 1, "read energy: " + s.name.toLowerCase(), null));
  }
  const spAns = phase ? "At the same speed" : s.dir > 0 ? "Faster" : "Slower", spIdeas = phase ? { [s.dir > 0 ? "Faster" : "Slower"]: "tempchange" } : {};
  // (12/16 QA: speed first, then the thermometer showing it; was "The temperature goes up, so the molecules move faster")
  const spWhy = phase ? `The molecules keep the same speed, and the thermometer shows it: the temperature stays at ${s.T} °C. The heat ${s.dir > 0 ? "pulls them apart" : "comes out as they come together"} instead.`
    : `${s.dir > 0 ? "The heat speeds the molecules up" : "As heat comes out, the molecules slow down"}, and the thermometer shows it: the temperature ${s.dir > 0 ? "goes up" : "goes down"}.`;
  if (pr === "speed") {   // predict the molecules' speed (thermometer, graph and bars covered), then read the temperature and the energy
    qs.push(tg(u1q(`${predLead(s)}<br><b>Predict:</b> will the molecules move faster, slower, or at the same speed?`, SPEED_CH, spAns, spIdeas,
      // Adam, 12/16: the old hint ("Does the temperature change during a phase change?") skipped a step: students first need that the
      // molecules' speed goes with the temperature. The frame holds both: only a TEMPERATURE change speeds them up or slows them down.
      { hint: phase ? `Check the frame. Which kind of change makes the molecules speed up or slow down? Is ${s.change.toLowerCase()} that kind of change?`
          : `Check the frame. In a temperature change, the molecules speed up or slow down. Is ${s.sub} getting hotter or colder?`, hintFrame: true, watchAfter: true,
        reason: spWhy + " Watch it happen.", sim: { step: code, predict: true, hide: phase ? { therm: "start", graph: true, bars: true } : { graph: true, bars: true } } }), phase ? 112 : 107, 2, "predict molecule speed: " + s.name.toLowerCase(), null));
    qs.push(tg(u1q(`Look at the thermometer. While ${s.was}, what did the temperature do?`, TEMP_CH, tAns, tIdeas,
      { hint: "Watch the red line in the thermometer, or the graph. Press ▶ Run it again if you missed it.", reason: tWhy, sim: { step: code } }), tTarget, 1, "read temperature: " + s.name.toLowerCase(), null));
    qs.push(tg(u1q(`Look at the energy bars. While ${s.was}, which energy ${s.dir > 0 ? "went up" : "went down"}?`, ENERGY_CH, eAns, eIdeas,
      { hint: "Look for the bar with the arrow. Press ▶ Run it again if you missed it.", reason: eWhy, sim: { step: code } }), eTarget, 1, "read energy: " + s.name.toLowerCase(), null));
  } else qs.push(tg(u1q(`Watch the molecules. While ${s.was}, did they move faster, slower, or at the same speed?`, SPEED_CH, spAns, spIdeas,   // (12/16 QA: past, like the questions beside it)
    { hint: "Look at the thermometer too. Temperature tells you how fast the molecules move.", reason: spWhy,
      sim: { step: code } }), phase ? 112 : 107, 1, "read molecule speed: " + s.name.toLowerCase(), null));
  qs.forEach(q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; });
  return phaseProb(qs, "Heat goes in or out at the bottom. Predict first, then watch the step run. ▶ Run it again replays it.");
}
const NAME_CH = [["Melting"], ["Freezing"], ["Boiling"], ["Condensation"], ["No phase change: the temperature is changing"]];
const MOL_SAY = { break: "Breaking out of the structure", join: "Joining a structure", apart: "Spreading far apart", together: "Coming close together" };
function genU1Name() {
  const code = rng() < 0.7 ? pick(PPHASE) : pick(PCODES.filter(c => PSTEP[c].kind === "temp")), s = PSTEP[code], phase = s.kind === "phase", qs = [];
  const nAns = phase ? s.change : NAME_CH[4][0];
  const mix = { Melting: "Freezing", Freezing: "Melting", Boiling: "Condensation", Condensation: "Boiling" };
  const nIdeas = phase ? { [mix[s.change]]: "direction" } : {};
  const FORM = { h0: "Ice", h1: ["Ice", "Liquid water"], h2: "Liquid water", h3: ["Liquid water", "Water vapor"], h4: "Water vapor",
    c4: "Water vapor", c3: ["Water vapor", "Liquid water"], c2: "Liquid water", c1: ["Liquid water", "Ice"], c0: "Ice" }[code];
  if (phase) {   // Read it: what the water starts and ends as (the step's name stays hidden)
    const SE = [["Ice", "Liquid water"], ["Liquid water", "Ice"], ["Liquid water", "Water vapor"], ["Water vapor", "Liquid water"]].map(([a, b]) => [`${a} → ${b.toLowerCase()}`]);
    const seAns = `${FORM[0]} → ${FORM[1].toLowerCase()}`, seBack = `${FORM[1]} → ${FORM[0].toLowerCase()}`;
    qs.push(tg(u1q(`Watch the water. What does it start as, and what does it end as?`, SE, seAns, { [seBack]: "direction" },
      { hint: "Look at the water at the start of the step and at the end. Press ▶ Run it again if you missed it.",
        reason: `It starts as ${FORM[0].toLowerCase()} and ends as ${FORM[1].toLowerCase()}.`, sim: { step: code, hide: { status: true } } }), 108, 1, "starts as, ends as", null));
  }
  qs.push(tg(u1q(`Watch the molecules and the thermometer. What is happening in the container?`, NAME_CH, nAns, nIdeas,   // (12/16 QA: was "to the water", on ice steps too)
    { hint: "Is heat going in or coming out? Is the temperature changing? Watch what the molecules do.",
      reason: phase ? `It's ${s.change.toLowerCase()}: ${s.what.replace(/^the /, "the ")} while the temperature stays at ${s.T} °C.` : `No phase is changing: ${s.what}, and the temperature ${s.dir > 0 ? "goes up" : "goes down"}.`,
      sim: { step: code, hide: { status: true } } }), 108, 2, "name the change: " + s.name.toLowerCase(), null));
  if (phase) {
    const mAns = MOL_SAY[s.mol];
    qs.push(tg(u1q(`During ${s.change.toLowerCase()}, what are the molecules doing?`, Object.values(MOL_SAY).map(m => [m]), mAns, {},
      { hint: "Watch where the molecules go. Press ▶ Run it again if you missed it.",
        reason: { break: "In melting, molecules break out of the ice's structure and move freely.", join: "In freezing, molecules slow into place and join the ice's structure.",
          apart: "In boiling, molecules spread far apart: each bubble is water vapor pushing the other molecules away.", together: "In condensation, water vapor molecules come close together and become liquid." }[s.mol],
        sim: { step: code } }), 109, 1, "molecules: " + s.name.toLowerCase(), null));
    const iceQ = (code === "h1" || code === "c1") && rng() < 0.5;   // melting / freezing: the opposite change OR ice vs. liquid (4 questions at most)
    if (!iceQ) { const opp = { break: "join", join: "break", apart: "together", together: "apart" }[s.mol], oppName = { Melting: "freezing", Freezing: "melting", Boiling: "condensation", Condensation: "boiling" }[s.change];
    // Adam, 12/16: "grammar mismatch" (choices end in -ing), and "pause the sim and make them predict, then show after they
    // answer": the sim waits, paused, at the start of the opposite change; answering runs it
    const oppCode = { h1: "c1", c1: "h1", h3: "c3", c3: "h3" }[code];
    qs.push(tg(u1q(`You just watched ${s.change.toLowerCase()}.<br><b>Predict:</b> during <b>${oppName}</b>, what will the molecules be doing?`, Object.values(MOL_SAY).map(m => [m]), MOL_SAY[opp], { [mAns]: "direction" },
      { hint: `${oppName[0].toUpperCase() + oppName.slice(1)} is ${s.change.toLowerCase()} run backwards.`,
        reason: `${oppName[0].toUpperCase() + oppName.slice(1)} is the opposite of ${s.change.toLowerCase()}, so the molecules do the opposite: ${MOL_SAY[opp].toLowerCase()}. Watch it happen.`, sim: { step: oppCode, predict: true, hide: { status: true } } }), 109, 2, "molecules, the opposite change", null)); }
    if (code === "h3") qs.push(tg(u1q(`Look at a bubble. What is inside it?`, [["Water vapor", "water molecules"], ["Air"], ["Heat"], ["Nothing"]], "Water vapor", { Air: "air", Heat: "air" },
      { hint: "Look closely inside a bubble as it rises.", reason: "Each bubble holds water molecules that broke free: water vapor. When the bubble reaches the top, they leave as a gas.", sim: { step: code } }), 109, 1, "what's in a bubble", null));
    if (iceQ) qs.push(tg(u1q(`Which takes up more space: the ice, or the same molecules as liquid water?`, [["The ice"], ["The liquid water"], ["They take up the same space"]], "The ice", { "The liquid water": "packed" },
      { hint: "Compare how high the ice reaches with how high the same molecules reach as liquid. Press ▶ Run it again to watch.", reason: "Ice's molecules are held in an open structure, so ice takes up more space than the liquid. That's why ice floats. A solid keeps its shape because of its structure, not because it's packed tighter.",
        sim: { step: code } }), 103, 2, "ice vs liquid space", null));
  } else {
    // (12/16 QA: + "Moving at the same speed", as on tab 23; the reason runs heat → speed → thermometer)
    // (12/16 QA, Adam 18:17: water vapor already looks far apart, and convection will teach that temperature changes spacing,
    // so a water vapor step gets "Breaking out of the structure" instead of "Spreading far apart")
    qs.push(tg(u1q(`While ${s.what}, what are the molecules doing?`, [["Moving faster"], ["Moving slower"], ["Moving at the same speed"], ["Joining a structure"], [FORM === "Water vapor" ? "Breaking out of the structure" : "Spreading far apart"]], s.dir > 0 ? "Moving faster" : "Moving slower", {},
      { hint: "Watch the thermometer and how fast the molecules move.", reason: `${s.dir > 0 ? "The heat speeds the molecules up" : "As heat comes out, the molecules slow down"}, so the temperature ${s.dir > 0 ? "goes up" : "goes down"}. No phase is changing.`, sim: { step: code } }), 107, 1, "molecules: " + s.name.toLowerCase(), null));
    if (FORM !== "Water vapor") qs.push(tg(u1q(`In the ${FORM === "Ice" ? "ice" : "liquid water"}, how are the molecules arranged?`, [["Held in a structure, wiggling in place"], ["Moving freely past each other"], ["Spread far apart"]],
      FORM === "Ice" ? "Held in a structure, wiggling in place" : "Moving freely past each other", {},
      { hint: "Watch one molecule. Does it stay in its place, or wander?", reason: FORM === "Ice" ? "In ice the molecules are held in a structure. They wiggle, but they stay in place: that's why a solid keeps its shape." : "In liquid water the molecules are close together but move freely past each other: that's why a liquid takes the shape of its container.",
        sim: { step: code } }), 103, 1, FORM === "Ice" ? "ice: structure" : "liquid: moving freely", null));
  }
  qs.forEach(q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; });
  return phaseProb(qs, "One step of heating or cooling is running. The name is hidden. ▶ Run it again replays it.");
}
// ---------- Unit 1: the whole sequence (2026-12-15, plan step 4) ----------
// Heating ice to water vapor, or cooling water vapor to ice, one step at a time: predict which step comes next (target 111,
// the sim waits at that step's start with its name, thermometer, graph and bars covered), watch it run, then read the shape
// it drew on the graph. After boiling: is the water still there? (target 101). Phase-sim picture, like the two tabs above.
const P_ORDER = { 1: ["h0", "h1", "h2", "h3", "h4"], [-1]: ["c4", "c3", "c2", "c1", "c0"] };
const capS = t => t[0].toUpperCase() + t.slice(1);
const PDONE = { h0: "the ice has warmed up to 0 °C", h1: "all the ice has melted", h2: "the liquid water has warmed up to 100 °C", h3: "all the water has boiled",
  c4: "the water vapor has cooled to 100 °C", c3: "all the water vapor has condensed", c2: "the liquid water has cooled to 0 °C", c1: "all the water has frozen" };
const GRAPH_CH = [["A line going up"], ["A line going down"], ["A flat line"]];
// The whole graph at once (Adam approved 12/16): which part is which change, what the heat does on a flat part, why the
// temperature doesn't change there, what the molecules do on a sloped part. Wording is Claude's (12/16).
const CURVE_SAY = { h0: "the ice warming up", h1: "the ice melting", h2: "the liquid water warming up", h3: "the water boiling", h4: "the water vapor warming up",
  c4: "the water vapor cooling down", c3: "the water vapor condensing", c2: "the liquid water cooling down", c1: "the water freezing", c0: "the ice cooling down" };
function genU1Curve() {
  const dir = rng() < 0.5 ? 1 : -1, order = P_ORDER[dir], qs = [], L = c => "ABCDE"[order.indexOf(c)];
  const flats = order.filter(c => PSTEP[c].kind === "phase"), slopes = order.filter(c => PSTEP[c].kind === "temp");
  const lead = dir > 0 ? "This graph shows ice being heated until it is all water vapor." : "This graph shows water vapor being cooled until it is all ice.";
  // which part: letters A-E over the five parts, kept in order
  const find = rng() < 0.75 ? pick(flats) : pick(slopes), fs = PSTEP[find];
  const lq = { text: `${lead} Which part shows <b>${CURVE_SAY[find]}</b>?`, choices: order.map(c => [L(c)]), list: true, answer: order.indexOf(find),
    _ideas: fs.kind === "phase" ? slopes.map(c => [order.indexOf(c), "tempchange"]) : [],
    // Adam, 12/16: these "should be popping up the types of changes frame as a hint if they get it wrong the first time"
    hint: `Is ${CURVE_SAY[find]} a temperature change or a phase change? Check the frame. On the graph, a phase change is flat${fs.kind === "phase" ? ". Then check the temperature: 0 °C or 100 °C?" : " and a temperature change slopes. Then check the temperature: ice is below 0 °C, liquid water is between 0 °C and 100 °C, water vapor is above 100 °C."}`, hintFrame: true,
    reason: `${capS(CURVE_SAY[find])} is part ${L(find)}: ${fs.kind === "phase" ? `a flat part at ${fs.T} °C` : `a part that slopes ${dir > 0 ? "up" : "down"}`}.`,
    sim: { curve: dir, letters: true } };
  qs.push(tg(lq, 111, 1, "graph: which part", null));
  // a flat part: what the heat does, or why the temperature doesn't change
  const f = pick(flats), F = PSTEP[f], here = { curve: dir, at: f };
  if (rng() < 0.5) {
    const IS = { h1: "the ice is melting", h3: "the water is boiling", c3: "the water vapor is condensing", c1: "the water is freezing" }[f];
    // Adam, 12/16: "Where is that heat coming from?" "will confuse them"; "maybe 'energy is coming out of the water'". Now asked
    // as the water's energy (the bars), the same both ways.
    const ok = `Potential energy: ${IS}`, kin = dir > 0 ? "Kinetic energy: the molecules are speeding up" : "Kinetic energy: the molecules are slowing down";
    const none = dir > 0 ? "Neither: the heat stopped" : "Neither: no heat is coming out";
    qs.push(tg(u1q(dir > 0 ? `The line is flat here, but heat is still going into the water. Which of the water's energy is going up?` : `The line is flat here, but heat is still coming out of the water. Which of the water's energy is going down?`,
      [[ok], [kin], [none]], ok, { [kin]: "kinetic" },
      { hint: "Flat means the temperature isn't changing, so the molecules aren't speeding up or slowing down. Look at the Types of Changes frame: which energy changes in a phase change?", hintFrame: true,
        reason: `This flat part is ${CURVE_SAY[f]}, a phase change. The water's potential energy goes ${dir > 0 ? "up" : "down"}. Its kinetic energy stays the same: the molecules don't ${dir > 0 ? "speed up" : "slow down"}, so the temperature stays at ${F.T} °C.`,
        sim: here }), 110, 2, "graph: flat part, energy", null));
  } else {
    const ok = dir > 0 ? "The heat is turning into potential energy: the phase is changing" : "The energy leaving is potential energy: the phase is changing";
    // (12/16 QA, Adam OK'd: "Ice can't get warmer than 0 °C" is true, and "Water can't get hotter than 100 °C" is true of the liquid)
    const lim = `The thermometer stops working at ${F.T} °C`;
    const none = dir > 0 ? "The heat stopped for a while" : "No heat is coming out for a while";
    qs.push(tg(u1q(dir > 0 ? `Heat is still going in here. Why doesn't the temperature go up?` : `Heat is still coming out here. Why doesn't the temperature go down?`,
      [[ok], [lim], [none]], ok, {},
      { hint: "Flat means the temperature isn't changing. Look at the Types of Changes frame: what kind of change is happening?", hintFrame: true,
        reason: `This flat part is ${CURVE_SAY[f]}. ${dir > 0 ? "The heat turns into potential energy in the water" : "The energy that leaves the water is potential energy"}, so the molecules don't ${dir > 0 ? "speed up" : "slow down"} and the temperature stays at ${F.T} °C until the change is finished. Then it ${dir > 0 ? "rises" : "falls"} again.`,
        sim: here }), 112, 2, "graph: why flat", null));
  }
  // a sloped part: what the molecules do
  // (12/16 QA, Adam 18:17: on the water vapor part, spacing distractors are out: the vapor already looks far apart, and convection
  // will teach that temperature changes spacing; it gets both structure moves instead)
  const t = pick(slopes), sp = dir > 0 ? "Moving faster" : "Moving slower", vap = t === "h4" || t === "c4";
  qs.push(tg(u1q(`The line ${dir > 0 ? "goes up" : "goes down"} here. What are the molecules doing?`,
    [[sp], ["Moving at the same speed"], [dir > 0 ? "Breaking out of a structure" : "Joining a structure"], [vap ? (dir > 0 ? "Joining a structure" : "Breaking out of a structure") : dir > 0 ? "Spreading far apart" : "Coming close together"]], sp, {},
    { hint: "A sloped line means the temperature is changing. Look at the Types of Changes frame: what do the molecules do in a temperature change?", hintFrame: true,
      reason: `This part is ${CURVE_SAY[t]}: no phase is changing, so the molecules ${dir > 0 ? "speed up" : "slow down"} and the temperature ${dir > 0 ? "rises" : "falls"}.`,
      sim: { curve: dir, at: t } }), 107, 1, "graph: sloped part, molecules", null));
  qs.forEach(q => { q.ideas = {}; q._ideas.forEach(([i, tag]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = tag; }); delete q._ideas; });
  return phaseProb(qs, "The whole graph, from start to finish. Read what each part means.");
}
function genU1Sequence() {
  // Adam, 12/16 14:59: "I think we can show the graph up to this point": every question on these pictures shows the steps before
  // this one on the graph (sim past), and the prediction no longer covers the graph (it only shows what already happened).
  if (rng() < 0.4) return genU1Curve();
  const dir = rng() < 0.5 ? 1 : -1, order = P_ORDER[dir], k = Math.floor(rng() * 5), code = order[k], s = PSTEP[code], qs = [];
  const opp = (dir > 0 ? "c" : "h") + code[1];
  const cands = [code, opp, order[k + 1] || order[k - 2], k > 0 ? order[k - 1] : order[k + 2]].filter((c, i, a) => c && a.indexOf(c) === i);
  const ch = cands.map(c => [capS(PSTEP[c].what)]), ans = capS(s.what);
  const lead = k === 0 ? (dir > 0 ? "We start with ice, colder than 0 °C, and heat goes into it." : "We start with water vapor, hotter than 100 °C, and heat comes out of it.")
    : `Heat keeps ${dir > 0 ? "going in" : "coming out"}, and ${PDONE[order[k - 1]]}.`;   // (Adam, 12/16: don't call ice "the water")
  const after = k === 0 ? "What happens first?" : "What happens next?";
  // (12/16 QA: "the water" was ice or water vapor here; now named by its phase)
  const why = k === 0 ? `${capS(s.what)} first: ${s.kind === "temp" ? `the temperature has to ${dir > 0 ? "rise to" : "fall to"} ${dir > 0 ? "0 °C" : "100 °C"} before the ${dir > 0 ? "ice can melt" : "water vapor can condense"}` : "the water is already at the temperature for this phase change"}.`
    : s.kind === "phase" ? `${capS(s.what)} next: ${PSTEP[order[k - 1]].sub} has reached ${s.T} °C, so the phase changes before the temperature can go any ${dir > 0 ? "higher" : "lower"}.`
    : `${capS(s.what)} next: the phase change is finished, so the heat ${dir > 0 ? "speeds the molecules up again" : "comes out of the molecules' speed again"}, and the temperature ${dir > 0 ? "rises" : "falls"}.`;
  const ideas = { [capS(PSTEP[opp].what)]: "direction" };
  if (k === 0 && dir < 0) ideas[capS(PSTEP.c3.what)] = "tempchange";   // test item 21: condensing straight away at 120 °C
  qs.push(tg(u1q(`${lead}<br><b>Predict:</b> ${after}`, ch, ans, ideas,
    { hint: dir > 0 ? "Heating goes ice → liquid → water vapor. Between each phase, the temperature has to rise." : "Cooling goes water vapor → liquid → ice. Between each phase, the temperature has to fall.",
      reason: why + " Watch it happen.", sim: { step: code, past: true, predict: true, hide: { status: true, therm: "start", bars: true } } }), 111, 2, "predict next: " + s.name.toLowerCase(), null));
  // Adam, 12/16: the graph questions "are too simple and also don't emphasize what the graph actually means" (was: "What did that
  // step draw?" up / down / flat). Now: what that line tells you.
  // Adam, 12/16 11:56: the one-question version's answers were "too much text"; "this could work as a two-part question".
  // Each part stands alone: the second says what the line did.
  const flat = s.kind === "phase", TD = TEMP_CH.map(([c]) => [c.replace("goes", "went").replace("stays", "stayed")]);
  const tdAns = flat ? "It stayed the same" : dir > 0 ? "It went up" : "It went down";
  qs.push(tg(u1q(`Look at the line this step drew on the graph. What did the temperature do?`, TD, tdAns, flat ? { [dir > 0 ? "It went up" : "It went down"]: "tempchange" } : {},
    { hint: "Is the line flat, or does it slope? Press ▶ Run it again if you missed it.",
      reason: flat ? `The line is flat: the temperature stayed at ${s.T} °C.` : `The line ${dir > 0 ? "goes up" : "goes down"}: the temperature ${dir > 0 ? "went up" : "went down"}.`,
      sim: { step: code, past: true } }), 111, 1, "read graph: " + s.name.toLowerCase(), null));
  const MW = ["The phase was changing", "The molecules were speeding up", "The molecules were slowing down"];
  const mwAns = flat ? MW[0] : dir > 0 ? MW[1] : MW[2];
  qs.push(tg(u1q(`The line this step drew is ${flat ? "flat" : dir > 0 ? "going up" : "going down"}. What was happening to the water?`, MW.map(m => [m]), mwAns, flat ? { [dir > 0 ? MW[1] : MW[2]]: "tempchange" } : {},
    { hint: "A sloped line: the temperature is changing, so the molecules are speeding up or slowing down. A flat line: the temperature isn't changing, so the molecules keep their speed, and the phase is changing instead.",
      reason: flat ? `A flat line means the temperature stayed the same, so the molecules kept the same speed: the phase was changing (${s.change.toLowerCase()}).` : `A line going ${dir > 0 ? "up" : "down"} means the temperature ${dir > 0 ? "rose" : "fell"}: the molecules were ${dir > 0 ? "speeding up" : "slowing down"}. No phase was changing.`,
      sim: { step: code, past: true } }), 111, 2, "graph meaning: " + s.name.toLowerCase(), null));
  // Adam, 12/16 17:39: "change the other air answer the same way" (as the pot question: "turned into air" made air sound like it isn't matter)
  const MAT_CH = [["Yes, as water vapor"], ["No, it's gone"], ["No, it broke apart into oxygen gas and hydrogen gas"], ["No, it turned into heat"]];
  if (code === "h3") qs.push(tg(u1q(`All the liquid water has boiled. Look at the container. Is the water still in it?`, MAT_CH, "Yes, as water vapor", {},
    { hint: "Look for the water molecules. Are they still in the container?",
      hintBy: { "No, it broke apart into oxygen gas and hydrogen gas": "Look closely at the molecules in the container. Is each one still one oxygen with two hydrogens?" }, reason: "The same water molecules are all still there, spread far apart: water vapor. A gas is still matter: it has mass and takes up space.",
      sim: { step: code, past: true } }), 101, 1, "after boiling: still there?", null));
  // (12/16 QA, Adam 18:17: was also on "Liquid warms", where nothing boils; now only after boiling, pointing at the water vapor)
  else if (code === "h4") qs.push(tg(u1q(`A pot of water boils on a stove until the pot is empty. Where did the water go?`,
    [["Into the air in the room, as water vapor"], ["Nowhere: it was used up"], ["It broke apart into oxygen gas and hydrogen gas"], ["It turned into heat"]], "Into the air in the room, as water vapor", {},
    // (Adam, 12/16 14:59: "It turned into air" and its old hint made air sound like it isn't matter)
    { hint: "Look at the water vapor in the container: those are the molecules from the boiled water. Did they disappear? Is each one still a water molecule?",
      hintBy: { "It broke apart into oxygen gas and hydrogen gas": "Look closely at the molecules in the water vapor. Is each one still one oxygen with two hydrogens?" },
      reason: "Boiling doesn't destroy the water or break its molecules apart. The same water molecules spread out into the room as water vapor, a gas. A gas is still matter.",
      sim: { step: code, past: true } }), 101, 2, "boiled away: where did it go?", null));
  qs.forEach(q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; });
  return phaseProb(qs, "Heating or cooling, one step at a time. Predict the next step, then watch it run.");
}
function phaseProb(qs, intro) {
  const prob = { questions: qs, phase: true, intro };
  prob.draw = svg => { if (!window.PhaseSim) { text(svg, 450, 290, "The water simulation didn't load.", { "text-anchor": "middle", "font-size": 24 }); return; }
    el("foreignObject", { x: 0, y: 0, width: W, height: H }, svg).appendChild(psim().root);
    let T = null; try { T = tour; } catch (e) { }   // (tour isn't defined yet while the page is starting)
    const S = T && T.steps[T.i];
    if (S && S.frame) { const gr = partAt("graph"); el("rect", { x: gr.x - 6, y: gr.y, width: gr.w + 6, height: gr.h, fill: "#fff" }, svg); drawChanges(svg, S.frame, TC_TOUR); }   // the smaller frame would let the graph peek out at the sides
    else if (!T && prob.frameOn) drawChanges(svg, { temp: true, phase: true }, prob.frameOn === "water" ? TC_WATER : null); };
  return prob;
}
// The Types of Changes frame on a question: q.frame, over the graph, from the start; q.hintFrame, over the water, once the first
// try was wrong (Adam, 12/16)
const TC_WATER = { x: 31, y: 92, s: 0.95 };
function phaseFrame(prob, q) {
  // a predict question (watchAfter) hides the graph, so its hint frame goes over the graph and the water stays in view
  // (student report 12/17: "when the changes frame pops up, I can't replay the molecules"; Adam: "an actual issue")
  const want = q.frame ? "graph" : q.hintFrame && st.tries > 0 && !st.done ? (q.watchAfter ? "graph" : "water") : q.hintFrame && st.done && prob.frameOn === "water" && !q.watchAfter ? "water" : null;   // watchAfter: the answer runs the step, so the water must show
  if ((prob.frameOn || null) !== want) { prob.frameOn = want; render(); }
}
// Unit 1 pictures (Adam, 12/16: the same which-picture question came up two pictures in a row, "Probably no repeats is better"):
// never the same step (or the same container and move) twice in a row, and the which-picture question never twice in a row.
// Adam, 12/16 12:25: "for a new tutorial all three pictures should be different. I don't want picture 1 and 3 to be the same either":
// so the check covers the last two pictures, which makes any three in a row all different (and the which-picture question at most once in three).
let u1Last = [];
function u1Sig(p) { if (!p || !(p.phase || p.states)) return null; const s = p.questions[0].sim || {};
  return { key: [s.step, s.curve, s.at, s.phase, s.shape, s.move].join("|"), pic: p.questions.some(q => /^draw:/.test(q.kind)) }; }
function u1Repeats(p) { const a = u1Sig(p); return !!(a && u1Last.some(b => a.key === b.key || (a.pic && b.pic))); }
function u1Note(p) { const a = u1Sig(p); if (a) u1Last = u1Last.concat([a]).slice(-2); }
let PSIM = null;
const psim = () => PSIM || (PSIM = window.PhaseSim(null, { layout: "pic" }));
// called from showFocus: what the sim does for this question (on = the question is answered)
function phaseShow(prob, q, on) {
  if (!window.PhaseSim || !q.sim || tour) return;   // (phaseFrame below) a tutorial runs the sim its own way; the question starts its step when it closes (Adam, 12/16: the tutorial's melting stayed on under condensation questions)
  const sim = psim(), s = q.sim;
  phaseFrame(prob, q);
  if (s.curve) {   // the whole graph, nothing running: the water stands at the marked part (or at the end)
    const key = "curve" + st.qi;
    if (prob.simAt !== key) { prob.simAt = key; clearInterval(simLoopT); sim.setHide(s.hide || {}); sim.showCurve(s.curve, { at: s.at, glow: s.at, letters: s.letters }); }
    return;
  }
  if (s.predict && !on) {
    // waits at the step's start; a phase change with sim.watch runs over and over while they predict, with the answer covered
    // (Adam, 12/16: "show the phase change in the model to emphasize what the question is asking about")
    // After a wrong first try on a temperature or speed prediction (watchAfter), the step runs over and over too, with the
    // thermometer covered (student report 12/17: "I can't replay the molecules"; Adam, 12/18: "loop it after a wrong first try", both kinds)
    const loop = s.watch || (q.watchAfter && st.tries > 0), hide = loop && !s.watch ? Object.assign({}, s.hide, { therm: "start" }) : s.hide;
    const key = (loop ? "loop" : "wait") + st.qi;
    if (prob.simAt !== key) { prob.simAt = key; sim.set({ speed: "normal" }); sim.setHide(hide);
      if (loop) { sim.jump(s.step, { stepOnly: true }); simLoop(s.step, () => !tour && st.prob === prob && prob.simAt === key); }
      else { clearInterval(simLoopT); sim.jump(s.step, { go: false, past: s.past }); sim.pause(); } }   // paused under a big ⏸: nothing moves, the graph doesn't run on (Adam, 12/16)   // !tour: a tutorial opened over the question stops its loop (Adam, 12/16 09:59: step 1 jumped into boiling)
    sim.setHide(hide); return;
  }
  sim.setHide(s.predict ? {} : s.hide);
  // every question starts the step over (Adam, 12/16: "Each question based on watching the change happen should restart the change")
  if (prob.simAt !== "run" + st.qi) { prob.simAt = "run" + st.qi; sim.set({ speed: "normal" }); sim.jump(s.step, { stepOnly: true, past: s.past }); }
}
// runs one step over and over (1.5 s pause between) while still() is true; stops itself after
let simLoopT = null;
function simLoop(code, still) {
  clearInterval(simLoopT); const s = psim(); let stopAt = 0;
  simLoopT = setInterval(() => {
    if (!still() || !s.root.isConnected) { clearInterval(simLoopT); return; }
    if (s.running) { stopAt = 0; return; }
    if (!stopAt) stopAt = Date.now(); else if (Date.now() - stopAt > 1500) { s.jump(code, { stepOnly: true }); stopAt = 0; }
  }, 250);
}

// ---------- Unit 1: solid, liquid, gas (2026-12-15) ----------
// The picture is the states sim (Unit1-Matter-Energy-Water/states-sim.js, layout 'pic'): one phase of water in one container,
// with a plunger at the top (v2, Adam 12/15 15:35). The move is either "change the container" to tall and narrow or wide and flat
// (shape and volume: target 102) or "push the plunger" (squeezing: target 104; it stops when it reaches a liquid or a solid). Plus 105 (which phase is it, from the
// molecules; how you'd draw another phase) and 103 (why the ice kept its shape).
const SPH = { s: { the: "the ice", Name: "Ice (solid)" }, l: { the: "the liquid water", Name: "Liquid water" }, g: { the: "the water vapor", Name: "Water vapor (gas)" } };
const SHAPE_SAY = { tall: "a tall, narrow one", wide: "a wide, flat one" }, SHAPE_IN = { tall: "the tall, narrow container", wide: "the wide, flat container" };
const DRAW = { s: "In a neat structure, each one wiggling in place", l: "Close together and jumbled, sliding past each other", g: "Far apart, each one moving freely" };
// Adam, 12/16: "how would you draw its molecules" "would be better as a visual representation of each". The same molecules
// as the sim (red oxygen, two white hydrogens) in a small container: ice in a neat structure with its dashed bonds, liquid close
// and jumbled at the bottom, vapor far apart. Small marks show the motion (wiggle in place / sliding / moving freely).
const MOL_PIC = (function () {
  const mol = (x, y, a, k) => { k = k || 1; const h = (d) => { const t = a + d; return `<circle cx="${(x + 6.8 * k * Math.cos(t)).toFixed(1)}" cy="${(y + 6.8 * k * Math.sin(t)).toFixed(1)}" r="${(3.4 * k).toFixed(1)}" fill="#fff" stroke="#777" stroke-width="1.1"/>`; };
    return h(-0.91) + h(0.91) + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(5.8 * k).toFixed(1)}" fill="#D9443A" stroke="#8F2A23" stroke-width="1.1"/>`; };
  const box = inner => `<svg viewBox="0 0 160 140" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="8" width="144" height="124" fill="#F7FAFD"/>${inner}<path d="M6 6 V134 H154 V6" fill="none" stroke="#444" stroke-width="3"/></svg>`;
  const S3 = Math.sqrt(3), D = 23, pts = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = 32 + i * S3 * D + (j % 2) * S3 * D / 2, y = 122 - j * 1.5 * D; pts.push([x, y, Math.PI / 2], [x, y - D, 0.66]); }
  const bonds = []; pts.forEach((p, a) => pts.forEach((q, b) => { if (b > a && Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - D) < 3) bonds.push(`M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`); }));
  const wig = ([x, y]) => `<path d="M${x - 10} ${y - 9}q2 -3 4 0q2 3 4 0" fill="none" stroke="#888" stroke-width="1"/>`;
  const s = box(`<path d="${bonds.join("")}" stroke="rgba(28,126,214,0.8)" stroke-width="2.2" stroke-dasharray="4 3" fill="none"/>` + pts.map(p => mol(p[0], p[1], p[2], 0.8)).join("") + [pts[1], pts[8], pts[15]].map(wig).join(""));
  const L = [[22,122,.3],[41,124,2.1],[60,121,4],[79,123,1],[98,122,5.2],[117,124,2.8],[136,121,.9],[30,105,3.6],[50,104,1.7],[69,107,5.6],[88,104,.4],[107,106,2.4],[127,104,4.4],[140,106,1.2],[20,90,2],[39,88,5],[59,90,.8],[78,87,3.1],[97,89,1.4],[117,87,4.7],[135,90,2.6],[48,72,3.3],[88,73,.2],[125,72,5.9]];
  const slide = ([x, y]) => `<path d="M${x + 9} ${y - 2}h8" stroke="#888" stroke-width="1.3"/>`;
  const l = box(L.map(p => mol(...p)).join("") + [L[9], L[17], L[22]].map(slide).join(""));
  const G = [[28,30,.5],[96,22,2.3],[138,44,4.1],[62,58,1.1],[118,84,5],[32,96,2.9],[80,108,.2],[140,120,3.7],[52,124,1.6]];
  const dash = ([x, y], k) => { const a = k * 2.1; return `<path d="M${(x + 9 * Math.cos(a)).toFixed(1)} ${(y + 9 * Math.sin(a)).toFixed(1)}l${(9 * Math.cos(a)).toFixed(1)} ${(9 * Math.sin(a)).toFixed(1)}" stroke="#888" stroke-width="1.3"/>`; };
  const g = box(G.map(p => mol(...p)).join("") + G.map(dash).join(""));
  return { s, l, g };
})();
function genU1States() {
  const ph = pick(["s", "l", "g"]), shape = pick(["tall", "wide"]), move = rng() < 0.55 ? "change" : "push", P = SPH[ph], qs = [], base = { phase: ph, shape, move };
  const fix = q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; return q; };
  if (rng() < 0.4) qs.push(tg(u1q(`Look at the molecules in the container. What is in it?`, [["Ice (solid)"], ["Liquid water"], ["Water vapor (gas)"]], P.Name, {},
    { hint: "Are the molecules held in a structure, close together and jumbled, or far apart?", reason: { s: "The molecules are held in a structure, each one wiggling in place: that's ice, a solid.", l: "The molecules are close together and jumbled, sliding past each other: that's liquid water.", g: "The molecules are far apart, each one moving freely: that's water vapor, a gas." }[ph],
      sim: Object.assign({ still: true, hide: { status: true, macro: true } }, base) }), 105, 1, "which phase is it", null));
  if (move === "change") {
    const SH_CH = [["It keeps its own shape"], ["It takes the shape of the new container"]];
    const shAns = ph === "s" ? SH_CH[0][0] : SH_CH[1][0];
    const shWhy = ph === "s" ? "A solid keeps its own shape: its molecules are held in a structure." : `A ${ph === "l" ? "liquid" : "gas"} takes the shape of its container: its molecules move freely.`;
    // (12/16 QA: the tall and wide containers both hold less than the starting box, so for a gas "less space" is true too: not offered)
    const VOL_CH = [["It takes up the same amount of space"], ["It spreads out to fill the whole container"], ["It takes up more space"], ["It takes up less space"]].filter(c => ph !== "g" || c[0] !== "It takes up less space");
    const volAns = ph === "g" ? VOL_CH[1][0] : VOL_CH[0][0];
    const volIdeas = ph === "l" && shape === "tall" ? { "It takes up more space": "taller" } : {};
    const volWhy = ph === "g" ? "A gas spreads out to fill its whole container, so its volume is the container's volume." : ph === "l" ? `A liquid keeps its volume: the same molecules, close together, take up the same space${shape === "tall" ? ", even though it's taller in the narrow container" : shape === "wide" ? ", even though it's lower in the wide container" : ""}.` : "A solid keeps its volume: the structure holds the molecules in the same places.";
    const shapeFirst = rng() < 0.5;
    const pq = (ch, ans, ideas, why, kind, predict) => tg(u1q(predict ? `We change the container to ${SHAPE_SAY[shape]}.<br><b>Predict:</b> ${kind === "shape" ? `what will the shape of ${P.the} do?` : `how much space will ${P.the} take up?`}`
        : `Look at ${P.the} in ${SHAPE_IN[shape]}. ${kind === "shape" ? "What does its shape do?" : "How much space does it take up now?"}`, ch, ans, ideas,   // (12/16 QA: was "What did", answers say "It keeps")
      { hint: predict ? "Is it a solid, a liquid or a gas? Think about how its molecules move." : "Compare it with how it looked in the first container. Press ▶ Run it again to watch.",
        // Adam, 12/16 14:59: on "spreads out to fill the whole container" the hint should say it's still only at the bottom (students may
        // read "fill the container" as "take its shape")
        hintBy: kind === "space" && ph !== "g" ? { "It spreads out to fill the whole container": ph === "l"
          ? (predict ? "A liquid stays at the bottom of its container. Only a gas spreads out to fill the whole container." : "Look again: the liquid water is still only at the bottom of the container. Does it fill the whole container?")
          : (predict ? "Ice is a solid: it stays one block. Only a gas spreads out to fill the whole container." : "Look again: the ice is still one block at the bottom. Does it fill the whole container?") } : null,
        reason: why + (predict ? " Watch it happen." : ""), sim: Object.assign(predict ? { predict: true } : {}, base) }), 102, predict ? 2 : 1, (predict ? "predict " : "read ") + kind + ": " + { s: "ice", l: "liquid", g: "gas" }[ph], null);
    if (shapeFirst) { qs.push(pq(SH_CH, shAns, {}, shWhy, "shape", true)); qs.push(pq(VOL_CH, volAns, volIdeas, volWhy, "space", false)); }
    else { qs.push(pq(VOL_CH, volAns, volIdeas, volWhy, "space", true)); qs.push(pq(SH_CH, shAns, {}, shWhy, "shape", false)); }
    if (ph === "s" && rng() < 0.6) qs.push(tg(u1q(`Why did the ice keep its own shape?`, [["Its molecules are held in a structure"], ["Its molecules are packed tighter than in a liquid"], ["Its molecules don't move at all"]], "Its molecules are held in a structure",
      { "Its molecules are packed tighter than in a liquid": "packed" }, { hint: "Watch the dashed lines between the ice's molecules.", reason: "Each molecule is held in place in the structure, so the ice keeps its shape. They still wiggle, and they aren't packed tighter: ice takes up more space than liquid water.", sim: base }), 103, 2, "why ice keeps its shape", null));
  } else {
    const PU_CH = [["It gets squeezed into less space"], ["It can't be squeezed: the plunger stops when it reaches it"]];
    const puAns = ph === "g" ? PU_CH[0][0] : PU_CH[1][0];
    const puWhy = ph === "g" ? "A gas can be squeezed: there's lots of empty space between its molecules, so they can be pushed closer together." : `${ph === "l" ? "A liquid" : "A solid"} can't be squeezed: its molecules are already close together, with no room to push them closer.`;
    qs.push(tg(u1q(`We push the plunger down on ${P.the}.<br><b>Predict:</b> what will happen?`, PU_CH, puAns, {},
      { hint: "Is there empty space between the molecules?", reason: puWhy + " Watch it happen.", sim: Object.assign({ predict: true }, base) }), 104, 2, "predict squeeze: " + { s: "ice", l: "liquid", g: "gas" }[ph], null));
    // Adam, 12/16: "These distractors don't make sense, I'm not sure if this question actually makes sense to have at all." For
    // ice and liquid: how much space it takes up after the push (the same). For the gas: what happened to its molecules.
    if (ph === "g") qs.push(tg(u1q(`After the push, the water vapor takes up less space. What happened to its molecules?`, [["They were pushed closer together"], ["They got smaller"], ["Some of them were squeezed out"]], "They were pushed closer together", { "They got smaller": "shrink" },
      { hint: "Count the molecules, and look at their size and the space between them. Press ▶ Run it again to watch.", reason: "The same molecules, the same size, were pushed closer together. Only the empty space between them got smaller.", sim: base }), 104, 1, "read squeeze: gas", null));
    else qs.push(tg(u1q(`Look at ${P.the} after the push. How much space does it take up now?`, [["The same amount of space as before"], ["Less space than before"]], "The same amount of space as before", {},
      { hint: "Did the plunger squeeze it, or stop when it reached it? Press ▶ Run it again to watch.", reason: `The plunger stopped when it reached ${P.the}: its molecules were already close together, so it takes up the same space.`, sim: base }), 104, 1, "read squeeze: " + (ph === "s" ? "ice" : "liquid"), null));
  }
  if (qs.length < 4 && rng() < 0.5) {
    // Adam, 12/16: 'call this "water vapor" not just "water"': the question names what's in the container now
    // (12/16 QA: only the four Unit 1 changes: no ice straight to water vapor or back)
    const other = ph === "l" ? pick(["s", "g"]) : "l", what = { s: { l: "melted into liquid water" },
      l: { s: "froze into ice", g: "boiled into water vapor" }, g: { l: "condensed into liquid water" } }[ph][other];
    qs.push(tg(u1q(`Suppose ${P.the} ${what}. Which picture shows how its molecules would look?`, ["s", "l", "g"].map(x => [DRAW[x], null, MOL_PIC[x]]), DRAW[other], {},
      { hint: "Think about how the molecules are arranged and how they move in that phase.", reason: `In ${SPH[other].Name.toLowerCase()} the molecules are ${DRAW[other].toLowerCase()}.`, pics: true, sim: Object.assign({ still: true }, base) }), 105, 2, "draw: " + { s: "ice", l: "liquid", g: "gas" }[other], null));
  }
  qs.forEach(fix);
  const prob = { questions: qs, states: true };
  prob.draw = svg => { if (!window.StatesSim) { text(svg, 450, 290, "The simulation didn't load.", { "text-anchor": "middle", "font-size": 24 }); return; }
    el("foreignObject", { x: 0, y: 0, width: W, height: H }, svg).appendChild(ssim().root); };
  return prob;
}
let SSIM = null;
const ssim = () => SSIM || (SSIM = window.StatesSim(null, { layout: "pic" }));
function statesShow(prob, q, on) {   // called from showFocus
  if (!window.StatesSim || !q.sim) return;
  const sim = ssim(), s = q.sim;
  if (!prob.simSet) { prob.simSet = true; sim.setup(s.phase, s.shape); }
  sim.setHide(s.hide && !on ? s.hide : {});
  // a container change: pause, change the container, then predict; answering unpauses (Adam, 12/16: "visibly pause (with a big
  // pause symbol), make the change, and then ask what will happen when we unpause")
  if (s.predict && !on) { if (s.move === "change" && prob.prep !== st.qi) { prob.prep = st.qi; sim.prepare("change"); } return; }
  if (s.still) return;
  // every question after the first starts the move over (Adam, 12/16: "Each question based on watching the change happen should restart the change")
  const key = "run" + st.qi;
  if (prob.simAt !== key) { if (prob.simAt) sim.setup(s.phase, s.shape); prob.simAt = key; sim.run(s.move); }
}

// ---------- Unit 2: fire (2026-12-23; plan: Class-Website/PRACTICE-TARGETS-REWORK-PLAN.md step 10) ----------
// Piece 1, two tabs. Tab 24 "Atoms and molecules": the slower intro Adam asked for (12/23: "a slower paced intro to the
// atoms/molecules and carbon/oxygen/hydrogen"), still pictures of the four molecules drawn in the flame sim's colors, and an
// optional "Look inside an atom" screen in its tutorial (Adam, 12/23: "The optional look inside button is good"; never asked
// about). Tab 25 "One molecule burns": the flame sim's step 2 (Unit2-Matter-Energy-Fire/flame-sim.js, layout 'pic'), one
// stage at a time. Target 8's answer is "new molecules forming, in the chemical reaction"; no question asks when the light and
// heat come out (Adam, 12/23: don't try to correct the bonds-breaking idea). Question wording is Claude's draft (12/23), not yet
// seen by Adam. Levels: 1 = Read it (the answer is in the picture), 2 = Use it (predict, or a new case in words).
const OPENS_U2 = { all: "2026-12-23T00:00:00" };   // open as soon as shown (U2_SHOW); Adam's OK is the gate, not a date
const U2_NAME = { CH4: "methane", O2: "oxygen", CO2: "carbon dioxide", H2O: "water" };
const U2_EL = { C: "carbon", H: "hydrogen", O: "oxygen" };
const U2_HAS = { CH4: { C: 1, H: 4 }, O2: { O: 2 }, CO2: { C: 1, O: 2 }, H2O: { H: 2, O: 1 } };
const U2_MADE = { CH4: "Carbon and hydrogen", O2: "Only oxygen", CO2: "Carbon and oxygen", H2O: "Hydrogen and oxygen" };
const U2_SAY = k => Object.entries(U2_HAS[k]).map(([e, n]) => `${n} ${U2_EL[e]} atom${n > 1 ? "s" : ""}`).join(" and ");
// the flame sim's molecules, drawn in SVG (same numbers: FlameSim.KINDS / COLOR / RAD)
function u2Atom(g, e, x, y, s) {
  const F = window.FlameSim, [fill, edge, ink] = F.COLOR[e];
  el("circle", { cx: x, cy: y, r: F.RAD[e] * s, fill, stroke: edge, "stroke-width": 1.3 * s }, g);
  text(g, x, y, e, { "text-anchor": "middle", "dominant-baseline": "central", "font-size": (e === "H" ? 9 : 12) * s, "font-weight": 700, fill: ink });
}
function u2MolPts(kind, x, y, ang, s) {
  const K = window.FlameSim.KINDS[kind], c = Math.cos(ang), sn = Math.sin(ang);
  return K.atoms.map(([e, ax, ay]) => ({ e, x: x + (ax * c - ay * sn) * s, y: y + (ax * sn + ay * c) * s }));
}
function u2Mol(g, kind, x, y, s, ang) {
  const pts = u2MolPts(kind, x, y, ang || 0, s);
  window.FlameSim.KINDS[kind].bonds.forEach(([i, j, n]) => { const a = pts[i], b = pts[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ox = -dy / d * 3.2 * s, oy = dx / d * 3.2 * s;
    (n === 2 ? [-1, 1] : [0]).forEach(k => el("line", { x1: a.x + ox * k, y1: a.y + oy * k, x2: b.x + ox * k, y2: b.y + oy * k, stroke: "#3C3C3C", "stroke-width": 3 * s }, g)); });
  pts.forEach(p => u2Atom(g, p.e, p.x, p.y, s));
  return pts;
}
function u2PicSvg(kind) {   // a picture answer choice: one molecule, no name
  const s = document.createElementNS(SVGNS, "svg"); s.setAttribute("viewBox", "0 0 200 130"); s.setAttribute("xmlns", SVGNS);
  el("rect", { x: 0, y: 0, width: 200, height: 130, fill: "#F8F9FA" }, s); u2Mol(s, kind, 100, 65, 2);
  return s.outerHTML;
}
// ----- tab 24: atoms and molecules (still pictures) -----
const U2_ATOM_AT = { C: [210, 240], H: [450, 240], O: [690, 240] }, U2_MOL_AT = [320, 250], U2_MOL_S = 3.4;
let U2_INSIDE = false;   // the tutorial's optional look inside an atom
function u2Spec(prob) {   // what the picture shows now: the tutorial step's u2, else the question's, else the picture's molecule
  let T = null; try { T = tour; } catch (e) { }
  if (T && T.steps[T.i]) return T.steps[T.i].u2 || { mol: prob.kind };
  let q = null; try { q = st.prob === prob ? prob.questions[st.qi] : null; } catch (e) { }   // (st isn't defined yet while the self-test runs)
  return (q && q.u2) || { mol: prob.kind };
}
function u2Key(svg, x, y) {
  el("rect", { x, y, width: 230, height: 250, rx: 12, fill: "#fff", stroke: "#ADB5BD", "stroke-width": 2 }, svg);
  text(svg, x + 20, y + 38, "Atoms", { "font-size": 24, "font-weight": 700 });
  ["C", "H", "O"].forEach((e, i) => { const yy = y + 92 + i * 58; u2Atom(svg, e, x + 45, yy, 2); text(svg, x + 85, yy + 8, U2_EL[e], { "font-size": 24, "font-weight": 600 }); });
}
function u2Inside(svg) {   // protons and neutrons in the middle, electrons around (not to scale); the number of protons = the kind of atom
  text(svg, 450, 50, "Inside an atom (not to scale)", { "text-anchor": "middle", "font-size": 26, "font-weight": 700 });
  [["H", 1, 0, [1]], ["C", 6, 6, [2, 4]], ["O", 8, 8, [2, 6]]].forEach(([e, p, n, shells], i) => {
    const cx = 160 + i * 290, cy = 265;
    shells.forEach((k, j) => { const r = 70 + j * 45;
      el("circle", { cx, cy, r, fill: "none", stroke: "#ADB5BD", "stroke-width": 1.5, "stroke-dasharray": "5 5" }, svg);
      for (let m = 0; m < k; m++) { const a = m * 2 * Math.PI / k + j * 0.6 - Math.PI / 2; el("circle", { cx: cx + r * Math.cos(a), cy: cy + r * Math.sin(a), r: 7, fill: "#1C7ED6" }, svg); } });
    const parts = []; for (let m = 0; m < Math.max(p, n); m++) { if (m < p) parts.push("p"); if (m < n) parts.push("n"); }
    parts.forEach((t, m) => { const rr = 9.5 * Math.sqrt(m), a = m * 2.39996, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
      el("circle", { cx: x, cy: y, r: 9, fill: t === "p" ? "#E03131" : "#ADB5BD", stroke: "#fff", "stroke-width": 1.2 }, svg);
      if (t === "p") text(svg, x, y, "+", { "text-anchor": "middle", "dominant-baseline": "central", "font-size": 14, "font-weight": 700, fill: "#fff" }); });
    text(svg, cx, 438, U2_EL[e], { "text-anchor": "middle", "font-size": 28, "font-weight": 700 });
    text(svg, cx, 472, `${p} proton${p > 1 ? "s" : ""}`, { "text-anchor": "middle", "font-size": 24, "font-weight": 600, fill: "#C92A2A" });
  });
  [["#E03131", "proton (+)"], ["#ADB5BD", "neutron"], ["#1C7ED6", "electron"]].forEach(([c, s], i) => { const x = 230 + i * 190;
    el("circle", { cx: x, cy: 530, r: i === 2 ? 7 : 9, fill: c }, svg); text(svg, x + 18, 537, s, { "font-size": 20 }); });
}
function drawU2Atoms(svg, spec) {
  el("rect", { x: 0, y: 0, width: W, height: H, fill: "#F8F9FA" }, svg);
  if (!window.FlameSim) { text(svg, 450, 290, "The molecule pictures didn't load.", { "text-anchor": "middle", "font-size": 24 }); return; }
  if (spec.show === "atoms") {
    if (U2_INSIDE) { u2Inside(svg); return; }
    Object.entries(U2_ATOM_AT).forEach(([e, [x, y]]) => { u2Atom(svg, e, x, y, 4.2); text(svg, x, y + 95, U2_EL[e], { "text-anchor": "middle", "font-size": 32, "font-weight": 700 }); });
    return;
  }
  if (spec.mol) {
    u2Mol(svg, spec.mol, U2_MOL_AT[0], U2_MOL_AT[1], U2_MOL_S);
    if (spec.name !== false) text(svg, U2_MOL_AT[0], 430, U2_NAME[spec.mol], { "text-anchor": "middle", "font-size": 36, "font-weight": 700 });
    u2Key(svg, 630, 140);
  } else u2Key(svg, 335, 165);
}
function genU2Atoms() {
  const k = pick(["CH4", "O2", "CO2", "H2O"]), qs = [];
  const fix = q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; return q; };
  qs.push(tg(u1q(`This is one molecule of ${U2_NAME[k]}. Which atoms is it made of?`, Object.values(U2_MADE).map(m => [m]), U2_MADE[k], {},
    { hint: "Match each atom's color to the Atoms key.", reason: `${capS(U2_NAME[k])} is made of ${U2_SAY(k)}.`, u2: { mol: k } }), 206, 1, "which atoms: " + U2_NAME[k], null));
  const count = () => { const e = pick(Object.keys(U2_HAS[k])), n = U2_HAS[k][e];
    return tg(u1q(`How many ${U2_EL[e]} atoms are in this ${U2_NAME[k]} molecule?`, [["1"], ["2"], ["3"], ["4"]], String(n), {},
      { ordered: true, hint: `Find the ${U2_EL[e]} color in the Atoms key. Then count those atoms in the molecule.`, reason: `${capS(U2_NAME[k])} has ${U2_SAY(k)}.`, u2: { mol: k } }), 206, 1, "count: " + U2_EL[e] + " in " + U2_NAME[k], null); };
  const which = () => { const t = pick(["CH4", "O2", "CO2", "H2O"].filter(x => x !== k)), opts = [t, ...shuffle(["CH4", "O2", "CO2", "H2O"].filter(x => x !== t)).slice(0, 2)];
    return tg(u1q(`Which picture shows one molecule of <b>${U2_NAME[t]}</b>?`, opts.map(x => [capS(U2_SAY(x)), null, u2PicSvg(x)]), capS(U2_SAY(t)), {},
      { pics: true, hint: `Which atoms is ${U2_NAME[t]} made of? Use the Atoms key to find them.`, reason: `${capS(U2_NAME[t])} is ${U2_SAY(t)}.`, u2: { key: true } }), 206, 2, "which picture: " + U2_NAME[t], null); };
  // The "wax burns: which new molecules" question came out 12/23 (Adam: it can be answered by spotting "carbon", and the reaction
  // hasn't been shown yet in this tab). Wax goes with piece 4 (the wax swap); a wax-molecule picture here is proposed, not built.
  const first = rng() < 0.5 ? count : which;
  qs.push(first()); qs.push(first === count ? which() : count());
  qs.forEach(fix);
  const prob = { questions: qs, u2atoms: true, kind: k };
  prob.draw = svg => drawU2Atoms(svg, u2Spec(prob));
  return prob;
}
function u2AtomsShow(prob) { if (prob.viewQ !== st.qi) { prob.viewQ = st.qi; render(); } }   // called from showFocus: the question's own picture
// ----- tab 25: one molecule burns (the flame sim) -----
let FSIM = null;
const fsim = () => FSIM || (FSIM = window.FlameSim(null, { layout: "pic" }));
// q.sim: { play: [a, b] } runs stages a..b; { hold: n } stands at the end of stage n; predict: before the answer, run play (or
// stand at hold) and wait under a ⏸; the answer runs then: [a, b]. Stages: 0 mix, 1 spark, 2 break apart, 3 join up, 4 new molecules.
function flameShow(prob, q, on) {
  if (!window.FlameSim || !q.sim || tour) return;
  const sim = fsim(), s = q.sim, pre = s.predict && !on, key = (pre ? "pre" : "run") + st.qi;
  if (prob.simAt === key) return;
  prob.simAt = key;
  const bars = !!prob.bars;   // piece 3b: the energy bars in place of Before / After
  if (pre) { if (s.play) sim.play(s.play[0], s.play[1], { mark: true, bars }); else sim.hold(s.hold, { mark: true, bars }); }
  else if (s.predict) sim.play(s.then[0], s.then[1], { bars });
  else if (s.play) sim.play(s.play[0], s.play[1], { bars });
  else sim.hold(s.hold, { again: s.again || [0, s.hold], bars });
}
const U2_EVENTS = [["A log burns in a campfire.", true], ["Gas burns on a stove.", true], ["A match burns.", true],
  ["Water boils in a pot.", false], ["An ice cube melts.", false], ["Butter melts in a pan.", false]];   // wax events wait for piece 4 (Adam, 12/23)
const U2_LIGHT = [{ what: "A campfire", fuel: "the wood", lit: "The match that lit it", other: "The wood melting", otherIdea: "phasefire" },
  { what: "A gas stove's flame", fuel: "the gas", lit: "The spark that lit it", other: "The metal burner getting hot" }];
function genU2Burn() {
  const qs = [], fix = q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; return q; };
  const NEW = "Carbon dioxide and water vapor";
  if (rng() < 0.5) {   // watch the spark; predict what the atoms do; read the new molecules; where the light and heat come from
    qs.push(tg(u1q(`A spark heated the methane and the oxygen. Now they move faster. Are they still the same kinds of molecules?`,
      [["Yes: still methane and oxygen"], ["No: new kinds of molecules"]], "Yes: still methane and oxygen", {},
      { hint: "Read the labels under the molecules. Has anything broken apart yet?", reason: "Heating makes the molecules move faster, but they are still methane and oxygen. Nothing new has formed yet.",
        sim: { play: [0, 1] } }), 203, 1, "heated: same molecules?", null));
    qs.push(tg(u1q(`Next, the heat breaks the molecules apart into atoms.<br><b>Predict:</b> what will the atoms do then?`,
      [["Join up in new ways, making new kinds of molecules"], ["Disappear in the fire"], ["Turn into new kinds of atoms"], ["Join back up into methane and oxygen"]],
      "Join up in new ways, making new kinds of molecules", { "Disappear in the fire": "gone", "Turn into new kinds of atoms": "newatoms" },
      { cols: 2, hint: "Fire is a chemical change. What does a chemical change make?",
        reason: "The atoms join up in new ways and make new kinds of molecules: carbon dioxide and water vapor. No atoms disappear, and no new atoms are made. Watch it happen.",
        sim: { hold: 1, predict: true, then: [2, 4] } }), 203, 2, "predict: what the atoms do", null));
    qs.push(tg(u1q(`Look at the molecules after the fire. Which new molecules formed?`,
      [[NEW], ["Methane and oxygen"], ["Smoke and ash"], ["Carbon, hydrogen and oxygen atoms, not joined"]], NEW, {},
      { cols: 2, hint: "Read the labels under the new molecules, or look at the After box.", reason: "The atoms made carbon dioxide (1 carbon, 2 oxygen) and water vapor (2 hydrogen, 1 oxygen).",
        sim: { hold: 4 } }), 206, 1, "read: the new molecules", null));
    qs.push(tg(u1q(`Watch the atoms join up into new molecules. Where do the light and heat come from?`,
      [["New molecules forming"], ["The spark"], ["The burner"]], "New molecules forming", { "The spark": "spark" },
      { hint: "Watch for the flash of light. What is happening to the atoms then?", reason: "The light and heat come out as the new molecules form. That happens in the chemical reaction. The spark only started it.",
        sim: { play: [3, 4] } }), 208, 1, "read: where light and heat come from", null));
  } else {   // predict the new molecules; count the carbon; a new fire; same or new molecules, from words
    qs.push(tg(u1q(`Methane and oxygen mix. A spark heats them, and the heat breaks the molecules apart into atoms.<br><b>Predict:</b> which new molecules will these atoms make?`,
      [[NEW], ["Carbon dioxide and oxygen"], ["Water vapor and methane"], ["Methane and oxygen again"]], NEW, {},
      { cols: 2, hint: "Every atom ends up in a new molecule. Where can the carbon go? Where can the hydrogen go?", reason: "The carbon joins with oxygen: carbon dioxide. The hydrogen joins with oxygen: water vapor. Watch it happen.",
        sim: { play: [0, 2], predict: true, then: [3, 4] } }), 206, 2, "predict: the new molecules", null));
    qs.push(tg(u1q(`Count the carbon atoms. Before, there was 1 carbon atom, in the methane. How many carbon atoms are there now?`,
      [["1, in the carbon dioxide"], ["None: it burned away"], ["2"]], "1, in the carbon dioxide", { "None: it burned away": "gone" },
      { hint: "Find the dark carbon atom in the new molecules. Use the Atoms key.", reason: "There is still 1 carbon atom: it's in the carbon dioxide. Burning doesn't make atoms disappear.",
        sim: { hold: 4 } }), 206, 1, "count: carbon atoms after", null));
    const L = pick(U2_LIGHT), lAns = "New molecules forming";
    qs.push(tg(u1q(`${L.what} gives off light and heat. Where do they come from?`, [[lAns], [L.lit], [L.other]], lAns,
      Object.assign({ [L.lit]: "spark" }, L.otherIdea ? { [L.other]: L.otherIdea } : {}),
      { hint: "Think about the methane flame. What was happening when the light and heat came out?",
        reason: `The light and heat come out as new molecules form, when ${L.fuel} burns. Burning is a chemical reaction. ${L.lit.split(" that")[0]} only started it.`,
        sim: { hold: 4 } }), 208, 2, "new case: where light and heat come from", null));
    const [ev, chem] = pick(U2_EVENTS), yes = "Yes: new kinds of molecules", no = "No: the same kinds of molecules";
    qs.push(tg(u1q(`${ev} Does it make new kinds of molecules?`, [[yes], [no]], chem ? yes : no, {},
      { hint: "Is it burning (a chemical change) or a phase change?",
        reason: chem ? "Burning is a chemical change: the atoms join up into new kinds of molecules, carbon dioxide and water vapor." : "Melting and boiling are phase changes: the molecules stay the same kind. They only move differently.",
        sim: { hold: 4 } }), 203, 2, (chem ? "burning" : "phase change") + ": new molecules?", null));
  }
  qs.forEach(fix);
  const prob = { questions: qs, flame: true };
  prob.draw = svg => { if (!window.FlameSim) { text(svg, 450, 290, "The flame simulation didn't load.", { "text-anchor": "middle", "font-size": 24 }); return; }
    el("foreignObject", { x: 0, y: 0, width: W, height: H }, svg).appendChild(fsim().root); };
  return prob;
}
// ----- tab 26: put it out (the flame sim's step 4, with the brain frame; piece 2, 2026-12-23) -----
// q.sim: { setup, live, predict, reveal } (FlameSim scene()). setup = what has already happened (run fast); live = what
// happens after the answer (predict: the picture waits under a ⏸ until then). reveal: false = the frame and status don't
// say which cause is missing until the answer (the question asks it). Out takes 5-13 s under the jar or with the gas off,
// about 1-3 s with water (Claude's runs, 12/23), so pictures asked about "after" are set up already out.
function outShow(prob, q, on) {
  if (!window.FlameSim || !q.sim || tour) return;
  const sim = fsim(), s = q.sim, pre = s.predict && !on, key = (pre ? "pre" : "run") + st.qi;
  if (prob.simAt === key) return;
  prob.simAt = key;
  if (pre) sim.scene({ setup: s.setup, mark: true, reveal: false });
  else sim.scene({ setup: s.setup, live: s.live, cont: true, reveal: on || s.reveal !== false, again: !!(s.live && s.live.length) });
}
const OUT_WHY = () => tg(u1q(`A fire needs fuel, oxygen and heat. Why does it need <b>oxygen</b>?`,
  [["It joins the fuel to make new molecules"], ["It is the fuel, the part that burns"], ["It keeps the flame from getting too hot"], ["It gives the flame its light and color"]],
  "It joins the fuel to make new molecules", { "It is the fuel, the part that burns": "oxfuel" },
  { cols: 2, hint: "Look at the frame. What does the fire make? Which atoms are in those new molecules?",
    reason: "Oxygen joins with the fuel's atoms to make the new molecules: carbon dioxide and water vapor. With no oxygen, the fire can't make any more new molecules, so it goes out.",
    sim: { setup: [] } }), 209, 1, "why fire needs oxygen", null);
const OUT_CAUSES = [["Fuel"], ["Oxygen"], ["Heat"]];
const OUT_WAYS = {   // one way to put the flame out per picture (Adam, 12/23: all three get practice, as separate questions)
  jar: { act: "We put a glass jar over the flame.", op: "jar", miss: "Oxygen", after: ["jar", "out"], cold: ["jar", "out", "wait:20"],
    hint: "Under a jar, no new air can get in. Which part of the fire comes from the air?",
    reason: "Oxygen. Under the jar, no new air comes in. The flame uses up the oxygen in the jar, then goes out. Watch the OXYGEN box: it takes a few seconds." },
  gas: { act: "We turn the gas off.", op: "gasOff", miss: "Fuel", after: ["gasOff", "out", "wait:12"],
    hint: "What comes out of the gas burner?",
    reason: "Fuel. The methane comes from the burner. With the gas off, the flame burns the methane that's left, then goes out. Watch the FUEL box: it takes a few seconds." },
  water: { act: "We spray water on the flame.", op: "water", miss: "Heat", after: ["water", "out", "wait:2", "waterOff"],
    hint: "Water cools things down. Which part of the fire does it take away?",
    reason: "Heat. Water takes the heat away. The flame gets too cool to keep burning, even with fuel and oxygen. Watch the HEAT box." } };
function genU2Out() {
  const qs = [], fix = q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; return q; };
  const way = pick(["jar", "gas", "water"]), Wy = OUT_WAYS[way];
  qs.push(tg(u1q(`${Wy.act}<br><b>Predict:</b> which part of the fire will run out?`, OUT_CAUSES.map(c => c.slice()), Wy.miss, {},
    { hint: Wy.hint, reason: Wy.reason, sim: { setup: [], live: [Wy.op], predict: true } }), 209, 2, "predict: " + way + " takes away?", null));
  if (way === "jar") {   // where the oxygen went; then the jar comes off
    qs.push(tg(u1q(`The flame under the jar is out. Look at the molecules. Where did the oxygen go?`,
      [["Into the new molecules"], ["It burned away to nothing"], ["It turned into heat and light"], ["It leaked out of the jar"]], "Into the new molecules",
      { "It burned away to nothing": "gone" },
      { cols: 2, hint: "Find the red oxygen atoms. Which molecules are they in now?",
        reason: "The oxygen atoms are in the new molecules now: carbon dioxide and water vapor. No atoms disappeared. With no oxygen molecules left, the fire can't make more new molecules.",
        sim: { setup: Wy.after } }), 209, 1, "read: where the oxygen went", null));
    qs.push(tg(u1q(`Now we take the jar off. Air comes back in, and the gas is still on.<br><b>Predict:</b> will the flame start again by itself?`,
      [["No: it isn't hot enough"], ["Yes: the oxygen is back"], ["Yes: the fuel is still on"]], "No: it isn't hot enough", {},
      { hint: "A fire needs all three: fuel, oxygen and heat. Is the gas still hot?",
        reason: "No. The flame went out a while ago, so the gas cooled down. Fuel and oxygen are back, but there's no heat. It needs a spark.",
        sim: { setup: Wy.cold, live: ["jarOff"], predict: true } }), 209, 2, "predict: jar off, starts again?", null));
  } else {   // the cause comes back by itself? then what starts it again
    const back = way === "gas" ? ["gasOn"] : [], fill = way === "gas" ? ["gasOn", "wait:4"] : [], setup = way === "gas" ? Wy.after : Wy.after.slice(0, 2);
    qs.push(tg(u1q(way === "gas" ? `The flame is out. Now we turn the gas back on. There's no spark.<br><b>Predict:</b> will the flame start again?`
        : `The flame is out. Now the water stops. The gas is still on, and there is air.<br><b>Predict:</b> will the flame start again by itself?`,
      [["No: it isn't hot enough"], ["Yes: the fuel is back on"], ["Yes: there is still oxygen"]], "No: it isn't hot enough", {},
      { hint: "A fire needs all three: fuel, oxygen and heat. Which one is still missing?",
        reason: "No. Fuel and oxygen are there, but the gas is cool now. There's no heat, so nothing burns.",
        sim: { setup, live: way === "gas" ? back : ["waterOff"], predict: true } }), 209, 2, "predict: " + way + " out, starts again?", null));
    qs.push(tg(u1q(`Look at the frame. What will start the flame again?`, [["A spark"], ["More gas"], ["More oxygen"]], "A spark", {},
      { hint: "Which box in the frame says missing?",
        reason: "A spark adds heat. Then the flame keeps itself hot: each new molecule forming gives out the heat for the next ones. Watch it light.",
        sim: { setup: Wy.after.concat(fill), live: ["light"], predict: true } }), 209, 1, "read: what starts it again", null));
  }
  qs.push(OUT_WHY());
  qs.forEach(fix);
  const prob = { questions: qs, flameOut: true };
  prob.draw = svg => { if (!window.FlameSim) { text(svg, 450, 290, "The flame simulation didn't load.", { "text-anchor": "middle", "font-size": 24 }); return; }
    el("foreignObject", { x: 0, y: 0, width: W, height: H }, svg).appendChild(fsim().root); };
  return prob;
}
// ----- tab 27: sort the change (piece 3a, 2026-12-24; no sim) -----
// The Types of Changes frame (U2L6 binder page, Adam's structure 11/2) with the Chemical side, and one change per picture. Adam's
// U2L6 question order (type -> gaining or losing -> kind of energy), plus "physical or chemical?" as its own question (Adam,
// 12/24: "yes"). Events: U2L6's whiteboard and exit-ticket events (wording agreed 12/2) and the campfire from tab 25. Half the
// pictures are Read it: the card also shows Before / After and where the heat goes, and the frame's ideas show once the kind
// of change is answered. The other half are Use it: just the change; the ideas show only after the last question. Only the box
// that was picked lights up, after the answer (color as a cue after the decision, never before). Wording is Claude's draft.
const CH_EV = [   // k = temp / phase / fire; d = +1 gaining, -1 losing; ph = the phase (temp) or [from, to] (phase); b, a = Before, After
  { n: "wax gets soft", e: "🕯️", t: "The solid wax next to the flame gets warm and soft.", k: "temp", who: "wax", mol: "wax", d: 1, ph: "solid", b: "cool solid wax", a: "warm solid wax" },
  { n: "wax melts", e: "🕯️", t: "The wax around the wick melts into a pool.", k: "phase", who: "wax", mol: "wax", d: 1, ph: ["solid", "liquid"], b: "solid wax", a: "liquid wax" },
  { n: "wax drip hardens", e: "🕯️", t: "A drip of wax runs down the side and hardens.", k: "phase", who: "wax", mol: "wax", d: -1, ph: ["liquid", "solid"], b: "liquid wax", a: "solid wax" },
  { n: "wax vapor burns", e: "🕯️", t: "The wax vapor burns in the flame.", k: "fire", who: "wax vapor", b: "wax vapor + oxygen", a: "carbon dioxide + water vapor" },
  { n: "jar glass warms", e: "🫙", t: "The jar's glass gets warm when held over the flame.", k: "temp", who: "glass", mol: "glass", d: 1, ph: "solid", b: "cool glass", a: "warm glass" },
  { n: "wax pool cools", e: "🕯️", t: "After blowing it out, the liquid wax pool cools down.", k: "temp", who: "wax", mol: "wax", d: -1, ph: "liquid", b: "hot liquid wax", a: "cooler liquid wax" },
  { n: "ice melts", e: "🧊", t: "An ice cube melts on the counter.", k: "phase", who: "ice", mol: "water", d: 1, ph: ["solid", "liquid"], b: "ice (solid water)", a: "liquid water" },
  { n: "water heats to 80", e: "💧", t: "Water in a pot heats from room temperature to 80 °C.", k: "temp", who: "water", mol: "water", d: 1, ph: "liquid", b: "liquid water at 20 °C", a: "liquid water at 80 °C" },
  { n: "water boils", e: "♨️", t: "Water boils into steam.", k: "phase", who: "water", mol: "water", d: 1, ph: ["liquid", "gas"], b: "liquid water", a: "water vapor" },
  { n: "puddle dries", e: "☀️", t: "A puddle dries up on a sunny day.", k: "phase", who: "water", mol: "water", d: 1, ph: ["liquid", "gas"], b: "liquid water", a: "water vapor" },
  { n: "drops on cold can", e: "🥤", t: "Drops form on the outside of a cold can.", k: "phase", who: "water vapor", mol: "water", d: -1, ph: ["gas", "liquid"], b: "water vapor in the air", a: "liquid water drops" },
  { n: "tea cools", e: "🍵", t: "A cup of hot tea cools down.", k: "temp", who: "tea", mol: "tea", d: -1, ph: "liquid", b: "hot liquid tea", a: "cooler liquid tea" },
  { n: "car burns gasoline", e: "🚗", t: "A car engine burns gasoline.", k: "fire", who: "gasoline", b: "gasoline + oxygen", a: "carbon dioxide + water vapor" },
  { n: "stove burner lit", e: "🔥", t: "A gas stove burner is lit.", k: "fire", who: "gas", b: "methane gas + oxygen", a: "carbon dioxide + water vapor" },
  { n: "butter melts", e: "🧈", t: "Butter melts in a pan.", k: "phase", who: "butter", mol: "butter", d: 1, ph: ["solid", "liquid"], b: "solid butter", a: "liquid butter" },
  { n: "spoon in soup", e: "🥄", t: "A metal spoon in hot soup gets hot.", k: "temp", who: "spoon", mol: "metal", d: 1, ph: "solid", b: "cool metal spoon", a: "hot metal spoon" },
  { n: "chocolate hardens", e: "🍫", t: "Melted chocolate hardens in the fridge.", k: "phase", who: "chocolate", mol: "chocolate", d: -1, ph: ["liquid", "solid"], b: "liquid chocolate", a: "solid chocolate" },
  { n: "log burns", e: "🪵", t: "A log burns in a campfire.", k: "fire", who: "wood", b: "wood + oxygen", a: "carbon dioxide + water vapor" }];
CH_EV.forEach(e => { if (e.k === "fire") e.d = -1; });
const CH_TYPE = { temp: "TEMPERATURE", phase: "PHASE", fire: "FIRE" };
// the frame, in picture coordinates (also the tutorial's tap boxes)
const CHG = { card: { x: 20, y: 12, w: 860, h: 120 }, top: { x: 365, y: 142, w: 170, h: 34 },
  phys: { x: 130, y: 196, w: 260, h: 70 }, chem: { x: 560, y: 196, w: 260, h: 70 },
  temp: { x: 30, y: 310, w: 210, h: 36 }, phase: { x: 270, y: 310, w: 210, h: 36 }, fire: { x: 585, y: 310, w: 210, h: 36 } };
// the ideas under each box: Physical's are word for word the Unit 1 tabs' frame (Adam's binder page + his 12/16 "temperature stays
// the same"); Fire's are U2L6's, split into lines
const CH_IDEAS = { temp: ["gain/lose heat energy", "-", "molecules speed up /", "slow down"],
  phase: ["gain/lose phase-change", "potential energy", "-", "change between solid /", "liquid / gas", "-", "temperature stays", "the same"],
  fire: ["fuel loses chemical", "potential energy", "-", "air around it gains", "heat and light", "-", "fuel + oxygen →", "CO₂ + H₂O"] };   // reworded 12/24 (Adam OK'd, piece 3b): who loses, who gains
const CH_MARK = { temp: 1, phase: 2, fire: 4 };   // how many lines are the energy idea (fire: two ideas, the fuel's and the air's)
const chMarkH = k => { let h = 0, n = 0; for (const r of CH_IDEAS[k]) { if (n >= CH_MARK[k]) break; if (r === "-") h += 8; else { h += 19; n++; } } return h + 4; };
function chLevel(ev, read, lv) {   // 0 nothing lit · 1 Physical / Chemical lit · 2 the kind of change lit · 3 its ideas show
  const fire = ev.k === "fire";
  return { ev, read, top: lv >= 1 ? (fire ? "chem" : "phys") : null, sub: lv >= 2 ? ev.k : null, ideas: lv >= 3 ? [ev.k] : [] };
}
function chSpec(prob) {   // the tutorial step's ch, else the question's own level (q.ch = [before the answer, after it])
  let T = null; try { T = tour; } catch (e) { }
  if (T && T.steps[T.i] && T.steps[T.i].ch) return T.steps[T.i].ch;
  let q = null, done = false; try { if (st.prob === prob) { q = prob.questions[st.qi]; done = st.done; } } catch (e) { }
  return chLevel(prob.ev, prob.read, q && q.ch ? q.ch[done ? 1 : 0] : 0);
}
function drawChFrame(g, f) {
  const box = (b, fill, label, on, sub) => {
    el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 6, fill, stroke: on ? "#e8590c" : "#343a40", "stroke-width": on ? 4 : 1.5 }, g);
    if (!sub) { text(g, b.x + b.w / 2, b.y + b.h / 2 + 6, label, { "text-anchor": "middle", "font-size": 17, "font-weight": 700 }); return; }
    text(g, b.x + b.w / 2, b.y + 24, label, { "text-anchor": "middle", "font-size": 17, "font-weight": 700 });
    sub.forEach((s, i) => text(g, b.x + b.w / 2, b.y + 45 + i * 17, s, { "text-anchor": "middle", "font-size": 14 }));
  };
  const line = (x1, y1, x2, y2) => el("line", { x1, y1, x2, y2, stroke: "#495057", "stroke-width": 2 }, g);
  const C = CHG, cx = b => b.x + b.w / 2;
  line(450, C.top.y + C.top.h, 450, 186); line(cx(C.phys), 186, cx(C.chem), 186); line(cx(C.phys), 186, cx(C.phys), C.phys.y); line(cx(C.chem), 186, cx(C.chem), C.chem.y);
  line(cx(C.phys), C.phys.y + C.phys.h, cx(C.phys), 290); line(cx(C.temp), 290, cx(C.phase), 290); line(cx(C.temp), 290, cx(C.temp), C.temp.y); line(cx(C.phase), 290, cx(C.phase), C.phase.y);
  line(cx(C.chem), C.chem.y + C.chem.h, cx(C.chem), C.fire.y);
  box(C.top, "#e9ecef", "CHANGES");
  box(C.phys, "#b7e4b0", "PHYSICAL", f.top === "phys", ["same kind of molecule", "before and after"]);
  box(C.chem, "#ffc9c9", "CHEMICAL", f.top === "chem", ["different kind of molecules", "before and after"]);
  box(C.temp, "#f6e08a", "TEMPERATURE", f.sub === "temp"); box(C.phase, "#a9d4f5", "PHASE", f.sub === "phase"); box(C.fire, "#ffd8a8", "FIRE", f.sub === "fire");
  (f.ideas || []).forEach(k => { const b = C[k]; let y = b.y + b.h + 22;
    if (f.mark === k) el("rect", { x: b.x, y: b.y + b.h + 5, width: b.w, height: chMarkH(k), rx: 5, fill: "#ffe066", stroke: "#e8590c", "stroke-width": 2 }, g);
    CH_IDEAS[k].forEach(r => { if (r === "-") { line(b.x + 4, y - 12, b.x + b.w - 4, y - 12); y += 8; return; } text(g, b.x + 8, y, r, { "font-size": 15 }); y += 19; }); });
}
function drawChCard(g, ev, read) {
  const C = CHG.card;
  el("rect", { x: C.x, y: C.y, width: C.w, height: C.h, rx: 12, fill: "#fff", stroke: "#adb5bd", "stroke-width": 2 }, g);
  text(g, 62, read ? 60 : 84, ev.e, { "text-anchor": "middle", "font-size": 46 });
  text(g, 110, read ? 52 : 82, ev.t, { "font-size": 24, "font-weight": 600 });
  if (!read) return;
  text(g, 110, 87, `Before: ${ev.b}   →   After: ${ev.a}`, { "font-size": 18, fill: "#343a40" });
  text(g, 110, 117, ev.k === "fire" ? `Heat and light come out of the ${ev.who}.` : ev.d > 0 ? `Heat goes into the ${ev.who}.` : `Heat comes out of the ${ev.who}.`,
    { "font-size": 18, "font-weight": 600, fill: ev.d > 0 ? "#c92a2a" : "#1864ab" });
}
function drawChPic(svg, f) {
  el("rect", { x: 0, y: 0, width: W, height: H, fill: "#F8F9FA" }, svg);
  const g = el("g", { "font-family": "Lexend, sans-serif" }, svg);
  if (f.ev) drawChCard(g, f.ev, f.read);
  drawChFrame(g, f);
}
let chLast = [];   // no change twice within three pictures (Adam, 12/16, on Unit 1: "Probably no repeats is better")
const CH_ENERGY = [["Heat energy"], ["Phase-change potential energy"], ["Chemical potential energy"]];
const CH_KIND = { temp: "Heat energy", phase: "Phase-change potential energy", fire: "Chemical potential energy" };
function genU2Sort() {
  const k = pick(["temp", "phase", "fire"]), all = CH_EV.filter(e => e.k === k), fresh = all.filter(e => !chLast.includes(e.n));
  const ev = pick(fresh.length ? fresh : all); chLast = chLast.concat(ev.n).slice(-3);
  const read = rng() < 0.5, L = read ? 1 : 2, tag = (read ? "read" : "use") + ": ", fire = k === "fire", who = ev.who, lv = read ? 3 : 2, qs = [];
  const fix = q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; return q; };
  const ch = (q, a, b) => Object.assign(q, { ch: [a, b] });
  qs.push(ch(tg(u1q(`Is this a physical change or a chemical change?`, [["Physical", "same kind of molecule"], ["Chemical", "new kinds of molecules"]], fire ? "Chemical" : "Physical",
    fire ? { Physical: "phasefire" } : {},
    { ordered: true, hint: read ? "Look at Before and After. Is it the same kind of molecule, or new kinds of molecules?" : "Look at the frame. Does this change make new kinds of molecules?",
      reason: fire ? "Chemical. Burning makes new kinds of molecules: carbon dioxide and water vapor." : `Physical. No new kinds of molecules form: it's ${ev.mol} before and after.` }),
    202, L, tag + "physical or chemical: " + ev.n, null), 0, fire ? lv : 1));
  if (!fire) {
    const temp = k === "temp";
    qs.push(ch(tg(u1q(`What kind of physical change is it?`, [["Temperature change"], ["Phase change"]], temp ? "Temperature change" : "Phase change",
      temp ? { "Phase change": "tempphase" } : {},
      { ordered: true, hint: read ? "Look at Before and After. Does it change between solid, liquid and gas?" : `Check the frame. Does the ${who} change between solid, liquid and gas? Or does it only get warmer or cooler?`,
        reason: temp ? `A temperature change. The ${who} gets ${ev.d > 0 ? "warmer" : "cooler"}, but it stays a ${ev.ph}.` : `A phase change. The ${who} changes from a ${ev.ph[0]} to a ${ev.ph[1]}.` }),
      202, L, tag + "temp or phase: " + ev.n, null), 1, lv));
  }
  const gain = ev.d > 0, gl = gain ? "gaining" : "losing";
  qs.push(ch(tg(u1q(`Is the ${who} gaining energy or losing energy?`, [["Gaining energy"], ["Losing energy"]], gain ? "Gaining energy" : "Losing energy",
    fire ? { "Gaining energy": "burngain" } : {},
    { ordered: true, hint: read ? "Read the last line of the card: where does the heat go?" : fire ? `Burning gives off heat and light. Is that energy going into the ${who}, or coming out of it?` : `Is heat going into the ${who}, or coming out of it?`,
      reason: fire ? `Losing. The ${who} gives off heat and light as it burns. That energy was stored in the ${who}, so the ${who} loses energy.` : gain ? `Gaining. Heat goes into the ${who}.` : `Losing. Heat comes out of the ${who}.` }),
    204, L, tag + "gain or lose: " + ev.n, null), lv, lv));
  qs.push(ch(tg(u1q(`What kind of energy is the ${who} ${gl}?`, CH_ENERGY.map(c => c.slice()), CH_KIND[k], k === "phase" ? { "Heat energy": "heatphase" } : {},
    { ordered: true, hint: read ? `Look at the frame, under ${CH_TYPE[k]}. Which energy does it name?` : "Is it a temperature change, a phase change, or fire? Each kind of change has its own kind of energy.",
      reason: k === "temp" ? `Heat energy. In a temperature change, the ${who} ${gain ? "gains" : "loses"} heat energy: its molecules ${gain ? "speed up" : "slow down"}.`
        : k === "phase" ? `Phase-change potential energy. In a phase change, the ${who} ${gain ? "gains" : "loses"} phase-change potential energy. Its temperature stays the same.`
        : `Chemical potential energy. Burning changes the chemical potential energy stored in the ${who} into heat and light.` }),
    205, L, tag + "kind of energy: " + ev.n, null), lv, 3));
  qs.forEach(fix);
  const prob = { questions: qs, chSort: true, ev, read };
  prob.draw = svg => drawChPic(svg, chSpec(prob));
  return prob;
}
function chSortShow(prob, on) { const key = st.qi + ":" + on; if (prob.viewQ !== key) { prob.viewQ = key; render(); } }   // called from showFocus
// ----- tab 28: energy in the flame (piece 3b, 2026-12-24; Adam's calls 12/24 10:39) -----
// The flame sim's step 2 with energy bars beside it: the FUEL (methane) loses chemical potential energy, AROUND IT (the air)
// gains heat and light (Adam, 12/24: "the FUEL is losing chemical potential and OTHER STUFF (like the air) is gaining heat/light
// energy"). Two paths of 3 questions (choices shuffled: in this tab the answer would otherwise always sit in the same place), so no question comes back on every picture (Adam's piece 2 note, 12/24). The Types of
// Changes frame shows only as a hint (q.hintFrame: after a first wrong try, over the picture); the thumbnail waits (Adam's call 1).
// Wording is Claude's draft.
const EN_ANS = "The methane loses energy. The air gains heat and light.";
function genU2Energy() {
  const qs = [], fix = q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; return q; };
  const ev = pick(CH_EV.filter(e => e.k === "fire" && e.who !== "gas")), BARS4 = { hold: 4, again: [3, 4] };
  if (rng() < 0.5) {   // watch: read the bars; the kind of energy; a new fire: what gains the heat
    qs.push(tg(u1q(`Watch the bars as the new molecules form. Is the methane gaining energy or losing energy?`,
      [["Losing energy"], ["Gaining energy"]], "Losing energy", { "Gaining energy": "burngain" },
      { hint: "Watch the green bar, under FUEL (methane).", reason: "The methane is losing energy: its chemical potential energy bar goes down. The air around it gains that energy, as heat and light.",
        sim: { play: [3, 4] } }), 204, 1, "read the bars: methane gaining or losing", null));
    qs.push(tg(u1q(`What kind of energy is the methane losing?`, CH_ENERGY, "Chemical potential energy", {},
      { hintFrame: true, hint: "Look at the frame: what does the fuel lose when it burns? You can also read the label on the FUEL bar.",
        reason: "The methane loses chemical potential energy, the energy stored in the fuel. The air around it gains it, as heat and light.",
        sim: BARS4 }), 205, 1, "read the bars: kind of energy the methane loses", null));
    qs.push(tg(u1q(`${ev.e} ${ev.t} What gains the heat energy?`, [["The air around it"], [`The ${ev.who}`], ["Nothing: the energy disappears"]], "The air around it",
      { [`The ${ev.who}`]: "burngain" },
      { hintFrame: true, hint: `Look at the frame: FIRE. The ${ev.who} is the fuel. Which one loses energy, and which one gains it?`,
        reason: `The ${ev.who} is the fuel: it loses chemical potential energy. The air around it gains the heat and light, just like the methane's bars.`,
        sim: BARS4 }), 204, 2, "new fire: what gains the heat", null));
  } else {   // predict where the energy goes; read what the air gains; a new fire: the kind of energy it loses
    qs.push(tg(u1q(`The heat broke the molecules apart. Next, the atoms join up into new molecules.<br><b>Predict:</b> what happens to the energy?`,
      [[EN_ANS], ["The methane gains energy. The fire makes it hotter."], ["The energy is used up. It disappears in the fire."], ["Nothing changes. The energy stays in the methane."]],
      EN_ANS, { "The methane gains energy. The fire makes it hotter.": "burngain" },
      { cols: 2, hintFrame: true, hint: "Look at the frame: FIRE. What does the fuel lose? What does the air around it gain?",
        reason: "As the new molecules form, the methane loses its chemical potential energy. The air around it gains that energy, as heat and light. Energy doesn't disappear: it moves. Watch the bars.",
        sim: { hold: 2, predict: true, then: [3, 4] } }), 204, 2, "predict: where the energy goes", null));
    qs.push(tg(u1q(`Look at the bars under AROUND IT (the air). What kind of energy does the air gain?`,
      [["Heat energy and light energy"], ["Chemical potential energy"], ["Phase-change potential energy"]], "Heat energy and light energy", {},
      { hint: "Read the labels on the two bars under AROUND IT (the air).",
        reason: "The air gains heat energy and light energy. They come from the methane's chemical potential energy.",
        sim: BARS4 }), 205, 1, "read the bars: kind of energy the air gains", null));
    qs.push(tg(u1q(`${ev.e} ${ev.t} What kind of energy is the ${ev.who} losing?`, CH_ENERGY, "Chemical potential energy", {},
      { hintFrame: true, hint: `Look at the frame: FIRE. The ${ev.who} is the fuel. What does a fuel lose when it burns?`,
        reason: `The ${ev.who} is the fuel: it loses chemical potential energy, the energy stored in it. The air around it gains it, as heat and light.`,
        sim: BARS4 }), 205, 2, "new fire: kind of energy the fuel loses", null));
  }
  qs.forEach(fix);
  const prob = { questions: qs, flame: true, bars: true, energy: true, ev };
  prob.draw = svg => {
    if (!window.FlameSim) { text(svg, 450, 290, "The flame simulation didn't load.", { "text-anchor": "middle", "font-size": 24 }); return; }
    el("foreignObject", { x: 0, y: 0, width: W, height: H }, svg).appendChild(fsim().root);
    if (enFrameWant(prob)) drawEnFrame(svg);
  };
  return prob;
}
// The hint frame: over the whole picture, CHEMICAL → FIRE lit, with its ideas (the energy ideas marked)
const EN_FY = -118;   // the frame drawn higher than on tab 28's own pictures (no event card above it)
function drawEnFrame(svg) {
  el("rect", { x: 0, y: 0, width: W, height: H, fill: "#fff", opacity: 0.97 }, svg);
  const g = el("g", { "font-family": "Lexend, sans-serif", transform: `translate(0, ${EN_FY})` }, svg);
  drawChFrame(g, { top: "chem", sub: "fire", ideas: ["fire"], mark: "fire" });
}
const EN_FIRE = () => ({ x: CHG.fire.x - 10, y: CHG.fire.y + EN_FY - 10, w: CHG.fire.w + 20, h: CHG.fire.h + 20 + chMarkH("fire") + 2 * 19 + 30 });
function enFrameWant(prob) {
  let T = null; try { T = tour; } catch (e) { }
  if (T && T.steps[T.i]) return !!T.steps[T.i].frame;
  try { const q = st.prob === prob ? prob.questions[st.qi] : null; return !!(q && q.hintFrame && st.tries > 0 && !st.done); }
  catch (e) { return false; }   // the self-test draws pictures before st exists
}
function enFrameShow(prob) { const w = enFrameWant(prob); if (!!prob.frameOn !== w) { prob.frameOn = w; render(); } }   // from showFocus and a first wrong try
// ----- tabs 29 and 30: wax, and fossil fuels (piece 4, 2026-12-24; Adam's calls 13:24). Still pictures. Wording is Claude's, not yet seen by Adam.
// The wax picture is a piece of a chain (bonds run off both ends): a whole paraffin molecule is about 25 carbons long.
// Fossil fuels keep U2L7's simplifications (Adam, 11/04): coal counts as a hydrocarbon; all three make CO2 + H2O.
const WAX_PIC = { x0: 110, y: 270, s: 3.2, n: 6 }, WAX_CMP = { x0: 100, y: 395, s: 2.8, n: 6 }, WAX_BURN = { x0: 85, y: 150, s: 2.2, n: 4 }, WAX_CC = 25;   // carbon to carbon
const WB_O2 = [[345, 112], [435, 112], [525, 112], [345, 188], [435, 188], [525, 188]];
const WB_CO2 = [112, 247, 382, 517].map(x => [x, 365]), WB_H2O = [112, 247, 382, 517].map(x => [x, 455]);   // 4 CH2 + 6 O2 -> 4 CO2 + 4 H2O
function waxPts(w) {   // a piece of a wax chain: carbons in a row, a hydrogen above and below each
  const a = [], b = [];
  for (let i = 0; i < w.n; i++) { const x = w.x0 + i * WAX_CC * w.s, c = a.length;
    a.push({ e: "C", x, y: w.y }, { e: "H", x, y: w.y - 16 * w.s }, { e: "H", x, y: w.y + 16 * w.s });
    b.push([c, c + 1], [c, c + 2]); if (i) b.push([c - 3, c]); }
  return { a, b };
}
function drawWax(g, w) {
  const { a, b } = waxPts(w), ln = (x1, y1, x2, y2) => el("line", { x1, y1, x2, y2, stroke: "#3C3C3C", "stroke-width": 3 * w.s }, g);
  const xL = w.x0, xR = w.x0 + (w.n - 1) * WAX_CC * w.s;
  ln(xL - 13 * w.s, w.y, xL, w.y); ln(xR, w.y, xR + 13 * w.s, w.y);   // the chain carries on past both ends
  [xL - 20 * w.s, xR + 20 * w.s].forEach(x => text(g, x, w.y, "⋯", { "text-anchor": "middle", "dominant-baseline": "central", "font-size": 13 * w.s, "font-weight": 700, fill: "#495057" }));
  b.forEach(([i, j]) => ln(a[i].x, a[i].y, a[j].x, a[j].y));
  a.forEach(p => u2Atom(g, p.e, p.x, p.y, w.s));
}
const FUEL = { coal: { name: "Coal", ph: "Solid", say: "coal", look: "a black rock" },
  oil: { name: "Oil", ph: "Liquid", say: "oil", look: "a thick, dark liquid" },
  gas: { name: "Natural gas (methane)", ph: "Gas", say: "natural gas", look: "a gas that comes through pipes to a stove or burner" } };
const FUEL_NAMES = ["Coal", "Oil", "Natural gas (methane)"].map(n => [n]);
function drawFuel(g, k) {   // drawn around (450, 300); Claude's drawings
  if (k === "coal") {
    el("ellipse", { cx: 450, cy: 405, rx: 175, ry: 18, fill: "#DEE2E6" }, g);
    el("polygon", { points: "330,385 298,300 352,222 442,190 542,212 602,282 582,372 470,402", fill: "#212529", stroke: "#000", "stroke-width": 4, "stroke-linejoin": "round" }, g);
    el("polygon", { points: "352,222 442,190 462,300 298,300", fill: "#343A40" }, g);
    [[442, 190, 462, 300], [462, 300, 330, 385], [462, 300, 602, 282], [462, 300, 470, 402]].forEach(([x1, y1, x2, y2]) => el("line", { x1, y1, x2, y2, stroke: "#495057", "stroke-width": 3 }, g));
  } else if (k === "oil") {
    el("rect", { x: 372, y: 150, width: 156, height: 32, rx: 6, fill: "#868E96", stroke: "#495057", "stroke-width": 3 }, g);
    el("path", { d: "M 360 185 H 540 V 430 Q 540 462 508 462 H 392 Q 360 462 360 430 Z", fill: "#F1F3F5", stroke: "#74C0FC", "stroke-width": 5 }, g);
    el("path", { d: "M 364 268 H 536 V 430 Q 536 458 508 458 H 392 Q 364 458 364 430 Z", fill: "#3B2A1A" }, g);
    el("ellipse", { cx: 450, cy: 268, rx: 86, ry: 10, fill: "#5C4033" }, g);
    el("rect", { x: 376, y: 200, width: 10, height: 225, rx: 5, fill: "#fff", opacity: 0.45 }, g);
  } else {
    el("rect", { x: 90, y: 410, width: 336, height: 34, fill: "#ADB5BD", stroke: "#495057", "stroke-width": 3 }, g);
    el("rect", { x: 200, y: 380, width: 16, height: 32, fill: "#495057" }, g); el("rect", { x: 172, y: 372, width: 72, height: 14, rx: 7, fill: "#E03131" }, g);   // the gas valve
    el("rect", { x: 422, y: 330, width: 56, height: 114, fill: "#ADB5BD", stroke: "#495057", "stroke-width": 3 }, g);
    el("rect", { x: 400, y: 314, width: 100, height: 18, rx: 6, fill: "#495057" }, g);
    el("path", { d: "M 410 314 Q 398 228 450 148 Q 502 228 490 314 Z", fill: "#74C0FC" }, g);
    el("path", { d: "M 428 314 Q 424 258 450 208 Q 476 258 472 314 Z", fill: "#1971C2" }, g);
  }
}
function u2FuelSpec(prob) {   // the tutorial step's u2, else the question's (q.u2 = one picture, or [before the answer, after it])
  let T = null; try { T = tour; } catch (e) { }
  if (T && T.steps[T.i] && T.steps[T.i].u2) return T.steps[T.i].u2;
  let q = null, done = false; try { if (st.prob === prob) { q = prob.questions[st.qi]; done = st.done; } } catch (e) { }   // (st isn't defined yet while the self-test runs)
  const u = q && q.u2; return Array.isArray(u) ? u[done ? 1 : 0] : u || prob.pic;
}
function drawU2Fuel(svg, sp) {
  el("rect", { x: 0, y: 0, width: W, height: H, fill: "#F8F9FA" }, svg);
  if (sp.fuel) { drawFuel(svg, sp.fuel); if (sp.name) text(svg, 450, 530, FUEL[sp.fuel].name, { "text-anchor": "middle", "font-size": 34, "font-weight": 700 }); return; }
  if (!window.FlameSim) { text(svg, 450, 290, "The molecule pictures didn't load.", { "text-anchor": "middle", "font-size": 24 }); return; }
  const lab = (x, y, t, o) => text(svg, x, y, t, Object.assign({ "text-anchor": "middle", "font-size": 22, "font-weight": 600 }, o || {}));
  if (sp.wax) {
    drawWax(svg, WAX_PIC); u2Key(svg, 630, 140);
    lab(311, 410, "Part of one wax molecule", { "font-size": 30, "font-weight": 700 });
    lab(311, 448, "A whole one is about 25 carbon atoms long.", { "font-size": 21, "font-weight": 400 });
  } else if (sp.cmp) {
    u2Mol(svg, "CH4", 150, 170, 3.2); text(svg, 230, 180, "methane", { "font-size": 30, "font-weight": 700 });
    drawWax(svg, WAX_CMP); lab(275, 495, "part of a wax molecule", { "font-size": 28, "font-weight": 700 });
    u2Key(svg, 630, 140);
  } else if (sp.burn) {
    text(svg, 30, 58, "Before", { "font-size": 26, "font-weight": 700 });
    drawWax(svg, WAX_BURN); WB_O2.forEach(([x, y]) => u2Mol(svg, "O2", x, y, 2.2));
    lab(164, 225, "part of a wax molecule", { "font-size": 19 }); lab(435, 237, "oxygen", { "font-size": 19 });
    el("path", { d: "M 312 250 V 282", stroke: "#222", "stroke-width": 6 }, svg); el("path", { d: "M 312 300 L 299 278 L 325 278 Z", fill: "#222" }, svg);
    text(svg, 30, 330, "After", { "font-size": 26, "font-weight": 700 });
    if (sp.burn === "pre") {
      el("rect", { x: 40, y: 340, width: 560, height: 190, rx: 16, fill: "#E9ECEF", stroke: "#ADB5BD", "stroke-width": 3, "stroke-dasharray": "10 8" }, svg);
      lab(320, 462, "?", { "font-size": 90, "font-weight": 700, fill: "#868E96" });
    } else {
      WB_CO2.forEach(([x, y]) => u2Mol(svg, "CO2", x, y, 2.2)); WB_H2O.forEach(([x, y]) => u2Mol(svg, "H2O", x, y, 2.2));
      if (sp.names !== false) { lab(315, 413, "carbon dioxide", { "font-size": 19 }); lab(315, 512, "water vapor", { "font-size": 19 }); }
    }
    u2Key(svg, 630, 165);
  }
}
const WAX_MADE = ["Carbon and hydrogen", "Carbon dioxide and water", "Carbon, hydrogen and oxygen", "Only carbon"].map(c => [c]);
const WAX_NEW = ["Carbon dioxide and water vapor", "Carbon and hydrogen", "Wax vapor and carbon dioxide", "Wax vapor and oxygen"].map(c => [c]);
const WAX_NEW_IDEAS = { "Wax vapor and carbon dioxide": "phasefire", "Wax vapor and oxygen": "phasefire" };
const WAX_NEW_WHY = "Wax joins with oxygen. Its atoms join up into new molecules: carbon dioxide and water vapor, the same as methane.";
const u2Fix = q => { q.ideas = {}; q._ideas.forEach(([i, t]) => { if (i >= 0 && i !== q.answer) q.ideas[i] = t; }); delete q._ideas; return q; };
function genU2Wax() {   // two paths of 3, taking turns (Adam's piece 2 note: no question on every picture)
  const qs = [];
  if (rng() < 0.5) {   // what wax is made of; how it's like methane; predict what burning it makes
    qs.push(tg(u1q(`This is part of a wax molecule. Which atoms is wax made of?`, WAX_MADE, "Carbon and hydrogen", {},
      { cols: 2, hint: "Match each atom's color to the Atoms key. Carbon dioxide and water are molecules, not atoms.", reason: "Wax is made of carbon and hydrogen atoms, like methane. It has no oxygen in it.", u2: { wax: 1 } }), 206, 1, "wax: which atoms", null));
    qs.push(tg(u1q(`Here are methane and part of a wax molecule. How are they alike?`,
      [["Both are made of carbon and hydrogen"], ["Both have oxygen atoms in them"], ["Both are made of carbon dioxide"], ["Both are gases"]], "Both are made of carbon and hydrogen", {},
      { cols: 2, hint: "Use the Atoms key. Which atoms are in the methane? Which are in the wax?", reason: "Both are made of carbon and hydrogen atoms. A wax molecule is just much longer.", u2: { cmp: 1 } }), 206, 1, "wax like methane", null));
    qs.push(tg(u1q(`Wax burns: it joins with oxygen.<br><b>Predict:</b> what new molecules does it make?`, WAX_NEW, WAX_NEW[0][0], WAX_NEW_IDEAS,
      { cols: 2, hint: "Burning is a chemical change: the atoms join up into new kinds of molecules. Wax has carbon and hydrogen. The air adds oxygen.", reason: WAX_NEW_WHY,
        u2: [{ burn: "pre" }, { burn: "post" }] }), 206, 2, "predict: wax burns", null));
  } else {   // read what burning wax makes; where the carbon comes from; a candle: where the hydrogen goes
    qs.push(tg(u1q(`Wax burned with oxygen. Look at the After row. What new molecules did it make?`, WAX_NEW, WAX_NEW[0][0], WAX_NEW_IDEAS,
      { cols: 2, hint: "Use the Atoms key. Which atoms are in each molecule in the After row?", reason: WAX_NEW_WHY,
        u2: [{ burn: "post", names: false }, { burn: "post" }] }), 206, 1, "read: wax burns", null));
    qs.push(tg(u1q(`Where do the carbon atoms in the carbon dioxide come from?`, [["From the wax"], ["From the oxygen"], ["Nowhere: the fire makes new atoms"]], "From the wax",
      { "Nowhere: the fire makes new atoms": "newatoms" },
      { hint: "Look at the Before row. Which molecules have carbon atoms in them?", reason: "The carbon atoms come from the wax. The oxygen molecules have no carbon. Burning makes new molecules, not new atoms.",
        u2: { burn: "post" } }), 206, 1, "where the carbon comes from", null));
    qs.push(tg(u1q(`A candle burns in a room. Where do the hydrogen atoms from the wax end up?`,
      [["In water vapor in the air"], ["They disappear in the flame"], ["In carbon dioxide"], ["They stay in the candle"]], "In water vapor in the air",
      { "They disappear in the flame": "gone" },
      { cols: 2, hint: "When wax burns, it makes carbon dioxide and water vapor. Which one has hydrogen atoms in it?", reason: "The hydrogen atoms join with oxygen to make water vapor. It goes into the air. No atoms disappear.",
        u2: { wax: 1 } }), 206, 2, "candle: where the hydrogen goes", null));
  }
  qs.forEach(u2Fix);
  const prob = { questions: qs, u2fuel: true, pic: { wax: 1 } };
  prob.draw = svg => drawU2Fuel(svg, u2FuelSpec(prob));
  return prob;
}
function genU2Fuels() {   // one fossil fuel per picture; two paths of 3, taking turns
  const k = pick(Object.keys(FUEL)), F = FUEL[k], qs = [], LOOK = "Coal is a black rock. Oil is a thick, dark liquid. Natural gas comes through pipes to a stove or burner.";
  if (rng() < 0.5) {   // which fuel; which phase; which fuel is the other phase
    const o = FUEL[pick(Object.keys(FUEL).filter(x => x !== k))];
    qs.push(tg(u1q(`Which fossil fuel is this?`, FUEL_NAMES, F.name, {}, { hint: LOOK, reason: `It's ${F.say}: ${F.look}.`, u2: [{ fuel: k }, { fuel: k, name: true }] }), 210, 1, "which fuel: " + k, null));
    qs.push(tg(u1q(`${F.name} is a fossil fuel. Is it a solid, a liquid, or a gas?`, [["Solid"], ["Liquid"], ["Gas"]], F.ph, {},
      { ordered: true, hint: "A solid keeps its shape. A liquid takes the shape of its container. A gas spreads out.", reason: `${F.name} is a ${F.ph.toLowerCase()}: ${F.look}.`, u2: { fuel: k, name: true } }), 210, 1, "phase: " + k, null));
    qs.push(tg(u1q(`Which fossil fuel is a <b>${o.ph.toLowerCase()}</b>?`, FUEL_NAMES, o.name, {},
      { hint: LOOK, reason: `${o.name} is the ${o.ph.toLowerCase()}: ${o.look}.`, u2: { fuel: k, name: true } }), 210, 2, "which fuel is a " + o.ph.toLowerCase(), null));
  } else {   // which one is a fossil fuel; what fossil fuels are made of; what burning one makes
    qs.push(tg(u1q(`Which one is a fossil fuel?`, [[F.name], ["Wood"], ["Paper"]], F.name, {},
      { hint: "There are three fossil fuels: coal, oil and natural gas. Wood and paper burn too, but they aren't fossil fuels.", reason: `${F.name} is a fossil fuel. The three fossil fuels are coal, oil and natural gas.`, u2: { fuel: k } }), 210, 1, "which is a fossil fuel", null));
    qs.push(tg(u1q(`Fossil fuels are made of the same kinds of atoms as wax. Which atoms?`,
      [["Carbon and hydrogen"], ["Carbon dioxide and water"], ["Carbon, hydrogen and oxygen"], ["Only oxygen"]], "Carbon and hydrogen", {},
      { cols: 2, hint: "Wax and methane are made of the same two kinds of atoms. Carbon dioxide and water are molecules, not atoms.",
        reason: "Coal, oil and natural gas are made of carbon and hydrogen, like wax and methane.", u2: { fuel: k, name: true } }), 206, 2, "fossil fuels: which atoms", null));
    qs.push(tg(u1q(`When ${F.say} burns, what new molecules does it make?`,
      [["Carbon dioxide and water vapor"], ["Carbon and hydrogen"], ["Carbon dioxide and oxygen"], ["Methane and oxygen"]], "Carbon dioxide and water vapor", {},
      { cols: 2, hint: "It burns like wax and methane: it joins with oxygen, and the atoms join up into new molecules.",
        reason: `Like wax and methane, ${F.say} joins with oxygen and makes carbon dioxide and water vapor.`, u2: { fuel: k, name: true } }), 206, 2, "fuel burns: " + k, null));
  }
  qs.forEach(u2Fix);
  const prob = { questions: qs, u2fuel: true, pic: { fuel: k } };
  prob.draw = svg => drawU2Fuel(svg, u2FuelSpec(prob));
  return prob;
}
// My targets pictures for the Unit 2 targets with questions (Claude's choice: before -> after; methane; the new molecules with the flash)
const U2P = {
  203: svg => {
    [["CH4", 100], ["O2", 215], ["O2", 315]].forEach(([k, x]) => u2Mol(svg, k, x, 290, 2.2));
    el("path", { d: "M 392 290 H 470", stroke: "#222", "stroke-width": 7 }, svg); el("path", { d: "M 492 290 L 466 276 L 466 304 Z", fill: "#222" }, svg);
    [["CO2", 590], ["H2O", 715], ["H2O", 815]].forEach(([k, x]) => u2Mol(svg, k, x, 290, 2.2));
  },
  206: svg => u2Mol(svg, "CH4", 450, 290, 4.5),
  202: svg => drawChFrame(el("g", { "font-family": "Lexend, sans-serif" }, svg), {}),   // piece 3a (Claude's choice): the frame; an arrow out of a flame; the three kinds of energy
  204: svg => {
    el("path", { d: "M 420 470 Q 380 380 450 270 Q 520 380 480 470 Z", fill: "#FFA94D" }, svg);
    el("path", { d: "M 435 470 Q 420 410 450 350 Q 480 410 465 470 Z", fill: "#FFE066" }, svg);
    [-60, -20, 20, 60].forEach(a => { const r = a * Math.PI / 180, x1 = 450 + 110 * Math.sin(r), y1 = 360 - 110 * Math.cos(r), x2 = 450 + 220 * Math.sin(r), y2 = 360 - 220 * Math.cos(r);
      el("line", { x1, y1, x2, y2, stroke: "#E8590C", "stroke-width": 10, "stroke-linecap": "round" }, svg);
      const ux = Math.sin(r), uy = -Math.cos(r), px = -uy, py = ux;
      el("path", { d: `M ${x2 + ux * 22} ${y2 + uy * 22} L ${x2 + px * 16} ${y2 + py * 16} L ${x2 - px * 16} ${y2 - py * 16} Z`, fill: "#E8590C" }, svg); });
  },
  205: svg => { const g = el("g", { "font-family": "Lexend, sans-serif" }, svg);
    [["#f6e08a", "heat"], ["#a9d4f5", "phase-change"], ["#ffd8a8", "chemical"]].forEach(([c, w], i) => { const x = 90 + i * 250;
      el("rect", { x, y: 200, width: 220, height: 180, rx: 14, fill: c, stroke: "#343a40", "stroke-width": 3 }, g);
      text(g, x + 110, 300, w, { "text-anchor": "middle", "font-size": 30, "font-weight": 700 }); }); },
  209: svg => {   // a jar over a flame, and the oxygen molecule it runs out of
    el("rect", { x: 200, y: 470, width: 260, height: 18, rx: 6, fill: "#495057" }, svg);
    el("path", { d: "M 312 470 Q 296 420 330 370 Q 364 420 348 470 Z", fill: "#FFA94D" }, svg);
    el("path", { d: "M 320 470 Q 314 440 330 410 Q 346 440 340 470 Z", fill: "#FFE066" }, svg);
    el("path", { d: "M 225 470 V 250 Q 225 220 255 220 H 405 Q 435 220 435 250 V 470", fill: "rgba(165,216,255,0.25)", stroke: "#1C7ED6", "stroke-width": 7 }, svg);
    u2Mol(svg, "O2", 640, 330, 4);
  },
  208: svg => {
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; el("line", { x1: 450 + 150 * Math.cos(a), y1: 290 + 150 * Math.sin(a), x2: 450 + 200 * Math.cos(a), y2: 290 + 200 * Math.sin(a), stroke: "#F59F00", "stroke-width": 9, "stroke-linecap": "round" }, svg); }
    el("circle", { cx: 450, cy: 290, r: 135, fill: "#FFE066", opacity: 0.6 }, svg);
    u2Mol(svg, "CO2", 450, 240, 2.6); u2Mol(svg, "H2O", 390, 340, 2.6); u2Mol(svg, "H2O", 510, 340, 2.6);
  },
  210: svg => [["coal", 165], ["oil", 450], ["gas", 735]].forEach(([k, x]) => drawFuel(el("g", { transform: `translate(${x - 450 * 0.55}, ${300 - 300 * 0.55}) scale(0.55)` }, svg), k))   // piece 4: the three fossil fuels
};

// ---------- tabs ----------
// id = the lesson's permanent number (see the notes at the top). The order of this list is the order of the lessons.
const TABS = [
  { id: 6, label: "The three causes", st: "U3 p. 2", gen: genCauses,
    intro: "Three causes set the temperature at a place and time. When you compare two pictures, check cause 1 first, then cause 2." },
  { id: 7, label: "Rotation vs. revolution", st: "U3 p. 3", gen: genOrbit, opens: OPENS_1215,   // was "coming soon" (2026-11-30); on 2026-12-14
    intro: "Rotation = spinning around itself. Revolution = going around the Sun. The picture looks down on the North Pole." },
  { id: 0, label: "Directions", st: "Stations 1–3", gen: genDirections,
    intro: "Every city has a compass drawn on it. Use the city's compass, not the top of the screen. North always points toward the North Pole." },
  { id: 1, label: "One city", st: "Stations 4–6", gen: genOneCity,
    intro: "The Sun shines from one side. The dark side is night. The arrow shows which way Earth spins." },
  { id: 2, label: "Who's next?", st: "Stations 7–8", gen: genNext,
    intro: "The arrow shows which way Earth spins. Which city gets there first?" },
  { id: 3, label: "Two flashlights", st: "Stations 9–10", gen: genFlash,
    intro: "Two flashlights shine on the same grid paper. The colored shapes are where the light lands." },
  { id: 4, label: "Same latitude", st: "Stations 11–12", gen: genSameLat,
    intro: "All five cities are on the same latitude line (the dark line). Each city the Sun reaches gets its own beam of sunlight." },
  { id: 5, label: "Same longitude", st: "Stations 13–14", gen: genSameLon,
    intro: "All four cities are on the same longitude line (the dark line). Each city has its own beam. The boxes show the light on a small grid at each city." },
  { id: 8, label: "Sunlight adds heat", st: "U3 p. 2", gen: genHeat,
    intro: "Straight arrows down are sunlight coming in. Wavy arrows up are heat going out. More arrows = more energy." },
  { id: 9, label: "Equator, poles, hemispheres", st: "U3 p. 3", gen: genHemi, opens: OPENS_1215,   // 2026-12-14
    intro: "The gray rod is the globe's axle: its ends are the poles. The dashed line is the equator. Every city is on a numbered latitude line." },
  // Unit 1 review (2026-12-15): open to everyone from OPENS_U1, no chain; finishing one adds it to the daily review
  { id: 20, label: "Unit 1: Energy while heating and cooling", unit: 1, st: "Unit 1 review", gen: genU1Energy, opens: OPENS_U1,
    intro: "Heat goes in or out at the bottom. Predict first, then watch the step run." },
  { id: 21, label: "Unit 1: Name the change", unit: 1, st: "Unit 1 review", gen: genU1Name, opens: OPENS_U1,
    intro: "One step of heating or cooling is running. Its name is hidden: work it out from the molecules and the thermometer." },
  { id: 22, label: "Unit 1: Solid, liquid, gas", unit: 1, st: "Unit 1 review", gen: genU1States, opens: OPENS_U1,
    intro: "Water in a container with a plunger. We'll change the container's shape, or push the plunger. Predict first, then watch." },
  { id: 23, label: "Unit 1: The whole sequence", unit: 1, st: "Unit 1 review", gen: genU1Sequence, opens: OPENS_U1,
    intro: "Heating or cooling, one step at a time. The step's name is hidden. Predict what comes next, then watch it run." },
  // Unit 2 (2026-12-23): only where U2_SHOW (staging, the vault copy) until Adam OKs them (U2_ON)
  ...(U2_SHOW ? [
  { id: 24, label: "Unit 2: Atoms and molecules", unit: 2, st: "Unit 2 review", gen: genU2Atoms, opens: OPENS_U2,
    intro: "Each picture shows one molecule. Use the Atoms key to tell the atoms apart." },
  { id: 25, label: "Unit 2: One molecule burns", unit: 2, st: "Unit 2 review", gen: genU2Burn, opens: OPENS_U2,
    intro: "One methane molecule burns with oxygen. Predict first, then watch it happen." },
  { id: 26, label: "Unit 2: Put it out", unit: 2, st: "Unit 2 review", gen: genU2Out, opens: OPENS_U2,
    intro: "A fire needs fuel, oxygen and heat. The frame shows which one is missing. Predict first, then watch." },
  { id: 27, label: "Unit 2: Sort the change", unit: 2, st: "Unit 2 review", gen: genU2Sort, opens: OPENS_U2,
    intro: "Each picture is one change. Use your Types of Changes frame: what kind of change, and what happens to the energy?" },
  { id: 28, label: "Unit 2: Energy in the flame", unit: 2, st: "Unit 2 review", gen: genU2Energy, opens: OPENS_U2,
    intro: "One methane molecule burns. Watch the energy bars: what does the fuel lose, and what does the air around it gain?" },
  { id: 29, label: "Unit 2: Wax", unit: 2, st: "Unit 2 review", gen: genU2Wax, opens: OPENS_U2,
    intro: "Candle wax is made of molecules too. Use the Atoms key: what is wax made of, and what does it make when it burns?" },
  { id: 30, label: "Unit 2: Fossil fuels", unit: 2, st: "Unit 2 review", gen: genU2Fuels, opens: OPENS_U2,
    intro: "Coal, oil and natural gas are fossil fuels. Which one is it, and is it a solid, a liquid or a gas?" }] : [])
];

function finalize(p) { if (p && p.view) { p.view.cur = p.view.sc; p.draw = svg => drawGlobe(svg, spunScene(p.view.cur), spunPic(p.view.pic)); } return p; }
// The tutorial's "watch a day go by" turns Earth under the Sun: SPIN_H hours later, every city (and the grid lines and
// continents) has moved 15 degrees an hour; the camera and the Sun stay put. 0 = the picture as generated.
let SPIN_H = 0;
const spunScene = sc => SPIN_H ? Object.assign({}, sc, { lon0: sc.lon0 + 15 * SPIN_H }) : sc;
function spunPic(pic) {
  if (!SPIN_H) return pic;
  const d = 15 * SPIN_H, cs = pic.cities.map(c => { const n = Object.assign({}, c, { al: c.al + d });
    if (c.beam !== undefined) n.beam = sinAlt(n) > -0.001; return n; });
  return Object.assign({}, pic, { cities: cs, focus: pic.focus ? cs[pic.cities.indexOf(pic.focus)] : null,
    lonLine: pic.lonLine === undefined ? undefined : pic.lonLine + d, landShift: (pic.landShift || 0) + d });
}
function generate(tab, seed) {
  if (!TABS[tab] || !TABS[tab].gen) return null;   // a coming-soon lesson has no pictures
  for (let s = seed; s < seed + 50; s++) { rng = mulberry32(s * 7919 + TABS[tab].id * 1000003); const p = finalize(TABS[tab].gen()); if (p) { p.seed = s; if (p.view) p.view.pic.landShift = mod(s * 137.508, 360); return p; } }
  return null;
}

// ---------- saving (2026-11-27) ----------
// Inside the school Apps Script page (results/Code.gs, ?page=targets) the page is told who is signed in and saves to the
// teacher's Sheet, the same way the vocab page does. Opened from disk or the class site, it saves on this device only.
const CTX = window.VOCAB_CTX || {};
const ONLINE = !!(window.google && google.script && google.script.run);
const PRE = ONLINE && CTX.email ? CTX.email + ":" : "";   // two students sharing a Chromebook don't mix
const store = {
  get(k, d) { try { const v = localStorage.getItem(PRE + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(PRE + k, JSON.stringify(v)); } catch (e) { } }
};
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const TUNIT = "u3t", TKEY = "u3pp-targets-v1", SESSION_N = 10;

// ---------- target bands: Read it and Use it, each on its own (Adam, 2026-12-16) ----------
// Adam, 2026-12-16: "one headline band, weaker strand, both percentages underneath." Read it = question level 1 and Use it =
// level 2, until the U3 questions are re-tagged. Each strand gets its own %, band and checks; the target's band is the weaker
// strand's. Adam, 2026-12-15: bands Beginning / Developing / Proficient / Mastery; checks are 3 questions, all 3 right to
// pass; 2 of 3 stays Proficient and is checked again sooner. ~Claude's proposal, NOT confirmed by Adam: every number below.
// log: one entry per finished question: { d: day, lv: 1 or 2, ok: right on the first try, idea, two: 1 if it had 2 choices,
// ck: the check it was part of (the second the check started) }. Worked out by replaying the log, so nothing extra is saved.
//   % = right on the first try out of the strand's last S_WIN.
//   Developing = S_DEV of the last 6 right. Proficient = S_PRO of the last 6, right on 2 or more days (one more when 3 or more
//   of them had 2 choices). Once reached, it holds until the last 6 fall under S_DEV.
//   Checks: once both strands are Proficient, a check is due CK_FIRST school days later: CK_N questions on the target, at
//   least one of each strand. All right: the wait doubles (5, 10, 20, 40, no more than CK_CAP). 2 of 3: stays Proficient,
//   next check in 5 school days. 0 or 1 of 3: each strand with a miss drops out of Proficient and starts fresh (5 new right
//   answers on 2 days to get back).
//   Mastery = Proficient, with passed checks reaching MASTERY_SPAN school days past the day it got there (or its last 2 of 3).
// ⚠ results/Code.gs copies these rules (bands_, for the Targets tab and the homework grades): change both together.
const S_WIN = 6, S_DEV = 4, S_PRO = 5, CK_N = 3, CK_FIRST = 5, CK_CAP = 40, MASTERY_SPAN = 20;
const STRAND = { 1: "Read it", 2: "Use it" };
// Weekdays with no school in 2026-27 (lesson-dates.json, 2026-12-16), as day numbers. Waits count school days, so a break
// doesn't age anything. ⚠ results/Code.gs copies this list.
const NO_SCHOOL = new Set([20713,20714,20717,20734,20735,20738,20763,20768,20782,20783,20784,20808,20809,20810,20811,20812,20815,20816,20817,20818,20819,20836,20837,20857,20864,20865,20886,20899,20900,20901,20902,20903,20906,20907,20908,20909,20910,20913,20917,20930,20955,20962,20966,20969,20970,20979,20980,20983,20984,20985,20986,20987,20990,20991,20992,20993,20994,20997,20998,20999]);
const schoolDay = d => (d + 3) % 7 < 5 && !NO_SCHOOL.has(d);   // (d + 3) % 7: 0 = Monday (day 0 was a Thursday)
function schoolAfter(d, n) { while (n > 0) { d++; if (schoolDay(d)) n--; } return d; }   // the day n school days after d
function schoolBetween(a, b) { let n = 0; for (let d = a + 1; d <= b; d++) if (schoolDay(d)) n++; return n; }
function strandStats(log, n) {   // -> { right, of, pct } over the strand's last S_WIN first tries
  const w = (log || []).filter(a => a.lv === n).slice(-S_WIN), right = w.filter(a => a.ok).length;
  return { right, of: w.length, pct: w.length ? Math.round(100 * right / w.length) : null };
}
function sMeets(F) {   // -> 2 = Proficient's count on 2+ days, 1 = the count, all on one day, 0 = not yet
  const w = F.slice(-S_WIN), ok = w.filter(a => a.ok), need = S_PRO + (w.filter(a => a.two).length >= 3 ? 1 : 0);
  return ok.length < need ? 0 : new Set(ok.map(a => a.d)).size >= 2 ? 2 : 1;
}
// Replays a target's log -> { held: {1, 2}, almost: {1, 2}, ck: the check clock or null: { due, wait, from, passes, last } }
function tReplay(log) {
  const S = { 1: { held: false, F: [] }, 2: { held: false, F: [] } };
  let ck = null;
  const sync = d => { const both = S[1].held && S[2].held;
    if (both && !ck) ck = { due: schoolAfter(d, CK_FIRST), wait: CK_FIRST, from: d, passes: 0, last: null }; else if (!both) ck = null; };
  const practice = e => { const s = S[e.lv]; if (!s) return; s.F.push(e);
    const right = s.F.slice(-S_WIN).filter(a => a.ok).length;
    if (!s.held && sMeets(s.F) === 2) s.held = true; else if (s.held && right < S_DEV) s.held = false;
    sync(e.d); };
  for (let i = 0; i < log.length;) {
    const e = log[i];
    if (!e.ck) { practice(e); i++; continue; }
    let j = i; while (j < log.length && log[j].ck === e.ck) j++;
    const g = log.slice(i, j); i = j;
    if (g.length < CK_N || !ck) { g.forEach(practice); continue; }   // a check left part-way, or taken when none was due: practice
    const c = g.slice(0, CK_N), r = c.filter(a => a.ok).length, d = c[CK_N - 1].d;
    c.forEach(a => { if (S[a.lv]) S[a.lv].F.push(a); });
    if (r === CK_N) { ck.passes++; ck.last = d; ck.wait = Math.min(CK_CAP, ck.wait * 2); ck.due = schoolAfter(d, ck.wait); }
    else if (r === CK_N - 1) Object.assign(ck, { wait: CK_FIRST, due: schoolAfter(d, CK_FIRST), from: d, passes: 0, last: null });
    else { [1, 2].forEach(n => { if (c.some(a => a.lv === n && !a.ok)) S[n] = { held: false, F: [] }; }); sync(d); }
    g.slice(CK_N).forEach(practice);
  }
  return { held: { 1: S[1].held, 2: S[2].held }, almost: { 1: !S[1].held && sMeets(S[1].F) === 1, 2: !S[2].held && sMeets(S[2].F) === 1 }, ck };
}
// Everything the page shows about a target on day `day`: per strand { band 1-4, right, of, pct, almost }, the headline band
// (the weaker strand), whether a check is due, and the next check's day.
function tInfo(log, day) {
  log = log || []; const R = tReplay(log);
  const mastery = !!(R.ck && R.ck.last !== null && schoolBetween(R.ck.from, R.ck.last) >= MASTERY_SPAN);
  const st = {}; [1, 2].forEach(n => { const x = strandStats(log, n);
    st[n] = Object.assign(x, { band: R.held[n] ? (mastery ? 4 : 3) : x.right >= S_DEV ? 2 : 1, almost: R.almost[n] }); });
  return { s: st, band: Math.min(st[1].band, st[2].band), tried: log.length > 0, due: !!(R.ck && day >= R.ck.due), next: R.ck ? R.ck.due : null, ck: R.ck };
}
const tBand = (log, day) => tInfo(log, day).band;
const tLastOk = log => log.reduce((m, a) => a.ok && a.d > m ? a.d : m, -1);
// "Watch out for": the same idea picked on 2 or more of the last 10 questions on this target.
function tIdeaCounts(log) { const n = {}; log.slice(-10).forEach(a => { if (a.idea) n[a.idea] = (n[a.idea] || 0) + 1; }); return n; }
function tWatch(log) { const n = tIdeaCounts(log); let best = null; Object.keys(n).forEach(k => { if (n[k] >= 2 && (!best || n[k] > n[best])) best = k; }); return best; }

// ---------- what students see: the self-evaluation rubric's words (Adam, 2026-11-29) ----------
// Bands 1-4 = Beginning, Developing, Proficient, Mastery (Beginning also before anything is right). Since the strand split
// (2026-12-16) the site shows all four bands; SITE_MAX (Developing as the site's top) is gone.
const RUBRIC = [null, "Beginning", "Developing", "Proficient", "Mastery"];
const rubricOf = b => RUBRIC[Math.max(1, Math.min(4, Math.floor(b)))];
// Self-rating choices, in the students' words. ~Claude's draft wording, for Adam to edit.
const RATE_SAY = [null, "I'm not sure yet.", "I can pick the right answer.", "I can explain why.", "I could teach this to someone."];   // Adam, 2026-11-29
// After a review: the student's rating r (1-4) next to the band the site sees now (b).
function rateMsg(r, b) {
  const s = Math.max(1, Math.min(4, Math.floor(b)));
  if (r === s) return { cls: "match", text: "✓ Matches!" };
  if (r < s) return { cls: "low", text: "You're doing better than you think." };
  return { cls: "high", text: s === 1 ? `The site isn't seeing Developing yet. Next: get ${S_DEV} of your last ${S_WIN} right on both Read it and Use it.`
    : s === 3 ? "The site isn't seeing Mastery yet. Mastery comes from passing your checks over a few weeks." : `The site isn't seeing ${RUBRIC[s + 1]} yet. Keep practicing.` };
}

// ---------- daily review: homework (Adam, 2026-11-29) ----------
// Mixed questions from the lessons the student has finished, weighted toward their weakest targets. Always 10 questions.
// Goal: 5 days a week (Monday to Sunday), or 3 once every target they've unlocked is Proficient (goalReady). Adam, 2026-11-29:
// "even if students are proficient in all unlocked LTs, they still must be doing the review deck at least 3 times a week (if
// they're not mastered, then it's 5x)".
const RV_N = 10, RV_GOAL_HI = 5, RV_GOAL_LO = 3;
// Vocab is the second homework track (Adam, 2026-11-29): "as/if not more frequent" than the practice questions, so 5 days
// every week, no drop. The vocab page (vocab-app.js) keeps, per unit, `days` (a finished Practice session) and `sum`
// (met / remember / use / total words); Home reads them from the Sheet copy and this device's copy, the newer one.
const VOCAB_GOAL = 5, VUNIT = "u3";
let VS = {};   // vocab progress by unit key
function vocabLoad(r) {
  const srv = (r && r.units) || {}, keys = new Set(Object.keys(srv).filter(k => /^u\d+$/.test(k)));
  keys.add(VUNIT);
  keys.forEach(k => {
    let a = null; try { a = JSON.parse(srv[k]); } catch (e) { }
    const b = store.get("vocab-" + k + "-v1", null);
    VS[k] = a && (!b || (a.updated || 0) > (b.updated || 0)) ? a : b;
  });
}
const vocabDays = vs => [...new Set(Object.values(vs || {}).flatMap(u => (u && Array.isArray(u.days)) ? u.days : []))];
const weekStart = d => d - (d + 3) % 7;   // day 0 (1 Jan 1970) was a Thursday, so this is that week's Monday (Code.gs counts the same way)
const weekDays = (rd, day) => { const w0 = weekStart(day); return [0, 1, 2, 3, 4, 5, 6].map(i => (rd || []).includes(w0 + i)); };
function unlockedTargets(met) { const tt = tabTargets(); return [...new Set(met.flatMap(i => tt[i] || []))].sort((a, b) => a - b); }
// The 3-day goal (Adam, 2026-12-01; restated for the bands 2026-12-16, ~Claude's proposal, not confirmed): a target counts
// once its band (the weaker strand) is Proficient or better and no check is due. ⚠ results/Code.gs copies this rule for the
// homework grades: change both together.
const GOAL_SAY = `Get every target you've unlocked to Proficient on both Read it and Use it, and take your checks when they're due.`;
// Keeps the last LOG_KEEP answers at each question level, in order, so lots of one level can't push out the other (2026-12-01).
// Check answers stay for CK_KEEP days whatever the count: the bands replay them (2026-12-16).
const LOG_KEEP = 40, CK_KEEP = 200;
function trimLog(log) { const left = {}, end = log.length ? log[log.length - 1].d : 0;
  return log.slice().reverse().filter(a => (a.ck && a.d > end - CK_KEEP) || (left[a.lv] = (left[a.lv] || 0) + 1) <= LOG_KEEP).reverse(); }
function goalReady(Tt, k, day) { const x = tInfo(Tt[k] && Tt[k].log, day); return x.band >= 3 && !x.due; }
function reviewGoal(Tt, met, day) {
  const ks = unlockedTargets(met);
  return ks.length && ks.every(k => goalReady(Tt || {}, k, day)) ? RV_GOAL_LO : RV_GOAL_HI;
}
// ---------- lessons: each tab is a lesson (Adam, 2026-11-29) ----------
// A lesson = the tab's picture tour (the tutorial), then LESSON_PICS practice pictures; right or wrong, that finishes it.
// Finishing lesson i unlocks lesson i+1 and adds its questions to the daily review. Lessons can be redone any time, and
// their answers count toward the targets. met: { lesson id: day first finished } (a 1 from before 2026-11-29 counts as finished).
// Everywhere else in the code a lesson is its place in TABS (0 = Lesson 1); only what's saved uses the id.
const LESSON_PICS = 3;
const idAt = i => TABS[i].id, placeOf = id => TABS.findIndex(t => t.id === id);
const live = i => !!TABS[i] && !TABS[i].soon && gateOpen(TABS[i]);   // a real lesson, not a coming-soon placeholder, and open by now (opens)
function stepLive(i, d) { for (i += d; i >= 0 && i < TABS.length; i += d) if (live(i)) return i; return null; }   // the next (d = 1) or previous (-1) real lesson
const lessonDone = (met, i) => !!(met && live(i) && met[idAt(i)]);
// Open: the first lesson, the one after a finished lesson (skipping coming-soon ones), and any lesson already finished,
// started (ls) or open at an earlier save (op: lesson ids), so adding a lesson never locks a student out (2026-11-30).
let LPX = null;   // the student's marked lab practical (corrections)
const lessonOpen = (met, i, key, ls, op) => live(i) && (!!key || !!TABS[i].opens || stepLive(i, -1) === null || lessonDone(met, stepLive(i, -1)) ||
  lessonDone(met, i) || !!(ls && ls[idAt(i)]) || (Array.isArray(op) && op.includes(idAt(i))));
const openIds = (met, ls, op) => [...new Set((Array.isArray(op) ? op : []).concat(TABS.filter((t, i) => lessonOpen(met, i, false, ls, op)).map(t => t.id)))];
const metPlaces = met => TABS.map((t, i) => i).filter(i => lessonDone(met, i));
// The daily review opens once this lesson is finished: Two flashlights (Adam, 2026-11-29, when it was Lesson 4). It stayed
// with that lesson when lessons were added before it, so it's now Lesson 6, with 5 open lessons to do (Adam, 2026-11-30).
// Moved to Same longitude, now Lesson 8 (Adam, 2026-12-04: "don't force a daily review after lesson 6, make them finish lesson 8 first").
// ⚠ results/Code.gs copies this as REVIEW_LESSON: change both together.
const REVIEW_OPENS_AFTER_ID = 5;
const REVIEW_AFTER = placeOf(REVIEW_OPENS_AFTER_ID) + 1;   // that lesson's number, for what students read
const REVIEW_NEEDS = TABS.filter((t, i) => live(i) && i < REVIEW_AFTER).length;   // open lessons up to and including it
const reviewOpen = (met, key) => !!key || lessonDone(met, placeOf(REVIEW_OPENS_AFTER_ID));   // by id, so a lesson added before it can't move it
// Once the review opens, the first review comes before the lessons after it (Adam, 2026-12-01). A push, not a lock.
const reviewIsNext = (met, rd, key) => !key && reviewOpen(met, key) && !(rd || []).length;
// The site intro: a Home tour on a student's first visit (Adam, 2026-11-29). el = the part of Home it points at.
const INTRO = [
  { el: "topnav", title: "Welcome!", text: "This is your Earth Science practice site. The buttons at the top take you anywhere: 🏠 Home, your Daily review, and Vocab words." },
  { el: "lessonsBox", title: "Lessons", text: `Do the lessons in order. Skip any that say "Coming soon." Each one is a short tutorial, then ${LESSON_PICS} practice pictures. Finishing a lesson unlocks the next one. You can redo any lesson, any time.` },
  { el: "hw", title: "Your homework", text: `Your homework has two parts. Vocab words: 10 questions a day, ${VOCAB_GOAL} days a week. The daily review: 10 questions a day, ${RV_GOAL_HI} days a week, and it opens after Lesson ${REVIEW_AFTER}: ${TABS[REVIEW_AFTER - 1].label}. This box shows the days you've done each one.` },
  { el: "targets", title: "My targets", text: `These are your targets, each with a picture of what it's about. The box at the top tells you what to practice next. Tap a unit to see its targets. Each target has two kinds of questions: Read it and Use it. The numbers show how many of your last ${S_WIN} you got right on the first try. Your band (Beginning, Developing, Proficient, Mastery) comes from the weaker part. Once a target is Proficient, a short check comes up every few weeks: get all ${CK_N} right to keep it. Tap a target to practice just that kind of question. To do your review only ${RV_GOAL_LO} days a week, get every target you've unlocked to Proficient.` },
  { el: null, title: "Ready?", text: () => vocabFirst()
    ? `First, do one vocab practice: click Practice and finish all 10 questions. Then click "Go to Lesson 1" and do Lessons 1 to ${REVIEW_AFTER} in order. Skip any that say "Coming soon." After Lesson ${REVIEW_AFTER}, start your daily review.`
    : `Do Lessons 1 to ${REVIEW_AFTER} in order. Skip any that say "Coming soon." After Lesson ${REVIEW_AFTER}, start your daily review.` }
];
const unlocksIn = k => tabTargets().findIndex(a => a.includes(String(k)));   // the first lesson that asks about target k
let TAB_TARGETS = null, TAB_BOXES = null;   // which targets, and which "target|level" boxes, each tab asks about, from a few sample pictures
function tabTargets() {
  if (!TAB_TARGETS) {
    TAB_BOXES = TABS.map(() => new Set());
    TAB_TARGETS = TABS.map((t, i) => { const s = new Set(); if (t.soon) return [];
      for (let k = 1; k <= 12; k++) { const p = generate(i, k); if (p) p.questions.forEach(q => { s.add(String(q.target)); TAB_BOXES[i].add(q.target + "|" + q.level); }); } return [...s]; });
  }
  return TAB_TARGETS;
}
function tabBoxes() { tabTargets(); return TAB_BOXES; }
// How much a target's Read it (n = 1) or Use it (n = 2) questions need practice, 0 to 1 (Adam, 2026-12-01: more weight to what
// students are doing worse on). Proficient or better = 0; otherwise the fewer right out of the last 6 (not tried = none right),
// the more, and never under 0.3.
function boxNeed(Tt, k, n, day) {
  const x = tInfo((Tt[k] && Tt[k].log) || [], day).s[n];
  return x.band >= 3 ? 0 : Math.max(0.3, 1 - x.right / S_WIN);
}
// Picks what to practice (weight 0.5 + 2 x its need, so up to 5 times as often), then a finished lesson that asks it.
function pickBox(met, Tt, day, last, rand) {   // -> { tab, k, n }
  const bx = tabBoxes(); let cand = met.filter(i => i !== last); if (!cand.length) cand = met;   // no lesson twice in a row
  const boxes = [...new Set(cand.flatMap(i => [...bx[i]]))].map(id => id.split("|")).map(([k, n]) => ({ k, n: +n, w: 0.5 + 2 * boxNeed(Tt, k, +n, day) }));
  let x = rand() * boxes.reduce((t, b) => t + b.w, 0), hit = boxes[boxes.length - 1];
  for (const b of boxes) { x -= b.w; if (x <= 0) { hit = b; break; } }
  const tabs = cand.filter(i => bx[i].has(hit.k + "|" + hit.n));
  return { tab: tabs[Math.floor(rand() * tabs.length)], k: hit.k, n: hit.n };
}
function planReview(met, Tt, day, need, rand, last) {   // pictures until they hold at least `need` questions
  const out = []; let n = 0, tries = 0;
  while (n < need && out.length < 20 && tries++ < 60) {
    const b = pickBox(met, Tt, day, last, rand); let p = null;
    for (let i = 0; i < 12; i++) {   // some lessons only ask it on some pictures
      const q = generate(b.tab, Math.floor(rand() * 1e6) + 1);
      if (q) { p = q; if (q.questions.some(a => String(a.target) === b.k && a.level === b.n)) break; }
    }
    if (!p) continue;
    p.tab = b.tab; out.push(p); n += p.questions.length; last = b.tab;
  }
  return out;
}

// The lab practical's questions, for corrections (see "lab practical corrections" below; here so the self-test can check them).
const LP_ST = [null, "Directions", "One city under the Sun", "Who's next?", "Two flashlights", "Same latitude", "Same longitude",
  "Directions", "One city under the Sun", "Who's next?", "Two flashlights", "Directions", "Same latitude", "One city under the Sun", "Same longitude"];
const DIR_K = /^direction between cities$/, SUN_K = /^Sun direction$/, OC_T = /^time of day, one city$/, LON_T = /^same longitude: time of day$/;
const LP_QS = [null,
  [1, 0, DIR_K, "From city C, which direction is city D?"], [1, 0, DIR_K, "From city A, which direction is city C?"],
  [1, 0, DIR_K, "From city B, which direction is city C?"],
  [2, 1, SUN_K, "From the city on this globe, which direction is the Sun?"], [2, 1, OC_T, "What time of day is it in the city on this globe?"],
  [3, 2, /^who's next: sunset next$/, "After city C, which city will see sunset next?"], [3, 2, /^who's next: sunrise next$/, "After city E, which city will see sunrise next?"],
  [4, 3, /^two flashlights: /, "Which flashlight spreads its light over more squares?"],
  [4, 3, /^NYC time for /, "In NYC, when is sunlight most like flashlight 2's light? Circle one or two."],
  [5, 4, /^same latitude: which city is afternoon$/, "Which city is in the afternoon?"],
  [5, 4, /^same latitude: (mostDirect|mostEnergy|least)$/, "Which city has the most direct sunlight?"],
  [5, 4, SUN_K, "From city D, which direction is the Sun?"],
  [6, 5, LON_T, "What time of day is it at 30°N?"], [6, 5, SUN_K, "From 60°N, which direction is the Sun?"],
  [6, 5, /^same longitude: (most|least)Energy$/, "Which spot gets the most energy on each square?"],
  [7, 0, DIR_K, "From city C, which direction is city A?"], [7, 0, DIR_K, "From city A, which direction is city B?"],
  [7, 0, DIR_K, "From city B, which direction is city C?"],
  [8, 1, SUN_K, "From the city on this globe, which direction is the Sun?"], [8, 1, OC_T, "What time of day is it in the city on this globe?"],
  [9, 4, /^same latitude: which city is morning$/, "Which city is in the morning?"], [9, 2, /^who's next: sunrise next$/, "After city A, which city will see sunrise next?"],
  [10, 3, /^two flashlights: /, "Which flashlight puts more energy on each square?"],
  [10, 3, /^NYC time for /, "In NYC, when is sunlight most like flashlight 1's light? Circle one or two."],
  [11, 0, DIR_K, "From city B, which direction is city A?"], [11, 0, DIR_K, "From city A, which direction is city D?"],
  [11, 0, DIR_K, "From city B, which direction is city C?"],
  [12, 4, /^same latitude: which city is afternoon$/, "Which city is in the afternoon?"],
  [12, 4, /^same latitude: (mostDirect|mostEnergy|least)$/, "Which city has the most direct sunlight?"],
  [12, 4, SUN_K, "From city E, which direction is the Sun?"],
  [13, 1, SUN_K, "From the city on this globe, which direction is the Sun?"], [13, 1, OC_T, "What time of day is it in the city on this globe?"],
  [14, 5, LON_T, "What time of day is it at 60°N?"], [14, 5, SUN_K, "From 30°N, which direction is the Sun?"],
  [14, 5, /^same longitude: (most|least)Direct$/, "Which spot has the most direct sunlight?"]];
// Each practical question's target (= results/Code.gs LP_TARGET): T4 11 questions, T5 9, T8 7, T9 8.
const LP_TARGET = [5, 5, 5, 8, 4, 4, 4, 9, 9, 4, 9, 8, 4, 8, 9, 5, 5, 5, 8, 4, 4, 4, 9, 9, 5, 5, 5, 4, 9, 8, 8, 4, 4, 8, 9];
// ---------- self-test: ?selftest=1 ----------
const params = new URLSearchParams(ONLINE ? CTX.params || "" : location.search);
if (params.get("selftest")) {
  let out = "", tbad = 0;
  const twice = TABS.map(t => t.id).filter((id, i, a) => a.indexOf(id) !== i);   // checked first: the other checks need every lesson's id, each used once
  const gone = [6, 7, 0, 1, 2, 3, 4, 5, 8, 9].filter(id => placeOf(id) < 0);
  if (twice.length || gone.length) { document.body.innerHTML = "<pre id='st'></pre>"; document.getElementById("st").textContent = `targets checks: 1 broken · level rules: not run\n   ✗ ${twice.length ? "two lessons use the same id: " + twice : "a lesson id students may have saved is gone: " + gone}`; document.title = "selftest done"; return; }
  // independent checks for the tags: the nearest of the 8 screen directions, by dot product
  const near8 = v => { const m = Math.hypot(v[0], v[1]) || 1; let best = null, bd = -2;
    ["E", "NE", "N", "NW", "W", "SW", "S", "SE"].forEach((k, i) => { const a = i * 45 * rad, d = (v[0] * Math.cos(a) - v[1] * Math.sin(a)) / m; if (d > bd) { bd = d; best = k; } }); return best; };
  const swapEW = d => d.replace(/[EW]/g, x => x === "E" ? "W" : "E");
  // The three causes: read the answer off the finished drawing, not off the code that made it.
  const sunSum = (g, f) => [...g.querySelectorAll(f)], num = (e, k) => +e.getAttribute(k);
  function readCard(g) {
    const sun = sunSum(g, "circle").find(e => num(e, "r") === 24), sq = sunSum(g, "rect[data-lit]"), lit = sq.filter(e => e.getAttribute("data-lit") === "1");
    const rays = sunSum(g, "line").map(e => { const dx = num(e, "x2") - num(e, "x1"), dy = num(e, "y2") - num(e, "y1"), m = Math.hypot(dx, dy); return { x: num(e, "x2"), y: num(e, "y2"), u: [dx / m, dy / m] }; });
    return { sun, sq, lit, rays, fills: [...new Set(lit.map(e => e.getAttribute("fill")))] };
  }
  function causeCheck(p, q, done, no) {
    const svg = document.createElementNS(SVGNS, "svg"); p.shown = { q, done }; p.draw(svg); p.shown = null;
    if (/NaN|Infinity|undefined/.test(svg.innerHTML)) no("a broken drawing");
    const words = [...svg.querySelectorAll("text")].map(t => t.textContent), ch = q.choices.map(c => c[0]);
    const real = ["Is the Sun up?", "How direct is the sunlight?", "How long is the Sun up?"];   // word for word from U3 p. 3
    if (new Set(ch).size !== ch.length) no("the same choice twice");
    if (Object.keys(q.ideas).length) no("a wrong-idea tag (Code.gs doesn't know any for target 1)");
    if (("T1 L" + q.level + " " + q.kind).length > 60) no("too long for the Sheet");
    if (q.level === 1) {
      const gone = real.filter(r => !words.includes(r));
      if (done ? gone.length : gone.length !== 1 || gone[0] !== ch[q.answer]) no("the missing cause isn't the answer, or isn't filled in after");
      if (ch.length !== 4 || ch.filter(c => real.includes(c)).length !== 1) no("Level 1 needs exactly one real cause in the choices");
      const subs = ["Rotation: day and night", "Angle of sunlight:", "Hours of daylight (Unit 4)"];
      if (!done && words.includes(subs[real.indexOf(ch[q.answer])])) no("the caption gives the answer away");
    } else {
      if (ch.length !== 2 || ch.some(c => /How long/.test(c))) no("Level 2 asks about causes 1 and 2 only");
      const place = [...svg.querySelectorAll("g[data-sky]")].map(g => sunSum(g, "text[data-place]").map(t => t.textContent).join("|"));
      if (place.length !== 2 || place.some(t => t !== "Near the equator")) no("both pictures need the same place label");
      const [a, b] = [...svg.querySelectorAll("g[data-sky]")].map(readCard);
      const d1 = !!a.sun !== !!b.sun, d2 = !!a.sun && !!b.sun && a.lit.length !== b.lit.length;
      if (d1 === d2 || (d1 ? 0 : 1) !== q.answer) no("not exactly one cause different, or the wrong answer");
      for (const c of [a, b]) {
        if (!c.sun) { if (c.sq.length || c.rays.length) no("a night picture shows sunlight or squares"); continue; }
        const n = c.lit.length, want = n === 2 ? "#F28C28" : n === 4 ? "#FDE3C8" : null;
        if (!want || c.fills.length !== 1 || c.fills[0] !== want) no("not 2 bright or 4 pale squares");
        const u = c.rays[0].u, off = c.rays.map(r => -r.x * u[1] + r.y * u[0]).sort((x, y) => x - y);
        if (c.rays.length !== 3 || c.rays.some(r => Math.abs(r.u[0] - u[0]) + Math.abs(r.u[1] - u[1]) > 1e-6)) no("the beams aren't 3 parallel arrows");
        if (Math.abs(36 * 2 / Math.abs(u[1]) - 36 * n) > 0.5) no("the squares don't match the angle");
        const mid = c.lit.reduce((t, e) => t + num(e, "x") + 18, 0) / n;
        c.dist = Math.hypot(num(c.sun, "cx") - mid, num(c.sun, "cy") - num(c.lit[0], "y")); c.gap = off[1] - off[0];
      }
      if (d2 && (Math.abs(a.dist - b.dist) > 0.5 || Math.abs(a.gap - b.gap) > 0.5)) no("the Suns aren't equally far, or the beams aren't equally wide");
      if (!done && words.join("|") !== "A|Near the equator|B|Near the equator") no("words on the pictures before the answer");
    }
  }
  // Sunlight adds heat: the same model solved with exact math (the page adds it up in small steps), and everything else read
  // off the finished drawing. By day, temperature' = sin(w(t - 6)) - r * temperature; by night it only falls.
  const hR = 0.15, hW = Math.PI / 12, hP = t => (hR * Math.sin(hW * (t - 6)) - hW * Math.cos(hW * (t - 6))) / (hR * hR + hW * hW), hE = Math.exp(-12 * hR);
  const hT6 = hE * (hP(18) - hP(6) * hE) / (1 - hE * hE);
  function trueHeat(hour) {   // -> in, out, the arrows for each, and which way it's going
    const t = hour % 24, day = t >= 6 && t <= 18, i = day ? Math.max(0, Math.sin(hW * (t - 6))) : 0;
    const temp = day ? hP(t) + (hT6 - hP(6)) * Math.exp(-hR * (t - 6)) : (hP(18) + (hT6 - hP(6)) * hE) * Math.exp(-hR * (t > 18 ? t - 18 : t + 6));
    const n = x => Math.floor(x * 5 + 0.5 + 1e-7), o = hR * temp, nIn = n(i), nOut = Math.max(1, n(o));
    return { i, o, nIn, nOut, way: nIn === nOut || (nIn > nOut) !== (i > o) ? null : i > o ? "warming" : "cooling" };
  }
  function readGround(g, no) {   // count the arrows by their shape and direction
    const kids = sunSum(g, "line"), cut = kids.filter(e => e.getAttribute("stroke-dasharray")), rays = kids.filter(e => !e.getAttribute("stroke-dasharray"));
    const waves = sunSum(g, "path").filter(e => /Q/.test(e.getAttribute("d"))), soil = sunSum(g, "path").find(e => e.getAttribute("fill") === "#7A5230");
    const heads = sunSum(g, "polygon").map(e => e.getAttribute("points").split(" ").map(c => c.split(",").map(Number)));
    const words = sunSum(g, "text").map(e => e.textContent).join("|");
    if (cut.length !== 1 || !soil || words !== "ground|Sunlight IN|Heat OUT") { no("a ground picture is missing its line, ground or labels"); return { in: -1, out: -1 }; }
    const mid = num(cut[0], "x1"), gy = +/M[\d.-]+,([\d.-]+)/.exec(soil.getAttribute("d"))[1], box = num(sunSum(g, "rect")[0], "x"), wide = num(sunSum(g, "rect")[0], "width");
    const headAt = x => heads.filter(h => Math.abs(h[0][0] - x) < 0.01);
    for (const r of rays) { const x = num(r, "x1"), h = headAt(x);
      if (num(r, "x2") !== x || num(r, "y2") <= num(r, "y1") || x > mid || x < box || r.getAttribute("stroke") !== "#F28C28") no("a sunlight arrow isn't straight down, orange and on the IN side");
      if (h.length !== 1 || h[0][0][1] <= gy || h[0].slice(1).some(c => c[1] >= h[0][0][1])) no("a sunlight arrow doesn't point into the ground"); }
    const xs = [rays.map(r => num(r, "x1")), []];
    for (const w of waves) { const d = w.getAttribute("d"), n = (d.match(/-?[\d.]+/g) || []).map(Number), x = n[0], h = headAt(x), q = []; for (let i = 2; i < n.length; i += 4) q.push(n[i] - x);
      xs[1].push(x);
      if (x < mid || x > box + wide || w.getAttribute("stroke") !== "#D7263D" || Math.min(...q) > -8 || Math.max(...q) < 8) no("a heat arrow isn't wavy, red and on the OUT side");
      if (n[1] > gy + 0.5 || n[n.length - 1] >= n[1] || h.length !== 1 || h[0][0][1] >= n[n.length - 1] || h[0].slice(1).some(c => c[1] <= h[0][0][1])) no("a heat arrow doesn't go up from the ground"); }
    if (heads.length !== rays.length + waves.length) no("an arrowhead without an arrow");
    xs.forEach(a => a.sort((p, q) => p - q).forEach((x, i) => { if (i && (x - a[i - 1] < 28 || Math.abs(x - a[i - 1] - (a[1] - a[0])) > 0.01)) no("the arrows are too close together or unevenly spaced"); }));
    return { in: rays.length, out: waves.length, x: box + wide / 2 };
  }
  const noTriple2 = a => a.every((x, i) => i < 2 || x !== a[i - 1] || x !== a[i - 2]);
  const hourOf = w => w === "noon" ? 12 : w === "midnight" ? 24 : (m => m ? (+m[1] % 12) + (m[2] ? +m[2] / 60 : 0) + (m[3] === "PM" ? 12 : 0) : NaN)(/^(\d+)(?::(\d\d))? (AM|PM)$/.exec(w));
  function skyCheck(sky, t, no) {   // the Sun in this sky, checked with a separate camera fitted to its compass dots
    const all = sunSum(sky, "circle"), red = all.find(e => num(e, "r") === 7 && e.getAttribute("fill") === "#d7263d"), dots = all.filter(e => num(e, "r") === 3), sun = all.filter(e => num(e, "r") === 15);
    const marked = sunSum(sky, "text").some(e => e.textContent === "straight overhead"), top = sky.querySelector("circle.overhead"), up = t % 24 >= 6 && t % 24 <= 18;
    if (sun.length !== (up ? 1 : 0) || /below the horizon/.test(sky.textContent) === up || marked !== up || !!top !== up) return no("the sky is wrong about whether the Sun is up");
    if (dots.length !== 4 || ["N", "E", "S", "W"].some(k => !sunSum(sky, "text").some(e => e.textContent === k))) return no("the sky needs just N, E, S and W");
    if (sky.querySelectorAll("line[marker-end]").length !== (up && t !== 6 && t !== 18 ? 1 : 0)) no("the sky's sunlight arrow doesn't match the Sun");
    if (!up) return;
    const a = 30 * rad, e = 14 * rad, raw = ([x, y, z]) => { const d = 3.2 - (x * Math.sin(a) * Math.cos(e) + y * Math.cos(a) * Math.cos(e) + z * Math.sin(e));
      return [(-x * Math.cos(a) + y * Math.sin(a)) / d, (x * Math.sin(a) * Math.sin(e) + y * Math.cos(a) * Math.sin(e) - z * Math.cos(e)) / d]; };
    const f = (num(dots[1], "cx") - num(red, "cx")) / raw([1, 0, 0])[0], at = v => { const q = raw(v); return [num(red, "cx") + f * q[0], num(red, "cy") + f * q[1]]; };
    const off = (c, v) => { const q = at(v); return Math.hypot(num(c, "cx") - q[0], num(c, "cy") - q[1]); }, H = (t - 12) * 15 * rad, la = 40.7 * rad;
    if (dots.some((c, i) => off(c, [[0, 1, 0], [1, 0, 0], [0, -1, 0], [-1, 0, 0]][i]) > 0.3)) no("the sky's compass doesn't fit its camera");
    if (off(sun[0], [-Math.sin(H), -Math.sin(la) * Math.cos(H), Math.cos(la) * Math.cos(H)]) > 0.3) no("the sky's Sun is in the wrong place for the time");
    if (off(top, [0, 0, 1]) > 0.3 || Math.hypot(num(sun[0], "cx") - num(top, "cx"), num(sun[0], "cy") - num(top, "cy")) < 22) no("the Sun looks straight overhead");
  }
  const HEATS = { times: {}, kinds: {} };
  function heatCheck(p, q, done, no) {
    const svg = document.createElementNS(SVGNS, "svg"); p.shown = { q, done }; p.draw(svg); p.shown = null;
    if (/NaN|Infinity|undefined/.test(svg.innerHTML)) no("a broken drawing");
    const t = hourOf((/<b>([^<]*[AP]M|noon|midnight)<\/b>/.exec(q.text) || [])[1]), w = trueHeat(t), ch = q.choices.map(c => c[0]), up = t > 6 && t < 18;
    const words = sunSum(svg, "text").filter(e => !e.closest("svg.heatSky") && !e.closest("g.heatGround") && !e.closest("g.heatGraph")).map(e => e.textContent), grounds = sunSum(svg, "g.heatGround").map(g => readGround(g, no));
    const skies = svg.querySelectorAll("svg.heatSky"); if (skies.length !== 1) return no("not one sky"); skyCheck(skies[0], t, no);
    if (!(t >= 0) || hourOf(words[0].toLowerCase().replace(/ ([ap])m$/, m => m.toUpperCase())) !== t) return no("the picture's time isn't the question's time");
    const high = Math.round(Math.asin(Math.cos(40.7 * rad) * Math.cos((t - 12) * 15 * rad)) / rad);
    if (words[1] !== (up ? `Sun: ${high}° high` : "Sun: not up")) no("the Sun's height is wrong");
    if (Object.keys(q.ideas).length) no("a wrong-idea tag (Code.gs doesn't know any for target 2)");
    if (("T2 L" + q.level + " " + q.kind).length > 60) no("too long for the Sheet");
    if (q.target !== 2 || !w.way || Math.abs(w.i - w.o) < 0.2) no("a time that's a tie or too close to ask about");
    const label = (q.level === 1 ? (ch.length === 3 ? "fits, " : "clear, ") : "harder, ") + (ch.length === 3 ? (up ? "day" : "night") : ch[q.answer]);
    if (!done) { HEATS.kinds[label] = (HEATS.kinds[label] || 0) + 1; HEATS.times[q.level + " " + t] = (HEATS.times[q.level + " " + t] || 0) + 1; }
    (q.reason.match(/\d+ arrows?/g) || []).forEach(m => { if (![w.nIn, w.nOut].includes(parseInt(m, 10)) || /^1 arrows$|^([02-9]) arrow$/.test(m)) no("the reason has the wrong number of arrows"); });
    if (/isn't up/.test(q.reason) !== !up || /even though the Sun is up/.test(q.reason) !== (ch.length === 2 && up && w.way === "cooling") || /hottest|warmest|overhead|makes its own/.test(q.reason + q.hint)) no("the reason says something false");
    if (ch.length === 2) {
      if (ch.join() !== "Warming,Cooling" || ch[q.answer].toLowerCase() !== w.way) no("the wrong answer");
      if (grounds.length !== 1 || grounds[0].in !== w.nIn || grounds[0].out !== w.nOut) no("the wrong number of arrows");
      if (q.level === 2 && !up) no("Level 2 times need the Sun up");
      if (q.level === 1 && up && Math.abs(t - 12) > 1) no("a Level 1 day time isn't around noon");
      if (/the ground (is still warming|warms)/.test(q.reason) !== (w.way === "warming") || /the ground cools/.test(q.reason) !== (w.way === "cooling")) no("the reason doesn't match the answer");
      const more = w.way === "warming" ? "IN than OUT" : "OUT than IN";
      if (done ? !words.includes("More " + more + ":") || !words.includes("the ground is " + w.way) 
        : words.slice(3).sort().join("|") !== "More arrows = more energy|Warming or cooling?") no("the answer shows early, or doesn't show after");
    } else {
      if (q.level !== 1 || ch.join() !== "Picture A,Picture B,Picture C" || grounds.length !== 3) return no("not 3 pictures to choose from");
      const fits = grounds.filter(g => (g.in > 0) === up && g.out > 0);
      if (fits.length !== 1 || grounds.indexOf(fits[0]) !== q.answer || fits[0].in !== w.nIn || fits[0].out !== w.nOut) no("not exactly one picture fits, or it isn't the answer");
      if (grounds.filter(g => g.out === 0).length !== 1 || new Set(grounds.map(g => g.in + "/" + g.out)).size !== 3) no("not exactly one picture without heat out, or two the same");
      if (grounds.some(g => g !== fits[0] && (g.out > 0) === ((g.in > 0) === up))) no("a wrong picture has more than one thing wrong");
      const cap = (g, i) => { const e = sunSum(svg, "text").find(x => /^[✓✗]/.test(x.textContent) && Math.abs(num(x, "x") - g.x) < 1); return e ? e.textContent : ""; };
      if (done && grounds.some((g, i) => cap(g, i) !== (g === fits[0] ? "✓ Fits" : g.out === 0 ? "✗ No heat out" : up ? "✗ No sunlight in" : "✗ Sunlight at night"))) no("a picture's note after the answer is wrong");
      if (!done && words.slice(3).join("|") !== "More arrows = more energy|A|B|C") no("the answer shows early");
    }
    if (!done && (svg.querySelector(".heatSay, [opacity], [fill='#FDE3C8'], [fill='#D6E4F0'], [stroke='#1e8449']") || /warming|cooling(?!\?)|fits|✓|✗/i.test(svg.innerHTML.replace("Warming or cooling?", "")))) no("something in the picture gives the answer away");
  }
  // Two flashlights: the NYC answers come from solving for the time; everything else is read off the finished drawing.
  const CLOCK = [6, 7, 9, null, 15, 17, 18], PAIRS = {}, near2 = (a, b, tol) => Math.abs(a - b) <= tol;
  function nycTimes(a) {   // the choices closest to the two times NYC's equinox Sun (40.7 N) is a degrees up
    const c = Math.sin(a * rad) / Math.cos(40.7 * rad); if (c > 1) return [7];
    const off = Math.acos(c) * 12 / Math.PI;
    if (a === 1 && (!near2(12 - off, 6, 10 / 60) || !near2(12 + off, 18, 10 / 60))) return null;   // "6 AM" and "6 PM" have to be within 10 minutes
    return [...new Set([12 - off, 12 + off].map(h => h >= 10.5 && h <= 13.5 ? 3 : CLOCK.map((t, i) => [t === null ? 99 : Math.abs(t - h), i]).sort((x, y) => x[0] - y[0])[0][1]))];
  }
  function flashCheck(p, no) {
    const key = p.angles.slice().sort((a, b) => a - b).join("+"); PAIRS[key] = (PAIRS[key] || 0) + 1;
    const paint = (f, only) => { const svg = document.createElementNS(SVGNS, "svg"); drawFlash(svg, p.angles, f, only); if (/NaN|Infinity|undefined/.test(svg.innerHTML)) no("a broken flashlight drawing"); return svg; };
    const svg = paint(null, null), pat = [...svg.querySelectorAll("ellipse")], off = [];
    if (pat.length !== 2) no("not two patches");
    p.angles.forEach((a, i) => { const e = pat[i], rx = num(e, "rx"), ry = num(e, "ry"), cx = num(e, "cx");
      if (!near2(rx / ry * Math.sin(a * rad), 1, 0.001) || ry !== 28) no("a patch isn't 1/sin(angle) times as long as it is wide");
      off[i] = cx - rx < 40 || cx + rx > 432;
      const arrows = [...svg.querySelectorAll("line.more")].filter(l => near2(num(l, "y1"), num(e, "cy"), 1) && num(l, "x1") < 470);
      if (off[i] !== !!e.getAttribute("clip-path") || arrows.length !== (off[i] ? 2 : 0)) no("a patch that runs off the paper isn't cut there with an arrow at each end, or one that fits is");
      if (off[i] && (num(e, "fill-opacity") > 0.15 || !arrows.some(l => num(l, "x2") < 40) || !arrows.some(l => num(l, "x2") > 432))) no("the 1° patch isn't very pale, or its arrows don't point off the paper"); });
    p.angles.forEach((a, i) => { if (a !== 1) return;   // the 1-degree side view
      const g = svg.querySelector("g.flashlight"), py = (i ? 305 : 20) + 232 - 2.5, m = /translate\(([\d.]+),([\d.]+)\) rotate\(([\d.]+)\)/.exec(g ? g.getAttribute("transform") : "");
      const bm = svg.querySelector("polygon.beam"), lit = svg.querySelector("rect.lit");
      if (!m || !bm || !lit) { no("no 1° side view"); return; }
      const q = bm.getAttribute("points").split(" ").map(t => t.split(",").map(Number)), slope = (q[1][1] - q[0][1]) / (q[1][0] - q[0][0]), t = +m[3] * rad;
      const corners = [[-78, -17], [-78, 17], [-14, 17]].concat(g.querySelector("polygon").getAttribute("points").split(" ").map(c => c.split(",").map(Number)));
      if (corners.some(([x, y]) => +m[2] + x * Math.sin(t) + y * Math.cos(t) > py)) no("the 1° flashlight goes through the paper");
      if (+m[3] !== 1 || !near2(slope, Math.tan(rad), 1e-3) || !near2(Math.hypot(q[0][0] - q[4][0], q[0][1] - q[4][1]), 40, 0.1) || q.some(c => c[1] > py + 0.01)) no("the 1° beam isn't tilted 1°, isn't as wide as the others, or goes under the paper");
      if (!near2((py - q[4][1]) / Math.tan(rad), q[3][0] - q[4][0], 1.5) || !near2(num(lit, "x"), q[3][0], 0.1) || num(lit, "x") + num(lit, "width") < 879) no("the lit paper doesn't start where the beam lands and run to the edge");
      if (![...svg.querySelectorAll("line.more")].some(l => num(l, "x2") > 880)) no("no arrow where the side view's light keeps going");
      const lab = [...svg.querySelectorAll("text")].find(e => e.textContent === "1°"); if (!lab || num(lab, "y") - 16 < py + 10 || num(lab, "y") > 578) no("the 1° label is on the paper or off the picture"); });
    for (const q of p.questions) {
      const words = [q.text, q.hint, q.hint2, q.reason].join(" ");
      if (/6:05|5:55/.test(words)) no("6:05 or 5:55 in the words");
      if (/count|how many squares/i.test(words) && off.some(x => x) && q.nycAngle === undefined) no("asks students to count squares that are off the paper");
      if (q.nycAngle === undefined) { const w = /more/.test(q.text) ? Math.max(...p.angles) : Math.min(...p.angles);
        if (p.angles[q.answer] !== w) no("the wrong flashlight is the answer"); continue; }
      const want = nycTimes(q.nycAngle);
      if (!want || want.join() !== q.multi.join() || q.nycAngle !== p.angles[q.flash - 1]) no("the NYC times don't match the formula");
      const all = paint(q.flash, q.flash), said = [...all.querySelectorAll("text")].map(e => e.textContent).join(" | "), n = all.querySelectorAll("path.patch").length;
      if (/6:05|5:55|6:00/.test(said) || (q.nycAngle === 1) !== /6 AM and 6 PM/.test(said)) no("the answer's sky doesn't say 6 AM and 6 PM for 1° (and only for 1°)");
      if (n !== 1 || all.querySelectorAll("svg.nycsky polygon.beam").length !== 1 || all.querySelectorAll("svg.nycsky .otherSun").length !== (q.nycAngle === 90 ? 0 : 1)) no("the answer's sky needs one beam and patch, and the other Sun when there are two times");
    }
  }
  // Rotation vs. revolution (target 3): read each answer off the finished drawing.
  function orbitCheck(p, no) {
    if (p.questions.map(q => q.level).join() !== "1,2") no("not one Level 1 and one Level 2 question");
    for (const q of p.questions) for (const done of [false, true]) {
      const svg = document.createElementNS(SVGNS, "svg"); p.shown = { q, done }; p.draw(svg); p.shown = null;
      if (/NaN|Infinity|undefined/.test(svg.innerHTML.replace(/data:image[^"]*/g, ""))) no("a broken drawing");   // the glow is a base64 image, which can spell "NaN" by chance
      const words = [...svg.querySelectorAll("text")].map(t => t.textContent).join("|"), a = q.choices[q.answer][0], k = q.show.kind, t = q.text.replace(/<[^>]+>/g, "");
      if (new Set(q.choices.map(c => c[0])).size !== q.choices.length) no("the same choice twice");
      if (!done && /rotation|revolution/i.test(words)) no("the picture names the motion before the answer");
      if (!/Looking down on the North Pole/.test(words) || !/NOT TO SCALE/.test(words)) no("no view tag or NOT TO SCALE");
      const arrows = [...svg.querySelectorAll("[data-kind]")];
      if (k === "arrow") {
        const cols = arrows.length === 1 ? [...new Set([...arrows[0].querySelectorAll("path,polygon")].map(e => e.getAttribute("fill") !== "none" ? e.getAttribute("fill") : e.getAttribute("stroke")).filter(c => c !== "#fff"))] : [];
        if (arrows.length !== 1 || arrows[0].getAttribute("data-kind") !== a.toLowerCase()) no("the one arrow isn't the answer");
        if (cols.join() !== "#444") no("the asked arrow isn't plain gray (its color would give it away)");
      } else if (k === "rot" || k === "rev") {
        if (arrows.length !== 1 || a !== (k === "rot" ? "1 day" : "1 year") || arrows[0].getAttribute("data-kind") !== (k === "rot" ? "rotation" : "revolution")) no("how long: wrong answer or arrow");
      } else if (k === "daynight") { if (a !== "Rotation" || arrows.length) no("day and night: not rotation, or an arrow shown"); }
      else if (k === "name") { const want = /spins around itself|1 day/.test(t) ? "Rotation" : /goes around the Sun|1 year/.test(t) ? "Revolution" : null; if (!want || a !== want || arrows.length) no("name the motion: wrong, or an arrow shown"); }
      else if (k === "city") { if (a !== (/how long/i.test(t) ? "1 day" : "Rotation") || arrows.length || !svg.querySelector(".orbCity")) no("red city: wrong, an arrow shown, or no red city"); }
      else if (k === "pick") { const want = /rotation/.test(t) ? "rotation" : "revolution", hit = arrows.find(g => g.getAttribute("data-kind") === want);
        const cols = new Set(arrows.flatMap(g => [...g.querySelectorAll("path,polygon")].map(e => e.getAttribute("fill") !== "none" ? e.getAttribute("fill") : e.getAttribute("stroke")).filter(c => c !== "#fff")));
        const lets = [...svg.querySelectorAll(".pickLetter")].map(e => e.textContent).sort().join();
        if (arrows.length !== 2 || !hit || hit.getAttribute("data-letter") !== a || [...cols].join() !== "#444" || lets !== "A,B") no("which arrow: wrong letter, a colored arrow, or a letter missing"); }
      else if (k === "count") { const m = /rotated about (\d+) times/.exec(t);
        const want = m ? ["About a quarter of the way", "About halfway", "About three quarters of the way"][+m[1] / 90 - 1] : /revolved around the Sun once/.test(t) ? "About 365" : null;
        if (!want || a !== want || arrows.length !== 2) no("count: wrong, or not both arrows"); }
      else if (k === "since") {
        const now = svg.querySelector(".orbNow circle"), f = now ? mod(Math.atan2(-(num(now, "cy") - ORB.cy), num(now, "cx") - ORB.cx), 2 * Math.PI) / (2 * Math.PI) : 1;
        if (!now && !/back at Start/.test(words)) no("since: no Earth now");
        const q4 = Math.round(f * 4); if (Math.abs(f * 4 - q4) > 0.02 || q4 < 1 || q4 > 4) no("since: Earth isn't 1/4, 1/2, 3/4 or all the way round");
        const want = /how long/i.test(t) ? (q4 === 4 ? "About 1 year" : `About ${q4 * 3} months`) : `About ${[0, 90, 180, 270, 365][q4]}`;
        if (a !== want) no("since: the answer doesn't match where Earth is");
      } else if (k === "where") {
        const n = +/rotates (\d+) times/.exec(t)[1], spots = [...svg.querySelectorAll(".orbSpot")].map(g => [g.getAttribute("data-letter"), +g.getAttribute("data-day")]);
        const best = spots.slice().sort((x, y) => Math.abs(x[1] - n) - Math.abs(y[1] - n))[0];
        if (spots.length !== 3 || best[0] !== a || Math.abs(best[1] - n) > 2) no("where: the answer isn't the spot n days along");
      } else no("a kind of orbit question the checker doesn't know");
    }
  }
  // Equator, poles, hemispheres (target 6): every answer worked out again from the cities, and the labels read off the drawing.
  function hemiCheck(p, no) {
    const svg = document.createElementNS(SVGNS, "svg"); p.draw(svg);
    const words = [...svg.querySelectorAll("text")].map(t => t.textContent), cs = p.view.pic.cities, by = L => cs.find(c => c.letter === L);
    if (!words.includes("North Pole") || !words.includes("South Pole") || !words.includes("equator")) no("a pole or the equator isn't labeled");
    if (cs.some(c => ![-60, -40, -20, 20, 40, 60].includes(c.lat) || !words.includes(latName(c.lat)))) no("a city isn't on a numbered line, or its number isn't shown");
    if (!cs.some(c => c.lat > 0) || !cs.some(c => c.lat < 0)) no("not both hemispheres");
    if (cs.some(c => c.compass) || svg.querySelector(".compass")) no("a compass is shown");
    if (p.questions.map(q => q.level).join() !== "1,2") no("not one Level 1 and one Level 2 question");
    for (const q of p.questions) {
      const a = q.choices[q.answer][0], t = q.text.replace(/<[^>]+>/g, ""); let m;
      if (new Set(q.choices.map(c => c[0])).size !== q.choices.length) no("the same choice twice");
      if ((m = /Which city is in the (Northern|Southern) Hemisphere/.exec(t))) { const s = cs.filter(c => (c.lat > 0) === (m[1] === "Northern")); if (s.length !== 1 || s[0].letter !== a) no("which city's in a hemisphere: wrong"); }
      else if ((m = /Is city ([A-D]) in the/.exec(t))) { if ((by(m[1]).lat > 0 ? "Northern Hemisphere" : "Southern Hemisphere") !== a) no("a city's hemisphere: wrong"); }
      else if (/latitude of the (North Pole|South Pole|equator)/.test(t)) { if (a !== (/North/.test(t) ? "90°N" : /South/.test(t) ? "90°S" : "0°")) no("a pole's latitude: wrong"); }
      else if ((m = /latitude of city ([A-D])/.exec(t))) { const c = by(m[1]); if (a !== latName(c.lat) || !q.choices.some(x => x[0] === latName(-c.lat))) no("a city's latitude: wrong, or the other hemisphere's number isn't a choice"); }
      else if ((m = /Which city is at (\d+)°([NS])/.exec(t))) { if (by(a).lat !== +m[1] * (m[2] === "N" ? 1 : -1)) no("which city is at a latitude: wrong"); }
      else if (/closest to the equator|farthest from the equator/.test(t)) { const v = cs.map(c => Math.abs(c.lat)), x = /closest/.test(t) ? Math.min(...v) : Math.max(...v);
        if (v.filter(y => y === x).length !== 1 || Math.abs(by(a).lat) !== x) no("closest to / farthest from the equator: wrong or a tie"); }
      else if ((m = /same hemisphere as city ([A-D])/.exec(t))) { const s = cs.filter(c => c.letter !== m[1] && (c.lat > 0) === (by(m[1]).lat > 0)); if (s.length !== 1 || s[0].letter !== a || q.choices.some(x => x[0] === m[1])) no("same hemisphere: wrong, or the city itself is a choice"); }
      else if (/same distance from the equator/.test(t)) { const [x, y] = a.split(" and ").map(by), n = q.choices.filter(c => { const [u, v] = c[0].split(" and ").map(by); return u.lat === -v.lat; }).length;
        if (!x || !y || x.lat !== -y.lat || n !== 1) no("same distance: wrong, or two right choices"); }
      else if ((m = /closest to the (North|South) Pole/.exec(t))) { if (by(a).lat !== (m[1] === "North" ? Math.max(...cs.map(c => c.lat)) : Math.min(...cs.map(c => c.lat)))) no("closest to a pole: wrong"); }
      else no("a target 6 question the checker doesn't know");
    }
  }
  TABS.forEach((T, tab) => {
    if (T.soon) { out += `\n== ${tab + 1} ${T.label}: coming soon (no pictures)\n`; return; }
    let fail = 0, bad = 0; const ans = {}, per = {}, tags = {}, why = {};
    const no = (q, m) => { bad++; tbad++; why[m] = (why[m] || 0) + 1; };
    for (let s = 1; s <= 400; s++) {
      rng = mulberry32(s * 7919 + T.id * 1000003); const p = finalize(T.gen());
      if (!p) { fail++; continue; }
      const cities = p.view ? p.view.pic.cities : [], byL = L => cities.find(c => c.letter === L);
      for (const q of p.questions) {
        if (!(q.answer >= 0 && q.answer < q.choices.length)) bad++; const k = q.text.replace(/<[^>]+>/g, "").replace(/city [A-E]/g, "city _").slice(0, 46) + " → " + q.choices[q.answer][0]; ans[k] = (ans[k] || 0) + 1;
        if (!TARGETS[q.target] || !(q.level === 1 || q.level === 2) || !q.kind || !q.ideas) { no(q, "no target, level or kind"); continue; }
        per[`T${q.target} L${q.level}`] = (per[`T${q.target} L${q.level}`] || 0) + 1;
        const ansDir = q.grid ? q.choices[q.answer][0] : null;
        for (const [ix, tag] of Object.entries(q.ideas)) {
          const i = +ix, ch = q.choices[i] && q.choices[i][0];
          tags[tag] = (tags[tag] || 0) + 1;
          if (!ch || !IDEAS[tag] || i === q.answer || (q.multi && q.multi.includes(i))) { no(q, "a tag on the answer or a bad choice"); continue; }
          if (tag === "overhead" && q.nycAngle !== 90) no(q, "overhead tag off the 90° flashlight");
          if (tag === "bigger") { const want = /more energy/.test(q.text) ? p.angles[i] < p.angles[q.answer] : /less energy/.test(q.text) ? p.angles[i] > p.angles[q.answer] : false;
            if (!want) no(q, "bigger tag not on the bigger-patch pick"); }
          if (tag === "screen") {
            let v = null;
            if (q.from !== undefined) { const gA = cityG(p.view.sc, cities[q.from]), gB = cityG(p.view.sc, cities[q.to]); v = [gB.x - gA.x, gB.y - gA.y]; }
            else if (/direction is the Sun/.test(q.text)) v = p.view.sc.s2;
            if (!v || near8(v) !== ch) no(q, "screen tag isn't the screen-up reading");
          }
          if (tag === "spin") {
            if (q.scale) { if (MIRROR[CATS[q.answer]] !== CATS[i]) no(q, "spin tag isn't the mirrored time"); }
            else if (q.grid) { if (swapEW(ansDir) !== ch) no(q, "spin tag isn't the mirrored direction"); }
            else { const a = byL(q.choices[q.answer][0]), b = byL(ch);
              const ok = !a || !b ? false : /most recently|next/.test(q.text) ? (Math.cos(a.al * rad) > 0) === (Math.cos(b.al * rad) > 0) : MIRROR[a.cat] === b.cat;
              if (!ok) no(q, "spin tag isn't the other-way-round city"); }
          }
        }
        if (q.nycAngle === 90 && Object.keys(q.ideas).length !== 7) no(q, "90° flashlight: not every time tagged overhead");
      }
      if (p.angles) flashCheck(p, m => no(null, m));
      if (p.causes) for (const q of p.questions) for (const done of [false, true]) causeCheck(p, q, done, m => no(q, m));
      if (p.heat) { for (const q of p.questions) for (const done of [false, true]) heatCheck(p, q, done, m => no(q, m));
        if (p.questions.map(q => q.level).join() !== "1,2") no(null, "not one Level 1 and one Level 2 question"); }
      if (p.orbit) orbitCheck(p, m => no(null, m));
      if (T.id === 9) hemiCheck(p, m => no(null, m));
      const svg = document.createElementNS(SVGNS, "svg"); p.draw(svg);
      if (/NaN|Infinity/.test(svg.innerHTML.replace(/data:[^"]*/g, ""))) bad++;
    }
    out += `\n== ${tab + 1} ${T.label}: no picture ${fail}/400 · broken ${bad}\n   targets: ${Object.entries(per).sort().map(([k, v]) => k + " " + v).join(" · ")}` +
      `\n   tags: ${Object.entries(tags).sort().map(([k, v]) => k + " " + v).join(" · ") || "none"}` +
      (Object.keys(why).length ? "\n   ✗ " + Object.entries(why).map(([k, v]) => k + " ×" + v).join("\n   ✗ ") : "") + "\n" +
      Object.entries(ans).sort().map(([k, v]) => `   ${v}\t${k}`).join("\n");
  });
  // level rules, on a made-up calendar (days are numbers)
  const L = (d, lv, ok, idea, two) => Object.assign({ d, lv, ok, idea: idea || null }, two ? { two: 1 } : {}), lb = [];
  const ex = (c, m) => { if (!c) lb.push(m); };
  const R = (d, lv) => L(d, lv || 1, true), W = (d, lv) => L(d, lv || 1, false);
  const two1 = [R(10), R(10), R(11), R(11)];   // Read it only: 4 right on 2 days
  // bands (strands split, 2026-12-16)
  const P5 = (lv, d0) => [R(d0, lv), R(d0, lv), R(d0, lv), R(d0 + 1, lv), R(d0 + 1, lv)], both = P5(1, 10).concat(P5(2, 10));
  const I = (log, day) => tInfo(log, day == null ? 12 : day), b1 = (log, day) => I(log, day).s[1].band;
  ex(I([]).band === 1 && !I([]).tried && I([]).s[1].pct === null && I([]).next === null, "no answers = Beginning, not started, no check");
  ex(b1(P5(1, 10)) === 3 && I(P5(1, 10)).band === 1, "Read it Proficient, Use it not tried: the target shows the weaker strand (Beginning)");
  ex(I(both).band === 3 && I(both).s[1].pct === 100 && I(both).s[2].pct === 100, "both strands 5 of 5 on 2 days = Proficient");
  const one = [R(10), R(10), R(10), R(10), R(10)];
  ex(b1(one) === 2 && I(one).s[1].almost, "5 right all on one day = Developing, almost");
  ex(b1([R(10), W(10), R(11), R(11), R(11), R(11)]) === 3, "5 of 6 with a miss = Proficient");
  ex(b1([R(10), W(10), R(11), W(11), R(11), R(11)]) === 2, "4 of 6 = Developing");
  ex(b1([R(10), W(10), W(11), W(11), R(11), R(11)]) === 1 && b1([W(10), W(10), W(11)]) === 1, "3 of 6, or misses only = Beginning");
  const T2 = (d, ok) => L(d, 1, ok, null, true);
  ex(b1([T2(10, true), T2(10, true), T2(11, true), T2(11, true), T2(11, true), T2(12, false)]) === 2, "mostly 2-choice: 5 of 6 isn't Proficient");
  ex(b1([T2(10, true), T2(10, true), T2(11, true), T2(11, true), T2(11, true), T2(12, true)]) === 3, "mostly 2-choice: 6 of 6 = Proficient");
  ex(b1(P5(1, 10).concat([W(12), W(12)])) === 3 && b1(P5(1, 10).concat([W(12), W(12), W(12)])) === 1, "Proficient holds at 4 of the last 6, and drops under it");
  ex(strandStats([R(10), W(10), R(10)], 1).pct === 67 && strandStats([R(10), W(10, 2)], 2).pct === 0 && strandStats(P5(1, 1).concat(P5(1, 3)), 1).of === S_WIN, "% of the strand's last 6 only");
  // checks
  const C = (d, ck, oks, lvs) => oks.map((ok, i) => Object.assign(L(d, lvs[i], ok), { ck })), dd = schoolAfter(11, CK_FIRST);
  ex(I(both).next === dd && !I(both, dd - 1).due && I(both, dd).due, "a check is due 5 school days after both strands are Proficient");
  const pass1 = both.concat(C(dd, 1, [true, true, true], [1, 2, 2]));
  ex(I(pass1, dd).band === 3 && !I(pass1, dd).due && I(pass1, dd).next === schoolAfter(dd, 10), "3 of 3: the next check in 10 school days");
  const two3 = both.concat(C(dd, 1, [true, false, true], [1, 2, 2]));
  ex(I(two3, dd).band === 3 && I(two3, dd).next === schoolAfter(dd, CK_FIRST), "2 of 3: stays Proficient, checked again in 5 school days");
  const one3 = both.concat(C(dd, 1, [true, false, false], [1, 2, 2]));
  ex(I(one3, dd).s[1].band === 3 && I(one3, dd).s[2].band === 2 && I(one3, dd).next === null, "1 of 3: only the strand with misses drops; no check until it's back");
  ex(I(one3.concat([R(dd + 1, 2)]), dd + 1).s[2].band === 2 && I(one3.concat([R(dd + 1, 2), R(dd + 1, 2), R(dd + 1, 2), R(dd + 2, 2), R(dd + 2, 2)]), dd + 2).band === 3, "after a failed check: 5 new right answers on 2 days to get back");
  const d2 = schoolAfter(dd, 10), d3 = schoolAfter(d2, 20), m2 = pass1.concat(C(d2, 2, [true, true, true], [2, 1, 2])), m3 = m2.concat(C(d3, 3, [true, true, true], [1, 2, 1]));
  ex(I(m2, d2).band === 3 && I(m3, d3).band === 4 && I(m3, d3).s[1].band === 4 && I(m3, d3).next === schoolAfter(d3, CK_CAP), "Mastery once passed checks reach 20+ school days past Proficient; the wait stops at 40");
  const d4 = schoolAfter(d3, CK_CAP);
  ex(I(m3.concat(C(d4, 4, [true, true, false], [2, 1, 2])), d4).band === 3, "2 of 3 after Mastery: back to Proficient, the span starts again");
  const left = both.concat(C(dd, 9, [false, false], [1, 2]));
  ex(I(left, dd).due && I(left, dd).band === 3, "a check left part-way isn't a check: still due");
  const fri = Date.UTC(2026, 11, 18) / 86400000;
  ex(!schoolDay(fri + 3) && schoolAfter(fri, 1) === Date.UTC(2027, 0, 4) / 86400000 && schoolBetween(fri, fri + 17) === 1, "winter break doesn't count: Fri 12/18 + 1 school day = Mon 1/4");
  { const lots = both.concat(C(dd, 1, [true, true, true], [1, 2, 2]), Array.from({ length: 100 }, (_, i) => R(dd + 1 + Math.floor(i / 10), 1 + i % 2))), cut = trimLog(lots);
    ex(cut.filter(a => a.ck).length === 3 && cut.filter(a => !a.ck && a.lv === 1).length === LOG_KEEP, "trimming keeps the check answers"); }
  ex(rubricOf(0) === "Beginning" && rubricOf(1) === "Beginning" && rubricOf(2) === "Developing" && rubricOf(4) === "Mastery", "rubric words for bands 1-4");
  ex(rateMsg(2, 2).cls === "match" && rateMsg(1, 1).cls === "match" && rateMsg(4, 4).cls === "match", "rating = the band the site sees");
  ex(rateMsg(1, 2).cls === "low", "rating below the site");
  ex(rateMsg(3, 2).cls === "high" && rateMsg(4, 3).cls === "high" && /checks/.test(rateMsg(4, 3).text) && /Read it and Use it/.test(rateMsg(2, 1).text), "rating above the site: what to do next");
  // the sky after an answer: both Suns, and one beam at a time, on the side of the Sun it belongs to
  [1, 15, 30, 45].forEach(a => { const A = nycSun(a), at = (h, twin) => { const v = document.createElementNS(SVGNS, "svg");
      paintSky(v, { lat: 40.7, al: (h - 12) * 15 }, { basis: camBasis(0, 24), decl: 0, twin, oneBeam: true, patch: true, angle: true, label: "NYC", title: "", sub: "" }); return v; };
    [[A.hour, A.twin, -1], [A.twin, A.hour, 1]].forEach(([h, twin, side]) => { const v = at(h, twin), n = c => v.querySelectorAll(c).length, o = v.querySelector(".otherSun");
      const xs = (v.querySelector(".beam") || { getAttribute: () => "" }).getAttribute("points").split(" ").map(p => +p.split(",")[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
      ex(n(".beam") === 1 && n(".patch") === 1 && n(".otherSun") === 1 && n('line[marker-end="url(#ahSun)"]') === 1 && n(".angleArc") === 1, a + "\u00b0: one beam, patch, arrow and angle, and both Suns");
      ex(o && (mid - 220) * side > 0 && (+o.getAttribute("cx") - 220) * side < 0, a + "\u00b0: the beam is on the wrong side"); }); });
  ex(labClock(nycSun(1).hour) === "6:05 AM" && labClock(6) === "6:00 AM" && labClock(9.25) === "9:15 AM" && sunHeight(41, 0, nycSun(1).hour) > HORIZON, "a 1\u00b0 answer opens the sky at 6:05 AM, with a patch");
  // review length, week days, planning
  // review goal: 3 days only when every unlocked target is at the site's top level (Directions = target 5; + One city = targets 4, 5, 8)
  const DIR = placeOf(0), ONE = placeOf(1), FLASH = placeOf(3)
  const eight = lv => [10, 10, 10, 10, 12, 12, 12, 12].map(d => R(d, lv)), lv2 = { log: eight(1).concat(eight(2)) }, lv1 = { log: two1 };
  { const g = (a, b) => reviewGoal({ 5: { log: a.concat(b) } }, [DIR], 13), L10 = (bad, lv) => Array.from({ length: 10 }, (_, i) => bad.includes(i) ? W(i < 5 ? 10 : 12, lv) : R(i < 5 ? 10 : 12, lv));
    ex(g([], eight(2)) === 5 && g(eight(1).slice(4), eight(2)) === 5 && g(eight(1), eight(2).slice(4)) === 5, "Proficient on one strand isn't enough: 5 days");
    ex(g(L10([0, 1, 2, 3, 5], 1), L10([0, 1, 2, 3, 6], 2)) === 3, "5 of the last 6 on 2 days, both strands = 3 days");
    ex(g(L10([5, 6], 1), eight(2)) === 5, "4 of the last 6 on Read it = 5 days");
    // the review's weights
    const weak = { 5: { log: L10([0, 2, 4, 7, 9], 1).concat(eight(2)) } };
    ex(boxNeed(weak, "5", 1, 13) === 0.5 && boxNeed(weak, "5", 2, 13) === 0 && boxNeed({}, "5", 1, 13) === 1 && boxNeed({ 5: lv2 }, "5", 2, 40) === 0, "need: 3 of 6 = 0.5, Proficient = 0, not tried = 1");
    const ids = [...new Set(TABS.map((t, i) => i).filter(live).flatMap(i => [...tabBoxes()[i]]))], all = Object.fromEntries(Object.keys(TARGETS).map(k => [k, lv2]));
    ex(ids.length === 2 * Object.keys(TARGETS).length, "every target has level 1 and level 2 questions, so the 3-day goal can be reached: " + ids.sort().join(" "));
    const some = Object.assign({}, all, { 8: { log: L10([0, 2, 4, 6, 8, 9], 1).concat(eight(2)) } }), open = TABS.map((t, i) => i).filter(live);
    const count = Tt => { const r = mulberry32(11); let last = null, hits = 0; for (let i = 0; i < 3000; i++) { const b = pickBox(open, Tt, 13, last, r); if (b.tab === last) return -1; last = b.tab; if (b.k === "8" && b.n === 1) hits++; } return hits; };
    ex(count(all) > 0 && count(some) > 2 * count(all), "a weak level comes up at least twice as often, strong ones still come up, and no lesson comes twice in a row: " + count(all) + " -> " + count(some));
    const r8 = mulberry32(5), share = Tt => { let a = 0, t = 0; for (let i = 0; i < 100; i++) planReview(open, Tt, 13, 10, r8, null).forEach(p => p.questions.forEach(q => { t++; if (String(q.target) === "8" && q.level === 1) a++; })); return a / t; };
    const s0 = share(all), s1 = share(some); ex(s0 > 0 && s1 > 1.3 * s0, "so a real review asks more of those questions: " + s0.toFixed(3) + " -> " + s1.toFixed(3));
    const mix = eight(1).concat(Array.from({ length: 90 }, (_, i) => R(13 + Math.floor(i / 15), 2))), cut = trimLog(mix);
    ex(cut.filter(a => a.lv === 1).length === 8 && cut.filter(a => a.lv === 2).length === LOG_KEEP && cut[0].lv === 1 && reviewGoal({ 5: { log: cut } }, [DIR], 18) === 3, "90 level 2 answers don't push out the level 1 answers"); }
  ex(RV_N === 10, "every review is 10 questions");
  ex(reviewGoal({}, [], 13) === 5 && reviewGoal({}, [DIR], 13) === 5, "nothing at the top yet = 5 days");
  ex(reviewGoal({ 5: lv2 }, [DIR], 13) === 3, "Directions' only target ready = 3 days");
  ex(reviewGoal({ 5: lv2, 4: lv2 }, [DIR, ONE], 13) === 5, "one unlocked target (8) not tried = 5 days");
  ex(reviewGoal({ 5: lv2, 4: lv2, 8: lv2 }, [DIR, ONE], 13) === 3, "every unlocked target ready = 3 days");
  ex(reviewGoal({ 5: lv2, 4: lv2, 8: lv1 }, [DIR, ONE], 13) === 5, "one unlocked target below = 5 days");
  ex(reviewGoal({ 5: lv2 }, [DIR], 40) === 5, "a check that's due = 5 days, until it's taken");
  ex(reviewGoal({ 5: { log: lv2.log.concat([W(13, 2), W(13, 2), W(13, 2)]) } }, [DIR], 13) === 5, "Use it under 4 of 6 = 5 days");
  ex(reviewGoal({ 5: lv2, 9: lv1 }, [DIR], 13) === 3, "a target from a lesson not finished yet doesn't count");
  // lessons unlock in order
  ex(TABS.every((t, i) => lessonOpen({}, i) === (i === 0 || !!t.opens)), "only lesson 1 is open at the start (and the class-time lessons, once open)");
  ex(TABS.every((t, i) => lessonOpen({ 6: 20000 }, i) === (i === 0 || !!t.opens)), "finishing Lesson 1 opens Lesson 2 (Directions waits for Lesson 2 since 2026-12-14)");
  ex(lessonOpen({ 6: 20000, 7: 20000 }, DIR) && !lessonOpen({ 6: 20000 }, DIR), "Directions opens after Lesson 2");
  ex(lessonOpen({ 0: 1 }, ONE) && lessonDone({ 0: 1 }, DIR), "a tab met before 2026-11-29 counts as finished");
  ex(lessonOpen({}, 4, true), "the teacher's ?key=1 opens every lesson");
  ex(!reviewOpen({}) && !reviewOpen({ 6: 1, 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 }) && reviewOpen({ 6: 1, 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }), "the daily review opens after Same longitude (Lesson 8), not before (2026-12-04)");
  ex(REVIEW_AFTER === 8 && REVIEW_NEEDS === 8 && TABS[REVIEW_AFTER - 1].label === "Same longitude", "the review's lesson is Same longitude, Lesson 8, with 8 lessons to do (Lesson 2 counts since 2026-12-14)");
  // saved progress from before The three causes was added (2026-11-30): the saved numbers still mean the same lessons
  const OLD = ["Directions", "One city", "Who's next?", "Two flashlights", "Same latitude", "Same longitude"];
  ex(TABS.map(t => t.id).join() === "6,7,0,1,2,3,4,5,8,9,20,21,22,23" + (U2_SHOW ? ",24,25,26,27,28,29,30" : "") && new Set(TABS.map(t => t.id)).size === TABS.length, "the lesson ids, in lesson order, each used once");
  ex(OLD.every((name, id) => TABS[placeOf(id)].label === name), "each old saved number is still its own lesson");
  ex(OLD.every((name, id) => metPlaces({ [id]: 20000 }).map(i => TABS[i].label).join() === name), "a finished lesson still counts as the same lesson");
  for (let n = 0; n <= 6; n++) {   // every old student: lessons 1..n finished; the old page had n + 1 of them open
    const met = {}; for (let k = 0; k < n; k++) met[k] = 20000;
    if (n) ex(OLD.slice(0, n + 1).every((name, id) => lessonOpen(met, placeOf(id))), `old lessons 1-${n} finished: nothing that was open is locked`);
    ex(reviewOpen(met) === n >= 6, `old lessons 1-${n} finished: the review is ${n >= 6 ? "open" : "not open yet (it waits for Same longitude since 2026-12-04)"}`);
    ex(!lessonDone(met, 0), "The three causes isn't marked done for them");
  }
  ex(lessonOpen({}, DIR, false, { 0: { tour: 1, pics: 2 } }) && !lessonOpen({}, ONE, false, { 0: { tour: 1, pics: 2 } }), "a lesson already started stays open, and only that one");
  // The checks below were written before Lesson 2 was turned on and Lesson 10 added (2026-12-14). They run on that list (a
  // stand-in "coming soon" Lesson 2, no Lesson 10); the real list comes back at the end, with its own checks.
  const REAL_TABS = TABS.slice();
  TABS.splice(placeOf(20), TABS.length - placeOf(20)); TABS.splice(placeOf(9), 1); TABS[placeOf(7)] = { id: 7, label: "Rotation vs. revolution", soon: 3 }; TAB_TARGETS = null;   // (12/23: drops the Unit 1 and Unit 2 tabs, however many)
  { // the coming-soon placeholder (Lesson 2)
    const P = placeOf(7), all = { 6: 1, 7: 1, 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 8: 1 };
    ex(P === 1 && TABS[P].soon === 3 && !TABS[P].gen, "Lesson 2 is the Rotation vs. revolution placeholder");
    ex(!lessonOpen(all, P, true, { 7: { tour: 1, pics: 1 } }, [7]), "it never opens, not even with ?key=1 or if it were somehow saved");
    ex(!lessonDone(all, P) && !metPlaces(all).includes(P) && metPlaces(all).length === 8, "it's never finished and never in the review");
    ex(!openIds(all, {}, []).includes(7), "it's never saved as open");
    ex(generate(P, 5) === null && !tabTargets()[P].length && unlocksIn(3) === -1, "no pictures, no targets, and target 3 doesn't start in it yet");
    ex(stepLive(0, 1) === DIR && stepLive(DIR, -1) === 0 && stepLive(TABS.length - 1, 1) === null && stepLive(0, -1) === null, "next and previous lessons skip over it");
    ex(unlockedTargets([0]).join() === "1" && reviewGoal({ 1: lv2 }, metPlaces({ 6: 1 }), 13) === 3, "it doesn't affect the unlocked targets or the review goal");
    const soonPlan = planReview(metPlaces(all), {}, 20000, 10, mulberry32(3), null);
    ex(soonPlan.length && soonPlan.every(p => live(p.tab)), "the review never picks it");
    // Later changes, tried on every way of being partway through: turn Lesson 2 on; put a new lesson in the middle; add one at
    // the end. Nothing saved changes, every lesson that was open stays open, and the review stays open if it was.
    const ORDER = [6, 0, 1, 2, 3, 4, 5, 8], cases = [];
    for (let n = 0; n <= ORDER.length; n++) { const met = {}; ORDER.slice(0, n).forEach(id => met[id] = 20000);
      cases.push({ met, ls: {} });   // finished n; the next one is open but not started
      if (n < ORDER.length) cases.push({ met, ls: { [ORDER[n]]: { tour: 1, pics: 1 } } }); }   // ...or started
    for (let n = 1; n <= 6; n++) { const met = {}; for (let k = 0; k < n; k++) met[k] = 20000; cases.push({ met, ls: {} }); }   // from the old page
    const snap = cases.map(c => { const op = openIds(c.met, c.ls, []); return { c: Object.assign(c, { op }), json: JSON.stringify(c), names: metPlaces(c.met).map(i => TABS[i].label).join(), rv: reviewOpen(c.met) }; });
    const keep = TABS.slice(), ph = Object.assign({}, TABS[P]), NEW = { id: 99, label: "A later lesson", gen: genCauses };   // 99: a made-up id no lesson uses
    ex(!keep.some(t => t.id === NEW.id), "the made-up later lesson's id isn't a real lesson's");
    const tryIt = (name, change) => {
      change();
      snap.forEach(S => { const c = S.c;
        ex(JSON.stringify(c) === S.json && metPlaces(c.met).map(i => TABS[i].label).join() === S.names, `${name}: saved progress is the same`);
        ex(c.op.every(id => lessonOpen(c.met, placeOf(id), false, c.ls, c.op)), `${name}: nothing that was open is locked (met ${Object.keys(c.met)}, ls ${Object.keys(c.ls)})`);
        ex(reviewOpen(c.met) === S.rv, `${name}: the review didn't open or close`); });
    };
    tryIt("Lesson 2 turned on", () => { delete TABS[P].soon; TABS[P].gen = genCauses; });
    ex(lessonOpen({ 6: 1 }, P) && !lessonOpen({ 6: 1 }, DIR) && lessonOpen({ 6: 1, 7: 1 }, DIR), "Lesson 2 turned on: a new student does it before Directions");
    tryIt("and a lesson added in the middle", () => TABS.splice(placeOf(3) + 1, 0, NEW));
    TABS.splice(0, TABS.length, ...keep); delete TABS[P].gen; Object.assign(TABS[P], ph);
    tryIt("a lesson added at the end", () => TABS.push(NEW));
    TABS.splice(0, TABS.length, ...keep);
    ex(TABS.map(t => t.id).join() === "6,7,0,1,2,3,4,5,8" && TABS[P].soon === 3 && !TABS[P].gen, "the list is back as it was"); }
  { // Sunlight adds heat: Lesson 9, the last one
    const NINE = placeOf(8), before = [6, 0, 1, 2, 3, 4, 5], met = {}; before.forEach(id => met[id] = 20000);
    ex(NINE === 8 && NINE === TABS.length - 1 && TABS[NINE].label === "Sunlight adds heat" && stepLive(NINE, -1) === placeOf(5), "Sunlight adds heat is Lesson 9, the last lesson, right after Same longitude");
    before.forEach(id => { const m = Object.assign({}, met); delete m[id]; ex(lessonOpen(m, NINE) === (id !== 5), `Lesson 9 waits for Same longitude and nothing else (without lesson id ${id})`); });
    ex(!lessonOpen({ 8: 20000 }, placeOf(5)) && !reviewOpen({ 8: 20000 }), "finishing Lesson 9 alone opens nothing else");
    // a student with Lessons 1 and 3 to 8 finished: Lesson 9 is open and not done, and nothing else is different
    const op = [6, 0, 1, 2, 3, 4, 5], T9 = { 1: lv2, 4: lv2, 5: lv2, 8: lv2, 9: lv2 };
    ex(TABS.every((t, i) => lessonOpen(met, i, false, {}, op) === (t.id !== 7) && lessonDone(met, i) === (t.id !== 7 && t.id !== 8)) && reviewOpen(met), "Lessons 1 and 3 to 8 finished: those stay done, Lesson 9 is open, and the review is open");
    ex(openIds(met, {}, op).join() === "6,0,1,2,3,4,5,8", "the saved list of open lessons only gains Lesson 9");
    ex(unlockedTargets(metPlaces(met)).join() === "1,4,5,8,9" && reviewGoal(T9, metPlaces(met), 13) === 3, "before Lesson 9 is done, target 2 doesn't change the goal (3 days)");
    const met9 = Object.assign({ 8: 20001 }, met), at9 = more => reviewGoal(Object.assign({}, T9, more), metPlaces(met9), 13);
    ex(unlockedTargets(metPlaces(met9)).join() === "1,2,4,5,8,9" && at9({}) === 5 && at9({ 2: lv1 }) === 5 && at9({ 2: lv2 }) === 3, "after Lesson 9, the goal is 5 days until target 2 is leveled up too, then 3");
    ex(planReview(metPlaces(met), {}, 20000, 60, mulberry32(5), null).every(p => TABS[p.tab].id !== 8) && planReview(metPlaces(met9), {}, 20000, 60, mulberry32(5), null).some(p => TABS[p.tab].id === 8), "Lesson 9's questions join the review once it's finished, not before");
    ex(unlocksIn(2) === NINE && tabTargets()[NINE].join() === "2" && TABS.every((t, i) => i === NINE || !tabTargets()[i].includes("2")), "target 2 starts in Lesson 9 and is in no other lesson");
    ex(TARGET_SAY[2] === "I can explain that sunlight is the only thing that adds heat to Earth. The ground absorbs sunlight and warms, and Earth always gives off heat.", "target 2's sentence is word for word"); }
  { // Sunlight adds heat: the model, every time on the real slider, the times asked about, and taking turns
    const sl = document.getElementById("heatTime"), lo = +sl.min, hi = +sl.max, by = +sl.step, SL = []; for (let t = lo; t <= hi + 1e-9; t += by) SL.push(t);
    ex(lo === 0 && hi === 24 && SL.length > 40, "the slider covers the whole day");
    [[5.5, 0, 1], [8, 3, 1], [12, 5, 2], [14, 4, 3], [17, 1, 3], [21, 0, 2]].forEach(([t, i, o]) => { const h = heatAt(t), w = trueHeat(t);
      ex(h.in === i && h.out === o && w.nIn === i && w.nOut === o, `${t}: ${i} in and ${o} out`); });
    let cold = 0, warm = 0, worst = 0; for (let t = 0; t < 24; t += 0.025) { if (heatOut(t) < heatOut(cold)) cold = t; if (heatOut(t) > heatOut(warm)) warm = t; worst = Math.max(worst, Math.abs(heatOut(t) - trueHeat(t).o), Math.abs(sunIn(t) - trueHeat(t).i)); }
    ex(near2(cold, 6.33, 0.1) && near2(warm, 15.5, 0.1) && worst < 0.002, `coldest about 6:20 AM and warmest about 3:30 PM, matching the exact model (${cold.toFixed(2)}, ${warm.toFixed(2)}, ${worst.toFixed(4)})`);
    const draw = v => { const svg = document.createElementNS(SVGNS, "svg"); drawHeat(svg, v); if (/NaN|Infinity|undefined/.test(svg.innerHTML)) ex(false, "a broken explorer drawing"); return svg; };
    const same = [], noonOut = readGround(draw({ t: 12 }).querySelector("g.heatGround"), m => ex(false, "noon: " + m)).out, rawNoon = trueHeat(12).o;
    for (const t of SL) { const svg = draw({ t, move: true, say: true }), bad = m => ex(false, `explorer at ${t}: ${m}`), w = trueHeat(t), g = readGround(svg.querySelector("g.heatGround"), bad), said = svg.textContent;
      skyCheck(svg.querySelector("svg.heatSky"), t, bad);
      if (g.in !== w.nIn || g.out !== w.nOut) bad(`${g.in} in and ${g.out} out, not ${w.nIn} and ${w.nOut}`);
      if (g.out < 1 || g.out > 3) bad("heat out isn't 1 to 3 arrows");
      if ((g.in > 0) !== (t > 6 && t < 18)) bad("sunlight comes in exactly when the Sun is above the horizon");
      if ((t < 6 || t > 18) && g.out > noonOut) bad("more heat out at night than at noon");
      const say = /the ground is (warming|cooling)/.exec(said), tie = /about the same/.test(said);
      if (w.way ? tie || !say || say[1] !== w.way || /More IN than OUT/.test(said) !== (w.way === "warming") || /More OUT than IN/.test(said) !== (w.way === "cooling") : say || !tie || /More (IN|OUT) than/.test(said)) bad("it says something false about warming or cooling");
      if (!w.way) same.push(t);
      if (/the ground is|about the same|Warming or cooling/.test(draw({ t, move: true }).textContent)) bad("the tutorial's explorer says warming or cooling before it's taught"); }
    ex(same.join() === "6.5,7,15.5,16", "only 6:30 and 7 AM and 3:30 and 4 PM say about the same: " + same);
    ex(trueHeat(0).nOut <= noonOut && trueHeat(0).o < rawNoon && heatOut(0) < heatOut(12), "less heat out at midnight than at noon");
    ex(Object.values(HEAT_Q).flat().every(t => SL.includes(t) && heatAt(t).clear && trueHeat(t).way && Math.abs(trueHeat(t).i - trueHeat(t).o) >= 0.2 && Math.abs(trueHeat(t).nIn - trueHeat(t).nOut) >= 1), "every time asked about is on the slider, and the arrows and the exact model clearly agree");
    ex(SL.every(t => heatAt(t).clear === (!!trueHeat(t).way && Math.abs(trueHeat(t).i - trueHeat(t).o) >= 0.2)) && [6.5, 7, 15, 15.5, 16].every(t => !heatAt(t).clear), "no tie or near-tie counts as clear");
    ex(HEAT_Q.warming.every(t => trueHeat(t).way === "warming" && t < 18 && t > 6) && HEAT_Q.cooling.every(t => trueHeat(t).way === "cooling" && t < 18 && t > 6) && HEAT_Q.day.every(t => Math.abs(t - 12) <= 1) && HEAT_Q.night.every(t => t > 18), "each list of times is what it says");
    const n = k => HEATS.times[k] || 0, two = Object.keys(HEATS.times).filter(k => k[0] === "2"), sum = two.reduce((a, k) => a + n(k), 0);
    ex(sum === 400 && two.length === 7 && near2((n("2 14") + n("2 17")) / sum, 0.5, 0.1) && two.every(k => n(k) / sum < 0.35 && n(k) / sum > 0.04), "Level 2 is about half 2 PM and 5 PM, 7 times in all, and none takes over: " + two.map(k => k.slice(2) + " x" + n(k)));
    ex(["fits, day", "fits, night", "clear, Warming", "clear, Cooling", "harder, Warming", "harder, Cooling"].every(k => HEATS.kinds[k] >= 50), "every kind of question and both answers come up: " + JSON.stringify(HEATS.kinds));
    let turns = true, prev = null, seq = []; const sd = mulberry32(11);
    for (let k = 0; k < 300; k++) { let p, tries = 0; do p = generate(placeOf(8), Math.floor(sd() * 1e6) + 1); while (heatRepeats(p) && ++tries < 100); heatNote(p);
      const now = [p.questions[0].choices.length, p.questions[1].text]; if (prev && (prev[0] === now[0] || prev[1] === now[1])) turns = false; prev = now; seq.push(p.questions[1].answer); }
    ex(turns && noTriple2(seq), "new pictures take turns: Level 1 kinds alternate, and Level 2 never repeats a time back to back or an answer 3 times in a row");
    ex(!heatRepeats(generate(0, 5)) && !heatRepeats(null), "other lessons never count as repeats");
    const pair = draw({ pair: [7.5, 16.5] }), pg = [...pair.querySelectorAll("g.heatGround")].map(g => readGround(g, m => ex(false, "the two-picture step: " + m)));
    ex(pg.length === 2 && pg[0].in === pg[1].in && pg[0].out === 1 && pg[1].out === 3 && near2(trueHeat(7.5).i, trueHeat(16.5).i, 1e-9) && [...pair.querySelectorAll("g.heatGraph")].length === 1 && [...pair.querySelectorAll("g.heatGraph circle")].length === 2, "the tutorial's two pictures: the same sunlight in, but 1 and 3 heat out; one graph with both times marked (12/9)");
    const plain = document.createElementNS(SVGNS, "svg"); paintSky(plain, { lat: 40.7, al: 0 }, { basis: camBasis(0, 24), decl: 0, title: "", sub: "", label: "" });
    ex(!plain.querySelector(".overhead") && !/straight overhead/.test(plain.textContent) && [...plain.querySelectorAll("text")].some(e => e.textContent === "SE"), "the simple sky is off unless a sky asks for it"); }
  { let same = true;   // a picture's number must give the picture it gave before (seeded by the old number: Two flashlights = 3)
    for (let k = 1; k <= 12; k++) { rng = mulberry32(k * 7919 + 3 * 1000003); const was = genFlash(), now = generate(FLASH, k);
      if (was.angles.join() !== now.angles.join() || was.questions.map(q => q.text).join() !== now.questions.map(q => q.text).join()) same = false; }
    ex(same, "a picture number still gives the same picture"); }
  ex(reviewOpen({}, true), "the teacher's ?key=1 opens the daily review");
  { const LL = (ok, lv) => ({ d: 10, lv, ok });
    const lg = [LL(true, 1), LL(false, 1), LL(true, 1), LL(true, 1), LL(true, 2), LL(false, 2), LL(true, 1)];
    const a = strandStats(lg, 1), b = strandStats(lg, 2);
    ex(a.right === 4 && a.of === 5 && a.pct === 80, "Read it: 4 of last 5, 80%");
    ex(b.right === 1 && b.of === 2 && b.pct === 50, "Use it kept apart: 1 of 2");
    ex(strandStats([], 2).of === 0 && strandStats([], 2).pct === null, "nothing tried"); }
  { const m = { [REVIEW_OPENS_AFTER_ID]: 1 };
    ex(reviewIsNext(m, [], false) && reviewIsNext(m, undefined, false) && !reviewIsNext(m, [5], false) && !reviewIsNext({}, [], false) && !reviewIsNext(m, [], true),
      "after the review's lesson the first daily review is next, until it's done; never before it or with the teacher's key"); }
  ex(INTRO.every(S => !S.el || document.getElementById(S.el)), "every intro step points at a part of the page that exists");
  ex(unlocksIn(1) === 0 && unlocksIn(5) === 2 && unlocksIn(4) === 3 && unlocksIn(8) === 3 && unlocksIn(9) === 5 && unlocksIn(2) === 8, "targets 1, 5, 4, 8, 9 and 2 unlock in lessons 1, 3, 4, 4, 6 and 9");
  { // targeted practice: every site target has Level 1 and Level 2 questions to drill, and a drill picture keeps only those
    let r = 7; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
    Object.keys(TARGETS).filter(k => unlocksIn(+k) >= 0).forEach(k => [1, 2].forEach(n => { const p = drillPicture(k, n, rand, TABS.map((t, i) => i).filter(live));
      ex(p && p.questions.length && p.questions.every(q => String(q.target) === k && q.level === n), `a Target ${k} Level ${n} drill picture`); })); }
  ex(stepWeak([1, 2, 3].map(d => ({ d, lv: 2, ok: false })), 2) && !stepWeak([1, 2, 3].map(d => ({ d, lv: 2, ok: false })), 1), "weak: under 6 of 10 at that step only");
  ex(!stepWeak([{ d: 1, lv: 1, ok: false }, { d: 1, lv: 1, ok: false }], 1), "weak needs at least 3 tried");
  ex(!stepWeak([1, 2, 3, 4, 5].map(d => ({ d, lv: 1, ok: d !== 3 })), 1), "4 of 5 right is not weak");
  const mon = Math.round(Date.UTC(2026, 10, 30) / 86400000);   // Mon 30 Nov 2026
  ex(weekStart(mon) === mon && weekStart(mon + 6) === mon && weekStart(mon + 7) === mon + 7, "weeks run Monday to Sunday");
  ex(weekDays([mon - 1, mon, mon + 2, mon + 2], mon + 3).join() === "true,false,true,false,false,false,false", "this week's review days only, each once");
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const plan = planReview([ONE, FLASH], {}, mon, 10, rand, null), nq = plan.reduce((s, p) => s + p.questions.length, 0);
  ex(plan.length && plan.every(p => p.tab === ONE || p.tab === FLASH), "the review only uses tabs the student has met");
  ex(nq >= 10 && nq < 10 + 4, "the review holds at least its questions, and not much more");
  ex(planReview([DIR], {}, mon, 5, rand, null).every(p => p.tab === DIR), "one met tab: all from it");
  const tt = tabTargets();
  ex(tt[FLASH].join() === "9" && tt[0].join() === "1" && tt.every((a, i) => live(i) ? a.length : !a.length), "each tab's targets known (two flashlights = target 9)");
  ex(tWatch([L(1, 1, false, "spin")]) === null, "one pick of an idea: no watch-out");
  ex(tWatch([L(1, 1, false, "spin"), L(2, 2, false, "spin")]) === "spin", "two picks of an idea: watch out");
  ex(tWatch([L(1, 1, false, "spin"), L(1, 1, false, "screen")]) === null, "two different ideas once each: no watch-out");
  ex(tWatch([L(1, 1, false, "spin"), L(2, 1, false, "spin")].concat(Array.from({ length: 9 }, (_, i) => L(3 + i, 1, true)))) === null, "clears once out of the last 10");
  ex(Object.keys(PAIRS).sort().join(" ") === "1+15 1+30 1+45 1+90 15+45 15+90 30+45 30+90 45+90", "two flashlights: every pair of the five angles comes up except 15° with 30°");
  ex(near2(timesLong(1), 57, 0.5) && near2(2 / Math.sin(rad), 115, 0.5) && timesLong(90) === 1 && timesLong(30) === 2, "1° is 57 times as long as 90° (2 squares would be about 115)");
  ex([[1, "1 degree"], [21, "21 degrees"], [15, "15 degrees"], [90, "90 degrees"]].every(([a, w]) => spoken(`at ${a}°.`) === `at ${w}.`) && spoken("1° light") === "1 degree light", "the voice says 1 degree, and degrees for the rest");
  ex(spoken("More OUT than IN. More arrows = more energy. It's 4:30 PM in NYC.") === "More out than in. More arrows equals more energy. It's 4:30 PM in New York City.", "the voice says in, out and equals as words");
  { // NYC's sky, from many cameras: undo the perspective using the 8 compass dots, and measure the drawn patch on the ground itself
    const solve = (A, b) => { const n = b.length, M = A.map((r, i) => r.concat(b[i]));
      for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
        for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
      return M.map((r, i) => r[n] / r[i]); };
    const area = h => Math.abs(h.reduce((t, p, i) => { const q = h[(i + 1) % h.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    const nums = t => (t.match(/-?[\d.]+,-?[\d.]+/g) || []).map(c => c.split(",").map(Number));
    const R = 0.2 * Math.sqrt(2 / Math.PI), LAT = 40.7, lens = {}, greens = [], tiltG = [];   // the beam's area is 2 squares of 0.2 x 0.2
    const draw = (hour, a, e, more) => { const svg = document.createElementNS(SVGNS, "svg");
      paintSky(svg, { lat: LAT, al: (hour - 12) * 15 }, Object.assign({ basis: camBasis(a, e), decl: 0, marks: [6, 8, 10, 12, 14, 16, 18], title: "", sub: "", label: "NYC", patch: true, angle: true }, more)); return svg; };
    const VIEWS = [[0, 24], [90, 5], [0, 5], [-90, 5], [37, 85], [180, 45], [-130, 12], [250, 60]];
    for (const hour of [6 + 5.3 / 60, 6.25, 7, 9, 10.5, 12, 15, 17, 17.5, 17.75]) for (const [a, e] of VIEWS) {
      const svg = draw(hour, a, e), name = `NYC's sky at ${hour.toFixed(2)} from ${a}, ${e}: `, H = (hour - 12) * 15 * rad;
      // the equinox Sun goes around a circle through due west and the noon point
      const v = [-Math.sin(H), -Math.sin(LAT * rad) * Math.cos(H), Math.cos(LAT * rad) * Math.cos(H)], s = v[2], ch = Math.sqrt(1 - s * s), ax = [v[0] / ch, v[1] / ch];
      const paths = svg.querySelectorAll("path.patch"), beam = svg.querySelector("polygon.beam");
      if (/NaN|Infinity/.test(svg.innerHTML) || paths.length !== 1 || !beam) { ex(false, name + "no patch or beam, or a broken drawing"); continue; }
      const dots = [...svg.querySelectorAll("circle")].filter(c => num(c, "r") === 3).map(c => [num(c, "cx"), num(c, "cy")]);   // N, NE, E ... NW
      if (dots.length !== 8 || svg.querySelector(".overhead")) { ex(false, name + "not the usual 8 compass points, or marked straight overhead"); continue; }
      const gnd = dots.map((d, i) => [Math.sin(i * 45 * rad), Math.cos(i * 45 * rad)]), A = [], b = [];
      [0, 2, 4, 6].forEach(i => { const [X, Y] = dots[i], [x, y] = gnd[i]; A.push([X, Y, 1, 0, 0, 0, -x * X, -x * Y], [0, 0, 0, X, Y, 1, -y * X, -y * Y]); b.push(x, y); });
      const k = solve(A, b), back = ([X, Y]) => { const d = k[6] * X + k[7] * Y + 1; return [(k[0] * X + k[1] * Y + k[2]) / d, (k[3] * X + k[4] * Y + k[5]) / d]; };
      const pts = nums(paths[0].getAttribute("d")).map(back).map(([x, y]) => ({ u: x * ax[0] + y * ax[1], w: -x * ax[1] + y * ax[0], r: Math.hypot(x, y) }));
      const on = pts.filter(q => near2(q.u * q.u * s * s / R / R + q.w * q.w / R / R, 1, 0.01)), cut = R / s > 0.97;
      ex(pts.every(q => on.includes(q) || (cut && near2(q.r, 0.97, 0.004) && q.u * q.u * s * s + q.w * q.w < R * R * 1.01)), name + "the patch's edge isn't the real ellipse (or the cut isn't at the edge of the ground)");
      const ls = on.filter(q => Math.abs(q.u) > 0.5 * Math.min(0.97, R / s)).map(q => Math.abs(q.u) / Math.sqrt(Math.max(1e-9, 1 - q.w * q.w / R / R))).sort((x, y) => x - y);
      const len = cut ? ls[ls.length >> 1] : Math.max(...pts.map(q => Math.abs(q.u)));
      ex(near2(len * s / R, 1, cut ? 0.05 : 0.005) && near2(Math.max(...pts.map(q => Math.abs(q.w))), R, 0.002), name + `the patch isn't 1/sin(height) times as long as it is wide (${(len / R).toFixed(2)})`);
      (lens[hour] = lens[hour] || []).push(len);
      ex((svg.querySelectorAll("path.more").length > 0) === cut, name + "keeps-going arrows exactly when the patch is cut");
      // a separate pinhole camera, 3.2 dome-widths from the middle: the beam, angle arc, letters, small Suns and head all have to fit it
      const ca = Math.cos(a * rad), sa = Math.sin(a * rad), ce = Math.cos(e * rad), se = Math.sin(e * rad), red = [...svg.querySelectorAll("circle")].find(c => num(c, "r") === 7 && c.getAttribute("fill") === "#d7263d");
      const raw = ([x, y, z]) => { const d = 3.2 - (x * sa * ce + y * ca * ce + z * se); return [(-x * ca + y * sa) / d, (x * sa * se + y * ca * se - z * ce) / d]; };
      const far = [0, 2, 4, 6].map(i => [dots[i], raw([gnd[i][0], gnd[i][1], 0])]).sort((p, q) => Math.abs(q[1][0]) - Math.abs(p[1][0]))[0], f = (far[0][0] - num(red, "cx")) / far[1][0];
      const at = p => { const q = raw(p); return [num(red, "cx") + f * q[0], num(red, "cy") + f * q[1]]; }, hit = (p, q, t) => Math.hypot(p[0] - q[0], p[1] - q[1]) < (t || 0.2);
      ex(f > 0 && dots.every((d, i) => hit(d, at([gnd[i][0], gnd[i][1], 0]))), name + "the compass doesn't fit the camera");
      const want = [];   // points all over the beam: above the ground, inside the drawing, up to the Sun
      for (let i = 0; i < 120; i++) { const p = i * 3 * rad, w = R * Math.cos(p), h = R * Math.sin(p), E = Math.sqrt(0.97 * 0.97 - w * w);
        for (let j = 0; j <= 400; j++) { const t = -1.2 + 2.2 * j / 400, u = -h * s + t * ch, z = h * ch + t * s;
          if (z >= 0 && u >= -E) want.push(at([ax[0] * u - ax[1] * w, ax[1] * u + ax[0] * w, z])); } }
      const A1 = area(hull(want)), A2 = area(nums(beam.getAttribute("points"))), both = area(hull(want.concat(nums(beam.getAttribute("points")))));
      ex(near2(A2 / A1, 1, 0.03) && near2(both / A1, 1, 0.03), name + "the beam isn't the real round beam");
      const arc = nums(svg.querySelector("polyline.angleArc").getAttribute("points"));
      ex(hit(arc[0], at([ax[0] * 0.42, ax[1] * 0.42, 0])) && hit(arc[arc.length - 1], at(v.map(x => x * 0.42))), name + "the angle arc doesn't go from the ground to the sunlight");
      const letters = ["N", "E", "S", "W"].map(L => [...svg.querySelectorAll("text")].find(t => t.textContent === L));
      ex(letters.every((t, i) => { const q = at([Math.sin(i * 90 * rad) * 1.24, Math.cos(i * 90 * rad) * 1.24, 0]), x = num(t, "x"), y = num(t, "y") - 6;
        return near2(y, q[1], 0.2) && (near2(x, q[0], 0.2) || (near2(x, num(red, "cx"), 30.5) && near2(q[0], num(red, "cx"), 24.5))) && x > 5 && x < 435 && y > 12 && y < 298; }), name + "N, E, S or W is in the wrong place or off the picture");
      ex([...svg.querySelectorAll("circle")].some(c => num(c, "r") === 15 && hit([num(c, "cx"), num(c, "cy")], at(v))), name + "the Sun is in the wrong place");
      const ray = [...svg.querySelectorAll("line")].find(l => l.getAttribute("marker-end")), tip = at(v.map(x => x * 0.14));
      ex(hit([num(ray, "x1"), num(ray, "y1")], at(v)) && hit([num(ray, "x2"), num(ray, "y2")], tip), name + "the sunlight arrow doesn't run down the middle of the beam");
      if (a === 0 && e === 24 && hour <= 12) greens.push(+/,(\d+),/.exec(paths[0].getAttribute("fill"))[1]);
      ex([...svg.querySelectorAll("circle")].some(c => c.getAttribute("stroke") === "#222" && hit([num(c, "cx"), num(c, "cy")], at([0, 0, 0.46]))), name + "the stick figure is in the wrong place");
      ex(hour === 9 ? [...svg.querySelectorAll("circle")].some(c => num(c, "r") === 7 && hit([num(c, "cx"), num(c, "cy")], at([0, -Math.sin(LAT * rad), Math.cos(LAT * rad)]))) : true, name + "the noon mark is off the Sun's path");
    }
    for (const a of [90, 45, 30, 15, 1]) {   // the tutorial's 3D flashlight, measured on its own grid
      const svg = document.createElementNS(SVGNS, "svg"), name = `the 3D flashlight at ${a}°: `, s = Math.sin(a * rad), r = Math.sqrt(2 / Math.PI), A = [], b = []; drawTilt(svg, a);
      const box = nums(svg.querySelector("polygon.tiltGrid").getAttribute("points"));
      [[-8, -3], [8, -3], [8, 3], [-8, 3]].forEach(([x, y], i) => { const [X, Y] = box[i]; A.push([X, Y, 1, 0, 0, 0, -x * X, -x * Y], [0, 0, 0, X, Y, 1, -y * X, -y * Y]); b.push(x, y); });
      const k = solve(A, b), pts = nums(svg.querySelector("path.patch").getAttribute("d")).map(([X, Y]) => { const d = k[6] * X + k[7] * Y + 1; return [(k[0] * X + k[1] * Y + k[2]) / d, (k[3] * X + k[4] * Y + k[5]) / d]; });
      const lo = Math.min(...pts.map(q => q[0])), mid = lo + r / s, on = pts.filter(([x, y]) => near2((x - mid) ** 2 * s * s / r / r + y * y / r / r, 1, 0.01)), T = tiltShape(a), tan = Math.tan(a * rad);
      ex(!/NaN|Infinity/.test(svg.innerHTML) && on.length > 20 && pts.every(q => on.includes(q) || (a === 1 && near2(q[0], 8, 0.01))), name + "the patch isn't 1/sin(angle) times as long as it is wide");
      ex((svg.querySelectorAll("path.more").length === 1) === (a === 1) && /keeps going/.test(svg.textContent) === (a === 1), name + "marked as running off the grid only at 1°");
      ex(near2(T.lens[0] + (a === 90 ? 0 : T.lens[2] / tan), mid, 0.05), name + "the patch isn't where the beam points");
      ex(T.lens[2] - r * Math.cos(a * rad) > 0 && [0.6, TILT_BACK].every(d => T.lens[2] + d * s - 0.62 * Math.cos(a * rad) > 0), name + "the flashlight goes through the grid");
      tiltG.push(+/,(\d+),/.exec(svg.querySelector("path.patch").getAttribute("fill"))[1]);
    }
    ex(tiltG.every((g, i) => !i || g > tiltG[i - 1]), "the 3D flashlight's patch gets paler at each smaller angle");
    ex(greens.length === 6 && greens.every((g, i) => !i || g < greens[i - 1]) && greens[0] > 230, "the patch is palest near sunrise and strongest at noon");
    ex(Object.values(lens).every(l => l.length === VIEWS.length && Math.max(...l) / Math.min(...l) < 1.06), "the patch's real length doesn't change with the camera");
    for (const hour of [0, 3, 5.75, 18.25, 22]) ex(!draw(hour, 0, 24).querySelector(".patch, .beam, .more, .angleArc"), `no beam or patch at night (${hour})`);
    for (const hour of [6, 18, 6 - 1e-9, 6 + 1e-9, 18 - 1e-9, 18 + 1e-9]) { const g = draw(hour, 0, 24);
      ex(!g.querySelector(".patch, .beam, .more, .angleArc") && !/NaN|Infinity/.test(g.innerHTML) && [...g.querySelectorAll("circle")].some(c => num(c, "r") === 15), "at 6:00 the Sun is on the horizon, with no beam and no flicker");
      const sv = sideView(sunHeight(41, 0, hour), "x"); ex(/0°/.test(sv.textContent) && !/below/.test(sv.textContent) && !/NaN/.test(sv.innerHTML), "the side view at 6:00 says 0°, not below the horizon"); }
    { const g = document.createElementNS(SVGNS, "svg"); paintSky(g, { lat: LAT, al: -30 }, { basis: camBasis(0, 24), decl: 0, title: "", sub: "", label: "" });
      ex(!g.querySelector(".patch, .beam, .more, .angleArc"), "the beam and patch are off unless a sky asks for them"); }
    let cam = { a: 0, e: 24 }, low = 99, high = -99; const moves = [[0, -500], [300, 9], [-900, 2000], [5, -3], [0, -1000]];
    for (const [x, y] of moves) { cam = turnSky(cam, x, y); low = Math.min(low, cam.e); high = Math.max(high, cam.e); }
    ex(low === 5 && high === 85 && camBasis(0, low).C[2] > 0 && near2(turnSky({ a: 10, e: 30 }, 20, 10).a, 20, 1e-9) && near2(turnSky({ a: 10, e: 30 }, 20, 10).e, 34, 1e-9), "the sky camera stays between 5° and 85° up, never below the horizon");
    ex(SKY_VIEW.a === 0 && SKY_VIEW.e === 24, "the starting view is the same as before"); }
  { ex([4, 5, 8, 9].map(k => LP_TARGET.filter(t => t === k).length).join() === "11,9,7,8", "corrections: targets 4/5/8/9 have 11/9/7/8 practical questions");
    [4, 5, 8, 9].forEach(k => ex(cxKinds(k, []).oth.some(n => cxHasL1(n)), `corrections: target ${k} has a kind of question with level 1 questions (for the level-1-first tier)`));
    ex(LP_QS.length === 36, "corrections: 35 practical questions");
    for (let n = 1; n <= 35; n++) for (let k = 0; k < 3; k++) { const p = cxPic(n), q = p && p.questions[0];
      ex(q && p.questions.length === 1 && q.target === LP_TARGET[n - 1], `corrections: Q${n} gets one ${LP_ST[LP_QS[n][0]]} question on target ${LP_TARGET[n - 1]}${q ? " (got target " + q.target + ", " + q.kind + ")" : " (no picture)"}`); } }
  TABS.splice(0, TABS.length, ...REAL_TABS); TAB_TARGETS = null;   // the real list again (Lesson 2 on, Lesson 10 at the end)
  { // Lesson 2 (rotation vs. revolution) and Lesson 10 (equator, poles, hemispheres), turned on 2026-12-14 for class Tue 12/15
    const P2 = placeOf(7), P10 = placeOf(9), old = [6, 0, 1, 2, 3, 4, 5, 8];
    ex(TABS.map(t => t.id).join() === "6,7,0,1,2,3,4,5,8,9,20,21,22,23" + (U2_SHOW ? ",24,25,26,27,28,29,30" : "") && P2 === 1 && P10 === 9 && TABS.filter(t => t.id < 20).length === 10, "Lesson 2 is id 7, Lesson 10 is id 9, and it's the last Unit 3 lesson (the Unit 1 tabs come after)");
    ex(tabTargets()[P2].join() === "3" && tabTargets()[P10].join() === "6" && unlocksIn(3) === P2 && unlocksIn(6) === P10, "target 3 is in Lesson 2 only, target 6 in Lesson 10 only");
    ex(TARGET_SAY[3] === "I can tell rotation (Earth spins once a day) apart from revolution (Earth goes around the Sun once a year)." && TARGET_SAY[6] === "I can find the equator, the poles, and the hemispheres.", "targets 3 and 6 say the U3 p. 3 words");
    // opening at class time
    const sec0 = GATE_SEC, at = (sec, iso) => { GATE_SEC = sec; GATE_NOW = new Date(iso).getTime(); };
    at("Orange", "2026-12-15T09:19:00"); ex(!live(P2) && !live(P10) && !live(P2) && !live(P10), "Orange before 9:20 Tue: neither is open or due");
    const metOld = {}; old.forEach(id => metOld[id] = 20000);
    ex(!lessonOpen(metOld, P2, false, {}, old) && !lessonOpen(metOld, P10, false, {}, old) && old.every(id => lessonOpen(metOld, placeOf(id), false, {}, old)), "before class: everything that was open stays open, the new ones aren't");
    ex(stepLive(0, 1) === placeOf(0) && stepLive(placeOf(0), -1) === 0, "before class, next/previous lesson skip Lesson 2");
    at("Orange", "2026-12-15T09:20:00"); ex(live(P2) && live(P10) && P2 < 10 && P10 < 10, "Orange at 9:20 Tue: both open and due");
    ex(lessonOpen(metOld, P2, false, {}, old) && lessonOpen(metOld, P10, false, {}, old), "a student with Lessons 1 and 3-9 done can open both");
    const met8 = {}; [6, 0, 1, 2, 3, 4, 5].forEach(id => met8[id] = 20000);
    ex(lessonOpen(met8, P10, false, {}, [6, 0, 1, 2, 3, 4, 5, 8]) && !lessonDone(met8, P10), "Lesson 10 opens even if Lesson 9 isn't done (it's for class)");
    ex(old.every(id => lessonOpen(metOld, placeOf(id), false, {}, old)) && metPlaces(metOld).length === 8, "after class starts, nothing that was open is locked and nothing finished changes");
    at("Blue", "2026-12-15T13:34:00"); ex(!live(P2), "Blue: still shut at 1:34"); at("Blue", "2026-12-15T13:35:00"); ex(live(P2), "Blue: open at 1:35");
    at(null, "2026-12-15T12:45:00"); ex(!live(P2), "no section known: waits for the last class (1:35)");
    at("Green", "2026-12-15T12:40:00"); ex(live(P10), "Green: open at 12:40");
    GATE_NOW = null; GATE_SEC = sec0;
    // the review picks them up only once finished
    const both = Object.assign({ 7: 20001, 9: 20001 }, metOld);
    ex(planReview(metPlaces(metOld), {}, 20000, 60, mulberry32(5), null).every(p => p.tab !== P2 && p.tab !== P10), "the review doesn't ask about them until they're finished");
    ex(planReview(metPlaces(both), {}, 20000, 80, mulberry32(5), null).some(p => p.tab === P2) && planReview(metPlaces(both), {}, 20000, 80, mulberry32(7), null).some(p => p.tab === P10), "once finished, their questions join the review");
    // the orbit sim's controls are on the page
    ex(["orbCtl", "orbDay", "orbDayBtn", "orbYearBtn", "orbStopBtn", "orbBtn"].every(id => document.getElementById(id)) && !document.querySelector("#orbCtl [data-mode]"), "the sim's buttons and slider exist (no spin-only / orbit-only buttons)");
    const sim = mode => { const g = document.createElementNS(SVGNS, "svg"); drawOrbitSim(g, { day: 91, mode, fast: false }); return g; };
    ex(["both", "spin", "orbit"].every(m => !/NaN|Infinity|undefined/.test(sim(m).innerHTML.replace(/data:[^"]*/g, ""))), "the sim draws in every mode");   // 12/23: skip embedded image data (its base64 held "NaN" by chance)
    { let r = 11; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
      ["3", "6"].forEach(k => [1, 2].forEach(n => { const p = drillPicture(k, n, rand, TABS.map((t, i) => i).filter(live));
        ex(p && p.questions.length && p.questions.every(q => String(q.target) === k && q.level === n), `a Target ${k} Level ${n} drill picture (new lessons)`); })); }
    { let r = 13; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;   // Unit 1 (2026-12-15)
      U1_LIVE.map(String).forEach(k => [1, 2].forEach(n => { const p = drillPicture(k, n, rand, TABS.map((t, i) => i).filter(live));
        ex(p && p.questions.length && p.questions.every(q => String(q.target) === k && q.level === n), `a Target ${k} Level ${n} drill picture (Unit 1)`); }));
      ex(Object.keys(U1_TARGETS).every(k => !!TARGETS[k] === U1_LIVE.includes(+k)), "only the Unit 1 targets with questions are practice targets");
      // Unit 2 (2026-12-23): every practice target has both strands, and the log words fit
      if (U2_SHOW) { U2_PRACTICE.map(String).forEach(k => [1, 2].forEach(n => { const p = drillPicture(k, n, rand, TABS.map((t, i) => i).filter(live));
          ex(p && p.questions.length && p.questions.every(q => String(q.target) === k && q.level === n), `a Target ${k} Level ${n} drill picture (Unit 2)`); }));
        const w2 = []; for (let i = 0; i < 300; i++) [placeOf(24), placeOf(25), placeOf(26), placeOf(27), placeOf(28), placeOf(29), placeOf(30)].forEach(t => (generate(t, i) || { questions: [] }).questions.forEach(q => w2.push(`T${q.target} L${q.level} ${q.kind}`)));
        ex(w2.length && w2.every(w => w.length < 60), "every Unit 2 question's log word is under 60 characters");
        ex(Object.keys(U2_TARGETS).every(k => !!TARGETS[k] === U2_PRACTICE.includes(+k)), "only the Unit 2 targets with questions are practice targets"); }
      const words = []; for (let i = 0; i < 300; i++) [placeOf(20), placeOf(21), placeOf(22), placeOf(23)].forEach(t => (generate(t, i) || { questions: [] }).questions.forEach(q => words.push(`T${q.target} L${q.level} ${q.kind}`)));
      ex(words.length && words.every(w => w.length < 60), "every Unit 1 question's log word is under 60 characters");
      const u1 = [placeOf(20), placeOf(21)], metU1 = { 20: 20001 };
      ex(planReview(metPlaces({ 6: 20000 }), {}, 20000, 60, mulberry32(5), null).every(p => !u1.includes(p.tab)) && planReview(metPlaces(metU1), {}, 20000, 60, mulberry32(5), null).some(p => p.tab === u1[0]),
        "a Unit 1 tab joins the review once it's been done, not before"); }
    ex(/Rotations \(spins\): 91/.test(sim("both").textContent) && /Rotations \(spins\): 0/.test(sim("orbit").textContent), "the counters: 91 days = 91 spins; orbit only = no spins");
    const s05 = sunFrom(...orbAt(0.5)), noonOff = mod(ORB_CITY.lon + orbPsi(0.5, "both") - orbSunAl(s05) + 180, 360) - 180;
    ex(near2(noonOff, 0, 1e-6) && orbCityDay(orbPsi(0.5, "both"), s05) && !orbCityDay(orbPsi(0, "both"), sunFrom(...orbAt(0))), "at noon the red city faces the Sun; at midnight it's in the night");
    const poleSun = d => dot(ORB_AX.Z, orbSunE(sunFrom(...orbAt(d))));
    ex(near2(poleSun(0), 0, 1e-9) && near2(poleSun(ORB_YEAR / 2), 0, 1e-9) && poleSun(ORB_YEAR / 4) > 0.39 && poleSun(ORB_YEAR * 3 / 4) < -0.39, "the tilt: equinox at day 0 and half a year later, North Pole toward the Sun at a quarter year (June), away at three quarters (December)");
    const dayLen = d => { let n = 0; for (let h = 0; h < 96; h++) if (orbCityDay(orbPsi(d + h / 96, "both"), sunFrom(...orbAt(d + h / 96)))) n++; return n / 4; };
    ex(Math.abs(dayLen(0) - 12) <= 0.5 && dayLen(91) > 14 && dayLen(274) < 10, "the red city's day: about 12 hours at the equinox, long in June, short in December");
    ex(orbDate(0) === "Mar 20" && orbDate(91) === "Jun 19" && orbDate(365) === "Mar 20", "the dates: day 0 = Mar 20, a year later Mar 20 again");
    const night = orbNightPath(0, 0, 1, [Math.cos(0.3), Math.sin(0.3), 0]); ex(!!night && !/NaN/.test(night), "the night half draws");

  }
  out = `targets checks: ${tbad} broken · level rules: ${lb.length} broken${lb.length ? "\n   ✗ " + lb.join("\n   ✗ ") : ""}\n` + out;
  document.body.innerHTML = "<pre id='st'></pre>"; document.getElementById("st").textContent = out; document.title = "selftest done";
  return;
}

// ---------- page ----------
const $ = id => document.getElementById(id);
const st = { tab: placeOf(0), prob: null, qi: 0, tries: 0, done: false, wrong: [], shown: null, fb: null, right: 0, total: 0, firstIdea: null,
  t0: null, t1: null, tDone: null, rd: null };   // answer timing (2026-12-23): question shown, first pick, answer shown; rd = secs the last answer stayed up before Next
// Looking back (2026-12-02): hist = the questions finished since this lesson, review or practice started (this visit only);
// look = { i, live } while a finished question is shown again (live = the question to go back to; null = back to the done screen);
// endScreen redraws the done screen.
let hist = [], look = null, endScreen = null;

// ---------- results: the student's targets, and the queue for the teacher's Sheet ----------
if (!ONLINE && params.get("fresh")) {   // offline only (Adam, 2026-12-08): ?fresh=1 wipes this page's saved progress, then reloads without it
  try { Object.keys(localStorage).filter(k => k.startsWith("u3pp")).forEach(k => localStorage.removeItem(k)); } catch (e) { }
  params.delete("fresh"); location.replace(location.pathname + (params.toString() ? "?" + params : "")); }
let T = store.get(TKEY, { updated: 0, t: {}, cur: { n: 0, right: 0 } });
const Q = store.get("u3pp-queue", { answers: [], sessions: [] });
let dirty = false, syncTimer = null, syncing = false;
// ---------- combining two saved copies (2026-12-01) ----------
// Two tabs or two Chromebooks can each hold a copy. Nothing finished in either one is lost, and combining a copy with
// an older version of itself changes nothing. The same code is in the vocab page and the practice page: change both.
const secOf = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 1000) % 86400;   // second of the day: with its day (d), tells answers apart
const canon = v => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(j => [j, x[j]])) : x);
const sameCopy = (a, b) => canon(Object.assign({}, a, { updated: 0, sum: 0 })) === canon(Object.assign({}, b, { updated: 0, sum: 0 }));
const union = (a, b) => [...new Set([...(a || []), ...(b || [])])].sort((x, y) => x - y);
function mergeLog(a, b) {   // a = from the newer copy. Answers from before 2026-12-01 have no second (s): keep the longer list of those
  a = a || []; b = b || [];
  const old = l => l.filter(x => x.s == null), oa = old(a), ob = old(b), id = x => [x.d, x.s, x.lv, x.ok].join(), inA = new Set(a.map(id));
  const timed = [...a.filter(x => x.s != null), ...b.filter(x => x.s != null && !inA.has(id(x)))];
  return [...(ob.length > oa.length ? ob : oa), ...timed].sort((x, y) => x.d - y.d || (x.s == null ? -1 : x.s) - (y.s == null ? -1 : y.s));
}
function mergeCopies(x, y) {
  const [a, b] = (y.updated || 0) > (x.updated || 0) ? [y, x] : [x, y], out = Object.assign({}, b, a);   // a = the newer copy
  out.t = {};
  new Set([...Object.keys(a.t || {}), ...Object.keys(b.t || {})]).forEach(k => {
    const ea = (a.t || {})[k], eb = (b.t || {})[k];
    out.t[k] = Object.assign({}, eb, ea, { log: trimLog(mergeLog((ea || {}).log, (eb || {}).log)) });
  });
  if (a.rd || b.rd) { const r = union(a.rd, b.rd); out.rd = r.filter(d => d > r[r.length - 1] - 30); }
  if (a.op || b.op) out.op = [...new Set([...(a.op || []), ...(b.op || [])])];
  if (a.met || b.met) { out.met = Object.assign({}, b.met, a.met); Object.keys(b.met || {}).forEach(k => { out.met[k] = Math.min(out.met[k], b.met[k]); }); }
  if (a.sr || b.sr) {   // self-ratings: for a day in both copies, the newer copy's
    out.sr = Object.assign({}, b.sr, a.sr);
    Object.keys(b.sr || {}).forEach(k => { const A = (a.sr || {})[k] || [], days = new Set(A.map(r => r.d));
      out.sr[k] = [...b.sr[k].filter(r => !days.has(r.d)), ...A].sort((p, q) => p.d - q.d).slice(-10); });
  }
  if (a.pp || b.pp) {   // practice practicals turned in, from both copies (one per start time)
    const seen = new Set();
    out.pp = [...(b.pp || []), ...(a.pp || [])].filter(r => r && r.at && !seen.has(r.at) && seen.add(r.at)).sort((x, y) => x.at - y.at).slice(-10);   // PP_KEEP
  }
  if (a.cx || b.cx) { out.cx = Object.assign({}, b.cx, a.cx);   // lab practical questions corrected, from either copy
    Object.keys(b.cx || {}).forEach(n => { if (Number(b.cx[n]) > Number(out.cx[n])) out.cx[n] = b.cx[n]; }); }   // the later day (2026-12-18: lp.redo)
  if (a.rv && b.rv) {   // today's review: the copy that got further
    const far = r => [r.d, r.extra ? 1 : 0, r.extra ? 0 : r.done ? 1 : 0, r.extra ? 0 : r.n || 0], fa = far(a.rv), fb = far(b.rv), i = fa.findIndex((v, j) => v !== fb[j]);
    out.rv = i >= 0 && fb[i] > fa[i] ? b.rv : a.rv;
  }
  const la = a.ls && !("i" in a.ls) ? a.ls : {}, lb = b.ls && !("i" in b.ls) ? b.ls : {}, ls = {};   // lessons in progress
  const past = (me, them, k) => !(me.met || {})[k] && (them.met || {})[k];   // the other copy already finished it
  new Set([...Object.keys(la), ...Object.keys(lb)]).forEach(k => {
    const ra = past(a, b, k) ? null : la[k], rb = past(b, a, k) || (!la[k] && (out.met || {})[k]) ? null : lb[k];
    if (ra && rb && (out.met || {})[k]) ls[k] = ra;   // doing a finished lesson again: each time starts over
    else if (ra && rb) ls[k] = Object.assign({}, rb, ra, { pics: Math.max(ra.pics || 0, rb.pics || 0) }, ra.tour || rb.tour ? { tour: 1 } : {});
    else if (ra || rb) ls[k] = ra || rb;
  });
  if (a.ls || b.ls) out.ls = ls;
  return out;
}
let base = 0, onDevice = T.updated || 0;   // the version of the Sheet's copy and of this device's copy that this tab has seen
function putT() {   // save on this device; another tab may have saved here since
  const d = store.get(TKEY, null);
  T.updated = Math.max(Date.now(), (T.updated || 0) + 1, ((d || {}).updated || 0) + 1);   // first, so what was just done here counts as newer
  if (d && d.t && (d.updated || 0) !== onDevice) T = mergeCopies(T, d);
  onDevice = T.updated; store.set(TKEY, T);
}
function combine(theirs) {   // theirs = the Sheet's copy
  base = theirs.updated || 0;
  const both = mergeCopies(T, theirs);
  if (sameCopy(both, theirs)) { T = theirs; dirty = false; }
  else { both.updated = Math.max(Date.now(), (T.updated || 0) + 1, base + 1); T = both; dirty = true; }
  onDevice = T.updated; store.set(TKEY, T);
}
function logAnswer(q, ok, got) {   // once per finished question; got = right in the end
  // Timing and the second try (Adam, 2026-12-23: save "right with hint separately from wrong with hint", and "how quickly they click
  // through after a wrong answer explicitly"). got: right in the end (null when unknown). s1: secs from the question showing to the
  // first pick. s2: secs from a wrong first pick to the second pick. rd: secs the LAST answer stayed up before Next was pressed.
  const now = Date.now(), live = st.t0 != null && st.t1 != null, secs = ms => Math.round(ms / 100) / 10;
  const tm = { got: live ? got === true : null, s1: live ? secs(st.t1 - st.t0) : null, s2: live && st.tries > 0 ? secs(now - st.t1) : null, rd: st.rd };
  st.rd = null;
  if (q.lpq) {   // a practical question on its own station (corrections): recorded with what was picked, not counted toward a target
    const pick = (st.firstPick || []).map(i => q.choices[i] ? String(q.choices[i][0]).replace(/<[^>]*>/g, "") : "").join(" + ").slice(0, 80);
    if (ONLINE) Q.answers.push(Object.assign({ unit: TUNIT, word: `Practical Q${q.lpq}`, step: "correction", ok, hinted: st.tries > 0, idea: "", pick, at: Date.now() }, tm));
    return;
  }
  if (!q.target) return;
  const e = T.t[q.target] || (T.t[q.target] = { log: [] }), idea = ok ? null : st.firstIdea, at = Date.now();
  const two = q.choices.length === 2 && !q.multi;   // a guess is right half the time: the level rule asks for more of these
  e.log.push(Object.assign({ d: today(), s: secOf(at), lv: q.level, ok, idea }, two ? { two: 1 } : {}, st.prob && st.prob.ck ? { ck: st.prob.ck } : {})); e.log = trimLog(e.log);
  if (st.review && T.rv) T.rv.n++;
  if (st.drill) { st.drill.done++; if (ok) st.drill.right++; }
  T.cur = T.cur || { n: 0, right: 0 }; T.cur.n++; if (ok) T.cur.right++;
  if (st.cx && st.cx.stage === "try") cxCount(q, ok, got);   // corrections: the streak (got = right in the end, after a hint)
  // pick = what the student picked first, as the choice's words (Adam, 2026-12-07: "record which answer they picked")
  const pick = (st.firstPick || []).map(i => q.choices[i] ? String(q.choices[i][0]).replace(/<[^>]*>/g, "") : "").join(" + ").slice(0, 80);
  if (ONLINE) Q.answers.push(Object.assign({ unit: TUNIT, word: `T${q.target} L${q.level} ${q.kind}`, step: "target", ok, hinted: st.tries > 0, idea: idea || "", pick, at }, tm));
  if (T.cur.n >= SESSION_N) {   // every 10 answers counts as one session for points
    if (ONLINE) Q.sessions.push({ unit: TUNIT, n: T.cur.n, right: T.cur.right, at });
    T.cur = { n: 0, right: 0 };
  }
  putT(); store.set("u3pp-queue", Q);
  dirty = true; syncSoon(); drawTargets(); drawHomework();
}
function showSaved(state) {
  if (!ONLINE) return;
  const el = $("saved"); el.hidden = false; el.className = state;
  el.textContent = { ok: "Saved ✓", busy: "Saving…", err: "Not saved yet. Will try again." }[state];
}
function syncSoon(ms) { if (!ONLINE) return; clearTimeout(syncTimer); syncTimer = setTimeout(sync, ms == null ? 1500 : ms); }
function levelsOut() {   // per target: [band 1-4, Read it %, Use it %, idea counts in the last 10, latest self-rating, next check day]
  const day = today(), out = {}; Object.keys(T.t).forEach(k => { const log = T.t[k].log, sr = (T.sr || {})[k] || [], x = tInfo(log, day);
    out[k] = [x.band, x.s[1].pct, x.s[2].pct, tIdeaCounts(log), sr.length ? sr[sr.length - 1].r : null, x.next]; });
  const w0 = weekStart(today());
  out.review = (T.rd || []).filter(d => d >= w0 - 7);   // review days, this week and last
  out.goal = reviewGoal(T.t, metTabs(), today());       // this week's goal for this student: 5 or 3 days
  return out;
}
function sync() {
  if (syncing) return syncSoon(1000);
  const nA = Q.answers.length, nS = Q.sessions.length, sendState = dirty, sentAt = T.updated;
  if (!sendState && !nA && !nS) return;
  const units = sendState ? { [TUNIT]: { state: JSON.stringify(T), levels: JSON.stringify(levelsOut()), base } } : {};
  syncing = true; showSaved("busy");
  google.script.run
    .withSuccessHandler(r => {
      const old = (r && r.old && r.old[TUNIT]) || null;   // not saved, because the Sheet had a copy this tab hadn't seen
      syncing = false;
      Q.answers.splice(0, nA); Q.sessions.splice(0, nS); store.set("u3pp-queue", Q);
      if (old) {
        let t = null; try { t = JSON.parse(old); } catch (e) { }
        if (t && t.t) { combine(t); drawTargets(); drawHomework(); } else base = Number((t || {}).updated) || 0;
      } else if (sendState) { base = sentAt; if (T.updated === sentAt) dirty = false; }   // changed again meanwhile -> send again
      showSaved(dirty ? "busy" : "ok");
      if (dirty || Q.answers.length || Q.sessions.length) syncSoon();
    })
    .withFailureHandler(() => { syncing = false; showSaved("err"); syncSoon(15000); })
    .saveMine({ units, answers: Q.answers.slice(0, nA), sessions: Q.sessions.slice(0, nS) });
}
function merge(r) {   // combine the Sheet's copy with this device's (e.g. the student used another Chromebook)
  let theirs = null;
  try { theirs = JSON.parse(((r || {}).units || {})[TUNIT]); } catch (e) { }
  if (theirs && theirs.t) combine(theirs);
  else if (T.updated) dirty = true;   // not in the Sheet yet: send it
}
// ---------- a picture for each target (Adam, 2026-12-05: "visuals to go along with each target, to try to help make it more
// clear what each one is actually about") ----------
// Used by My targets and the self-rating screens. The 12/2 rule: "picture from the lesson, but if a lesson includes multiple
// targets, the target needs to be clear from the picture", so each one shows only its own target: no letters, no questions.
// Drawn once by the page's own engine with fixed settings, then kept as SVG text (ids renamed so copies on one screen don't clash).
// Unit 1 target pictures (2026-12-15, plan step 5): drawn in SVG with the sims' look (H2O = red oxygen, two white hydrogens;
// ice's structure as dashed lines; the energy bars' colors), big enough to read small. Each shows only its own target.
const U1P = (function () {
  const S = 2.2, D = 20 * S, SQ3 = Math.sqrt(3), HALF = 52.25 * Math.PI / 180;
  const mol = (g, x, y, a) => {
    [a - HALF, a + HALF].forEach(t => el("circle", { cx: x + 6.8 * S * Math.cos(t), cy: y + 6.8 * S * Math.sin(t), r: 3.6 * S, fill: "#fff", stroke: "#777", "stroke-width": 2 }, g));
    el("circle", { cx: x, cy: y, r: 6 * S, fill: "#D9443A", stroke: "#8F2A23", "stroke-width": 2 }, g);
  };
  const box = (g, x0, x1, top, floor, lid) => {
    el("rect", { x: x0, y: top, width: x1 - x0, height: floor - top, fill: "#F7FAFD" }, g);
    el("path", { d: `M${x0 - 3},${top} L${x0 - 3},${floor + 3} L${x1 + 3},${floor + 3} L${x1 + 3},${top}`, fill: "none", stroke: "#444", "stroke-width": 6 }, g);
    if (lid) el("rect", { x: x0 - 10, y: top - 12, width: x1 - x0 + 20, height: 10, fill: "#666" }, g);
  };
  const ice = (g, x0, floor, w, h) => {   // a honeycomb block, bottom-left at (x0, floor)
    const raw = [];
    for (let j = -3; j < 8; j++) for (let i = -5; i < 10; i++) { const bx = i * SQ3 * D + j * SQ3 * D / 2, by = j * 1.5 * D; raw.push([bx, by], [bx, by + D]); }
    let pts = raw.filter(([x, y]) => x >= -0.1 && x <= w && y >= -0.1 && y <= h);
    const nb = (a, b) => Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - D) < 0.5;
    for (let k = 0; k < 6; k++) pts = pts.filter(a => pts.filter(b => b !== a && nb(a, b)).length >= 2);
    const mx = Math.min(...pts.map(q => q[0])), my = Math.min(...pts.map(q => q[1])), P = pts.map(([x, y]) => [x0 + x - mx, floor - (y - my)]);
    let d = ""; pts.forEach((a, i) => pts.forEach((b, j) => { if (j > i && nb(a, b)) d += `M${P[i][0]},${P[i][1]}L${P[j][0]},${P[j][1]}`; }));
    el("path", { d, stroke: "#1C7ED6", "stroke-width": 6, "stroke-dasharray": "9 6", fill: "none" }, g);
    P.forEach(([x, y], i) => mol(g, x, y, i % 2 ? Math.PI / 2 : 37.75 * Math.PI / 180));
    return P;
  };
  const liquid = (g, x0, x1, floor, n, fill) => {   // close together and jumbled, from the floor up
    const step = 21 * S, cols = Math.max(1, Math.floor((x1 - x0 - 10) / step)), rows = Math.ceil(n / cols), top = floor - rows * step * 0.87 - 8;
    if (fill) el("rect", { x: x0, y: top, width: x1 - x0, height: floor - top, fill: "rgba(51,133,224,0.35)" }, g);
    for (let i = 0; i < n; i++) mol(g, x0 + 4 + step / 2 + (i % cols) * step + (Math.floor(i / cols) % 2) * step / 3 + (rng() - 0.5) * 8,
      floor - step / 2 - Math.floor(i / cols) * step * 0.87 + (rng() - 0.5) * 6, rng() * 6.3);
    return top;
  };
  const gas = (g, x0, x1, top, floor, n) => {   // far apart
    const at = [];
    for (let t = 0; at.length < n && t < 2000; t++) {
      const x = x0 + 22 + rng() * (x1 - x0 - 44), y = top + 22 + rng() * (floor - top - 44);
      if (at.every(([a, b]) => Math.hypot(a - x, b - y) > 70)) at.push([x, y]);
    }
    at.forEach(([x, y]) => mol(g, x, y, rng() * 6.3));
  };
  const plunger = (g, x0, x1, y) => { const cx = (x0 + x1) / 2;
    el("rect", { x: cx - 6, y: y - 70, width: 12, height: 62, fill: "#8A8F96" }, g); el("rect", { x: cx - 48, y: y - 82, width: 96, height: 14, fill: "#555" }, g);
    el("rect", { x: x0 + 1, y: y - 10, width: x1 - x0 - 2, height: 12, fill: "#9AA1A9", stroke: "#555", "stroke-width": 2 }, g); };
  const before = (g, x0, x1, y) => el("path", { d: `M${x0 - 40},${y}L${x0 - 6},${y}M${x1 + 6},${y}L${x1 + 40},${y}`, stroke: "#E8590C", "stroke-width": 4, "stroke-dasharray": "10 7" }, g);
  const lab = (g, x, y, t, o) => text(g, x, y, t, Object.assign({ "text-anchor": "middle", "font-size": 30, "font-weight": 700, fill: "#222" }, o || {}));
  const arrow = (g, x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 18;
    el("path", { d: `M${x1},${y1}L${x2 - h * 0.8 * Math.cos(a)},${y2 - h * 0.8 * Math.sin(a)}`, stroke: c, "stroke-width": w || 6 }, g);
    el("path", { d: `M${x2},${y2}L${x2 - h * Math.cos(a - 0.5)},${y2 - h * Math.sin(a - 0.5)}L${x2 - h * Math.cos(a + 0.5)},${y2 - h * Math.sin(a + 0.5)}Z`, fill: c }, g); };
  const bars = (g, ke, pe, up) => {   // the sims' energy bars
    [[250, ke, "#E8590C", "Kinetic"], [470, pe, "#7048E8", "Potential"]].forEach(([x, f, c, t], i) => {
      el("rect", { x: x - 55, y: 120, width: 110, height: 300, fill: "#fff", stroke: "#999", "stroke-width": 3 }, g);
      el("rect", { x: x - 55, y: 420 - 300 * f, width: 110, height: 300 * f, fill: c }, g);
      lab(g, x, 465, t);
      if (up === i) arrow(g, x, 420 - 300 * f - 10, x, 420 - 300 * f - 80, "#222");
    });
  };
  const curve = (g, flats) => {   // the heating curve: temperature over time
    el("path", { d: "M120,80 L120,470 L780,470", fill: "none", stroke: "#444", "stroke-width": 4 }, g);
    text(g, 450, 515, "Time", { "text-anchor": "middle", "font-size": 28, fill: "#444" });
    text(g, 90, 275, "Temperature", { "text-anchor": "middle", "font-size": 28, fill: "#444", transform: "rotate(-90 90 275)" });
    const pts = [[130, 440], [230, 360], [360, 360], [450, 220], [650, 220], [760, 110]];
    el("polyline", { points: pts.map(q => q.join(",")).join(" "), fill: "none", stroke: "#E03131", "stroke-width": 7, "stroke-linejoin": "round" }, g);
    if (flats) [[pts[1], pts[2], "0 °C"], [pts[3], pts[4], "100 °C"]].forEach(([a, b, t]) => {
      el("path", { d: `M${a[0]},${a[1]}L${b[0]},${b[1]}`, stroke: "#7048E8", "stroke-width": 14, "stroke-linecap": "round" }, g);
      lab(g, (a[0] + b[0]) / 2, a[1] - 22, t, { fill: "#5f3dc4" });
      el("path", { d: `M120,${a[1]}L${a[0]},${a[1]}`, stroke: "#adb5bd", "stroke-width": 2, "stroke-dasharray": "6 6" }, g);
    });
    return pts;
  };
  return {
    101: g => { box(g, 300, 600, 110, 400, true); gas(g, 300, 600, 110, 400, 10);   // the vapor is still there: it still has mass
      el("rect", { x: 250, y: 408, width: 400, height: 24, fill: "#868e96" }, g); el("rect", { x: 300, y: 432, width: 300, height: 60, fill: "#495057" }, g);
      el("rect", { x: 380, y: 443, width: 140, height: 38, fill: "#d3f9d8" }, g); lab(g, 450, 472, "100 g", { "font-size": 28 }); },
    102: g => { box(g, 150, 330, 80, 480); liquid(g, 150, 330, 480, 12, true); box(g, 430, 800, 300, 480); liquid(g, 430, 800, 480, 12, true); },
    103: g => { el("path", { d: "M80,482L380,482", stroke: "#444", "stroke-width": 6 }, g); ice(g, 90, 470, 290, 230); lab(g, 230, 540, "Solid");
      box(g, 500, 800, 250, 480); liquid(g, 500, 800, 480, 12, true); lab(g, 650, 540, "Liquid"); },
    104: g => { box(g, 110, 380, 120, 480); plunger(g, 110, 380, 330); before(g, 110, 380, 122); gas(g, 110, 380, 330, 480, 7); lab(g, 245, 540, "Gas");
      box(g, 520, 790, 120, 480); const t = liquid(g, 520, 790, 480, 10, true); plunger(g, 520, 790, t); before(g, 520, 790, t); lab(g, 655, 540, "Liquid"); },
    105: g => { [[60, "Solid"], [340, "Liquid"], [620, "Gas"]].forEach(([x, t], i) => { el("rect", { x, y: 120, width: 240, height: 340, fill: "#F7FAFD", stroke: "#444", "stroke-width": 5 }, g);
      if (i === 0) ice(g, x + 20, 440, 200, 200); else if (i === 1) liquid(g, x, x + 240, 452, 10); else gas(g, x, x + 240, 120, 460, 6); lab(g, x + 120, 510, t); }); },
    106: g => bars(g, 0.55, 0.35),
    107: g => { box(g, 250, 650, 110, 420); gas(g, 250, 650, 110, 420, 8);   // heat in, molecules speed up (motion lines), thermometer up
      g.querySelectorAll("circle[fill='#D9443A']").forEach(c => { const x = +c.getAttribute("cx"), y = +c.getAttribute("cy"); el("path", { d: `M${x - 22},${y}L${x - 58},${y}M${x - 22},${y - 10}L${x - 46},${y - 10}M${x - 22},${y + 10}L${x - 46},${y + 10}`, stroke: "#adb5bd", "stroke-width": 4 }, g); });
      for (let i = 0; i < 5; i++) el("path", { d: `M${300 + i * 75},490 q-14,-26 0,-52 q14,26 0,52Z`, fill: "#fd7e14" }, g);
      lab(g, 450, 540, "Heat in", { fill: "#c92a2a" }); el("rect", { x: 712, y: 110, width: 28, height: 300, rx: 14, fill: "#fff", stroke: "#555", "stroke-width": 3 }, g);
      el("rect", { x: 718, y: 170, width: 16, height: 240, fill: "#E03131" }, g); el("circle", { cx: 726, cy: 425, r: 26, fill: "#E03131", stroke: "#555", "stroke-width": 3 }, g); arrow(g, 780, 330, 780, 180, "#E03131"); },
    108: g => { [[150, "Ice"], [450, "Liquid"], [750, "Vapor"]].forEach(([x, t]) => { el("rect", { x: x - 105, y: 250, width: 210, height: 80, rx: 16, fill: "#e7f5ff", stroke: "#1C7ED6", "stroke-width": 4 }, g); lab(g, x, 302, t); });
      [[150, 450, "melting", "freezing"], [450, 750, "boiling", "condensation"]].forEach(([a, b, up, dn]) => {
        arrow(g, a + 60, 235, b - 60, 235, "#E8590C"); lab(g, (a + b) / 2, 210, up, { "font-size": 26, fill: "#c2410c" });
        arrow(g, b - 60, 345, a + 60, 345, "#1C7ED6"); lab(g, (a + b) / 2, 390, dn, { "font-size": 26, fill: "#1864ab" }); }); },
    109: g => { el("path", { d: "M80,482L800,482", stroke: "#444", "stroke-width": 6 }, g); const P = ice(g, 90, 470, 290, 230);   // molecules breaking out of the structure
      const right = Math.max(...P.map(q => q[0]));
      [[right + 170, 300], [right + 230, 420], [right + 280, 200], [right + 150, 140]].forEach(([x, y], i) => { mol(g, x, y, i); arrow(g, right + 30, y + (i % 2 ? 12 : -12), x - 36, y, "#868e96", 5); }); },
    110: g => { bars(g, 0.45, 0.45, 1); for (let i = 0; i < 4; i++) el("path", { d: `M${310 + i * 60},560 q-12,-22 0,-44 q12,22 0,44Z`, fill: "#fd7e14" }, g); },
    111: g => { const P = curve(g, false); [[0, 1, "Ice"], [2, 3, "Liquid"], [4, 5, "Vapor"]].forEach(([a, b, t]) => lab(g, (P[a][0] + P[b][0]) / 2 + 40, (P[a][1] + P[b][1]) / 2 + 20, t, { "font-size": 26 })); },
    112: g => curve(g, true)
  };
})();
const TPIC_DRAW = {
  1: svg => drawFrame(svg, null),
  4: svg => {   // day and night: the lit half, the night half, the spin, the Sun. No compasses (those are Target 5).
    const sc = mkScene(makeCam(90, 90), true);
    drawGlobe(svg, sc, { cities: [], spin: true, arrows: true });
    const d = sc.D([1, 0, 0]), n = Math.hypot(d[0], d[1]) || 1, at = f => [sc.cx + f * 0.58 * sc.R * d[0] / n, sc.cy + f * 0.58 * sc.R * d[1] / n - 70];
    [[1, "Day"], [-1, "Night"]].forEach(([f, s]) => text(svg, at(f)[0], at(f)[1], s, Object.assign({ "text-anchor": "middle", "font-size": 30, "font-weight": 700, fill: f > 0 ? "#7a5c00" : "#fff" }, f > 0 ? HALO : {})));
  },
  5: svg => {   // directions on a globe: cities with their own compasses, no Sun
    const sc = mkScene(makeCam(0, 90), false);
    drawGlobe(svg, sc, { cities: [{ lat: 40, al: -60, compass: true }, { lat: 35, al: 70, compass: true }, { lat: 55, al: 170, compass: true }] });
  },
  8: svg => {   // where the Sun is: one city in the morning, its compass, the light coming in from the Sun. Taken from the One city
    // lesson's own pictures (seeded, so always the same one), which are checked so the right compass arm points at the Sun.
    const tab = TABS.findIndex(t => t.id === 1);
    for (let s = 1; s < 400; s++) {
      const p = generate(tab, s), c = p && p.view && p.view.pic.cities[0], e = p && p.view && p.view.sc.cam.e;
      if (!c || c.cat !== "morning" || !(e >= 25 && e <= 45) || c.lat < 35) continue;
      drawGlobe(svg, p.view.sc, { cities: [Object.assign({}, c, { letter: null })], arrows: true });
      return;
    }
  },
  9: svg => drawFlash(svg, [90, 30], null, null),   // direct vs. spread-out light on grid paper (no NYC sky: PP_NOTHUMB)
  ...U1P,
  ...U2P
};
const TPIC = {};
function targetPic(k) {
  if (k in TPIC) return TPIC[k];
  if (!TPIC_DRAW[k]) return (TPIC[k] = "");
  const svg = document.createElementNS(SVGNS, "svg"), keep = [rng, PP_NOTHUMB, LAND_ON, COMPASS_ON, SPIN_H];
  svg.setAttribute("viewBox", "0 0 900 580"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Target " + k + ": " + P3_TARGETS[k]);
  try { rng = mulberry32(4242 + +k); PP_NOTHUMB = true; LAND_ON = false; COMPASS_ON = true; SPIN_H = 0; TPIC_DRAW[k](svg); }
  catch (e) { return (TPIC[k] = ""); }
  finally { [rng, PP_NOTHUMB, LAND_ON, COMPASS_ON, SPIN_H] = keep; }
  try {   // crop to what was drawn (inside the 900 x 580 picture), so a globe fills a small picture
    svg.style.cssText = "position:absolute;left:-9999px;top:0;width:900px;height:580px;visibility:hidden"; document.body.appendChild(svg);
    const b = svg.getBBox(), x0 = Math.max(0, b.x - 10), y0 = Math.max(0, b.y - 10), x1 = Math.min(900, b.x + b.width + 10), y1 = Math.min(580, b.y + b.height + 10);
    svg.remove(); svg.removeAttribute("style");
    if (x1 - x0 > 100 && y1 - y0 > 100) svg.setAttribute("viewBox", `${Math.round(x0)} ${Math.round(y0)} ${Math.round(x1 - x0)} ${Math.round(y1 - y0)}`);
  } catch (e) { svg.remove(); svg.removeAttribute("style"); }
  return (TPIC[k] = svg.outerHTML.replace(/\bid="([^"]+)"/g, `id="tp${k}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#tp${k}-$1)`).replace(/href="#([^"]+)"/g, `href="#tp${k}-$1"`));
}

// "My targets" (Adam, 2026-11-29): U3 p. 3 targets 1-9 by number. For each target the site checks: the rubric word, then
// a box per question level (called Step 1 and Step 2 until 2026-12-01, Adam): right on the first try out of the last 10, and how many
// in a row. Border = the step's color; a bar fills toward 10 of the last 10. No "easy"/"tricky" (students who struggle
// with Level 1 shouldn't be told it's easy) and no descriptions: the numbers are more neutral.
const P3_TARGETS = { 1: "The three causes", 2: "Sunlight adds heat", 3: "Rotation vs. revolution", 4: "Day and night",
  5: "Directions on a globe", 6: "Equator, poles, hemispheres", 7: "Latitude and longitude", 8: "Where the Sun is", 9: "Direct sunlight", ...U1_TARGETS,
  ...(U2_SHOW ? U2_TARGETS : {}) };
const BONUS = { 7: true };   // beyond what the practical needs (Adam, 2026-11-29)
// Units on My targets (step 7, 2026-12-16; mockup layout approved by Adam 12/15): a card per unit on top, then the picked
// unit's targets, grouped by topic. Ids: Unit 3 = 1-9, Unit 1 = 101-112, shown to students as Unit 1 Target 1-12.
// Unit names and the Unit 1 topic groups are Claude's (from the mockup), not confirmed.
const UNITS = [
  { u: 0, name: "Brain Frames" },
  { u: 1, name: "Matter and Energy: Water", topics: [["Phases of matter", [101, 102, 103, 104, 105]], ["Energy", [106, 107]],
    ["Phase changes", [108, 109, 110]], ["Heating and cooling water", [111, 112]]] },
  { u: 2, name: "Matter and Energy: Fire", topics: U2_SHOW ? [["Changes", [202, 203]], ["Energy", [204, 205]], ["The candle", [206, 207, 208, 209]], ["Fossil fuels", [210]]] : undefined },   // (2026-12-23; Target 1 is Unit 1's Target 8)
  { u: 3, name: "Earth's Rotation", topics: [["", [1, 2, 3, 4, 5, 6, 7, 8, 9]]] }];
const tUnit = k => +k > 200 ? 2 : +k > 100 ? 1 : 3, tNum = k => +k > 200 ? +k - 200 : +k > 100 ? +k - 100 : +k;
const tRef = k => `Unit ${tUnit(k)} · Target ${tNum(k)}`;   // where targets from more than one unit can show up
let tgtUnit = null;   // the unit card picked on My targets (this visit); null = the unit of "Practice next", else Unit 3
// A tab's name: Unit 3 tabs are numbered lessons; Unit 1 tabs are "Unit 1 review" (they open together, in any order)
const tabUnit = i => TABS[i].unit || 3;
const tabLabel = i => TABS[i].label.replace(/^Unit \d+: /, "");
const lessonName = i => tabUnit(i) === 3 ? `Lesson ${i + 1}` : `Unit ${tabUnit(i)} review`;
const tabName = i => `${lessonName(i)}: ${tabLabel(i)}`;
// A weak spot: under 60% of the strand's last 6 right (at least 3 tried), or a "watch out for" idea in it (Adam, 2026-11-29)
function stepWeak(log, n) { const x = strandStats(log, n); return (x.of >= 3 && x.right / x.of < 0.6) || !!tWatch((log || []).filter(a => a.lv === n)); }
const pctSay = x => x.of ? `${x.pct}%` : "–";
function bandTag(b, tried) { return `<span class="band b${tried ? b : 0}">${tried ? RUBRIC[b] : "Not started"}</span>`; }
function stepBox(log, n, k, I) {   // a strand's box: its band, the % bar and the count; tap to practice it
  const x = I.s[n], weak = k && stepWeak(log, n);
  return `<${k ? `button data-k="${k}" data-n="${n}" title="Practice ${tRef(k)}: ${STRAND[n]} questions"` : "div"} class="step s${n}"><b>${STRAND[n]} · ${x.of ? RUBRIC[x.band] : "Not tried yet"}</b>` +
    `<div class="bar" role="img" aria-label="${x.right} of ${x.of}"><i style="width:${x.of ? x.pct : 0}%"></i></div>` +
    (x.of ? `<span>${x.right} of your last ${x.of} right (${x.pct}%)</span>` : "") +
    (x.almost ? `<span>📅 Almost! Get them right again on another day.</span>` : "") +
    (weak ? `<span class="pt">Practice this →</span>` : "") + `</${k ? "button" : "div"}>`;
}
// The panel (Adam, 2026-12-05; TEACHING-BIBLE § 3.11): a "Practice next" box on top, then one row per target with its picture,
// "I can" line, band and the two strands' % (Adam, 2026-12-16). Tapping a row opens the strand boxes, the messages and the
// practice buttons. Targets with no practice yet share one line at the bottom.
function practiceNext(open) {   // -> { k, n, why, check } or null: a check that's due, a weak spot, a target not tried yet, then the weaker strand below Proficient
  const logOf = k => T.t[k] ? T.t[k].log : [], day = today();
  const live = Object.keys(TARGETS).filter(k => open.includes(k) || logOf(k).length);
  const due = live.find(k => tInfo(logOf(k), day).due);
  if (due) return { k: due, check: true, why: `Time for a check: ${CK_N} questions. Get all ${CK_N} right to stay Proficient.` };
  let best = null;
  live.forEach(k => [1, 2].forEach(n => {
    if (!stepWeak(logOf(k), n)) return;
    const x = strandStats(logOf(k), n), r = x.of ? x.right / x.of : 1;
    if (!best || r < best.r) best = { k, n, r, why: "This is your weak spot right now." };
  }));
  if (best) return best;
  const fresh = live.find(k => !logOf(k).length);
  if (fresh) return { k: fresh, n: 1, why: "You haven't tried this one yet." };
  const below = live.map(k => ({ k, I: tInfo(logOf(k), day) })).filter(o => o.I.band < 3).sort((x, y) => x.I.band - y.I.band || x.k - y.k)[0];
  if (!below) return null;
  const n = below.I.s[1].band <= below.I.s[2].band ? 1 : 2;
  return { k: below.k, n, why: `${STRAND[n]} is the weaker part here. Get it to Proficient.` };
}
function splitLine(I) {   // "Read it 83% · Use it 50%", with small bars
  return `<span class="tbars">` + [1, 2].map(n => `<span>${STRAND[n]} <span class="bar s${n}" role="img" aria-label="${I.s[n].right} of ${I.s[n].of}"><i style="width:${I.s[n].of ? I.s[n].pct : 0}%"></i></span> <b>${pctSay(I.s[n])}</b></span>`).join("") + `</span>`;
}
const dayShort = d => new Date(d * 86400000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
function drawTargets() {
  const box = $("tgtList"), day = today(), open = unlockedTargets(metTabs()), shut = lockedOut("drill");
  const nx = practiceNext(open), later = [];
  let html = "";
  if (nx) {
    const log = T.t[nx.k] ? T.t[nx.k].log : [], w = tWatch(log);
    html += `<div class="tnext"><button class="tpic" data-k="${nx.k}" aria-label="See the picture bigger">${targetPic(nx.k)}</button><div class="tnBody">` +
      `<div class="tnLab">${nx.check ? "Check due" : "Practice next"}</div><b>${tRef(nx.k)} · ${P3_TARGETS[nx.k]}</b>${nx.check ? "" : ` · ${STRAND[nx.n]} questions`}<div class="tnWhy">${nx.why}</div>` +
      (w && !nx.check ? `<div class="watch">Watch out for: ${IDEAS[w].watch}</div>` : "") +
      `<button class="go" id="tnGo" data-k="${nx.k}" data-n="${nx.n || 0}"${shut ? " disabled" : ""}>${nx.check ? `Take the check: ${CK_N} questions →` : `${DRILL_N} questions →`}</button></div></div>`;
  } else {
    const tried = Object.keys(TARGETS).some(k => T.t[k] && T.t[k].log && T.t[k].log.length);
    if (tried) html += `<div class="nudge">⭐ No weak spots right now. ${reviewOpen(T.met, KEY) ? "The daily review mix is your best practice." : "Keep going with the lessons."}</div>`;
  }
  const unit = tgtUnit != null ? tgtUnit : nx ? tUnit(nx.k) : 3;
  const row = k => {   // one target's row (as before step 7), numbered inside its unit
    const name = `<b>Target ${tNum(k)}</b> ${P3_TARGETS[k]}`;
    const log = T.t[k] ? T.t[k].log : [], I = tInfo(log, day), w = tWatch(log), ul = unlocksIn(k), locked = !log.length && !open.includes(k);
    const pic = targetPic(k) ? `<button class="tpic" data-k="${k}" aria-label="See the picture bigger">${targetPic(k)}</button>` : "";
    if (locked) return `<div class="tgt locked">${pic}<div class="tmain"><span class="tname">${name}</span><span class="tsay">🔒 ${!TABS[ul] ? "Starts in a later lesson" : TABS[ul].opens && !live(ul) ? `Opens ${opensSay(TABS[ul])} in ${tabName(ul)}` : `Starts in ${tabName(ul)}`}.</span></div></div>`;
    return `<details class="tgt"><summary>${pic}<div class="tmain"><span class="tname">${name} ${bandTag(I.band, I.tried)}${I.due ? ` <span class="ckdue">⏳ Check due</span>` : ""}</span>` +
      (TARGET_SAY[k] ? `<span class="tsay">${TARGET_SAY[k]}</span>` : "") + splitLine(I) + `</div><span class="tmore" aria-hidden="true"></span></summary>` +
      `<div class="tdet"><div class="steps">${stepBox(log, 1, k, I)}${stepBox(log, 2, k, I)}</div>` +
      (I.due ? `<div>⏳ Check due: ${CK_N} questions on this target. <button class="go ckgo" data-k="${k}"${shut ? " disabled" : ""}>Take the check →</button></div>`
        : I.next !== null ? `<div>📅 Next check: ${dayShort(I.next)}. Get all ${CK_N} right to keep ${I.band >= 4 ? "Mastery" : "Proficient"}.</div>` : "") +
      (w ? `<div class="watch">Watch out for: ${IDEAS[w].watch}</div>` : "") + `</div></details>`;
  };
  // the unit cards: a strip with one block per target (its band's color), and a one-line count
  html += `<div class="units">` + UNITS.map(U => {
    const ks = U.topics ? U.topics.flatMap(t => t[1]).filter(k => TARGETS[k]) : [];
    if (!ks.length) return `<button class="ucard soon" disabled><b>Unit ${U.u}</b><span class="usub">${U.name}</span><span class="usum">Coming soon</span></button>`;
    const In = ks.map(k => tInfo(T.t[k] ? T.t[k].log : [], day));
    const pro = In.filter(I => I.band >= 3).length, mas = In.filter(I => I.band >= 4).length, fresh = In.filter(I => !I.tried).length, due = In.filter(I => I.due).length;
    const sum = [`${pro} of ${ks.length} Proficient or better`, mas ? `${mas} Mastery` : "", fresh ? `${fresh} not started` : "", due ? `⏳ ${due} check${due > 1 ? "s" : ""} due` : ""].filter(Boolean).join(" · ");
    return `<button class="ucard${U.u === unit ? " on" : ""}" data-u="${U.u}" aria-pressed="${U.u === unit}"><b>Unit ${U.u}</b><span class="usub">${U.name}</span>` +
      `<span class="strip" aria-hidden="true">${In.map(I => `<i class="b${I.tried ? I.band : 0}"></i>`).join("")}</span><span class="usum">${sum}</span></button>`;
  }).join("") + `</div>`;
  const U = UNITS.find(x => x.u === unit) || UNITS[3];
  html += `<div class="upanel"><h3 class="uhead">Unit ${U.u}: ${U.name}</h3>`;
  (U.topics || []).forEach(([topic, ks]) => {   // ids as strings, like Object.keys and unlockedTargets
    const rows = ks.map(String).filter(k => { if (!TARGETS[k]) { later.push(k); return false; } return true; });
    if (!rows.length) return;
    html += (topic ? `<div class="topic">${topic}</div>` : "") + rows.map(row).join("");
  });
  if (later.length) html += `<div class="tlater">Coming later: ${later.map(k => `${BONUS[k] ? "⭐ " : ""}Target ${tNum(k)} ${P3_TARGETS[k]}${BONUS[k] ? " (bonus, not on the practical)" : ""}`).join(" · ")}</div>`;
  html += `</div>`;
  box.innerHTML = html;
  box.querySelectorAll("button.ucard[data-u]").forEach(b => b.onclick = () => { tgtUnit = +b.dataset.u; drawTargets(); });
  box.querySelectorAll("button.step").forEach(b => { b.onclick = () => startDrill(b.dataset.k, +b.dataset.n); if (shut) b.disabled = true; });
  box.querySelectorAll("button.ckgo").forEach(b => { b.onclick = ev => { ev.preventDefault(); startCheck(b.dataset.k); }; });
  if ($("tnGo")) $("tnGo").onclick = () => nx.check ? startCheck(nx.k) : startDrill($("tnGo").dataset.k, +$("tnGo").dataset.n);
  box.querySelectorAll("button.tpic").forEach(b => b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); bigPic(b.dataset.k); });
}
function bigPic(k) {   // tap a target's picture: see it big; tap anywhere to close
  let o = $("tpicBig");
  if (!o) { o = document.createElement("div"); o.id = "tpicBig"; o.setAttribute("role", "dialog"); document.body.appendChild(o); o.onclick = () => { o.hidden = true; }; }
  o.innerHTML = `<div><b>${tRef(k)} · ${P3_TARGETS[k]}</b>${TARGET_SAY[k] ? `<p>${TARGET_SAY[k]}</p>` : ""}${targetPic(k)}<p class="tpClose">Tap anywhere to close.</p></div>`;
  o.hidden = false;
}

// ---------- the homework box and the daily review (Adam, 2026-11-29) ----------
const HW_ON = ONLINE || !!params.get("hw");   // the school page; ?hw=1 shows it on a copy, for testing
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const vocabFirst = () => !!(ONLINE && CTX.url) && !vocabDays(VS).length;   // no vocab practice finished yet: that comes first (Adam, 2026-12-01)
const metTabs = () => metPlaces(T.met);
const canOpen = i => lessonOpen(T.met, i, KEY, runs(), T.op);
function todayRv() { const d = today(); return T.rv && T.rv.d === d ? T.rv : null; }
// Homework today (Adam, 2026-12-04; TEACHING-BIBLE § 3.11): one row per thing to do, the next one stands out, no long text.
// Lessons due by now come first, even before vocab: "everyone should have worked through all 7 published 1-8."
const DUE_THROUGH = 10;   // the live lessons numbered 1 to this are due; bump it when more lessons are due (9 since 2026-12-07: Lesson 9 is homework; 10 since 2026-12-14: Lessons 2 and 10, once open)
const PP_BIG_UNTIL = Math.floor(Date.UTC(2026, 11, 9) / 86400000);   // the real practical is 12/7-12/8; from 12/9 the practice practical card is small
const dueLessons = () => TABS.map((t, i) => i).filter(i => live(i) && i < DUE_THROUGH);
function hwState() {
  const day = today(), due = dueLessons(), left = due.filter(i => !lessonDone(T.met, i));
  const vDays = vocabDays(VS), vToday = vDays.includes(day), vOk = !!(ONLINE && CTX.url);
  const rOpen = reviewOpen(T.met, KEY) && metTabs().length > 0, rToday = (T.rd || []).includes(day);
  const open = left.filter(i => canOpen(i)), lesson = open.length ? open[0] : left[0];
  let next = "done";
  // Behind on lessons: the next lesson is the ONLY thing that works (Adam, 2026-12-04: "force them through the lessons before
  // they can do anything else"). One exception: a student who has never finished a vocab practice does one first ("introducing
  // the whole site, one vocab is still the right move"). No daily review until the due lessons are done (2026-12-04).
  if (left.length) next = vOk && !vDays.length ? "vocab" : "lesson";
  else if (vOk && !vToday) next = "vocab";
  else if (rOpen && !rToday) next = "review";
  return { day, due, left, lesson, vDays, vToday, vOk, rOpen, rToday, next, allDone: next === "done", behind: left.length > 0 };
}
// What a behind student may not open (school page only). what = lesson (with its index, and more = extra practice), review, vocab, drill, pp.
function lockedOut(what, i, more) {
  if (!HW_ON) return false; const s = hwState(); if (!s.behind) return false;
  if (what === "lesson") return s.next !== "lesson" || i !== s.lesson || !!more;
  return s.next !== what;
}
function drawLocks() {   // the top bar while behind
  const lr = lockedOut("review"), lv = lockedOut("vocab");
  if (lr) { $("navReview").disabled = true; $("navReview").title = "Finish your lessons first"; }
  $("navVocab").classList.toggle("off", lv); $("navVocab").title = lv ? "Finish your lessons first" : "";
}
function drawHomework() {
  const box = $("hw"); if (!HW_ON) { box.hidden = true; return; }
  const s = hwState(), goal = reviewGoal(T.t, metTabs(), s.day);
  const cerDue = !!(CER && CER.due), svDue = surveyOpen() && !surveyDone();
  box.innerHTML = `<h2>${s.allDone && !cerDue && !svDue ? "Homework today: done ✓" : "Homework today"}</h2>` +
    todayHTML(s) + `<table class="hwT"><thead><tr><th></th><th></th><th>This week</th><th></th></tr></thead><tbody>` +
    (surveyOpen() ? surveyRowHTML() : "") + (CER && (CER.due || CER.wait) ? cerRowHTML() : "") + (s.left.length ? lessonRowHTML(s) : "") + vocabRowHTML(s) + reviewRowHTML(s, goal) + `</tbody></table>` +
    (s.rOpen && goal === RV_GOAL_LO ? `<div class="star">⭐ Daily review: only ${RV_GOAL_LO} days this week. You earned it.</div>` : "");
  box.hidden = false;
  if ($("hwGo")) $("hwGo").onclick = startReview;
  if ($("svDone")) $("svDone").onclick = () => { try { localStorage.setItem(SURVEY_KEY, "1"); } catch (e) { } drawHomework(); };
  if ($("hwLesson")) $("hwLesson").onclick = () => lessonFromHome(s.lesson);
}
// Adam, 2026-12-10: "a clear, concise addition to the hw box ... to show the students what they are expected to do today, not just
// the weekly checkboxes". Today's steps in the order the page makes them do them (hwState), ✓ when done; then the corrections, due 12/17.
const CX_DUE = "Thu 12/17";   // Adam, 2026-12-10 (U3L10 First Five: "Corrections due Thursday 12/17")
function todayHTML(s) {
  const L = s.left.map(i => i + 1), it = [];
  const fin = s.due.filter(i => T.met && T.met[idAt(i)] === s.day).map(i => i + 1);   // finished today: stays on the list with a ✓
  const say = a => a.length === 1 ? `Lesson ${a[0]}` : `Lessons ${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
  if (L.length) it.push(["lesson", say(L), false]); else if (fin.length) it.push(["lesson", say(fin), true]);
  if (surveyOpen()) it.push(["survey", "Survey", surveyDone()]);
  if (CER && CER.due) it.push(["cer", "CER 1", false]);
  if (s.vOk) it.push(["vocab", "Vocab words", s.vToday]);
  if (s.rOpen || REVIEW_AFTER - 1 <= Math.max(-1, ...s.due)) it.push(["review", "Daily review", s.rToday]);
  if (s.next === "vocab" && s.left.length) { const v = it.findIndex(x => x[0] === "vocab"); if (v > 0) it.unshift(...it.splice(v, 1)); }   // never done any vocab: the page sends them there first (vocabFirst)
  const row = it.map(([k, t, ok], n) => `<span class="it${ok ? " ok" : s.next === k ? " next" : ""}">${ok ? "✓" : n + 1 + "."} ${t}</span>`).join(" → ");
  let cx = "";
  if (LPX && LPX.locked) cx = `🛠 Lab practical corrections: open in class (${escH(LPX.label || "")}), due ${CX_DUE}.`;
  else if (LPX && LPX.of) { const ts = cxTargets(), d = ts.filter(t => t.done).length;
    if (d < ts.length) cx = `🛠 Lab practical corrections: ${d} of ${ts.length} targets done, due ${CX_DUE}.`; }
  return (it.length ? `<div class="today"><b>Today:</b> ${row}</div>` : "") + (cx ? `<div class="cxDue">${cx}</div>` : "");
}
const marks = (n, of) => `<span class="marks" role="img" aria-label="${n} of ${of} days">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? "on" : ""}">${i < n ? "✓" : ""}</i>`).join("")}</span>`;
const hwRow = (key, s, name, status, mk, btn) => `<tr class="${s.next === key ? "next" : ""}"><td class="name">${name}</td><td>${status}</td><td class="mk">${mk}</td><td class="b">${btn}</td></tr>`;
// CER 1 (Adam, 2026-12-11: "If students did not do the CER in class, it should end up in their HW box"): from the start of the
// student's class's CER 1 period (cerFrom, Round 12), a CER 1 row is first in the box. Before the class's night frame is saved it
// says it's done in class (CER.wait) and isn't homework yet; after, unfinished night and day frames are homework until Day is done.
// It isn't part of the homework grade (Practice + Vocab) and doesn't lock anything.
// Survey (Adam, 2026-12-13): the anonymous mid-year survey (Google Form) in the HW box, from the start of the student's class on Mon 12/14
// (exactly when class starts, Adam 15:24; not before) until the end of Fri 12/18. The class comes from getCer (read-only; it works with CER_OFF). Class not known yet:
// the latest start (Purple). "I submitted it" is kept in this browser only and sent nowhere: the survey stays anonymous.
// ?survey=1 shows it on a copy, for testing.
const SURVEY_URL = "https://docs.google.com/forms/d/e/1FAIpQLSeA5Jiu0qwv8sBUKOQPmChiJj-sYNOflI1S6Z0bSPajfqfrjw/viewform?usp=header";
const SURVEY_FROM = { Green: "2026-12-14T09:20:00", Orange: "2026-12-14T10:15:00", Blue: "2026-12-14T11:00:00", Purple: "2026-12-14T12:40:00" };   // period start times (SCHEDULE.md)
const SURVEY_UNTIL = "2026-12-16T00:00:00", SURVEY_KEY = "esSurveyDec2026";   // was 12/19; ended 12/16: "everyone has completed the survey, that can be removed now" (Adam)
let MY_SEC = null;
function surveyOpen() {
  if (params.get("survey")) return true;
  const t = Date.now(), at = SURVEY_FROM[MY_SEC] || SURVEY_FROM.Purple;
  return t >= new Date(at).getTime() && t < new Date(SURVEY_UNTIL).getTime();
}
const surveyDone = () => { try { return localStorage.getItem(SURVEY_KEY) === "1"; } catch (e) { return false; } };
function surveyRowHTML() {
  const d = surveyDone();
  return `<tr class="${d ? "" : "next"}"><td class="name">Survey</td><td>${d ? "<b>Submitted.</b> Thank you!" : "<b>Anonymous:</b> help me see what's working in science and what isn't"}</td><td class="mk">${d ? "✓" : ""}</td>` +
    `<td class="b">${d ? "" : `<a class="btn" href="${SURVEY_URL}" target="_blank" rel="noopener">Open survey ↗</a> <button id="svDone">I submitted it</button>`}</td></tr>`;
}
function cerRowHTML() {
  const href = CTX.url ? CTX.url + "?page=cer" : "";
  if (CER.wait) return `<tr class="next"><td class="name">CER 1</td><td><b>In class:</b> your class builds the night frame together, then you build your own night and day frames</td><td class="mk"></td>` +
    `<td class="b">${href ? `<a class="btn" href="${href}" target="_top">Open →</a>` : `<button disabled>Open →</button>`}</td></tr>`;
  return `<tr class="next"><td class="name">CER 1</td><td>${CER.fixed ? "<b>Fixed:</b> the part that was blocked in class works now. Work through CER 1 on your own" : `<b>${CER.started ? "Finish" : "Build"} your night and day frames</b> · not finished in class`}</td><td class="mk"></td>` +
    `<td class="b">${href ? `<a class="btn" href="${href}" target="_top">${CER.started ? "Keep going →" : "Start →"}</a>` : `<button disabled>Start →</button>`}</td></tr>`;
}
function lessonRowHTML(s) {   // only while a due lesson isn't done
  const i = s.lesson, run = runs()[idAt(i)] || null;
  return hwRow("lesson", s, "Lessons", `<b>${lessonName(i)}:</b> ${tabLabel(i)} · ${s.left.length} left`, "",
    s.next === "lesson" ? `<button id="hwLesson">${run ? "Keep going →" : "Start →"}</button>`
      : `<span class="lock">🔒 After your ${s.next === "vocab" ? "first vocab practice" : "first daily review"}</span>`);
}
// the vocab page's note about today's unfinished practice on this device (packSession in vocab-practice.html), or null
function vocabLeft() {
  return Object.keys(VS).map(k => store.get("vocab-now-" + k, null)).find(p => p && !p.done && p.d === today() && p.of > 0 && p.n < p.of) || null;
}
function vocabRowHTML(s) {   // the vocab page does the practice; this row shows today and the week
  const left = vocabLeft(), done = weekDays(s.vDays, s.day).filter(Boolean).length, href = s.vOk ? CTX.url + "?page=vocab" : "";
  const status = s.vToday ? "Done today ✓" : left ? `Keep going: ${left.n} of ${left.of}` : "10 questions";
  const label = left && !s.vToday ? "Keep going →" : s.vToday ? "Practice more" : "Start →";
  const btn = href ? `<a class="btn${s.next === "vocab" ? "" : " soft"}" id="hwVocab" href="${href}" target="_top">${label}</a>` : `<button disabled>${label}</button>`;
  return hwRow("vocab", s, "Vocab words", status, marks(Math.min(done, VOCAB_GOAL), VOCAB_GOAL), lockedOut("vocab") ? `<span class="lock">🔒 After your lessons</span>` : btn);   // always 5 a week
}
function reviewRowHTML(s, goal) {   // the daily review: 5 days a week, or 3 once earned (practice only)
  const done = weekDays(T.rd, s.day).filter(Boolean).length, rv = todayRv();
  if (!s.rOpen) return hwRow("review", s, "Daily review", `Opens after Lesson ${REVIEW_AFTER}`, marks(Math.min(done, goal), goal), "");   // days already done still show (12/4: reviews done before it moved to Lesson 8)
  const going = !!(rv && !rv.done && rv.n), n = going ? `${Math.min(rv.n, rv.N)} of ${rv.N}` : "";
  const status = s.rToday ? (going && rv.extra ? `Extra practice: ${n}` : "Done today ✓") : going ? `Keep going: ${n}` : `${rv ? rv.N : RV_N} questions`;
  const label = going ? "Keep going →" : s.rToday ? "Practice more" : "Start →";
  return hwRow("review", s, "Daily review", status, marks(Math.min(done, goal), goal), lockedOut("review") ? `<span class="lock">🔒 After your lessons</span>` :
    `<button id="hwGo"${s.next === "review" || (going && !s.rToday) ? "" : ` class="soft"`}>${label}</button>`);
}
function rvScreen(html) { stopSpeech(); endTour(); $("rvBody").innerHTML = html; $("rv").hidden = false; document.body.classList.add("rvscreen"); }
function rvScreenOff() { $("rv").hidden = true; document.body.classList.remove("rvscreen"); }
function startReview() {
  ppStop(); const met = metTabs(); if (!met.length || !reviewOpen(T.met, KEY) || lockedOut("review")) return goHome();
  histReset(); const day = today(); st.lesson = null; st.drill = null; st.cx = null; showView("review");
  if (!todayRv() || todayRv().done) T.rv = { d: day, n: 0, N: RV_N, extra: (T.rd || []).includes(day) };
  const ckk = dueCheck(met, day), ckp = ckk ? checkPics(ckk, Math.random, met) : null;   // a check that's due comes first (2026-12-16)
  st.rvPlan = (ckp || []).concat(planReview(met, T.t, day, Math.max(1, T.rv.N - T.rv.n - (ckp ? CK_N : 0)), Math.random, null)); st.rvIdx = 0; st.rvRated = st.rvRated && T.rv.rated ? st.rvRated : {};
  if (T.rv.rated) return rvPicture();   // came back to a review already rated today
  // Self-rating before the review (Adam, 2026-12-02, built 12-05): one target per screen, with its picture, at most RATE_MAX of
  // the targets in today's review, the ones rated least recently (never rated first, then the oldest, then by number).
  const inReview = [...new Set(st.rvPlan.flatMap(p => p.questions.map(q => String(q.target))))];
  st.rvKs = toRate(inReview); st.rvRated = {};
  if (!st.rvKs.length) return saveRatings();
  rateScreen(0);
}
const RATE_MAX = 3;
function toRate(ks) {
  const last = k => { const a = (T.sr || {})[k] || []; return a.length ? a[a.length - 1].d : -1; };
  return ks.slice().sort((a, b) => last(a) - last(b) || a - b).slice(0, RATE_MAX);
}
function rateScreen(i) {
  const ks = st.rvKs, k = ks[i], end = i === ks.length - 1;
  rvScreen(`<p class="rateCount">${T.rv.extra ? "Extra practice" : "Today's review"}: before you start, ${i + 1} of ${ks.length}</p>` +
    `<h2>How do you feel about ${tRef(k)}?</h2>` +
    `<div class="rate" data-k="${k}"><div class="ratePic">${targetPic(k)}</div><b>${tRef(k)} · ${TARGETS[k]}</b>` +
    (TARGET_SAY[k] ? `<div class="rateSay">${TARGET_SAY[k]}</div>` : "") + `<div class="rateBtns">` +
    [1, 2, 3, 4].map(r => `<button data-r="${r}"${st.rvRated[k] === r ? ` class="sel"` : ""}><b>${RUBRIC[r]}</b>${RATE_SAY[r]}</button>`).join("") + `</div></div>` +
    `<button class="go" id="rvGo"${st.rvRated[k] ? "" : " disabled"}>${end ? "Start the review →" : "Next →"}</button>`);
  $("rvBody").querySelectorAll(".rateBtns button").forEach(b => b.onclick = () => {
    st.rvRated[k] = +b.dataset.r;
    $("rvBody").querySelectorAll(".rateBtns button").forEach(x => x.classList.toggle("sel", x === b));
    $("rvGo").disabled = false;
  });
  $("rvGo").onclick = () => end ? saveRatings() : rateScreen(i + 1);
}
function saveRatings() {
  const day = today(); T.sr = T.sr || {};
  st.rvKs.forEach(k => { const a = T.sr[k] || (T.sr[k] = []); a.push({ d: day, r: st.rvRated[k] }); if (a.length > 10) T.sr[k] = a.slice(-10); });
  T.rv.rated = 1; putT(); dirty = true; syncSoon();
  rvPicture();
}
function rvPicture() {   // show the next planned picture
  endTour(); rvScreenOff();
  if (st.rvIdx >= st.rvPlan.length) st.rvPlan = st.rvPlan.concat(planReview(metTabs(), T.t, today(), Math.max(1, T.rv.N - T.rv.n), Math.random, st.prob && st.prob.tab));
  const p = st.rvPlan[st.rvIdx];
  st.review = true; st.tab = p.tab; st.prob = p; st.qi = 0;
  setupPicture(); showQ(); drawHomework(); drawWhere();
}
function endReview() {
  const day = today();
  T.rv.done = 1; T.rd = (T.rd || []).filter(d => d > day - 30);
  if (!T.rd.includes(day)) T.rd.push(day);
  putT(); dirty = true; syncSoon();
  st.review = false; drawTargets(); drawHomework();
  const wk = weekDays(T.rd, day).filter(Boolean).length, goal = reviewGoal(T.t, metTabs(), day);
  const rated = Object.keys(st.rvRated || {}).length ? st.rvRated : Object.fromEntries(Object.keys(T.sr || {}).map(k => [k, T.sr[k].filter(a => a.d === day).pop()]).filter(([, a]) => a).map(([k, a]) => [k, a.r]));
  const top = (`<h2>${T.rv.extra ? "Extra practice done ✓" : "Today's review: done ✓"}</h2>` +
    `<p>This week: <b>${wk} of ${goal} days</b>${wk >= goal ? " 🎉 Goal reached!" : ""}</p>` +
    Object.keys(rated).sort((a, b) => a - b).map(k => { const lv = tBand(T.t[k] ? T.t[k].log : [], day), m = rateMsg(rated[k], lv);
      return `<div class="cmp"><b>${tRef(k)} · ${TARGETS[k]}</b><br>You said <b>${RUBRIC[rated[k]]}</b> · The site sees <b>${rubricOf(lv)}</b>` +
        `<div class="msg ${m.cls}">${m.text}</div></div>`; }).join("") +
    ""), part = T.rv.n > hist.length;
  endScreen = () => { rvScreen(top + histList(part) + `<button class="go" id="rvBack">🏠 Back to Home</button>`); wireList(); $("rvBack").onclick = goHome; };
  st.rvRated = {};
  endScreen(); lookPop();
}
// ---------- targeted practice: 5 questions of one target at one step (Adam, 2026-11-29) ----------
// Tapped from a question-level box on Home. Counts toward levels and streaks, not toward the daily review's homework days.
const DRILL_N = 5;
function drillTabs(k, met) { const tt = tabTargets(), has = i => tt[i].includes(String(k));   // finished lessons first, else open ones
  const done = met.filter(has); return done.length ? done : TABS.map((t, i) => i).filter(i => has(i) && canOpen(i)); }
function drillPicture(k, n, rand, met) {   // a picture with only its questions on target k at step n, or null
  const tabs = drillTabs(k, met); if (!tabs.length) return null;
  for (let tries = 0; tries < 80; tries++) {
    const tab = tabs[Math.floor(rand() * tabs.length)], p = generate(tab, Math.floor(rand() * 1e6) + 1);
    if (!p) continue;
    const qs = p.questions.filter(q => String(q.target) === String(k) && q.level === n);
    if (qs.length) { p.questions = qs; p.tab = tab; return p; }
  }
  return null;
}
function startDrill(k, n) {
  if (lockedOut("drill")) return goHome();
  ppStop(); endTour(); rvScreenOff(); histReset(); st.review = false; st.lesson = null; st.more = false;
  st.drill = { k: String(k), n, done: 0, right: 0 }; st.cx = null;
  showView("lesson"); drillNext();
}
// A check (2026-12-16): CK_N questions on one target, one per picture, at least one of each strand. Its answers carry
// ck (the second it started), which is how the bands find them (tReplay). From Home, or first thing in the daily review.
function checkPlan(rand) { const a = [1, 2, rand() < 0.5 ? 1 : 2]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function checkPics(k, rand, met) {   // -> CK_N one-question pictures, or null
  const ck = secOf(Date.now()) || 1, out = [];
  for (const n of checkPlan(rand)) { const p = drillPicture(k, n, rand, met); if (!p) return null; p.questions = p.questions.slice(0, 1); p.ck = ck; p.ckK = String(k); out.push(p); }
  return out;
}
const dueCheck = (met, day) => unlockedTargets(met).concat(Object.keys(T.t || {})).find(k => TARGETS[k] && T.t[k] && tInfo(T.t[k].log, day).due) || null;
function startCheck(k) {
  if (lockedOut("drill")) return goHome();
  const pics = checkPics(String(k), Math.random, metTabs()); if (!pics) return goHome();
  ppStop(); endTour(); rvScreenOff(); histReset(); st.review = false; st.lesson = null; st.more = false;
  st.drill = { k: String(k), ck: pics[0].ck, pics, done: 0, right: 0 }; st.cx = null;
  showView("lesson"); drillNext();
}
const drillN = () => st.drill && st.drill.ck ? CK_N : DRILL_N;
function drillNext() {
  if (st.drill.ck) { const p = st.drill.pics[st.drill.done]; if (!p) return endDrill(); st.tab = p.tab; st.prob = p; st.qi = 0; setupPicture(); showQ(); drawWhere(); return; }
  let p = drillPicture(st.drill.k, st.drill.n, Math.random, metTabs());
  for (let k = 0; k < 40 && heatRepeats(p); k++) p = drillPicture(st.drill.k, st.drill.n, Math.random, metTabs());
  heatNote(p);
  if (!p) { st.drill = null; st.cx = null; return goHome(); }
  st.tab = p.tab; st.prob = p; st.qi = 0; setupPicture(); showQ(); drawWhere();
}
// What a finished check did, in students' words.
function checkSay(right, I) {
  return right === CK_N ? `Check passed! ${I.band >= 4 ? "Mastery ⭐" : "Still Proficient."}${I.next !== null ? ` Next check: ${dayShort(I.next)}.` : ""}`
    : right === CK_N - 1 ? `${right} of ${CK_N}: still Proficient. You'll get another check sooner${I.next !== null ? `, on ${dayShort(I.next)}` : ""}.`
    : `${right} of ${CK_N}: time to practice this one again. It's ${RUBRIC[I.band]} for now.`;
}
function endDrill() {
  const d = st.drill;
  if (d.ck) {
    const I = tInfo(T.t[d.k] ? T.t[d.k].log : [], today()), part = d.done > hist.length;
    const top = `<h2>Check: ${tRef(d.k)} · ${TARGETS[d.k]}</h2><p>Right on the first try: <b>${d.right} of ${d.done}</b></p><p>${checkSay(d.right, I)}</p>`;
    endScreen = () => { rvScreen(top + histList(part) + `<button class="go" id="drHome">🏠 Home</button>`); wireList(); $("drHome").onclick = goHome; };
    endScreen(); lookPop(); return;
  }
  const x = strandStats(T.t[d.k] ? T.t[d.k].log : [], d.n);
  const top = `<h2>${tRef(d.k)} · ${TARGETS[d.k]} · ${STRAND[d.n]} questions: done ✓</h2>` +
    `<p>Right on the first try: <b>${d.right} of ${d.done}</b> · Your last ${x.of}: <b>${x.pct}%</b></p>`, part = d.done > hist.length;
  endScreen = () => { rvScreen(top + histList(part) + `<button class="go" id="drAgain">Do ${DRILL_N} more</button> <button class="go" id="drHome">🏠 Home</button>`);
    wireList(); $("drAgain").onclick = () => startDrill(d.k, d.n); $("drHome").onclick = goHome; };
  endScreen(); lookPop();
}

// ---------- practice practical (Adam, 2026-12-03/04) ----------
// "A 'random practice practical' that would generate a set of questions matching exactly the set of stations on the practical
// (with different setups) so students can do a full practice run digitally. It could even then show them what they would earn
// if it were graded for real, both overall and by subcategories." The 14 stations in order, as in the U3L8 dry run (the
// practical's mix): [lesson id, questions]. Like the real one: no hints, nothing marked right or wrong until it's turned in, and a
// scramble at the end to go back to any station (Adam, 2026-12-04). ~2½ minutes a station, shown but not enforced. On turning it
// in: every answer counts toward the target levels; a pick-two question with one of two right and nothing wrong = ½ point; the
// score goes in the saved progress (T.pp, for the Sheet's Practice practical tab). The run in progress stays on this device.
const PP = [[0, 3], [1, 2], [2, 2], [3, 2], [4, 3], [5, 3], [0, 3], [1, 2], [2, 3], [3, 3], [0, 3], [4, 3], [1, 2], [5, 3]];
const PP_N = PP.reduce((n, x) => n + x[1], 0), PP_SECS = 150, PP_NOW = "u3pp-pp-now", PP_KEEP = 10, PP_TARGETS = [4, 5, 8, 9];
const ppPct = (x2, n) => n ? Math.round(50 * x2 / n) : 0;   // x2 = points doubled (½ points)
const ppHalf = x2 => x2 === 1 ? "½" : Math.floor(x2 / 2) + (x2 % 2 ? "½" : "");
const ppSay = r => `${ppHalf(r.sc)} of ${r.of} (${ppPct(r.sc, r.of)}%)`;
const ppDay = d => d === today() ? "today" : d === today() - 1 ? "yesterday" : new Date(d * 86400000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
let ppTimer = null, ppCache = null;
function ppMake() {   // new setups for all 14 stations
  const run = { v: 1, at: Date.now(), s: [], a: [], i: 0, q: 0, secs: PP.map(() => 0), scr: 0, phase: "run" };
  for (const [id, n] of PP) {
    const tab = placeOf(id);
    for (let t = 0; t < 400; t++) {
      const p = generate(tab, Math.floor(Math.random() * 1e6) + 1);
      if (!p || (id === 3 ? p.questions.length !== n : p.questions.length < n)) continue;   // two flashlights: 1 or 2 NYC questions per picture
      const keep = p.questions.map((q, i) => i);
      while (keep.length > n) keep.splice(Math.floor(Math.random() * keep.length), 1);
      run.s.push({ id, seed: p.seed, keep }); run.a.push(keep.map(() => null)); break;
    }
  }
  return run.s.length === PP.length ? run : null;
}
function ppBuild(S) { const tab = placeOf(S.id), p = generate(tab, S.seed); p.questions = S.keep.map(i => p.questions[i]); p.tab = tab; return p; }
function ppProb(k) { const key = st.pp.at + ":" + k; if (!ppCache || ppCache.key !== key) ppCache = { key, p: ppBuild(st.pp.s[k]) }; return ppCache.p; }
function ppLoad() { const r = store.get(PP_NOW, null); return r && r.v === 1 && r.s && r.s.length === PP.length && r.a ? r : null; }
function ppSave() { if (st.pp) store.set(PP_NOW, st.pp); }
function ppStop() {   // leave the practice practical (Home, a lesson, the review): it keeps its place on this device
  clearInterval(ppTimer); ppTimer = null;
  if (st.pp) { ppSave(); st.pp = null; }
  PP_NOTHUMB = false; document.body.classList.remove("pp"); $("ppNav").hidden = true;
}
function ppBlank(r) { return r.a.reduce((n, a) => n + a.filter(x => x == null).length, 0); }
function drawPPCard() {   // locked but visible until today's homework is done; small after the real practical (Adam, 2026-12-04)
  const box = $("ppCard"), runs = T.pp || [], last = runs[runs.length - 1], now = ppLoad();
  const best = runs.reduce((m, r) => Math.max(m, ppPct(r.sc, r.of)), 0);
  const locked = HW_ON && !now && !hwState().allDone, small = today() >= PP_BIG_UNTIL;
  const go = locked ? `<span class="lock">🔒 Opens when today's homework is done</span>` : `<button id="ppGo">${now ? "Keep going →" : last ? "Try another →" : "Start →"}</button>`;
  box.className = (locked ? "locked" : "") + (small ? " small" : "");
  box.innerHTML = small ? `<div class="hwTop"><span>🧪 <b>Practice practical</b></span>${go}</div>`
    : `<div class="hwTop"><h3>🧪 Practice practical</h3><span>All 14 stations, like the real lab practical.</span>${go}</div>` +
      (last ? `<div style="margin-top:6px">Last time (${ppDay(last.d)}): <b>${ppSay(last)}</b>${runs.length > 1 ? ` · Best: <b>${best}%</b>` : ""}</div>` : "");
  if ($("ppGo")) $("ppGo").onclick = ppStart;
}
function ppStart() {   // the start screen
  if (HW_ON && !ppLoad() && !hwState().allDone) return goHome();   // locked until today's homework is done (2026-12-04)
  ppStop(); endTour(); histReset(); st.review = false; st.lesson = null; st.drill = null; st.cx = null; st.more = false;
  showView("lesson");
  const now = ppLoad(), runs = T.pp || [], last = runs[runs.length - 1];
  rvScreen(`<h2>🧪 Practice practical</h2>` +
    `<p>All <b>14 stations</b> of the lab practical, in order, with the same kinds of questions (${PP_N} in all). The setups are new every time.</p>` +
    `<ul class="ppRules"><li>About <b>2½ minutes</b> a station. The clock won't stop you.</li>` +
    `<li><b>No hints</b>, and nothing is marked right or wrong until you turn it in. Just like the real practical.</li>` +
    `<li>After station 14 comes the <b>scramble</b>: go back to any station and change any answer.</li>` +
    `<li>Then <b>turn it in</b> to see what you would get if it were graded: your score, each target and each kind of station. Your answers count toward your targets.</li></ul>` +
    (last ? `<p>Last time (${ppDay(last.d)}): <b>${ppSay(last)}</b></p>` : "") +
    (now ? `<button class="go" id="ppKeep">Keep going: ${now.phase === "scr" ? "the scramble" : `station ${now.i + 1} of ${PP.length}`} →</button> <button class="go alt" id="ppNew">Start a new one</button>`
      : `<button class="go" id="ppNew">Start station 1 →</button>`) +
    ` <button class="go alt" id="ppBack">🏠 Home</button>`);
  if ($("ppKeep")) $("ppKeep").onclick = () => ppGo(now);
  $("ppNew").onclick = () => { const r = ppMake(); if (r) ppGo(r); };
  $("ppBack").onclick = goHome;
}
function ppGo(run) {
  ppStop(); histReset(); st.review = false; st.lesson = null; st.drill = null; st.cx = null; st.more = false;
  st.pp = run; PP_NOTHUMB = true; document.body.classList.add("pp");
  showView("lesson"); ppSave();
  ppTimer = setInterval(ppTick, 1000);
  if (run.phase === "scr") ppScramble(); else ppShow();
}
function ppTick() {
  const r = st.pp; if (!r || document.hidden) return;
  if (r.phase === "scr") r.scr++; else if ($("rv").hidden) r.secs[r.i]++; else return;
  if ((r.scr + r.secs[r.i]) % 5 === 0) ppSave();
  ppClock();
}
const ppMMSS = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
function ppClock() {
  const r = st.pp; if (!r || !$("rv").hidden) return;
  const n = r.s[r.i].keep.length, left = PP_SECS - r.secs[r.i];
  const clock = r.phase === "scr" ? `<span class="ppClock">⏱ Scramble: ${ppMMSS(r.scr)}</span>`
    : left > 0 ? `<span class="ppClock">⏱ ${ppMMSS(left)}</span>` : `<span class="ppClock late">⏱ Time's up. Move on when you're ready.</span>`;
  $("qcount").innerHTML = `<b>Station ${r.i + 1} of ${PP.length}</b> · ${TABS[placeOf(r.s[r.i].id)].label} · Question ${r.q + 1} of ${n} · ${clock}`;
}
function ppShow() {   // station r.i, question r.q
  const r = st.pp; rvScreenOff(); $("skylab").hidden = true;
  const p = ppProb(r.i);
  st.qi = r.q; st.done = false; st.tries = 0; st.wrong = []; st.shown = null; st.fb = null; st.sel = []; st.firstIdea = null; st.firstPick = null;
  if (st.prob !== p) { st.tab = p.tab; st.prob = p; setupPicture(); }
  const q = p.questions[r.q], a = r.a[r.i][r.q];
  $("qtext").innerHTML = q.text; $("ansRow").hidden = true;
  const box = $("choices"); box.innerHTML = ""; box.className = q.pics ? "pics" : q.scale ? "scale" : q.grid ? "grid8" : q.times ? "times" : q.list ? "list" + (q.cols === 2 ? " cols2" : "") : "";
  const GRID = { NW: [1, 1], N: [1, 2], NE: [1, 3], W: [2, 1], E: [2, 3], SW: [3, 1], S: [3, 2], SE: [3, 3], "The Sun is not out": [2, 2] };
  q.choices.forEach((c, i) => {
    const b = document.createElement("button");
    b.innerHTML = c[0] + (c[1] ? `<small>${c[1]}</small>` : "");
    if (c[2]) { b.innerHTML = c[2]; b.setAttribute("aria-label", c[0]); }
    b.onclick = () => ppPick(i);
    if (q.times) { const [rr, k] = TIME_POS[i]; b.style.gridRow = rr; b.style.gridColumn = k; }
    if (q.grid) { const [rr, k] = GRID[c[0]]; b.style.gridRow = rr; b.style.gridColumn = k; if (c[0].length > 2) b.classList.add("mid"); }
    if (q.multi ? (a || []).includes(i) : a === i) b.classList.add("sel");
    box.appendChild(b);
  });
  $("check").hidden = true; $("feedback").className = ""; $("feedback").innerHTML = ""; $("next").hidden = true;
  showFocus(false);
  ppNav(); ppClock(); drawWhere();
}
function ppPick(i) {
  const r = st.pp, q = st.prob.questions[r.q];
  let a = r.a[r.i][r.q];
  if (q.multi) {   // one or two times; "Impossible in NYC" (the last choice) stands alone
    const none = q.choices.length - 1; a = (a || []).slice();
    if (a.includes(i)) a = a.filter(k => k !== i);
    else if (i === none) a = [i];
    else { a = a.filter(k => k !== none).concat(i); if (a.length > 2) a.shift(); }
    if (!a.length) a = null;
  } else a = i;
  r.a[r.i][r.q] = a; ppSave();
  [...$("choices").children].forEach((b, k) => b.classList.toggle("sel", q.multi ? (a || []).includes(k) : a === k));
}
function ppNav() {
  const r = st.pp, n = r.s[r.i].keep.length, lastQ = r.q === n - 1, end = lastQ && r.i === PP.length - 1;
  $("ppNav").hidden = false;
  $("ppPrev").disabled = r.i === 0 && r.q === 0;
  $("ppNext").textContent = end ? (r.phase === "scr" ? "Back to the scramble →" : "Go to the scramble →") : lastQ ? `Next: station ${r.i + 2} →` : "Next question →";
  $("ppScr").hidden = r.phase !== "scr" || end;
}
$("ppPrev").onclick = () => { const r = st.pp; if (!r) return; if (r.q > 0) r.q--; else if (r.i > 0) { r.i--; r.q = r.s[r.i].keep.length - 1; } ppSave(); ppShow(); };
$("ppNext").onclick = () => { const r = st.pp; if (!r) return;
  if (r.q < r.s[r.i].keep.length - 1) r.q++; else if (r.i < PP.length - 1) { r.i++; r.q = 0; } else return ppScramble();
  ppSave(); ppShow(); };
$("ppScr").onclick = () => { if (st.pp) ppScramble(); };
function ppScramble() {
  const r = st.pp; r.phase = "scr"; ppSave(); $("ppNav").hidden = true; drawWhere();
  const blank = ppBlank(r);
  rvScreen(`<h2>The scramble</h2><p>Go back to any station to check or change your answers. When you're ready, turn it in.</p>` +
    `<ol class="ppList">` + r.s.map((S, k) => { const n = r.a[k].filter(x => x == null).length, of = r.a[k].length;
      return `<li class="${n ? "blank" : ""}"><span><b>Station ${k + 1}</b> · ${TABS[placeOf(S.id)].label}<small>${n ? `⚠ ${n} of ${of} not answered` : `✓ ${of} of ${of} answered`}</small></span>` +
        `<button data-k="${k}">Go to station ${k + 1}</button></li>`; }).join("") + `</ol>` +
    `<p>${blank ? `<b>${blank} question${blank > 1 ? "s" : ""} not answered.</b> On the real practical, a blank is wrong.` : "✓ Every question has an answer."}</p>` +
    `<button class="go" id="ppTurn">Turn it in →</button>`);
  $("rvBody").querySelectorAll("[data-k]").forEach(b => b.onclick = () => { r.i = +b.dataset.k; r.q = 0; ppSave(); ppShow(); });
  $("ppTurn").onclick = () => {
    if (blank && !$("ppTurn").dataset.sure) { $("ppTurn").dataset.sure = "1"; $("ppTurn").textContent = `Turn it in with ${blank} blank →`; return; }
    ppTurnIn();
  };
}
function ppPts(q, a) {   // 1, ½ or 0
  if (a == null) return 0;
  if (q.multi) { const bad = a.filter(i => !q.multi.includes(i)); return bad.length ? 0 : a.length >= q.multi.length ? 1 : 0.5; }
  return a === q.answer ? 1 : 0;
}
function ppTurnIn() {
  const r = st.pp; clearInterval(ppTimer); ppTimer = null;
  const probs = r.s.map(ppBuild);
  const res = { at: r.at, d: today(), sc: 0, of: 0, bt: {}, by: {}, m: Math.max(1, Math.round((r.secs.reduce((x, y) => x + y, 0) + r.scr) / 60)), b: 0 };
  st.pp = null; PP_NOTHUMB = false; document.body.classList.remove("pp"); $("ppNav").hidden = true; store.set(PP_NOW, null);
  histReset(); st.review = false; st.drill = null; st.cx = null; st.lesson = null; st.more = false;
  probs.forEach((p, k) => p.questions.forEach((q, j) => {
    const a = r.a[k][j], pts = ppPts(q, a), picks = a == null ? [] : [].concat(a);
    const add = (o, key) => { const x = o[key] || (o[key] = [0, 0]); x[0] += pts * 2; x[1]++; };
    res.sc += pts * 2; res.of++; if (a == null) res.b++;
    add(res.bt, q.target); add(res.by, r.s[k].id);
    const wrong = q.multi ? picks.filter(i => !q.multi.includes(i)) : picks.filter(i => i !== q.answer);
    st.prob = p; st.tab = p.tab; st.qi = j; st.tries = 0; st.wrong = wrong;
    st.firstIdea = wrong.map(i => (q.ideas || {})[i]).find(Boolean) || null; st.firstPick = picks; st.t0 = st.t1 = null;   // logged at the end: no timing
    logAnswer(q, pts === 1);   // counts toward the target levels, like any first try
    hist.push({ prob: p, tab: p.tab, qi: j, q, ok: pts === 1, missed: pts < 1, wrong, shown: q.multi ? q.multi.slice() : q.answer, firstIdea: st.firstIdea, seen: false,
      pp: { picks, pts, st: k + 1 },
      fb: { cls: "done" + (pts < 1 ? " missed" : ""), html: `<b>${pts === 1 ? "✓ Right." : pts ? "½ point." : picks.length ? "✗ Not this time." : "✗ Left blank."} The answer is ${rightName(q)}.</b> ${q.reason}` } });
  }));
  T.pp = (T.pp || []).concat(res).slice(-PP_KEEP); putT(); dirty = true; syncSoon(0);
  drawLook(); drawWhere();
  endScreen = () => { rvScreen(ppResults(res) + histList(false) +
    `<button class="go" id="ppAgain">Try a new practice practical</button> <button class="go alt" id="ppHome">🏠 Home</button>`);
    wireList(); $("ppAgain").onclick = ppStart; $("ppHome").onclick = goHome; };
  endScreen(); lookPop();
}
function ppResults(res) {
  const row = (name, x) => !x ? "" : `<tr><td>${name}</td><td><b>${ppHalf(x[0])} of ${x[1]}</b></td><td>${ppPct(x[0], x[1])}%</td>` +
    `<td><span class="ppbar" role="img" aria-label="${ppPct(x[0], x[1])} percent"><i style="width:${ppPct(x[0], x[1])}%"></i></span></td></tr>`;
  const where = id => PP.map((x, k) => x[0] === id ? k + 1 : 0).filter(Boolean).join(", ");
  return `<h2>Practice practical: turned in ✓</h2>` +
    `<div class="ppScore">If this were graded: <b>${ppHalf(res.sc)} of ${res.of}</b> · <b>${ppPct(res.sc, res.of)}%</b></div>` +
    `<p>Time: about ${res.m} minute${res.m > 1 ? "s" : ""}${res.b ? ` · ${res.b} left blank` : ""}. A pick-two question with one of the two right times (and nothing wrong) gets ½ point. These answers now count toward your targets.</p>` +
    `<h3>By target</h3><table class="ppT">` + PP_TARGETS.map(k => row(`Target ${k} · ${TARGETS[k]}`, res.bt[k])).join("") + `</table>` +
    `<h3>By kind of station</h3><table class="ppT">` + [0, 1, 2, 3, 4, 5].map(id => row(`${TABS[placeOf(id)].label} <small>(stations ${where(id)})</small>`, res.by[id])).join("") + `</table>`;
}

const recent = {};  // per tab: the last correct answers, so no answer comes up 3 times in a row (Adam, 2026-11-24)
const answersOf = p => p.questions.map(q => q.multi ? q.multi.map(i => q.choices[i][0]).join(" + ") : q.choices[q.answer][0]);
// ---------- lab practical corrections (Adam, 2026-12-07) ----------
// "Shifting Wednesday to corrections": every student corrects the questions they missed on the real U3 lab practical, even at 80%
// or more ("Corrections anyway"). Adam: "I've always focused more on 'why is the right answer right' rather than 'why did I get it
// [2026-12-08: the first step is now the practical question itself, on its own station (cxStation), one step at a time.]
// wrong' ... Definitely some kind of targeted reteach and redo would be beneficial." Per question: See why (a new picture of the
// same kind, its answer shown with the reason), then Your turn: new pictures of that kind until 2 in a row [12/8: see CX_TIERS] are right on the
// first try. A corrected question earns back what it lost (1, or ½ after a half point), up to 80% of the practical in all ("Full
// point back, 80% cap"). The marked answers come from the Sheet's U3 Lab Practical tab with the student's saved progress (getMine
// → lp: { score, of, qs: [{ n, pts, said, key }] }, the student's own row, missed questions only). Corrected: T.cx { n: day }.
// LP_QS copies the answer sheet (Drive: "U3L9 - Lab Practical Answer Sheet"): [station, lesson id, question kind, wording].
// ⚠ results/Code.gs builds the Practical corrections tab with the same rule (CX_CAP): change both together.
// LP_ST, LP_QS and the question kinds are above the self-test (it checks them).
// 2026-12-08 (Adam): grouped by target and tiered. "They need to get 3 right in a row for it to count, not 2 ... group wrong
// answers of the same type together, so they look at all of the wrong answers for the same target at once, and then do practice
// questions for the target, rather than the exact question ... worse on the target, more intentional reteach, and maybe higher
// required streak." "Finish as homework. A correct answer after a hint does not reset the streak, but does not build it either.
// A wrong answer after a hint costs 1." Per target: (1) each missed practical question on its station (cxStation, step by step);
// (2) shaky and not-yet: one worked example per missed kind (the answer shown and explained); (3) practice on the target, about
// 2/3 the missed kinds and 1/3 the target's other kinds, until the tier's streak; not-yet starts on level 1 questions (2 right on
// the first try) before anything else. Tier by the share of the target missed (½ point = half a miss): CX_TIERS. Finishing a
// target marks each of its missed questions corrected (T.cx), so the Sheet's Practical corrections tab is unchanged. Progress
// inside a target is kept in T.cxp { k: { stage, i, j, streak, l1 } } so it can be finished at home.
const CX_CAP = 0.8;
const CX_TIERS = [{ max: 0.25, need: 3, ex: false, l1: false }, { max: 0.5, need: 4, ex: true, l1: false }, { max: 1, need: 5, ex: true, l1: true }];
const LP_TIME = { SR: "Sunrise", M: "Morning", N: "Around noon", A: "Afternoon", SS: "Sunset", NT: "Night", I: "Impossible in NYC" };
const LP_TIMEQ = [5, 9, 13, 20, 24, 32, 33], LP_TIMEK = [5, 10, 13, 20, 21, 28, 32, 33];   // answered with a time; asked about a time
const escH = v => String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const halfPts = x => x % 1 ? (Math.floor(x) ? Math.floor(x) : "") + "½" : String(x);
function lpSay(n, v) {   // a key or a marked answer, in the answer sheet's words
  v = String(v == null ? "" : v).trim(); if (!v) return "(blank)";
  const u = v.toUpperCase(), parts = u.split(/\s+/);
  if (LP_TIMEQ.includes(n) && parts.every(x => LP_TIME[x])) return parts.map(x => LP_TIME[x]).join(" and ");
  if ((n === 8 || n === 23) && /^[12]$/.test(u)) return "Flashlight " + u;
  if ((n === 15 || n === 35) && /^\d+N?$/.test(u)) return u === "0" ? "0°" : u.replace(/N$/, "") + "°N";
  return v;
}
// Adam, 2026-12-09 14:18: "There should be a percent for each target, and we'll allow each target to be corrected up to an 80%."
// So the cap is per target (was 80% of the whole practical): a target's score with corrections never goes past 80% of that target
// (rounded down to a half point) and never below its marked score. The whole practical = its marked score + what each target gains.
// 2026-12-10 (Adam: "each target ... up to 80%", graded by target): exactly 80% of the target (rounding down to a half point kept every
// target under 80%: T4 77, T5 78, T8 79, T9 75). Same rule in Code.gs cxByTarget_.
const cxCapOf = of => CX_CAP * of;
// Adam, 2026-12-18: a student who retook the practical redoes corrections on the new scores. For that student the Sheet sends
// lp.redo (a day, counted like today()): corrections and progress saved before that day don't count (Code.gs cxRedoAll_).
const cxRedo = () => (LPX && Number(LPX.redo)) || 0;
function cxDoneMap() { const r = cxRedo(), d = T.cx || {}; if (!r) return d; const o = {}; Object.keys(d).forEach(n => { if (Number(d[n]) >= r) o[n] = d[n]; }); return o; }
function cxpMap() { const r = cxRedo(), p = T.cxp || {}; if (!r) return p; const o = {}; Object.keys(p).forEach(k => { if (p[k] && (Number(p[k].d) || 0) >= r) o[k] = p[k]; }); return o; }
function cxTargetScore(k) {   // { of, base, now } for target k, in points
  const of = LP_TARGET.filter(t => t === k).length, done = cxDoneMap(), mine = ((LPX && LPX.qs) || []).filter(x => LP_TARGET[x.n - 1] === k);
  // Adam, 2026-12-10 12:39: "either get the corrections points for hitting the streak, or they don't": all or nothing per target
  // (hitting the streak marks every missed question in it). Same rule in Code.gs cxByTarget_.
  const base = of - mine.reduce((m, x) => m + 1 - (Number(x.pts) || 0), 0), hit = mine.length > 0 && mine.every(x => done[x.n]);
  return { of, base, now: hit ? Math.max(base, cxCapOf(of)) : base };
}
function cxScore() {   // in points: the marked score, and now (with corrections: each target capped at 80% of itself)
  const of = Number(LPX.of) || 0, base = Number(LPX.score) || 0;
  return { of, base, now: base + [4, 5, 8, 9].reduce((m, k) => { const t = cxTargetScore(k); return m + t.now - t.base; }, 0) };
}
// Adam, 2026-12-10 06:41: "Corrections should be separate." Lesson 9 no longer waits for the corrections (the 2026-12-09 14:18 hold
// is undone), and the corrections never wait on lessons (Adam, 2026-12-09 14:05).
// Adam, 2026-12-09 20:45: corrections and scores open when the student's class starts, then stay open. Before that the Sheet sends
// only { locked, opens, label } (Code.gs cxOpens_): no score, no questions.
function cxLocked() { return !!(LPX && LPX.locked); }
const cxPct = (x, of) => of ? Math.round(100 * x / of) : 0;
function cxTargets() {   // the targets with a missed question: [{ k, qs, of, miss, tier, done }]
  const qs = (LPX && LPX.qs) || [], done = cxDoneMap();
  return [4, 5, 8, 9].map(k => {
    const mine = qs.filter(x => LP_TARGET[x.n - 1] === k).sort((a, b) => a.n - b.n); if (!mine.length) return null;
    const of = LP_TARGET.filter(t => t === k).length, miss = mine.reduce((m, x) => m + 1 - (Number(x.pts) || 0), 0);
    return { k, qs: mine, of, miss, tier: CX_TIERS.findIndex(t => miss / of <= t.max + 1e-9), done: mine.every(x => done[x.n]) };
  }).filter(Boolean);
}
function cxKinds(k, missed) {   // one practical question per kind of question on target k: the missed kinds, then the others
  const key = n => LP_QS[n][1] + "|" + LP_QS[n][2].source, seen = {}, miss = [], oth = [];
  missed.forEach(n => { if (!seen[key(n)]) { seen[key(n)] = 1; miss.push(n); } });
  LP_TARGET.forEach((t, i) => { if (t === k && !seen[key(i + 1)]) { seen[key(i + 1)] = 1; oth.push(i + 1); } });
  return { miss, oth };
}
function cxHasL1(n) {   // does question n's kind come in level 1 questions? (asked once per kind)
  const m = cxHasL1.m || (cxHasL1.m = {}), key = LP_QS[n][1] + "|" + LP_QS[n][2].source;
  if (!(key in m)) m[key] = !!cxPic(n, 1, 150);
  return m[key];
}
const cxPlan = t => { const r = CX_TIERS[t.tier], n = t.qs.length, re = r.ex && cxParts(t.k, t.qs.map(x => x.n)).length;
  return `${re ? "A step-by-step reteach, then look" : "Look"} again at ${n === 1 ? "the question" : `the ${n} questions`}${r.ex ? ", see worked examples" : ""}, then get <b>${r.need} in a row</b> right${r.l1 ? " (level 1 questions first)" : ""}`; };
let CX_SHOW = false, CX_OPEN = false;   // the scores start hidden every time the page opens; so does a finished (folded) corrections card
function drawCxCard() {
  const box = $("cxCard");
  if (cxLocked()) { box.hidden = false; box.innerHTML = `<div class="hwTop"><h3>🛠 Lab practical corrections</h3></div><div>Your lab practical corrections open in class (${escH(LPX.label || "")}).</div>`; return; }
  if (!LPX || !LPX.of) { box.hidden = true; return; }
  const ts = cxTargets(), left = ts.filter(t => !t.done), sv = cxpMap();
  box.hidden = false;
  // No score, points or 80% cap on the page (Adam, 2026-12-08): shown per question, students stop at the cap.
  // Corrections are everyone's classwork; what isn't finished in class is homework; finishing them is its own thing (no lesson waits on them).
  // But students do see how they did (Adam, 2026-12-08 12:30: "we lost telling the students their initial results entirely,
  // which does need to happen"): each target's right-out-of, and each missed question with what they wrote.
  // Adam, 2026-12-09 14:05: "Students need to see their overall score and the score on each target, but it should start hidden and
  // they have to click to show it." -> the total (and, once corrections raise it, the score now) and each target's right-out-of sit
  // behind "Show my scores", hidden again each time the page opens. No lock: corrections never wait on lessons (same message).
  const say = !ts.length ? "You got every question right. Nothing to correct!"
    : !left.length ? "You've corrected every question you missed."
    : "Today's classwork: correct the questions you missed, one target at a time. Whatever you don't finish in class is homework. Each target can go up to 80%.";
  const half = v => v % 1 === 0.5 ? (Math.floor(v) || "") + "½" : String(Math.round(v * 10) / 10);   // 8.8 (an 80% cap) shows as 8.8, not 8½
  const rows = [4, 5, 8, 9].map(k => {
    const t = ts.find(x => x.k === k), sc = cxTargetScore(k), of = sc.of, right = sc.base;
    const mine = t ? `<details class="cxmine"><summary>${t.qs.map(x => `Q${x.n}`).join(", ")}: what you wrote</summary><ul>${t.qs.map(x => { const Q = LP_QS[x.n];
      return `<li><b>Q${x.n}</b> · Station ${Q[0]}: ${escH(Q[3])} <span class="cxsaid">You wrote: <b>${escH(lpSay(x.n, x.said))}</b>${Number(x.pts) === 0.5 ? " (½ point)" : ""}</span></li>`; }).join("")}</ul></details>` : "";
    return `<tr><td class="n">Target ${k}</td><td>${TARGETS[k]}${mine}</td><td class="res">${CX_SHOW ? `${half(right)} of ${of} right (${cxPct(right, of)}%)${t ? "" : ` <span class="ok">✓</span>`}` +
      (sc.now > sc.base ? `<br><span class="cxnow">with corrections: ${half(sc.now)} (${cxPct(sc.now, of)}%)</span>` : "") : ""}</td>` +
      `<td>${!t ? `<span class="ok">Nothing to correct</span>` : t.done ? `<span class="ok">✓ Corrected</span>` : `${cxPlan(t)}<br><button data-cx="${t.k}">${sv[t.k] ? "Keep going" : "Start"} →</button>`}</td></tr>`; }).join("");
  const head = `<div class="hwTop"><h3>🛠 Lab practical corrections</h3>${left.length ? `<button id="cxGo">${left.length === ts.length && !left.some(t => sv[t.k]) ? "Start" : "Keep going"} →</button>` : ""}</div>` +
    `<div>${say}</div>` +
    `<div class="cxres"><b>Your lab practical, target by target</b>${ts.length ? ` · ${ts.length - left.length} of ${ts.length} targets corrected` : ""} <button id="cxShow">${CX_SHOW ? "Hide my scores" : "Show my scores"}</button></div>` +
    (CX_SHOW ? (S => `<div class="cxtot">Your score on the practical: <b>${half(S.base)} of ${S.of}</b> (${cxPct(S.base, S.of)}%)` +
      (S.now > S.base ? ` · with your corrections so far: <b>${half(S.now)} of ${S.of}</b> (${cxPct(S.now, S.of)}%)` : "") + `</div>`)(cxScore()) : "") +
    `<table>${rows}</table>`;
  // Finished (or nothing to correct): folded to one line, open on a click (Adam, 12/16 19:18: "completed lab practical corrections
  // should get collapsed"). It stays as the student left it while the page is open (CX_OPEN).
  box.innerHTML = left.length ? head : `<details class="cxfold"${CX_OPEN ? " open" : ""}><summary><h3>🛠 Lab practical corrections</h3><span class="ok">✓ Done</span></summary>` +
    head.replace(/^<div class="hwTop"><h3>[^<]*<\/h3>/, '<div class="hwTop">') + `</details>`;
  if (box.querySelector("details.cxfold")) box.querySelector("details.cxfold").ontoggle = e => { CX_OPEN = e.target.open; };
  $("cxShow").onclick = () => { CX_SHOW = !CX_SHOW; drawCxCard(); };
  if ($("cxGo")) $("cxGo").onclick = () => startCx((left.find(t => sv[t.k]) || left[0]).k);
  box.querySelectorAll("[data-cx]").forEach(b => b.onclick = () => startCx(+b.dataset.cx));
}
function cxPic(n, level, tries) {   // a new picture with only one question, of the kind question n asked (at this level, if given)
  const Q = LP_QS[n], tab = placeOf(Q[1]);
  for (let k = 0; k < (tries || 400); k++) {
    const p = generate(tab, Math.floor(Math.random() * 1e6) + 1); if (!p) continue;
    const qs = p.questions.filter(q => Q[2].test(q.kind || "") && (!level || q.level === level)); if (!qs.length) continue;
    p.questions = [qs[Math.floor(Math.random() * qs.length)]]; p.tab = tab; cxCoarse(p.questions[0]); return p;
  }
  return null;
}
// ---------- the 14 practical stations, as practice pictures (Adam, 2026-12-08: "reuse the architecture of the practice
// questions and just make the station setups match") ----------
// Setups: the dry run's globes (U3L9-Lesson-Lab-Practical.html, G3) with the practical's changes from LESSON-U3-L9 § Stations:
// new one-city globes at 2 (sunrise), 8 (afternoon, ~3 PM, 45°N) and 13 (morning, ~9 AM, 45°N); 6 turned to morning (~9 AM);
// 14 turned to around noon. al = degrees from the noon line (the Sun's longitude), as in the practice pictures; for the
// directions globes (no Sun) al is just the longitude. roses: which cities had a compass rose ("none": off, but the
// Compasses button can turn them on). Camera [a, e] as in makeCam.
function cxCoarse(q) {   // the practical's time choices for the two-flashlight time question
  if (!q || q.nycAngle === undefined || q.choices === PT_TIMES) return q;
  const m = [...new Set(q.multi.map(i => PT_MAP[i]))], ideas = {};
  Object.entries(q.ideas || {}).forEach(([i, t]) => { const k = PT_MAP[i]; if (!m.includes(k)) ideas[k] = t; });
  return Object.assign(q, { choices: PT_TIMES, times: false, multi: m, answer: m[0], ideas });
}
const LP_STN = {
  1: { kind: "dir", cam: [-15, 42], R: 240, roses: "all", cities: [["A", 28, -106], ["B", 49, -55], ["C", 21, -10], ["D", 59, 76]] },
  2: { kind: "one", cam: [-65, 28], roses: "all", cities: [[null, 40, -90]] },
  3: { kind: "next", cam: [-90, 89.9], roses: "none", cities: [["A", 19, -68], ["B", 43, 11], ["C", 19, 75], ["D", 50, 150], ["E", 38, -132]] },
  4: { kind: "flash", angles: [90, 30] },
  5: { kind: "lat", cam: [-90, 72], lat: 40, roses: "none", cities: [["D", 40, -90], ["A", 40, -45], ["E", 40, 0], ["B", 40, 45], ["C", 40, -135]] },
  6: { kind: "lon", cam: [-95, 15], R: 235, lon: -45, roses: ["60°N"], cities: [["60°N", 60, -45], ["30°N", 30, -45], ["0°", 0, -45]] },
  7: { kind: "dir", cam: [-75, 55], R: 240, roses: "none", cities: [["A", 40, -100], ["B", 64, -150], ["C", 20, -100], ["D", 50, 20]] },
  8: { kind: "one", cam: [40, 35], roses: "all", cities: [[null, 45, 45]] },
  9: { kind: "next", cam: [-90, 89.9], roses: "none", cities: [["A", 40, -105], ["B", 40, -30], ["C", 40, 75], ["D", 43, 113], ["E", 40, -150]] },
  10: { kind: "flash", angles: [45, 30] },
  11: { kind: "dir", cam: [40, 35], R: 240, roses: "none", cities: [["A", 30, 31], ["B", 56, 38], ["C", 25, 80], ["D", 10, 8]] },
  12: { kind: "lat", cam: [-90, 72], lat: 35, roses: "none", cities: [["B", 35, -90], ["E", 35, -40], ["C", 35, 0], ["A", 35, 40], ["D", 35, 90]] },
  13: { kind: "one", cam: [-40, 35], roses: "all", cities: [[null, 45, -45]] },
  14: { kind: "lon", cam: [45, 15], R: 235, lon: 0, roses: ["30°N"], cities: [["60°N", 60, 0], ["30°N", 30, 0], ["0°", 0, 0]] }
};
const catOfAl = al => { al = mod(al + 180, 360) - 180;
  return Math.abs(al + 90) < 8 ? "sunrise" : Math.abs(al - 90) < 8 ? "sunset" : Math.abs(al) < 15 ? "noon" : al > -90 && al < 0 ? "morning" : al > 0 && al < 90 ? "afternoon" : "night"; };
const DIR_HINT = "Which city is closer to the North Pole? That one is to the north. Then: is the other city around the globe toward the east (the way Earth spins) or the west?";
const DIR_HINT_NR = DIR_HINT + " You can turn on the compasses.";
const FL_HINT = "Count the squares each patch of light covers. The same light on fewer squares means more energy on each one.";
const NYC_HINT = "The Sun climbs all morning, is highest at noon, then comes back down the same way in the afternoon.";
const NYC_HINT2 = "One of those is right. The Sun is just as high at one more time of day. Find it.";
const SUN_HINT = "First work out the time of day there. Where is the Sun at that time of day?";
const NEXT_HINT = "Follow the spin arrow. Find the edge where cities go from night into day, and the edge where they go from day into night.";
// Each question: [kind, ...]. dir: from, to, answer, path kind, why. sun: city, answer, why. time: city, answer (CATS), why.
// let: letters, answer, hint, why. fl: answer (1 or 2), why. nyc: flashlight, answers (PT_TIMES), why.
const LP_Q = {
  1: ["dir", "C", "D", "NE", "diag", "City D is closer to the North Pole than city C, so it's to the north. Going around the globe from C to D is the way Earth spins, so it's also to the east. Put together: D is <b>northeast</b> of C. On C's compass, that's the gap between the N and E arms."],
  2: ["dir", "A", "C", "E", "diag", "Cities A and C are about the same distance from the North Pole (C is only a little closer to the equator). Going around the globe from A to C is the way Earth spins: <b>east</b>. Follow A's E arm."],
  3: ["dir", "B", "C", "SE", "diag", "City C is farther from the North Pole than city B, so it's to the south. Going around the globe from B to C is the way Earth spins, so it's also to the east. Put together: C is <b>southeast</b> of B."],
  4: ["sun", null, "E", "The city is right on the edge between night and day, and Earth's spin is carrying it <i>into</i> the day: sunrise. At sunrise the Sun is due <b>east</b>. On the city's compass, that's its E arm."],
  5: ["time", null, "sunrise", "The city is right on the edge between night and day, and Earth's spin is carrying it <i>into</i> the day. That's <b>sunrise</b>."],
  6: ["let", "ABCDE", "B", NEXT_HINT, "Follow the spin arrow. On the day side, city C is the closest to the edge where day turns into night, so it sees sunset first. City B is next in line behind it, so B sees sunset next."],
  7: ["let", "ABCDE", "D", NEXT_HINT, "Follow the spin arrow. On the night side, city E is the closest to the edge where night turns into day, so it sees sunrise first. City D is next in line behind it, so D sees sunrise next."],
  8: ["fl", 2, "Flashlight 2 shines at 30°, a low slant, so its light spreads over more squares. Flashlight 1 shines straight down (90°), so its light lands on the fewest squares."],
  9: ["nyc", 2, [1, 3], "Flashlight 2's light is at 30°. In NYC the Sun is that high in the <b>morning</b> (about 9 AM), and again in the <b>afternoon</b> (about 3 PM). Morning and afternoon mirror each other: the Sun climbs until noon, then comes back down the same way."],
  10: ["let", "ABCDE", "B", TIME_HINT, "Follow the spin arrow. City E is in the middle of the day side: around noon. City B has already passed the middle and is heading toward sunset, so it's in the <b>afternoon</b>. (City A hasn't reached the middle yet: that's morning.)"],
  11: ["let", "ABCDE", "E", "Which city is facing the Sun most straight on?", "City E is around noon, in the middle of the day side, so the sunlight hits it most straight on. All five cities are on the same latitude line: the difference is the time of day."],
  12: ["sun", "D", "E", "City D is right on the edge where night turns into day: sunrise. At sunrise the Sun is due <b>east</b>."],
  13: ["time", "30°N", "morning", "All three spots are on the same longitude line, so they all have the same time of day. The line hasn't reached the middle of the day side yet (follow the spin arrow), so it's <b>morning</b> at all three."],
  14: ["sun", "60°N", "SE", "It's morning at 60°N. In the morning the Sun is in the eastern part of the sky, and (north of the equator) it's also toward the south: <b>southeast</b>. On the compass at 60°N, that's the gap between the S and E arms."],
  15: ["let", ["60°N", "30°N", "0°"], "0°", "More direct light puts more energy on each square. Look at the grid at each spot: where does the light land on the fewest squares?", "0° (the equator) is closest to where the Sun is straight overhead. Its light comes in most straight on and lands on the fewest squares, so each square gets the most energy."],
  16: ["dir", "C", "A", "N", "lon", "City A is on the same longitude line as city C (a line that runs to the North Pole), and A is closer to the North Pole. So A is <b>north</b> of C."],
  17: ["dir", "A", "B", "NW", "diag", "City B is closer to the North Pole than city A, so it's to the north. Going around the globe from A to B is against the way Earth spins, so it's also to the west. Put together: B is <b>northwest</b> of A."],
  18: ["dir", "B", "C", "SE", "diag", "City C is farther from the North Pole than city B, so it's to the south. Going around the globe from B to C is the way Earth spins, so it's also to the east. Put together: C is <b>southeast</b> of B."],
  19: ["sun", null, "SW", "The city has passed the middle of the day side and is heading toward sunset: afternoon. In the afternoon the Sun is in the western part of the sky, and (north of the equator) it's also toward the south: <b>southwest</b>. On the city's compass, that's the gap between the S and W arms."],
  20: ["time", null, "afternoon", "The city is in daylight and has already passed the middle of the day side. Earth's spin is carrying it toward sunset, so it's <b>afternoon</b>."],
  21: ["let", "ABCDE", "B", TIME_HINT, "City B is in daylight, but it hasn't reached the middle of the day side yet. Earth's spin is carrying it toward noon, so it's <b>morning</b> in B. (City C has passed the middle: that's afternoon.)"],
  22: ["let", "ABCDE", "E", NEXT_HINT, "Follow the spin arrow. City A is the night city closest to the edge where night turns into day, so it sees sunrise first. City E is next in line behind it, so E sees sunrise next."],
  23: ["fl", 1, "Flashlight 1 shines at 45°, closer to straight down than flashlight 2 (30°). Its light lands on fewer squares, so each square gets <b>more energy</b>. Flashlight 2's light is spread over more squares."],
  24: ["nyc", 1, [2], "Flashlight 1's light is at 45°. In NYC the Sun gets that high only in the middle of the day, <b>around noon</b>, when it's as high as it ever gets on the equinox (about 49°). Midday sunlight is the most direct NYC gets."],
  25: ["dir", "B", "A", "S", "diag", "City A is farther from the North Pole than city B, and almost on the same longitude line. So A is <b>south</b> of B."],
  26: ["dir", "A", "D", "SW", "diag", "City D is farther from the North Pole than city A, so it's to the south. Going around the globe from A to D is against the way Earth spins, so it's also to the west. Put together: D is <b>southwest</b> of A."],
  27: ["dir", "B", "C", "SE", "diag", "City C is farther from the North Pole than city B, so it's to the south. Going around the globe from B to C is the way Earth spins, so it's also to the east. Put together: C is <b>southeast</b> of B."],
  28: ["let", "ABCDE", "A", TIME_HINT, "Follow the spin arrow. City C is in the middle of the day side: around noon. City A has already passed the middle and is heading toward sunset, so it's in the <b>afternoon</b>. (City E hasn't reached the middle yet: that's morning.)"],
  29: ["let", "ABCDE", "C", "Which city is facing the Sun most straight on?", "City C is around noon, in the middle of the day side, so the sunlight hits it most straight on. All five cities are on the same latitude line: the difference is the time of day."],
  30: ["sun", "E", "SE", "City E is in daylight but hasn't reached the middle of the day side yet: morning. In the morning the Sun is in the eastern part of the sky, and (north of the equator) it's also toward the south: <b>southeast</b>."],
  31: ["sun", null, "SE", "The city is in daylight but hasn't reached the middle of the day side yet: morning. In the morning the Sun is in the eastern part of the sky, and (north of the equator) it's also toward the south: <b>southeast</b>. On the city's compass, that's the gap between the S and E arms."],
  32: ["time", null, "morning", "The city is in daylight, but it hasn't reached the middle of the day side yet. Earth's spin is carrying it toward noon, so it's <b>morning</b>."],
  33: ["time", "60°N", "noon", "All three spots are on the same longitude line, so they all have the same time of day. The line is in the middle of the day side, so it's <b>around noon</b> at all three, even at 60°N, where the light is spread out."],
  34: ["sun", "30°N", "S", "It's around noon at 30°N. Around noon the Sun is due <b>south</b> (for places north of the equator). On the compass at 30°N, that's its S arm."],
  35: ["let", ["60°N", "30°N", "0°"], "0°", "Look at the grid at each spot. Where does the light land on the fewest squares?", "0° (the equator) is closest to where the Sun is straight overhead. Its light comes in most straight on and lands on the fewest squares: the <b>most direct</b> sunlight."]
};
function cxStation(n) {   // practical question n on its own station: a practice picture with one question, plus the steps before it
  const Q = LP_QS[n], S = LP_STN[Q[0]], D = LP_Q[n], tab = placeOf(Q[1]);
  if (!S || !D) return null;
  const p = lpPic(S);
  const city = L => p.view.pic.cities.find(c => c.letter === L), name = L => L == null ? "the city" : L.length > 1 ? L : "city " + L;
  let q;
  if (D[0] === "dir") { const cs = p.view.pic.cities, i = cs.indexOf(city(D[1])), j = cs.indexOf(city(D[2]));
    p.view.pic.paths = [[i, j, D[4]]];
    q = { choices: DIR8.map(d => [d]), grid: true, answer: DIR8.indexOf(D[3]), hint: S.roses === "none" ? DIR_HINT_NR : DIR_HINT, reason: D[5] }; }
  else if (D[0] === "sun") q = { choices: DIR_CHOICES, grid: true, answer: DIR8.indexOf(D[2]), hint: SUN_HINT, reason: D[3], focus: city(D[1]) };
  else if (D[0] === "time") q = { choices: SCALE, scale: true, answer: CATS.indexOf(D[2]), hint: TIME_HINT, reason: D[3] + cxTimeNote(n), focus: city(D[1]) };
  else if (D[0] === "let") { const ls = typeof D[1] === "string" ? D[1].split("") : D[1];
    q = qLetter("", ls, D[2], D[3], D[4] + (LP_TIMEK.includes(n) ? cxTimeNote(n) : ""), typeof D[1] === "string" ? null : ls); }
  else if (D[0] === "fl") q = { choices: [["Flashlight 1"], ["Flashlight 2"]], answer: D[1] - 1, hint: FL_HINT, reason: D[2] };
  else q = { choices: PT_TIMES, multi: D[2], answer: D[2][0], nycAngle: S.angles[D[1] - 1], flash: D[1], hint: NYC_HINT, hint2: NYC_HINT2, reason: D[3] + cxTimeNote(n) };
  return cxStationQ(n, p, q, Q, S, tab);
}
function lpPic(S) {   // a station-style picture from a setup like LP_STN's (also the reteach pictures, CX_RETEACH)
  let p;
  if (S.kind === "t9") {   // Target 9's reteach: NYC's sky, the Sun's height over the day, a flashlight (drawT9)
    p = { t9: { h: 6, a: null, found: [] } }; p.draw = svg => drawT9(svg, p);
  } else if (S.kind === "flash") {
    p = { angles: S.angles.slice(), flashFocus: null, flashOnly: null };
    p.draw = svg => drawFlash(svg, p.angles, p.flashFocus, p.flashOnly);
  } else {
    const sun = S.kind !== "dir", sc = mkScene(makeCam(S.cam[0], S.cam[1], S.tilt), sun, { R: S.R || 215, lon0: 0 });
    const cs = S.cities.map(([letter, lat, al]) => { const cat = sun ? catOfAl(al) : null;
      return { letter, lat, al, cat, beam: sun && cat !== "night", compass: S.roses === "all" || S.roses === "none" || S.roses.includes(letter),
        skyName: letter == null ? "The sky from the city" : letter.length > 1 ? "The sky from " + letter : null }; });
    const pic = { cities: cs, station: true };
    if (S.kind === "one" || S.kind === "next") Object.assign(pic, { spin: true, arrows: true });
    if (S.kind === "lat") Object.assign(pic, { spin: true, latLine: S.lat });
    if (S.kind === "lon") Object.assign(pic, { spin: true, spinLat: -18, lonLine: S.lon, insets: true, order: cs.map(c => c.letter) });
    p = finalize({ view: { sc, pic } });
  }
  return p;
}
function cxStationQ(n, p, q, Q, S, tab) {
  const x = (LPX && (LPX.qs || []).find(y => y.n === n)) || {}, half = Number(x.pts) === 0.5;
  q.lpq = n;
  q.steps = [`<p class="cxstep">This was <b>Station ${Q[0]}: ${LP_ST[Q[0]]}</b>${/\?$/.test(LP_ST[Q[0]]) ? "" : "."}</p>`,
    `<p class="cxstep">The question: <b>${Q[3]}</b></p>`,
    `<p class="cxstep">Your answer: <b>${escH(lpSay(n, x.said))}</b>${half ? (q.multi ? " (½ point: one of your two times was right)" : " (½ point: one compass step off)") : ""}</p>`,
    `<p class="cxstep">What do you think the right answer is?</p>`];
  q.text = q.steps.join("");
  p.questions = [q]; p.tab = tab; p.station = Q[0]; p.roses = S.roses || "all";
  p.intro = S.kind === "lon" ? "All three spots are on the same longitude line (the dark line). Each spot has its own beam. The boxes show the light on a small grid at each spot."
    : S.kind === "dir" && S.roses === "none" ? "On the practical, these cities had no compasses. North always points toward the North Pole. You can turn the compasses on." : null;
  return p;
}
function cxTimeNote(n) {   // Orange's practical: "around noon" and "afternoon" were mixed up both ways (Adam, 2026-12-07)
  return LP_TIMEK.includes(n) ? `<span class="cxnote"><b>Around noon</b> is its own time: the city is in the <b>middle</b> of the day side (11 AM–1 PM). ` +
    `<b>Afternoon</b> means it has already passed the middle and is heading toward sunset (1–5 PM).</span>` : "";
}
function startCx(k) {
  const t = LPX && cxTargets().find(x => x.k === k); if (!t) return goHome();
  ppStop(); lookQuiet(); endTour(); rvScreenOff(); histReset(); st.review = false; st.lesson = null; st.more = false; st.drill = null;
  const r = CX_TIERS[t.tier], list = t.qs.map(x => x.n), kinds = cxKinds(k, list), sv = cxpMap()[k] || {};
  const parts = r.ex ? cxParts(k, list) : [];   // shaky and not yet: the step-by-step reteach first
  st.cx = { k, list, tier: t.tier, need: r.need, exK: r.ex ? kinds.miss : [], missK: kinds.miss, othK: kinds.oth, parts,
    l1need: r.l1 && kinds.miss.concat(kinds.oth).some(cxHasL1), stage: sv.stage || (parts.length ? "re" : "see"), r: sv.r || 0, i: sv.i || 0, j: sv.j || 0, streak: sv.streak || 0, l1: sv.l1 || 0, step: 0, last: "" };
  showView("lesson"); cxNextPic();
}
function cxSave() { const c = st.cx; T.cxp = T.cxp || {}; T.cxp[c.k] = { stage: c.stage, r: c.r, i: c.i, j: c.j, streak: c.streak, l1: c.l1, d: today() }; saveT(); }   // d: the day (cxpMap)
function cxParts(k, list) {   // the reteach parts for the lessons this student's missed questions came from
  const ids = list.map(n => LP_QS[n][1]), t8 = cxTargets().find(t => t.k === 8), t8re = !!t8 && CX_TIERS[t8.tier].ex;
  // the shared Target 4 + 8 part (time of day and the Sun) once: at the end of Target 8's reteach, or of Target 4's if Target 8 has none
  return (CX_RETEACH[k] || []).filter(P => P.ids === "all" || (P.ids === "shared" ? !t8re : P.ids.some(id => ids.includes(id))));
}
function cxReteach() {   // one reteach part: its picture, then its steps as a tour
  const c = st.cx, P = c.parts[c.r], p = lpPic(P.pic);
  Object.assign(p, { reteach: true, questions: [], tab: placeOf(P.tab), intro: P.title });
  COMPASS_ON = P.pic.roses !== "none"; compassLabel();
  if (P.land) { if (c.land0 === undefined) c.land0 = LAND_ON; LAND_ON = true; landLabel(); }   // Adam, 2026-12-08: the T4 reteach starts with continents on
  st.tab = p.tab; st.prob = p; st.qi = 0; setupPicture(); drawWhere();
  $("qtext").innerHTML = ""; $("choices").innerHTML = ""; $("ansRow").hidden = true; $("feedback").innerHTML = ""; $("next").hidden = true; $("check").hidden = true; $("sky").innerHTML = "";
  startTour({ steps: P.steps(), head: `Reteach: ${P.title}${c.parts.length > 1 ? ` (part ${c.r + 1} of ${c.parts.length})` : ""}`,
    next: c.r + 1 < c.parts.length ? "Next part →" : "Your practical questions →" });
}
const cxL1Phase = c => c.l1need && c.l1 < 2;
function cxPracticePic(c) {   // ~2/3 a missed kind, ~1/3 another kind on the target; level 1 only while the not-yet tier warms up
  const l1 = cxL1Phase(c), ok = n => !l1 || cxHasL1(n), miss = c.missK.filter(ok), oth = c.othK.filter(ok);
  const from = miss.length && (!oth.length || Math.random() < 2 / 3) ? miss : oth.length ? oth : c.missK;
  for (let k = 0; k < 6; k++) { const n = from[Math.floor(Math.random() * from.length)], p = cxPic(n, l1 ? 1 : null); if (p) return p; }
  return null;
}
function cxNextPic() {
  if (st.cx.stage === "re") return cxReteach();
  const c = st.cx, p = c.stage === "see" ? cxStation(c.list[c.i]) : c.stage === "ex" ? cxPic(c.exK[c.j]) : cxPracticePic(c);
  if (!p) { st.cx = null; return goHome(); }
  if (c.stage === "see") COMPASS_ON = p.roses !== "none"; else if (p.view) COMPASS_ON = true;   // stations without roses start with them off
  if (c.land0 !== undefined) { LAND_ON = c.land0; delete c.land0; landLabel(); }
  compassLabel(); $("choices").style.display = "";
  st.tab = p.tab; st.prob = p; st.qi = 0; setupPicture(); showQ(); drawWhere();
  if (c.stage === "see") { c.step = 0; return cxStep(); }
  if (c.stage === "ex") {   // a worked example: the answer is shown and explained; this picture is for reading, not answering
    const q = p.questions[0];
    st.done = true; st.shown = q.multi ? q.multi.slice() : q.answer;
    st.fb = { cls: "done", html: `<b>Worked example: here the answer is ${rightName(q)}.</b> ${q.reason}${cxTimeNote(c.exK[c.j])}` };
    showQ(true);
  }
  c.last = ""; cxHead();
}
function cxHead() {
  const c = st.cx; if (!c || c.stage === "see") return;
  $("qcount").innerHTML = c.stage === "ex" ? `Target ${c.k} · Worked example ${c.j + 1} of ${c.exK.length}: read why the answer is right`
    : `Target ${c.k} · Your turn: <b>${c.need} in a row</b> right on the first try${cxL1Phase(c) ? " (level 1 questions first)" : ""} · ` +
      `<span class="cxstreak">Streak: <b>${c.streak} of ${c.need}</b></span>${c.last ? ` <span class="cxlast">${c.last}</span>` : ""}`;
}
// Streak (Adam, 2026-12-08): right on the first try +1; right after a hint: no change; wrong after a hint: -1 (never below 0).
function cxCount(q, first, got) {
  const c = st.cx, was = c.streak;
  if (first) { c.streak++; if (q.level === 1) c.l1++; }
  else if (!got) c.streak = Math.max(0, c.streak - 1);
  c.last = first ? "Right on the first try: +1." : got ? "Right after a hint: your streak stays the same." : was ? "Missed after a hint: −1." : "Missed after a hint.";
  cxSave(); cxHead();
}
const cxNextLabel = c => c.stage === "see" ? (c.i + 1 < c.list.length ? "Next practical question →" : c.exK.length ? "Worked examples →" : "Your turn →")
  : c.stage === "ex" ? (c.j + 1 < c.exK.length ? "Next example →" : "Your turn →") : c.streak >= c.need ? "Finish →" : "Next picture →";
// The practical question, one step at a time (Adam, 2026-12-08): this was the station, this was the question, this was your
// answer, what do you think the right answer is? Then the usual answering: right = the explanation; wrong = a hint and another
// try, then the explanation.
function cxStep() {
  const c = st.cx, q = st.prob.questions[0], all = c.step >= 3;
  $("qcount").textContent = `Target ${c.k} · The practical: question ${c.i + 1} of ${c.list.length} you missed`;
  $("qtext").innerHTML = q.steps.slice(0, c.step + 1).join("");
  $("choices").style.display = all ? "" : "none"; $("ansRow").style.display = all ? "" : "none";
  if (!all) { $("check").hidden = true; $("feedback").className = ""; $("feedback").innerHTML = ""; $("next").textContent = "Next →"; $("next").hidden = false; $("next").focus(); }
  else if (!st.done) { $("next").hidden = true; $("check").hidden = !q.multi; $("check").disabled = !st.sel.length; }
}
function cxNext() {
  const c = st.cx;
  if (c.stage === "re") { c.r++; if (c.r >= c.parts.length) { c.stage = "see"; c.i = 0; } cxSave(); return cxNextPic(); }
  if (c.stage === "see") { c.i++; if (c.i >= c.list.length) { c.stage = c.exK.length ? "ex" : "try"; c.j = 0; } cxSave(); return cxNextPic(); }
  if (c.stage === "ex") { c.j++; if (c.j >= c.exK.length) c.stage = "try"; cxSave(); return cxNextPic(); }
  if (c.streak >= c.need) return cxDone();
  cxNextPic();
}
function cxDone() {
  const c = st.cx; st.cx = null; T.cx = T.cx || {}; c.list.forEach(n => { if (!(T.cx[n] >= (cxRedo() || 1))) T.cx[n] = today(); });   // an old day (before lp.redo) is replaced
  if (T.cxp) delete T.cxp[c.k]; saveT();
  const ts = cxTargets(), next = ts.find(t => !t.done);
  const fixed = c.list.map(n => { const x = (LPX.qs || []).find(y => y.n === n) || {};
    return `<li><b>Q${n}</b> (Station ${LP_QS[n][0]}): ${escH(LP_QS[n][3])} The answer was <b>${escH(lpSay(n, x.key))}</b>. You wrote ${escH(lpSay(n, x.said))}.</li>`; }).join("");
  rvScreen(`<h2>Target ${c.k} · ${TARGETS[c.k]}: corrected ✓</h2><p>${c.need} in a row right. You corrected:</p><ul>${fixed}</ul>` +
    (next ? `<p>${ts.length - ts.filter(t => !t.done).length} of ${ts.length} targets corrected.</p><button class="go" id="cxMore">Next: Target ${next.k} →</button> `
      : `<p><b>You've corrected every question you missed.</b></p>`) +
    `<button class="go alt" id="cxHome">🏠 Home</button>`);
  if ($("cxMore")) $("cxMore").onclick = () => startCx(next.k);
  $("cxHome").onclick = goHome;
}
function noTriple(seq) { for (let i = 2; i < seq.length; i++) if (seq[i] === seq[i - 1] && seq[i] === seq[i - 2]) return false; return true; }
if (params.get("clean")) document.body.classList.add("clean");

// ---------- views: Home, a lesson, the daily review (Adam, 2026-11-29) ----------
const KEY = !!params.get("key");   // the teacher's view: every lesson open
// ?teach=1 (Adam, 2026-12-09): the teacher's card on Home (free mode, every part of the Target 4 reteach with every step open, so
// it can be run on the board with the clicker; answering is optional). Review notes show on offline copies and with ?teach=1.
// window.SITE_STAGE: the staging copy (publish.sh STAGE=1), which only the teacher opens: notes on there too (Adam, 2026-12-18)
const TEACH = !!params.get("teach"), RV_NOTES = TEACH || location.protocol === "file:" || !!window.SITE_STAGE, IN_FRAME = (() => { try { return window.parent !== window; } catch (e) { return true; } })();
if (window.SITE_STAGE) document.body.classList.add("staged");   // the notes bar sits above the staging badge (CSS body.staged)
function saveT() { T.op = openIds(T.met, runs(), T.op); putT(); dirty = true; syncSoon(); }
function showView(v) {
  st.view = v; stopSpeech(); if (RV_NOTES) try { rvNoteSync(); } catch (e) { }
  ["home", "lesson", "review"].forEach(x => document.body.classList.toggle("view-" + x, x === v));
  $("home").hidden = v !== "home";
  $("navHome").classList.toggle("on", v === "home"); $("navReview").classList.toggle("on", v === "review");
  const rvOk = reviewOpen(T.met, KEY) && metTabs().length;
  $("navReview").disabled = !rvOk; $("navReview").title = rvOk ? "" : `Opens after Lesson ${REVIEW_AFTER}`;
  drawLocks(); drawWhere(); window.scrollTo(0, 0);
}
function goHome() {
  ppStop(); lookQuiet(); endTour(); rvScreenOff(); st.review = false; st.lesson = null; st.drill = null; st.cx = null;   // a review or lesson in progress keeps its place (T.rv, T.ls)
  if (st.free) { LAND_ON = st.free.land0; landLabel(); st.free = null; }   // free mode / a teacher run: continents back how they were
  showView("home"); drawNewCard(); drawTestCard(); drawHomework(); drawCxCard(); drawPPCard(); drawCerCard(); drawFreeCard(); drawTeachCard(); drawLessons(); drawTargets();
  $("lessonsBox").open = !HW_ON; $("targets").open = !HW_ON || hwState().allDone;   // homework first (Adam, 2026-12-04)
}
function drawWhere() {
  const w = $("where");
  if (st.pp) w.innerHTML = `<b>Practice practical</b> · ${st.pp.phase === "scr" ? "The scramble" : `Station ${st.pp.i + 1} of ${PP.length}`}`;
  else if (st.view === "lesson" && st.lesson != null) {
    const i = st.lesson, run = runs()[idAt(i)] || null, step = (on, ok, t) => `<span class="step${on ? " on" : ""}${ok ? " ok" : ""}">${ok ? "✓ " : ""}${t}</span>`;
    w.innerHTML = `<b>${tabName(i)}</b> · ` + (!run ? (st.more ? "extra practice" : lessonDone(T.met, i) ? "✓ done" : "")
      : step(!run.tour, run.tour, "Tutorial") + " → " + Array.from({ length: LESSON_PICS }, (_, j) => step(run.tour && run.pics === j, run.pics > j, `Picture ${j + 1}`)).join(" · "));
  } else if (st.free) w.innerHTML = st.free.kind === "free" ? "<b>Explore: Earth and the sky</b> · nothing to answer" : `<b>Teacher run: the Target ${st.free.k || 4} reteach</b> · every step open`;
  else if (st.cx) w.innerHTML = `<b>Lab practical corrections · Target ${st.cx.k}: ${TARGETS[st.cx.k]}</b> · ${st.cx.stage === "re" ? "Reteach" : st.cx.stage === "see" ? "The practical questions" : st.cx.stage === "ex" ? "Worked examples" : "Your turn"}`;
  else if (st.drill) w.innerHTML = st.drill.ck ? `<b>Check: ${tRef(st.drill.k)} · ${TARGETS[st.drill.k]}</b>` : `<b>Practice: ${tRef(st.drill.k)} · ${TARGETS[st.drill.k]} · ${STRAND[st.drill.n]} questions</b>`;
  else w.innerHTML = st.view === "review" ? `<b>${T.rv && T.rv.extra ? "Extra practice" : "Today's review"}</b>` : "";
}
// Lessons tabbed by unit (Adam, 2026-12-16): a tab per unit; the list shows the picked unit's lessons only. Opens on the
// unit of the first lesson still to do, else Unit 3.
let lsUnit = null;
// Newly posted review lessons from past units (Adam, 12/16 19:18: "some kind of banner at the top guiding students to the newly
// posted review material from past units"). One line and one button (TEACHING-BIBLE 3.11): the button opens that unit's tab in
// Lessons. Shows once the unit's lessons are open, until the student has started or finished one of them.
// Teacher test tools (Adam, 12/16 19:23: "my test account on my email doesn't have the corrections completed or the u3 lessons
// finished. can you fix that?"). The signed-in teacher only (CTX.teacher comes from Code.gs, so a student can't turn it on), or
// ?teach=1 offline. Changes only that account's own progress, saved the usual way. Adds only: nothing here can be undone, since
// the Sheet's copy is merged back in.
function drawTestCard() {
  const box = $("testCard"); box.hidden = !(ONLINE ? CTX.teacher : TEACH); if (box.hidden) return;
  const u3 = TABS.map((t, i) => i).filter(i => tabUnit(i) === 3 && live(i)), u3left = u3.filter(i => !lessonDone(T.met, i));
  const cxLeft = cxTargets().filter(t => !t.done).length;
  box.innerHTML = `<b>Teacher test tools</b> (only your account sees this; it changes only your own progress)<br>` +
    `<button id="tstU3"${u3left.length ? "" : " disabled"}>Mark Unit 3 lessons done${u3left.length ? ` (${u3left.length} left)` : " ✓"}</button>` +
    `<button id="tstCx"${cxLeft ? "" : " disabled"}>${LPX && LPX.of ? `Mark my corrections done${cxLeft ? "" : " ✓"}` : "No marked practical for this account"}</button>`;
  $("tstU3").onclick = () => { T.met = T.met || {}; u3left.forEach(i => { T.met[idAt(i)] = today(); delete runs()[idAt(i)]; }); saveT(); goHome(); };
  $("tstCx").onclick = () => { T.cx = T.cx || {}; ((LPX && LPX.qs) || []).forEach(x => { if (!T.cx[x.n]) T.cx[x.n] = today(); }); T.cxp = {}; saveT(); goHome(); };
}
function drawNewCard() {
  const box = $("newCard"), r = runs();
  const u = [1, 2].find(U => { const is = TABS.map((t, i) => i).filter(i => tabUnit(i) === U && live(i));
    return is.length && !is.some(i => lessonDone(T.met, i) || r[idAt(i)]); });
  if (u == null) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<h3>🆕 New: Unit ${u} review lessons</h3><button id="newGo">See them →</button>`;
  $("newGo").onclick = () => { lsUnit = u; $("lessonsBox").open = true; drawLessons(); $("lessonsBox").scrollIntoView({ behavior: "smooth", block: "start" }); };
}
function drawLessons() {
  const tt = tabTargets(), all = TABS.map((t, i) => i);
  const todo = all.find(i => live(i) && canOpen(i) && !lessonDone(T.met, i));
  const unit = lsUnit != null ? lsUnit : todo != null ? tabUnit(todo) : 3;
  const tabs = `<div class="utabs" role="tablist">` + UNITS.map(U => { const has = all.some(i => tabUnit(i) === U.u);
    return `<button role="tab" data-u="${U.u}" aria-selected="${U.u === unit}"${U.u === unit ? ' class="on"' : ""}${has ? "" : " disabled"}>Unit ${U.u}${has ? "" : " · soon"}</button>`; }).join("") + `</div>`;
  $("lessons").innerHTML = tabs + TABS.map((t, i) => {
    if (tabUnit(i) !== unit) return "";
    if (t.soon) return `<div class="lesson locked"><div><b>${lessonName(i)}</b> ${tabLabel(i)}<small>Target ${t.soon}</small></div><span class="lstate">Coming soon</span></div>`;
    if (t.opens && !live(i)) return `<div class="lesson locked"><div><b>${lessonName(i)}</b> ${tabLabel(i)}<small>Target${tt[i].length > 1 ? "s" : ""} ${tt[i].map(tNum).sort((a, b) => a - b).join(", ")}</small></div><span class="lstate">Opens in class (${opensSay(t)})</span></div>`;
    const done = lessonDone(T.met, i), open = canOpen(i), run = runs()[idAt(i)] || null;
    const state = run ? `In progress: ${run.tour ? `picture ${run.pics + 1} of ${LESSON_PICS}` : "tutorial"}` : done ? "✓ Done" : open && i >= REVIEW_AFTER && !t.opens && reviewIsNext(T.met, T.rd, KEY) && !lockedOut("review") ? "After your first daily review" : open ? "▶ Up next" : `🔒 Finish Lesson ${stepLive(i, -1) + 1} first`;
    const label = run ? "Keep going →" : done ? "Redo" : "Start →";
    return `<div class="lesson ${run || (open && !done) ? "open" : done ? "done" : "locked"}"><div><b>${lessonName(i)}</b> ${tabLabel(i)}` +
      `<small>Target${tt[i].length > 1 ? "s" : ""} ${tt[i].map(tNum).sort((a, b) => a - b).join(", ")}${tabUnit(i) === 3 ? ` · ${t.st}` : ""}</small></div><span class="lstate">${state}</span>` +
      (open ? `<button data-l="${i}">${label}</button>` : "") + `</div>`;
  }).join("");
  $("lessons").querySelectorAll(".utabs button").forEach(b => b.onclick = () => { lsUnit = +b.dataset.u; drawLessons(); });
  $("lessons").querySelectorAll("button[data-l]").forEach(b => { b.onclick = () => lessonFromHome(+b.dataset.l);
    if (lockedOut("lesson", +b.dataset.l)) { b.disabled = true; b.textContent = "🔒"; b.title = "Finish your lessons first"; } });
}
function lessonFromHome(i) {   // a new lesson past the review's: point to the first review, but don't lock the lesson
  // 2026-12-10 (Adam: a loop): a student behind on due lessons can't open the review (lockedOut), so don't send them there.
  if (i < REVIEW_AFTER || TABS[i].opens || !reviewIsNext(T.met, T.rd, KEY) || lockedOut("review") || runs()[idAt(i)] || lessonDone(T.met, i)) return startLesson(i);   // a class-time lesson (opens) never waits for the first review
  st.review = false; st.lesson = null; st.drill = null; st.cx = null; showView("lesson");   // Home hides the panel this screen uses
  rvScreen(`<h2>Do your daily review first</h2><p>Your daily review is open. Do it now, then come back for ${lessonName(i)}.</p>` +
    `<button class="go" id="rfReview">Start your first daily review →</button> ` +
    `<button class="go" id="rfHome" style="background:#fff;color:var(--teal)">🏠 Home</button> ` +
    `<button class="go" id="rfLesson" style="background:#fff;color:var(--teal)">Go to ${lessonName(i)}</button>`);
  $("rfReview").onclick = startReview; $("rfHome").onclick = goHome; $("rfLesson").onclick = () => startLesson(i);
}
function startLesson(i, more) {
  if ((!canOpen(i) && !TEACH) || lockedOut("lesson", i, more)) return goHome();   // the teacher may open any lesson (12/11)
  ppStop();
  endTour(); rvScreenOff(); histReset(); st.review = false; st.drill = null; st.cx = null;
  st.tab = i; st.lesson = i; st.more = !!more;
  if (!more && !runs()[idAt(i)]) { runs()[idAt(i)] = { tour: 0, pics: 0 }; saveT(); }
  showView("lesson");
  newPicture();
  if (!more && (!runs()[idAt(i)].tour || TEACH) && TOURS[idAt(i)]) startTour();   // the teacher always gets the tutorial (U3L11 slides, 12/11)
  else if (!more && !runs()[idAt(i)].tour) lessonTourDone();
}
// T.ls: { lesson id: { tour: 1 once the tutorial is done, pics: practice pictures done } } for each lesson in progress
function runs() { if (!T.ls || typeof T.ls !== "object" || "i" in T.ls) T.ls = {}; return T.ls; }
function lessonRun() { return st.lesson != null && !st.more ? runs()[idAt(st.lesson)] || null : null; }
function lessonTourDone() { const run = lessonRun(); if (run && !run.tour) { run.tour = 1; saveT(); drawWhere(); } }
function lessonPictureDone() {   // the last question of a lesson picture was answered
  const run = lessonRun(); run.pics++; saveT();
  if (run.pics < LESSON_PICS) { newPicture(); drawWhere(); return; }
  const i = st.lesson, first = !lessonDone(T.met, i), nxt = stepLive(i, 1), had = nxt != null && canOpen(nxt);
  T.met = T.met || {}; if (!T.met[idAt(i)]) T.met[idAt(i)] = today();
  delete runs()[idAt(i)]; saveT();
  // a student who did later lessons before this one was added goes on to the first one they haven't done
  const todo = first ? TABS.findIndex((t, j) => j > i && canOpen(j) && !lessonDone(T.met, j)) : -1, go = todo >= 0 ? todo : nxt; drawTargets(); drawHomework();
  drawWhere(); const rvOk = reviewOpen(T.met, KEY); $("navReview").disabled = !rvOk; $("navReview").title = rvOk ? "" : `Opens after Lesson ${REVIEW_AFTER}`; drawLocks();
  // 2026-12-09 (found by test): with Lesson 9 due, finishing Lesson 8 unlocks the review on paper, but a student still behind on
  // lessons can't open it (lockedOut), so the screen doesn't offer it: Lesson 9 comes first.
  const rvLock = lockedOut("review");
  const push = !rvLock && reviewIsNext(T.met, T.rd, KEY) && (go == null || (go >= REVIEW_AFTER && !TABS[go].opens));   // the first daily review is the next thing to do (not ahead of a class-time lesson)
  rvScreen(`<h2>${tabName(i)}: done! ✓</h2>` +
    (!push && first && nxt != null && !had ? `<p>🔓 <b>${tabName(nxt)}</b> is unlocked.</p>` : "") +
    (first && i === REVIEW_AFTER - 1 && rvLock ? `<p>Your daily review opens when your lessons are done.</p>`
      : first && i === REVIEW_AFTER - 1 ? `<p>🔓 <b>Your daily review is unlocked!</b> It mixes questions from every lesson you've finished. Do it now. The other lessons come after it.</p>`
      : push ? `<p><b>Next: your first daily review.</b> The other lessons come after it.</p>`
      : `<p>${!first ? "Nice work. These answers count toward your targets." : !reviewOpen(T.met, KEY) ? `Your daily review opens after Lesson ${REVIEW_AFTER}.` : "These questions are now part of your daily review."}</p>`) +
    (push || (i === REVIEW_AFTER - 1 && reviewOpen(T.met, KEY) && !rvLock) ? `<button class="go" id="lsReview">${(T.rd || []).length ? "Start today's review →" : "Start your first daily review →"}</button> ` : "") +
    (go != null && !push ? `<button class="go" id="lsNext"${i === REVIEW_AFTER - 1 ? ' style="background:#fff;color:var(--teal)"' : ""}>Next: ${lessonName(go)} →</button> ` : "") +
    `<button class="go" id="lsMore" style="background:#fff;color:var(--teal)">More practice</button> ` +
    `<button class="go" id="lsHome" style="background:#fff;color:var(--teal)">🏠 Home</button>`);
  if ($("lsNext")) $("lsNext").onclick = () => startLesson(go);
  if ($("lsReview")) $("lsReview").onclick = startReview;
  $("lsMore").onclick = () => startLesson(i, true); if (lockedOut("lesson", i, true)) $("lsMore").hidden = true;
  $("lsHome").onclick = goHome;
}
// ---------- the site intro (Adam, 2026-11-29) ----------
let intro = null;
function introNextStep() {   // the main thing to do next: the first open lesson not done, else the review
  const i = TABS.findIndex((t, j) => canOpen(j) && !lessonDone(T.met, j));
  if (i >= 0 && !lessonDone(T.met, REVIEW_AFTER - 1)) return { label: `Start ${lessonName(i)} →`, go: () => startLesson(i) };
  if (reviewOpen(T.met, KEY) && metTabs().length && !lockedOut("review")) return { label: "Start today's review →", go: startReview };   // 2026-12-10: not while behind on lessons
  if (i >= 0) return { label: `Start ${lessonName(i)} →`, go: () => startLesson(i) };
  return { label: "Got it", go: () => {} };
}
function introSteps() { return INTRO.filter(S => !S.el || ($(S.el) && !$(S.el).hidden)); }
function startIntro() {
  if (st.view !== "home") goHome();
  intro = { steps: introSteps(), i: 0 };
  $("introDim").hidden = false; $("introCard").hidden = false;
  introStep();
}
function introStep() {
  stopSpeech();
  document.querySelectorAll(".spot").forEach(e => e.classList.remove("spot"));
  const S = intro.steps[intro.i], last = intro.i === intro.steps.length - 1;
  if (S.el) { $(S.el).classList.add("spot"); $(S.el).scrollIntoView({ block: "center", behavior: "smooth" }); }
  $("introCount").textContent = `How this site works · ${intro.i + 1} of ${intro.steps.length}`;
  $("introTitle").textContent = S.title; $("introText").textContent = typeof S.text === "function" ? S.text() : S.text;
  $("introBack").disabled = intro.i === 0;
  $("introSkip").hidden = intro.i === 0 || last;   // skippable after the first step
  $("introNext").textContent = last ? introNextStep().label : "Next →";
  const vocab = last && vocabFirst();   // a real link, like Home's vocab button: the school page blocks other ways of leaving its frame
  $("introNext").hidden = vocab; $("introVocab").hidden = !vocab;
  if (vocab) $("introVocab").href = CTX.url + "?page=vocab";
  if (last && !T.intro) { T.intro = 1; saveT(); syncSoon(0); }   // save now: the vocab link leaves this page
}
function endIntro(go) {
  stopSpeech();
  document.querySelectorAll(".spot").forEach(e => e.classList.remove("spot"));
  $("introDim").hidden = true; $("introCard").hidden = true; intro = null;
  if (!T.intro) { T.intro = 1; saveT(); }
  if (go) introNextStep().go();
}
$("introBtn").onclick = startIntro;
$("introBack").onclick = () => { if (intro && intro.i > 0) { intro.i--; introStep(); } };
$("introNext").onclick = () => { if (!intro) return; if (intro.i < intro.steps.length - 1) { intro.i++; introStep(); } else endIntro(true); };
$("introSkip").onclick = () => endIntro(false);
$("introVocab").onclick = () => endIntro(false);
$("navHome").onclick = goHome;
$("navReview").onclick = startReview;

function newPicture(seed) {
  if (seed) st.prob = generate(st.tab, seed);   // a picture asked for by number is shown as is
  else {
    const before = recent[st.tab] || [];
    for (let k = 0; k < 40; k++) {
      st.prob = generate(st.tab, Math.floor(Math.random() * 1e6) + 1);
      if (noTriple(before.concat(answersOf(st.prob))) && !heatRepeats(st.prob)) break;
    }
  }
  heatNote(st.prob);
  recent[st.tab] = (recent[st.tab] || []).concat(answersOf(st.prob)).slice(-2);
  st.qi = 0;
  setupPicture();
  showQ();
}
function setupPicture() {
  closeHeat();
  $("intro").textContent = st.prob.intro || TABS[st.tab].intro;
  render();
  $("svg").classList.toggle("turn", !!st.prob.view);
  $("draghint").textContent = st.prob.view ? "Drag the globe to turn it." : "Drag the sky to turn it.";
  $("beamBtn").hidden = true;
  $("draghint").hidden = !st.prob.view; $("reset").hidden = !st.prob.view || st.prob.view.cur === st.prob.view.sc;
  $("compassBtn").hidden = !st.prob.view || !!st.prob.view.pic.poleTips; $("landBtn").hidden = !st.prob.view;   // Lesson 10's cities have no compasses
  $("heatSkyBtn").hidden = $("heatGraphBtn").hidden = !st.prob.heat || !!(HEAT_SHOW && HEAT_SHOW.pair); heatViewLabels();
  orbClose(); $("orbBtn").hidden = !st.prob.orbit; orbBtnLabel();
  $("picinfo").textContent = st.prob.reteach ? "Reteach" : st.prob.station ? `Station ${st.prob.station}` : `Picture ${idAt(st.tab) + 1}-${st.prob.seed}`;
  $("tourBtn").hidden = !TOURS[idAt(st.tab)];
  if (params.get("key")) $("key").innerHTML = "<ol>" + st.prob.questions.map(q => `<li>${q.text} <b>${q.multi ? pickNames(q, q.multi) : q.choices[q.answer][0]}</b>` +
    `<br><small>Target ${q.target} · level ${q.level} · ${q.kind}${Object.keys(q.ideas || {}).length ? " · tags: " + Object.entries(q.ideas).map(([i, t]) => q.choices[i][0] + " = " + t).join(", ") : ""}</small>` +
    `<br><small>${q.reason}</small></li>`).join("") + "</ol>" +
    (HW_ON ? `<p><small>Review: ${st.review ? "on" : "off"} · today ${todayRv() ? `${todayRv().n} of ${todayRv().N}` : `would be ${RV_N}`} questions · goal ${reviewGoal(T.t, metTabs(), today())} days · lessons in progress ${JSON.stringify(runs())} · finished lessons: ${metTabs().map(i => i + 1).join(", ") || "none"} · ` +
      `tab targets: ${tabTargets().map((a, i) => `${i + 1}→${a.length ? "T" + a.join("/T") : "coming soon"}`).join(" ")} · review days: ${(T.rd || []).length}</small></p>` : "");
}
// Adam, 2026-12-09: "the answers shouldn't be draggable until the animation is done": while a reteach picture is moving (zoom, Earth
// turning between two times, cities popping in, Target 9's Sun), the tiles are dimmed and can't be picked up.
const rtWatch = () => !!(tour && (RT.seq.length || RT.turn || RT.zoom || RT.pops.length || RT.t9run || RT.t5run));
function rtWatchSync() {
  const w = rtWatch(); if (document.body.classList.contains("rtwatch") === w) return;
  document.body.classList.toggle("rtwatch", w);
  document.querySelectorAll("#tourAsk .dhint").forEach(h => { h.textContent = w ? "Watch first…" : "Drag one into the box:"; });
}
function render() {
  if (RV_NOTES) try { rvNoteSync(); } catch (e) { }   // (not yet defined while the page is starting)
  try { rtWatchSync(); } catch (e) { }   // (RT is not yet defined while the page is starting)
  const svg = $("svg"); while (svg.firstChild) svg.removeChild(svg.firstChild); st.prob.draw(svg);
  const v = st.prob.view, f = v && v.pic.focus, sky = $("sky").querySelector("svg");
  if (f && sky && sky.dataset.city === f.letter + f.al) paintSky(sky, f);   // keep the sky turned the same way as the globe
  if (tour) tourPaint(svg);
}
// Dragging turns the camera: sideways = walk around the globe, up/down = look from higher or lower.
// Sideways goes all the way around, so any city can be seen straight on.
// The sky dome uses the same handler, so both pictures turn together.
let frame = 0;
function dragTurns(svg, vbW) {
  let drag = null;
  svg.addEventListener("pointerdown", ev => {
    const v = st.prob && st.prob.view; if (!v) return;
    if (v.pic.pop && (v.pic.zk || 0) > 0) {   // standing in a city's sky (T4 reteach): drag looks around the sky, the globe underneath doesn't turn
      if (v.pic.zk !== 1 || RT.zoom || RT.seq.length) return;
      drag = { x: ev.clientX, y: ev.clientY, a: RT.sky.a, e: RT.sky.e, sky: true }; try { svg.setPointerCapture(ev.pointerId); } catch (e) { } return; }
    drag = { x: ev.clientX, y: ev.clientY, a: v.cur.cam.a, e: v.cur.cam.e }; try { svg.setPointerCapture(ev.pointerId); } catch (e) { }
  });
  svg.addEventListener("pointermove", ev => {
    if (!drag) return;
    if (drag.sky) { Object.assign(RT.sky, turnSky(drag, ev.clientX - drag.x, ev.clientY - drag.y)); RT.skyRot = (RT.skyRot || 0) * 0.85; cancelAnimationFrame(frame); frame = requestAnimationFrame(render); return; }
    const v = st.prob.view, k = 0.35 * vbW / svg.getBoundingClientRect().width;
    let a = drag.a - (ev.clientX - drag.x) * k, e = drag.e + (ev.clientY - drag.y) * k;
    e = Math.max(-30, Math.min(90, e));
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { v.cur = rescene(v.sc, a, e); render(); $("reset").hidden = false; });
  });
  ["pointerup", "pointercancel"].forEach(n => svg.addEventListener(n, () => { drag = null; }));
}
dragTurns($("svg"), W);
function heatViewLabels() { [["heatSkyBtn", "sky", "Sky"], ["heatGraphBtn", "graph", "Temperature graph"]].forEach(([id, k, n]) => {
  $(id).textContent = `${n}: ${HEAT_VIEW[k] ? "on" : "off"}`; $(id).classList.toggle("on", HEAT_VIEW[k]); }); }
[["heatSkyBtn", "sky"], ["heatGraphBtn", "graph"]].forEach(([id, k]) => { $(id).onclick = () => { HEAT_VIEW[k] = !HEAT_VIEW[k];
  try { localStorage.setItem(HEAT_VIEW_KEY, JSON.stringify(HEAT_VIEW)); } catch (e) { } heatViewLabels(); render(); }; });
function compassLabel() { $("compassBtn").textContent = COMPASS_ON ? "Compasses: on" : "Compasses: off"; $("compassBtn").classList.toggle("on", COMPASS_ON); }
compassLabel();
$("compassBtn").onclick = () => { COMPASS_ON = !COMPASS_ON; compassLabel(); render(); };
function landLabel() { $("landBtn").textContent = LAND_ON ? "Continents: on" : "Continents: off"; $("landBtn").classList.toggle("on", LAND_ON); }
landLabel();
$("landBtn").onclick = () => { LAND_ON = !LAND_ON; landLabel(); render(); };
$("reset").onclick = () => { if (!st.prob.view) { Object.assign(ANS, SKY_VIEW); if (ANS.paint) ANS.paint(); $("reset").hidden = true; return; }
  st.prob.view.cur = st.prob.view.sc; render(); $("reset").hidden = true; };
function showQ(keep) {   // keep = coming back to a tab: redraw this question as it was left
  stopSpeech();
  const q = st.prob.questions[st.qi];
  if (!keep) { st.tries = 0; st.done = false; st.wrong = []; st.shown = null; st.fb = null; st.sel = []; st.firstIdea = null; st.firstPick = null;
    st.t0 = Date.now(); st.t1 = null; st.tDone = null;
    $("skylab").hidden = true; }   // NYC's sky closes with each new question, so it can't sit over the next one (2026-12-02)
  st.sel = st.sel || [];
  const rvAt = st.review && T.rv ? T.rv.n + (st.done ? 0 : 1) : 0;   // past N = finishing the last picture
  $("qcount").textContent = st.drill ? `${st.drill.ck ? "Check · " : ""}Question ${Math.min(drillN(), st.drill.done + (st.done ? 0 : 1))} of ${drillN()}` : st.review && T.rv ? `Today's review: ${rvAt <= T.rv.N ? `question ${rvAt} of ${T.rv.N}` : "one more, to finish this picture"} · from "${TABS[st.tab].label}"`
    : `Question ${st.qi + 1} of ${st.prob.questions.length}`;
  $("qtext").innerHTML = q.text;
  const box = $("choices"); box.innerHTML = ""; box.className = q.pics ? "pics" : q.scale ? "scale" : q.grid ? "grid8" : q.times ? "times" : q.list ? "list" + (q.cols === 2 ? " cols2" : "") : "";
  const GRID = { NW: [1, 1], N: [1, 2], NE: [1, 3], W: [2, 1], E: [2, 3], SW: [3, 1], S: [3, 2], SE: [3, 3], "The Sun is not out": [2, 2] };
  q.choices.forEach((c, i) => {
    const b = document.createElement("button");
    b.innerHTML = c[0] + (c[1] ? `<small>${c[1]}</small>` : "");
    if (c[2]) { b.innerHTML = c[2]; b.setAttribute("aria-label", c[0]); }   // a picture choice: the words are read aloud and shown in the answer
    if (q.multi) b.onclick = () => toggleSel(i); else { b.classList.add("drag"); dragAns(b, () => choose(i, b)); }
    if (q.times) { const [r, k] = TIME_POS[i]; b.style.gridRow = r; b.style.gridColumn = k; }
    if (q.grid) { const [r, k] = GRID[c[0]]; b.style.gridRow = r; b.style.gridColumn = k; if (c[0].length > 2) b.classList.add("mid"); }
    box.appendChild(b);
  });
  const btns = [...box.children];
  st.wrong.forEach(i => { btns[i].classList.add("wrong"); btns[i].disabled = true; });
  if (st.shown !== null) [].concat(st.shown).forEach(i => btns[i].classList.add("right"));
  st.sel.forEach(i => btns[i].classList.add("sel"));
  $("ansRow").hidden = !!q.multi; ansSync();
  $("check").hidden = !q.multi || st.done; $("check").disabled = !st.sel.length;
  $("feedback").className = st.fb ? st.fb.cls : ""; $("feedback").innerHTML = st.fb ? st.fb.html : "";
  if (st.done) { btns.forEach(b => b.disabled = true); if (look) $("next").hidden = true; else { collapseChoices(); showNext(false); } } else $("next").hidden = true;
  showFocus(st.done);
  score();
}
function showFocus(on) {   // after the answer: only this city on the globe, plus its sky
  if (!on && !tour && HEAT_SHOW) { closeHeat(); render(); }
  const q = st.prob.questions[st.qi], v = st.prob.view, f = on && q.focus && v ? q.focus : null;
  if (v && v.pic.focus !== f) { v.pic.focus = f; render(); }
  if (st.prob.phase) phaseShow(st.prob, q, on);
  if (st.prob.states) statesShow(st.prob, q, on);
  if (st.prob.flame) flameShow(st.prob, q, on);
  if (st.prob.flameOut) outShow(st.prob, q, on);
  if (st.prob.u2atoms) u2AtomsShow(st.prob);
  if (st.prob.chSort) chSortShow(st.prob, on);
  if (st.prob.energy) enFrameShow(st.prob);
  if (st.prob.u2fuel) chSortShow(st.prob, on);   // piece 4: the picture can change once answered
  if (st.prob.causes || st.prob.heat || st.prob.orbit) { const s = st.prob.shown; if (!s || s.q !== q || s.done !== on) { st.prob.shown = { q, done: on }; render(); } }
  if (st.prob.angles) { const ff = on && q.nycAngle !== undefined ? q.flash : null, fo = q.nycAngle !== undefined ? q.flash : null;
    if (st.prob.flashFocus !== ff || st.prob.flashOnly !== fo) { st.prob.flashFocus = ff; st.prob.flashOnly = fo; Object.assign(ANS, SKY_VIEW, { paint: null, pm: false, twin: false }); render(); }
    drawBeamBtn(ff);
    $("draghint").hidden = !ff; $("reset").hidden = !ff || (ANS.a === SKY_VIEW.a && ANS.e === SKY_VIEW.e); }
  if (f) drawSky($("sky"), f); else if (on && q.nycAngle !== undefined) drawNycAnswer($("sky"), q); else if (on && st.prob.heat) drawHeatAnswer($("sky"), q); else $("sky").innerHTML = "";
  document.body.classList.toggle("answering", !!$("sky").firstChild);
}
// Once a question is finished, keep only the correct answer's button so the screen isn't crowded (Adam, 2026-11-24).
function collapseChoices() {
  const q = st.prob.questions[st.qi], box = $("choices");
  const keep = q.multi || [];   // pick-one: the answer shows in the box under the question (2026-12-18)
  [...box.children].forEach((b, i) => { if (!keep.includes(i)) b.style.display = "none"; else { b.style.gridRow = ""; b.style.gridColumn = ""; b.classList.remove("sel"); } });
  box.className = "";
}
function showNext(focus) {
  const last = st.qi === st.prob.questions.length - 1;
  const run = lessonRun();
  $("next").textContent = st.cx ? cxNextLabel(st.cx) : st.drill ? (st.drill.done >= drillN() ? "Finish →" : !last ? "Next question →" : "Next picture →") : !last ? "Next question →" : run ? (run.pics + 1 >= LESSON_PICS ? "Finish the lesson →" : "Next picture →")
    : !st.review ? "New picture →" : T.rv.n >= T.rv.N ? "Finish the review →" : "Next picture →";
  $("next").hidden = false; if (focus) $("next").focus();
}
function choose(i, b) {
  if (st.done) return;
  const q = st.prob.questions[st.qi], btns = [...$("choices").children];
  if (st.tries === 0) { st.firstPick = [i]; st.t1 = Date.now(); }
  if (i === q.answer) {
    b.classList.add("right"); st.shown = i; if (st.tries === 0) st.right++; st.total++;
    logAnswer(q, st.tries === 0, true);
    finish(`<b>${st.tries === 0 ? "Yes!" : "Yes, that's it."}</b> ${q.reason}`, false);
  } else {
    b.classList.add("wrong"); b.disabled = true; st.wrong.push(i);
    const two = q.choices.length === 2;   // Adam, 12/23: with two choices the second try is forced, so it would count as "right with hint"
    if (two && st.tries === 0) st.firstIdea = (q.ideas || {})[i] || null;
    if (st.tries === 0 && !two) { st.firstIdea = (q.ideas || {})[i] || null; st.tries = 1; st.fb = { cls: "try", html: `<b>Not quite.</b> ${(q.hintBy && q.hintBy[q.choices[i][0]]) || q.hint} Try again.` }; $("feedback").className = st.fb.cls; $("feedback").innerHTML = st.fb.html;   // hintBy: a hint for one wrong pick
      if (st.prob.phase && q.hintFrame) { phaseFrame(st.prob, q); if (q.watchAfter) phaseShow(st.prob, q, false); }
      if (st.prob.energy && q.hintFrame) enFrameShow(st.prob); }   // watchAfter: the step starts looping (phaseShow)
    else { st.total++; btns[q.answer].classList.add("right"); st.shown = q.answer; logAnswer(q, false); finish(`<b>The answer is ${q.list ? `“${q.choices[q.answer][0]}”` : q.choices[q.answer][0] + "."}</b> ${q.reason}`, true); }
  }
  ansSync();
}
// The box under the question: the right answer once it's known; empty until then. A wrong answer stays crossed out where it is,
// not in the box too (Adam, 2026-12-18: crossed out in both places "is confusing and obscures the box")
function ansSync() {
  const q = st.prob && st.prob.questions[st.qi], slot = $("ansSlot"); if (!q || q.multi) return;
  const c = st.shown !== null && st.shown !== undefined && !Array.isArray(st.shown) ? st.shown : null;
  slot.className = "dslot" + (c === null ? "" : " set");
  slot.innerHTML = c === null ? "" : q.choices[c][2] || q.choices[c][0] + (q.choices[c][1] ? `<small>${q.choices[c][1]}</small>` : "");
}
// A pick-one answer: press it, drag it into the box, let go. A tap does nothing (Adam, 2026-12-18: a double tap on Next landed on the
// next question's answer, students mis-tap, and it slows blind tapping). Like the reteach's drag tiles (dragChip).
function dragAns(b, onDrop) {
  b.onpointerdown = e => {
    if (b.disabled || st.done || e.button > 0) return;
    e.preventDefault();
    const slot = $("ansSlot"), r = b.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, g = b.cloneNode(true);
    g.classList.remove("drag"); g.classList.add("ghost");
    Object.assign(g.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", gridRow: "", gridColumn: "" });
    document.body.appendChild(g); b.classList.add("lift");
    const over = ev => { const s = slot.getBoundingClientRect(), m = 18; return ev.clientX > s.left - m && ev.clientX < s.right + m && ev.clientY > s.top - m && ev.clientY < s.bottom + m; };
    const mv = ev => { g.style.left = ev.clientX - dx + "px"; g.style.top = ev.clientY - dy + "px"; slot.classList.toggle("hot", over(ev)); };
    const up = ev => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      g.remove(); b.classList.remove("lift"); slot.classList.remove("hot"); if (ev.type === "pointerup" && over(ev)) onDrop(); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
}
// Pick-one-or-two questions: tap times to select them (two at most), then Check.
function toggleSel(i) {
  if (st.done) return;
  const q = st.prob.questions[st.qi], none = q.choices.length - 1;   // the last choice ("Impossible") stands alone
  if (st.sel.includes(i)) st.sel = st.sel.filter(k => k !== i);
  else if (i === none) st.sel = [i];
  else { st.sel = st.sel.filter(k => k !== none).concat(i); if (st.sel.length > 2) st.sel.shift(); }
  [...$("choices").children].forEach((b, k) => b.classList.toggle("sel", st.sel.includes(k)));
  $("check").disabled = !st.sel.length;
}
const pickNames = (q, list) => list.map(i => q.choices[i][0] + (q.choices[i][1] ? ` (${q.choices[i][1]})` : "")).join(" and ");
function checkMulti() {
  const q = st.prob.questions[st.qi], btns = [...$("choices").children], ans = q.multi;
  if (st.tries === 0) { st.firstPick = st.sel.slice(); st.t1 = Date.now(); }
  const good = st.sel.filter(i => ans.includes(i)), bad = st.sel.filter(i => !ans.includes(i));
  if (!bad.length && good.length === ans.length) {
    good.forEach(i => btns[i].classList.add("right")); st.shown = ans.slice(); st.sel = [];
    if (st.tries === 0) st.right++; st.total++;
    logAnswer(q, st.tries === 0, true);
    finish(`<b>${st.tries === 0 ? "Yes!" : "Yes, that's it."}</b> ${q.reason}`, false); return;
  }
  if (st.tries === 0) {
    st.tries = 1; st.firstIdea = bad.map(i => (q.ideas || {})[i]).find(Boolean) || null;
    bad.forEach(i => { btns[i].classList.add("wrong"); btns[i].classList.remove("sel"); btns[i].disabled = true; st.wrong.push(i); });
    st.sel = good; $("check").disabled = !st.sel.length;
    const h = !bad.length ? q.hint2 : good.length ? "One of those is right and one isn't. " + q.hint : q.hint;
    st.fb = { cls: "try", html: `<b>Not quite.</b> ${h} Try again.` }; $("feedback").className = st.fb.cls; $("feedback").innerHTML = st.fb.html;
  } else {
    st.total++; ans.forEach(i => btns[i].classList.add("right")); st.shown = ans.slice(); st.sel = [];
    logAnswer(q, false);
    finish(`<b>The answer is ${pickNames(q, ans)}.</b> ${q.reason}`, true);
  }
}
$("check").onclick = checkMulti;
function finish(html, missed) {
  if (st.firstIdea && IDEAS[st.firstIdea]) html += ` <span class="ideafb">${IDEAS[st.firstIdea].fb}</span>`;   // one gentle line, after a tagged wrong pick
  if (st.cx && st.cx.stage === "try" && st.cx.last) html += `<span class="cxfb">${st.cx.last} Streak: <b>${st.cx.streak} of ${st.cx.need}</b>${st.cx.streak >= st.cx.need ? " ✓" : ""}</span>`;   // the header hides while answering
  st.done = true; st.tDone = Date.now(); $("check").hidden = true;
  [...$("choices").children].forEach(b => b.disabled = true);
  st.fb = { cls: "done" + (missed ? " missed" : ""), html };
  $("feedback").className = st.fb.cls; $("feedback").innerHTML = html;
  collapseChoices();
  showFocus(true);
  showNext(true);
  score();
  histAdd(missed);
}
$("next").onclick = () => {
  if (st.tDone) { st.rd = Math.round((Date.now() - st.tDone) / 100) / 10; st.tDone = null; }   // goes out with the next answer
  if (st.cx && st.cx.stage === "see" && st.cx.step < 3) { st.cx.step++; cxStep(); return; }
  if (st.cx) { if (st.qi < st.prob.questions.length - 1) { st.qi++; showQ(); } else cxNext(); return; }
  if (st.drill) { if (st.drill.done >= drillN()) endDrill(); else if (st.qi < st.prob.questions.length - 1) { st.qi++; showQ(); } else drillNext(); return; }
  if (st.qi < st.prob.questions.length - 1) { st.qi++; showQ(); }
  else if (st.review) { if (T.rv.n >= T.rv.N) endReview(); else { st.rvIdx++; rvPicture(); } }
  else if (lessonRun()) lessonPictureDone();
  else newPicture();
};
// ---------- looking back at answered questions (Adam, 2026-12-02) ----------
// "A back button and a way to see the practice questions and their answers/wrong choices at the end of a practice."
// Look only: nothing can be answered again, and nothing is counted or saved. The done screen of a review or a targeted
// practice lists every question; after any miss, a pop-up asks the student to look at the ones they missed.
const HIST_MAX = 40;
function histAdd(missed) {
  const q = st.prob.questions[st.qi];
  hist.push({ prob: st.prob, tab: st.tab, qi: st.qi, q, ok: !missed && st.tries === 0, missed: !!missed, wrong: st.wrong.slice(),
    shown: st.shown, fb: st.fb, firstIdea: st.firstIdea, seen: false });
  if (hist.length > HIST_MAX) hist.shift();
  drawLook();
}
function lookQuiet() {   // leave looking back without redrawing (something else is about to draw)
  if (look && look.live) Object.assign(st, look.live);
  look = null; document.body.classList.remove("looking"); $("lookPop").hidden = true; drawLook();
}
function histReset() { lookQuiet(); hist = []; endScreen = null; drawLook(); }
const plainText = h => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent.trim(); };
const choiceName = (q, i) => q.choices[i][0] + (q.choices[i][1] ? ` (${q.choices[i][1]})` : "");
const rightName = q => q.multi ? pickNames(q, q.multi) : choiceName(q, q.answer);
function picksSay(h) {   // what the student picked, in order (pick-two questions: the wrong picks)
  const q = h.q;
  if (h.pp) return h.pp.picks.length ? `you picked <b>${h.pp.picks.map(i => choiceName(q, i)).join(" and ")}</b>` : "you left it blank";
  if (q.multi) return `you picked <b>${pickNames(q, h.wrong)}</b>`;
  const p = h.wrong.map(i => choiceName(q, i)).concat(h.missed ? [] : [choiceName(q, q.answer)]);
  return `you picked <b>${p[0]}</b>` + (p[1] ? `, then <b>${p[1]}</b>` : "");
}
function lookAt(i, from) {
  const h = hist[i]; if (!h) return;
  if (!look) { endTour(); look = { live: from === "end" ? null : { prob: st.prob, tab: st.tab, qi: st.qi, tries: st.tries, done: st.done,
    wrong: st.wrong.slice(), shown: st.shown, fb: st.fb, sel: (st.sel || []).slice(), firstIdea: st.firstIdea } }; }
  look.i = i; h.seen = true;
  rvScreenOff(); $("skylab").hidden = true; $("lookPop").hidden = true; document.body.classList.add("looking");
  Object.assign(st, { prob: h.prob, tab: h.tab, qi: h.qi, tries: 1, done: true, wrong: h.wrong.slice(), shown: h.shown, fb: h.fb, sel: [], firstIdea: h.firstIdea });
  setupPicture(); showQ(true); drawLook(); window.scrollTo(0, 0);
}
function lookStop() {   // back to the question the student was on, or to the done screen
  if (!look) return;
  const L = look; look = null; document.body.classList.remove("looking"); drawLook();
  if (L.live) { Object.assign(st, L.live); setupPicture(); showQ(true); }
  else if (endScreen) endScreen();
}
function drawLook() {
  $("lookRow").hidden = !!look || !hist.length;
  $("lookBar").hidden = !look;
  if (!look) return;
  const h = hist[look.i];
  $("lookSay").innerHTML = `<b>Looking back: question ${look.i + 1} of ${hist.length}.</b> You can look, but not change it.<br>` +
    (h.ok ? (h.pp ? "✓ Right." : "✓ Right on the first try.")
      : (h.missed ? (h.pp && h.pp.pts ? "½ point: " : "✗ Missed: ") : "Right on the second try: ") + picksSay(h) + "." + (h.missed ? ` The answer is <b>${rightName(h.q)}</b>.` : "") +
        `<br><b>Think:</b> Why is <b>${rightName(h.q)}</b> right? What was wrong with your first pick?`);
  $("lookPrev").disabled = look.i === 0; $("lookNext").disabled = look.i === hist.length - 1;
  $("lookMiss").hidden = !!look.live || nextMiss(look.i) < 0;   // from the done screen: step through the misses
  $("lookDone").textContent = look.live ? "Back to my question" : "Back to the list";
}
function histList(part) {   // the done screen's list of every question
  if (!hist.length) return "";
  const miss = hist.filter(h => !h.ok), left = miss.filter(h => !h.seen).length;
  return `<h3 class="hlh">Your questions: ${hist.length - miss.length} of ${hist.length} right${hist[0].pp ? "" : " on the first try"}</h3>` +
    (part ? "<p>Only the questions from this visit are here.</p>" : "") +
    (miss.length ? `<p>${left ? `Look at each <b>✗</b> question. What did you pick? Why is the answer right? <b>${left} left to look at.</b>` : "✓ You looked at every question you missed."}</p>` : "") +
    `<ol class="hl">` + hist.map((h, i) => `<li class="${h.ok ? "ok" : "miss"}"><span class="mk">${h.ok ? "✓" : "✗"}</span>` +
      `<span>${i + 1}. ${h.pp ? `(Station ${h.pp.st}) ` : ""}${plainText(h.q.text)}<small>${h.ok ? `You picked: ${rightName(h.q)}` : `${picksSay(h).replace(/^y/, "Y")} · Answer: <b>${rightName(h.q)}</b>`}</small></span>` +
      `<button data-look="${i}"${h.seen ? ' class="seen"' : ""}>${h.seen ? "Look again" : "Look"}</button></li>`).join("") + `</ol>`;
}
function wireList() { $("rvBody").querySelectorAll("[data-look]").forEach(b => b.onclick = () => lookAt(+b.dataset.look, "end")); }
function lookPop() {   // after the done screen: ask the student to look at what they missed
  const n = hist.filter(h => !h.ok).length; if (!n) return;
  $("lookPopText").innerHTML = `<b>${n} question${n > 1 ? "s" : ""}</b> ${n > 1 ? "weren't" : "wasn't"} right${hist[0] && hist[0].pp ? "" : " on the first try"}. Mistakes are how you learn.<br>` +
    "Look at each one: <b>What did you pick? Why is the answer right?</b>";
  $("lookPop").hidden = false; $("lookPopGo").focus();
}
$("lookBack").onclick = () => lookAt(hist.length - 1, "q");
$("lookPrev").onclick = () => lookAt(look.i - 1);
$("lookNext").onclick = () => lookAt(look.i + 1);
$("lookDone").onclick = lookStop;
function nextMiss(i) { return hist.findIndex((h, k) => k > i && !h.ok); }
$("lookMiss").onclick = () => lookAt(nextMiss(look.i));
$("lookPopGo").onclick = () => { const k = hist.findIndex(h => !h.ok && !h.seen); lookAt(k >= 0 ? k : nextMiss(-1), "end"); };   // the first one not looked at yet
$("lookPopLater").onclick = () => { $("lookPop").hidden = true; };
// ---------- NYC's sky explorer (Two flashlights; Adam, 2026-11-25) ----------
// New York City on the equinox, with a time-of-day slider only. The full version (latitude and time-of-year sliders too)
// was split out as U4-Sun-Height-Explorer.html to be iterated on separately for Unit 4; the two copies no longer share code.
// Times are solar time (the Sun is highest at 12:00).
const LAB = { hour: 10, lat: 41, a: 0, e: 24 };
function daylight(lat, decl) {   // sunrise and sunset (solar time), or the whole day lit / dark
  const x = -Math.tan(lat * rad) * Math.tan(decl * rad);
  if (x <= -1) return { all: true }; if (x >= 1) return { none: true };
  const h = Math.acos(x) / rad / 15; return { rise: 12 - h, set: 12 + h };
}
function sunHeight(lat, decl, hour) { return Math.asin(Math.sin(lat * rad) * Math.sin(decl * rad) + Math.cos(lat * rad) * Math.cos(decl * rad) * Math.cos((hour - 12) * 15 * rad)) / rad; }
// The slider moves by quarter hours; a 1 degree answer opens the sky between them, at 6:05, so show its exact minute
function labClock(h) { const m = Math.round(h * 60); return m % 15 ? `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "AM" : "PM"}` : clockAt(h); }
function labPaint() {
  const svg = $("labSky").querySelector("svg"), dl = 0;   // equinox
  paintSky(svg, { lat: LAB.lat, al: (LAB.hour - 12) * 15 }, { basis: camBasis(LAB.a, LAB.e), decl: dl, marks: [6, 8, 10, 12, 14, 16, 18],
    title: "New York City's sky", sub: labClock(LAB.hour), label: "NYC", patch: true, angle: true });
  $("labReset").hidden = LAB.a === SKY_VIEW.a && LAB.e === SKY_VIEW.e;
  $("labTimeV").textContent = labClock(LAB.hour);
  const dlt = daylight(LAB.lat, dl), pct = h => (h / 24 * 100).toFixed(2) + "%", night = "#9aa3b5", day = "#F5C542";
  $("labTime").style.setProperty("--track", dlt.all ? day : dlt.none ? night
    : `linear-gradient(to right, ${night} 0 ${pct(dlt.rise)}, ${day} ${pct(dlt.rise)} ${pct(dlt.set)}, ${night} ${pct(dlt.set)} 100%)`);
  const h = sunHeight(LAB.lat, dl, LAB.hour), top = sunHeight(LAB.lat, dl, 12), fl = st.prob && st.prob.angles;
  $("labRead").innerHTML = (h > HORIZON ? `At ${labClock(LAB.hour)} the Sun is <b>${Math.round(h)}°</b> above the horizon.` :
    h > -HORIZON ? `At ${labClock(LAB.hour)} the Sun is <b>right at the horizon</b>.` : `At ${labClock(LAB.hour)} the Sun is <b>below the horizon</b>.`) +
    (dlt.none ? "<br>The Sun doesn't rise at all today." : `<br>Highest today: <b>${Math.round(top)}°</b>, at noon.`) +
    (dlt.all ? "<br>The Sun doesn't set at all today." : dlt.none ? "" : `<br>Sunrise ${clockAt(dlt.rise)} · sunset ${clockAt(dlt.set)}.`) +
    (fl ? `<br>The flashlights: 1 at <b>${fl[0]}°</b>, 2 at <b>${fl[1]}°</b>.` : "");
  $("labPatch").innerHTML = "<div>" + (h > HORIZON ? `The patch of light is <b>${timesLong(h)} times</b> as long as at 90°.` + (beamR(SKY_CELL) / Math.sin(h * rad) > 0.97 ? " It keeps going past the edge." : "")
    : h > -HORIZON ? "The light skims along the ground, so there is no patch." : "No sunlight, so there is no patch.") + "</div>";
  $("labPatch").appendChild(heatBar(h > HORIZON ? Math.sin(h * rad) : null));
  $("labSide").innerHTML = ""; $("labSide").appendChild(sideView(h, `The sunlight at ${labClock(LAB.hour)}, from the side`));
}
function timesLong(deg) { const n = 1 / Math.sin(deg * rad); return n < 9.95 ? +n.toFixed(1) : Math.round(n); }   // how many times as long as at 90°
function heatBar(k, id = "heatGrad") {   // the color bar, as on the One-Day page; k = where the pointer goes (none if null)
  const svg = el("svg", { viewBox: "0 0 320 50", class: "heatbar", role: "img", "aria-label": "Color bar: spread out to concentrated" });
  const gr = el("linearGradient", { id }, el("defs", {}, svg)); HEAT.forEach(([at, c]) => el("stop", { offset: at, "stop-color": c }, gr));
  el("rect", { x: 10, y: 14, width: 300, height: 16, rx: 4, fill: `url(#${id})`, stroke: "#999" }, svg);
  text(svg, 10, 46, "spread out", { "font-size": 14, fill: "#555" }); text(svg, 310, 46, "concentrated", { "text-anchor": "end", "font-size": 14, fill: "#555" });
  if (k !== null) { const x = 10 + 300 * k; el("polygon", { points: `${x},13 ${x - 7},2 ${x + 7},2`, fill: "#222" }, svg); }
  return svg;
}
// The Sun's light seen from the side, drawn like the flashlight side views, so the two can be compared directly.
function sideView(deg, caption) {
  const svg = el("svg", { viewBox: "0 0 320 200", class: "sideview", role: "img", "aria-label": caption }); defs(svg);
  const gy = 168, Px = 210, L = 130;   // L keeps even a 90-degree Sun clear of the caption
  text(svg, 160, 20, caption, { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: "#333" });
  el("line", { x1: 20, y1: gy, x2: 300, y2: gy, stroke: "#7A5230", "stroke-width": 5 }, svg);
  text(svg, 24, gy + 24, "the ground", { "font-size": 14, fill: "#7A5230" });
  if (deg > -HORIZON && deg < LOW) {   // low, or right at the horizon (0)
    const a = Math.max(0, deg); lowSun(svg, a, 60, 250, gy, 13); lowAngle(svg, null, 0, [160, gy + 18], Math.round(a) + "°"); return svg; }
  if (deg <= 0) { text(svg, 160, 84, "The Sun is below the horizon", { "text-anchor": "middle", "font-size": 16, "font-weight": 600, fill: "#2b3a55" }); return svg; }
  const d = [Math.cos(deg * rad), Math.sin(deg * rad)], sx = Px - d[0] * L, sy = gy - d[1] * L;
  el("line", { x1: sx, y1: sy, x2: Px - d[0] * 6, y2: gy - d[1] * 6, stroke: "#F28C28", "stroke-width": 5, "marker-end": "url(#ahSun)" }, svg);
  el("circle", { cx: sx, cy: sy, r: 13, fill: "#FFD23F", stroke: "#E0A800", "stroke-width": 3 }, svg);
  const ar = 44, p1 = [Px - ar * d[0], gy - ar * d[1]];
  el("path", { d: `M${Px - ar},${gy} A${ar},${ar} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`, fill: "none", stroke: "#222", "stroke-width": 2.5 }, svg);
  const m = deg * rad / 2;
  text(svg, Px - (ar + 26) * Math.cos(m), deg < 14 ? gy + 24 : gy - (ar + 16) * Math.sin(m) + 7, Math.round(deg) + "°", Object.assign({ "text-anchor": "middle", "font-size": 20, "font-weight": 700 }, HALO));
  return svg;
}
function openSkyLab(p) {
  Object.assign(LAB, SKY_VIEW, p || {});
  $("labTime").value = LAB.hour;
  if (!$("labSky").querySelector("svg")) {
    const svg = el("svg", { viewBox: "0 0 440 300", role: "img", "aria-label": "The Sun's path in the sky" }, $("labSky"));
    dragSky(svg, LAB, labPaint);
  }
  $("skylab").hidden = false; labPaint();
  if (tour && tour.steps[tour.i].nycOpen && !tour.ok) tourDone("That's New York City's sky. Try the time slider, then close it.");
}
$("labTime").oninput = () => { LAB.hour = parseFloat($("labTime").value); labPaint(); };
function drawBeamBtn(on) { $("beamBtn").hidden = !on || !ANS.twin; $("beamBtn").textContent = ANS.pm ? "Show the morning beam" : "Show the afternoon beam"; }
$("beamBtn").onclick = () => { ANS.pm = !ANS.pm; if (ANS.paint) ANS.paint(); drawBeamBtn(true); };   // the view stays where the student turned it
$("labReset").onclick = () => { Object.assign(LAB, SKY_VIEW); labPaint(); };
$("labClose").onclick = () => { $("skylab").hidden = true; };
// After an NYC flashlight question: NYC's sky with the Sun at that flashlight's angle (or as high as it gets).
function drawNycAnswer(box, q) {   // the sky and the side view are in the picture now; the panel keeps the note
  const A = nycSun(q.nycAngle);
  box.innerHTML = "";
  const note = document.createElement("div"); note.className = "skyhint";
  note.innerHTML = A.edge ? `On the equinox, the Sun is right at the horizon <b>twice</b>: around sunrise (<b>${A.sub.split(" and ")[0]}</b>) and around sunset (<b>${A.sub.split(" and ")[1]}</b>). Morning and afternoon mirror each other.`
    : A.never ? `In New York City the Sun never gets to ${A.a}°. On the equinox the highest it gets is <b>${Math.round(A.top)}°</b>, at noon.`
    : A.twin ? `On the equinox, the Sun is ${A.a}° high <b>twice</b>: at about <b>${clockAt(A.hour)}</b> and about <b>${clockAt(A.twin)}</b>. Morning and afternoon mirror each other.`
    : `${A.a}° is about as high as NYC's Sun gets on the equinox: ${Math.round(A.top)}°, at <b>noon</b>.`;
  box.appendChild(note);
  const b = document.createElement("button"); b.className = "nycbtn"; b.textContent = "Explore NYC's sky"; b.onclick = () => openSkyLab({ hour: A.edge ? A.hour : Math.round(A.hour * 4) / 4 })   /* 1 degree: 6:05 AM, so its patch shows (Adam, 2026-11-30) */; box.appendChild(b);
}
// ---------- Sunlight adds heat: the explorer ----------
// The same picture with a time slider. It opens in the tutorial, and after a question is answered (never while one is open).
function openHeat(v) { HEAT_SHOW = v; $("heatCtl").hidden = !v.move; if (v.move) heatTimeLabel(); }
function closeHeat() { HEAT_SHOW = null; $("heatCtl").hidden = true; }
function heatTimeLabel() { const t = heatTitle(HEAT_SHOW.t); $("heatTime").value = HEAT_SHOW.t; $("heatTime").setAttribute("aria-valuetext", t); $("heatTimeV").textContent = t; }
// Lesson 2's sim (Adam, 2026-11-30: a day counter and buttons to show only the spin or only the orbit)
$("orbDayBtn").onclick = () => orbRun(1, 4);   // one day takes 4 seconds
const orbYear = () => orbYearRun();
$("orbYearBtn").onclick = orbYear;   // at the chosen speed (Fast: a whole year in 14 seconds)
document.querySelectorAll("#orbCtl [data-speed]").forEach(b => { b.onclick = () => { if (!ORB_SHOW) return;   // a year already playing goes on at the new speed
  ORB_SHOW.speed = b.dataset.speed; orbMoved(); }; });   // a year already playing eases to it (orbYearRun reads the speed each frame)
$("orbStopBtn").onclick = () => { orbStop(); orbMoved(); };
$("orbResetBtn").onclick = () => { if (!ORB_SHOW) return; delete ORB_SHOW.view; delete ORB_SHOW.view2; orbSync(); render(); };
// Drag the orbit (left) or the close-up (right) to turn that view, as the other lessons' globes turn (Adam, 2026-12-14).
{ let drag = null, fr = 0;
  const svgPt = ev => { const pt = $("svg").createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform($("svg").getScreenCTM().inverse()); };
  $("svg").addEventListener("pointerdown", ev => {
    if (!ORB_SHOW) return;
    const q = svgPt(ev), which = q.x >= ORB.big.x - 170 ? "view2" : "view", v = ORB_SHOW[which] || (which === "view2" ? ORB_SIM_V2 : ORB_SIM_V);
    drag = { which, x: ev.clientX, y: ev.clientY, a: v.a, e: v.e }; try { $("svg").setPointerCapture(ev.pointerId); } catch (e) { }
  });
  $("svg").addEventListener("pointermove", ev => {
    if (!drag || !ORB_SHOW) return;
    const k = 0.35 * W / $("svg").getBoundingClientRect().width, lo = drag.which === "view" ? 0 : -60;
    ORB_SHOW[drag.which] = { a: drag.a - (ev.clientX - drag.x) * k, e: Math.max(lo, Math.min(90, drag.e + (ev.clientY - drag.y) * k)) };
    $("orbResetBtn").hidden = false; cancelAnimationFrame(fr); fr = requestAnimationFrame(render);
  });
  ["pointerup", "pointercancel"].forEach(n => $("svg").addEventListener(n, () => { drag = null; }));
}
$("orbDay").oninput = () => { if (!ORB_SHOW) return; orbStop(); ORB_SHOW.day = parseFloat($("orbDay").value); orbMoved(); };
$("orbBtn").onclick = () => { if (ORB_SHOW) orbClose(); else orbOpen(); orbBtnLabel(); render(); };
$("heatTime").oninput = () => { if (!HEAT_SHOW || !HEAT_SHOW.move) return; HEAT_SHOW.t = parseFloat($("heatTime").value); heatTimeLabel(); render(); };
$("heatTime").onchange = () => {   // let go of the slider: check a tutorial step
  const S = tour && tour.steps[tour.i]; if (!S || !S.slide || tour.ok || !HEAT_SHOW) return;
  const r = S.slide(HEAT_SHOW.t);
  if (r === true) tourDone(S.okMsg && S.okMsg(tourCtx())); else { $("tourMsg").className = "no"; $("tourMsg").innerHTML = r; }
};
function drawHeatAnswer(box, q) {
  if (box.querySelector(".heatbtn")) return;
  box.innerHTML = "";
  const b = document.createElement("button"); b.className = "nycbtn heatbtn";
  const label = () => { b.textContent = HEAT_SHOW ? "Back to the answer" : "Explore the whole day"; };
  b.onclick = () => { if (HEAT_SHOW) closeHeat(); else openHeat({ t: q.show.t, move: true, say: true }); label(); render(); };
  label(); box.appendChild(b);
}
// ---------- tutorial mode ----------
// A step-through on the student's own picture (Adam, 2026-11-24). Each step dims everything but one part, says what to
// notice, and asks for a small action (tap something, turn the globe) before Next unlocks. It opens by itself the first
// time a tab is opened on that Chromebook; after that it's the "How to read this picture" button. One city first, for review.
let tour = null;   // { steps, i, ok, moved }
const unproject = (sc, x, y) => {   // a point on the picture -> the point on the globe under it (front side), or null
  const rx = (x - sc.cx) / sc.R, ry = -(y - sc.cy) / sc.R, r2 = rx * rx + ry * ry;
  if (r2 > 1) return null;
  const rz = Math.sqrt(1 - r2), c = sc.cam;
  return [0, 1, 2].map(k => rx * c.R[k] + ry * c.U[k] + rz * c.C[k]);
};
function sunSpot(sc) {
  if (sc.sunSide < 0.3) return null;
  const s2 = sc.s2, tx = s2[0] > 1e-6 ? (W - sc.cx) / s2[0] : s2[0] < -1e-6 ? -sc.cx / s2[0] : Infinity;
  const ty = s2[1] > 1e-6 ? (H - sc.cy) / s2[1] : s2[1] < -1e-6 ? -sc.cy / s2[1] : Infinity, t = Math.min(tx, ty);
  return { x: sc.cx + s2[0] * t, y: sc.cy + s2[1] * t, r: 170 };
}
const globeSpot = sc => ({ x: sc.cx, y: sc.cy, r: sc.R + 14 });
const citySpot = (x, i, r) => x.gs[i].z > 0.02 ? { x: x.gs[i].x, y: x.gs[i].y, r } : globeSpot(x.sc);
function tourCtx() {
  if (!st.prob.view) return { angles: st.prob.angles, t: tour.t };
  const v = st.prob.view, sc = v.cur, pic = v.pic, cs = pic.cities, { gs, gd } = cityGs(sc, pic), c = cs[0];
  return { sc, pic, cs, gs, gd, c, L: c && c.letter, g: gs[0], facing: c ? dot(sc.cam.C, pos(c.lat, c.al)) : 0, t: tour.t };
}
// tap helpers (p is a point in picture coordinates)
const nearPts = (pts, p) => Math.min(Infinity, ...pts.filter(q => q.z > 0.02).map(q => Math.hypot(p[0] - q.x, p[1] - q.y)));
function tappedCity(x, p) {   // the city whose dot or letter was tapped, or null
  let best = null, bd = 30;
  x.cs.forEach((c, i) => {
    const g = x.gd[i]; if (g.z <= 0.02) return;
    const [bx, by] = bubbleAt(x.sc, g, COMPASS_ON, x.pic.compassL || 32);
    const d = Math.min(Math.hypot(p[0] - g.x, p[1] - g.y), Math.hypot(p[0] - bx, p[1] - by) + 8);
    if (d < bd) { bd = d; best = c; }
  });
  return best;
}
function tappedArm(g, p) {   // the compass arm tapped, or null
  const near = k => Math.min(Math.hypot(p[0] - g.lab[k][0], p[1] - (g.lab[k][1] - 6)), ...g.arm[k].slice(3).map(q => Math.hypot(p[0] - q.x, p[1] - q.y)));
  const k = ["N", "E", "S", "W"].sort((a, b) => near(a) - near(b))[0];
  return near(k) <= 24 ? k : null;
}
const armStep = (k, which) => ({   // which(x) -> index of the city to use
  spot: x => citySpot(x, x.t, ARM_PX + 40),
  setup: x => { if (!COMPASS_ON) { COMPASS_ON = true; compassLabel(); } tour.t = which(tourCtx()); },
  tap: (x, p) => {
    const g = x.gd[x.t], L = x.cs[x.t].letter;
    if (g.z <= 0.02) return `Turn the globe so you can see city ${L}.`;
    const c = tappedCity(x, p); if (c && c.letter !== L) return `That's city ${c.letter}. Find city ${L}.`;
    const a = tappedArm(g, p);
    if (!a) return `Tap right on one of city ${L}'s compass arms.`;
    return a === k ? true : `That's the <b>${a}</b> arm.` + (k === "N" ? " N is the red one with the arrowhead." : "");
  } });
const dayRank = c => Math.cos(c.lat * rad) * Math.cos(c.al * rad);   // how high the Sun is: bigger = more direct light
// steps several tabs share
const STEP = {
  sun: { title: "Where the light comes from",
    text: x => "The big yellow curve at the edge is <b>the Sun</b>. The Sun is huge and very far away, so only a slice of it fits in the picture. Sunlight reaches Earth in parallel lines: it all travels in the same direction.",
    ask: x => "Tap the Sun.",
    spot: x => sunSpot(x.sc),
    tap: (x, p) => {
      const d = [p[0] - x.sc.cx, p[1] - x.sc.cy];
      if (Math.hypot(d[0], d[1]) < x.sc.R) return "That's Earth. The Sun is the big yellow curve at the edge of the picture.";
      return x.sc.sunSide < 0.3 || ang2(d, x.sc.s2) < 50 ? true : "Look for the yellow curve at the edge of the picture.";
    } },
  night: { title: "Day and night",
    text: x => "The half of Earth that faces the Sun is in <b>daylight</b>. The shaded half faces away from the Sun, so it is <b>night</b> there. The glow is brightest where the Sun is straight overhead.",
    ask: x => "Tap a spot where it is night.",
    spot: x => globeSpot(x.sc),
    tap: (x, p) => { const w = unproject(x.sc, p[0], p[1]);
      return !w ? "Tap on Earth." : w[0] < -0.03 ? true : "That spot is in daylight. Tap the shaded part."; } },
  sunrise: { title: "Earth spins",
    text: x => "The purple arrow shows which way Earth spins. The spin carries every city around: out of the night into the day (<b>sunrise</b>), across the middle of the day side (<b>noon</b>), and into the night (<b>sunset</b>).",
    ask: x => "Tap the edge where cities are coming <i>into</i> the daylight. That's where it is sunrise. (Turn the globe if you can't see it.)",
    spot: x => globeSpot(x.sc),
    tap: (x, p) => { const w = unproject(x.sc, p[0], p[1]);
      if (!w) return "Tap on Earth, on the line between day and night.";
      if (Math.abs(w[0]) > 0.22) return "Tap right on the line between the day side and the night side.";
      return w[1] < 0 ? true : "That's the <b>sunset</b> edge. There the spin carries cities into the night. Follow the arrow and find the other edge."; } },
  sunset: { title: "The other edge",
    text: x => "On the other edge, the spin carries cities out of the daylight and into the night. That edge is <b>sunset</b>.",
    ask: x => "Tap the sunset edge. (Turn the globe if you can't see it.)",
    spot: x => globeSpot(x.sc),
    tap: (x, p) => { const w = unproject(x.sc, p[0], p[1]);
      if (!w) return "Tap on Earth, on the line between day and night.";
      if (Math.abs(w[0]) > 0.22) return "Tap right on the line between the day side and the night side.";
      return w[1] > 0 ? true : "That's the <b>sunrise</b> edge, where cities come into the day. Find the other edge."; } }
};
const hitBox = (b, p) => p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h;
const pairStep = (pair, want, no) => ({ show: { pair }, spot: x => ({ x: 6, y: 10, w: 888, h: 422 }),
  tap: (x, p) => { const i = [0, 1].find(k => hitBox(PCARD(k), p)); return i === undefined ? "Tap picture A or picture B." : i === want ? true : no; } });
// taps on a ground picture: "in", "out" (which side of the dashed line) or null
const heatSide = (b, p) => !hitBox(b, p) || p[1] > heatPlaces(b).gy + 20 ? null : p[0] < heatPlaces(b).mid ? "in" : "out";
const heatPairStep = (want, no) => ({ show: { pair: [7.5, 16.5] }, spot: x => ({ x: 4, y: 4, w: 892, h: 572 }),
  tap: (x, p) => { const i = [0, 1].find(k => p[1] < HPAIR(k).y + HPAIR(k).h && p[0] >= HPAIR(k).x && p[0] <= HPAIR(k).x + HPAIR(k).w);
    return i === undefined ? "Tap one of the two pictures." : i === want ? true : no; } });
const TOURS = {   // by lesson id
  6: [   // The three causes
    { title: "The big picture", show: { frame: null },
      text: x => "This is the frame from <b>U3 p. 2</b>. The three causes on the left set the temperature at a place and time.",
      ask: x => "Tap the box that all three arrows point to.",
      spot: x => ({ x: 8, y: 8, w: 884, h: 564 }),
      tap: (x, p) => hitBox(TBOX, p) ? true : "Follow the arrows to the box they point to." },
    { title: "The three causes", show: { frame: null },
      text: x => "<b>1. Is the Sun up?</b><br><b>2. How direct is the sunlight?</b><br><b>3. How long is the Sun up?</b> You'll learn more about this one in Unit 4.<br><br>Each cause has its own small picture.",
      ask: x => "Tap the cause about direct or spread-out sunlight.",
      spot: x => ({ x: 8, y: 8, w: 524, h: 564 }),
      tap: (x, p) => { const i = [0, 1, 2].find(k => hitBox(FBOX(k), p)); return i === undefined ? "Tap one of the three causes." : i === 1 ? true : `That's cause ${i + 1}. Look for the arrows hitting the squares.`; } },
    Object.assign(pairStep(["direct", "night"], 1, "The Sun is up in that picture. Find the one with no Sun."), {
      title: "Check cause 1 first",
      text: x => "<b>Is the Sun up</b> in both pictures? If not, cause 1 is different. At night there is no sunlight to be direct or spread out, so you can't compare cause 2.",
      ask: x => "Tap the picture where the Sun is <i>not</i> up." }),
    Object.assign(pairStep(["left", "direct"], 1, "That sunlight is spread out. Find the picture where it lands on fewer squares."), {
      title: "Then check cause 2",
      text: x => "The Sun is up in both, so check cause 2. <b>Direct</b> sunlight lands on fewer squares. <b>Spread-out</b> sunlight lands on more squares.",
      ask: x => "Tap the picture with more direct sunlight." }),
    { title: "Your turn", show: { frame: null },
      text: x => "You'll get a new picture now.<br><br><b>Missing cause:</b> use the small picture in the empty box.<br><br><b>Two pictures:</b> check cause 1 first, then cause 2.",
      last: true }
  ],
  0: [   // Directions
    { title: "The North Pole",
      text: x => "The black dot is the <b>North Pole</b>. On a globe, north always means toward the North Pole.",
      ask: x => "Tap the North Pole.",
      spot: x => { const n = x.sc.P([0, 0, 1]); return n.z > 0.05 ? { x: n.x, y: n.y, r: 60 } : globeSpot(x.sc); },
      tap: (x, p) => { const n = x.sc.P([0, 0, 1]);
        if (n.z <= 0.05) return "Turn the globe so you can see the North Pole.";
        return Math.hypot(p[0] - n.x, p[1] - n.y) < 26 ? true : "Look for the black dot labeled North Pole."; } },
    Object.assign(armStep("N", x => x.gd.map((g, i) => [i, g.z > 0.02 ? ang2(g.dir.N, [0, -1]) : -1]).sort((a, b) => b[1] - a[1])[0][0]), {
      title: "Every city has its own compass",
      text: x => `Each compass is drawn on the ground at its city. Its <b>N</b> arm points along the globe toward the North Pole. So north is a different way on the screen for each city. <b>The top of the screen is not north.</b>`,
      ask: x => `Look at city ${x.cs[x.t].letter}. Tap its N arm.` }),
    Object.assign(armStep("E", x => x.gd.map((g, i) => [i, g.z > 0.02 ? ang2(g.dir.E, [1, 0]) : -1]).sort((a, b) => b[1] - a[1])[0][0]), {
      title: "East and west",
      text: x => "The <b>E</b> and <b>W</b> arms follow the latitude line through the city, the line that circles the globe. On a globe these lines curve, so E and W curve too.",
      ask: x => `Tap city ${x.cs[x.t].letter}'s E arm.` }),
    { title: "Turn the globe",
      text: x => "Drag the globe to turn it. Watch the compasses: they turn with the globe, but every N arm still points to the North Pole.",
      ask: x => "Drag the globe to turn it a little.",
      spot: x => globeSpot(x.sc),
      check: x => Math.abs(mod(x.sc.cam.a - tour.cam0.a + 180, 360) - 180) + Math.abs(x.sc.cam.e - tour.cam0.e) > 25,
      okMsg: x => "That's it. Use \"Reset view\" any time to go back." },
    { title: "Your turn",
      text: x => "You'll get a new picture now.<br><br><b>From one city, which direction is another?</b> Put your finger on the first city and follow the dotted line to the second.<br><br>" +
        "Along the first city's <b>N</b> or <b>S</b> arm? Along its <b>E</b> or <b>W</b> arm? Or some of both (like NE or SW)? Use the city's compass, not the top of the screen.",
      last: true }
  ],
  1: [   // One city
    STEP.sun, STEP.night,
    { title: "Find the city",
      text: x => `This picture is about <b>city ${x.L}</b>. The red dot is the city. You can turn the globe to see it better.`,
      ask: x => `Drag the globe so city ${x.L} is near the middle of the picture.`,
      spot: x => citySpot(x, 0, 62),
      check: x => x.facing > 0.85,
      okMsg: x => `Nice. City ${x.L} is facing you now.` },
    Object.assign(armStep("N", x => 0), {
      title: "The city's compass",
      text: x => `The compass is drawn on the ground at city ${x.L}. <b>N</b> points along the globe toward the North Pole. That is not always the top of the screen. <b>E</b> and <b>W</b> follow the latitude line, so they curve.`,
      ask: x => `Tap the N arm of city ${x.L}'s compass.` }),
    STEP.sunrise,
    { title: "Your turn",
      text: x => "You'll get a new picture now.<br><br><b>Which direction is the Sun?</b> Find the city's compass. Which arm, or which gap between two arms, points toward the Sun?<br><br>" +
        "<b>What time of day is it?</b> Follow the spin arrow. Is the city coming into the day, in the middle of the day, heading into the night, or in the dark?",
      last: true }
  ],
  2: [   // Who's next?
    STEP.sun, STEP.night, STEP.sunrise, STEP.sunset,
    { title: "Who gets there first",
      text: x => "Each city travels around its own latitude line, the way the purple arrow goes. A city in the night is heading toward the <b>sunrise</b> edge. A city in the day is heading toward the <b>sunset</b> edge. Distance counts <i>along the way the city travels</i>.",
      ask: x => "Tap the city that will see sunrise next.",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => {
        const c = tappedCity(x, p); if (!c) return "Tap a city's red dot.";
        if (Math.cos(c.al * rad) > 0) return `City ${c.letter} is in daylight. The next edge it reaches is sunset, not sunrise.`;
        const next = x.cs.filter(d => Math.cos(d.al * rad) < 0).sort((a, b) => mod(-90 - a.al, 360) - mod(-90 - b.al, 360))[0];
        return c === next ? true : `City ${c.letter} will see sunrise, but another night city is closer to the sunrise edge. Follow the spin arrow.`;
      } },
    { title: "Your turn",
      text: x => "You'll get a new picture now.<br><br><b>Next</b> means look <i>ahead</i> along the spin arrow: which city is closest to the edge it is heading for?<br><br>" +
        "<b>Most recently</b> means look <i>behind</i>: which city just crossed that edge?",
      last: true }
  ],
  3: [   // Two flashlights
    { title: "From the side",
      text: x => "On the right you see each flashlight from the side. The number with the ° sign is the angle between the light and the paper. <b>90°</b> is straight down. A small angle is low and slanted.",
      ask: x => "Tap flashlight 1's angle.",
      spot: x => ({ x: 470, y: 8, w: 425, h: 565 }),
      tap: (x, p) => {
        const lab = i => angleAt(x.angles[i], i === 0 ? 20 : 305);
        const d = [0, 1].map(i => Math.hypot(p[0] - lab(i)[0], p[1] - lab(i)[1]));
        return d[0] < 32 ? true : d[1] < 32 ? "That's flashlight 2's angle. Flashlight 1 is the top one." : "Tap the number with the ° sign, next to the flashlight's beam.";
      } },
    { title: "From above",
      text: x => "On the left you are looking straight down at the grid paper. The orange patches are where each flashlight's light lands. Both flashlights give out the <b>same amount</b> of light." +
        (x.angles.some(a => a < LOW) ? " At 1°, the patch is so long that it runs off the paper." : ""),
      ask: x => "Tap flashlight 2's patch of light.",
      spot: x => ({ x: 30, y: 52, w: 412, h: 412 }),
      tap: (x, p) => {
        const inP = i => { const s = Math.sin(x.angles[i] * rad), cx = 40 + 7.6 * 28, cy = 62 + (i === 0 ? 3.5 : 10.5) * 28;
          return p[0] > 8 && p[0] < 464 && ((p[0] - cx) / (28 / s)) ** 2 + ((p[1] - cy) / 28) ** 2 <= 1.3; };
        return inP(1) ? true : inP(0) ? "That's flashlight 1's patch. Look for the 2." : "Tap inside an orange patch.";
      } },
    { title: "Tilt one flashlight", tilt: 90,   // in 3D: the angle and the patch of light together
      text: x => "This is one flashlight, in 3D. Tap an angle to tilt it, and watch its patch of light. It's always the <b>same amount</b> of light. The color shows how <b>spread out</b> or <b>concentrated</b> it is.",
      ask: x => "Tap the angle that spreads the light out the most.",
      spot: x => ({ x: 6, y: 6, w: 888, h: 570 }),
      tap: (x, p) => { const a = TILTS.find((t, i) => hitBox(TILT_BTN(i), p));
        return !a ? "Tap one of the angle buttons under the picture." : a === 1 ? true : a === 90 ? "90° is straight down, so the light is spread out the least. Try a smaller angle."
          : `At ${a}°, the patch is ${timesLong(a)} times as long as at 90°. Another angle spreads the light out even more.`; },
      okMsg: x => `Yes. At 1°, the patch is ${timesLong(1)} times as long as at 90°, so it runs off the grid. Each square gets very little light. You can tap the other angles to compare.` },
    { title: "Spread out or bunched up",
      text: x => "The same light on <b>fewer squares</b> puts more energy on each square. That light is <b>more direct</b>. The same light spread over <b>more squares</b> puts less energy on each one: it is <b>less direct</b>.",
      ask: x => "Tap the patch that is spread over more squares.",
      spot: x => ({ x: 30, y: 52, w: 412, h: 412 }),
      tap: (x, p) => {
        const inP = i => { const s = Math.sin(x.angles[i] * rad), cx = 40 + 7.6 * 28, cy = 62 + (i === 0 ? 3.5 : 10.5) * 28;
          return p[0] > 8 && p[0] < 464 && ((p[0] - cx) / (28 / s)) ** 2 + ((p[1] - cy) / 28) ** 2 <= 1.3; };
        const wide = x.angles[0] < x.angles[1] ? 0 : 1, hit = inP(0) ? 0 : inP(1) ? 1 : -1;
        if (hit < 0) return "Tap inside an orange patch.";
        return hit === wide ? true : "That patch covers fewer squares. " + (x.angles.some(a => a < LOW) ? "The other one runs off the paper." : "Count the squares under each one.");
      },
      okMsg: x => "Yes. A lower angle spreads the light out more." },
    { title: "The Sun in NYC",
      text: x => "The flashlights stand in for the Sun. In NYC on the spring and fall equinox, the Sun is about <b>49°</b> high at noon. That's the highest it gets that day. In the morning the Sun is lower, so its light comes in at a smaller angle. The Sun is <b>never</b> straight overhead (90°) in NYC.",
      ask: x => "Tap New York City's sky (bottom left) to open it.",
      spot: x => ({ x: 28, y: 456, w: 416, h: 124 }),
      nycOpen: true },
    { title: "Your turn",
      text: x => "You'll get a new picture now.<br><br><b>More direct, more energy:</b> which patch covers fewer squares? Which angle is closer to 90°?<br><br>" +
        "<b>When in NYC:</b> NYC's Sun is about 49° high at noon, the highest it gets. It climbs in the morning and comes back down the same way in the afternoon, so most heights happen <b>twice</b> a day. Higher than 49°-ish means impossible.",
      last: true }
  ],
  4: [   // Same latitude
    STEP.sun,
    { title: "The latitude line",
      text: x => "All the cities are on the dark line, <b>the same latitude line</b>. They are all the same distance from the equator. What's different is <i>where</i> they are on the line.",
      ask: x => "Tap the dark latitude line.",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => nearPts(latPts(x.sc, x.pic.latLine), p) < 16 ? true : "Tap right on the dark line that circles the globe." },
    { title: "Time of day along the line",
      text: x => "Earth spins (the purple arrow), carrying every city around this line once a day. Where a city is on the line tells you its time of day: coming into the day is <b>sunrise</b>, the middle of the day side is <b>noon</b>, going into the night is <b>sunset</b>.",
      ask: x => "Tap the city where it is around noon.",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => { const c = tappedCity(x, p); if (!c) return "Tap a city's red dot.";
        return c.cat === "noon" ? true : `City ${c.letter} is ${CAT_PHRASE[c.cat]}. Noon is the middle of the day side.`; } },
    { title: "How direct is the light",
      text: x => "Look at the beams. At noon the light hits most straight on. Closer to sunrise or sunset, the light comes in low and spreads out, so each square gets less energy.",
      ask: x => "Tap the city where the sunlight comes in lowest (the most spread out).",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => { const c = tappedCity(x, p); if (!c) return "Tap a city's red dot.";
        if (c.cat === "night") return `City ${c.letter} is in the night: it gets no sunlight at all.`;
        const low = x.cs.filter(d => d.cat !== "night").sort((a, b) => dayRank(a) - dayRank(b))[0];
        return c === low ? true : `City ${c.letter}'s light is less spread out than another city's. Look for the beam that just skims in.`; } },
    { title: "Your turn",
      text: x => "You'll get a new picture now.<br><br>Same latitude, different time of day. Use the spin arrow to find each city's time of day.<br><br>" +
        "The closer a city is to noon, the more direct its light and the more energy it absorbs.",
      last: true }
  ],
  5: [   // Same longitude
    STEP.sun,
    { title: "The longitude line",
      text: x => "All four cities are on the dark line, a <b>longitude line</b> that runs from pole to pole. As Earth spins, the whole line moves together. So every city on it has the <b>same time of day</b>.",
      ask: x => "Tap the dark longitude line.",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => nearPts(lonPts(x.sc, x.pic.lonLine), p) < 16 ? true : "Tap right on the dark line that runs to the North Pole." },
    { title: "The grids",
      text: x => "Each box shows a small piece of grid paper at one city. The orange patch is where that city's beam lands. The boxes go top to bottom in the same order as the cities on the globe.",
      ask: x => "Tap the box for the city closest to the equator.",
      spot: x => ({ x: (x.sc.sunLeft ? 640 : 20) - 8, y: 16, w: 256, h: 560 }),
      tap: (x, p) => {
        const x0 = x.sc.sunLeft ? 640 : 20, i = Math.floor((p[1] - 50) / 128);
        if (p[0] < x0 || p[0] > x0 + 240 || i < 0 || i >= x.pic.order.length || p[1] - 50 - i * 128 > 116) return "Tap one of the boxes.";
        const low = x.cs.slice().sort((a, b) => a.lat - b.lat)[0], L = x.pic.order[i];
        return L === low.letter ? true : `That's city ${L}'s box. First find the city closest to the equator (the dashed line).`;
      },
      okMsg: x => "Yes. Its light lands on the fewest squares." },
    { title: "Latitude and direct light",
      text: x => "Closer to the equator, the light hits more straight on and lands on fewer squares. Closer to the North Pole, the light comes in slanted and spreads out.",
      ask: x => "Tap the city on the globe with the least direct light.",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => { const c = tappedCity(x, p); if (!c) return "Tap a city's red dot.";
        const high = x.cs.slice().sort((a, b) => b.lat - a.lat)[0];
        return c === high ? true : `City ${c.letter} gets more direct light than another city. Which city is closest to the North Pole?`; } },
    { title: "Your turn",
      text: x => "You'll get a new picture now.<br><br>Same longitude: every city has the <b>same time of day</b>. What changes is latitude.<br><br>" +
        "Closer to the equator means more direct light and more energy on each square. Check the grids to be sure.",
      last: true }
  ],
  7: [   // Rotation vs. revolution (Adam, 2026-11-30: a sim where Earth spins as it orbits, with a day counter; the spin-only / orbit-only
        // buttons dropped 2026-12-14 14:13, "confusing": both motions always run, told apart by the purple and green arrows and counters)
    { title: "Rotation: spinning", sim: {},
      text: x => "<b>Rotation</b> means spinning around itself. Earth <b>rotates</b> (spins) once a <b>day</b>.<br><br>Watch the red city in the close-up. One spin takes it through one day and one night.",
      ask: x => "Under the picture, press <b>▶ Next day</b>. Watch the red city.",
      check: x => ORB_SHOW && ORB_SHOW.mode !== "orbit" && ORB_SHOW.day >= 1 && !orbPlay,
      okMsg: x => "Yes. One rotation = one day: one day and one night." },
    { title: "Revolution: going around the Sun", sim: { speed: "fast" },
      text: x => "<b>Revolution</b> means going around something else. Earth <b>revolves</b> around the Sun once a <b>year</b>, about 365 days.",
      ask: x => "Press <b>▶ Play the year</b>. Watch Earth go around the Sun.",
      check: x => ORB_SHOW && ORB_SHOW.mode !== "spin" && ORB_SHOW.day >= ORB_YEAR - 0.01 && !orbPlay,
      okMsg: x => "Yes. One revolution = one year." },
    { title: "Both at once", sim: { mode: "both" },
      text: x => "Earth does both at the same time. It spins once a day <b>while</b> it travels around the Sun. That's about 365 spins for each trip around the Sun.",
      ask: x => "Drag the slider to about <b>day 91</b> (3 months, Jun 19).",
      check: x => ORB_SHOW && ORB_SHOW.mode === "both" && ORB_SHOW.day >= 85 && ORB_SHOW.day <= 97 && !orbPlay,
      okMsg: x => "Yes. 3 months is a quarter of a year, so Earth is a quarter of the way around the Sun. It has spun about 91 times." },
    { title: "Which arrow is which?", orbShow: { kind: "both", day: 60 },
      text: x => "In the questions, an arrow shows each motion. An arrow <b>around Earth itself</b> is rotation. An arrow <b>along the path around the Sun</b> is revolution.",
      ask: x => "Tap the arrow that shows <b>revolution</b>.",
      tap: (x, p) => { const k = orbTapped(60, 46, p); return k === "revolution" ? true : k === "rotation" ? "That arrow goes around Earth itself: that's rotation. Find the arrow along the path around the Sun." : "Tap one of the two arrows."; },
      okMsg: x => "Yes. It goes along Earth's path around the Sun." },
    { title: "Your turn",
      text: x => "You'll get a new picture now.<br><br><b>Rotation</b> = spinning around itself, once a <b>day</b>. It makes day and night.<br><b>Revolution</b> = going around the Sun, once a <b>year</b>.<br><br>To watch it again, press <b>Spin and orbit sim</b> under the picture.",
      last: true }
  ],
  9: [   // Equator, poles, hemispheres (Adam, 2026-12-14; with latitude numbers)
    { title: "The poles", hemi: null,
      text: x => "Earth spins around its <b>axis</b>, an imaginary line through Earth from the <b>North Pole</b> to the <b>South Pole</b>. The gray rod is the axle of a classroom globe. It shows where the axis is.<br><br>The poles are the two ends of the axis.",
      ask: x => "Tap the <b>South Pole</b>.",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => { const n = poleTip(x.sc, 1), s = poleTip(x.sc, -1), d = q => Math.min(Math.hypot(p[0] - q.x, p[1] - q.y), Math.hypot(p[0] - q.tip.x, p[1] - q.tip.y), Math.hypot(p[0] - q.pole.x, p[1] - q.pole.y));
        return d(s) < 45 ? true : d(n) < 45 ? "That's the North Pole. The South Pole is at the other end of the axis." : "Tap the end of the axis marked South Pole."; } },
    { title: "The equator", hemi: null,
      text: x => "The <b>equator</b> is an imaginary line around the middle of Earth, <b>halfway between the poles</b>. On the globe it's the dashed line.",
      ask: x => "Tap the <b>equator</b>.",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => nearPts(latPts(x.sc, 0), p) < 16 ? true : "Tap right on the dashed line around the middle." },
    { title: "Hemispheres", hemi: "N",
      text: x => "<b>Hemi</b> = half. <b>Sphere</b> = Earth. The equator splits Earth into two halves: the <b>Northern Hemisphere</b> (the North Pole's half, shaded) and the <b>Southern Hemisphere</b>.",
      ask: x => "Tap a spot in the <b>Southern Hemisphere</b>.",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => { const w = unproject(x.sc, p[0], p[1]), u = w && { lat: Math.asin(Math.max(-1, Math.min(1, w[2]))) / rad }; return !u ? "Tap a spot on the globe." : u.lat < -1 ? true : u.lat > 1 ? "That's the shaded half, the Northern Hemisphere. Tap the other half." : "That's right on the equator. Tap a little to the south of it."; },
      okMsg: x => "Yes. That's the South Pole's half of Earth." },
    { title: "Latitude numbers", hemi: null,
      text: x => "The latitude lines tell how far north or south of the equator a place is. The equator is <b>0°</b>. The numbers go up toward each pole: the North Pole is <b>90°N</b> and the South Pole is <b>90°S</b>.",
      ask: x => { const c = x.cs.find(c => c.lat < 0); return `Tap the city at <b>${latName(c.lat)}</b>.`; },
      spot: x => globeSpot(x.sc),
      tap: (x, p) => { const c = tappedCity(x, p), want = x.cs.find(d => d.lat < 0); if (!c) return "Tap a city's red dot.";
        return c === want ? true : c.lat === -want.lat ? `City ${c.letter} is at ${latName(c.lat)}: the right number, but north of the equator. Find the ${Math.abs(want.lat)}° line south of the equator.` : `City ${c.letter} is at ${latName(c.lat)}. Find the ${latName(want.lat)} line.`; } },
    { title: "N or S matters", hemi: null,
      text: x => "<b>40°N</b> and <b>40°S</b> are the same distance from the equator, on opposite sides. The <b>N</b> or <b>S</b> tells you which hemisphere.",
      ask: x => "Tap the city closest to the <b>South Pole</b>.",
      spot: x => globeSpot(x.sc),
      tap: (x, p) => { const c = tappedCity(x, p), want = x.cs.slice().sort((a, b) => a.lat - b.lat)[0]; if (!c) return "Tap a city's red dot.";
        return c === want ? true : `City ${c.letter} is at ${latName(c.lat)}. Look for the biggest number south of the equator.`; } },
    { title: "Your turn", hemi: null,
      text: x => "You'll get a new picture now.<br><br><b>Equator</b> = 0°, halfway between the poles.<br><b>North Pole</b> = 90°N, <b>South Pole</b> = 90°S.<br>Each city is on a numbered line. North or south of the equator tells you the hemisphere.",
      last: true }
  ],
  8: [   // Sunlight adds heat
    { title: "Sunlight comes in", show: { t: 10 },
      text: x => "The <b>straight</b> arrows are <b>sunlight coming in</b>. Sunlight is the <b>only</b> thing that adds heat to Earth. The ground absorbs sunlight and warms.<br><br>More arrows = more energy. The arrows show how much, not the Sun's angle.",
      ask: x => "Tap the sunlight coming in.",
      spot: x => ({ x: HBOX.x - 8, y: HBOX.y - 8, w: HBOX.w + 14, h: HBOX.h + 16 }),
      tap: (x, p) => { const k = heatSide(HBOX, p); return k === "in" ? true : k === "out" ? "Those are the wavy arrows going up. Find the straight arrows going down." : "Tap the straight orange arrows."; } },
    { title: "Heat goes out", show: { t: 21 },
      text: x => "The <b>wavy</b> arrows are <b>heat going out</b>. At 9 PM the Sun isn't up, so no sunlight comes in. But the ground still gives off heat. <b>Heat out never stops</b>, day or night.",
      ask: x => "Tap the heat going out.",
      spot: x => ({ x: HBOX.x - 8, y: HBOX.y - 8, w: HBOX.w + 14, h: HBOX.h + 16 }),
      tap: (x, p) => { const k = heatSide(HBOX, p); return k === "out" ? true : k === "in" ? "No sunlight comes in at night. Find the wavy arrows going up." : "Tap the wavy red arrows."; } },
    { title: "A higher Sun", show: { t: 7.5, move: true },
      text: x => "This is <b>cause 2</b>. A higher Sun means <b>more direct</b> light. More sunlight reaches each patch of ground, so there are <b>more arrows in</b>. Watch the arrows as you move the Sun.",
      ask: x => "Use the slider under the picture. Move the Sun to its highest point.",
      slide: t => t >= 11.5 && t <= 12.5 ? true : t < 6 ? "The Sun isn't up yet. Move it later." : t < 12 ? "The Sun is still going up. Move it later."
        : t <= 18 ? "The Sun is going back down. Move it earlier." : "The Sun has gone down. Move it earlier.",
      okMsg: x => "Yes. Around noon the Sun is highest, about 49°. That's the most direct light of the day." },
    Object.assign(heatPairStep(1, "Less heat goes out of that ground, so it's cooler. Find more heat out."), {
      title: "Warmer ground, more heat out",
      text: x => "The Sun is just as high in both pictures, so the same sunlight comes in. But the heat out is different. <b>Warmer ground gives off more heat.</b>",
      ask: x => "Tap the picture with the <i>warmer</i> ground.",
      okMsg: x => "Yes. The ground is warmer at 4:30 PM, so more heat goes out." }),
    Object.assign(heatPairStep(1, "That ground has more IN than OUT, so it's warming. Find more OUT than IN."), {
      title: "Compare IN and OUT",
      text: x => "<b>More IN than OUT:</b> the ground is warming.<br><b>More OUT than IN:</b> the ground is cooling.",
      ask: x => "Tap the picture where the ground is <i>cooling</i>.",
      okMsg: x => "Yes. More heat goes out, so the ground is cooling, even though the Sun is up." }),
    { title: "Your turn", show: { t: 10 },
      text: x => "You'll get a new picture now.<br><br><b>Which picture fits?</b> Is the Sun up? Heat out never stops.<br><br><b>Warming or cooling?</b> Don't just look at the Sun. Compare IN and OUT.",
      last: true }
  ]
};
// ---------- Unit 1 tutorials (Adam, 2026-12-16: "build the tutorial"; outline approved the same day) ----------
// One tutorial for the three phase-sim tabs (ids 20, 21, 23): one part of the sim per step, lit up, and the student taps it.
// The last step is each tab's own. The sim runs the melting step (ice and liquid both show, heat goes into potential energy).
// Parts are measured on screen (simPart), so a layout change in phase-sim.js moves the spotlight with it.
function simPart(sel, box, pad, root) {   // -> { x, y, w, h } in picture coordinates; box = [x, y, w, h] in the element's own canvas pixels; root: another sim's (default: the water sim)
  const svg = $("svg"), e = root ? root.querySelector(sel) : window.PhaseSim && psim().root.querySelector(sel), all = { x: 0, y: 0, w: W, h: H };
  if (!e || !svg.getScreenCTM()) return all;
  const r = e.getBoundingClientRect(); if (!r.width) return all;
  const cw = +(e.dataset && e.dataset.w) || e.width || r.width, ch = +(e.dataset && e.dataset.h) || e.height || r.height,   // a canvas's drawing size, not its screen pixels (2x on retina)
    b = box || [0, 0, cw, ch], inv = svg.getScreenCTM().inverse();
  const pt = (cx, cy) => { const p = svg.createSVGPoint(); p.x = r.left + cx * r.width / cw; p.y = r.top + cy * r.height / ch; return p.matrixTransform(inv); };
  const a = pt(b[0], b[1]), z = pt(b[0] + b[2], b[1] + b[3]), d = pad === undefined ? 6 : pad;
  return { x: a.x - d, y: a.y - d, w: z.x - a.x + 2 * d, h: z.y - a.y + 2 * d };
}
const SIM_PARTS = { water: ['[data-id="box"]', [36, 36, 408, 388]], heat: ['[data-id="box"]', [36, 422, 408, 70]], therm: ['[data-id="box"]', [472, 30, 40, 412]],
  bars: ['[data-id="bars"]'], waterTherm: ['[data-id="box"]', [30, 22, 540, 474]], ke: ['[data-id="bars"]', [118, 60, 104, 150]], pe: ['[data-id="bars"]', [298, 60, 104, 150]], graph: ['[data-id="graph"]'] };
const partAt = k => simPart(...SIM_PARTS[k]);
const phaseTap = (k, no) => (x, p) => hitBox(partAt(k), p) ? true : no;
function simPoint(sel, p) {   // a point in picture coordinates -> that element's own canvas pixels
  const svg = $("svg"), e = psim().root.querySelector(sel), r = e.getBoundingClientRect(), q = svg.createSVGPoint(); q.x = p[0]; q.y = p[1];
  const c = q.matrixTransform(svg.getScreenCTM()); return [(c.x - r.left) * (+e.dataset.w || e.width) / r.width, (c.y - r.top) * (+e.dataset.h || e.height) / r.height];
}
const phaseAtTap = p => psim().phaseAt(...simPoint('[data-id="box"]', p));
const phaseHold = (code, frac) => () => { clearInterval(simLoopT); phCode = null; const s = psim(); s.setHide({}); s.hold(code || "h1", frac === undefined ? 0.45 : frac); };   // standing still part-way through a step (default: melting, about half-way: ice and liquid both there)
const phaseRun = (fresh, loop) => () => { const s = psim(); s.setHide({}); s.set({ speed: "normal" }); if (fresh || !s.running) s.jump("h1", { stepOnly: true }); phCode = "h1"; if (loop) phaseLoop(); };
// While a student reads one of the middle steps, the step keeps going: it starts again 1.5 s after it ends, so there is always
// something to look at. The loop ends by itself when the tour leaves that step.
function phaseLoop(code) { const i = tour.i; simLoop(code || "h1", () => tour && tour.i === i); }
let phCode = null;   // the step a tutorial last ran
const phaseGo = (code, fresh) => () => { const s = psim(); s.setHide({}); s.set({ speed: "normal" });
  if (fresh || phCode !== code || !s.running) s.jump(code, { stepOnly: true }); phCode = code; phaseLoop(code); };
const phaseCurve = dir => () => { clearInterval(simLoopT); phCode = null; const s = psim(); s.setHide({}); s.showCurve(dir); };
// the part of the whole-curve graph at a tap (a step code), or null
const curveTapAt = p => psim().curveAt(...simPoint('[data-id="graph"]', p));
const phaseAtStep = (want, other, miss) => (x, p) => { const f = phaseAtTap(p); return f === want ? true : (other[f] || miss); };
// The Types of Changes brain frame (U2L6 binder page, Adam's structure 11/2), drawn over the graph in tab 20's tutorial (Adam, 12/16:
// step 5 "might need a more intentional reteach, probably involving the 'types of changes' binder page/brain frame"). Only the
// Physical branch: the Chemical side (fire) has nothing to do with water. A box's ideas show once the student has picked it.
const TC = { x: 512, y: 222, w: 387, h: 296, temp: { x: 527, y: 342, w: 180, h: 34 }, phase: { x: 717, y: 342, w: 180, h: 34 } };
function drawChanges(svg, f, at) {   // at: { x, y, s }: drawn there instead (top-left corner, scale)
  const g = el("g", Object.assign({ "font-family": "Lexend, sans-serif" }, at ? { transform: `translate(${at.x - TC.x * at.s} ${at.y - TC.y * at.s}) scale(${at.s})` } : {}), svg);
  el("rect", { x: TC.x, y: TC.y, width: TC.w, height: TC.h, rx: 10, fill: "#fff", stroke: "#adb5bd", "stroke-width": 1.5 }, g);
  const box = (b, fill, label, on) => { el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 6, fill, stroke: on ? "#e8590c" : "#343a40", "stroke-width": on ? 4 : 1.5 }, g);
    text(g, b.x + b.w / 2, b.y + b.h / 2 + 6, label, { "text-anchor": "middle", "font-size": 17, "font-weight": 700 }); };
  const line = (x1, y1, x2, y2) => el("line", { x1, y1, x2, y2, stroke: "#495057", "stroke-width": 2 }, g);
  box({ x: 637, y: 246, w: 150, h: 28 }, "#e9ecef", "CHANGES"); line(712, 274, 712, 290);
  box({ x: 627, y: 290, w: 170, h: 30 }, "#b7e4b0", "PHYSICAL"); line(712, 320, 712, 330); line(617, 330, 807, 330); line(617, 330, 617, 342); line(807, 330, 807, 342);
  box(TC.temp, "#f6e08a", "TEMPERATURE", f.glow === "temp"); box(TC.phase, "#a9d4f5", "PHASE", f.glow === "phase");
  const ideas = (b, rows) => { let y = b.y + b.h + 20; rows.forEach((r, k) => { if (r === "-") { line(b.x + 4, y - 12, b.x + b.w - 4, y - 12); y += 8; return; }
    text(g, b.x + 6, y, r, { "font-size": 14.5 }); y += 18; }); };
  // f.mark: the energy idea of one box highlighted, and f.arrow (needs at): an arrow from it to that energy bar (Adam, 12/16 14:59:
  // "should highlight the text from the brain frame and connect it with an arrow to the energy bar"). The arrow runs up the side of the
  // frame, so the frame is drawn smaller in the tutorial (TC_TOUR) to leave room on both sides.
  if (f.mark) { const b = TC[f.mark]; el("rect", { x: b.x, y: b.y + b.h + 4, width: b.w, height: f.mark === "phase" ? 40 : 22, rx: 5, fill: "#ffe066", stroke: "#e8590c", "stroke-width": 2 }, g); }
  if (f.temp) ideas(TC.temp, ["gain/lose heat energy", "-", "molecules speed up /", "slow down"]);
  // (Adam, 12/16 18:25: add "temperature stays the same" to the phase box. Not on the U2L6 binder page; the hints lean on it)
  if (f.phase) ideas(TC.phase, ["gain/lose phase-change", "potential energy", "-", "change between solid /", "liquid / gas", "-", "temperature stays", "the same"]);
  if (f.arrow && at) {
    const m = (px, py) => [at.x + (px - TC.x) * at.s, at.y + (py - TC.y) * at.s], bar = partAt(f.arrow), bx = bar.x + bar.w / 2, tip = bar.y + bar.h + 3;
    const left = f.mark === "temp", b = TC[f.mark], [sx, sy] = m(left ? b.x : b.x + b.w, b.y + b.h + 15), side = left ? at.x - 9 : m(TC.x + TC.w, 0)[0] + 8, mid = at.y - 14;
    const gr = partAt("graph"), bp = partAt("bars");   // the graph's tab buttons don't matter here: covered, so the arrow crosses clean white
    el("rect", { x: gr.x - 4, y: bp.y + bp.h + 1, width: gr.w + 4, height: at.y - (bp.y + bp.h + 1), fill: "#fff" }, svg);
    const d = `M ${sx} ${sy} L ${side} ${sy} L ${side} ${mid} L ${bx} ${mid} L ${bx} ${tip + 12}`;
    el("path", { d, fill: "none", stroke: "#fff", "stroke-width": 10, "stroke-linejoin": "round" }, svg);
    el("path", { d, fill: "none", stroke: "#e8590c", "stroke-width": 4, "stroke-linejoin": "round" }, svg);
    el("path", { d: `M ${bx - 10} ${tip + 15} L ${bx + 10} ${tip + 15} L ${bx} ${tip} Z`, fill: "#e8590c", stroke: "#fff", "stroke-width": 2 }, svg);
  }
}
// the tutorial's frame: over the graph, a little smaller than on the questions, so the arrows to the bars fit beside it
const TC_TOUR = { x: 535, y: 242, s: 0.9 };
const tcR = r => ({ x: TC_TOUR.x + (r.x - TC.x) * TC_TOUR.s, y: TC_TOUR.y + (r.y - TC.y) * TC_TOUR.s, w: r.w * TC_TOUR.s, h: r.h * TC_TOUR.s });
const TC_BARS = x => { const b = partAt("bars"), f = tcR(TC), y0 = b.y - 4, x0 = Math.min(b.x, f.x - 14); return { x: x0, y: y0, w: Math.min(W - 2, Math.max(b.x + b.w, f.x + f.w + 14)) - x0, h: f.y + f.h + 4 - y0 }; };
const TC_SPOT = x => tcR(TC);
const tcTap = (want, no, miss) => (x, p) => hitBox(tcR(TC[want]), p) ? true : hitBox(tcR(TC[want === "temp" ? "phase" : "temp"]), p) ? no : miss;
const barTap = (want, no) => (x, p) => hitBox(partAt(want), p) ? true : hitBox(partAt(want === "ke" ? "pe" : "ke"), p) ? no : "Tap one of the two bars.";
// Adam, 12/16 17:39: "This step shouldn't force them to wait, the point is just to identify the run it again button. It should jump
// to the end of the animation when they get to this screen": the melting stands finished, the button ready.
const runAgainStep = { title: "Run it again", setup: () => { clearInterval(simLoopT); phCode = null; const s = psim(); s.setHide({}); s.set({ speed: "normal" }); s.ended("h1"); },
  spot: x => simPart('[data-act="replay"]', null, 8),
  text: x => "Each step runs once. Missed something? Press <b>▶ Run it again</b> to watch it again.",
  ask: x => "Tap ▶ Run it again.",
  tap: (x, p) => hitBox(simPart('[data-act="replay"]', null, 8), p) ? true : "Tap the ▶ Run it again button, above the energy bars." };
// One tutorial per Unit 1 target (Adam, 12/16: "I don't think it's useful to force the exact same tutorial across three different
// targets"). Every step has the student tap or drag one specific thing. Wording is Claude's (12/16), not yet seen by Adam.
// Tab 20, energy: heat in; a temperature change keeps the heat kinetic; a phase change turns it into potential energy.
// Adam, 12/16 11:18: it was "starting kind of in the middle … There needs to be an actual introduction to the simulation first",
// one that says "the heat from the fire goes into the water, and either remains as heat (kinetic energy) in the water, or turns
// into potential energy in the water", and that "these energy bars are the energy of the water".
TOURS[20] = [
  { title: "The water", setup: phaseGo("h2", true), spot: x => partAt("water"),
    text: x => "This is a simulation of water in a container. Each small shape is one <b>water molecule</b>: one red oxygen and two white hydrogens.<br><br>Darker blue = <b>liquid water</b>.",
    ask: x => "Tap the water.", tap: phaseTap("water", "Tap inside the container.") },
  { title: "Heat in", setup: phaseGo("h2"), spot: x => partAt("heat"),
    text: x => "Under the container is a fire. 🔥 Flames = heat goes <b>into the water</b>.<br><br>(When the water cools, a cold plate takes heat <b>out</b> of the water.)",
    ask: x => "Tap where the heat goes into the water.", tap: phaseTap("heat", "Look under the container, at the flames.") },
  { title: "The thermometer", setup: phaseGo("h2"), spot: x => partAt("therm"),
    text: x => "The thermometer shows the water's temperature. Watch the red line.",
    ask: x => "Tap the thermometer.", tap: phaseTap("therm", "It's the tall tube to the right of the container."),
    okMsg: x => "Yes. The temperature is going up." },
  { title: "The water's energy", setup: phaseGo("h2"), spot: x => partAt("bars"),
    text: x => "These two bars are the energy <b>of the water</b>.<br><br>Heat from the fire goes into the water. In the water, the heat either:<br>• <b>stays heat</b>: <b>kinetic energy</b>, the molecules moving, or<br>• <b>turns into potential energy</b>: stored energy.",
    ask: x => "Tap the water's kinetic energy bar.", tap: barTap("ke", "That's the water's potential energy (stored). Kinetic energy is movement."),
    okMsg: x => "Yes. Kinetic energy: how fast the water's molecules move." },
  { title: "What kind of change?", setup: phaseGo("h2"), frame: {}, spot: TC_SPOT,
    text: x => "This is part of your <b>Types of Changes</b> page.<br><br>The water is getting hotter. It stays liquid.",
    ask: x => "Tap the kind of change.", tap: tcTap("temp", "Is the water changing phase? It's all still liquid. Look at the thermometer.", "Tap TEMPERATURE or PHASE."),
    okMsg: x => "Yes. A temperature change: the water gains heat energy." },
  { title: "Where the heat goes", setup: phaseGo("h2"), frame: { temp: true, glow: "temp", mark: "temp", arrow: "ke" }, spot: TC_BARS,
    text: x => "In a <b>temperature</b> change, the heat <b>stays heat</b> in the water: kinetic energy. The molecules speed up.",
    ask: x => "Tap the water's energy bar that is going up.", tap: barTap("ke", "That's potential energy. In a temperature change, the heat stays heat: kinetic energy."),
    okMsg: x => "Yes. The water's kinetic energy goes up: the molecules speed up, so the temperature goes up." },
  { title: "Melting", setup: phaseGo("h1", true), spot: x => partAt("waterTherm"),   // (Adam, 12/16 14:59: show what's happening in the sim first)
    text: x => "Now we start with <b>ice</b> at 0 °C. Heat goes in, and the ice is <b>melting</b>.<br><br>Watch the thermometer: it stays at 0 °C.",
    ask: x => "Tap the ice that is melting.", tap: phaseAtStep("s", { l: "That's liquid water: that ice already melted. Tap the ice." }, "Tap right on the ice, on its molecules. (If it has all melted, wait: it starts again.)"),
    okMsg: x => "Yes. The ice is turning into liquid water." },
  { title: "What kind of change?", setup: phaseGo("h1"), frame: { temp: true }, spot: TC_SPOT,
    text: x => "Heat is still going in, but the thermometer stays at 0 °C. The ice is turning into liquid water.",
    ask: x => "Tap the kind of change.", tap: tcTap("phase", "The temperature isn't changing. And the ice is turning into liquid water.", "Tap TEMPERATURE or PHASE."),
    okMsg: x => "Yes. Melting is a phase change." },
  { title: "Where the heat goes now", setup: phaseGo("h1"), frame: { temp: true, phase: true, glow: "phase", mark: "phase", arrow: "pe" }, spot: TC_BARS,
    text: x => "In a <b>phase</b> change, the heat <b>turns into potential energy</b> in the water. The molecules don't speed up. They break out of the ice.",
    ask: x => "Tap the water's energy bar that is going up.", tap: barTap("pe", "That's kinetic energy. Melting is a phase change: look at the PHASE box."),
    okMsg: x => "Yes. In a phase change, the heat turns into the water's potential energy." },
  runAgainStep,
  { title: "Your turn", setup: phaseRun(), last: true,
    text: x => "First you <b>predict</b>: what will happen? Then the step runs and you check.<br><br>A <b>?</b> covers a part that would give the answer away." }
];
// Tab 21, name the change: what each phase looks like, what the molecules do, and the thermometer: still = a phase change.
const u1Drag = o => Object.assign({ typed: { choices: o.choices, answer: o.answer, alias: {}, no: o.no } }, o);   // (typedStep is defined further down)
const MOVE_CH = ["breaking out of the structure", "joining a structure", "spreading far apart", "coming close together"];
const TEMP_DO = ["stays at 0 °C", "goes up", "goes down"];
TOURS[21] = [
  { title: "The ice", setup: phaseHold(), spot: x => partAt("water"),   // Adam, 12/16: tap the ice, then the liquid (was: anywhere in the container)
    text: x => "This is water in a container. Each small shape is one water molecule.<br><br>Light blue with an outline = <b>ice</b>.",
    ask: x => "Tap the ice.", tap: phaseAtStep("s", { l: "That's liquid water. Ice is the light blue shape with an outline." }, "Tap right on the ice, on its molecules.") },
  { title: "The liquid water", setup: phaseHold(), spot: x => partAt("water"),
    text: x => "Some of the ice has melted. Darker blue = <b>liquid water</b>.",
    ask: x => "Tap the liquid water.", tap: phaseAtStep("l", { s: "That's the ice. Find the darker blue water around it." }, "Tap right on the liquid water, on its molecules.") },
  // Adam, 12/16 11:56: "hard to do because they are moving! Also, it claims the water is boiling, but it's not": paused, and says what it shows
  { title: "Water vapor", setup: () => { phaseHold("h3", 0.5)(); psim().pause(false); }, spot: x => partAt("water"),
    text: x => "Some of this water has boiled. The molecules spread far apart above the liquid are <b>water vapor</b> (a gas).<br><br>The picture is paused so you can tap one.",
    ask: x => "Tap one molecule of water vapor.", tap: phaseAtStep("g", { l: "That's liquid water. Look above it, where the molecules are far apart." }, "Tap right on one molecule, above the liquid.") },
  u1Drag({ title: "What the molecules do", setup: phaseGo("h1", true), spot: x => partAt("water"),
    text: x => "Heat is going in. Watch the edge of the ice while it melts.",
    ask: x => "In melting, the molecules are ___", choices: MOVE_CH, answer: MOVE_CH[0],
    no: (x, c) => "Watch one molecule at the edge of the ice. Where does it go?", okMsg: x => "Yes. In melting, molecules break out of the ice's structure." }),
  u1Drag({ title: "The thermometer", setup: phaseGo("h1"), spot: x => partAt("therm"),
    text: x => "The ice is still melting, and heat is still going in. Watch the red line.",
    ask: x => "While the ice melts, the temperature ___", choices: TEMP_DO, answer: TEMP_DO[0],
    no: (x, c) => "Watch the red line in the thermometer while the ice melts.", okMsg: x => "Yes. During a phase change, the temperature stays the same." }),
  u1Drag({ title: "No phase change", setup: phaseGo("h2", true), spot: x => ({ x: 26, y: 50, w: 446, h: 432 }),
    text: x => "Now all the ice has melted. Heat is still going in.",
    ask: x => "Now the temperature ___", choices: TEMP_DO, answer: TEMP_DO[1],
    no: (x, c) => "Watch the red line in the thermometer.", okMsg: x => "Yes. When the temperature changes, no phase is changing." }),
  { title: "Your turn", setup: phaseRun(), last: true,
    text: x => "The step's name is <b>covered</b>. Watch the molecules and the thermometer: is the phase changing, or only the temperature?" }
];
// Tab 23, the whole sequence: the graph. Up = hotter, left to right = time; sloped = the temperature is changing; flat = a phase change.
const curveStep = (want, no) => (x, p) => { const c = curveTapAt(p); if (c && want.includes(c)) { psim().showCurve(1, { at: c, glow: c }); return true; } return c ? (no[c] || no.other) : "Tap right on the red line."; };
TOURS[23] = [
  { title: "The graph", setup: phaseCurve(1), spot: x => partAt("graph"),
    text: x => "This graph shows ice being heated until it is all water vapor.<br><br>Up = <b>hotter</b>. Left to right = <b>time</b> going by.",
    ask: x => "Tap the hottest point on the line.", tap: curveStep(["h4"], { other: "Go higher. The hottest point is the highest one on the line." }),
    okMsg: x => "Yes. At the end it's all water vapor, hotter than 100 °C." },
  { title: "Temperature changes", setup: phaseCurve(1), spot: x => partAt("graph"),
    text: x => "Where the line goes <b>up</b>, the temperature is changing. No phase is changing: the molecules speed up.",
    ask: x => "Tap a part where the line goes up.", tap: curveStep(["h0", "h2", "h4"], { other: "That part is flat. Find a part that slopes up." }),
    okMsg: x => "Yes. Look at the water: one phase, and the thermometer is rising." },
  { title: "Phase changes", setup: phaseCurve(1), spot: x => partAt("graph"),
    text: x => "Where the line is <b>flat</b>, heat is still going in, but the temperature stays the same. The phase is changing.",
    ask: x => "Tap the flat part where the ice melts.", tap: curveStep(["h1"], { h3: "That flat part is at 100 °C: that's boiling. Ice melts at 0 °C.", other: "That part slopes up. Find a flat part." }),
    okMsg: x => "Yes. The ice melts at 0 °C. Look at the water: ice and liquid together." },
  { title: "Your turn", setup: phaseRun(), last: true,
    text: x => "Most pictures: <b>predict the next step</b>, then watch it run.<br><br>Some pictures show the <b>whole graph</b>: read what each part means." }
];
// Unit 2 tutorials (2026-12-23). Wording is Claude's, not yet seen by Adam. Every step has the student tap or drag one thing,
// except the optional look inside an atom (Adam, 12/23: shown, never asked about).
const u2Tour = () => { U2_INSIDE = false; };
function u2Pts() {   // the atoms the tab-24 tutorial shows now, in picture coordinates
  const S = tour && tour.steps[tour.i], sp = (S && S.u2) || {}, F = window.FlameSim;
  if (sp.show === "atoms") return Object.entries(U2_ATOM_AT).map(([e, [x, y]]) => ({ e, x, y, r: F.RAD[e] * 4.2 }));
  if (sp.mol) return u2MolPts(sp.mol, U2_MOL_AT[0], U2_MOL_AT[1], 0, U2_MOL_S).map(a => Object.assign(a, { r: F.RAD[a.e] * U2_MOL_S }));
  return [];
}
const u2TapAtom = (want, other, miss) => (x, p) => { const a = u2Pts().find(a => Math.hypot(a.x - p[0], a.y - p[1]) <= a.r + 10);
  return a ? (a.e === want ? true : other[a.e] || "Not that one. Use the Atoms key.") : miss; };
const U2_MOL_SPOT = x => ({ x: 190, y: 140, w: 260, h: 320 });
TOURS[24] = [
  { title: "Atoms", setup: u2Tour, u2: { show: "atoms" }, spot: x => ({ x: 90, y: 120, w: 720, h: 260 }),
    text: x => "Everything is made of tiny pieces called <b>atoms</b>.<br><br>Here are three kinds of atoms: <b>carbon</b>, <b>hydrogen</b> and <b>oxygen</b>.",
    ask: x => "Tap the carbon atom.", tap: u2TapAtom("C", { H: "That's hydrogen.", O: "That's oxygen." }, "Tap right on an atom.") },
  { title: "A molecule", setup: u2Tour, u2: { mol: "CH4" }, spot: U2_MOL_SPOT,
    text: x => "Atoms join together to make a <b>molecule</b>.<br><br>This is one molecule of <b>methane</b>. Methane is the gas that comes out of a gas burner.",
    ask: x => "Tap the carbon atom in the methane.", tap: u2TapAtom("C", { H: "That's a hydrogen atom. Use the Atoms key." }, "Tap right on an atom.") },
  u1Drag({ title: "Methane", setup: u2Tour, u2: { mol: "CH4" }, spot: U2_MOL_SPOT,
    text: x => "Count the atoms in the methane molecule.",
    ask: x => "Methane is 1 carbon atom and ___ hydrogen atoms.", choices: ["1", "2", "4"], answer: "4",
    no: (x, c) => "Count the small white atoms.", okMsg: x => "Yes. Methane is 1 carbon atom and 4 hydrogen atoms." }),
  { title: "Oxygen", setup: u2Tour, u2: { mol: "O2" }, spot: U2_MOL_SPOT,
    text: x => "This is one molecule of <b>oxygen</b>, from the air. It is 2 oxygen atoms joined together.",
    ask: x => "Tap one of the oxygen atoms.", tap: u2TapAtom("O", {}, "Tap right on an atom.") },
  { title: "Carbon dioxide", setup: u2Tour, u2: { mol: "CO2" }, spot: U2_MOL_SPOT,
    text: x => "This is one molecule of <b>carbon dioxide</b>: 1 carbon atom and 2 oxygen atoms.",
    ask: x => "Tap the carbon atom.", tap: u2TapAtom("C", { O: "That's an oxygen atom. Use the Atoms key." }, "Tap right on an atom.") },
  u1Drag({ title: "Water", setup: u2Tour, u2: { mol: "H2O" }, spot: U2_MOL_SPOT,
    text: x => "This is one molecule of <b>water</b>. As a gas, water is called <b>water vapor</b>.",
    ask: x => "Water is made of hydrogen and ___.", choices: ["carbon", "oxygen", "methane"], answer: "oxygen",
    no: (x, c) => c === "methane" ? "Methane is a molecule, not an atom. Use the Atoms key." : "Use the Atoms key. Which atom is the big red one?",
    okMsg: x => "Yes. Water is 2 hydrogen atoms and 1 oxygen atom." }),
  { title: "Why atoms are different", setup: u2Tour, u2: { show: "atoms" },
    text: x => "Why are carbon, hydrogen and oxygen different? You don't need to know this, but you can look.<br><br>" +
      "<button class='u2look' type='button'>🔍 Look inside an atom</button>" +
      "<span class='u2in' hidden><br><br>Every atom has a middle made of <b>protons</b> (+) and <b>neutrons</b>, with <b>electrons</b> around it. " +
      "The number of <b>protons</b> decides which kind of atom it is: hydrogen has 1, carbon has 6, oxygen has 8.</span>" },
  { title: "Your turn", setup: u2Tour, u2: { mol: "CO2" }, last: true,
    text: x => "Each picture shows one molecule. Use the <b>Atoms</b> key to answer." }
];
document.addEventListener("click", e => {   // the optional look inside an atom (tab 24's tutorial)
  const b = e.target && e.target.closest && e.target.closest(".u2look"); if (!b) return;
  U2_INSIDE = !U2_INSIDE; b.textContent = U2_INSIDE ? "Back to the atoms" : "🔍 Look inside an atom";
  const s = b.parentNode.querySelector(".u2in"); if (s) s.hidden = !U2_INSIDE;
  render();
});
// tab 25: the flame sim's parts, in picture coordinates
const fsRect = (sel, pad) => simPart(sel, null, pad === undefined ? 0 : pad, fsim().root);
function fsAt(p) { const r = fsRect('[data-id="view"]'); return [(p[0] - r.x) * 600 / r.w, (p[1] - r.y) * 600 / r.h]; }   // picture -> the view's 600 x 600 units
const fsTapMol = (want, other, miss) => (x, p) => { const q = fsAt(p), m = fsim().where().mols.find(m => Math.hypot(m.x - q[0], m.y - q[1]) < 52);
  return m ? (m.kind === want ? true : other[m.kind] || "Not that one. Read the labels.") : miss; };
const fsTapAtom = (want, other, miss) => (x, p) => { const q = fsAt(p), a = fsim().where().atoms.find(a => Math.hypot(a.x - q[0], a.y - q[1]) < 24);
  return a ? (a.el === want ? true : other[a.el] || "Not that one. Use the Atoms key.") : miss; };
const FS_VIEW = x => fsRect('[data-id="view"]', 4);
TOURS[25] = [
  { title: "Zoomed in", setup: () => fsim().hold(0), spot: FS_VIEW,
    text: x => "This is the gas from a burner, zoomed in a huge amount.<br><br>One molecule of <b>methane</b> (natural gas, the gas in a stove) and two molecules of <b>oxygen</b> (from the air).",
    ask: x => "Tap the methane molecule.", tap: fsTapMol("CH4", { O2: "That's oxygen. Read the labels." }, "Tap right on a molecule.") },
  u1Drag({ title: "Before and after", setup: () => fsim().hold(0), spot: x => fsRect('[data-id="eqv"]', 6),
    text: x => "The <b>Before</b> box shows what we start with. The <b>?</b> is what they will make <b>after</b>.",
    ask: x => "We start with ___", choices: ["methane and oxygen", "carbon dioxide and water vapor", "smoke and ash"], answer: "methane and oxygen",
    no: (x, c) => "Read the labels in the Before box.", okMsg: x => "Yes. Methane (natural gas) and oxygen." }),
  u1Drag({ title: "A spark", setup: () => fsim().play(1, 1), spot: FS_VIEW,
    text: x => "A spark heats the molecules.",
    ask: x => "Hot molecules move ___", choices: ["faster", "slower", "at the same speed"], answer: "faster",
    no: (x, c) => "Watch the molecules after the spark. Press ▶ Watch again.", okMsg: x => "Yes. Hot molecules move faster." }),
  { title: "Breaking apart", setup: () => fsim().play(2, 2), spot: FS_VIEW,
    text: x => "The heat breaks the molecules apart into <b>atoms</b>. The key shows which atom is which.",
    ask: x => "Tap a carbon atom.", tap: fsTapAtom("C", { H: "That's hydrogen. Check the Atoms key.", O: "That's oxygen. Check the Atoms key." }, "Tap right on an atom.") },
  { title: "New molecules", setup: () => fsim().play(3, 4), spot: FS_VIEW,
    text: x => "The atoms join up in new ways. They make <b>new kinds of molecules</b>: carbon dioxide and water vapor.<br><br>As the new molecules form, <b>light and heat</b> come out. This is a <b>chemical reaction</b>.",
    ask: x => "Tap the carbon dioxide molecule.", tap: fsTapMol("CO2", { H2O: "That's water vapor. Read the labels." }, "Tap right on a molecule, once the labels show.") },
  { title: "Watch again", setup: () => fsim().hold(4, { again: [0, 4] }), spot: x => { const r = [FS_VIEW(), fsRect('[data-id="eqv"]', 6), fsRect('[data-id="again2"]', 8)], x0 = Math.min(...r.map(a => a.x)), y0 = Math.min(...r.map(a => a.y));
    return { x: x0, y: y0, w: Math.max(...r.map(a => a.x + a.w)) - x0, h: Math.max(...r.map(a => a.y + a.h)) - y0 }; },   // the view too: the replay plays there
    text: x => "Missed something? Press <b>▶ Watch again</b>.",
    ask: x => "Tap ▶ Watch again.", tap: (x, p) => hitBox(fsRect('[data-id="again2"]', 8), p) ? true : "Tap the ▶ Watch again button, under the After box." },
  { title: "Your turn", setup: () => fsim().hold(0), last: true,
    text: x => "First you <b>predict</b>. A <b>⏸</b> means the picture is waiting for you. Then you watch and check." }
];
// tab 26: put it out (piece 2, 2026-12-23). Wording is Claude's, not yet seen by Adam.
const rUnion = (...r) => { const x0 = Math.min(...r.map(a => a.x)), y0 = Math.min(...r.map(a => a.y));
  return { x: x0, y: y0, w: Math.max(...r.map(a => a.x + a.w)) - x0, h: Math.max(...r.map(a => a.y + a.h)) - y0 }; };
const OUT_FRAME = x => fsRect('[data-id="frm2"]', 6);
function outBub(i, j) {   // thought bubble j of result i (0 new molecules, 1 energy released), in picture coordinates
  const r = fsRect('[data-id="frm2"]'), k = r.w / 410, b = fsim().G_TALL.bub[i][j];
  return { x: r.x + (b[0] - b[2] / 2) * k, y: r.y + (b[1] - b[3] / 2) * k, w: b[2] * k, h: b[3] * k };
}
TOURS[26] = [
  { title: "The flame", setup: () => fsim().scene({ setup: [], still: true }), spot: FS_VIEW,
    text: x => "This is the gas flame again, with many molecules. <b>Methane</b> keeps coming up from the burner. <b>Oxygen</b> comes in from the air.",
    ask: x => "Tap an oxygen molecule.", tap: fsTapMol("O2", { CH4: "That's methane, from the burner.", CO2: "That's carbon dioxide, a new molecule.", H2O: "That's water vapor, a new molecule." }, "Tap right on a molecule.") },
  u1Drag({ title: "The fire frame", setup: () => fsim().scene({ setup: [] }), spot: OUT_FRAME,
    text: x => "This is the fire frame from class. What a fire <b>needs</b> is on the left. The fire is in the middle.",
    ask: x => "A fire needs fuel, oxygen and ___", choices: ["heat", "water", "smoke"], answer: "heat",
    no: (x, c) => "Read the three boxes on the left.", okMsg: x => "Yes. A fire needs fuel, oxygen and heat." }),
  { title: "What a fire makes", setup: () => fsim().scene({ setup: [] }), spot: OUT_FRAME,
    text: x => "On the right is what the fire makes: <b>new molecules</b>, and <b>energy released</b>. The thought bubbles say which ones.",
    ask: x => "Tap the thought bubble that says heat.",
    tap: (x, p) => hitBox(outBub(1, 1), p) ? true : hitBox(outBub(1, 0), p) ? "That one says light." : [0, 1].some(j => hitBox(outBub(0, j), p)) ? "That's a new molecule. Heat is energy." : "Tap a thought bubble (a cloud)." },
  { title: "Put it out", setup: () => fsim().scene({ setup: [], btn: "jar" }), spot: x => rUnion(FS_VIEW(), fsRect('[data-id="act"]', 8)),
    text: x => "There are three ways to put out a fire. Here is one: put a glass jar over it.",
    ask: x => "Tap Put a jar over it.", tap: (x, p) => hitBox(fsRect('[data-id="act"]', 8), p) ? (fsim().press("jar"), true) : "Tap the Put a jar over it button, under the flame." },
  u1Drag({ title: "Watch the frame", setup: () => fsim().scene({ setup: [], live: ["jar"], again: true }), spot: x => rUnion(OUT_FRAME(), FS_VIEW(), fsRect('[data-id="again3"]', 8)),
    text: x => "Under the jar, no new air comes in. Watch the frame: a box goes <b>dashed</b> when it is <b>missing</b>. It takes a few seconds.",
    ask: x => "Under the jar, the fire runs out of ___", choices: ["oxygen", "fuel", "heat"], answer: "oxygen",
    no: (x, c) => "Watch the OXYGEN box. Missed it? Press ▶ Watch again.", okMsg: x => "Yes. The flame used up the oxygen in the jar, so it went out." }),
  { title: "Your turn", setup: () => fsim().scene({ setup: [] }), last: true,
    text: x => "Each picture puts the flame out one way: a jar, turning off the gas, or water.<br><br>A <b>⏸</b> means the picture is waiting for you to predict. Then watch the frame." }
];
// Tab 27, sort the change (piece 3a, 2026-12-24). Wording is Claude's, not yet seen by Adam.
const chEv = n => CH_EV.find(e => e.n === n), chPad = (b, p) => ({ x: b.x - p, y: b.y - p, w: b.w + 2 * p, h: b.h + 2 * p });
const chIdeasBox = k => ({ x: CHG[k].x, y: CHG[k].y, w: CHG[k].w, h: CHG[k].h + 22 + CH_IDEAS[k].length * 17 });
TOURS[27] = [
  { title: "The frame", ch: {}, spot: x => chPad(rUnion(CHG.top, CHG.phys, CHG.chem), 8),
    text: x => "This is your <b>Types of Changes</b> page from class.<br><br>Every change is <b>physical</b> or <b>chemical</b>. Read the small words in each box.",
    ask: x => "Tap the box for a change that makes new kinds of molecules.",
    tap: (x, p) => hitBox(CHG.chem, p) ? true : hitBox(CHG.phys, p) ? "Physical: the same kind of molecule before and after. Which box says different?" : "Tap PHYSICAL or CHEMICAL.",
    okMsg: x => "Yes. A chemical change makes new kinds of molecules. Fire is a chemical change." },
  u1Drag({ title: "Two physical changes", ch: { top: "phys", ideas: ["temp", "phase"] }, spot: x => chPad(rUnion(CHG.phys, chIdeasBox("temp"), chIdeasBox("phase")), 8),
    text: x => "A physical change is a <b>temperature</b> change or a <b>phase</b> change. Read what each one does.",
    ask: x => "A change between solid, liquid and gas is a ___ change.", choices: ["phase", "temperature", "chemical"], answer: "phase",
    no: (x, c) => "Read the words under PHASE and under TEMPERATURE.", okMsg: x => "Yes. A phase change goes between solid, liquid and gas. Its temperature stays the same." }),
  { title: "One change", ch: { ev: chEv("tea cools"), top: "phys" }, spot: x => chPad(rUnion(CHG.card, CHG.phys, CHG.temp, CHG.phase), 6),
    text: x => "Each picture shows one change. This one is <b>physical</b>: it's tea before and after.",
    ask: x => "Tap the kind of physical change.",
    tap: (x, p) => hitBox(CHG.temp, p) ? true : hitBox(CHG.phase, p) ? "Is the tea changing phase? It's a liquid before and after. It only gets cooler." : "Tap TEMPERATURE or PHASE.",
    okMsg: x => "Yes. A temperature change: the tea gets cooler, but it stays a liquid." },
  u1Drag({ title: "Gaining or losing", ch: { ev: chEv("wax vapor burns"), top: "chem", sub: "fire", ideas: ["fire"] }, spot: x => chPad(rUnion(CHG.card, CHG.chem, chIdeasBox("fire")), 6),
    text: x => "This one is <b>fire</b>, a chemical change.<br><br>Burning gives off heat and light. That energy comes <b>out of</b> the wax vapor.",
    ask: x => "So the wax vapor is ___ energy.", choices: ["losing", "gaining"], answer: "losing",
    no: (x, c) => "The heat and light are leaving the wax vapor. Energy that leaves is lost.", okMsg: x => "Yes. A fuel loses energy when it burns, even though it gets very hot." }),
  u1Drag({ title: "Kinds of energy", ch: { ev: chEv("ice melts"), top: "phys", sub: "phase", ideas: ["phase"], mark: "phase" }, spot: x => chPad(rUnion(CHG.card, chIdeasBox("phase")), 6),
    text: x => "Each kind of change has its own kind of energy. It's the first idea under the box.",
    ask: x => "The melting ice gains ___ energy.", choices: ["phase-change potential", "heat", "chemical potential"], answer: "phase-change potential",
    no: (x, c) => "Read the highlighted words under PHASE.", okMsg: x => "Yes. In a phase change, the energy is phase-change potential energy, not heat energy." }),
  { title: "Your turn", ch: {}, last: true,
    text: x => "Each picture is one change. Use the frame: what kind of change is it, and what happens to the energy?" }
];
// Tab 28, energy in the flame (piece 3b, 2026-12-24). Wording is Claude's, not yet seen by Adam.
function enBar(k, pad) { const r = fsRect('[data-id="eqv"]'), sc = r.w / 308, b = fsim().BARS[k], d = pad || 0;
  return { x: r.x + b.x * sc - d, y: r.y + b.y * sc - d, w: b.w * sc + 2 * d, h: b.h * sc + 2 * d }; }
const EN_COL = x => fsRect('[data-id="eqv"]', 6);
TOURS[28] = [
  { title: "Energy bars", setup: () => fsim().hold(2, { bars: true }), spot: EN_COL,
    text: x => "These bars show the <b>energy</b>.<br><br>The top bar is the <b>fuel</b>, the methane: its <b>chemical potential energy</b>, stored in it. The bottom bars are the <b>air around it</b>.",
    ask: x => "Tap the fuel's bar.", tap: (x, p) => hitBox(enBar("chem", 6), p) ? true : [enBar("heat", 6), enBar("light", 6)].some(b => hitBox(b, p)) ? "That one is the air's. Find the bar under FUEL (methane)." : "Tap the green bar, under FUEL (methane)." },
  u1Drag({ title: "The fuel loses energy", setup: () => fsim().play(3, 4, { bars: true }), spot: x => rUnion(FS_VIEW(), EN_COL(), fsRect('[data-id="again2"]', 8)),
    text: x => "Watch the atoms join up into new molecules. Watch the <b>green bar</b> too.",
    ask: x => "As the new molecules form, the methane ___ energy.", choices: ["loses", "gains", "keeps all its"], answer: "loses",
    no: (x, c) => "Watch the green bar. Missed it? Press ▶ Watch again.", okMsg: x => "Yes. The methane loses its chemical potential energy. Burning is <b>losing</b> energy, even though it gets hot." }),
  { title: "The air gains it", setup: () => fsim().hold(4, { bars: true, again: [3, 4] }), spot: EN_COL,
    text: x => "The energy doesn't disappear. The <b>air around it</b> gains it, as <b>heat</b> and <b>light</b>.",
    ask: x => "Tap the heat energy bar.", tap: (x, p) => hitBox(enBar("heat", 6), p) ? true : hitBox(enBar("light", 6), p) ? "That one is light energy. Read the labels." : hitBox(enBar("chem", 6), p) ? "That's the fuel's bar. Look under AROUND IT (the air)." : "Tap the orange bar, under AROUND IT (the air).",
    okMsg: x => "Yes. The fuel loses energy. The air around it gains heat and light." },
  u1Drag({ title: "The frame", frame: true, setup: () => fsim().hold(4, { bars: true }), spot: x => chPad(EN_FIRE(), 4),
    text: x => "If you get one wrong, your <b>Types of Changes</b> frame shows up to help. Read the ideas under <b>FIRE</b>.",
    ask: x => "In a fire, the air around it gains ___", choices: ["heat and light", "chemical potential energy", "phase-change potential energy"], answer: "heat and light",
    no: (x, c) => "Read the ideas under FIRE.", okMsg: x => "Yes. The fuel loses chemical potential energy. The air around it gains heat and light." }),
  { title: "Your turn", setup: () => fsim().hold(2, { bars: true }), last: true,
    text: x => "Sometimes you <b>predict</b> first. A <b>⏸</b> means the picture is waiting, and the bars show <b>?</b>. Then you watch and check." }
];
// Tabs 29 and 30, wax and fossil fuels (piece 4, 2026-12-24). Wording is Claude's, not yet seen by Adam.
const waxTap = (want, other, miss) => (x, p) => { const a = waxPts(WAX_PIC).a.find(a => Math.hypot(a.x - p[0], a.y - p[1]) <= window.FlameSim.RAD[a.e] * WAX_PIC.s + 10);
  return a ? (a.e === want ? true : other[a.e] || "Not that one. Use the Atoms key.") : miss; };
const molHit = (pts, p) => pts.some(([x, y]) => Math.abs(p[0] - x) < 64 && Math.abs(p[1] - y) < 34);
const FUEL_SPOT = x => ({ x: 270, y: 130, w: 360, h: 430 });
TOURS[29] = [
  { title: "Wax", u2: { wax: 1 }, spot: x => ({ x: 25, y: 130, w: 845, h: 345 }),   // the Atoms key too
    text: x => "Candle wax is made of molecules too. This is <b>part of one wax molecule</b>.<br><br>A whole one is much longer: about 25 carbon atoms in a row.",
    ask: x => "Tap a carbon atom.", tap: waxTap("C", { H: "That's hydrogen. Use the Atoms key." }, "Tap right on an atom.") },
  u1Drag({ title: "Like methane", u2: { cmp: 1 }, spot: x => ({ x: 25, y: 95, w: 845, h: 425 }),
    text: x => "Here is <b>methane</b>, and part of a <b>wax</b> molecule. Use the Atoms key.",
    ask: x => "Wax and methane are both made of carbon and ___", choices: ["hydrogen", "oxygen", "carbon dioxide"], answer: "hydrogen",
    no: (x, c) => c === "carbon dioxide" ? "Carbon dioxide is a molecule, not an atom. Use the Atoms key." : "Use the Atoms key. Which atoms are small and white?",
    okMsg: x => "Yes. Wax and methane are both made of carbon and hydrogen atoms." }),
  { title: "Wax burns", u2: { burn: "post" }, spot: x => ({ x: 20, y: 25, w: 850, h: 520 }),
    text: x => "When wax burns, it joins with <b>oxygen</b>. The atoms join up into <b>new molecules</b>: carbon dioxide and water vapor. The same as methane.",
    ask: x => "Tap a carbon dioxide molecule.",
    tap: (x, p) => molHit(WB_CO2, p) ? true : molHit(WB_H2O, p) ? "That's water vapor. Read the labels." : "Tap a molecule in the After row." },
  { title: "Your turn", u2: { wax: 1 }, last: true,
    text: x => "Each picture shows wax, or wax burning. Use the <b>Atoms</b> key to answer." }
];
TOURS[30] = [
  u1Drag({ title: "Fossil fuels", u2: { fuel: "coal", name: true }, spot: FUEL_SPOT,
    text: x => "<b>Coal</b>, <b>oil</b> and <b>natural gas</b> are <b>fossil fuels</b>. They burn, like candle wax.<br><br>This is coal. It is a black rock.",
    ask: x => "Coal is a ___", choices: ["solid", "liquid", "gas"], answer: "solid",
    no: (x, c) => "A rock keeps its shape.", okMsg: x => "Yes. Coal is a solid." }),
  u1Drag({ title: "Oil", u2: { fuel: "oil", name: true }, spot: FUEL_SPOT,
    text: x => "This is <b>oil</b>, in a jar. It is thick and dark, and it takes the shape of the jar.",
    ask: x => "Oil is a ___", choices: ["solid", "liquid", "gas"], answer: "liquid",
    no: (x, c) => "It takes the shape of the jar, and you can pour it.", okMsg: x => "Yes. Oil is a liquid." }),
  u1Drag({ title: "Natural gas", u2: { fuel: "gas", name: true }, spot: x => ({ x: 70, y: 130, w: 560, h: 430 }),
    text: x => "<b>Natural gas</b> comes through pipes to a stove or a burner. Natural gas is <b>methane</b>.",
    ask: x => "Natural gas is a ___", choices: ["solid", "liquid", "gas"], answer: "gas",
    no: (x, c) => "It's in the name.", okMsg: x => "Yes. Natural gas (methane) is a gas." }),
  u1Drag({ title: "Made of", u2: { fuel: "oil", name: true }, spot: FUEL_SPOT,
    text: x => "All three fossil fuels are made of the same kinds of atoms as wax and methane.",
    ask: x => "Fossil fuels are made of carbon and ___", choices: ["hydrogen", "oxygen", "water"], answer: "hydrogen",
    no: (x, c) => "Wax and methane are made of carbon and hydrogen. Fossil fuels are too.",
    okMsg: x => "Yes. Coal, oil and natural gas are made of carbon and hydrogen. When they burn, they make carbon dioxide and water vapor." }),
  { title: "Your turn", u2: { fuel: "coal" }, last: true,
    text: x => "Each picture shows one fossil fuel. Which one is it? Is it a solid, a liquid or a gas?" }
];
// ---------- "watch a day go by" (Adam, 2026-11-25) ----------
// A tour step with anim: {...} shows Play and a time slider. Playing runs one whole day in 16 seconds; reaching the end
// (by playing or dragging the slider) unlocks Next. Cities that cross into or out of the daylight get a "Sunrise!" or
// "Sunset!" label for a moment.
let spinFrame = 0, spinLast = 0;
function clockAt(h) { h = mod(Math.round(h * 4) / 4, 24); const H = Math.floor(h), M = Math.round((h - H) * 60);
  return `${H % 12 || 12}:${String(M).padStart(2, "0")} ${H < 12 ? "AM" : "PM"}`; }
function setSpin(h) {
  const prev = SPIN_H; SPIN_H = Math.max(0, Math.min(24, h));
  if (tour && SPIN_H > prev && SPIN_H - prev < 1.5) {   // moving forward: note who crossed into or out of the light
    st.prob.view.pic.cities.forEach((c, i) => {
      const a = sinAlt({ lat: c.lat, al: c.al + 15 * prev }), b = sinAlt({ lat: c.lat, al: c.al + 15 * SPIN_H });
      if ((a <= 0) !== (b <= 0)) tour.events.push({ i, kind: b > 0 ? "Sunrise!" : "Sunset!", h: SPIN_H });
    });
  }
  if (tour && SPIN_H > prev && SPIN_H - prev < 1.5) {
    const a = sinAlt({ lat: NYC.lat, al: nycAl(prev) }), b = sinAlt({ lat: NYC.lat, al: nycAl(SPIN_H) });
    if ((a <= 0) !== (b <= 0)) tour.events.push({ nyc: true, kind: b > 0 ? "Sunrise in NYC!" : "Sunset in NYC!", h: SPIN_H });
  }
  if (SPIN_H < prev) tour.events = [];
  $("tourTime").value = SPIN_H;
  render();
  if (SPIN_H >= 23.95 && tour && !tour.ok) tourDone(tour.steps[tour.i].okMsg ? tour.steps[tour.i].okMsg(tourCtx()) : null);
}
function stopSpin() { cancelAnimationFrame(spinFrame); spinFrame = 0; $("tourPlay").textContent = "▶ Play"; }
function playSpin() {
  if (spinFrame) { stopSpin(); return; }
  if (SPIN_H >= 23.95) setSpin(0);
  $("tourPlay").textContent = "❚❚ Pause"; spinLast = performance.now();
  const step = now => {
    const dt = Math.max(0, Math.min(0.1, (now - spinLast) / 1000)); spinLast = now;
    setSpin(SPIN_H + dt * 24 / 16);
    if (SPIN_H >= 24) { stopSpin(); return; }
    spinFrame = requestAnimationFrame(step);
  };
  spinFrame = requestAnimationFrame(step);
}
function spinLand(on) {   // the spin step shows the continents (so NYC makes sense), then puts the button back how it was
  if (on && !LAND_ON) { LAND_ON = true; tour.landAuto = true; landLabel(); }
  else if (!on && tour && tour.landAuto) { LAND_ON = false; tour.landAuto = false; landLabel(); }
}
function resetSpin() { stopSpin(); SPIN_H = 0; $("tourTime").value = 0; if (tour) tour.events = []; }
$("tourPlay").onclick = playSpin;
$("tourTime").oninput = () => { stopSpin(); setSpin(parseFloat($("tourTime").value)); };
// New York City rides along on the continents map, marked with a star, so students can see where they are (Adam, 2026-11-25).
const NYC = { lat: 40.7, lon: -74 };
const nycAl = h => NYC.lon + (st.prob.view.pic.landShift || 0) + 15 * h;   // where NYC is, h hours after the picture
function spinPaint(svg, S) {   // the time readout, NYC's star, and the sunrise/sunset labels, drawn over the picture
  const v = st.prob.view, sc = v.cur, pic = spunPic(v.pic);
  const tx = text(svg, sc.cx, 28, "", { "text-anchor": "middle", "font-size": 20, "font-weight": 700 });
  Object.assign(tx.style, { paintOrder: "stroke", stroke: "#fff", strokeWidth: 5, strokeLinejoin: "round" });
  const t1 = document.createElementNS(SVGNS, "tspan"); t1.setAttribute("fill", "#7B3FA0"); t1.textContent = S.anim.clock(tourCtx(), SPIN_H) + (S.anim.nyc === false ? "" : "  ·  "); tx.appendChild(t1);
  if (S.anim.nyc === false) { spinEvents(svg, sc, pic); return; }
  const t2 = document.createElementNS(SVGNS, "tspan"); t2.setAttribute("fill", "#1F3B57"); t2.textContent = `NYC: ${clockAt(12 + nycAl(SPIN_H) / 15)}`; tx.appendChild(t2);
  const ny = sc.P(pos(NYC.lat, nycAl(SPIN_H)));
  if (ny.z > 0.02) {
    const star = [...Array(10)].map((_, k) => { const r = k % 2 ? 5.5 : 13, a = -Math.PI / 2 + k * Math.PI / 5; return (ny.x + r * Math.cos(a)).toFixed(1) + "," + (ny.y + r * Math.sin(a)).toFixed(1); }).join(" ");
    el("polygon", { points: star, fill: "#1F3B57", stroke: "#fff", "stroke-width": 2.5, "stroke-linejoin": "round" }, svg);
    text(svg, ny.x + 16, ny.y + 6, "NYC", Object.assign({ "font-size": 16, "font-weight": 700, fill: "#1F3B57" }, HALO));
  }
  spinEvents(svg, sc, pic, ny);
}
function spinEvents(svg, sc, pic, ny) {   // "Sunrise!" / "Sunset!" for a moment over each city that just crossed
  tour.events = tour.events.filter(e => SPIN_H - e.h < 2.2);
  for (const e of tour.events) {
    if (e.nyc) { if (ny && ny.z > 0.02) text(svg, ny.x, ny.y - 22, e.kind, Object.assign({ "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: e.kind.startsWith("Sunrise") ? "#C46A12" : "#7B3FA0" }, HALO)); continue; }
    const g = cityG(sc, pic.cities[e.i]); if (g.z <= 0.02) continue;
    text(svg, g.x, g.y - 46, e.kind, Object.assign({ "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: e.kind === "Sunrise!" ? "#C46A12" : "#7B3FA0" }, HALO));
  }
}
const NYC_LINE = " The ★ is <b>New York City</b>. Watch when NYC gets its sunrise and sunset too.";
const ANIM_STEP = (title, text, clock) => ({ title, text: x => text(x) + NYC_LINE, anim: { clock },
  ask: x => "Press Play and watch one whole day. (You can also drag the slider.)",
  okMsg: x => "That's one whole day: Earth turned all the way around once." });
const hoursLabel = (x, h) => h < 0.05 ? "Now" : `${Math.round(h)} hour${Math.round(h) === 1 ? "" : "s"} later`;
const cityClock = (x, h) => `${hoursLabel(x, h)} · city ${x.L}: ${clockAt(12 + x.c.al / 15 + h)}`;
const ANIM = {
  1: ANIM_STEP("Watch a day go by",
    x => `The Sun stays put. <b>Earth turns.</b> Watch city ${x.L} ride into the daylight (sunrise), across the middle of the day side (noon), into the night (sunset), and around again. Its compass turns with it, so the Sun's direction changes: east at sunrise, south at noon, west at sunset.`, cityClock),
  2: ANIM_STEP("Watch a day go by",
    x => "The Sun stays put. <b>Earth turns</b>, carrying every city along its own latitude line. Watch which cities cross into the daylight first. The first one to cross was the closest to the sunrise edge, measured along the way it travels.", hoursLabel),
  4: ANIM_STEP("Watch a day go by",
    x => "The Sun stays put. <b>Earth turns.</b> All the cities ride around the same latitude line, so each one takes its turn at sunrise, noon and sunset. Watch the beams: each city's light is most direct when it reaches noon.", hoursLabel),
  5: ANIM_STEP("Watch a day go by",
    x => "The Sun stays put. <b>Earth turns</b>, and the whole longitude line moves together: all four cities reach sunrise, noon and sunset at the same moment. Watch the grids. The patches grow and shrink together, but the city closest to the equator always has the smallest patch: the most direct light.", cityClock)
};
for (const tab in ANIM) {   // just before "Your turn", except Who's next: before "Who gets there first", so they can use what they saw
  const T = TOURS[tab], at = tab === "2" ? T.findIndex(S => S.title === "Who gets there first") : T.length - 1;
  T.splice(at, 0, ANIM[tab]);
}
// ---------- lab practical corrections: the step-by-step reteach (Adam, 2026-12-08) ----------
// "There's no real reteach in there ... If it's at least shaky, it needs to start with a more intentional reteach." "Make them more
// step by step, like what we've been working on with the CER redos, with focus and fading." So, like the CER pages: every step asks
// for something (a tap on the picture or a typed answer with the choices shown), the part that matters is spotlighted and the rest
// dimmed, a right answer gets a ✓, and there's a Back button. Fading as in CER-SITE-DESIGN Round 4: each city starts with the
// guiding questions; after 2 cities in a row with no miss, the next one asks the whole question at once; a miss brings the
// guiding questions back ("Let's go step by step"). Parts run on fixed pictures (lpPic setups), so every tap has one right answer.
// A part is shown when the student missed a question from one of its lessons (ids = lesson ids, as in LP_QS).
// ⚠ Claude's draft wording (12/8), not yet reviewed by Adam.
const RT_TIMES = ["morning", "around noon", "afternoon"], RT_ALL = ["sunrise", "morning", "around noon", "afternoon", "sunset", "night"];
const RT_ALIAS = { noon: "around noon", "around 12": "around noon", "passed": "passed it", "already passed": "passed it", "already passed it": "passed it", "same": "the same", "different times": "different" };
const rtCity = (x, L) => x.cs.findIndex(c => c.letter === L);
const rtSay = cat => ({ noon: "around noon", sunrise: "sunrise", sunset: "sunset", night: "night", morning: "morning", afternoon: "afternoon" })[cat];
const rtAl = w => Math.atan2(w[1], w[0]) / rad;   // a point on the globe -> degrees from the middle of the day side (+ = past it)
const typedStep = o => Object.assign({ typed: { choices: o.choices, answer: o.answer, alias: Object.assign({}, RT_ALIAS, o.alias), no: o.no } }, o);
function rtGuided(L, find) {   // the guiding questions for one city (time of day on a latitude line)
  const x = tourCtx(), c = x.cs[rtCity(x, L)], noon = c.cat === "noon", past = c.al > 0, spot = x => citySpot(x, rtCity(x, L), 64);
  const steps = [];
  if (find) steps.push({ title: `City ${L}`, text: x => `Now one city at a time. Start with <b>city ${L}</b>.`, ask: x => `Tap city ${L}.`, spot: x => globeSpot(x.sc),
    tap: (x, p) => { const t = tappedCity(x, p); return !t ? "Tap a city's red dot." : t.letter === L ? true : `That's city ${t.letter}. Find city ${L}.`; } });
  steps.push(typedStep({ title: `City ${L}: the middle?`, text: x => `The middle of the day side is straight across from the Sun.`, spot,
    ask: x => `Is city ${L} at the middle of the day side?`, choices: ["yes", "no"], answer: noon ? "yes" : "no",
    no: (x, v) => v === "yes" ? `Look again. City ${L} isn't straight across from the Sun.` : `Look again. City ${L} is right on the middle, straight across from the Sun.` }));
  if (!noon) steps.push(typedStep({ title: `City ${L}: before or after?`, text: x => `Put your finger on the middle of the day side, then follow the purple arrow.`, spot: x => globeSpot(x.sc),
    ask: x => `Has city ${L} already passed the middle, or not yet?`, choices: ["passed it", "not yet"], answer: past ? "passed it" : "not yet",
    no: (x, v) => v === "passed it" ? `The arrow carries city ${L} <i>toward</i> the middle. It hasn't got there yet.` : `The arrow carries cities from the middle toward sunset. City ${L} has already gone past the middle.` }));
  steps.push(typedStep({ title: `City ${L}: the time of day`, text: x => noon ? `City ${L} is at the middle of the day side.` : past ? `City ${L} has already passed the middle.` : `City ${L} hasn't reached the middle yet.`, spot,
    ask: x => `So in city ${L}, it's...`, choices: RT_TIMES, answer: rtSay(c.cat), endItem: true,
    no: (x, v) => v === "around noon" ? `Around noon means <i>at</i> the middle. City ${L} isn't at the middle.` : noon ? `City ${L} is at the middle: not before it, not past it.` : past ? `City ${L} has already passed the middle.` : `City ${L} hasn't reached the middle yet.`,
    okMsg: x => noon ? `Yes. At the middle of the day side, it's around noon (11 AM–1 PM).` : past ? `Yes. Past the middle, heading toward sunset: afternoon.` : `Yes. Heading toward the middle, not there yet: morning.` }));
  steps[0].scene = Object.assign({ label: L }, RT_FACE_SCENE);   // Adam, 2026-12-09: "hide the city labels other than the one that is being asked about"
  return steps;
}
// The city questions are seen from the Sun's side: the middle of the day side faces you, the North Pole and the spin arrow on top
// (Adam, 2026-12-08, with a screenshot: "this would be a better forced perspective for this kind of question").
const RT_FACE_SCENE = { cam: [0, 25], cities: "all", line: true, arrow: true };
const rtCityItem = L => ({ expand: () => {
  tour.missed = false;
  if ((tour.clean || 0) < 2) return rtGuided(L, true);
  return [typedStep({ title: `City ${L}`, scene: Object.assign({ label: L }, RT_FACE_SCENE), text: x => `You've got the steps. Now the whole question at once.`, spot: x => citySpot(x, rtCity(x, L), 64),
    ask: x => `What time of day is it in city ${L}?`, choices: RT_ALL, answer: x => rtSay(x.cs[rtCity(x, L)].cat), endItem: true,
    onMiss: () => rtGuided(L, false), okMsg: x => `Yes!` })];
} });
function rtLon(al) { return () => { const pic = st.prob.view.pic; pic.lonLine = al;   // turn the same-longitude picture to a new time
  pic.cities.forEach(c => { c.al = al; c.cat = catOfAl(al); c.beam = c.cat !== "night"; }); }; }
// 43°N (Adam, 2026-12-09, 11:27: "shift the latitude slightly north", then 11:52: "slightly more south - we did emphasize that NYC
// has noon sun slightly higher than 45º"; 11:58: "At what latitude is it 45º at 11AM and 1PM?"): on the equinox, sin(height) =
// cos(lat) cos(15°) = sin 45° gives lat 42.9°. So at 43°N the Sun is 45° high at 11 and 1, the edges of the noon slice, and 47° at noon.
const RT_LAT = { kind: "lat", cam: [-60, 20], lat: 43, roses: "none", cities: [["D", 43, -90], ["A", 43, -50], ["E", 43, 0], ["B", 43, 25], ["G", 43, 60], ["C", 43, 90], ["F", 43, 180]] };
// ---- Target 4, part 1, as an animated walk-through (Adam, 2026-12-08 12:26) ----
// "continents on by default, and visibly pan the camera angle around to the most useful perspectives for step 2 and 3 without
// any labeled cities. Then, pop up some labeled cities, identify what they are, then animate the earth rotating. Then, removing
// the city labels but with the Earth still rotating, label the relative time of day with highlighted longitudinal slices (first
// night, then sunrise, then morning, then noon, then afternoon, then sunset). Then, put one city label back ON, and keep the Earth
// rotating, and identify the changing time of day for that city through 24 hours. And then last, pop all of the cities back on,
// and show how they are at different times simultaneously. Finally, highlight the angle of the incoming sunlight at each relative
// time of day, and tie it to the Sun-in-the-sky sim, with a visual pop out to show that that sim is on that spot on the earth,
// with a clear stamp connecting each time of day with the direction of the Sun."
// Each step still asks for something (a tap or a typed answer), as in the rest of the reteach. A step's scene: { cam, cities
// ("all" or letters), at: { letter: al }, line, arrow, zones, tags, pop, spin, popIn } applies to it and to the steps after it
// that have none. ⚠ Claude's draft wording (12/8), not yet reviewed by Adam.
const ZONES = {   // the time-of-day slices: degrees from the noon line, the practical's scale (catOfAl)
  night: { a: [98, 262], fill: "#1d2a44", op: 0.3, ink: "#1d2a44", name: "Night" },
  sunrise: { a: [-98, -82], fill: "#F28C28", op: 0.65, ink: "#B4570A", name: "Sunrise" },
  morning: { a: [-82, -15], fill: "#FFE066", op: 0.55, ink: "#7a5c00", name: "Morning" },
  noon: { a: [-15, 15], fill: "#FFB000", op: 0.65, ink: "#7a4a00", name: "Around noon" },
  afternoon: { a: [15, 82], fill: "#FF9F68", op: 0.5, ink: "#a8471c", name: "Afternoon" },
  sunset: { a: [82, 98], fill: "#9b59c9", op: 0.6, ink: "#6B2F90", name: "Sunset" } };
const RT_ZALL = ["night", "sunrise", "morning", "noon", "afternoon", "sunset"], RT_TOP = [-90, 70], RT_PAN_MS = 1500, RT_SIDE_E = 22;
const rtZoneCam = k => [(ZONES[k].a[0] + ZONES[k].a[1]) / 2, RT_SIDE_E];   // a slice in the middle of the picture, from the side, pole at the top
const wideSpot = x => ({ x: x.sc.cx, y: x.sc.cy, r: x.sc.R + 80 });   // the globe and the time-of-day tags just outside it
function zoneRing(a0, a1) {   // a slice between two meridians, pole to pole, as one ring of points no more than 2 degrees apart
  const vs = [], n = Math.ceil((a1 - a0) / 2);
  for (let la = -88; la <= 88; la += 2) vs.push(pos(la, a0));
  for (let k = 1; k < n; k++) vs.push(pos(88, a0 + (a1 - a0) * k / n));
  for (let la = 88; la >= -88; la -= 2) vs.push(pos(la, a1));
  for (let k = 1; k < n; k++) vs.push(pos(-88, a1 - (a1 - a0) * k / n));
  return vs;
}
function drawZones(svg, sc, names, quiet) {   // quiet: no slice labels (the cities' own tags or the sky's stamp say it)
  for (const k of names) { const Z = ZONES[k], d = ringPath(sc, zoneRing(Z.a[0], Z.a[1])); if (!d) continue;
    el("path", { d, fill: Z.fill, "fill-opacity": Z.op, stroke: Z.ink, "stroke-width": 2, "stroke-opacity": 0.8 }, svg); }
  if (!quiet) for (const k of names) { const Z = ZONES[k], mid = (Z.a[0] + Z.a[1]) / 2;   // the label: off the cities' latitude line (40°N), where it shows
    const hw = Z.name.length * 5.5 + 6, q = [20, 28, 12, 58, 70].map(la => sc.P(pos(la, mid)))
      .find(q => q.z > 0.18 && Math.abs(q.x - sc.cx) + hw < sc.R * Math.sqrt(Math.max(0, 1 - ((q.y - sc.cy) / sc.R) ** 2)) - 4);   // the whole label on the globe
    if (q) text(svg, q.x, q.y + 6, Z.name, Object.assign({ "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: Z.ink }, HALO)); }
}
function zoneTag(svg, sc, g, cat, label) {   // a city's time of day, just outside it (away from the North Pole, so tags spread out)
  const Z = Object.assign({}, ZONES[cat], label ? { name: label } : {}), np = sc.P([0, 0, 1]), u = Math.hypot(g.x - np.x, g.y - np.y) > 4 ? norm2([g.x - np.x, g.y - np.y]) : [0, 1];
  const b = bubbleAt(sc, g, false), past = (b[0] - g.x) * u[0] + (b[1] - g.y) * u[1] > 0;   // the city's letter is on that side: go past it
  const w = Z.name.length * 9 + 18, out = (past ? 46 : 16) + Math.abs(u[0]) * w / 2 + Math.abs(u[1]) * 14, x = g.x + u[0] * out, y = g.y + u[1] * out;
  el("rect", { x: x - w / 2, y: y - 14, width: w, height: 28, rx: 14, fill: "#fff", stroke: Z.ink, "stroke-width": 2.5 }, svg);
  text(svg, x, y + 6, Z.name, { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: Z.ink });
}
const inZone = (al, k, tol) => { const [a0, a1] = ZONES[k].a; return mod(al - a0 + tol, 360) <= a1 - a0 + 2 * tol; };
// The reteach's motion: the camera panning to a new view, Earth turning under fixed time-of-day slices, cities popping in.
// Zooming into a city's sky (Adam, 2026-12-08: "instead of having the sky view be a pop out, zoom in to the marked position on the
// earth and transform it into the skyview? Then zoom back out?"): pic.zk runs 0 (the globe) -> 1 (standing in the city, its sky).
// Adam, 2026-12-08: "zooming into the earth until the surface of the earth became the ground of the skyview sim, and the position
// of the sun in the whole earth view became the sun in the sky". So before zooming, the globe camera stands where the sky view's
// camera does (north of the city, 24° up, looking south): the ground around the city is then the same squashed oval as the sky's
// ground, east on the left, and the zoom lands one on the other. Between two times: "there was no zoom out, rotate, then zoom back
// in ... we've lost all context" -> zoom out, swing up over the North Pole and turn Earth to the new time, swing behind the
// city, zoom in. RT.seq runs those phases one after another.
// Adam, 2026-12-08: "animate the earth rotating rather than shifting point A along a track ... when zooming out, don't rotate the
// camera angle, leave it looking south. Just rotate the earth, then match perspectives and zoom back in" -> the continents and the
// grid turn with the city (RT.land = how far Earth has turned since the picture's own map), the camera stays behind the city
// while Earth turns, then swings to the city's new place and zooms in. "once in the zoomed in skyview, they should be able to click
// and drag to pan the camera" -> RT.sky = the sky's own camera while standing in the city; it swings back to facing south before
// any zoom out, so the sky's ground still lands on the globe's.
const RT = { pan: null, spin: false, h: 0, frame: 0, last: 0, pops: [], zoom: null, turn: null, seq: [], wait: 0, prev: null, land: 0, sky: { a: 0, e: 24 } };
function rtLand(v, off) { RT.land = off; v.pic.landShift = v.pic.land0 + off; v.sc.lon0 = v.pic.lonG0 + off; v.cur.lon0 = v.pic.lonG0 + off; }
const RT_ZOOM_MS = 1100, RT_SKY_E = 24, RT_SKY_F = 1.6;   // zoom time; the sky view's camera height; the sky's size when zoomed in
function rtSkyCam(lat, al) {   // the globe camera that matches the sky view at this city: north of it, RT_SKY_E up, looking south
  const E = RT_SKY_E * rad, n = northV(lat, al), u = pos(lat, al), C = n.map((x, i) => Math.cos(E) * x + Math.sin(E) * u[i]);
  return [Math.atan2(C[1], C[0]) / rad, Math.asin(C[2]) / rad];
}
// Zooming from any angle (Adam, 2026-12-08: "make it so that the zoom in/out works correctly from whatever camera angle the page is
// at ... allowing the students to explore and zoom in and out to connect together those two perspectives from any angle"): the
// globe camera and the sky camera are the same camera, written in the city's own east / north / up. Zooming in, the sky opens
// from wherever the globe was seen from; zooming out, the globe is seen from wherever the student was looking in the sky. The
// moves between two times still use the forced view (behind the city, facing south), as before.
const rtLocal = c => ({ U: pos(c.lat, c.al), E: eastV(c.lat, c.al), N: northV(c.lat, c.al) });
const rtW = (L, l) => [0, 1, 2].map(i => l[0] * L.E[i] + l[1] * L.N[i] + l[2] * L.U[i]);   // city-local -> world
function rtSkyFrom(cam, c) {   // globe camera -> the sky camera { a, e } that sees the city's ground the same way
  const L = rtLocal(c), x = dot(cam.C, L.E), y = dot(cam.C, L.N), z = dot(cam.C, L.U);
  return { a: Math.atan2(x, y) / rad, e: Math.asin(Math.max(-1, Math.min(1, z))) / rad };
}
function rtGlobeFrom(sky, c) {   // sky camera -> globe camera [a, e]
  const A = sky.a * rad, E = sky.e * rad, C = rtW(rtLocal(c), [Math.sin(A) * Math.cos(E), Math.cos(A) * Math.cos(E), Math.sin(E)]);
  return [Math.atan2(C[1], C[0]) / rad, Math.max(-89.5, Math.min(89.5, Math.asin(Math.max(-1, Math.min(1, C[2]))) / rad))];
}
function rtRoll(cam, c, sky) {   // degrees the globe picture turns so the city's horizon is level, as in the sky (globe: North Pole up)
  const Rw = rtW(rtLocal(c), camBasis(sky.a, sky.e).Rv);
  return Math.atan2(dot(Rw, cam.U), dot(Rw, cam.R)) / rad;
}
const RT_GEO = new Map();
function rtGeo(sky) {   // where the sky's ground sits in its box, for this sky camera (paintSky fits the dome to the box)
  const k = sky.a.toFixed(1) + "," + sky.e.toFixed(1); let g = RT_GEO.get(k);
  if (!g) { if (RT_GEO.size > 200) RT_GEO.clear(); g = {}; paintSky(el("svg", {}), { lat: 40, al: 0, letter: "A", cat: "noon" }, { basis: camBasis(sky.a, sky.e), title: "", sub: "", geo: g }); RT_GEO.set(k, g); }
  return g;
}
// Adam, 2026-12-09 12:18: "can the skyview be a synced sim, so the sun remains pointed at the zoomed out sun and the directions keep
// the correct orientation, regardless of the camera angle?" + "less perspective adjustment ... keep the same perspective across the
// two sims. There can still be some adjustment for edge cases." So the globe no longer turns to level the city's horizon: the sky
// opens turned to match the globe (RT.skyRot), up to RT_ROLL_MAX degrees; only the rest turns the globe (seen from over the pole a
// city's sky would be upside down). Dragging in the sky levels it again.
const RT_SKY_EMAX = 50,   // seen from higher than this over the city, its sky reads as a map: the globe tilts down first
  RT_ROLL_MAX = 40, rtRollCap = r => Math.max(-RT_ROLL_MAX, Math.min(RT_ROLL_MAX, r));
const RT_FACE = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
const rtEase = k => k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
function rtTick(now) {
  RT.frame = 0; const v = st.prob && st.prob.view; if (!v || !tour) return;
  const dt = Math.min(100, now - (RT.last || now));
  if (RT.pan) { const p = RT.pan, k = Math.min(1, (now - p.t0) / p.ms), e = rtEase(k);
    v.cur = rescene(v.sc, p.a0 + p.da * e, p.e0 + (p.e1 - p.e0) * e); if (k >= 1) RT.pan = null; }
  if (RT.spin) { RT.h = mod(RT.h + dt / 1000 * 24 / 30, 24); SPIN_H = RT.h; }   // one day in 30 seconds
  if (RT.free && RT.free.play) rtFreeSet(RT.free.off + dt / 1000 * 360 / FREE_DAY_S);   // free mode: the whole Earth turns, cities and all
  if (RT.zoom) { const z = RT.zoom, k0 = v.pic.zk || 0;   // waits for a pan to finish, then a moment more
    if (RT.pan) z.t0 = Math.max(z.t0, now + 400);
    else if (now >= z.t0) {
      if (!z.go) { z.go = true; const c = v.pic.pop && v.pic.cities.find(c => c.letter === v.pic.pop);   // the two cameras matched as the zoom starts
        if (c && z.to === 1 && k0 === 0) { const sk = rtSkyFrom(v.cur.cam, c);
          if ((sk.e < 8 || sk.e > RT_SKY_EMAX) && !z.fixed) { sk.e = Math.max(15, Math.min(RT_SKY_EMAX - 5, sk.e)); rtPanTo(rtGlobeFrom(sk, c), true, 700); z.fixed = true; z.go = false; z.t0 = now + 300; }   // too near the globe's edge (or straight above): turn just enough first
          // 2026-12-10 fix (students: "the zoom hangs; panning fixes it"): the turn aimed at exactly RT_SKY_EMAX and often landed at 50.00000000000001,
          // so it turned again (a no-op under 0.5°) forever. Now it aims 5° inside and turns at most once, then zooms regardless.
          else { RT.sky = sk; RT.skyRot = -rtRollCap(rtRoll(v.cur.cam, c, sk)); } }   // the sky turned to match the globe (up to RT_ROLL_MAX)
        if (c && z.to === 0 && k0 === 1) { const g = rtGlobeFrom(RT.sky, c); v.cur = rescene(v.sc, g[0], g[1]); } }
      if (z.go) { const dk = dt / RT_ZOOM_MS; v.pic.zk = z.to > k0 ? Math.min(z.to, k0 + dk) : Math.max(z.to, k0 - dk); if (v.pic.zk === z.to) RT.zoom = null; } } }
  if (RT.turn) { const T = RT.turn, k = Math.min(1, (now - T.t0) / T.ms), c = v.pic.cities.find(c => c.letter === T.L);   // Earth turns the city to its new time
    if (c) { c.al = T.a0 + (T.a1 - T.a0) * rtEase(k); c.cat = catOfAl(c.al); c.beam = c.cat !== "night"; rtLand(v, T.off0 + c.al - T.a0); }   // the whole Earth turns, not just the city
    if (c && (v.pic.zk || 0) >= 1) { const g = rtGlobeFrom(RT.sky, c); v.cur = rescene(v.sc, g[0], g[1]); }   // standing in the city (Target 8, sky first): the camera rides along
    if (k >= 1) { v.pic.zones = T.zones; RT.turn = null; } }
  if (!RT.pan && !RT.zoom && !RT.turn && RT.seq.length && now >= RT.wait) {   // the next phase
    const ph = RT.seq.shift();
    if (ph.zoom !== undefined) RT.zoom = { to: ph.zoom, t0: now + (ph.delay || 0) };
    if (ph.cam) rtPanTo(ph.cam, true, ph.ms);
    if (ph.turn) { if (!v.pic.stampKeep) v.pic.stamp = false; RT.turn = { L: ph.L, a0: ph.turn[0], a1: ph.turn[1], t0: now, ms: ph.ms, zones: ph.zones, off0: RT.land }; }
    if (ph.wait) RT.wait = now + ph.wait;
  }
  RT.last = now; render();
  if (RT.pan || RT.spin || RT.zoom || RT.turn || RT.seq.length || (RT.free && RT.free.play)) RT.frame = requestAnimationFrame(rtTick);
  rtZoomBtn();
}
function rtGo() { if (!RT.frame) { RT.last = 0; RT.frame = requestAnimationFrame(rtTick); } }
function rtStop() {
  const v = st.prob && st.prob.view, p = v && v.pic, c = p && p.pop && p.cities.find(c => c.letter === p.pop);   // where the zoomed city was, for the next step's move
  RT.prev = c ? { L: p.pop, al: c.al, zk: p.zk || 0, zones: (p.zones || []).slice(), stamp: p.stamp } : null;
  cancelAnimationFrame(RT.t9 || 0); RT.t9 = 0; RT.t9run = false;   // Target 9's moving Sun (t9Go)
  cancelAnimationFrame(RT.t5 || 0); RT.t5 = 0; RT.t5run = false;   // Target 5's arrows (t5Shoot)
  cancelAnimationFrame(RT.frame); RT.frame = 0; RT.pan = null; RT.spin = false; RT.zoom = null; RT.turn = null; RT.seq = []; RT.wait = 0; RT.pops.forEach(clearTimeout); RT.pops = []; RT.free = null;
}
function rtZoomOut(wait) { RT.zoom = { to: 0, t0: performance.now() + wait }; rtGo(); }
// The zoom button (Adam, 2026-12-08: "we should have a button to zoom in and zoom back out, so they can do it voluntarily and wrap
// their heads around the perspective shift"): on any step that stands in a city's sky, out to the globe and back in, as often as they
// like. Off during the automatic move between two times. Zooming in swings back behind the city first (they may have turned the globe).
const rtIsIn = p => RT.zoom && performance.now() >= RT.zoom.t0 ? RT.zoom.to === 1 : (p.zk || 0) > 0.5;
function rtZoomBtn() {
  const b = $("tourZoom"), p = tour && st.prob && st.prob.view && st.prob.view.pic, show = !!(p && p.pop);
  if (b.hidden !== !show) b.hidden = !show;
  const hint = !st.prob || !st.prob.view ? null : show && (p.zk || 0) > 0 ? "Drag to look around the sky." : "Drag the globe to turn it.";
  if (hint && $("draghint").textContent !== hint) $("draghint").textContent = hint;
  if (!show) return;
  const t = rtIsIn(p) ? "Zoom back out to the globe" : `Zoom in: stand in city ${p.pop}`, off = !!(RT.seq.length || RT.turn);
  if (b.textContent !== t) b.textContent = t;
  if (b.disabled !== off) b.disabled = off;
}
$("tourZoom").onclick = () => {
  const p = st.prob.view.pic, c = p.pop && p.cities.find(c => c.letter === p.pop); if (!c || RT.seq.length || RT.turn) return;
  RT.zoom = { to: rtIsIn(p) ? 0 : 1, t0: performance.now() };   // from wherever the camera is (rtTick matches the two cameras)
  rtGo(); rtZoomBtn();
};
const rtBusy = () => !!(RT.pan || RT.pops.length || RT.zoom || RT.turn || RT.seq.length);
$("svg").addEventListener("pointerdown", () => { RT.pan = null; });   // a student dragging the globe takes over from a pan
function rtPanTo(cam, quiet, ms) {   // ease the camera to [a, e]; quiet = the caller starts the motion
  const v = st.prob.view, c = v.cur.cam, da = mod(cam[0] - c.a + 180, 360) - 180;
  if (Math.abs(da) > 0.5 || Math.abs(cam[1] - c.e) > 0.5) RT.pan = { a0: c.a, da, e0: c.e, e1: cam[1], t0: performance.now(), ms: ms || RT_PAN_MS };
  if (!quiet) rtGo();
}
function rtSceneAt(i, full) {   // the scene for step i: its own, or the nearest one before it
  if (!tour || !st.prob || !st.prob.view) return;
  for (let j = i; j >= 0; j--) { const o = tour.steps[j].scene; if (o) return rtScene(o, full); }
}
function rtScene(o, full) {   // full = also start the motion (otherwise only the cities, so a step expanded now sees the right ones)
  const v = st.prob.view, pic = v.pic;
  if (!pic.all) { pic.all = pic.cities.map(c => Object.assign({}, c)); pic.lat0 = pic.latLine; pic.land0 = pic.landShift || 0; pic.lonG0 = v.sc.lon0; }
  const at = o.at || {}, list = (o.cities === "all" ? pic.all : pic.all.filter(c => (o.cities || []).includes(c.letter))).map(c => {
    const n = Object.assign({}, c); if (at[c.letter] !== undefined) n.al = at[c.letter];
    n.cat = catOfAl(n.al); n.beam = n.cat !== "night"; return n; });
  pic.cities = list;
  if (!full) return;
  Object.assign(pic, { latLine: o.line ? pic.lat0 : undefined, spin: !!o.arrow, zones: (o.zones || []).slice(), tags: !!o.tags, pop: o.pop || null, clock: !!o.clock, stamp: false, stampKeep: false, rose: o.rose || null, label: o.label || null, lonLine: o.lon });
  if (o.rose) { if (RT.comp0 === undefined) RT.comp0 = COMPASS_ON; COMPASS_ON = true; compassLabel(); }   // one city's compass, as on the practical's one-city stations
  else if (RT.comp0 !== undefined) { COMPASS_ON = RT.comp0; RT.comp0 = undefined; compassLabel(); }
  if (!o.pop) { pic.zk = 0; rtLand(v, 0); RT.sky = { a: 0, e: RT_SKY_E }; }
  else {   // a city's sky: from where the last step left the same city (zoomed in, at another time), or from the globe
    const c = pic.cities.find(c => c.letter === o.pop), P = RT.prev, a1 = c.al;
    const inP = P && P.L === o.pop && P.zk >= 1, moved = P && P.L === o.pop && Math.abs(mod(P.al - a1 + 180, 360) - 180) > 0.5;
    if (o.inSky) {   // Target 8, sky first: already standing in the city; Earth turns under the student without zooming out (rtTick keeps the camera on the city)
      if (!inP) { rtLand(v, 0); RT.sky = { a: 0, e: RT_SKY_E }; RT.skyRot = 0; }
      pic.zk = 1; RT.seq = [];
      if (inP && moved) { let d = mod(a1 - P.al, 360); if (d > 200) d -= 360;
        const zones = pic.zones; Object.assign(c, { al: P.al, cat: catOfAl(P.al), beam: catOfAl(P.al) !== "night" }); Object.assign(pic, { zones: P.zones, stamp: false });
        RT.seq = [{ wait: 200 }, { turn: [P.al, P.al + d], L: o.pop, ms: Math.max(1400, Math.abs(d) / 360 * 12000), zones }]; }
      const g = rtGlobeFrom(RT.sky, c); v.cur = rescene(v.sc, g[0], g[1]);
    } else if (o.out) { pic.zk = P && P.L === o.pop ? P.zk : 0; RT.seq = pic.zk > 0 ? [{ zoom: 0, delay: 700 }] : []; }   // zoom out to the globe (Target 8)
    else if (moved) {
      let d = mod(a1 - P.al, 360); if (d > 200) d -= 360;   // Earth turns forward, unless the student went Back
      const zones = pic.zones; Object.assign(c, { al: P.al, cat: catOfAl(P.al), beam: catOfAl(P.al) !== "night" });
      Object.assign(pic, { zones: P.zones, zk: P.zk, stamp: P.stamp });
      // Adam, 2026-12-09: "I changed my mind about returning to the forced perspective each time we rotate, just zoom out, rotate,
      // then zoom back in" -> no swing to the city's new place: the zoom back in starts from wherever the camera is (rtTick turns it
      // only if the city would be too near the globe's edge).
      RT.seq = [{ zoom: 0 }, { wait: 300 }, { turn: [P.al, P.al + d], L: o.pop, ms: Math.max(1400, Math.abs(d) / 360 * 12000), zones }, { wait: 250 }, { zoom: 1, delay: 250 }];   // the camera stays put while Earth turns
    } else { const same = P && P.L === o.pop; pic.zk = same ? P.zk : 0; if (!same) { rtLand(v, 0); RT.sky = { a: 0, e: RT_SKY_E }; } RT.seq = [{ zoom: 1, delay: 500 }]; }   // Adam, 2026-12-09 12:18: "less perspective adjustment ... keep the same perspective across the two sims": no swing behind the city; rtTick turns only if the city is near the globe's edge or right below the camera
  }
  if (o.popIn) { pic.cities = [];
    list.forEach((c, k) => RT.pops.push(setTimeout(() => { pic.cities.push(c); if (k === list.length - 1) RT.pops = []; if (!RT.frame) render(); }, 350 + 280 * k))); }
  if (o.cam && !o.pop) rtPanTo(o.cam, true);
  if (o.spin) { RT.spin = true; SPIN_H = RT.h; }
  if (RT.pan || RT.spin || RT.zoom || RT.seq.length) rtGo();
}
function rtOver(svg) {   // drawn over the spotlight's dimming: the zoom into a city's sky
  const v = tour && st.prob && st.prob.view; if (!v || !v.pic.pop) return;
  const sc = v.cur, pic = v.pic, c = pic.cities.find(c => c.letter === pic.pop); if (!c) return;
  const g = sc.P(pos(c.lat, c.al)); if (g.z <= 0.02) return;
  const cat = catOfAl(c.al), Z = ZONES[cat], d = cat === "night" ? null : sunDir8(c), e = rtEase(pic.zk || 0), sm = 26;
  const fr = RT.free && cat !== "night" ? sunNear(c) : null;   // free mode: in-between times too
  const sunSay = fr ? fr.say : d ? `the Sun is in the ${DIR_WORD[d]} (${d})` : "no Sun: it's below the horizon";
  // the city's patch of ground: a small circle on Earth around it (seen from behind the city, the same oval as the sky's ground)
  const up = pos(c.lat, c.al), E3 = eastV(c.lat, c.al), N3 = northV(c.lat, c.al), rho = sm / sc.R, ring = [];
  for (let i = 0; i <= 48; i++) { const t = 2 * Math.PI * i / 48, w = norm3(up.map((u, j) => u + rho * (Math.cos(t) * E3[j] + Math.sin(t) * N3[j]))), q = sc.P(w); ring.push(q.x.toFixed(1) + "," + q.y.toFixed(1)); }
  el("polyline", { points: ring.join(" "), fill: e > 0 ? "#efe6d8" : "none", "fill-opacity": Math.min(1, e * 2), stroke: "#7A5230", "stroke-width": e > 0 ? 2.5 / (1 + e * 6) : 3, "stroke-dasharray": e > 0 ? "none" : "6 4", "pointer-events": "none" }, svg);
  if (e <= 0) {   // zoomed out: the city's sky, small, standing on its patch of ground (Adam, 2026-12-09: "make the sky view appear on the
    // globe in the small dotted circle even when zoomed out"); level and facing as in the sky view, so it reads as the same sky
    {   // also while Earth turns between two times: the Sun moves in the little sky
      // Synced exactly: the sky seen from the globe's own camera, turned all the way to match. No RT_SKY_EMAX / RT_ROLL_MAX here
      // (those are for the big sky): with them the little Sun was up to ~130° off the globe's sunlight (Adam, 2026-12-09 12:31:
      // "some perspectives don't align"; from the top view, 60-80° off). Seen from below the city on the screen, it hangs upside down, as on a real ball.
      const sk = rtSkyFrom(sc.cam, c); sk.e = Math.max(2, Math.min(88, sk.e));   // only keeps the camera off straight up (camBasis has no 'facing' there)
      const geo = rtGeo(sk), q = 6 * sm / geo.f, rot = -rtRoll(sc.cam, c, sk), rg = el("g", { transform: `rotate(${rot.toFixed(2)} ${g.x.toFixed(1)} ${g.y.toFixed(1)})`, "pointer-events": "none" }, svg),
        mini = el("svg", { x: g.x - q * geo.cx, y: g.y - q * geo.cy, width: 440 * q, height: 300 * q, viewBox: "0 0 440 300", overflow: "visible" }, rg);
      paintSky(mini, Object.assign({}, c, { cat }), { basis: camBasis(sk.a, sk.e), title: "", sub: "", angle: false, quietNight: true });
      mini.firstChild.setAttribute("fill-opacity", 0);
    }
    if (pic.stamp === true) zoneTag(svg, sc, g, cat, `${Z.name} → ${fr ? fr.tag : d ? "Sun " + d : "no Sun"}`); return; }
  // Zooming: the globe picture scales up around the city until its patch of ground is the sky's ground, then the sky fades in on it
  const geo = rtGeo(RT.sky), skyRot = RT.skyRot || 0, roll = (rtRoll(sc.cam, c, RT.sky) + skyRot) * rtEase(Math.min(1, e / 0.45));   // the globe turns only by what the sky's own turn (skyRot) doesn't cover
  const F = RT_SKY_F, X0 = (W - 440 * F) / 2, Y0 = 8, G1 = { x: X0 + F * geo.cx, y: Y0 + F * geo.cy };   // the sky when zoomed all the way in
  const S1 = F * geo.f / sm, s = 1 + (S1 - 1) * e, C = { x: g.x + (G1.x - g.x) * e, y: g.y + (G1.y - g.y) * e };
  const world = el("g", { transform: `translate(${C.x} ${C.y}) rotate(${roll.toFixed(2)}) scale(${s}) translate(${-g.x} ${-g.y})` });
  while (svg.firstChild) world.appendChild(svg.firstChild);
  svg.appendChild(world);
  const grp = el("g", { class: "rtPop", "pointer-events": "none" }, svg), skyOp = Math.max(0, Math.min(1, (e - 0.45) / 0.45));
  el("rect", { x: 0, y: 0, width: W, height: H, fill: "#fff", "fill-opacity": 0.55 * e + 0.45 * skyOp }, grp);
  if (skyOp > 0) {   // the sky, at the same scale as the zoomed globe, its ground on the city's patch of ground
    const q = F * s / S1, rg = el("g", { transform: `rotate(${skyRot.toFixed(2)} ${C.x.toFixed(1)} ${C.y.toFixed(1)})` }, grp),
      inner = el("svg", { x: C.x - q * geo.cx, y: C.y - q * geo.cy, width: 440 * q, height: 300 * q, viewBox: "0 0 440 300", opacity: skyOp, overflow: "visible" }, rg);
    paintSky(inner, Object.assign({}, c, { cat }), { basis: camBasis(RT.sky.a, RT.sky.e), title: "", sub: "", label: c.letter, angle: true, quietNight: true });
    inner.firstChild.setAttribute("fill-opacity", 0);   // no box behind the sky: it sits on the faded globe
  }
  if (e < 0.97) return;
  text(grp, W / 2, Y0 + 30, `Standing in city ${c.letter}, facing ${RT_FACE[Math.round(mod(RT.sky.a + 180, 360) / 45) % 8]}`, Object.assign({ "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: "#222" }, HALO));
  if (pic.clock) text(grp, W / 2, Y0 + 60, `🕒 ${clockAt(12 + c.al / 15)} in city ${c.letter} · ${Z.name}`, Object.assign({ "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: Z.ink }, HALO));   // Adam, 2026-12-09: through the night "it's not clear that anything is changing"
  if (!pic.stamp) return;   // the stamp: "dir" = only where the Sun is; true = this time of day -> where the Sun is
  const both = pic.stamp === true, hgt = both ? 62 : 40, y0 = H - hgt - 8;
  const bw = Math.min(W - 20, Math.max(340, (sunSay.length + 2) * 9.6 + 34));   // wide enough for free mode's "between south and southwest"
  el("rect", { x: W / 2 - bw / 2, y: y0, width: bw, height: hgt, rx: 12, fill: "#fff", stroke: both ? Z.ink : "#222", "stroke-width": 3.5 }, grp);
  if (both) text(grp, W / 2, y0 + 25, Z.name, { "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: Z.ink });
  text(grp, W / 2, y0 + (both ? 51 : 27), both ? "→ " + sunSay : sunSay[0].toUpperCase() + sunSay.slice(1), { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "#222" });
}
const RT_SUN = [["sunrise", -88], ["morning", -40], ["noon", 0], ["afternoon", 40], ["sunset", 88], ["night", 180]];
const RT_SKYSAY = { sunrise: "City A has just rotated out of the night. The sunlight skims in almost flat, along the ground.",
  morning: "City A is rotating toward the middle of the day side. The Sun has climbed partway up the sky.",
  noon: "City A is at the middle of the day side, straight across from the Sun. The Sun is as high as it gets today: the light comes in most directly.",
  afternoon: "City A has passed the middle. The Sun is coming back down the sky.",
  sunset: "City A is at the edge, rotating into the night. The light skims in almost flat again.",
  night: "City A is on the night side, facing away from the Sun." };
const RT_DIRS = ["east", "southeast", "south", "southwest", "west", "not up"];
const RT_DIR_ALIAS = { e: "east", se: "southeast", s: "south", sw: "southwest", w: "west", "south east": "southeast", "south west": "southwest",
  none: "not up", "no sun": "not up", down: "not up", "below the horizon": "not up", "it s not up": "not up", "not out": "not up" };
const rtSunWord = (cat, al) => cat === "night" ? "not up" : DIR_WORD[sunDir8({ lat: RT_LAT.lat, al })];
function rtSkyStep([cat, al], k) {
  const ans = rtSunWord(cat, al);
  return typedStep({ title: `City A ${CAT_PHRASE[cat]}`, scene: { cam: RT_TOP, cities: ["A"], at: { A: al }, line: true, arrow: true, zones: [cat], pop: "A" },
    text: x => (k === 0 ? "Watch: we zoom in on city A until you're <b>standing there</b>. That's <b>city A's sky</b>, like the skies on this site, with the Sun's path across it. " : "") +
      RT_SKYSAY[cat] + (cat === "night" ? "" : " The number in the sky is how high the Sun is: the angle the sunlight comes in at."),
    ask: x => "Look at city A's sky. Where is the Sun?", choices: RT_DIRS, answer: ans, alias: RT_DIR_ALIAS, spot: x => globeSpot(x.sc),
    no: (x, v) => cat === "night" ? "City A is in the night. Is the Sun in its sky?" : v === "not up" ? "Look again: the Sun is in city A's sky." : "Follow the dashed line on the ground from the person toward the Sun. Which compass letter does it point to?",
    okMsg: x => { st.prob.view.pic.stamp = true; rtZoomOut(1800); render(); return `Yes. ${ZONES[cat].name}: ${cat === "night" ? "no Sun, it's below the horizon." : `the Sun is in the ${ans}.`} Now back out to the globe.`; } });
}
// ---- Time and Sun together, with the consistency check (Adam, 2026-12-08) ----
// On the practical only 29% of wrong time + Sun pairs described one Sun (U3-LAB-PRACTICAL-RESULTS § Do a student's wrong answers
// fit together?). Adam: "Students aren't placing themselves onto the globe, they're just looking at it and choosing directions."
// So a city's time is asked first and held (no right/wrong yet), then its Sun; the pair is judged together: both right, the two
// fit together (one Sun) but are wrong, or they don't fit. A miss zooms into the city's sky, asks the Sun, then the time from it.
// Each pair is logged (step "reteach", Picked = "time / Sun (kind)").
const RT_FIT = { sunrise: ["east"], morning: ["southeast", "east"], "around noon": ["south"], afternoon: ["southwest", "west"], sunset: ["west"], night: ["not up"] };
const RT_TIME_AT = { sunrise: "at sunrise", morning: "in the morning", "around noon": "around noon", afternoon: "in the afternoon", sunset: "at sunset", night: "at night" };
const rtWhere = d => d === "not up" ? "below the horizon" : `in the ${d}`, rtCap = s => s[0].toUpperCase() + s.slice(1);
const RT_PAIR_AT = { A: -40, B: 40 };   // morning (SE), afternoon (SW), and E around noon (S): each Sun right on a compass direction
function rtPairKey(L) { const c = st.prob.view.pic.cities.find(c => c.letter === L); return { t: rtSay(c.cat), d: rtSunWord(c.cat, c.al) }; }
// Adam, 2026-12-09: "center the perspective on the city in question, not on sunrise": above the city, the pole and the Sun's edge in view
const rtCityCam = L => { const c = RT_LAT.cities.find(c => c[0] === L); return [RT_PAIR_AT[L] !== undefined ? RT_PAIR_AT[L] : c[2], 55]; };
function rtPairItem(L) {
  return [
    typedStep({ title: `City ${L}: time and Sun (1 of 2)`, scene: { cam: rtCityCam(L), cities: "all", at: RT_PAIR_AT, line: true, arrow: true, rose: L }, spot: x => globeSpot(x.sc), hold: L,
      text: x => `Now both questions for one city, the way the practical asks them. Picture yourself standing in city ${L}. Its compass is on.`,
      ask: x => `What time of day is it in city ${L}?`, choices: RT_ALL }),
    typedStep({ title: `City ${L}: time and Sun (2 of 2)`, spot: x => globeSpot(x.sc), pair: L, text: x => `Same city, same moment.`,
      ask: x => `Where is the Sun in city ${L}'s sky?`, choices: RT_DIRS, alias: RT_DIR_ALIAS })
  ];
}
function rtPairHelp(L, k) {   // after a missed pair: stand in the city, find the Sun, then the time from the Sun
  return [
    typedStep({ title: `Stand in city ${L}`, scene: { cam: RT_TOP, cities: [L], at: RT_PAIR_AT, line: true, arrow: true, pop: L }, spot: x => globeSpot(x.sc),
      text: x => `Watch: we zoom in on city ${L} until you're standing there. Now you can see where the light comes <b>from</b>: the Sun in city ${L}'s sky.`,
      ask: x => `Where is the Sun in city ${L}'s sky?`, choices: RT_DIRS, answer: k.d, alias: RT_DIR_ALIAS,
      no: (x, v) => v === "not up" ? `Look again: the Sun is in city ${L}'s sky.` : "Follow the dashed line on the ground from the person toward the Sun. Which compass letter does it point to?",
      okMsg: x => { st.prob.view.pic.stamp = "dir"; render(); return `Yes: city ${L}'s Sun is ${rtWhere(k.d)}.`; } }),
    typedStep({ title: `City ${L}: so what time is it?`, setup: () => { st.prob.view.pic.stamp = "dir"; }, spot: x => globeSpot(x.sc),
      text: x => `City ${L}'s Sun is ${rtWhere(k.d)}. Each time of day has its own place for the Sun.`,
      ask: x => `So in city ${L}, it's...`, choices: RT_ALL, answer: k.t,
      no: (x, v) => `${rtCap(RT_TIME_AT[v])}, the Sun would be ${rtWhere(RT_FIT[v][0])}. City ${L}'s Sun is ${rtWhere(k.d)}.`,
      okMsg: x => { st.prob.view.pic.stamp = true; rtZoomOut(1800); render(); return `Yes. ${rtCap(RT_TIME_AT[k.t])}, the Sun is ${rtWhere(k.d)}. Back out to the globe: there's city ${L}.`; } })
  ];
}
function rtPairCheck(S, t, d) {   // -> [both right?, kind, message]
  const L = S.pair, k = rtPairKey(L), tr = t === k.t, dr = d === k.d, fits = RT_FIT[t].includes(d);
  if (tr && dr) return [true, "both right", `Both right, and they fit together: ${RT_TIME_AT[t]}, the Sun is ${rtWhere(d)}.`];
  const look = ` Let's stand in city ${L} and look.`;
  if (fits && tr) return [false, "fits, Sun a step off", `${rtCap(t)}: right, and a Sun ${rtWhere(d)} could go with ${t}. But city ${L}'s Sun isn't quite there.` + look];
  if (fits && dr) return [false, "fits, time a step off", `The Sun ${rtWhere(d)}: right, and ${t} could go with that. But look where city ${L} is on the globe.` + look];
  if (fits) return [false, "fits, both wrong", `Your two answers fit together: ${RT_TIME_AT[t]}, the Sun is ${rtWhere(d)}. That's the right link! But it isn't ${t} in city ${L}.` + look];
  if (dr) return [false, "Sun right, time wrong", `The Sun ${rtWhere(d)}: right. But ${t} doesn't go with a Sun ${rtWhere(d)}. Which time does?` + look];
  if (tr) return [false, "time right, Sun wrong", `${rtCap(t)}: right. But ${RT_TIME_AT[t]}, the Sun isn't ${rtWhere(d)}.` + look];
  return [false, "doesn't fit", `These two can't both be true: ${RT_TIME_AT[t]}, the Sun would be ${rtWhere(RT_FIT[t][0])}, not ${rtWhere(d)}.` + look];
}
function rtLogPair(L, t, d, kind, ok) {
  if (!ONLINE || !st.cx) return;
  Q.answers.push({ unit: TUNIT, word: `Reteach T${st.cx.k} time+Sun city ${L}`, step: "reteach", ok, hinted: false, idea: "", pick: `${t} / ${d} (${kind})`.slice(0, 80), at: Date.now() });
  store.set("u3pp-queue", Q); syncSoon();
}
function rtZoneStep(k, n) {
  const Z = ZONES[k], say = {
    night: ["Earth keeps rotating, but the times of day stay in the same places: the Sun sets them. Start with <b>night</b>.", "Tap where it's night.", "Night: the half of Earth facing away from the Sun."],
    sunrise: ["A city rides through the night, then crosses into the daylight. Follow the purple arrow.", "Tap the edge where cities come out of the night: <b>sunrise</b>.", "Sunrise: cities rotating out of the night and into the day."],
    morning: ["After sunrise, a city rotates toward the middle of the day side. It hasn't got there yet.", "Tap where it's <b>morning</b>.", "Morning: past sunrise, not at the middle yet."],
    noon: ["The middle of the day side is straight across from the Sun.", "Tap where it's <b>around noon</b>.", "Around noon: at the middle of the day side (11 AM–1 PM)."],
    afternoon: ["After the middle, a city keeps rotating toward the night.", "Tap where it's <b>afternoon</b>.", "Afternoon: past the middle, heading toward sunset."],
    sunset: ["One edge left.", "Tap the edge where cities leave the day and go into the night: <b>sunset</b>.", "Sunset: cities rotating out of the day and into the night. That's all six times of day."] }[k];
  // Camera: night starts from the view over the North Pole; each slice, once it appears, swings to the middle of the picture,
  // seen from the side, pole at the top (Adam, 2026-12-08: "The forced perspective when each slice appears would be better centered").
  // So the next slice is found from the last one's view, and the answer is never already in the middle.
  return { title: `Times of day: ${Z.name.toLowerCase()}`, scene: { cities: [], arrow: true, zones: RT_ZALL.slice(0, n), spin: true, cam: n === 0 ? RT_TOP : rtZoneCam(RT_ZALL[n - 1]) },
    text: x => say[0], ask: x => say[1], spot: x => globeSpot(x.sc),
    tap: (x, p) => { const w = unproject(x.sc, p[0], p[1]); if (!w) return "Tap on Earth.";
      const al = rtAl(w), edge = k === "sunrise" || k === "sunset";
      if (inZone(al, k, edge ? 10 : 3)) { const z = st.prob.view.pic.zones; if (!z.includes(k)) z.push(k); rtPanTo(rtZoneCam(k)); return true; }
      if (k === "sunrise" && inZone(al, "sunset", 10)) return "That's the edge where cities go <i>into</i> the night. Follow the arrow to the other edge.";
      if (k === "sunset" && inZone(al, "sunrise", 10)) return "That's the edge where cities come <i>out of</i> the night. Find the other edge.";
      if (edge) return "Tap right on the edge between the night and the day.";
      if (k === "morning" && al > 0 && al < 98) return "That part has already passed the middle. Morning is before the middle: between sunrise and the middle.";
      if (k === "afternoon" && al < 0 && al > -98) return "That part hasn't reached the middle yet. Afternoon is after the middle.";
      if (k === "noon") return "Around noon is the narrow slice straight across from the Sun.";
      return k === "night" ? "That part faces the Sun. Night is on the shaded half." : "That's night. Look on the day side."; },
    okMsg: x => say[2] };
}
function rtPart1() {
  const all = { cam: RT_TOP, cities: "all", line: true, arrow: true };
  return [
    Object.assign({}, STEP.sun, { scene: { cam: [-60, 20], cities: [] }, text: x => "Start with the Sun. Sunlight comes from that side of the picture." }),
    Object.assign({}, STEP.night, { scene: { cam: [-90, 4], cities: [] },
      text: x => "Here's Earth from the side. The half facing the Sun is in daylight. The shaded half faces away from the Sun: it's <b>night</b> there." }),
    { title: "The middle of the day side", scene: { cam: [-30, 12], cities: [] },
      text: x => "Now from closer to the Sun. The spot straight across from the Sun faces it head-on. That's the <b>middle of the day side</b>. A city there has the Sun as high as it gets that day: <b>around noon</b> (11 AM–1 PM).",
      ask: x => "Tap the middle of the day side.", spot: x => globeSpot(x.sc),
      tap: (x, p) => { const w = unproject(x.sc, p[0], p[1]); if (!w) return "Tap on Earth.";
        if (w[0] < 0) return "That's the night side. Tap the part of the day side straight across from the Sun.";
        return Math.abs(rtAl(w)) < 18 ? true : "Not quite. Find the part of the day side straight across from the Sun."; } },
    { title: "Cities", scene: Object.assign({ popIn: true }, all),
      text: x => "Here's Earth from above the North Pole. The red dots are <b>cities</b>. The letter next to each one is its name. They're all on the same latitude line (the dark line), a little farther north than New York City.",
      ask: x => "Tap city A.", spot: x => globeSpot(x.sc),
      tap: (x, p) => { const t = tappedCity(x, p); return !t ? "Tap a city's red dot or its letter." : t.letter === "A" ? true : `That's city ${t.letter}. Find city A.`; } },
    { title: "Earth rotates", scene: all, anim: { clock: hoursLabel, nyc: false }, spot: x => globeSpot(x.sc),
      text: x => "The Sun stays put. <b>Earth rotates</b> the way the purple arrow points, and carries every city around its latitude line: out of the night into the day (<b>sunrise</b>), across the day side, and into the night (<b>sunset</b>).",
      ask: x => "Press Play and watch one whole day. (You can also drag the slider.)", okMsg: x => "That's one whole day: Earth rotated all the way around once." },
    ...RT_ZALL.map((k, n) => rtZoneStep(k, n)),
    { title: "One city, one whole day", scene: Object.assign({}, all, { cities: ["A"], zones: RT_ZALL, tags: true }),
      anim: { clock: (x, h) => `${hoursLabel(x, h)} · city A: ${clockAt(12 + x.c.al / 15 + h)}`, nyc: false }, spot: wideSpot,
      text: x => "Now follow just <b>city A</b>. As Earth rotates, city A rides through every time of day: morning, around noon, afternoon, sunset, night, sunrise, and morning again. Its label changes as it goes.",
      ask: x => "Press Play and watch city A for one whole day.", okMsg: x => "City A went through all six times of day in one rotation." },
    typedStep({ title: "Every city at once", scene: Object.assign({ popIn: true }, all, { zones: RT_ZALL, tags: true }), spot: wideSpot,
      text: x => "Now all the cities at one moment. Earth carries them around together, but each one is in its own place, so each one has its own time of day <i>right now</i>.",
      ask: x => "At this moment, do all the cities have the same time of day?", choices: ["yes", "no"], answer: "no",
      no: x => "Look at the labels: city E is around noon while city F is in the night." }),
    { title: "Now without the labels", scene: all, spot: x => globeSpot(x.sc),
      text: x => "The slices and labels are gone. Find each city's time of day yourself, one city at a time. Start with the middle of the day side, straight across from the Sun.",
      ask: x => "Tap the middle of the day side.",
      tap: (x, p) => { const w = unproject(x.sc, p[0], p[1]); if (!w) return "Tap on Earth.";
        if (w[0] < 0) return "That's the night side. Tap the part of the day side straight across from the Sun.";
        return Math.abs(rtAl(w)) < 18 ? true : "Not quite. Find the part of the day side straight across from the Sun."; } },
    rtCityItem("B"), rtCityItem("A"), rtCityItem("E"), rtCityItem("G"),
    typedStep({ title: "Around noon or afternoon?", scene: RT_FACE_SCENE, last: true, text: x => "<b>Around noon</b> is its own time on the practical. <b>Afternoon</b> means the city has already passed the middle and is heading toward sunset (1–5 PM).",
      ask: x => "Around noon means the city is ___ the middle of the day side.", choices: ["at", "before", "past"], answer: "at", spot: x => globeSpot(x.sc),
      no: (x, v) => v === "past" ? "Past the middle is the afternoon." : "Before the middle is the morning." }),
  ];
}
// Targets 4 and 8 together (Adam, 2026-12-09: "anyone who needs T4 or T8 needs at least the part of the reteach that combines those
// two ideas together"): standing in city A at each time of day (zoom in, Sun, stamp, zoom out, Earth turns), the summary, then the
// time + Sun pairs. A student who needs both reteaches gets it once, at the end of Target 8's (cxParts). from = the first time to
// stand in (Target 8's sky-first part has just shown sunrise, so it starts at morning).
function rtShared(from) {
  from = from || 0;
  const all = { cam: RT_TOP, cities: "all", line: true, arrow: true };
  const pairs = ["A", "B", "E"].flatMap(rtPairItem); pairs[pairs.length - 1].last = true;
  return [
    ...RT_SUN.slice(from).map((s, i) => rtSkyStep(s, i + from)),
    typedStep({ title: "Time of day and the Sun", scene: Object.assign({}, all, { cities: ["A"], at: { A: 40 }, zones: RT_ZALL }),   // Adam, 2026-12-09: it showed A in the morning but asked about the afternoon spot: x => globeSpot(x.sc),
      text: x => "Each time of day has its own place for the Sun:<br>" + RT_SUN.map(([k, al]) => { const Z = ZONES[k], wd = rtSunWord(k, al);
        return `<span class="rtchip" style="border-color:${Z.ink};color:${Z.ink}">${Z.name} → ${wd === "not up" ? "no Sun" : wd}</span>`; }).join(" "),
      ask: x => "In the afternoon, the Sun is in the ___.", choices: RT_DIRS, answer: "southwest", alias: RT_DIR_ALIAS,
      no: x => "Afternoon: past the middle, so the Sun has moved on toward the west. Which chip says afternoon?" }),
    ...pairs
  ];
}
// Target 8's own part, sky first (Adam, 2026-12-09: "maybe this starts with the zoomed in sky view, identifying the direction at
// sunrise/morning/etc., and then returns to sunrise and zooms out, to show how that connects to the globe, naturally transitioning
// into the rotate, zoom in, zoom out, rotate, etc."). The student stands in city A from the first step; Earth turns under them
// without zooming out (scene.inSky), so the Sun moves across the sky. Then on through the night to sunrise, and out to the globe
// (scene.out). rtShared(1) follows: morning, zooming in and out as Earth turns.
const RT_T8SAY = { sunrise: "Earth has just rotated city A out of the night: it's <b>sunrise</b>.", morning: "Earth keeps rotating. Watch the Sun climb: it's <b>morning</b>.",
  noon: "Earth keeps rotating. The Sun is as high as it gets today: it's <b>around noon</b>.", afternoon: "Earth keeps rotating. The Sun is coming back down: it's <b>afternoon</b>.",
  sunset: "Earth keeps rotating. The Sun is about to go down: it's <b>sunset</b>." };
function rtT8Step([cat, al], n, again) {
  const ans = rtSunWord(cat, al);
  return typedStep({ title: again ? "Around again to sunrise" : `City A's sky: ${ZONES[cat].name.toLowerCase()}`,
    scene: { cam: RT_TOP, cities: ["A"], at: { A: al }, line: true, arrow: true, zones: [cat], pop: "A", inSky: true, clock: true },
    text: x => (n === 0 ? "You're <b>standing in city A</b>, looking across the ground. This is city A's sky. The Sun is where the light comes <b>from</b>. " : "") +
      (again ? "Earth keeps rotating: city A goes through the night and comes back around to <b>sunrise</b>." : RT_T8SAY[cat]),
    ask: x => n === 0 ? "Follow the dashed line on the ground from the person toward the Sun. Where is the Sun?" : again ? "Where is the Sun now?" : "Where is the Sun in city A's sky now?",
    choices: RT_DIRS, answer: ans, alias: RT_DIR_ALIAS, spot: x => globeSpot(x.sc),
    no: (x, v) => v === "not up" ? "Look again: the Sun is in city A's sky." : "Follow the dashed line on the ground from the person toward the Sun. Which compass letter does it point to?",
    okMsg: x => { st.prob.view.pic.stamp = true; render(); return `Yes. ${ZONES[cat].name}: the Sun is in the ${ans}.`; } });
}
function rtT8Open() {
  const times = RT_SUN.filter(([k]) => k !== "night");
  return [
    ...times.map((t, n) => rtT8Step(t, n)),
    rtT8Step(times[0], 1, true),
    typedStep({ title: "Zoom out: city A on the globe", scene: { cam: RT_TOP, cities: ["A"], at: { A: RT_SUN[0][1] }, line: true, arrow: true, zones: ["sunrise"], pop: "A", out: true },
      text: x => "Now zoom out from city A's sky to the whole Earth. The Sun low in city A's east is the same Sun that lights up the globe from the side.", spot: x => globeSpot(x.sc),
      ask: x => "At sunrise, where is city A on the globe?", choices: ["on the line between night and day, coming out of the night", "in the middle of the day side", "on the line between night and day, going into the night"],
      answer: "on the line between night and day, coming out of the night",
      no: (x, v) => /middle/.test(v) ? "Look where city A is: it isn't straight across from the Sun. It's right at the line between night and day." : "Follow the purple arrow: city A is coming <i>out of</i> the night, not going into it.",
      okMsg: x => "Yes. Next: Earth rotates, and at each new time we zoom back in to stand in city A." })
  ];
}
// The teacher run (?teach=1) of part 1, short (Adam, 2026-12-09: "it needs to be a bit more abbreviated, otherwise students will
// rightfully complain that they're doing the same thing we just did ... skip over most of the questions"): about 12 steps over the
// three parts, nothing to answer, each answer said in the text.
function rtTeach1() {
  const all = { cam: RT_TOP, cities: "all", line: true, arrow: true }, sky = (k, al, n) => ({ title: `Standing in city A: ${ZONES[k].name.toLowerCase()}`,
    scene: { cam: RT_TOP, cities: ["A"], at: { A: al }, line: true, arrow: true, zones: [k], pop: "A" }, setup: () => { Object.assign(st.prob.view.pic, { stamp: true, stampKeep: true }); }, spot: x => globeSpot(x.sc),   // the teacher run: the stamp stays on as Earth turns
    text: x => (n === 0 ? "Zoom in until you're <b>standing in city A</b>: the sky is seen from the same side as the globe was, so its Sun is on the same side too. " : "") + RT_SKYSAY[k] + ` <b>${ZONES[k].name}: the Sun is in the ${rtSunWord(k, al)}.</b>` });
  return [
    { title: "Day and night", scene: { cam: [-90, 4], cities: [] }, spot: x => globeSpot(x.sc),
      text: x => "Earth from the side. The half facing the Sun is in daylight. The shaded half faces away from the Sun: it's <b>night</b> there." },
    { title: "The middle of the day side", scene: { cam: [-40, 28], cities: [], zones: ["noon"], lon: 0 }, spot: x => globeSpot(x.sc),   // Adam, 2026-12-09 12:18: "less about the sun spot and more about the whole longitude where it's noon, and that should get highlighted"
      text: x => "The dark line is a <b>longitude line</b>, pole to pole, straight across from the Sun. Every place on it faces the Sun head-on at the same moment: it's the <b>middle of the day side</b>, and it's <b>around noon</b> all along it. The slice around it is noon's hour on either side: 11 AM to 1 PM." },
    { title: "Earth rotates", scene: Object.assign({ popIn: true }, all), anim: { clock: hoursLabel, nyc: false }, spot: x => globeSpot(x.sc),
      text: x => "The red dots are cities, all on one latitude line (a little farther north than New York City). The Sun stays put. <b>Earth rotates</b> the way the purple arrow points and carries every city around: out of the night into the day (<b>sunrise</b>), across the day side, and into the night (<b>sunset</b>). Press Play to watch one whole day." },
    ...RT_ZALL.map((k, n) => { const z = rtZoneStep(k, n);   // Adam, 2026-12-09 12:18: "make this a click through to populate the slices one at a time"
      return { title: z.title, scene: { cities: [], arrow: true, zones: RT_ZALL.slice(0, n + 1), spin: true, cam: rtZoneCam(k) }, spot: x => globeSpot(x.sc), text: x => z.text(x) + "<br><b>" + z.okMsg(x) + "</b>" }; }),
    { title: "Every city at once", scene: Object.assign({ popIn: true }, all, { zones: RT_ZALL, tags: true }), spot: wideSpot,
      text: x => "All the cities at one moment. Earth carries them around together, but each is in its own place, so each has its own time of day <i>right now</i>: city E is around noon while city F is in the night." },
    { title: "Time of day and the Sun", scene: Object.assign({}, all, { cam: rtSkyCam(RT_LAT.lat, -40), cities: ["A"], at: { A: -40 }, zones: RT_ZALL }),   // from behind city A: its sky opens facing south, nothing to adjust spot: x => globeSpot(x.sc),
      text: x => "Each time of day has its own place for the Sun:<br>" + RT_SUN.map(([k, al]) => { const Z = ZONES[k], wd = rtSunWord(k, al);
        return `<span class="rtchip" style="border-color:${Z.ink};color:${Z.ink}">${Z.name} → ${wd === "not up" ? "no Sun" : wd}</span>`; }).join(" ") + "<br>Let's stand in city A and see." },
    sky("morning", -40, 0), sky("noon", 0, 1), Object.assign(sky("afternoon", 40, 2), { last: true })
  ];
}
// ---------- Target 5's reteach (Adam, 2026-12-09) ----------
// Adam: "animate arrows that shoot out from the lettered city in each of the 8 directions (1 at a time) to show how the directions
// move around the globe"; "just the arrows and no compass practice and we'll see". Review (20:15): a city past the North Pole and
// "which way does N point in the picture" were confusing, and latitude/longitude have barely been taught; "the focus here should be
// more cities without a compass drawn on, and looking at a tilted globe, rather than one that's straight up and down". So: a globe
// that leans on its axle (23.5°, like a classroom globe), five lettered cities, no compasses. Each arrow keeps one compass heading
// across the globe (a rhumb line); each city asked about sits right on one of the other city's arrows. The arrows come first, then
// only after a wrong answer (fading). The practical's no-compass misses were mostly NW, SE, SW and S (12/9). Wording is Claude's draft.
const T5_LEN = 50, T5_MS = 800, T5_GAP = 250;   // each arrow: degrees of travel across the globe; ms to shoot out; pause before the next
function t5Path(c, head, len) {   // [lat, al] points from city c, keeping compass heading `head` (0 = N, 90 = E) for `len` degrees
  const t = head * rad, ds = 0.5, out = [[c.lat, c.al]]; let la = c.lat, al = c.al;
  for (let s = 0; s < (len || T5_LEN) - 1e-9; s += ds) {
    la += ds * Math.cos(t);
    if (la >= 89.5) { out.push([90, al]); break; }   // the North Pole: north can't go any farther
    al += ds * Math.sin(t) / Math.cos(la * rad); out.push([la, al]);
  }
  return out;
}
const T5_PIC = (() => {   // each city asked about is built on an arrow of the city it's asked from
  const at = (c, d, len) => { const p = t5Path(c, DIR8.indexOf(d) * 45, len), e = p[p.length - 1]; return { lat: +e[0].toFixed(2), al: +e[1].toFixed(2) }; };
  const A = { lat: 8, al: -40 }, B = at(A, "NW", 35), C = at(B, "S", 30), D = at(A, "NE", 40), E = at(D, "SE", 30);
  return { kind: "dir", cam: [-45, 20], tilt: 23.5, R: 240, roses: "none", axle: true,
    cities: [["A", A.lat, A.al], ["B", B.lat, B.al], ["C", C.lat, C.al], ["D", D.lat, D.al], ["E", E.lat, E.al]] };
})();
const T5_ITEMS = [["A", "B", "NW"], ["B", "C", "S"], ["D", "E", "SE"], ["D", "A", "SW"]];   // from, to, answer
function drawRays(svg, sc, pic) {   // pic.rays = { letter: how many of the 8 have shot out (a fraction = the one shooting now) }; pic.rayHi = directions to stand out
  const hi = pic.rayHi || [];
  for (const c of pic.cities) {
    const n = pic.rays[c.letter]; if (!n) continue;
    const city = sc.P(pos(c.lat, c.al));
    DIR8.forEach((d, i) => {
      const k = Math.min(1, n - i); if (k <= 0) return;
      const all = t5Path(c, i * 45), m = Math.max(2, Math.round(all.length * k)), pts = all.slice(0, m).map(([la, al]) => sc.P(pos(la, al)));
      const dim = hi.length && !hi.includes(d) && k >= 1, col = d === "N" ? "#d7263d" : "#1F3B57", end = pts[pts.length - 1], pre = pts[pts.length - 2];
      const g = el("g", { opacity: dim ? 0.3 : 1 }, svg), dd = curve(pts);
      el("path", { d: dd, fill: "none", stroke: "#fff", "stroke-width": hi.includes(d) ? 10 : 8, "stroke-linecap": "round" }, g);
      el("path", Object.assign({ d: dd, fill: "none", stroke: col, "stroke-width": hi.includes(d) ? 5.5 : 3.5, "stroke-linecap": "round" },
        end.z > 0.02 && pre.z > 0.02 ? { "marker-end": `url(#${d === "N" ? "ahN" : "ahRay"})` } : {}), g);
      const lp = all[Math.min(all.length - 1, 22)], q = sc.P(pos(lp[0], lp[1]));   // the label 11° along the arrow, just outside it
      if (m > 22 && q.z > 0.05) { const u = norm2([q.x - city.x, q.y - city.y]);
        text(g, q.x + u[0] * 15, q.y + u[1] * 15 + 6, d, Object.assign({ "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: col }, HALO)); }
    });
  }
}
function t5Set(o) {   // the arrows each city has, which stand out, and the camera back where the picture starts
  const v = st.prob.view, pic = v.pic;
  pic.axle = true; pic.rays = Object.assign({}, o.rays); pic.rayHi = o.hi || [];
  v.cur = rescene(v.sc, T5_PIC.cam[0], T5_PIC.cam[1]);
  render();
}
function t5Shoot(L) {   // city L's 8 arrows shoot out one at a time (the answer tiles wait: rtWatch)
  cancelAnimationFrame(RT.t5 || 0); RT.t5run = true; const p = st.prob, t0 = performance.now(), per = T5_MS + T5_GAP;
  const f = now => { RT.t5 = 0; if (!tour || st.prob !== p) { RT.t5run = false; return; }
    const el_ = now - t0, i = Math.floor(el_ / per), k = Math.min(1, (el_ - i * per) / T5_MS);
    p.view.pic.rays[L] = Math.min(8, i + k);
    if (p.view.pic.rays[L] >= 8) RT.t5run = false;
    render();
    if (RT.t5run) RT.t5 = requestAnimationFrame(f); };
  RT.t5 = requestAnimationFrame(f);
}
function rtT5() {
  const spot = x => globeSpot(x.sc);
  const item = ([X, Y, d], k) => typedStep({ title: `From city ${X}`, spot, last: k === T5_ITEMS.length - 1,
    setup: () => { t5Set({ rays: k === 0 ? { A: 8 } : {} }); if (k === 1) t5Shoot(X); },
    text: x => k === 0 ? "City B is on one of city A's arrows." : k === 1 ? `Now city ${X}'s arrows.`
      : `No arrows this time. Find the North Pole first: north is toward it. Then picture city ${X}'s arrows.`,
    ask: x => `From city ${X}, city ${Y} is to the ___.`, choices: DIR8, answer: d,
    no: (x, v) => { const pic = st.prob.view.pic;
      if (!pic.rays[X] && !RT.t5run) { t5Shoot(X); return `Watch city ${X}'s arrows. Which one goes through city ${Y}?`; }
      return `Find the arrow from city ${X} that goes through city ${Y}. The red one is N.`; },
    okMsg: x => { const pic = st.prob.view.pic; pic.rays = { [X]: 8 }; pic.rayHi = [d]; render();
      return `Yes. City ${Y} is on city ${X}'s ${d} arrow: ${DIR_WORD[d]}.`; } });
  return [
    { title: "A tilted globe", spot, setup: () => t5Set({ rays: {} }),
      text: x => "This globe leans on its axle, like a real classroom globe. So the top of the picture is <b>not</b> north. <b>North is toward the North Pole.</b>",
      ask: x => "Tap the North Pole.",
      tap: (x, p) => { const n = x.sc.P([0, 0, 1]); return Math.hypot(p[0] - n.x, p[1] - n.y) < 34 ? true : "Find the end of the axle with the North Pole label."; } },
    typedStep({ title: "City A's 8 directions", spot, setup: () => { t5Set({ rays: { A: 0 } }); t5Shoot("A"); },
      text: x => "Watch: from city A, an arrow shoots out in each of the 8 directions, one at a time. Each arrow keeps going the same direction across the globe. The red one is <b>north</b> (N).",
      ask: x => "City A's N arrow points toward ___.", choices: ["the North Pole", "the top of the picture"], answer: "the North Pole",
      no: x => "Follow the red N arrow. Does it go to the top of the picture, or to the North Pole?",
      okMsg: x => "Yes. North points toward the North Pole, even when the globe leans." })
  ].concat(T5_ITEMS.map(item));
}
const CX_RETEACH = {
  4: [
    { ids: [1, 2, 4, 5], tab: 4, title: "Time of day on a globe", pic: RT_LAT, land: true, steps: rtPart1, teach: rtTeach1 },
    { ids: [5], tab: 5, title: "Same longitude, same time", land: true, pic: { kind: "lon", cam: [45, 15], R: 235, lon: 0, roses: "none", cities: [["60°N", 60, 0], ["30°N", 30, 0], ["0°", 0, 0]] },
      teach: () => [
        { title: "The whole line moves together", setup: rtLon(0), spot: x => globeSpot(x.sc),
          text: x => "These three spots are on one <b>longitude line</b>, the dark line that runs to the North Pole. As Earth rotates, the whole line moves together, so all three spots have <b>the same time of day</b>.<br><br>Right now the line is at the middle of the day side, straight across from the Sun: it's <b>around noon</b> at 60°N, 30°N and 0°. At 60°N the light comes in more slanted, but the time of day is the same." },
        { title: "A few hours later", setup: rtLon(50), spot: x => globeSpot(x.sc), last: true,
          text: x => "Earth has rotated. The line has already <b>passed the middle</b>, heading toward sunset, so at all three spots it's <b>afternoon</b>." } ],
      steps: () => [
      { title: "The longitude line", setup: rtLon(0), text: x => "These three spots are on one <b>longitude line</b>, the dark line that runs to the North Pole.",
        ask: x => "Tap the dark longitude line.", spot: x => globeSpot(x.sc),
        tap: (x, p) => nearPts(lonPts(x.sc, x.pic.lonLine), p) < 16 ? true : "Tap right on the dark line that runs to the North Pole." },
      typedStep({ title: "The whole line moves together", setup: rtLon(0), text: x => "As Earth rotates, the whole line moves together.", spot: x => globeSpot(x.sc),
        ask: x => "So do the three spots have the same time of day, or different times?", choices: ["the same", "different"], answer: "the same",
        no: x => "The whole line moves together, so all three spots reach the middle at the same moment." }),
      typedStep({ title: "Where is the line?", setup: rtLon(0), text: x => "Find the middle of the day side, straight across from the Sun.", spot: x => globeSpot(x.sc),
        ask: x => "Is the line at the middle of the day side?", choices: ["yes", "no"], answer: "yes", no: x => "Look again: the line is straight across from the Sun." }),
      typedStep({ title: "So what time is it?", setup: rtLon(0), text: x => "The line is at the middle of the day side.", spot: x => globeSpot(x.sc),
        ask: x => "So at 60°N, 30°N and 0°, it's...", choices: RT_TIMES, answer: "around noon",
        no: (x, v) => `The line is <i>at</i> the middle, not ${v === "morning" ? "before" : "past"} it.`,
        okMsg: x => "Yes. Even at 60°N, where the light comes in slanted, it's around noon. The light is less direct there, but the time of day is the same." }),
      typedStep({ title: "A few hours later", setup: rtLon(50), text: x => "Earth has rotated. Look where the line is now.", spot: x => globeSpot(x.sc),
        ask: x => "Is the line at the middle of the day side?", choices: ["yes", "no"], answer: "no", no: x => "Look again: the middle is straight across from the Sun." }),
      typedStep({ title: "Before or after?", setup: rtLon(50), text: x => "Put your finger on the middle of the day side, then follow the purple arrow.", spot: x => globeSpot(x.sc),
        ask: x => "Has the line already passed the middle, or not yet?", choices: ["passed it", "not yet"], answer: "passed it",
        no: x => "The arrow carries the line from the middle toward sunset. It's already gone past the middle." }),
      typedStep({ title: "So what time is it?", setup: rtLon(50), text: x => "The line has passed the middle.", spot: x => globeSpot(x.sc), last: true,
        ask: x => "So at all three spots, it's...", choices: RT_TIMES, answer: "afternoon",
        no: (x, v) => v === "around noon" ? "Around noon means <i>at</i> the middle. The line has passed it." : "The line has already passed the middle." })
    ] },
    { ids: [2], tab: 2, title: "Who's next?", land: true, pic: { kind: "next", cam: [-90, 89.9], roses: "none", cities: [["A", 40, -140], ["B", 40, 160], ["C", 40, -30], ["D", 40, 55], ["E", 40, 20]] },
      teach: false,   // Adam, 2026-12-09 12:18: "I don't think we need the who's next in the teacher run" (the old short version, kept for ?go=rt4.3)
      teachShort: () => [
        { title: "Who sees sunrise next?", spot: x => globeSpot(x.sc),
          text: x => "Follow the purple arrow. Night cities are rotating toward the <b>sunrise</b> edge. <b>Next</b> means look <i>ahead</i> along the arrow: city <b>A</b> is the night city closest to the sunrise edge, so it sees sunrise next." },
        { title: "Who sees sunset next?", spot: x => globeSpot(x.sc), last: true,
          text: x => "Day cities are rotating toward the <b>sunset</b> edge. Look ahead along the arrow again: city <b>D</b> sees sunset next. City C hasn't even reached the middle yet." } ],
      steps: () => [
      typedStep({ title: "Night cities", text: x => "Follow the purple arrow. A city in the night is rotating toward one of the two edges.", spot: x => globeSpot(x.sc),
        ask: x => "A city in the night is rotating toward which edge?", choices: ["sunrise", "sunset"], answer: "sunrise", no: x => "Night cities are rotating toward the daylight." }),
      { title: "Who sees sunrise next?", text: x => "<b>Next</b> means look <i>ahead</i> along the arrow: which night city is closest to the sunrise edge, going the way it rotates?",
        ask: x => "Tap the night city that will see sunrise next.", spot: x => globeSpot(x.sc),
        tap: (x, p) => { const t = tappedCity(x, p); if (!t) return "Tap a city's red dot."; if (Math.cos(t.al * rad) > 0) return `City ${t.letter} is in the daylight. Find a night city.`;
          return t.letter === "A" ? true : `City ${t.letter} will see sunrise, but it has farther to go along the arrow.`; } },
      typedStep({ title: "Day cities", text: x => "Now the day side.", spot: x => globeSpot(x.sc),
        ask: x => "A city in the day is rotating toward which edge?", choices: ["sunrise", "sunset"], answer: "sunset", no: x => "Day cities are rotating toward the night." }),
      { title: "Who sees sunset next?", text: x => "Look ahead along the arrow again.",
        ask: x => "Tap the day city that will see sunset next.", spot: x => globeSpot(x.sc),
        tap: (x, p) => { const t = tappedCity(x, p); if (!t) return "Tap a city's red dot."; if (Math.cos(t.al * rad) < 0) return `City ${t.letter} is in the night. Find a day city.`;
          return t.letter === "D" ? true : t.letter === "C" ? "City C hasn't even reached the middle yet. It has a long way to go." : `City ${t.letter} has farther to go along the arrow.`; } },
      typedStep({ title: "Next or most recently?", text: x => "On the practical, some questions ask who's <b>next</b>.", spot: x => globeSpot(x.sc), last: true,
        ask: x => "<b>Next</b> means look ___ along the arrow.", choices: ["ahead", "behind"], answer: "ahead", no: x => "Next is still to come: it's in front, the way the arrow points." })
    ] },
    { ids: "shared", tab: 4, title: "Time of day and the Sun", pic: RT_LAT, land: true, steps: () => rtShared(0), teach: false }   // only if Target 8 doesn't need its reteach (cxParts)
  ],
  5: [   // Adam, 2026-12-09: "animate arrows that shoot out from the lettered city in each of the 8 directions (1 at a time)"; "just the arrows and no compass practice and we'll see"
    { ids: "all", tab: 0, title: "Directions on a globe", pic: T5_PIC, steps: () => rtT5() }
  ],
  8: [
    { ids: "all", tab: 4, title: "Where the Sun is", pic: RT_LAT, land: true, steps: () => rtT8Open().concat(rtShared(1)) }
  ],
  9: [   // only for the flashlight questions' lesson: the "which spot is most direct" questions were rarely missed (12/9)
    { ids: [3], tab: 3, title: "Flashlight angles and the time of day", pic: { kind: "t9", roses: "none" }, steps: () => rtT9() }
  ]
};
// ---------- Target 9's reteach (Adam, 2026-12-09) ----------
// The practical's misses on Target 9 were not about which flashlight is more direct (89-96% right) but about which time of day goes
// with a flashlight's angle: "In NYC, when is sunlight most like flashlight N?" was 23% and 34% right; 28 of 47 circled one time
// where two were right (U3-LAB-PRACTICAL-RESULTS § Wrong answers on T5 and T9). Adam: "more about not knowing which angles go with
// which time of day, or not selecting reciprocal times of day". Sky first: NYC's sky, a graph of the Sun's height through the day,
// and a flashlight beside NYC's Sun from the side. The Sun moves through the day (t9Go); each time it passes the flashlight's angle,
// that time is marked on the graph, so a height comes twice: once each side of noon. "Impossible in NYC" (90°) is left for seasons
// (Adam, 2026-12-09). Wording is Claude's draft.
function drawT9(svg, p) {
  defs(svg);
  const t = p.t9, h = t.h, deg = sunHeight(40.7, 0, h);
  const mini = el("svg", { x: 24, y: 18, width: 420, height: 286, viewBox: "0 0 440 300" }, svg);
  paintSky(mini, { lat: 40.7, al: (h - 12) * 15 }, { basis: camBasis(0, 24), decl: 0, marks: [6, 8, 10, 12, 14, 16, 18], title: "New York City's sky", sub: clockAt(h),
    label: "NYC", patch: true, angle: true, twin: t.twin });
  // the Sun's height through the day
  const gx = 78, gw = 360, gy = 548, gh = 190, X = hr => gx + (hr - 6) / 12 * gw, Y = d => gy - Math.max(0, d) / 60 * gh;
  text(svg, gx + gw / 2, gy - gh - 16, "How high NYC's Sun is, through the day", { "text-anchor": "middle", "font-size": 17, "font-weight": 700 });
  for (const d of [0, 15, 30, 45, 60]) { el("line", { x1: gx, y1: Y(d), x2: gx + gw, y2: Y(d), stroke: d ? "#e3e6ea" : "#567", "stroke-width": d ? 1 : 2.5 }, svg);
    text(svg, gx - 8, Y(d) + 5, d + "°", { "text-anchor": "end", "font-size": 14, fill: "#567" }); }
  for (const [hr, lab] of [[6, "6 AM"], [9, "9 AM"], [12, "noon"], [15, "3 PM"], [18, "6 PM"]]) {
    el("line", { x1: X(hr), y1: gy, x2: X(hr), y2: gy + 6, stroke: "#567", "stroke-width": 2 }, svg);
    text(svg, X(hr), gy + 22, lab, { "text-anchor": "middle", "font-size": 14, fill: "#567" }); }
  const pts = []; for (let hr = 6; hr <= 18.001; hr += 0.1) pts.push(X(hr).toFixed(1) + "," + Y(sunHeight(40.7, 0, hr)).toFixed(1));
  el("polyline", { points: pts.join(" "), fill: "none", stroke: "#E0A800", "stroke-width": 3.5 }, svg);
  if (t.a !== null && !t.noLine) { el("line", { x1: gx, y1: Y(t.a), x2: gx + gw, y2: Y(t.a), stroke: "#C46A12", "stroke-width": 2.5, "stroke-dasharray": "8 5" }, svg);
    text(svg, X(12), Y(t.a) + 20, `flashlight: ${t.a}°`, Object.assign({ "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: "#8A4B0F" }, HALO)); }
  t.found.forEach(f => { el("line", { x1: X(f), y1: Y(t.a), x2: X(f), y2: gy, stroke: "#8A4B0F", "stroke-width": 2, "stroke-dasharray": "4 3" }, svg);
    el("circle", { cx: X(f), cy: Y(t.a), r: 7, fill: "#fff", stroke: "#8A4B0F", "stroke-width": 3 }, svg);
    text(svg, X(f), gy - 8, clockAt(f), Object.assign({ "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: "#8A4B0F" }, HALO)); });
  if (deg > -1) el("circle", { cx: X(h), cy: Y(deg), r: 9, fill: "#FFD23F", stroke: "#E0A800", "stroke-width": 3 }, svg);
  // right: the flashlight from the side, over NYC's Sun from the side
  if (t.a !== null) flashSide(svg, t.a, 0, 20);
  sunSide(svg, Math.max(0, deg), t.a !== null ? 305 : 160, "NYC's Sun, from the side", clockAt(h));
}
function t9Set(o) { const t = st.prob.t9; Object.assign(t, { twin: undefined, a: null, found: [], noLine: false }, o); render(); }
function t9Go(to, then) {   // the Sun moves through the day to hour `to`, about 2 hours a second; each pass through the flashlight's angle is marked
  cancelAnimationFrame(RT.t9 || 0); RT.t9run = true; const p = st.prob; let last = 0;
  const f = now => { RT.t9 = 0; if (!tour || st.prob !== p) { RT.t9run = false; return; } const t = p.t9, dt = last ? Math.min(100, now - last) / 1000 : 0; last = now;
    const h0 = t.h; t.h = Math.min(to, t.h + dt * 2);
    if (t.a !== null) for (let k = 0; k < 2; k++) {   // the two times the Sun is at the flashlight's angle (the curve is symmetric about noon)
      const x = sunHeight(40.7, 0, 12) < t.a ? null : 12 + (k ? 1 : -1) * Math.acos(Math.sin(t.a * rad) / Math.cos(40.7 * rad)) / rad / 15;
      if (x !== null && h0 < x && t.h >= x && !t.found.some(y => Math.abs(y - x) < 0.01)) t.found.push(x); }
    if (t.h >= to) RT.t9run = false;
    render();
    if (t.h < to) RT.t9 = requestAnimationFrame(f); else if (then) then(); };
  RT.t9 = requestAnimationFrame(f);
}
const T9_TIMES = ["sunrise", "morning", "around noon", "afternoon", "sunset"];
function rtT9() {
  return [
    typedStep({ title: "New York City's sky", setup: () => { t9Set({ h: 6 }); t9Go(18); },
      text: x => "Watch one day in New York City (on the spring or fall equinox). The Sun comes up in the east, climbs, then comes back down in the west. The number in the sky is <b>how high the Sun is</b>: the angle its light comes in at. The graph draws that height through the day.",
      ask: x => "The Sun is highest ___.", choices: ["around sunrise", "around noon", "around sunset"], answer: "around noon",
      no: x => "Look at the graph: where is the curve highest?" }),
    typedStep({ title: "Up, then back down the same way", setup: () => t9Set({ h: 9, twin: 15 }),
      text: x => "The Sun climbs all morning, then comes back down <b>the same way</b> in the afternoon. At 9 AM it's 32° high. The second Sun in the sky is 3 PM.",
      ask: x => "At 3 PM, the Sun is ___.", choices: ["higher than 32°", "32° again", "lower than 32°"], answer: "32° again",
      no: x => "Find 3 PM on the graph. How high is the curve there, compared with 9 AM?" }),
    typedStep({ title: "A flashlight at 30°", setup: () => { t9Set({ h: 6, a: 30 }); t9Go(9.2); },
      text: x => "Here's a flashlight shining at <b>30°</b> (top right), like on the practical. When is NYC's sunlight most like it? Watch the Sun climb until it's 30° high, the same angle as the flashlight.",
      ask: x => "The Sun first gets to 30° in the ___.", choices: T9_TIMES, answer: "morning",
      no: x => "Read the clock under the sky, or the time marked on the graph." }),
    typedStep({ title: "Is that the only time?", setup: () => { t9Set({ h: 9.2, a: 30 }); st.prob.t9.found = [12 - Math.acos(Math.sin(30 * rad) / Math.cos(40.7 * rad)) / rad / 15]; render(); },
      text: x => "The Sun keeps climbing until noon, then comes back down. Follow the dashed 30° line on the graph.",
      ask: x => "Will the Sun be 30° high again today?", choices: ["yes, in the afternoon", "no, only once"], answer: "yes, in the afternoon",
      no: x => "The dashed line crosses the curve one more time. Follow it to the right.",
      okMsg: x => { t9Go(18); return "Yes. Watch: it's 30° again at about 3 PM, on its way back down."; } }),
    typedStep({ title: "Twice a day", setup: () => { t9Set({ h: 15, a: 30, twin: 9 }); const t = st.prob.t9, x = Math.acos(Math.sin(30 * rad) / Math.cos(40.7 * rad)) / rad / 15; t.found = [12 - x, 12 + x]; render(); },
      text: x => "Most heights come <b>twice</b> a day: once in the morning on the way up, and once in the afternoon on the way down. On the practical, the question says <b>circle one or two times</b>.",
      ask: x => "Sunlight is most like the 30° flashlight in the morning and in the ___.", choices: T9_TIMES, answer: "afternoon",
      no: x => "Look at the two marks on the graph. The second one is after noon." }),
    typedStep({ title: "A flashlight at 15°", setup: () => t9Set({ h: 6, a: 15 }),
      text: x => "Now the flashlight is lower, at <b>15°</b>. Look where the dashed 15° line crosses the Sun's curve on the graph.",
      ask: x => "How many times today is the Sun 15° high?", choices: ["once", "twice"], answer: "twice",
      no: x => "Count where the dashed line crosses the curve.",
      okMsg: x => { t9Go(18); return "Yes, twice. Watch: early in the morning (about 7 AM) and late in the afternoon (about 5 PM). On the practical: circle morning <i>and</i> afternoon."; } }),
    typedStep({ title: "A flashlight at 45°", setup: () => t9Set({ h: 12, a: 45, noLine: true }), last: true,   // Adam, 2026-12-09: "focus more on the similarity with the Sun at noon rather than showing when the Sun is actually at 45º"
      text: x => "Now a steep flashlight, at <b>45°</b> (top right). Compare it with NYC's Sun at noon (bottom right): about <b>49°</b>, the highest NYC's Sun gets that day.",
      ask: x => "Sunlight is most like the 45° flashlight ___.", choices: ["early in the morning", "around noon", "late in the afternoon"], answer: "around noon",
      no: x => "Compare the flashlight with NYC's Sun at noon. A low Sun comes early and late; 45° is steep, like the Sun at the top of the curve.",
      okMsg: x => "Yes. 45° is close to NYC's Sun at noon: the most direct sunlight NYC gets that day. On the practical, circle <b>around noon</b>." })
  ];
}
// ---------- Free mode (Adam, 2026-12-09) ----------
// "a 'free' mode, where students can just play with the sim" ... "a button to split out the sky view to a separate pane, so they
// can see both the globe and the sky view simultaneously". The Target 4 reteach's globe with nothing to answer and nothing saved:
// Earth turns (Play, one day in 30 s, or the slider), tap any city to stand in it, zoom into its sky and back out (from any
// angle, as in the reteach), the time-of-day slices and the cities' time labels on or off, the time -> Sun stamp, and the picked
// city's sky in its own pane beside the globe. A Home card, open to everyone. It runs as a one-step tour so the reteach's zoom,
// drag and stamp work unchanged; the whole Earth turns (cities, continents, grid) under the fixed slices, as in RT.turn.
const FREE_DAY_S = 30, FREE_SKY = { a: 0, e: 24 };
function rtFreeSet(off) {
  const v = st.prob.view, pic = v.pic; off = mod(off, 360); RT.free.off = off;
  pic.cities.forEach(c => { const b = pic.all.find(a => a.letter === c.letter); c.al = mod(b.al + off + 180, 360) - 180; c.cat = catOfAl(c.al); c.beam = c.cat !== "night"; });
  rtLand(v, off);
}
function rtFreeStep() {
  return { title: "Explore: Earth and the sky", free: true, last: true, scene: { cam: [-60, 20], cities: "all", line: true, arrow: true },
    text: x => "Just explore: nothing to answer. <b>Play</b> turns Earth. <b>Zoom in</b> to stand in city A. Turn off <b>One city</b> to pick another. Drag to turn the globe or the sky.",
    // Adam, 2026-12-09 13:08: "free mode should default to one city on"
    setup: () => { RT.free = { play: false, off: 0, zones: false, tags: false, stamp: false, split: !!(st.free && st.free.split), one: true, key: "" }; rtFreeCities(); rtFreeBtns(); } };
}
function rtFreeBtns() {
  const F = RT.free; if (!F) return;
  [["frZones", F.zones], ["frTags", F.tags], ["frStamp", F.stamp], ["frSplit", F.split], ["frOne", F.one]].forEach(([id, on]) => $(id).classList.toggle("on", on));
  $("frPlay").textContent = F.play ? "❚❚ Pause" : "▶ Play";
  const pic = st.prob.view.pic; pic.zones = F.zones ? RT_ZALL.slice() : []; pic.tags = F.tags; pic.stamp = F.stamp ? true : false;
  $("frSky").hidden = !F.split; F.key = "";
}
function rtFreePaint() {   // after every redraw: the clock line, the slider, and the sky beside the globe
  const F = RT.free; if (!F || !st.prob || !st.prob.view) return;
  const pic = st.prob.view.pic, c = pic.pop && pic.cities.find(c => c.letter === pic.pop);
  const say = c ? `City ${c.letter}: ${clockAt(12 + c.al / 15)} · ${ZONES[catOfAl(c.al)].name}` : "Tap a city on the globe to stand in it.";
  if ($("frClock").textContent !== say) $("frClock").textContent = say;
  const tv = String(Math.round(F.off / 15 / 0.05) * 0.05); if (document.activeElement !== $("frTime") && $("frTime").value !== tv) $("frTime").value = tv;
  if (!F.split) return;
  const key = c ? [c.letter, c.al.toFixed(1), FREE_SKY.a.toFixed(1), FREE_SKY.e.toFixed(1), F.stamp].join() : "none";
  if (key === F.key) return; F.key = key;
  const svg = $("frSkySvg");
  if (!c) { while (svg.firstChild) svg.removeChild(svg.firstChild); $("frStampTxt").innerHTML = "";
    text(svg, 220, 150, "Tap a city on the globe to see its sky here.", { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "#7A5230" }); return; }
  const cat = catOfAl(c.al), fr = cat === "night" ? null : sunNear(c);
  paintSky(svg, Object.assign({}, c, { cat }), { basis: camBasis(FREE_SKY.a, FREE_SKY.e), title: `City ${c.letter}, facing ${RT_FACE[Math.round(mod(FREE_SKY.a + 180, 360) / 45) % 8]}`, sub: "", angle: true });
  $("frStampTxt").innerHTML = F.stamp ? `<b style="color:${ZONES[cat].ink}">${ZONES[cat].name}</b> → ${fr ? fr.say : "no Sun: it's below the horizon"}` : "";
}
function rtFreeTap(p) {   // free mode: a tap on a city picks the city to stand in (not while standing in one)
  const pic = st.prob.view.pic; if ((pic.zk || 0) > 0 || RT.zoom || RT.seq.length) return;
  const t = tappedCity(tourCtx(), p); if (!t) return;
  pic.pop = t.letter; RT.free.key = ""; render(); rtZoomBtn();
}
$("frPlay").onclick = () => { const F = RT.free; if (!F) return; F.play = !F.play; rtFreeBtns(); if (F.play) rtGo(); };
$("frTime").oninput = () => { const F = RT.free; if (!F) return; F.play = false; rtFreeBtns(); rtFreeSet(parseFloat($("frTime").value) * 15); render(); };
[["frZones", "zones"], ["frTags", "tags"], ["frStamp", "stamp"], ["frSplit", "split"], ["frOne", "one"]].forEach(([id, k]) => {
  $(id).onclick = () => { const F = RT.free; if (!F) return; F[k] = !F[k]; if (k === "split" && st.free) st.free.split = F.split; if (k === "one") rtFreeCities(); rtFreeBtns(); render(); rtZoomBtn(); }; });
function rtFreeCities() {   // Adam, 2026-12-09: "a toggle for 1 city vs many": one city = the picked one (or A), already picked
  const F = RT.free, pic = st.prob.view.pic, keep = F.one ? (pic.pop || "A") : null;
  pic.cities = pic.all.filter(c => !keep || c.letter === keep).map(c => Object.assign({}, c));
  if (keep) pic.pop = keep;
  rtFreeSet(F.off);
}
dragSky($("frSkySvg"), FREE_SKY, () => { if (RT.free) { RT.free.key = ""; rtFreePaint(); } });
function rtSolo(kind) {   // free mode or a teacher run of the reteach: leave whatever was going on (continents restored by goHome)
  ppStop(); lookQuiet(); endTour(); rvScreenOff(); histReset(); st.review = false; st.lesson = null; st.more = false; st.drill = null; st.cx = null;
  if (!st.free) st.free = { land0: LAND_ON }; st.free.kind = kind;
  showView("lesson");
}
function rtPicStart(pic, tab, title, land) {   // a reteach picture with no question (as cxReteach)
  const p = lpPic(pic); Object.assign(p, { reteach: true, questions: [], tab: placeOf(tab), intro: title });
  COMPASS_ON = pic.roses !== "none"; compassLabel();
  if (land) { LAND_ON = true; landLabel(); }
  st.tab = p.tab; st.prob = p; st.qi = 0; setupPicture(); drawWhere();
  $("qtext").innerHTML = ""; $("choices").innerHTML = ""; $("ansRow").hidden = true; $("feedback").innerHTML = ""; $("next").hidden = true; $("check").hidden = true; $("sky").innerHTML = "";
}
// In the U3L10 slides (a frame, ?teach=1), Done on a last step and Back on a first step go to the next / previous slide, not Home
// (Adam, 2026-12-10: "when I click done on the end of the last step on a slide, it should bring me to the next slide").
const toSlides = d => { try { window.parent.postMessage({ clicker: d }, "*"); } catch (er) {} };
const teachDone = () => IN_FRAME && TEACH ? toSlides("next") : goHome();
// ?teach=1&tab=9&tour=only (U3L11 slides; Adam, 12/11: "the L9 review should stop at the practice questions, it's just running
// through the tutorial together"): the tutorial's last step says Done and goes back to the slides (or Home), not to the questions.
const TOUR_ONLY = TEACH && params.get("tour") === "only";
function freeStart() {
  rtSolo("free"); rtPicStart(RT_LAT, 4, "Explore: Earth and the sky", true);
  startTour({ steps: [rtFreeStep()], head: "Explore", next: "Done ✓", done: teachDone, end: true });
}
function teachRt(k, r, full, only) {   // ?teach=1: one part of a target's reteach, every step open; parts run on one after another
  // only (?only=1): this part alone, so the U3L10 slides can put free mode between part 1 and part 2 (Adam, 2026-12-10)
  const parts = CX_RETEACH[k] || [], P = parts[r]; if (!P) return teachDone();
  rtSolo("rt"); st.free.k = k; rtPicStart(P.pic, P.tab, P.title, P.land);
  const runs = j => full || parts[j].teach !== false, more = !only && r + 1 < parts.length && runs(r + 1), of = full ? parts.length : parts.filter((Q, j) => runs(j)).length;   // teach: false = left out of the teacher run
  startTour({ steps: P.teach && !full ? P.teach() : P.teachShort && !full ? P.teachShort() : P.steps(), head: `Reteach: ${P.title} (part ${r + 1} of ${Math.max(of, r + 1)})`, next: more ? "Next part →" : "Done ✓", end: !more,
    done: () => more ? teachRt(k, r + 1, full) : teachDone() });
}
// CER 1 on the site (Adam, 2026-12-10): its own page, /exec?page=cer (cer-practice.html in the vault). The class builds the night
// frame with Adam on the board (Round 12); each student rebuilds it, then builds Day their own way (One day dropped 12/11 12:59). Only on the school page (it saves through Code.gs).
function drawCerCard() {
  const box = $("cerCard"); if (!(ONLINE && CTX.url) || !(CTX.teacher || (CER && CER.open && !CER_OFF))) { box.hidden = true; return; }   // Round 12: not before the class's CER 1
  box.innerHTML = `<div class="hwTop"><h3>🧠 CER 1: Why is it warmer in the day than at night?</h3><a href="${CTX.url}?page=cer" target="_top">Open →</a></div>` +
    `<div>Your class builds the night frame together. Then you build your own <b>night</b> and <b>day</b> frames. Missed class? You'll start at the beginning.</div>`;
  box.hidden = false;
}
function drawFreeCard() {
  $("freeCard").innerHTML = `<div class="hwTop"><h3>🌍 Explore: Earth and the sky</h3><button id="freeGo">Open →</button></div>` +
    `<div>Turn Earth, stand in any city, and see where the Sun is in its sky. Nothing to answer.</div>` +
    (window.PhaseSim ? `<div class="hwTop"><h3>🧊 Explore: heating and cooling water</h3><button id="waterGo">Open →</button></div>` +
    `<div>Heat or cool water, from ice to water vapor and back. Watch the molecules, the thermometer, the energy bars and the graph. Nothing to answer.</div>` : "") +
    (window.FlameSim && U2_SHOW ? `<div class="hwTop"><h3>🔥 Explore: a gas flame</h3><button id="flameGo">Open →</button></div>` +
    `<div>Light a gas burner and zoom in on one molecule burning. Then find three ways to put the flame out. Nothing to answer.</div>` : "");
  $("freeGo").onclick = freeStart;
  if ($("waterGo")) $("waterGo").onclick = () => simViewOpen("water");
  if ($("flameGo")) $("flameGo").onclick = () => simViewOpen("flame");
}
// A sim, whole and open, over the page (the same sim as the practice pictures, in its explore layout). Done takes it off the
// page, which also stops it (a sim that isn't on the page doesn't run). Water (Unit 1, 12/16); the gas flame (Unit 2, 12/23).
const SIM_VIEWS = {
  water: { title: "🧊 Explore: heating and cooling water", make: host => window.PhaseSim(host, {}) },
  flame: { title: "🔥 Explore: a gas flame", make: host => window.FlameSim(host, {}) } };
const SIM_V = {};
function simViewOpen(k) {
  let v = SIM_V[k];
  if (!v) {
    v = SIM_V[k] = document.createElement("div"); v.className = "simView";
    v.innerHTML = `<div class="wvTop"><h2>${SIM_VIEWS[k].title}</h2><span>Nothing to answer</span><button class="svDone">Done ✓</button></div><div></div>`;
    document.body.appendChild(v); SIM_VIEWS[k].make(v.lastElementChild);
    v.querySelector(".svDone").onclick = () => v.remove();
  } else document.body.appendChild(v);
  v.scrollTop = 0;
}
function drawTeachCard() {
  const box = $("teachCard"); box.hidden = !TEACH; if (!TEACH) return;
  box.innerHTML = `<div class="hwTop"><h3>Teacher</h3></div><div>Every step is open: Next always works, answering is optional. The clicker works. <b>Note</b> on any step saves a note for Claude; <b>Copy notes</b> copies them all.</div>` +
    `<div>${(CX_RETEACH[4] || []).map((P, r) => `<button data-rt="${r}">Target 4 reteach, part ${r + 1}: ${P.title}</button>`).join("")}${[5, 8, 9].filter(k => CX_RETEACH[k]).map(k => `<button data-rtk="${k}">Target ${k} reteach (students' version)</button>`).join("")}<button data-free="1">🌍 Free mode</button></div>`;
  box.querySelector("[data-free]").onclick = freeStart;
  box.querySelectorAll("[data-rt]").forEach(b => { b.onclick = () => teachRt(4, +b.dataset.rt); });
  box.querySelectorAll("[data-rtk]").forEach(b => { b.onclick = () => teachRt(+b.dataset.rtk, 0, true); });
}
function startTour(cx) {   // cx: { steps, head, done } = a corrections reteach part, with its own steps and no skipping
  if (cx && !Array.isArray(cx.steps)) cx = null;
  if (!cx && !TOURS[idAt(st.tab)]) return;
  const run = lessonRun(); $("tourSkip").hidden = !!cx || (!!run && !run.tour && !lessonDone(T.met, st.tab));   // a first run of a lesson: the tutorial can't be skipped
  if (st.prob.angles) st.prob.flashFocus = st.prob.flashOnly = null;   // the tour's taps need both flashlights
  tour = { steps: cx ? cx.steps : TOURS[idAt(st.tab)], i: 0, events: [], cx: cx || null };
  document.body.classList.add("touring"); $("tour").hidden = false;
  tourStep();
}
function endTour(fresh) {   // fresh: finished the tour, so start the questions on a new picture
  if (!tour) return;
  stopSpeech(); rtStop(); resetSpin(); spinLand(false);
  if (RT.comp0 !== undefined) { COMPASS_ON = RT.comp0; RT.comp0 = undefined; compassLabel(); }
  tour = null; CAUSE_SHOW = null; TILT = null; closeHeat(); orbClose(); ORB_TOUR = null; if (st.prob && st.prob.view) st.prob.view.pic.hemiShade = null; $("orbBtn").hidden = !(st.prob && st.prob.orbit); orbBtnLabel(); document.body.classList.remove("touring"); $("tour").hidden = true; $("rvBox").hidden = true; rtZoomBtn();
  if (st.prob && st.prob.phase) st.prob.simAt = null;   // the water sim: start this question's step over, not the tutorial's
  if (st.prob && (st.prob.flame || st.prob.flameOut)) st.prob.simAt = null;   // the flame sim: the same
  U2_INSIDE = false;
  if (fresh === "cx" || (st.prob && st.prob.reteach)) return;   // a corrections reteach picture has no question to show
  if (fresh) { if (st.drill && st.prob.heat) drillNext(); else newPicture(); } else { showFocus(st.done); render(); }
}
function tourStep() {
  stopSpeech(); rtStop(); rtSceneAt(tour.i);
  while (tour.steps[tour.i].expand) { const E = tour.steps[tour.i]; tour.steps.splice(tour.i, 1, ...E.expand()); }   // a reteach item: guided or direct, decided now (fading)
  const S = tour.steps[tour.i];
  tour.ok = !S.tap && !S.check && !S.anim && !S.nycOpen && !S.slide && !S.typed; $("skylab").hidden = true; tour.moved = false; tour.t = null;
  tour.cam0 = st.prob.view ? st.prob.view.cur.cam : null;
  resetSpin(); $("tourCtl").hidden = !S.anim; spinLand(!!S.anim);
  CAUSE_SHOW = S.show || null; TILT = S.tilt || null;
  if (st.prob.heat) openHeat(Object.assign({}, S.show));
  if (st.prob.orbit) { if (S.sim) orbOpen(S.sim); else orbClose(); ORB_TOUR = S.orbShow || null; }   // Lesson 2: the sim, or the step's own picture
  if (st.prob.view && S.hemi !== undefined) st.prob.view.pic.hemiShade = S.hemi;   // Lesson 10: the shaded hemisphere
  rtSceneAt(tour.i, true);
  if (S.setup) S.setup();
  const x = tourCtx();
  $("tourCount").textContent = S.free ? (TEACH ? "Free mode" : "Explore · just play") : `${TEACH && st.free ? "Teacher run · " : ""}${tour.cx ? tour.cx.head : "How to read this picture"} · step ${tour.i + 1} of ${tour.steps.length}`;
  $("freeBox").hidden = !S.free; $("tourBack").hidden = !!S.free;
  $("tourTitle").textContent = S.title;
  $("tourText").innerHTML = S.text(x);
  $("tourAsk").innerHTML = S.ask ? S.ask(x) : "";
  $("tourMsg").className = ""; $("tourMsg").innerHTML = "";
  if (S.typed) {   // drag one of the choices into the answer box (Adam, 2026-12-09: dragging, not typing: no typos, a bit more
    // friction than a tap, and it builds toward dragging ideas in brain frames). Shuffled once per step. A ___ in the question is the box.
    const order = S.order || (S.order = shuffled(S.typed.choices)), A = $("tourAsk"), slot = `<span id="tourSlot" class="dslot" aria-label="Drop your answer here"></span>`;
    if (A.innerHTML.includes("___")) A.innerHTML = A.innerHTML.replace("___", slot); else A.insertAdjacentHTML("beforeend", " " + slot);
    A.insertAdjacentHTML("beforeend", `<span class="dbank"><span class="dhint">Drag one into the box:</span>${order.map(c => `<span class="dchip" data-v="${escH(c)}">${escH(c)}</span>`).join("")}</span>`);
    A.querySelectorAll(".dchip").forEach(ch => dragChip(ch, $("tourSlot"), v => tourTyped(v)));
    document.body.classList.remove("rtwatch"); rtWatchSync();
  }
  $("tourBack").disabled = tour.i === 0 && !(IN_FRAME && TEACH);
  $("tourNext").textContent = S.last ? (tour.cx ? tour.cx.next : TOUR_ONLY ? "Done ✓" : "Start the questions →") : "Next →";
  $("tourNext").disabled = !tour.ok && !TEACH;   // ?teach=1: every step open
  rvNoteSync(); render(); rtZoomBtn();
}
function tourDone(msg) {
  const S = tour.steps[tour.i];
  if (S.endItem && !S.counted) { S.counted = true; tour.clean = tour.missed ? 0 : (tour.clean || 0) + 1; }   // fading: items in a row with no miss
  tour.ok = true; $("tourNext").disabled = false;
  $("tourMsg").className = "ok"; $("tourMsg").innerHTML = "✓ " + (msg || "Yes!");
  $("tourNext").focus();
}
const shuffled = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const normT = v => String(v).toLowerCase().replace(/[^a-z0-9° ]/g, " ").replace(/\s+/g, " ").trim();
function near1(a, b) {   // one typo apart (a letter missing, extra or wrong)
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return e + (a.length - i) + (b.length - j) <= 1;
}
function matchTyped(v, choices, alias) {   // the choice the student typed, or null
  const t = normT(v); if (!t) return null;
  if (alias && alias[t]) return alias[t];
  return choices.find(c => normT(c) === t) || choices.find(c => normT(c).length >= 5 && near1(t, normT(c))) || null;
}
function dragChip(ch, slot, onDrop) {   // a choice tile: drag it (mouse or touch) and let go over the box to answer; a tap does nothing
  ch.onpointerdown = e => {
    if ((tour && tour.ok) || ch.classList.contains("off") || document.body.classList.contains("rtwatch")) return;
    e.preventDefault();
    const r = ch.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, g = ch.cloneNode(true);
    g.classList.add("ghost"); Object.assign(g.style, { left: r.left + "px", top: r.top + "px" }); document.body.appendChild(g); ch.classList.add("lift");
    const over = ev => { const b = slot.getBoundingClientRect(), m = 18; return ev.clientX > b.left - m && ev.clientX < b.right + m && ev.clientY > b.top - m && ev.clientY < b.bottom + m; };
    const mv = ev => { g.style.left = ev.clientX - dx + "px"; g.style.top = ev.clientY - dy + "px"; slot.classList.toggle("hot", over(ev)); };
    const up = ev => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      g.remove(); ch.classList.remove("lift"); slot.classList.remove("hot"); if (ev.type === "pointerup" && over(ev)) onDrop(ch.dataset.v); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
}
function tourTyped(c) {   // c = the choice dragged into the box
  const S = tour.steps[tour.i]; if (!S.typed || tour.ok || !c || !$("tourSlot")) return;
  const x = tourCtx(), ans = typeof S.typed.answer === "function" ? S.typed.answer(x) : S.typed.answer;
  const say = (cls, h) => { $("tourMsg").className = cls; $("tourMsg").innerHTML = h; };
  if (st.prob.view && st.prob.view.pic.pop && (RT.seq.length || RT.turn || (RT.zoom && RT.zoom.to === 1)))   // still on the way into the city's sky
    return say("no", `Watch first: wait until you're standing in city ${st.prob.view.pic.pop}.`);
  const slot = $("tourSlot"); slot.textContent = c; slot.className = "dslot";
  const freeze = cls => { slot.classList.add(cls || "set"); $("tourAsk").querySelectorAll(".dchip").forEach(b => b.classList.add("off")); };   // no green until it's judged right
  const lock = cls => { freeze(cls); tour.ok = true; $("tourNext").disabled = false; $("tourNext").focus(); };
  if (S.hold) { tour.pair = { L: S.hold, t: c }; lock("held"); return say("", `Your answer: <b>${c}</b>. Next, the Sun. Then you'll see if both are right.`); }   // judged with the Sun, next step
  if (S.pair) {
    if (!tour.pair || tour.pair.L !== S.pair) return say("no", "Go back one step and answer the time of day first.");
    const t = tour.pair.t, [both, kind, msg] = rtPairCheck(S, t, c);
    rtLogPair(S.pair, t, c, kind, both); lock(both ? "set" : "no");
    if (both) return tourDone(msg);
    tour.missed = true; tour.clean = 0;
    if (!S.helped) { S.helped = true; const hs = rtPairHelp(S.pair, rtPairKey(S.pair));
      if (S.last) { S.last = false; hs[hs.length - 1].last = true; $("tourNext").textContent = "Next →"; }
      tour.steps.splice(tour.i + 1, 0, ...hs); }
    return say("no", msg);
  }
  if (c === ans) { freeze(); return tourDone(S.okMsg ? S.okMsg(x) : null); }
  tour.missed = true;
  if (S.onMiss) {   // a direct question missed: the guided steps come back (CER-SITE-DESIGN, Round 4 fading)
    tour.steps.splice(tour.i + 1, 0, ...S.onMiss()); S.onMiss = null; tour.clean = 0;
    slot.classList.add("no"); $("tourAsk").querySelectorAll(".dchip").forEach(b => b.classList.add("off")); tour.ok = true; $("tourNext").disabled = false;
    return say("no", `Not quite. Let's go step by step.`);
  }
  slot.classList.add("no");
  say("no", (S.typed.no && S.typed.no(x, c)) || "Not quite. Try again.");
}
function tourPaint(svg) {   // runs after every redraw: dim all but the spotlight; check drag steps
  const S = tour.steps[tour.i], x = tourCtx();
  if (S.check && !tour.ok && tour.moved && S.check(x)) tourDone(S.okMsg && S.okMsg(x));
  if (S.anim) spinPaint(svg, S);
  if (S.free) rtFreePaint();
  const sp = S.spot && S.spot(x);
  if (!sp) return rtOver(svg);
  const id = "tourHole", m = el("mask", { id }, el("defs", {}, svg));
  el("rect", { x: 0, y: 0, width: W, height: H, fill: "#fff" }, m);
  const shape = (parent, a) => sp.w ? el("rect", Object.assign({ x: sp.x, y: sp.y, width: sp.w, height: sp.h, rx: 14 }, a), parent)
    : el("circle", Object.assign({ cx: sp.x, cy: sp.y, r: sp.r }, a), parent);   // a circle, or a rectangle when w/h are given
  shape(m, { fill: "#000" });
  el("rect", { x: 0, y: 0, width: W, height: H, fill: "#fff", "fill-opacity": 0.6, mask: `url(#${id})`, "pointer-events": "none" }, svg);
  shape(svg, { fill: "none", stroke: "#1F8A9E", "stroke-width": 4, "stroke-dasharray": "10 6", "pointer-events": "none" });
  rtOver(svg);
}
// Taps on the picture (a press that doesn't move); presses that move are drags and turn the globe.
{ let down = null;
  $("svg").addEventListener("pointerdown", ev => { down = [ev.clientX, ev.clientY]; });
  $("svg").addEventListener("pointermove", ev => { if (tour && down && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 8) tour.moved = true; });
  $("svg").addEventListener("pointerup", ev => {
    if (!tour || !down) return;
    const moved = Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 8; down = null;
    const S = tour.steps[tour.i];
    if (S.free) { if (!moved) { const pt = $("svg").createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const q = pt.matrixTransform($("svg").getScreenCTM().inverse()); rtFreeTap([q.x, q.y]); } return; }
    if (moved || !S.tap || tour.ok) return;
    const pt = $("svg").createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    const q = pt.matrixTransform($("svg").getScreenCTM().inverse()), r = S.tap(tourCtx(), [q.x, q.y]);
    if (r === true) tourDone(S.okMsg && S.okMsg(tourCtx())); else { tour.missed = true; $("tourMsg").className = "no"; $("tourMsg").innerHTML = r; }
  });
}
$("tourBtn").onclick = () => startTour();   // not startTour itself: the click event would be taken for a reteach part (12/8 bug, found 12/9)
$("tourSkip").onclick = () => { lessonTourDone(); endTour(!!st.prob.heat && !st.done); };   // Sunlight adds heat: its explorer could show an open question's answer, so a new picture
$("tourBack").onclick = () => { if (tour.i > 0) { tour.i--; tourStep(); } else if (IN_FRAME && TEACH) toSlides("back"); };   // the first step in the slides: the previous slide
// A slide clicker works here as in the lesson files (Adam, 2026-12-08: "I thought a slide clicker was supposed to work with these htmls?"):
// PageDown / → / Space = Next, PageUp / ← = Back. In a text box only PageDown/PageUp count (arrows and Space are for typing).
// A step that still needs an answer doesn't move on: the clicker says so, or plays the day on a Play step.
document.addEventListener("keydown", e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  const fwd = e.key === "PageDown" || (!typing && (e.key === "ArrowRight" || (e.key === " " && e.target.tagName !== "BUTTON")));
  const back = e.key === "PageUp" || (!typing && e.key === "ArrowLeft");
  if (!fwd && !back) return;
  if (IN_FRAME && TEACH && (!tour || $("tour").hidden || (back && tour.i === 0) || (fwd && tour.cx && tour.cx.end && tour.steps[tour.i].last && (tour.ok || TEACH)))) {   // the slides take the clicker back
    e.preventDefault(); try { window.parent.postMessage({ clicker: fwd ? "next" : "back" }, "*"); } catch (er) {} return; }
  if (tour && !$("tour").hidden && tour.steps[tour.i].free) return;   // free mode: the arrow keys don't leave it (Done does)
  if (tour && !$("tour").hidden) { e.preventDefault();
    if (back) { if (!$("tourBack").disabled) $("tourBack").click(); return; }
    if (!$("tourNext").disabled) { $("tourNext").click(); return; }
    const S = tour.steps[tour.i];
    if (S.anim) { $("tourPlay").click(); return; }
    $("tourMsg").className = "no"; $("tourMsg").innerHTML = S.typed ? "Drag an answer into the box first. Then the clicker moves on." : "Tap the picture first. Then the clicker moves on.";
    return; }
  if (fwd && !$("next").hidden) { e.preventDefault(); $("next").click(); }
});
$("tourNext").onclick = () => { if (!tour.ok && !TEACH) return;
  if (tour.steps[tour.i].last && tour.cx) { const then = tour.cx.done || cxNext; endTour("cx"); then(); return; }
  if (tour.steps[tour.i].last && TOUR_ONLY) { endTour(); teachDone(); return; }   // the slides' run-through stops before the questions
  if (tour.steps[tour.i].last) { lessonTourDone(); endTour(true); } else { tour.i++; tourStep(); } };
// ---------- review notes (Adam, 2026-12-09: "a notes function ... like on the presentations") ----------
// On an offline copy or with ?teach=1 (never on the students' page): a Note on any tutorial or reteach step, saved on this
// computer, and Copy notes = every note as plain text to paste to Claude, as in the lesson files.
const RVN_KEY = "u3pp-review-notes-v1";
let RVN = {}; try { const v = JSON.parse(localStorage.getItem(RVN_KEY)); if (v && typeof v === "object") RVN = v; } catch (e) {}
const rvnSave = () => { try { localStorage.setItem(RVN_KEY, JSON.stringify(RVN)); } catch (e) {} };
// Adam, 2026-12-09 12:28: "once I was in questions I couldn't add a note" -> a Note on a question too (in its own bar, bottom left).
function rvnCtx() {   // the step or question a note is about: { id, where, short, said }, or null
  const lab = TABS[st.tab] ? TABS[st.tab].label : "?";
  if (tour && !$("tour").hidden && tour.steps[tour.i]) { const S = tour.steps[tour.i];
    return { id: (tour.cx ? tour.cx.head : "Tutorial: " + lab) + " | " + S.title, where: `${tour.cx ? tour.cx.head : "Tutorial"} · step ${tour.i + 1} of ${tour.steps.length}: ${S.title}`,
      short: ` step ${tour.i + 1}: ${S.title}`, said: () => ($("tourText").innerText + " " + $("tourAsk").innerText) }; }
  const q = st.view === "lesson" && st.prob && st.prob.questions && st.prob.questions[st.qi]; if (!q) return null;
  const qt = plainText($("qtext").innerHTML).replace(/\s+/g, " ");
  return { id: `Questions: ${lab} | ${qt.slice(0, 90)}`, where: `Questions: ${lab} · question ${st.qi + 1} of ${st.prob.questions.length}`, short: ` question ${st.qi + 1}`,
    said: () => qt + " CHOICES: " + [...$("choices").querySelectorAll("button")].map(b => b.innerText.replace(/\s+/g, " ")).join(" / ") };
}
function rvnId() { const c = rvnCtx(); return c ? c.id : null; }
let RV_LAST = null;
function rvNoteSync() {
  const c = RV_NOTES ? rvnCtx() : null; $("rvBar").hidden = !c; if (!c) { $("rvBox").hidden = true; RV_LAST = null; return; }
  const n = Object.keys(RVN).length; $("rvCount").textContent = n ? `(${n})` : "";
  const has = !!RVN[c.id];
  $("rvNote").classList.toggle("has", has); $("rvNote").textContent = has ? "Note •" : "Note";
  if (c.id === RV_LAST) return; RV_LAST = c.id;   // a new step or question: its own note in the box (not while typing in the same one)
  $("rvWhere").textContent = c.short; $("rvText").value = has ? RVN[c.id].text : "";
}
$("rvNote").onclick = () => { const b = $("rvBox"); b.hidden = !b.hidden; $("rvNote").classList.toggle("on", !b.hidden); if (!b.hidden) { rvNoteSync(); $("rvText").focus(); } };
$("rvClose").onclick = () => { $("rvBox").hidden = true; $("rvNote").classList.remove("on"); };
$("rvText").addEventListener("input", () => {
  const c = rvnCtx(); if (!c) return; const id = c.id, v = $("rvText").value;
  if (v.trim()) RVN[id] = { where: c.where, said: c.said().replace(/\s+/g, " ").trim().slice(0, 400), text: v, at: Date.now() };
  else delete RVN[id];
  rvnSave(); rvNoteSync();
});
function rvnReport() {
  const ids = Object.keys(RVN).sort((a, b) => RVN[a].at - RVN[b].at);
  const L = [`U3 practice site (U3-Practical-Practice.html): review notes, copied ${new Date().toLocaleString()}`, ""];
  ids.forEach(id => { const n = RVN[id]; L.push(`## ${n.where}   [id: ${id}]`, `STEP SAYS: ${n.said}`, `NOTE: ${n.text}`, ""); });
  if (!ids.length) L.push("(No notes yet.)");
  return L.join("\n");
}
$("rvCopy").onclick = () => {
  const t = rvnReport(); $("rvAll").value = t; $("rvMsg").textContent = ""; $("rvDlg").showModal();
  try { navigator.clipboard.writeText(t).then(() => { $("rvMsg").textContent = "Copied. Paste it to Claude."; }, () => {}); } catch (e) {}
};
$("rvCopyBtn").onclick = () => { $("rvAll").select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
  $("rvMsg").textContent = ok ? "Copied. Paste it to Claude." : "Select the text and press Cmd+C."; };
$("rvDlgClose").onclick = () => $("rvDlg").close();
$("rvClear").onclick = () => { if (!confirm("Delete all review notes saved on this computer?")) return; RVN = {}; rvnSave(); $("rvDlg").close(); rvNoteSync(); };
// ---------- read aloud ----------
// Speaker buttons use the browser's own text-to-speech (built into Chrome and Chromebooks; nothing to load).
// They read the intro, the question with its choices, the hint or explanation, and each tutorial step (Adam, 2026-11-24).
// The pictures are not read. Tap again to stop.
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>' +
  '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function spoken(t) {   // say symbols and short forms the way a person would read them out
  return t.replace(/[✓→←]/g, " ").replace(/° sign/g, "degree sign").replace(/(^|[^\d.])1°/g, (m, b) => b + "1 degree").replace(/°/g, " degrees")
    .replace(/(\d|AM|PM)\s*[–-]\s*(\d)/g, "$1 to $2")
    .replace(/\b(IN|OUT)\b/g, m => m.toLowerCase()).replace(/ = /g, " equals ")   // Sunlight adds heat
    .replace(/\bNYC\b/g, "New York City").replace(/\b(NE|NW|SE|SW)\b/g, m => DIR_WORD[m])
    .replace(/\b(answer is) ([NESW])\./g, (m, a, d) => `${a} ${DIR_WORD[d]}.`)
    .replace(/\s+/g, " ").trim();
}
// join pieces into sentences without doubling the punctuation ("Sun?." or "direction..")
const sentences = parts => parts.filter(Boolean).map(p => p.trim()).reduce((a, p) => !a ? p : a + (/[.?!:]$/.test(a) ? " " : ". ") + p, "");
let sayingBtn = null;
function stopSpeech() { if (window.speechSynthesis) speechSynthesis.cancel(); if (sayingBtn) sayingBtn.classList.remove("on"); sayingBtn = null; }
function speak(btn, text) {
  if (sayingBtn === btn) { stopSpeech(); return; }
  stopSpeech();
  if (!text) return;
  const u = new SpeechSynthesisUtterance(spoken(text));
  u.lang = "en-US"; u.rate = 0.9;
  const vs = speechSynthesis.getVoices().filter(v => /^en(-|_)US/i.test(v.lang));
  const v = vs.find(v => /Google/.test(v.name)) || vs[0]; if (v) u.voice = v;
  u.onend = u.onerror = () => { if (sayingBtn === btn) { btn.classList.remove("on"); sayingBtn = null; } };
  sayingBtn = btn; btn.classList.add("on");
  speechSynthesis.speak(u);
}
const textOf = id => $(id).innerText.trim();
function questionWords() {   // the question, then the answer choices that are showing
  const q = st.prob.questions[st.qi], box = $("choices").children;
  const ch = q.choices.filter((c, i) => box[i] && box[i].style.display !== "none")
    .map(c => (q.grid && DIR_WORD[c[0]] ? DIR_WORD[c[0]] : c[0]) + (c[1] ? ", " + c[1] : ""));
  const inBox = !q.multi && st.shown !== null && st.shown !== undefined ? q.choices[st.shown][0] : "";
  return sentences([textOf("qtext"), ch.length ? (ch.length > 1 ? "The choices are: " : "The answer: ") + ch.join(". ") + "." : inBox ? "The answer: " + inBox + "." : ""]);
}
const SAY = { sayIntro: () => textOf("intro"), sayQ: questionWords, sayFb: () => textOf("feedback"), sayRv: () => textOf("rvBody"), sayLook: () => textOf("lookSay"), sayPop: () => textOf("lookPopText"),
  sayTour: () => sentences([textOf("tourTitle"), textOf("tourText"), textOf("tourAsk"), textOf("tourMsg")]),
  sayIntroTour: () => sentences([textOf("introTitle"), textOf("introText")]) };
if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) document.body.classList.add("nospeech");
else {
  speechSynthesis.getVoices();   // starts loading the voice list
  for (const id in SAY) { const b = $(id); b.innerHTML = SPEAKER; b.title = "Read aloud"; b.setAttribute("aria-label", "Read aloud"); b.onclick = () => speak(b, SAY[id]()); }
  // the hint/explanation speaker only shows when there is something to read
  new MutationObserver(() => { $("sayFb").hidden = !$("feedback").textContent.trim(); }).observe($("feedback"), { childList: true, characterData: true, subtree: true });
}
function score() { $("score").textContent = st.total ? `Right on the first try: ${st.right} of ${st.total}` : ""; }

const t0 = parseInt(params.get("tab"), 10);
const p0 = t0 >= 1 ? placeOf(t0 - 1) : -1;   // ?tab=N is a lesson's id + 1, so old links still open the same lesson
if (live(p0)) st.tab = p0;
function startPage() {   // Home; ?tab=N opens the lesson with id N - 1 (if it's open); ?clean=1 or ?seed=N shows one picture on its own (paper pages)
  const seed = parseInt(params.get("seed"), 10) || undefined;
  if (params.get("clean") || seed) { st.lesson = null; showView("lesson"); newPicture(seed); return; }
  if (params.get("pics")) {   // ?pics=1: every target's picture on one page, to check them (2026-12-05)
    document.body.innerHTML = `<div id="pics">${Object.keys(TPIC_DRAW).map(k => `<figure><figcaption>Target ${k} · ${P3_TARGETS[k]}</figcaption>${targetPic(k)}</figure>`).join("")}</div>`;
    return;
  }
  if (params.get("go") === "free") return freeStart();   // free mode (the U3L10 lesson file opens it in a frame with ?teach=1)
  const goRt = TEACH && /^rt([4589])(full)?(\.\d)?$/.exec(params.get("go") || "");   // ?teach=1&go=rt4 (or rt4.2 = part 2; rt4full = the students' full version, every step open; rt5 / rt8 / rt9 = those targets')
  if (goRt) { teachRt(+goRt[1], goRt[3] ? +goRt[3].slice(1) - 1 : 0, !!goRt[2] || goRt[1] !== "4", !!params.get("only"));
    if (params.get("at") === "end" && tour) { tour.i = tour.steps.length - 1; tourStep(); }   // the slides came back to it: its last step
    return; }
  if (live(p0) && (canOpen(p0) || TEACH)) return startLesson(p0);   // the teacher opens any live lesson (U3L11 slides: ?teach=1&tab=9, 12/11)
  if (params.get("go") === "review" && T.intro && metTabs().length && reviewOpen(T.met, KEY)) return startReview();   // the vocab page's "Daily review" button
  const goL1 = store.get("go-lesson1", 0);   // the vocab page's "Go to Lesson 1" button leaves the time it was clicked (2026-12-01)
  if (goL1) store.set("go-lesson1", 0);      // used once; an old one is ignored
  if (goL1 && Date.now() - goL1 < 120000 && T.intro && !lessonDone(T.met, 0)) return startLesson(0);
  if (params.get("go") === "pp" && T.intro) return ppStart();   // a link straight to the practice practical
  goHome();
  if (!T.intro) startIntro();   // a student's first visit (saved with their progress, so once per student)
}
// ---------- Report a problem (Adam, 2026-12-02) ----------
// "Unclear or confusing" or "an error on the site", saved to the Feedback tab of the teacher's Sheet (no email). School page only.
// What the student was looking at is noted when they press the button (fbSnap), so the teacher can find the same screen.
const FB = { kind: "", snap: null };
const fbText = el => (el ? el.textContent : "").replace(/\s+/g, " ").trim();
function fbOpen() {
  FB.snap = fbSnap();
  $("fbNote").value = ""; $("fbMsg").textContent = ""; $("fbForm").hidden = false; $("fbDone").hidden = true;
  fbPick(""); $("fbPop").hidden = false; $("fbPop").querySelector(".fbKind").focus();
}
function fbPick(k) {
  FB.kind = k; $("fbSend").disabled = !k;
  document.querySelectorAll("#fbPop .fbKind").forEach(b => { b.classList.toggle("sel", b.dataset.k === k); b.setAttribute("aria-pressed", String(b.dataset.k === k)); });
}
function fbClose() { $("fbPop").hidden = true; $("navFb").focus(); }
function fbSend() {
  if (!FB.kind || !ONLINE) return;
  $("fbSend").disabled = true; $("fbMsg").textContent = "Sending…";
  const f = { kind: FB.kind, page: FB.snap.page, where: FB.snap.where.slice(0, 300), detail: FB.snap.detail.slice(0, 2000), note: $("fbNote").value.trim().slice(0, 500) };
  google.script.run
    .withSuccessHandler(() => { $("fbMsg").textContent = ""; $("fbForm").hidden = true; $("fbDone").hidden = false; $("fbOk").focus(); })
    .withFailureHandler(() => { $("fbSend").disabled = false; $("fbMsg").textContent = "It didn't send. Check the internet, then press Send again."; })
    .sendFeedback(f);
}
function fbSetup() {
  if (!ONLINE) return;
  $("navFb").hidden = false; $("navFb").onclick = fbOpen;
  document.querySelectorAll("#fbPop .fbKind").forEach(b => b.onclick = () => fbPick(b.dataset.k));
  $("fbSend").onclick = fbSend; $("fbCancel").onclick = fbClose; $("fbOk").onclick = fbClose;
  $("fbPop").addEventListener("keydown", e => { if (e.key === "Escape") fbClose(); });
  $("fbPop").addEventListener("click", e => { if (e.target === $("fbPop")) fbClose(); });
}
function fbSnap() {   // the practice page: which view, lesson step and picture, and the question with what was picked
  const d = [];
  if (!$("introCard").hidden) d.push("Site intro: " + fbText($("introTitle")));
  if (look) d.push("Looking back at a finished question");
  if (!$("rv").hidden) d.push("Screen: " + fbText($("rvBody")).slice(0, 500));
  else if (st.view !== "home" && st.prob) {
    if (tour) d.push("Tutorial " + fbText($("tourCount")) + ": " + fbText($("tourTitle")));
    const q = st.prob.questions[st.qi];
    d.push(fbText($("picinfo")) + ", question " + (st.qi + 1) + " of " + st.prob.questions.length + (q ? " (target " + q.target + ", level " + q.level + ", " + q.kind + ")" : ""));
    d.push("Question: " + fbText($("qtext")));
    d.push("Choices: " + [...$("choices").querySelectorAll("button")].map(b => (b.classList.contains("wrong") ? "✗ " : b.classList.contains("right") ? "✓ " : "") + fbText(b)).join(" / "));
    if (fbText($("feedback"))) d.push("Message: " + fbText($("feedback")));
  }
  return { page: "practice", where: st.view === "home" ? "Home" : fbText($("where")) || st.view, detail: d.join("\n") };
}
fbSetup();
if (ONLINE && CTX.url) { $("navVocab").href = CTX.url + "?page=vocab"; $("navVocab").hidden = false; }
if (!ONLINE && params.get("cxtest")) window.CXT = { cxStation, startCx, cxParts, CX_RETEACH, LPX: () => LPX, cxPic, cxTargets, cxKinds, cxHasL1, st: () => st.cx, T: () => T, tourNow: () => tour, tourCtx, cityDir, sunDir8, pos, rtBusy, RT: () => RT, rtSkyFrom, rtGlobeFrom, rtRoll, camBasis, rtLocal, rtW, rtRollCap, RT_SKY_EMAX, setCam: (a, e) => { const v = st.prob.view; v.cur = rescene(v.sc, a, e); render(); }, setLPX: v => { LPX = v; }, startLesson, lessonPictureDone, lessonRun, TABS: () => TABS, idAt, LESSON_PICS, goHome };   // offline tests only (st.mjs, rt.mjs)
if (!ONLINE && params.get("cxtest")) window.PPX = code => eval(code);   // offline tests only: run code inside the page (2026-12-14)
const CX_FAKE = ({
    // ?cx=1: a typical student, 24 of 35 (69%), misses drawn from Orange's hardest questions (12/8)
    "1": { score: 24, of: 35, qs: [{ n: 8, pts: 0, said: "1", key: "2" }, { n: 9, pts: 0.5, said: "m n", key: "M A" }, { n: 10, pts: 0, said: "E", key: "B" },
      { n: 13, pts: 0, said: "a", key: "M" }, { n: 17, pts: 0, said: "W", key: "NW" }, { n: 20, pts: 0, said: "n", key: "A" },
      { n: 24, pts: 0, said: "a", key: "N" }, { n: 26, pts: 0, said: "S", key: "SW" }, { n: 30, pts: 0.5, said: "E", key: "SE" },
      { n: 32, pts: 0, said: "n", key: "M" }, { n: 33, pts: 0, said: "a", key: "N" }, { n: 34, pts: 0, said: "N", key: "S" }] },
    // ?cx=4: the short one the automated test (cx.mjs) checks against
    "4": { score: 21.5, of: 35, qs: [{ n: 9, pts: 0.5, said: "m n", key: "M A" }, { n: 10, pts: 0, said: "E", key: "B" }, { n: 30, pts: 0.5, said: "E", key: "SE" }, { n: 33, pts: 0, said: "a", key: "N" }] }
  });
if (!ONLINE && params.get("cx"))   // a made-up marked practical, to try corrections without the Sheet. ?cx=lock: before class
  // (opens in ?cxin seconds, default 5), and then the page gets ?cx=4's practical, as it would from the Sheet (getLp)
  LPX = params.get("cx") === "lock" ? { locked: true, opens: Date.now() + 1000 * (Number(params.get("cxin")) || 5), label: "Thu 11:00" } : CX_FAKE[params.get("cx")] || null;
// CER 1 for the HW box (12/11): the student's CER row and their class's frames, from the CER page's own getCer. ?cer=new|going|done offline.
let CER = null;
// Round 12 (Adam, 12/11): nothing about CER 1 shows until the student's class's CER 1 period starts ("it was showing up in the HW
// box for purple today, which is just confusing"). Start times by class (5 minutes early); a class not listed shows it once its
// night frame is saved (or the student has started). The class builds only Night together now; CER 1 is done when Day is done
// (One day is a challenge). A night/day copied in from the class (Round 10, Blue 12/11 P1, a.cls) doesn't count as theirs.
const CER1_START = { Blue: "2026-12-11T08:20:00", Orange: "2026-12-11T13:30:00" };
const CER_FIXED = { Blue: false };
const CER_OFF = true;   // Adam 12/11 14:52: "Turn off the CER on the website and we'll need to regroup." Students: no HW row, no Home card   // Round 12: turned on once the sims are seen loading (the CER page's FIXED; Blue's were blocked in class)
function cerFrom(r) {
  if (!r) return null; let m = null; try { m = r.mine ? JSON.parse(r.mine) : null; } catch (e) { }
  const cls = r.cls || {}, A = (m && m.A) || {}, own = p => A[p] && !A[p].cls && A[p].bf && A[p].bf.shapes && A[p].bf.shapes.length;
  const done = !!(m && m.done && m.done.day && own("day")), started = !!(own("night") || own("day")), at = CER1_START[r.section];
  const open = !!cls.night || started || done || !!(at && Date.now() >= new Date(at).getTime());
  return { open, due: open && !!cls.night && !done, wait: open && !cls.night && !done, done, started, fixed: !!CER_FIXED[r.section] && !started };
}
if (ONLINE && CTX.url && !CTX.teacher) google.script.run.withSuccessHandler(r => { MY_SEC = GATE_SEC = (r && r.section) || null; if (st.view === "home") { drawHomework(); drawLessons(); } }).withFailureHandler(() => { }).getCer("");   // survey timing and Lesson 2 / 10 opening times (above)
{ let was = TABS.map((t, i) => live(i)).join();   // a page left open on Home: the new lessons appear when class starts
  setInterval(() => { const now = TABS.map((t, i) => live(i)).join(); if (now !== was) { was = now; if (st.view === "home") goHome(); } }, 20000); }
if (ONLINE && CTX.url && !CTX.teacher && !CER_OFF) google.script.run.withSuccessHandler(r => { CER = cerFrom(r); if (st.view === "home") { drawHomework(); drawCerCard(); } }).withFailureHandler(() => { }).getCer("");
if (!ONLINE && params.get("cer")) { const c = params.get("cer"); CER = c === "none" ? { open: false } : { open: true, due: c === "new" || c === "going", wait: c === "wait", done: c === "done", started: c === "going" }; }
if (!ONLINE) { vocabLoad(null); startPage(); }
else {
  $("qtext").textContent = "Loading…";
  google.script.run
    .withSuccessHandler(r => { merge(r); LPX = (r && r.lp) || null; vocabLoad(r); startPage(); syncSoon(0); })
    .withFailureHandler(() => { vocabLoad(null); startPage(); showSaved("err"); syncSoon(15000); })
    .getMine();
}
// Corrections before class (2026-12-09): a page open when the student's class starts asks for the marked practical then (getLp), and
// every 5 minutes as well in case this computer's clock is off. Pages ask at slightly different moments so a class doesn't all ask at once.
// Once it comes back open, it stays open (the time in the Sheet has passed).
let cxAsk = Date.now(), cxAsking = false;
const CX_SPREAD = ONLINE ? Math.random() * 20000 : 0;
const cxFetch = ONLINE ? cb => google.script.run.withSuccessHandler(cb).withFailureHandler(() => cb(undefined)).getLp()
  : cb => setTimeout(() => cb(CX_FAKE["4"]), 50);
setInterval(() => {
  if (!cxLocked() || cxAsking) return;
  const now = Date.now();
  if (now < LPX.opens + CX_SPREAD && now - cxAsk < 300000) return;
  cxAsking = true; cxAsk = now;
  cxFetch(r => {
    cxAsking = false;
    if (r === undefined) return;   // couldn't reach the Sheet: ask again in 5 minutes
    LPX = r || null;
    if (cxLocked()) return;
    drawLocks(); if (st.view === "home") { drawNewCard(); drawTestCard(); drawHomework(); drawCxCard(); drawLessons(); }
  });
}, ONLINE ? 15000 : 500);
})();

