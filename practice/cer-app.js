/* Built from cer-practice.html by build-app.py. Do not edit; edit the vault file and publish. */
window.CER_SIMS = {"trk": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta name=\"robots\" content=\"noindex, nofollow\">\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Sun Tracker Simulation</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap\" rel=\"stylesheet\">\n<style>\n  :root { --font: Lexend, \"Segoe UI\", Helvetica, Arial, sans-serif; }\n  html, body { margin: 0; height: 100%; background: #fff; font-family: var(--font); color: #222; }\n  body { display: flex; flex-direction: column; }\n  header { display: flex; align-items: center; justify-content: space-between; padding: 12px 28px 4px; gap: 20px; flex-wrap: wrap; }\n  h1 { font-size: clamp(22px, 2.6vw, 40px); margin: 0; font-weight: 700; }\n  .readout { display: flex; gap: 12px; flex-wrap: wrap; }\n  .readout div { border: 3px solid #1F8A9E; border-radius: 12px; padding: 4px 14px; display: flex; align-items: baseline; gap: 10px; }\n  .readout .q { color: #1F8A9E; font-weight: 600; font-size: 17px; }\n  .readout .a { font-weight: 700; font-size: 24px; min-width: 70px; }\n  .readout .a.hidden { color: #bbb; }\n  main { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1fr; gap: 6px 14px; padding: 0 16px; }\n  main.two { grid-template-columns: 1.35fr 1fr; }\n  .pane { min-width: 0; min-height: 0; display: flex; }\n  .pane[hidden] { display: none; }\n  .pane svg { width: 100%; height: 100%; display: block; }\n  svg text { font-family: var(--font); }\n  #dome { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }\n  #viewBtn[hidden] { display: none; }\n  .bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; padding: 6px 14px 8px; border-top: 1px solid #ddd; }\n  .bar button, .bar input[type=date] { font-family: var(--font); font-size: 16px; padding: 6px 12px; border-radius: 8px;\n                border: 2px solid #444; background: #fff; cursor: pointer; color: #222; }\n  .bar button:hover { background: #f2f2f2; }\n  .bar button.on { background: #444; color: #fff; }\n  .bar button.play { min-width: 100px; font-weight: 700; border-color: #E0A800; color: #9a7400; }\n  .bar button.play.on { background: #E0A800; color: #fff; }\n  .bar button.per { border-color: #1F8A9E; color: #1F8A9E; padding: 6px 9px; }\n  .bar button.per.on { background: #1F8A9E; color: #fff; }\n  .bar button.dir { border-color: #C46A12; color: #C46A12; font-weight: 700; }\n  .bar button.dir.on { background: #F28C28; border-color: #F28C28; color: #fff; }\n  .bar input[type=range] { width: min(240px, 20vw); accent-color: #E0A800; height: 26px; }\n  .bar .clock { font-weight: 700; font-size: 18px; min-width: 88px; }\n  .bar .eq { font-weight: 700; color: #9a7400; border: 2px solid #E0A800; border-radius: 8px; padding: 5px 10px; }\n  .bar .sep { width: 1px; height: 28px; background: #ccc; margin: 0 4px; }\n  body.embed h1, body.embed .bar .eq, body.embed .bar .sep, body.embed #periods, body.embed #play, body.embed #ansBtn,\n  body.embed #fistBtn, body.embed #pathBtn, body.embed #dirBtn, body.embed #pinBtn, body.embed #fsBtn, body.embed #viewBtn { display: none !important; }\n  body.embed header { padding: 6px 14px 0; justify-content: flex-start; }\n  body.embed .readout div { padding: 2px 10px; } body.embed .readout .a { font-size: 20px; }\n  body.embed .bar input[type=range] { width: min(560px, 70vw); height: 34px; }\n  /* embedded (the CER page): Time / Direction / How high? stack down the left side, so the dome gets the height (Adam, 12/11:\n     \"on the chromebook ... the sun tracker at the beginning is small and hard to see\") */\n  body.embed { display: grid; grid-template-columns: 132px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }\n  body.embed header { grid-column: 1; grid-row: 1; padding: 8px 0 0 8px; flex-direction: column; align-items: stretch; }\n  body.embed main { grid-column: 2; grid-row: 1; padding: 0 8px 0 6px; }\n  body.embed .bar { grid-column: 1 / -1; grid-row: 2; }\n  body.embed .readout { flex-direction: column; flex-wrap: nowrap; gap: 8px; }\n  body.embed .readout div { flex-direction: column; align-items: flex-start; gap: 0; padding: 3px 10px; }\n  body.embed .readout .q { font-size: 14px; } body.embed .readout .a { font-size: 19px; min-width: 0; white-space: nowrap; font-variant-numeric: tabular-nums; }   /* fixed column: a changing time width made the dome quiver (Adam, 12/11) */\n  /* focus on the energy view: everything else darkens (Adam, 12/6: \"pull visual focus to the energy balance\") */\n  header, #paneDome, .bar { position: relative; }\n  body.focusE header::after, body.focusE #paneDome::after, body.focusE .bar::after { content: \"\"; position: absolute; inset: 0; z-index: 5; background: rgba(20, 24, 30, 0.62); pointer-events: none; }\n  body.focusE #paneDome { overflow: hidden; }\n  body.focusE #paneDirect svg { outline: 4px solid #FFC20E; outline-offset: -4px; border-radius: 12px; }\n</style>\n</head>\n<body>\n<div id=\"siteNav\" role=\"navigation\" style=\"flex:0 0 auto;display:flex;align-items:center;gap:14px;padding:6px 12px;background:#f1f4f8;border-bottom:1px solid #d5dbe3;font:15px/1.2 var(--font, system-ui, sans-serif);\"><a href=\"../index.html\" style=\"color:#1a4f8b;text-decoration:none;font-weight:600;padding:4px 10px;border:1px solid #b9c6d6;border-radius:6px;background:#fff;\">&larr; Home</a><span style=\"color:#555;\">Earth Science &middot; Sun Tracker Simulation</span></div><script>if(window.self!==window.top){var n=document.getElementById(\"siteNav\");if(n)n.remove();}</script>\n\n<header>\n  <h1>Sun Tracker</h1>\n  <div class=\"readout\">\n    <div><span class=\"q\">Time</span><span class=\"a\" id=\"rTime\">\u2014</span></div>\n    <div><span class=\"q\">Direction</span><span class=\"a\" id=\"rDir\">\u2014</span></div>\n    <div><span class=\"q\">How high?</span><span class=\"a\" id=\"rHigh\">\u2014</span></div>\n  </div>\n</header>\n\n<main id=\"main\">\n  <div class=\"pane\" id=\"paneDome\"><svg id=\"dome\" viewBox=\"0 0 1000 720\" preserveAspectRatio=\"xMidYMid meet\"></svg></div>\n  <div class=\"pane\" id=\"paneDirect\" hidden><svg id=\"direct\" viewBox=\"0 0 700 720\" preserveAspectRatio=\"xMidYMid meet\"></svg></div>\n</main>\n\n<div class=\"bar\">\n  <span class=\"eq\">Equinox Sun</span>\n  <button id=\"play\" class=\"play\">\u25b6 Play</button>\n  <input id=\"slider\" type=\"range\" min=\"360\" max=\"1080\" step=\"1\" aria-label=\"Time of day\">\n  <span class=\"clock\" id=\"clock\">\u2014</span>\n  <span class=\"sep\"></span>\n  <span id=\"periods\"></span>\n  <span class=\"sep\"></span>\n  <button id=\"ansBtn\" class=\"on\">answers</button>\n  <button id=\"fistBtn\" class=\"on\">fists</button>\n  <button id=\"pathBtn\">Sun's path</button>\n  <button id=\"dirBtn\" class=\"dir\">\u2461 How direct?</button>\n  <button id=\"viewBtn\" hidden>Reset view</button>\n  <button id=\"pinBtn\">\ud83d\udccc Pin this time</button>\n  <button id=\"fsBtn\" title=\"full screen (F)\">\u26f6</button>\n</div>\n\n<script>\n(function () {\n  const NS = \"http://www.w3.org/2000/svg\", rad = Math.PI / 180;\n  const $ = (id) => document.getElementById(id);\n  const f = (v) => v.toFixed(1);\n  function el(tag, attrs, parent) {\n    const e = document.createElementNS(NS, tag);\n    for (const k in attrs) e.setAttribute(k, attrs[k]);\n    if (parent) parent.appendChild(e);\n    return e;\n  }\n  function txt(parent, x, y, s, attrs) { const t = el(\"text\", Object.assign({x, y}, attrs || {}), parent); t.textContent = s; return t; }\n\n  // ---------- the real Sun, for NYC ----------\n  const LAT = 40.74, LON = -73.98;\n  // Equinox Sun (Adam, 2026-11-23): rises due east at 6:00, highest (49\u00b0) due south at noon, sets due west at 6:00,\n  // the same model as One Day in NYC. Real November angles are lower, and sunrise/sunset north or south of\n  // due east/west hasn't been taught yet.\n  function sunPos(min) {                        // degrees: alt above the horizon, az clockwise from north\n    const H = (min / 60 - 12) * 15 * rad, phi = LAT * rad;\n    const alt = Math.asin(Math.cos(phi) * Math.cos(H));\n    const az = Math.atan2(-Math.sin(H), -Math.sin(phi) * Math.cos(H));\n    return { alt: alt / rad, az: (az / rad + 720) % 360 };\n  }\n  function dirLabel(az) { return [\"N\", \"NE\", \"E\", \"SE\", \"S\", \"SW\", \"W\", \"NW\"][Math.round(az / 45) % 8]; }\n  function fistText(alt) {\n    const k = Math.round(alt / 5) / 2, whole = Math.floor(k), half = k - whole > 0.01;\n    if (k === 0) return \"on the horizon\";\n    const s = (whole ? whole : \"\") + (half ? \"\u00bd\" : \"\");\n    return \"about \" + (s || \"0\") + (k === 1 ? \" fist\" : \" fists\");\n  }\n  function halves(x) { const k = Math.round(x * 2) / 2, w = Math.floor(k); return (w ? w : \"\") + (k - w > 0.01 ? \"\u00bd\" : \"\") || \"0\"; }\n  function clockText(min) {\n    min = ((min % 1440) + 1440) % 1440;\n    const h = Math.floor(min / 60), m = Math.floor(min % 60);\n    return ((h + 11) % 12 + 1) + \":\" + String(m).padStart(2, \"0\") + (h < 12 ? \" AM\" : \" PM\");\n  }\n\n  // ---------- state ----------\n  const params = new URLSearchParams(window.SIM_Q || location.search);\n  // Jump buttons (Adam, 2026-11-23): 7 roughly equal steps from sunrise to sunset. The ends sit 5 minutes inside the day,\n  // because at exactly 6:00 the Sun is on the horizon (0\u00b0) and its light would spread over endless squares.\n  const PERIODS = [[\"Sunrise\", 365], [\"\", 480], [\"\", 600], [\"\", 720], [\"\", 840], [\"\", 960], [\"Sunset\", 1075]];   // 6:05 8 10 12 2 4 5:55\n  const parseHM = (s) => { const m = /^(\\d{1,2}):(\\d{2})$/.exec(s || \"\"); return m ? +m[1] * 60 + +m[2] : null; };\n  const now = new Date();\n    let nowMin = now.getHours() * 60 + now.getMinutes(); if (nowMin < 360 || nowMin > 1080) nowMin = 480;\n  const st = {\n    min: parseHM(params.get(\"time\")) ?? nowMin,\n    answers: params.get(\"answers\") !== \"off\",\n    fists: params.get(\"fists\") !== \"off\",\n    path: params.get(\"path\") === \"on\",\n    direct: params.get(\"direct\") === \"on\",\n    pin: parseHM(params.get(\"pin\")),\n    playing: false,\n    cam: { a: 0, e: 20 },                       // the dome's camera: a = walked around (0 = behind the student), e = how high\n    energy: params.get(\"energy\") === \"on\",\n    full: params.get(\"day\") === \"full\",\n    long: params.get(\"day\") === \"36\",\n    count: null,\n    embed: params.get(\"embed\") === \"1\"\n  };\n  const LO = st.long ? 1080 : st.full ? 0 : 360, HI = st.long ? 3240 : st.full ? 1440 : 1080;\n  if (st.long) { $(\"slider\").min = LO; $(\"slider\").max = HI; st.min = Math.max(LO, Math.min(HI, st.min < LO ? st.min + 1440 : st.min)); }\n  if (st.embed) { document.body.classList.add(\"embed\"); st.fists = false; $(\"slider\").step = 5; }   // 5-minute jumps (Adam, 12/6)\n  if (st.full) { $(\"slider\").min = 0; $(\"slider\").max = 1440; }\n  if (st.full && params.get(\"time\") == null) st.min = 120;\n  const HOME = { a: 0, e: 20 }, clampE = (e) => Math.max(5, Math.min(80, e));\n  const pv = (params.get(\"view\") || \"\").split(\",\").map(Number);\n  if (pv.length === 2 && pv.every(Number.isFinite)) st.cam = { a: pv[0], e: clampE(pv[1]) };\n  const turned = () => st.cam.a !== HOME.a || st.cam.e !== HOME.e;\n\n  // ---------- the dome (U3 p. 4) ----------\n  const dome = $(\"dome\");\n  const CX = 500, CY = 520, R = 400, EL = 20 * rad, cE = Math.cos(EL), sE = Math.sin(EL);\n  function warp(th) {                           // SE/SW nearer halfway across, as on the p. 4 slide\n    const a = Math.abs(th), s = Math.sign(th);\n    return s * (a <= 45 ? a * 32 / 45 : a <= 90 ? 32 + (a - 45) * 58 / 45 : a);\n  }\n  function P(th, h) {                           // th: degrees from south, + toward west; h: degrees above the horizon\n    const ph = warp(th) * rad, hr = h * rad;\n    const X = Math.cos(hr) * Math.sin(ph), Z = Math.cos(hr) * Math.cos(ph), Y = Math.sin(hr);\n    return [CX + R * X, CY - R * (Y * cE + Z * sE)];\n  }\n  const line = (pts) => pts.map((p, i) => (i ? \"L\" : \"M\") + f(p[0]) + \",\" + f(p[1])).join(\"\");\n  const range = (a, b, step) => { const r = []; for (let v = a; step > 0 ? v <= b + 1e-9 : v >= b - 1e-9; v += step) r.push(v); return r; };\n  const thOf = (az) => { let t = az - 180; if (t > 180) t -= 360; if (t < -180) t += 360; return t; };\n\n  function sunSymbol(parent, x, y, r, opacity) {\n    const g = el(\"g\", {transform: `translate(${f(x)},${f(y)})`, opacity: opacity == null ? 1 : opacity}, parent);\n    for (let i = 0; i < 8; i++) {\n      const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), px = -s, py = c, b1 = r + 4, b2 = r + 14, w = 5;\n      el(\"polygon\", {fill: \"#FFC20E\", points:\n        `${f(b1*c + w*px)},${f(b1*s + w*py)} ${f(b1*c - w*px)},${f(b1*s - w*py)} ${f(b2*c)},${f(b2*s)}`}, g);\n    }\n    el(\"circle\", {r, fill: \"#FFC20E\", stroke: \"#E0A800\", \"stroke-width\": 2}, g);\n    return g;\n  }\n  function bubble(parent, cx, cy, lines) {      // Brain Frames thought bubble (view tag)\n    const g = el(\"g\", {}, parent);\n    const p = [[-95,0,30],[-55,-24,34],[0,-30,36],[55,-22,32],[92,2,27],[52,25,30],[-5,30,32],[-62,26,28],[-102,12,20]];\n    p.forEach(([x,y,r]) => el(\"circle\", {cx: cx+x, cy: cy+y, r, fill: \"#fff\", stroke: \"#444\", \"stroke-width\": 2.5}, g));\n    p.forEach(([x,y,r]) => el(\"circle\", {cx: cx+x, cy: cy+y, r: r-2.5, fill: \"#fff\"}, g));\n    el(\"ellipse\", {cx, cy, rx: 92, ry: 34, fill: \"#fff\"}, g);\n    el(\"circle\", {cx: cx-45, cy: cy+62, r: 8, fill: \"#fff\", stroke: \"#444\", \"stroke-width\": 2.5}, g);\n    el(\"circle\", {cx: cx-50, cy: cy+77, r: 4.5, fill: \"#fff\", stroke: \"#444\", \"stroke-width\": 2.5}, g);\n    lines.forEach((s, i) => txt(g, cx, cy + 6 + (i - (lines.length - 1) / 2) * 22, s, {\"font-size\": 17, \"text-anchor\": \"middle\", fill: \"#222\", id: \"bub\" + i}));\n  }\n  function arrowMarker(svg, id, color) {\n    const defs = el(\"defs\", {}, svg);\n    const m = el(\"marker\", {id, viewBox: \"0 0 10 10\", refX: 8, refY: 5, markerWidth: 4, markerHeight: 4, orient: \"auto-start-reverse\"}, defs);\n    el(\"path\", {d: \"M0,0 L10,5 L0,10 Z\", fill: color}, m);\n  }\n\n  let skyBack, skyBand, skyFront, dyn, dynTop, homeG, turnG;\n  (function buildDome() {\n    arrowMarker(dome, \"arrD\", \"#F28C28\");\n    arrowMarker(dome, \"arrK\", \"#333\");\n    const far = range(90, -90, -3).map((t) => P(t, 0));\n    skyBack = el(\"path\", {d: `M${CX - R},${CY} A${R},${R} 0 0 1 ${CX + R},${CY} ` + line(far).replace(/^M/, \"L\") + \"Z\", fill: \"#EAF3FB\"}, dome);\n    const merid = range(0, 90, 3).map((h) => P(90, h)).concat(range(90, 0, -3).map((h) => P(-90, h)));\n    skyBand = el(\"path\", {d: `M${CX - R},${CY} A${R},${R} 0 0 1 ${CX + R},${CY} ` + line(merid).replace(/^M/, \"L\") + \"Z\", fill: \"#D3E3F3\"}, dome);\n    el(\"path\", {d: line(merid), fill: \"none\", stroke: \"#2C7BC4\", \"stroke-width\": 2, \"stroke-dasharray\": \"6 6\"}, dome);\n    [10, 20, 30, 40, 50].forEach((h) => {\n      el(\"path\", {d: line(range(-90, 90, 3).map((t) => P(t, h))), fill: \"none\", stroke: \"#8FB3D6\", \"stroke-width\": 1.6}, dome);\n      // label at the height where the line touches the dome's outline (it curves back down after that), not at its\n      // end point, which sat level with the next line down (Adam, 2026-11-29)\n      const y = CY - R * Math.sin(h * rad) / cE, dx = Math.sqrt(R * R - (CY - y) * (CY - y));\n      [-1, 1].forEach((s) => {\n        const x = CX + s * (dx + 48);\n        el(\"rect\", {x: x - 30, y: y - 15, width: 60, height: 30, rx: 7, fill: \"#fff\", stroke: \"#8FB3D6\", \"stroke-width\": 1.5}, dome);\n        txt(dome, x, y + 6, h + \"\u00b0\", {\"font-size\": 16, \"text-anchor\": \"middle\", fill: \"#333\"});\n      });\n    });\n    [-45, 0, 45].forEach((t) => el(\"path\", {d: line(range(0, 90, 2).map((h) => P(t, h))), fill: \"none\", stroke: \"#2C7BC4\",\n      \"stroke-width\": 2.5, \"stroke-dasharray\": \"1 8\", \"stroke-linecap\": \"round\"}, dome));\n    el(\"path\", {d: `M${CX - R},${CY} A${R},${R} 0 0 1 ${CX + R},${CY}`, fill: \"none\", stroke: \"#2C7BC4\", \"stroke-width\": 3}, dome);\n    const z = P(0, 90);\n    el(\"circle\", {cx: z[0], cy: z[1], r: 6, fill: \"#2C7BC4\"}, dome);\n    el(\"line\", {x1: z[0], y1: 58, x2: z[0], y2: z[1] - 12, stroke: \"#333\", \"stroke-width\": 2.5, \"marker-end\": \"url(#arrK)\"}, dome);\n    txt(dome, z[0], 48, \"straight overhead (90\u00b0)\", {\"font-size\": 17, \"text-anchor\": \"middle\", fill: \"#1d5c93\"});\n    // ground\n    el(\"ellipse\", {cx: CX, cy: CY, rx: R, ry: R * sE, fill: \"#E8DCC8\", stroke: \"#7A5230\", \"stroke-width\": 3}, dome);\n    [-90, -45, 0, 45, 90].forEach((t) => { const p = P(t, 0);\n      el(\"line\", {x1: CX, y1: CY, x2: p[0], y2: p[1], stroke: \"#7A5230\", \"stroke-width\": 2.5}, dome); });\n    [[\"SE\", -45], [\"S\", 0], [\"SW\", 45]].forEach(([s, t]) => { const p = P(t, 0);\n      txt(dome, p[0] + (t ? -Math.sign(t) * 4 : -14), p[1] + 30, s, {\"font-size\": 22, \"font-weight\": 700, \"text-anchor\": \"middle\"}); });\n    txt(dome, CX - R - 28, CY + 10, \"E\", {\"font-size\": 26, \"font-weight\": 700, \"text-anchor\": \"middle\"});\n    txt(dome, CX + R + 28, CY + 10, \"W\", {\"font-size\": 26, \"font-weight\": 700, \"text-anchor\": \"middle\"});\n    txt(dome, CX, 702, \"You are facing south. North is behind you.\", {\"font-size\": 19, \"text-anchor\": \"middle\", fill: \"#5a3d1e\", id: \"domeCap\"});\n    bubble(dome, 880, 120, [\"Standing in NYC,\", \"facing south\", \"(seen from behind)\"]);\n    dyn = el(\"g\", {}, dome);\n    // the folded-over top of the dome, drawn again IN FRONT of the Sun (Adam, 2026-11-29: \"The Sun should be behind\n    // the curved over top of the dome to show that it's not at the zenith\"). From this camera the noon Sun (49\u00b0 S) lands\n    // on the same spot as the zenith, so the fold covers it like the real dome would.\n    const front = el(\"g\", {}, dome);\n    skyFront = el(\"path\", {d: skyBand.getAttribute(\"d\"), fill: \"#D3E3F3\", \"fill-opacity\": 0.8}, front);\n    el(\"path\", {d: line(merid), fill: \"none\", stroke: \"#2C7BC4\", \"stroke-width\": 2, \"stroke-dasharray\": \"6 6\"}, front);\n    el(\"path\", {d: `M${CX - R},${CY} A${R},${R} 0 0 1 ${CX + R},${CY}`, fill: \"none\", stroke: \"#2C7BC4\", \"stroke-width\": 3}, front);\n    el(\"circle\", {cx: z[0], cy: z[1], r: 6, fill: \"#2C7BC4\"}, front);\n    el(\"line\", {x1: z[0], y1: 58, x2: z[0], y2: z[1] - 12, stroke: \"#333\", \"stroke-width\": 2.5, \"marker-end\": \"url(#arrK)\"}, front);\n    dynTop = el(\"g\", {}, dome);                 // labels stay readable on top of the fold\n    // stick figure, on top of everything at the centre of the ground\n    const fig = el(\"g\", {stroke: \"#111\", \"stroke-width\": 3.5, fill: \"none\", \"stroke-linecap\": \"round\"}, dome);\n    el(\"circle\", {cx: CX, cy: CY - 64, r: 11, fill: \"#fff\"}, fig);\n    el(\"path\", {d: `M${CX},${CY - 53} L${CX},${CY - 22} M${CX - 15},${CY - 42} L${CX + 15},${CY - 42} M${CX},${CY - 22} L${CX - 12},${CY} M${CX},${CY - 22} L${CX + 12},${CY}`}, fig);\n    txt(dome, 24, 34, \"Drag the dome to turn it.\", {\"font-size\": 17, fill: \"#555\"});\n    // everything above is the starting view (p. 4's drawing); the turned view is drawn fresh in its own group\n    const parts = [...dome.children].filter((n) => n.tagName !== \"defs\");\n    homeG = el(\"g\", {id: \"homeView\"}, dome); parts.forEach((n) => homeG.appendChild(n));\n    turnG = el(\"g\", {id: \"turnedView\"}, dome);\n  })();\n\n  // ---------- the turned view: a true 3D dome (no SE/SW adjustment), seen from st.cam ----------\n  function turnedCam() {\n    const A = st.cam.a * rad, E = st.cam.e * rad, cA = Math.cos(A), sA = Math.sin(A), c = Math.cos(E), s = Math.sin(E);\n    const r3 = Math.min(400, 537 / (1 + s)), y0 = 120 + r3;   // a high view shows more ground, so the dome shrinks to fit\n    const at = (x, y, z) => {                   // x = west, y = up, z = south (1 = the dome's radius); d > 0 = farther than the student\n      const X = x * cA - z * sA, Z = x * sA + z * cA;\n      return Object.assign([CX + r3 * X, y0 - r3 * (y * c + Z * s)], {d: Z * c - y * s});\n    };\n    const Q = (th, h, k) => { const t = th * rad, u = h * rad, m = k == null ? 1 : k;\n      return at(m * Math.cos(u) * Math.sin(t), m * Math.sin(u), m * Math.cos(u) * Math.cos(t)); };\n    return { at, Q, r3, y0, c, s };\n  }\n  function renderTurned(pos, pinPos) {\n    turnG.replaceChildren();\n    const { at, Q, r3, y0, c, s } = turnedCam(), g = turnG, up = pos.alt > 0, halo = {\"paint-order\": \"stroke\", stroke: \"#fff\", \"stroke-width\": 5, \"stroke-linejoin\": \"round\"};\n    const curve = (pts, attrs, parent) => el(\"path\", Object.assign({d: line(pts), fill: \"none\"}, attrs), parent || g);\n    const label = (q, t, attrs) => txt(g, q[0], q[1] + 7, t, Object.assign({\"font-size\": 22, \"font-weight\": 700, \"text-anchor\": \"middle\"}, halo, attrs || {}));\n    // sky, ground and compass lines\n    el(\"path\", {d: `M${f(CX - r3)},${f(y0)} A${r3},${r3} 0 0 1 ${f(CX + r3)},${f(y0)} A${r3},${f(r3 * s)} 0 0 1 ${f(CX - r3)},${f(y0)} Z`, fill: up ? \"#EAF3FB\" : \"#C9CED6\"}, g);\n    el(\"ellipse\", {cx: CX, cy: y0, rx: r3, ry: f(r3 * s), fill: \"#E8DCC8\", stroke: \"#7A5230\", \"stroke-width\": 3}, g);\n    [-90, -45, 0, 45, 90].forEach((t) => curve([at(0, 0, 0), Q(t, 0)], {stroke: \"#7A5230\", \"stroke-width\": 2.5}));\n    // the dome's lines, see-through\n    [10, 20, 30, 40, 50].forEach((h) => curve(range(-90, 90, 3).map((t) => Q(t, h)), {stroke: \"#8FB3D6\", \"stroke-width\": 1.6}));\n    [-45, 0, 45].forEach((t) => curve(range(0, 90, 2).map((h) => Q(t, h)), {stroke: \"#2C7BC4\", \"stroke-width\": 2.5, \"stroke-dasharray\": \"1 8\", \"stroke-linecap\": \"round\"}));\n    curve(range(0, 90, 3).map((h) => Q(90, h)).concat(range(90, 0, -3).map((h) => Q(-90, h))), {stroke: \"#2C7BC4\", \"stroke-width\": 2, \"stroke-dasharray\": \"6 6\"});\n    el(\"path\", {d: `M${f(CX - r3)},${f(y0)} A${r3},${r3} 0 0 1 ${f(CX + r3)},${f(y0)}`, fill: \"none\", stroke: \"#2C7BC4\", \"stroke-width\": 3}, g);\n    const z = Q(0, 90);\n    el(\"circle\", {cx: z[0], cy: z[1], r: 6, fill: \"#2C7BC4\", class: \"zenith\"}, g);\n    // the student, standing up in 3D; a Sun on the near side is drawn in front, one on the far side behind\n    const far = el(\"g\", {}, g), fig = el(\"g\", {stroke: \"#111\", \"stroke-width\": 3.5, fill: \"none\", \"stroke-linecap\": \"round\"}, g), near = el(\"g\", {}, g);\n    const k = c / cE, F = (dx, dy) => `${f(CX + dx)},${f(y0 - dy * k)}`;\n    el(\"path\", {d: `M${F(0, 53)} L${F(0, 22)} M${F(-15, 42)} L${F(15, 42)} M${F(0, 22)} L${F(-12, 0)} M${F(0, 22)} L${F(12, 0)}`}, fig);\n    el(\"circle\", {cx: CX, cy: f(y0 - 64 * k), r: 11, fill: \"#fff\"}, fig);\n    const side = (q) => q.d > 0 ? far : near;\n    if (st.path) {\n      const pts = []; for (let m = 360; m <= 1080; m += 4) { const p = sunPos(m); pts.push(Q(thOf(p.az), Math.max(0, p.alt))); }\n      curve(pts, {stroke: \"#E0A800\", \"stroke-width\": 3, \"stroke-dasharray\": \"9 8\"}, far);\n    }\n    if (pinPos && pinPos.alt > 0) {\n      const q = Q(thOf(pinPos.az), pinPos.alt);\n      sunSymbol(side(q), q[0], q[1], 14, 0.45);\n      txt(g, q[0], q[1] + (Math.hypot(q[0] - z[0], q[1] - z[1]) < 90 ? 44 : -30), \"\ud83d\udccc \" + clockText(st.pin), Object.assign({\"font-size\": 16, \"text-anchor\": \"middle\", fill: \"#7a6200\"}, halo));\n    }\n    if (up) {\n      const th = thOf(pos.az), q = Q(th, pos.alt), o = at(0, 0, 0), layer = side(q);\n      curve([o, Q(th, 0)], {stroke: \"#E0A800\", \"stroke-width\": 4, \"stroke-dasharray\": \"10 6\"}, layer);\n      if (st.fists) {\n        curve(range(0, pos.alt, 1).concat([pos.alt]).map((h) => Q(th, h)), {stroke: \"#9a7400\", \"stroke-width\": 3, \"stroke-dasharray\": \"2 6\", \"stroke-linecap\": \"round\"}, layer);\n        for (let n = 10; n < pos.alt - 5; n += 10) { const p = Q(th, n);\n          el(\"circle\", {cx: p[0], cy: p[1], r: 6, fill: \"#fff\", stroke: \"#9a7400\", \"stroke-width\": 2.5}, layer);\n          txt(layer, p[0] + 14, p[1] + 6, String(n / 10), Object.assign({\"font-size\": 17, \"font-weight\": 700, fill: \"#9a7400\"}, halo)); }\n      }\n      // the Sun's angle at the student's feet: the line to the Sun, and an arc up to it from the ground\n      const dx = o[0] - q[0], dy = o[1] - q[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;\n      if (st.direct || st.energy) beam((x, y, zz) => at(x, y, zz), th * rad, pos, far, layer);\n      else el(\"line\", {class: \"toSun\", x1: f(q[0]), y1: f(q[1]), x2: f(o[0]), y2: f(o[1]), stroke: \"#F28C28\", \"stroke-width\": 4}, layer);\n      curve(range(0, pos.alt, 1).concat([pos.alt]).map((h) => Q(th, h, 0.36)), {class: \"sunAngle\", stroke: \"#222\", \"stroke-width\": 3}, layer);\n      sunSymbol(layer, q[0], q[1], 18);\n      label(Q(th, pos.alt / 2, 0.5), st.answers ? Math.round(pos.alt) + \"\u00b0\" : \"?\", {class: \"angleText\", fill: \"#222\"});\n      if (st.fists && st.answers) txt(g, q[0], q[1] - 40, fistText(pos.alt), Object.assign({\"font-size\": 18, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#9a7400\"}, halo));\n    }\n    // labels last, so they stay readable: compass points, and degrees on whichever edge of the lines is farthest out\n    [[\"E\", -90], [\"SE\", -45], [\"S\", 0], [\"SW\", 45], [\"W\", 90], [\"N\", 180]].forEach(([t, th]) => label(Q(th, 0, 1.1), t, {class: \"compass\", \"data-k\": t, fill: t === \"N\" ? \"#D7263D\" : \"#222\"}));\n    const xOf = (t) => Q(t, 0)[0] - CX, edge = Math.abs(xOf(0)) > Math.abs(xOf(90)) ? 0 : xOf(90) * xOf(0) > 0 ? -90 : 90;   // E or W: the one away from S\n    [10, 20, 30, 40, 50].forEach((h) => { const q = Q(edge, h); label([q[0] + (q[0] < CX ? -30 : 30), q[1]], h + \"\u00b0\", {\"font-size\": 16, \"font-weight\": 400, fill: \"#333\"}); });\n    label([z[0], z[1] - 26], \"straight overhead (90\u00b0)\", {\"font-size\": 17, \"font-weight\": 400, fill: \"#1d5c93\"});\n    if (!up) label([CX, 330], \"The Sun is down (below the horizon).\", {\"font-size\": 28});\n    txt(g, 24, 34, \"Drag the dome to turn it.\", {\"font-size\": 17, fill: \"#555\"});\n    txt(g, CX, 712, \"The student is facing south.\", {\"font-size\": 19, \"text-anchor\": \"middle\", fill: \"#5a3d1e\"});\n  }\n\n  function renderDome(pos, pinPos) {\n    const t = turned();\n    homeG.style.display = t ? \"none\" : \"\"; turnG.style.display = t ? \"\" : \"none\"; $(\"viewBtn\").hidden = !t;\n    if (t) { renderTurned(pos, pinPos); return; }\n    dyn.replaceChildren(); dynTop.replaceChildren();\n    const up = pos.alt > 0;\n    const sky = up ? \"#EAF3FB\" : \"#C9CED6\", band = up ? \"#D3E3F3\" : \"#B7BEC9\";\n    skyBack.setAttribute(\"fill\", sky); skyBand.setAttribute(\"fill\", band); skyFront.setAttribute(\"fill\", band);\n    if (st.path) {                              // today's whole path, sunrise to sunset\n      let runs = [], cur = null;\n      for (let m = 0; m <= 1440; m += 4) {\n        const p = sunPos((m));\n        if (p.alt > 0) { (cur || (cur = runs[runs.length] = [])).push(P(thOf(p.az), p.alt)); } else cur = null;\n      }\n      runs.forEach((r) => el(\"path\", {d: line(r), fill: \"none\", stroke: \"#E0A800\", \"stroke-width\": 3, \"stroke-dasharray\": \"9 8\"}, dyn));\n    }\n    if (pinPos && pinPos.alt > 0) {\n      const q = P(thOf(pinPos.az), pinPos.alt);\n      sunSymbol(dyn, q[0], q[1], 14, 0.45);\n      txt(dynTop, q[0], q[1] - 30, \"\ud83d\udccc \" + clockText(st.pin), {\"font-size\": 16, \"text-anchor\": \"middle\", fill: \"#7a6200\"});\n    }\n    if (!up) {\n      txt(dynTop, CX, 330, \"The Sun is down (below the horizon).\", {\"font-size\": 28, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#333\"});\n      return;\n    }\n    const th = thOf(pos.az), g0 = P(th, 0), s = P(th, pos.alt);\n    el(\"line\", {x1: CX, y1: CY, x2: g0[0], y2: g0[1], stroke: \"#E0A800\", \"stroke-width\": 4, \"stroke-dasharray\": \"10 6\"}, dyn);\n    if (st.fists) {\n      el(\"path\", {d: line(range(0, pos.alt, 1).concat([pos.alt]).map((h) => P(th, h))), fill: \"none\", stroke: \"#9a7400\",\n        \"stroke-width\": 3, \"stroke-dasharray\": \"2 6\", \"stroke-linecap\": \"round\"}, dyn);\n      for (let k = 10; k < pos.alt - 5; k += 10) {\n        const p = P(th, k), right = th < 0;\n        el(\"circle\", {cx: p[0], cy: p[1], r: 6, fill: \"#fff\", stroke: \"#9a7400\", \"stroke-width\": 2.5}, dyn);\n        txt(dyn, p[0] + (right ? 14 : -14), p[1] + 6, String(k / 10), {\"font-size\": 17, \"font-weight\": 700, fill: \"#9a7400\",\n          \"text-anchor\": right ? \"start\" : \"end\"});\n      }\n    }\n    if (st.direct || st.energy) beam((x, y, z) => [CX + R * x, CY - R * (y * cE + z * sE)], warp(th) * rad, pos, dyn, dyn);\n    sunSymbol(dyn, s[0], s[1], 18);\n    if (st.fists && st.answers) {\n      const right = th < 0;\n      txt(dynTop, s[0] + (right ? 40 : -40), s[1] - 26, fistText(pos.alt), {\"font-size\": 18, \"font-weight\": 700, fill: \"#9a7400\",\n        \"text-anchor\": right ? \"start\" : \"end\"});\n    }\n  }\n\n  // ---------- sunlight at the student's feet, on the dome (Adam, 12/6 12:04) ----------\n  // Always 5 parallel arrows (the most on the energy balance), in the same view whether or not the dome was dragged, landing\n  // on a row of ground squares under the student. The squares are coloured like the How direct? strip: straight overhead the\n  // same sunlight would cover 2 squares at full colour; lower, it spreads over more squares and each one is paler.\n  // H(x, y, z): x = west, y = up, z = south (1 = the dome's radius) -> screen. a: the Sun's direction as this view draws it.\n  function beam(H, a, pos, patchLayer, arrowLayer) {\n    // a strip of squares 3 wide (the beam's width) and N long, toward the Sun; the beam covers 2 squares lengthwise when\n    // straight overhead and 2 / sin(height) when lower\n    const sh = Math.sin(pos.alt * rad), chh = Math.cos(pos.alt * rad), N = 9, b = 0.085, Fp = 2 * b / Math.max(sh, 0.02);\n    const d = [Math.sin(a), Math.cos(a)], pp = [Math.cos(a), -Math.sin(a)];\n    const pt = (sa, w) => H(d[0] * sa + pp[0] * w, 0, d[1] * sa + pp[1] * w);\n    for (let i = 0; i < N; i++) for (let jw = -1.5; jw < 1.5; jw++) {\n      const s0 = (i - (N - 1) / 2) * b - b / 2, w0 = jw * b, cov = Math.max(0, Math.min(s0 + b, Fp / 2) - Math.max(s0, -Fp / 2)) / b;\n      const c = [pt(s0, w0), pt(s0 + b, w0), pt(s0 + b, w0 + b), pt(s0, w0 + b)];\n      el(\"polygon\", {points: c.map((q) => f(q[0]) + \",\" + f(q[1])).join(\" \"), fill: mix(cov * sh), stroke: \"#7A5230\", \"stroke-width\": 1.5}, patchLayer);\n    }\n    // 5 parallel arrows landing across the lit part, spread mostly across its width so they stay apart in any view\n    const u = [chh * Math.sin(a), sh, chh * Math.cos(a)], span = Math.min(Fp * 0.8, N * b);\n    for (let k = 0; k < 5; k++) {\n      const sa = (k / 4 - 0.5) * span * 0.6, wa = (k / 4 - 0.5) * b * 2.6, e = [d[0] * sa + pp[0] * wa, 0, d[1] * sa + pp[1] * wa];\n      const A0 = H(e[0] + 0.8 * u[0], 0.8 * u[1], e[2] + 0.8 * u[2]), B0 = H(e[0] + 0.02 * u[0], 0.02 * u[1], e[2] + 0.02 * u[2]);\n      el(\"line\", {x1: f(A0[0]), y1: f(A0[1]), x2: f(B0[0]), y2: f(B0[1]), stroke: \"#F28C28\", \"stroke-width\": 4, \"marker-end\": \"url(#arrD)\"}, arrowLayer);\n    }\n  }\n\n  // ---------- How direct? (three arrows on a row of squares) ----------\n  const dsvg = $(\"direct\");\n  arrowMarker(dsvg, \"arrS\", \"#F28C28\");\n  arrowMarker(dsvg, \"arrS2\", \"#F28C28\");\n  const ORANGE = [242, 140, 40], WHITE = [255, 255, 255];\n  const mix = (k) => { k = Math.max(0, Math.min(1, k)); return \"rgb(\" + WHITE.map((w, i) => Math.round(w + (ORANGE[i] - w) * k)).join(\",\") + \")\"; };\n  let clipN = 0;\n  function strip(parent, y0, H, pos, label) {\n    const N = 14, X0 = 42, W = 616, B = W / N, BH = 34, yg = y0 + H - 100;\n    txt(parent, X0, y0 + 22, label, {\"font-size\": 20, \"font-weight\": 700, fill: \"#333\"});\n    const boxes = [];\n    for (let i = 0; i < N; i++) boxes.push(el(\"rect\", {x: X0 + i * B, y: yg, width: B, height: BH, fill: \"#fff\", stroke: \"#7A5230\", \"stroke-width\": 2}, parent));\n    if (pos.alt <= 0) {\n      txt(parent, X0 + W / 2, (y0 + yg) / 2 + 10, \"The Sun is down: no sunlight lands here.\", {\"font-size\": 22, \"text-anchor\": \"middle\", fill: \"#555\"});\n      return;\n    }\n    const h = pos.alt * rad, sh = Math.sin(h), ch = Math.cos(h), fromLeft = thOf(pos.az) < 0;   // morning Sun is east = left\n    const mid = X0 + W / 2, F = 2 * B / sh, a = mid - F / 2, b = mid + F / 2;\n    boxes.forEach((r, i) => { const x = X0 + i * B, c = Math.max(0, Math.min(x + B, b) - Math.max(x, a)) / B; r.setAttribute(\"fill\", mix(c * sh)); });\n    const id = \"clip\" + (++clipN);\n    el(\"rect\", {x: X0 - 6, y: y0 + 34, width: W + 12, height: yg - y0 - 34 + 1}, el(\"clipPath\", {id}, el(\"defs\", {}, parent)));\n    const g = el(\"g\", {\"clip-path\": `url(#${id})`}, parent);\n    const dx = fromLeft ? ch : -ch, Lr = (yg - y0) / sh + 20;\n    const start = (x) => [x - dx * Lr, yg - sh * Lr];\n    const sa = start(a), sb = start(b);\n    el(\"polygon\", {points: `${f(sa[0])},${f(sa[1])} ${f(a)},${yg} ${f(b)},${yg} ${f(sb[0])},${f(sb[1])}`, fill: \"rgba(255,194,14,0.22)\"}, g);\n    [a, mid, b].forEach((x) => { const s0 = start(x);\n      el(\"line\", {x1: f(s0[0]), y1: f(s0[1]), x2: f(x - dx * 3), y2: f(yg - sh * 3), stroke: \"#F28C28\", \"stroke-width\": 5, \"marker-end\": \"url(#arrS)\"}, g); });\n    // the angle at the ground\n    const rA = 46, sgn = fromLeft ? -1 : 1, ax = (fromLeft ? a : b);\n    const p1 = [ax + sgn * rA, yg], p2 = [ax + sgn * rA * ch, yg - rA * sh];\n    el(\"path\", {d: `M${f(p1[0])},${f(p1[1])} A${rA},${rA} 0 0 ${fromLeft ? 1 : 0} ${f(p2[0])},${f(p2[1])}`, fill: \"none\", stroke: \"#333\", \"stroke-width\": 2.5}, g);\n    const hb = h / 2, lx = ax + sgn * (rA + 30) * Math.cos(hb), ly = yg - (rA + 30) * Math.sin(hb) + 6;\n    txt(g, f(lx), f(ly), st.answers ? Math.round(pos.alt) + \"\u00b0\" : \"?\", {\"font-size\": 18, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#333\"});\n    const n = F / B;\n    txt(parent, X0 + W / 2, yg + BH + 28, n > N ? \"The same sunlight spreads over more than \" + N + \" squares.\"\n      : \"The same sunlight lands on about \" + halves(n) + \" squares.\", {\"font-size\": 20, \"text-anchor\": \"middle\", fill: \"#333\"});\n    if (n > 2.25) txt(parent, X0 + W / 2, yg + BH + 54, \"Spread out, so each square gets less.\", {\"font-size\": 18, \"text-anchor\": \"middle\", fill: \"#C46A12\", \"font-weight\": 600});\n  }\n  function renderDirect(pos, pinPos) {\n    dsvg.querySelectorAll(\":scope > g\").forEach((n) => n.remove());\n    const g = el(\"g\", {}, dsvg);\n    txt(g, 28, 46, \"\u2461 How direct?\", {\"font-size\": 30, \"font-weight\": 700, fill: \"#C46A12\"});\n    // reference: straight overhead = 2 bright squares (kit energy patch)\n    const RX = 470, RY = 112, RB = 34;\n    for (let i = 0; i < 5; i++) el(\"rect\", {x: RX + i * RB, y: RY, width: RB, height: 24, fill: i === 1 || i === 2 ? mix(1) : \"#fff\", stroke: \"#7A5230\", \"stroke-width\": 1.5}, g);\n    [RX + RB, RX + 2 * RB, RX + 3 * RB].forEach((x) => el(\"line\", {x1: x, y1: 66, x2: x, y2: RY - 3, stroke: \"#F28C28\", \"stroke-width\": 3.5, \"marker-end\": \"url(#arrS2)\"}, g));\n    txt(g, 28, 96, \"If the Sun were straight overhead\", {\"font-size\": 17, fill: \"#444\"});\n    txt(g, 28, 120, \"(never in NYC): 2 bright squares.\", {\"font-size\": 17, fill: \"#444\"});\n    el(\"line\", {x1: 20, y1: 152, x2: 680, y2: 152, stroke: \"#ddd\", \"stroke-width\": 2}, g);\n    if (pinPos) {\n      strip(g, 162, 270, pinPos, \"\ud83d\udccc \" + clockText(st.pin) + (pinPos.alt > 0 && st.answers ? \" \u00b7 \" + Math.round(pinPos.alt) + \"\u00b0 high\" : \"\"));\n      strip(g, 440, 280, pos, \"Now \u00b7 \" + clockText(st.min) + (pos.alt > 0 && st.answers ? \" \u00b7 \" + Math.round(pos.alt) + \"\u00b0 high\" : \"\"));\n    } else {\n      strip(g, 170, 520, pos, clockText(st.min) + (pos.alt > 0 && st.answers ? \" \u00b7 \" + Math.round(pos.alt) + \"\u00b0 high\" : \"\"));\n    }\n  }\n\n  // ---------- energy at the ground (Lesson 9's model and arrows; ?energy=on) ----------\n  // NYC on the equinox, hours by the Sun. Sunlight in goes with the Sun's height (noon = 1). Heat out = 0.15 x the ground's\n  // temperature, which changes by in - out; run for 40 days so every day is the same. Coldest about 6:20 AM, warmest about 3:30 PM.\n  const sunIn = (t) => Math.max(0, Math.cos(Math.PI * (t - 12) / 12));\n  const heatOut = (() => {\n    const RATE = 0.15, N = 960, dt = 24 / N; let T = 0.32 / RATE, a = [];\n    for (let d = 0; d < 40; d++) { a = []; for (let i = 0; i < N; i++) { a.push(T); T += dt * (sunIn(i * dt) - RATE * T); } }\n    a.push(a[0]);\n    return (t) => { t = ((t % 24) + 24) % 24; const i = Math.min(N - 1, Math.floor(t / dt)); return RATE * (a[i] + (a[i + 1] - a[i]) * (t / dt - i)); };\n  })();\n  const arrowsFor = (x) => Math.round(x / 0.2 + 1e-9);\n  function heatAt(min) { const t = min / 60; return { in: arrowsFor(sunIn(t)), out: Math.max(1, arrowsFor(heatOut(t))) }; }\n  function wavyUp(parent, x, y1, y2) {\n    const head = 24, end = y2 + head * 0.8, n = 6, h = (y1 - end) / n; let d = `M${x},${y1}`;\n    for (let i = 0; i < n; i++) d += ` Q${f(x + (i % 2 ? -2 : 2) * 8)},${f(y1 - h * (i + 0.5))} ${x},${f(y1 - h * (i + 1))}`;\n    el(\"path\", {d, fill: \"none\", stroke: \"#D7263D\", \"stroke-width\": 6, \"stroke-linejoin\": \"round\"}, parent);\n    el(\"polygon\", {points: `${x},${y2} ${f(x - head * 0.45)},${f(end + 2)} ${f(x + head * 0.45)},${f(end + 2)}`, fill: \"#D7263D\"}, parent);\n  }\n  function renderEnergy(pos) {\n    dsvg.querySelectorAll(\":scope > g\").forEach((n) => n.remove());\n    const g = el(\"g\", {}, dsvg), h = heatAt(st.min), up = pos.alt > 0;\n    txt(g, 28, 46, \"Energy at the ground in NYC\", {\"font-size\": 30, \"font-weight\": 700, fill: \"#333\"});\n    txt(g, 28, 80, \"More arrows = more energy\", {\"font-size\": 19, fill: \"#555\"});\n    const B = {x: 24, y: 100, w: 652, h: 560}, gy = B.y + B.h - 80, mid = B.x + B.w / 2;\n    // the Sun's side gets the sunlight: east (left) before noon, west (right) after\n    const inLeft = ((st.min % 1440) + 1440) % 1440 < 720, inX = inLeft ? B.x : mid, outX = inLeft ? mid : B.x, half = B.w / 2;\n    el(\"rect\", {x: B.x, y: B.y, width: B.w, height: B.h, rx: 16, fill: up ? \"#fff\" : \"#E3E6EE\"}, g);\n    el(\"rect\", {x: B.x, y: gy, width: B.w, height: B.y + B.h - gy, fill: \"#7A5230\"}, g);\n    txt(g, mid, B.y + B.h - 26, \"ground\", {\"font-size\": 22, \"font-weight\": 600, fill: \"#fff\", \"text-anchor\": \"middle\"});\n    el(\"line\", {x1: mid, y1: B.y + 12, x2: mid, y2: gy, stroke: \"#999\", \"stroke-width\": 2, \"stroke-dasharray\": \"6 7\"}, g);\n    txt(g, inX + half / 2, B.y + 40, \"Sunlight IN\", {\"font-size\": 26, \"font-weight\": 700, fill: \"#A8500A\", \"text-anchor\": \"middle\"});\n    txt(g, outX + half / 2, B.y + 40, \"Heat OUT\", {\"font-size\": 26, \"font-weight\": 700, fill: \"#B3152B\", \"text-anchor\": \"middle\"});\n    const top = B.y + 64;\n    if (up && h.in) {\n      const id = \"clipE\" + (++clipN);\n      el(\"rect\", {x: inX + 4, y: top, width: half - 8, height: gy - top + 2}, el(\"clipPath\", {id}, el(\"defs\", {}, g)));\n      const cg = el(\"g\", {\"clip-path\": `url(#${id})`}, g), a = Math.max(pos.alt, 4) * rad, dx = (inLeft ? 1 : -1) * Math.cos(a), dy = Math.sin(a);\n      const L = 900;\n      for (let k = 0; k < h.in; k++) {\n        const x = inX + half * (0.5 + (k - (h.in - 1) / 2) * 0.17), tip = [x, gy + 2];\n        el(\"line\", {x1: f(tip[0] - dx * L), y1: f(tip[1] - dy * L), x2: f(tip[0] - dx * 18), y2: f(tip[1] - dy * 18), stroke: \"#F28C28\", \"stroke-width\": 7}, cg);\n        const p = (r, t) => f(tip[0] + r * Math.cos(t)) + \",\" + f(tip[1] + r * Math.sin(t)), ang = Math.atan2(dy, dx);\n        el(\"polygon\", {points: [tip[0] + \",\" + tip[1], p(24, ang + Math.PI - 0.42), p(24, ang + Math.PI + 0.42)].join(\" \"), fill: \"#F28C28\"}, cg);\n      }\n    }\n    for (let k = 0; k < h.out; k++) wavyUp(g, Math.round(outX + half * (0.5 + (k - (h.out - 1) / 2) * 0.22)), gy, top);\n    if (!up) txt(g, inX + half / 2, (top + gy) / 2, \"Sun not up\", {\"font-size\": 22, fill: \"#666\", \"text-anchor\": \"middle\"});\n    el(\"rect\", {x: B.x, y: B.y, width: B.w, height: B.h, rx: 16, fill: \"none\", stroke: \"#444\", \"stroke-width\": 4}, g);\n    if (st.count) {   // counting: the counted side is outlined, the other side fades (Adam, 12/6 12:54)\n      const cx = st.count === \"in\" ? inX : outX, ox = st.count === \"in\" ? outX : inX;\n      el(\"rect\", {x: ox, y: B.y, width: half, height: B.h, fill: \"#fff\", opacity: 0.78}, g);\n      el(\"rect\", {x: cx + 4, y: B.y + 4, width: half - 8, height: B.h - 8, rx: 14, fill: \"none\", stroke: \"#FFC20E\", \"stroke-width\": 9}, g);\n    }\n  }\n  let locked = false;                           // the page around it can freeze the time while a student counts\n  window.addEventListener(\"message\", (e) => {\n    const m = e.data || {};\n    if (m.setMin != null) { setPlaying(false); let v = +m.setMin; if (st.long && v < LO) v += 1440; st.min = Math.max(LO, Math.min(HI, v)); render(); }\n    if (\"count\" in m) { st.count = m.count || null; if (st.energy) render(); }\n    if (\"energy\" in m) { st.energy = !!m.energy; layout(); render(); }\n    if (\"focus\" in m) document.body.classList.toggle(\"focusE\", !!m.focus);\n    if (\"lock\" in m) { $(\"slider\").disabled = !!m.lock; locked = !!m.lock; }\n  });\n\n  // ---------- render + controls ----------\n  function render() {\n    const pos = sunPos((st.min)), pinPos = st.pin == null ? null : sunPos((st.pin));\n    // The dome and the readout count the Sun as up from true sunrise to true sunset (\u22120.83\u00b0: refraction + the Sun's radius), drawn\n    // sitting on the horizon; so at 6:00 AM the Sun shows rising in the east, not \"down\" (Adam, 12/11). The energy views keep pos.\n    const seen = pos.alt > -0.833 && pos.alt <= 0 ? Object.assign({}, pos, { alt: 0.01 }) : pos;\n    $(\"rTime\").textContent = clockText(st.min);\n    $(\"clock\").textContent = clockText(st.min);\n    const up = seen.alt > 0;\n    $(\"rDir\").textContent = st.answers ? (up ? dirLabel(pos.az) : \"down\") : \"?\";\n    $(\"rHigh\").textContent = st.answers ? (up ? Math.round(pos.alt) + \"\u00b0\" : \"\u2014\") : \"?\";\n    $(\"rDir\").classList.toggle(\"hidden\", !st.answers); $(\"rHigh\").classList.toggle(\"hidden\", !st.answers);\n    $(\"slider\").value = st.min;\n    document.querySelectorAll(\"button.per\").forEach((b) => b.classList.toggle(\"on\", Math.abs(+b.dataset.min - st.min) < 0.5));\n    renderDome(seen, pinPos);\n    if (st.energy) renderEnergy(pos); else if (st.direct) renderDirect(pos, pinPos);\n    if (window.parent !== window) window.parent.postMessage({ src: \"suntracker\", min: st.min }, \"*\");\n  }\n  function layout() {\n    $(\"paneDirect\").hidden = !(st.direct || st.energy);\n    $(\"main\").classList.toggle(\"two\", st.direct || st.energy);\n    $(\"dirBtn\").classList.toggle(\"on\", st.direct);\n    $(\"ansBtn\").classList.toggle(\"on\", st.answers);\n    $(\"fistBtn\").classList.toggle(\"on\", st.fists);\n    $(\"pathBtn\").classList.toggle(\"on\", st.path);\n    $(\"pinBtn\").classList.toggle(\"on\", st.pin != null);\n    $(\"pinBtn\").textContent = st.pin == null ? \"\ud83d\udccc Pin this time\" : \"\ud83d\udccc Unpin \" + clockText(st.pin);\n  }\n  const per = $(\"periods\");\n  PERIODS.forEach(([name, m]) => {\n    const b = document.createElement(\"button\");\n    b.className = \"per\"; b.dataset.min = m; b.textContent = name || clockText(m).replace(/ [AP]M$/, \"\");\n    b.addEventListener(\"click\", () => { setPlaying(false); st.min = m; render(); });\n    per.appendChild(b); per.appendChild(document.createTextNode(\" \"));\n  });\n  $(\"slider\").addEventListener(\"input\", (e) => { setPlaying(false); st.min = +e.target.value; render(); });\n  $(\"ansBtn\").addEventListener(\"click\", () => { st.answers = !st.answers; layout(); render(); });\n  $(\"fistBtn\").addEventListener(\"click\", () => { st.fists = !st.fists; layout(); render(); });\n  $(\"pathBtn\").addEventListener(\"click\", () => { st.path = !st.path; layout(); render(); });\n  $(\"dirBtn\").addEventListener(\"click\", () => { st.direct = !st.direct; layout(); render(); });\n  $(\"pinBtn\").addEventListener(\"click\", () => { st.pin = st.pin == null ? Math.round(st.min) : null; layout(); render(); });\n  $(\"viewBtn\").addEventListener(\"click\", () => { st.cam = Object.assign({}, HOME); render(); });\n  let drag = null;                              // mouse or touch: the near side follows the finger; dragging down looks from higher up\n  dome.addEventListener(\"pointerdown\", (e) => { if (drag || e.button) return; drag = {id: e.pointerId, x: e.clientX, y: e.clientY, a: st.cam.a, e: st.cam.e}; try { dome.setPointerCapture(e.pointerId); } catch (x) {} });\n  dome.addEventListener(\"pointermove\", (e) => {\n    if (!drag || e.pointerId !== drag.id) return;\n    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;\n    if (!drag.on && Math.hypot(dx, dy) < 4) return;   // a tap isn't a turn\n    drag.on = true; st.cam = {a: drag.a + dx * 0.4, e: clampE(drag.e + dy * 0.3)}; render();\n  });\n  [\"pointerup\", \"pointercancel\"].forEach((n) => dome.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) drag = null; }));\n  $(\"fsBtn\").addEventListener(\"click\", toggleFs);\n  function toggleFs() { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); }\n\n  let last = null;\n  function frame(ts) {\n    if (!st.playing) return;\n    if (last != null) { st.min += (ts - last) / 1000 * 20; if (st.min > HI) st.min = LO; }   // 20 minutes of sky per second\n    last = ts; render(); requestAnimationFrame(frame);\n  }\n  function setPlaying(p) {\n    st.playing = p; last = null;\n    $(\"play\").classList.toggle(\"on\", p); $(\"play\").textContent = p ? \"\u275a\u275a Pause\" : \"\u25b6 Play\";\n    if (p) requestAnimationFrame(frame); else { st.min = Math.round(st.min); }\n  }\n  $(\"play\").addEventListener(\"click\", () => setPlaying(!st.playing));\n  document.addEventListener(\"keydown\", (e) => {\n    if (e.target.tagName === \"INPUT\" || locked) return;\n    if (e.key === \" \") { e.preventDefault(); setPlaying(!st.playing); }\n    else if (e.key === \"ArrowRight\") { setPlaying(false); st.min = Math.min(HI, st.min + 5); render(); }\n    else if (e.key === \"ArrowLeft\") { setPlaying(false); st.min = Math.max(LO, st.min - 5); render(); }\n    else if (e.key === \"f\" || e.key === \"F\") toggleFs();\n  });\n\n  layout(); render();\n})();\n</script>\n</body>\n</html>\n", "globe": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta name=\"robots\" content=\"noindex, nofollow\">\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>One Day in NYC</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap\" rel=\"stylesheet\">\n<style>\n  :root { --font: Lexend, \"Segoe UI\", Helvetica, Arial, sans-serif; }\n  html, body { margin: 0; height: 100%; background: #fff; font-family: var(--font); color: #222; }\n  body { display: flex; flex-direction: column; }\n  header { display: flex; align-items: center; justify-content: space-between; padding: 14px 28px 4px; gap: 20px; flex-wrap: wrap; }\n  h1 { font-size: clamp(22px, 2.6vw, 40px); margin: 0; font-weight: 700; }\n  .readout { display: flex; align-items: center; gap: 14px; border: 3px solid #1F8A9E; border-radius: 12px; padding: 6px 16px; }\n  .readout .q { color: #1F8A9E; font-weight: 600; font-size: 18px; }\n  .readout .a { color: #1F8A9E; font-weight: 700; font-size: 24px; min-width: 120px; }\n  .readout .ph { color: #555; font-size: 18px; min-width: 90px; }\n  main { flex: 1 1 auto; min-height: 0; display: grid; gap: 6px 14px; padding: 0 16px; }\n  .pane { min-width: 0; min-height: 0; display: flex; }\n  .pane[hidden] { display: none; }\n  .pane svg { width: 100%; height: 100%; display: block; }\n  svg text { font-family: var(--font); }\n  .bar { display: flex; gap: 8px; align-items: center; justify-content: flex-start;\n         padding: 6px 14px 8px; border-top: 1px solid #ddd; }\n  .bar button, .bar summary { font-family: var(--font); font-size: 16px; padding: 6px 12px; border-radius: 8px;\n                border: 2px solid #444; background: #fff; cursor: pointer; color: #222; }\n  .bar button:hover, .bar summary:hover { background: #f2f2f2; }\n  .bar button.on { background: #444; color: #fff; }\n  .bar button.play { min-width: 100px; font-weight: 700; border-color: #E0A800; color: #9a7400; }\n  .bar button.play.on { background: #E0A800; color: #fff; }\n  .bar button.view { border-color: #1F8A9E; color: #1F8A9E; }\n  .bar button.view.on { background: #1F8A9E; color: #fff; }\n  .bar input[type=range] { width: min(260px, 22vw); accent-color: #E0A800; height: 26px; }\n  .menu { position: relative; }\n  .menu summary { list-style: none; user-select: none; }\n  .menu summary::-webkit-details-marker { display: none; }\n  .menu[open] summary { background: #444; color: #fff; }\n  .menu .panel { position: absolute; bottom: calc(100% + 8px); left: 0; z-index: 10; min-width: 190px;\n                 display: flex; flex-direction: column; gap: 6px; padding: 8px; background: #fff;\n                 border: 1px solid #bbb; border-radius: 10px; box-shadow: 0 6px 18px rgba(0,0,0,.18); }\n  .menu .panel button { text-align: left; white-space: nowrap; }\n</style>\n</head>\n<body>\n<div id=\"siteNav\" role=\"navigation\" style=\"flex:0 0 auto;display:flex;align-items:center;gap:14px;padding:6px 12px;background:#f1f4f8;border-bottom:1px solid #d5dbe3;font:15px/1.2 var(--font, system-ui, sans-serif);\"><a href=\"../index.html\" style=\"color:#1a4f8b;text-decoration:none;font-weight:600;padding:4px 10px;border:1px solid #b9c6d6;border-radius:6px;background:#fff;\">&larr; Home</a><span style=\"color:#555;\">Earth Science &middot; One Day in NYC</span></div><script>if(window.self!==window.top){var n=document.getElementById(\"siteNav\");if(n)n.remove();}</script>\n\n<header>\n  <h1>One Day in NYC</h1>\n  <div class=\"readout\">\n    <svg width=\"40\" height=\"40\" viewBox=\"0 0 40 40\" aria-hidden=\"true\">\n      <circle cx=\"20\" cy=\"20\" r=\"17\" fill=\"#3B82C4\"/><path d=\"M20,3 A17,17 0 0 1 20,37 Z\" fill=\"#2F3640\"/>\n      <circle cx=\"20\" cy=\"20\" r=\"17\" fill=\"none\" stroke=\"#1F8A9E\" stroke-width=\"3\"/>\n    </svg>\n    <span class=\"q\">Is the Sun up?</span><span class=\"a\" id=\"sunUp\">\u2014</span><span class=\"ph\" id=\"phase\">\u2014</span>\n  </div>\n</header>\n\n<main>\n  <div class=\"pane\" id=\"paneRot\"></div>\n  <div class=\"pane\" id=\"paneSide\"></div>\n  <div class=\"pane\" id=\"paneGraph\"></div>\n  <div class=\"pane\" id=\"paneEnergy\"></div>\n  <div class=\"pane\" id=\"paneFlat\"></div>\n  <div class=\"pane\" id=\"pane3d\"></div>\n</main>\n\n<div class=\"bar\">\n  <button id=\"play\" class=\"play\">\u25b6 Play</button>\n  <input id=\"slider\" type=\"range\" min=\"0\" max=\"24\" step=\"0.05\" value=\"0\" aria-label=\"Time of day\">\n  <details class=\"menu\"><summary>Jump \u25b4</summary><div class=\"panel\">\n    <button data-jump=\"0\">midnight</button>\n    <button data-jump=\"6\">sunrise</button>\n    <button data-jump=\"9\">morning</button>\n    <button data-jump=\"12\">noon</button>\n    <button data-jump=\"18\">sunset</button>\n  </div></details>\n  <details class=\"menu\"><summary>Speed \u25b4</summary><div class=\"panel\">\n    <button data-speed=\"0.5\">slow</button>\n    <button data-speed=\"1.2\" class=\"on\">normal</button>\n    <button data-speed=\"3\">fast</button>\n  </div></details>\n  <details class=\"menu\"><summary>Lines \u25b4</summary><div class=\"panel\">\n    <button data-path=\"hide\">hide</button>\n    <button data-path=\"trace\" class=\"on\">draw as we go</button>\n    <button data-path=\"whole\">whole day</button>\n  </div></details>\n  <details class=\"menu\"><summary>Views \u25b4</summary><div class=\"panel\">\n    <button class=\"view\" data-pane=\"paneRot\">Earth from space</button>\n    <button class=\"view\" data-pane=\"paneSide\">side view</button>\n    <button class=\"view\" data-pane=\"paneGraph\">temperature</button>\n    <button class=\"view\" data-pane=\"paneEnergy\">sunlight in / heat out</button>\n    <button class=\"view\" data-pane=\"paneFlat\">facing south</button>\n    <button class=\"view\" data-pane=\"pane3d\">3D</button>\n  </div></details>\n  <details class=\"menu\"><summary>More \u25b4</summary><div class=\"panel\">\n    <button id=\"dirBtn\">How direct? (3D)</button>\n    <button id=\"nightBtn\">skip the night</button>\n    <button id=\"sunBtn\">Sun on the left</button>\n    <button id=\"capBtn\" class=\"on\">captions</button>\n  </div></details>\n  <button id=\"fsBtn\" title=\"full screen (F)\">\u26f6</button>\n</div>\n\n<script>\n(function () {\n  const NS = \"http://www.w3.org/2000/svg\";\n  const $ = (id) => document.getElementById(id);\n  const el = (tag, attrs, parent) => {\n    const e = document.createElementNS(NS, tag);\n    for (const k in attrs) e.setAttribute(k, attrs[k]);\n    if (parent) parent.appendChild(e);\n    return e;\n  };\n  const txt = (parent, x, y, s, attrs) => { const e = el(\"text\", Object.assign({x, y}, attrs || {}), parent); e.textContent = s; return e; };\n  const f = (n) => n.toFixed(1);\n\n  // ---------- astronomy (no tilt, as in U3: equinox everywhere) ----------\n  // Local frame: x = east, y = north, z = up. Hour angle H = 15\u00b0 \u00d7 (hours from noon).\n  const LAT = 40.7 * Math.PI / 180;     // NYC\n  const sunDir = (t) => { const h = (15 * (t - 12)) * Math.PI / 180;\n    return [-Math.sin(h), -Math.cos(h) * Math.sin(LAT), Math.cos(h) * Math.cos(LAT)]; };\n  const SUNRISE = 6, SUNSET = 18;\n\n  // ---------- energy model: sunlight in, heat out, temperature (shared by the temperature and in/out views) ----------\n  // Sunlight in \u221d sin(Sun's height) (noon = 1, 0 at night). Heat out grows with temperature (out = RATE \u00d7 T).\n  // Temperature changes by (in \u2212 out): it rises while in > out and falls while out > in, so the warmest and\n  // coldest moments are exactly where the two curves cross, and over a whole day in = out (the areas match).\n  // RATE sets the lag: 0.15/h puts the warmest time mid-afternoon (~3:30) and the coldest just after sunrise.\n  const SUN_IN = (t) => Math.max(0, Math.cos(Math.PI * (t - 12) / 12));\n  const MODEL = (() => {\n    const RATE = 0.15, N = 960, dt = 24 / N; let T = 0.32 / RATE, arr = [];\n    for (let d = 0; d < 40; d++) { arr = []; for (let i = 0; i < N; i++) { arr.push(T); T += dt * (SUN_IN(i * dt) - RATE * T); } }\n    arr.push(arr[0]);\n    let mn = Infinity, mx = -Infinity, tMin = 0, tMax = 0;\n    arr.forEach((v, i) => { if (v < mn) { mn = v; tMin = i * dt; } if (v > mx) { mx = v; tMax = i * dt; } });\n    const at = (t) => { const u = Math.min(N, Math.max(0, t / dt)), i = Math.min(N - 1, Math.floor(u)), k = u - i; return arr[i] + (arr[i + 1] - arr[i]) * k; };\n    return { tMin, tMax,\n      out: (t) => RATE * at(t),                                // same units as SUN_IN\n      temp: (t) => 2 * (at(t) - mn) / (mx - mn) - 1 };         // \u22121 coldest \u2026 +1 warmest, for the graph\n  })();\n\n  // ---------- shared drawing helpers ----------\n  function sunSymbol(parent, r) {\n    const g = el(\"g\", {}, parent);\n    for (let i = 0; i < 8; i++) {\n      const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), px = -s, py = c, b1 = r + 5, b2 = r + 17, w = 6;\n      el(\"polygon\", {fill: \"#FFC20E\", points:\n        `${f(b1*c + w*px)},${f(b1*s + w*py)} ${f(b1*c - w*px)},${f(b1*s - w*py)} ${f(b2*c)},${f(b2*s)}`}, g);\n    }\n    el(\"circle\", {r, fill: \"#FFC20E\"}, g);\n    return g;\n  }\n  function starPath(cx, cy, ro, ri) {\n    let d = \"\";\n    for (let i = 0; i < 10; i++) { const r = i % 2 ? ri : ro, a = -Math.PI / 2 + i * Math.PI / 5;\n      d += (i ? \"L\" : \"M\") + f(cx + r * Math.cos(a)) + \",\" + f(cy + r * Math.sin(a)); }\n    return d + \"Z\";\n  }\n  function bubble(parent, cx, cy, lines) {          // Brain Frames thought bubble (view tag)\n    const g = el(\"g\", {}, parent);\n    const p = [[-95,0,30],[-55,-24,34],[0,-30,36],[55,-22,32],[92,2,27],[52,25,30],[-5,30,32],[-62,26,28],[-102,12,20]];\n    p.forEach(([x,y,r]) => el(\"circle\", {cx: cx+x, cy: cy+y, r, fill: \"#fff\", stroke: \"#444\", \"stroke-width\": 2.5}, g));\n    p.forEach(([x,y,r]) => el(\"circle\", {cx: cx+x, cy: cy+y, r: r-2.5, fill: \"#fff\"}, g));\n    el(\"ellipse\", {cx, cy, rx: 92, ry: 34, fill: \"#fff\"}, g);\n    el(\"circle\", {cx: cx-62, cy: cy+60, r: 8, fill: \"#fff\", stroke: \"#444\", \"stroke-width\": 2.5}, g);\n    el(\"circle\", {cx: cx-72, cy: cy+75, r: 4.5, fill: \"#fff\", stroke: \"#444\", \"stroke-width\": 2.5}, g);\n    lines.forEach((s, i) => txt(g, cx, cy - 4 + (i - (lines.length - 1) / 2) * 23, s, {\"font-size\": 17, \"text-anchor\": \"middle\", fill: \"#222\"}));\n  }\n  const DAY_SKY = [234, 243, 251], NIGHT_SKY = [47, 54, 64];\n  function skyColor(t) {                             // blends through twilight near sunrise/sunset\n    const k = Math.min(1, Math.max(0, sunDir(t)[2] / 0.16 + 0.5));\n    const c = NIGHT_SKY.map((n, i) => Math.round(n + (DAY_SKY[i] - n) * k));\n    return `rgb(${c[0]},${c[1]},${c[2]})`;\n  }\n  // Path points from sunrise up to time t (or the whole day)\n  function pathD(project, t0, t1, keep) {\n    let d = \"\";\n    for (let t = t0; t <= t1 + 1e-9; t += 0.1) {\n      const v = sunDir(t); if (keep && !keep(v)) { continue; }\n      const [x, y] = project(v); d += (d ? \"L\" : \"M\") + f(x) + \",\" + f(y);\n    }\n    return d;\n  }\n\n  // ---------- pane 1: facing south (seen from the north side) ----------\n  function makeFlatPane(host) {\n    const svg = el(\"svg\", {viewBox: \"0 0 800 640\", preserveAspectRatio: \"xMidYMid meet\"}, host);\n    const CX = 400, CY = 505, S = 320;\n    const P = (v) => [CX - S * v[0], CY - S * v[2]];     // east to the LEFT (you face south)\n    txt(svg, 400, 34, \"Facing south\", {\"font-size\": 26, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#222\"});\n    const sky = el(\"path\", {d: `M${CX-S},${CY} A${S},${S} 0 0 1 ${CX+S},${CY} Z`}, svg);\n    el(\"path\", {d: `M${CX-S},${CY} A${S},${S} 0 0 1 ${CX+S},${CY}`, fill: \"none\", stroke: \"#9DB7CF\", \"stroke-width\": 2.5}, svg);\n    // straight overhead\n    el(\"line\", {x1: CX, y1: CY, x2: CX, y2: CY - S, stroke: \"#888\", \"stroke-width\": 2.5, \"stroke-dasharray\": \"4 7\"}, svg);\n    el(\"circle\", {cx: CX, cy: CY - S, r: 6, fill: \"#666\"}, svg);\n    const ohLabel = txt(svg, CX, CY - S - 16, \"straight overhead\", {\"font-size\": 18, fill: \"#555\", \"text-anchor\": \"middle\"});\n    const ghost = el(\"path\", {fill: \"none\", stroke: \"#E0A800\", \"stroke-opacity\": 0.3, \"stroke-width\": 4, \"stroke-dasharray\": \"3 10\", \"stroke-linecap\": \"round\"}, svg);\n    const path = el(\"path\", {fill: \"none\", stroke: \"#E0A800\", \"stroke-width\": 5, \"stroke-dasharray\": \"14 10\"}, svg);\n    const noonLab = txt(svg, P(sunDir(12))[0] + 12, P(sunDir(12))[1] - 16, \"noon: highest, in the south\", {\"font-size\": 18, fill: \"#222\"});\n    // ground\n    el(\"line\", {x1: 40, y1: CY, x2: 760, y2: CY, stroke: \"#7A5230\", \"stroke-width\": 12}, svg);\n    const drop = el(\"line\", {stroke: \"#E0A800\", \"stroke-width\": 2.5, \"stroke-dasharray\": \"3 6\"}, svg);\n    const dropDot = el(\"circle\", {r: 5, fill: \"#E0A800\"}, svg);\n    el(\"path\", {d: starPath(CX, CY - 2, 12, 5), fill: \"#C2185B\", stroke: \"#fff\", \"stroke-width\": 2}, svg);\n    makeFigure(svg, 8)(P, [0, 0, -0.012], [0, 0, 1], [-1, 0, 0], 0.19, 1);      // the person at NYC, facing you\n    [[\"E\", CX - S], [\"S\", CX], [\"W\", CX + S]].forEach(([s, x]) =>\n      txt(svg, x, CY + 46, s, {\"font-size\": 28, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#222\"}));\n    txt(svg, CX + 26, CY + 44, \"NYC\", {\"font-size\": 16, \"font-weight\": 600, fill: \"#C2185B\"});\n    const sun = sunSymbol(svg, 24);\n    bubble(svg, 128, 92, [\"Standing in NYC,\", \"facing south\"]);\n    const cap = txt(svg, 400, 618, \"In NYC the Sun is never straight overhead, not even at noon.\", {\"font-size\": 19, \"font-style\": \"italic\", \"text-anchor\": \"middle\", fill: \"#444\"});\n    ghost.setAttribute(\"d\", pathD(P, SUNRISE, SUNSET));\n\n    return function update(t, o) {\n      sky.setAttribute(\"fill\", skyColor(t));\n      ohLabel.setAttribute(\"fill\", sunDir(t)[2] > 0 ? \"#555\" : \"#ccc\");\n      const up = t >= SUNRISE && t <= SUNSET;\n      path.style.display = o.path === \"hide\" ? \"none\" : \"\";\n      ghost.style.display = o.path === \"trace\" ? \"\" : \"none\";\n      path.setAttribute(\"d\", o.path === \"whole\" ? pathD(P, SUNRISE, SUNSET) : (up ? pathD(P, SUNRISE, t) : (t > SUNSET ? pathD(P, SUNRISE, SUNSET) : \"\")));\n      noonLab.style.display = (o.path === \"whole\" || (o.path === \"trace\" && t >= 12)) ? \"\" : \"none\";\n      noonLab.setAttribute(\"fill\", sunDir(t)[2] > 0 ? \"#222\" : \"#ccc\");\n      const [x, y] = P(sunDir(t));\n      [sun, drop, dropDot].forEach((e) => e.style.display = up ? \"\" : \"none\");\n      sun.setAttribute(\"transform\", `translate(${f(x)},${f(y)})`);\n      drop.setAttribute(\"x1\", x); drop.setAttribute(\"y1\", y + 24); drop.setAttribute(\"x2\", x); drop.setAttribute(\"y2\", CY - 6);\n      dropDot.setAttribute(\"cx\", x); dropDot.setAttribute(\"cy\", CY - 6);\n      cap.style.display = o.captions ? \"\" : \"none\";\n    };\n  }\n\n  // ---------- pane 2: 3D, from the northeast looking down a little ----------\n  function make3DPane(host, cfg) {\n    const svg = el(\"svg\", {viewBox: \"0 0 800 640\", preserveAspectRatio: \"xMidYMid meet\"}, host);\n    const CX = 400, CY = 430, S = 280;\n    const EL = 30 * Math.PI / 180, AZ = (cfg.sunRight ? 205 : -25) * Math.PI / 180;   // NE = U3p6-Sky-Dome-ENE.png; NW = its mirror\n    const se = Math.sin(EL), ce = Math.cos(EL), sa = Math.sin(AZ), ca = Math.cos(AZ);\n    const R3 = [sa, ca, 0], U3 = [-ca * se, sa * se, ce], C3 = [ca * ce, -sa * ce, se];\n    const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];\n    const P = (v) => [CX + S * dot(v, R3), CY - S * dot(v, U3)];\n    const front = (v) => dot(v, C3) > 0;\n    const ring = () => { let d = \"\"; for (let a = 0; a <= 360; a += 3) { const r = a * Math.PI / 180;\n      const [x, y] = P([Math.cos(r), Math.sin(r), 0]); d += (d ? \"L\" : \"M\") + f(x) + \",\" + f(y); } return d + \"Z\"; };\n\n    txt(svg, 400, 34, \"3D view\", {\"font-size\": 26, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#222\"});\n    const sky = el(\"path\", {d: `M${CX-S},${CY} A${S},${S} 0 0 1 ${CX+S},${CY} Z`}, svg);\n    el(\"path\", {d: ring(), fill: \"#E9DCCB\", stroke: \"#7A5230\", \"stroke-width\": 5}, svg);\n    const guide = (a, b) => { const [x1, y1] = P(a), [x2, y2] = P(b);\n      el(\"line\", {x1, y1, x2, y2, stroke: \"#7A5230\", \"stroke-opacity\": 0.35, \"stroke-width\": 2, \"stroke-dasharray\": \"8 7\"}, svg); };\n    guide([0, -1, 0], [0, 1, 0]); guide([1, 0, 0], [-1, 0, 0]);\n    // How direct? (cause \u2461): a square beam of sunlight from the Sun to the person, and its patch on a ground grid.\n    // The beam's cross-section is 2 grid squares, so straight overhead it would light exactly 2; a 30\u00b0 Sun spreads\n    // the same light over 4 (ACT2-VISUAL-KEY energy patch: direct = 2 bright squares, slanted = 4 pale).\n    const CELL = 0.1, GRID = 4, BEAM_R = CELL * Math.sqrt(2 / Math.PI), L = GRID * CELL;   // round beam, area = 2 squares\n    // concentration colour scale (sin of the Sun's height: 1 = straight overhead): spread out \u2192 concentrated\n    const HEAT = [[0, \"#FFF3C4\"], [0.3, \"#FFC20E\"], [0.6, \"#F28C28\"], [1, \"#D7263D\"]];\n    const heat = (k) => { for (let i = 1; i < HEAT.length; i++) if (k <= HEAT[i][0])\n      return mix(HEAT[i - 1][1], HEAT[i][1], (k - HEAT[i - 1][0]) / (HEAT[i][0] - HEAT[i - 1][0])); return HEAT[HEAT.length - 1][1]; };\n    const proj2 = (p) => { const [x, y] = P(p); return f(x) + \",\" + f(y); };\n    const dirG = el(\"g\", {}, svg);\n    const gcp = el(\"clipPath\", {id: \"gridClip3d\"}, el(\"defs\", {}, svg));\n    const sqD = \"M\" + [[-L, -L, 0], [L, -L, 0], [L, L, 0], [-L, L, 0]].map(proj2).join(\"L\") + \"Z\";\n    el(\"path\", {d: sqD}, gcp);\n    el(\"path\", {d: sqD, fill: \"#fff\", \"fill-opacity\": 0.55}, dirG);\n    const patch = el(\"path\", {\"clip-path\": \"url(#gridClip3d)\"}, dirG);\n    const gl = el(\"g\", {stroke: \"#7A5230\", \"stroke-opacity\": 0.5, \"stroke-width\": 1.5}, dirG);\n    for (let k = -GRID; k <= GRID; k++) { const s = k * CELL;\n      [[[s, -L, 0], [s, L, 0]], [[-L, s, 0], [L, s, 0]]].forEach(([a, b]) => { const [x1, y1] = P(a), [x2, y2] = P(b); el(\"line\", {x1, y1, x2, y2}, gl); }); }\n    const patchEdge = el(\"path\", {fill: \"none\", stroke: \"#8A4B0F\", \"stroke-opacity\": 0.7, \"stroke-width\": 2.5, \"clip-path\": \"url(#gridClip3d)\"}, dirG);\n    const ghostBack = el(\"path\", {fill: \"none\", stroke: \"#E0A800\", \"stroke-opacity\": 0.2, \"stroke-width\": 4, \"stroke-dasharray\": \"3 10\", \"stroke-linecap\": \"round\"}, svg);\n    const pathBack = el(\"path\", {fill: \"none\", stroke: \"#E0A800\", \"stroke-opacity\": 0.45, \"stroke-width\": 5, \"stroke-dasharray\": \"14 10\"}, svg);\n    const [zx, zy] = P([0, 0, 1]);\n    el(\"line\", {x1: CX, y1: CY, x2: zx, y2: zy, stroke: \"#666\", \"stroke-width\": 2.5, \"stroke-dasharray\": \"4 7\"}, svg);\n    el(\"circle\", {cx: zx, cy: zy, r: 6, fill: \"#666\"}, svg);\n    el(\"line\", {x1: zx, y1: zy, x2: zx, y2: CY - S - 10, stroke: \"#999\", \"stroke-width\": 1.5}, svg);\n    const ohLabel = txt(svg, zx, CY - S - 16, \"straight overhead\", {\"font-size\": 18, fill: \"#555\", \"text-anchor\": \"middle\"});\n    const drop = el(\"line\", {stroke: \"#E0A800\", \"stroke-width\": 2.5, \"stroke-dasharray\": \"3 6\"}, svg);\n    const dropDot = el(\"circle\", {r: 5, fill: \"#E0A800\"}, svg);\n    el(\"path\", {d: ring(), fill: \"#BFD9F0\", \"fill-opacity\": 0.08}, svg);     // glass\n    el(\"path\", {d: starPath(CX, CY, 12, 5), fill: \"#C2185B\", stroke: \"#fff\", \"stroke-width\": 2}, svg);\n    makeFigure(svg, 8)(P, [0, 0, 0], [0, 0, 1], R3, 0.2, 1);\n    txt(svg, CX + 18, CY + 32, \"NYC\", {\"font-size\": 16, \"font-weight\": 600, fill: \"#C2185B\"});\n    const ghostFront = el(\"path\", {fill: \"none\", stroke: \"#E0A800\", \"stroke-opacity\": 0.35, \"stroke-width\": 4, \"stroke-dasharray\": \"3 10\", \"stroke-linecap\": \"round\"}, svg);\n    const pathFront = el(\"path\", {fill: \"none\", stroke: \"#E0A800\", \"stroke-width\": 5, \"stroke-dasharray\": \"14 10\"}, svg);\n    const beam = el(\"path\", {fill: \"#FFC20E\", \"fill-opacity\": 0.3, stroke: \"#E0A800\", \"stroke-opacity\": 0.7, \"stroke-width\": 1.5}, svg);\n    const ray = el(\"line\", {stroke: \"#F28C28\", \"stroke-width\": 6, \"stroke-linecap\": \"round\"}, svg);\n    const rayHead = el(\"polygon\", {fill: \"#F28C28\"}, svg);\n    const dirBox = el(\"g\", {transform: cfg.sunRight ? \"\" : \"translate(480,0)\"}, svg);   // on the side away from the Sun's path\n    el(\"rect\", {x: 14, y: 58, width: 292, height: 156, rx: 10, fill: \"#fff\", stroke: \"#F28C28\", \"stroke-width\": 3}, dirBox);\n    txt(dirBox, 28, 86, \"\u2461 How direct?\", {\"font-size\": 20, \"font-weight\": 700, fill: \"#C46A12\"});\n    const dirA = txt(dirBox, 28, 113, \"\", {\"font-size\": 18, fill: \"#222\"});\n    txt(dirBox, 28, 137, \"Straight overhead it would be 2.\", {\"font-size\": 15, fill: \"#666\"});\n    const gradId = \"heatGrad3d\", gr = el(\"linearGradient\", {id: gradId}, el(\"defs\", {}, svg));\n    HEAT.forEach(([k, c]) => el(\"stop\", {offset: k, \"stop-color\": c}, gr));\n    el(\"rect\", {x: 28, y: 160, width: 264, height: 18, rx: 4, fill: `url(#${gradId})`, stroke: \"#999\", \"stroke-width\": 1}, dirBox);\n    txt(dirBox, 28, 199, \"spread out\", {\"font-size\": 15, fill: \"#555\"});\n    txt(dirBox, 292, 199, \"concentrated\", {\"font-size\": 15, fill: \"#555\", \"text-anchor\": \"end\"});\n    const heatMark = el(\"polygon\", {fill: \"#222\"}, dirBox);\n    const sun = sunSymbol(svg, 22);\n    el(\"path\", {d: `M${CX-S},${CY} A${S},${S} 0 0 1 ${CX+S},${CY}`, fill: \"none\", stroke: \"#9DB7CF\", \"stroke-width\": 2.5}, svg);\n    const letter = (v, k, s, dx, dy) => { const [x, y] = P([v[0]*k, v[1]*k, 0]);\n      txt(svg, x + (dx || 0), y + 10 + (dy || 0), s, {\"font-size\": 28, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#222\"}); };\n    [[[1, 0], \"E\"], [[-1, 0], \"W\"], [[0, 1], \"N\"], [[0, -1], \"S\"]].forEach(([v, s]) => front([v[0], v[1], 0.001])\n      ? letter(v, 1.12, s) : letter(v, 1.0, s, 26, -24));      // the far letter tucks above the rim\n    bubble(svg, cfg.sunRight ? 650 : 150, 92, [cfg.sunRight ? \"From the northwest,\" : \"From the northeast,\", \"looking down a little\"]);\n    const cap = txt(svg, 400, 618, \"Dashed lines drop from the Sun to the ground: how high it is.\", {\"font-size\": 19, \"font-style\": \"italic\", \"text-anchor\": \"middle\", fill: \"#444\"});\n    ghostBack.setAttribute(\"d\", pathD(P, SUNRISE, SUNSET, (v) => !front(v)));\n    ghostFront.setAttribute(\"d\", pathD(P, SUNRISE, SUNSET, front));\n\n    return function update(t, o) {\n      sky.setAttribute(\"fill\", skyColor(t));\n      ohLabel.setAttribute(\"fill\", sunDir(t)[2] > 0 ? \"#555\" : \"#ccc\");\n      const up = t >= SUNRISE && t <= SUNSET;\n      const end = o.path === \"whole\" ? SUNSET : (up ? t : (t > SUNSET ? SUNSET : SUNRISE - 1));\n      [pathBack, pathFront].forEach((p) => p.style.display = o.path === \"hide\" ? \"none\" : \"\");\n      [ghostBack, ghostFront].forEach((p) => p.style.display = o.path === \"trace\" ? \"\" : \"none\");\n      pathBack.setAttribute(\"d\", end >= SUNRISE ? pathD(P, SUNRISE, end, (v) => !front(v)) : \"\");\n      pathFront.setAttribute(\"d\", end >= SUNRISE ? pathD(P, SUNRISE, end, front) : \"\");\n      const v = sunDir(t), [x, y] = P(v), [gx, gy] = P([v[0], v[1], 0]);\n      [sun, drop, dropDot].forEach((e) => e.style.display = up ? \"\" : \"none\");\n      const k = 1 + 0.2 * dot(v, C3);\n      sun.setAttribute(\"transform\", `translate(${f(x)},${f(y)}) scale(${k.toFixed(3)})`);\n      drop.setAttribute(\"x1\", x); drop.setAttribute(\"y1\", y + 22 * k); drop.setAttribute(\"x2\", gx); drop.setAttribute(\"y2\", gy);\n      dropDot.setAttribute(\"cx\", gx); dropDot.setAttribute(\"cy\", gy);\n      // How direct?\n      const lit = o.direct && up && v[2] > 0.02;\n      dirG.style.display = o.direct ? \"\" : \"none\"; dirBox.style.display = o.direct ? \"\" : \"none\";\n      [beam, ray, rayHead, patch, patchEdge, heatMark].forEach((e) => e.style.display = lit ? \"\" : \"none\");\n      if (lit) {\n        const a = v3.norm([-v[1], v[0], 0]);                                   // across the beam, flat to the ground\n        const b = [v[1]*a[2] - v[2]*a[1], v[2]*a[0] - v[0]*a[2], v[0]*a[1] - v[1]*a[0]];   // across the beam, tipped up\n        const rim = []; for (let i = 0; i < 48; i++) { const th = 2 * Math.PI * i / 48;\n          rim.push(v3.add(v3.add([0, 0, 0], a, BEAM_R * Math.cos(th)), b, BEAM_R * Math.sin(th))); }   // the beam's round edge\n        const ground = rim.map((q) => v3.add(q, v, -q[2] / v[2]));          // slid along the light to the ground: an ellipse\n        const top = rim.map((q) => v3.add(q, v, 1));                         // the same circle at the Sun\n        const gd = \"M\" + ground.map(proj2).join(\"L\") + \"Z\";\n        patch.setAttribute(\"d\", gd); patchEdge.setAttribute(\"d\", gd);\n        const hc = heat(v[2]);\n        patch.setAttribute(\"fill\", hc);\n        const mx = 28 + 264 * v[2];\n        heatMark.setAttribute(\"points\", `${f(mx)},158 ${f(mx - 8)},146 ${f(mx + 8)},146`);\n        beam.setAttribute(\"d\", hull(ground.concat(top).map(P)));\n        const [x1, y1] = P(v3.add([0, 0, 0], v, 0.9)), [x2, y2] = P(v3.add([0, 0, 0], v, 0.07));\n        const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;\n        ray.setAttribute(\"x1\", x1); ray.setAttribute(\"y1\", y1); ray.setAttribute(\"x2\", x2 - 16 * ux); ray.setAttribute(\"y2\", y2 - 16 * uy);\n        rayHead.setAttribute(\"points\", `${f(x2)},${f(y2)} ${f(x2 - 22*ux - 11*uy)},${f(y2 - 22*uy + 11*ux)} ${f(x2 - 22*ux + 11*uy)},${f(y2 - 22*uy - 11*ux)}`);\n        const n = 2 / v[2];\n        dirA.textContent = n > 20 ? \"Beam covers over 20 squares\" : `Beam covers about ${n < 10 ? n.toFixed(1) : Math.round(n)} squares`;\n      } else dirA.textContent = \"Sun down: no sunlight here\";\n      cap.textContent = o.direct ? \"Lower Sun: the same beam spreads over more squares, so each square gets less.\"\n                                 : \"Dashed lines drop from the Sun to the ground: how high it is.\";\n      cap.style.display = o.captions ? \"\" : \"none\";\n    };\n  }\n  // colour halfway-style blend (k = 0 \u2192 c0, 1 \u2192 c1)\n  function mix(c0, c1, k) {\n    const p = (c, i) => parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16);\n    return \"rgb(\" + [0, 1, 2].map((i) => Math.round(p(c0, i) + (p(c1, i) - p(c0, i)) * Math.min(1, Math.max(0, k)))).join(\",\") + \")\";\n  }\n  // outline of a set of screen points (convex hull), as a path\n  function hull(pts) {\n    const s = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);\n    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);\n    const lo = [], hi = [];\n    s.forEach((p) => { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });\n    s.slice().reverse().forEach((p) => { while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); });\n    const h = lo.slice(0, -1).concat(hi.slice(0, -1));\n    return \"M\" + h.map(([x, y]) => f(x) + \",\" + f(y)).join(\"L\") + \"Z\";\n  }\n\n  // ---------- stick figure: the person standing at NYC, drawn in 3D so it leans correctly in every view ----------\n  // project(v) \u2192 [x, y] screen; base = feet (3D); up = which way \"up\" is for the person; side = left-right of the body.\n  const v3 = {add: (a, b, k) => [a[0] + k*b[0], a[1] + k*b[1], a[2] + k*b[2]],\n              dot: (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2],\n              norm: (a) => { const m = Math.hypot(a[0], a[1], a[2]); return [a[0]/m, a[1]/m, a[2]/m]; }};\n  function makeFigure(parent, headPx) {\n    const g = el(\"g\", {stroke: \"#111\", \"stroke-width\": 4.5, \"stroke-linecap\": \"round\", \"stroke-linejoin\": \"round\", fill: \"none\"}, parent);\n    const legs = el(\"polyline\", {}, g), body = el(\"line\", {}, g), arms = el(\"polyline\", {}, g);\n    const head = el(\"circle\", {r: headPx, fill: \"#fff\", \"stroke-width\": 4}, g);\n    return function draw(project, base, up, side, h, opacity) {\n      const P = (u, s) => project(v3.add(v3.add(base, up, u * h), side, s * h));\n      const pt = (q) => f(q[0]) + \",\" + f(q[1]);\n      const hip = P(0.42, 0), neck = P(0.74, 0), hd = P(0.9, 0);\n      legs.setAttribute(\"points\", [P(0, -0.2), hip, P(0, 0.2)].map(pt).join(\" \"));\n      body.setAttribute(\"x1\", hip[0]); body.setAttribute(\"y1\", hip[1]); body.setAttribute(\"x2\", neck[0]); body.setAttribute(\"y2\", neck[1]);\n      arms.setAttribute(\"points\", [P(0.46, -0.26), P(0.66, 0), P(0.46, 0.26)].map(pt).join(\" \"));\n      head.setAttribute(\"cx\", hd[0]); head.setAttribute(\"cy\", hd[1]);\n      g.setAttribute(\"opacity\", opacity == null ? 1 : opacity);\n    };\n  }\n  // the body faces the viewer: its left-right runs along the screen's right direction, kept flat to the ground\n  const faceSide = (right, up) => { const d = v3.dot(right, up); return v3.norm(v3.add(right, up, -d)); };\n\n  // ---------- pane: Earth from space (U3 p. 5), looking down on the North Pole ----------\n  // Sun on the right = the same picture turned 180\u00b0 (still counterclockwise, still accurate).\n  // CER 1's Tokyo step (12/7): the parent page can turn on a Tokyo marker with postMessage({city: \"tokyo\"}). var, not let:\n  // the panes are built before this line runs.\n  var showCity = null;\n  function makeRotationPane(host, cfg) {\n    const svg = el(\"svg\", {viewBox: \"0 0 800 640\", preserveAspectRatio: \"xMidYMid meet\"}, host);\n    const SR = !!cfg.sunRight, PX = 400, PY = 340;          // turn about the pane centre\n    const CX = 480, CY = 340, R = 180, LAT = 40.7 * Math.PI / 180;\n    txt(svg, 400, 34, \"Earth from space\", {\"font-size\": 26, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#222\"});\n    el(\"rect\", {x: 640, y: 14, width: 150, height: 34, rx: 6, fill: \"#fff\", stroke: \"#555\", \"stroke-width\": 2}, svg);\n    txt(svg, 715, 37, \"NOT TO SCALE\", {\"font-size\": 15, \"font-weight\": 600, fill: \"#555\", \"text-anchor\": \"middle\", \"letter-spacing\": 1.2});\n    const scene = el(\"g\", {transform: SR ? `rotate(180 ${PX} ${PY})` : \"\"}, svg);\n    // CER 1 embed only, for now (Adam, 12/6 12:54 + 13:11 Q1; the standalone page's change is deferred): the Sun is large and\n    // only a piece of it shows at the left edge, a sunlight arrow points at NYC while it's on the day side, NYC carries the\n    // kit's local compass (N toward the North Pole), and the caption says rotate/rotation.\n    const EMB = !SR && new URLSearchParams(window.SIM_Q || location.search).get(\"embed\") === \"1\";\n    if (EMB) {\n      // Round 5 (Adam, 12/7 07:10: \"the shape of this sun doesn't make it clear why the light is all parallel\"): no spikes\n      // pointing every which way; the sunlight arrows start at the Sun and cross a \"very far away\" break (drawn below), since\n      // the light reaching Earth is parallel because the Sun is so far away. Claude's design.\n      // 12/7 ~07:28 (Adam): \"The sun should also look bigger than the Earth\" \u2014 radius 420 vs. Earth's 180, edge still at x = 55.\n      const bg = el(\"g\", {transform: \"translate(-365,340)\"}, scene), BR = 420;\n      el(\"circle\", {r: BR, fill: \"#FFC20E\", stroke: \"#C99700\", \"stroke-width\": 3}, bg);\n      txt(svg, 34, 600, \"Sun\", {\"font-size\": 22, \"font-weight\": 700, fill: \"#7a5c00\"});\n    } else {\n    const sg = el(\"g\", {transform: \"translate(80,340)\"}, scene);\n    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), px = -s, py = c;\n      el(\"polygon\", {fill: \"#FFC20E\", points: `${f(40*c + 8*px)},${f(40*s + 8*py)} ${f(40*c - 8*px)},${f(40*s - 8*py)} ${f(58*c)},${f(58*s)}`}, sg); }\n    el(\"circle\", {r: 32, fill: \"#FFC20E\"}, sg);\n    }\n    const beams = [255, 340, 425].map((y) => { const bg = el(\"g\", {}, scene);\n      el(\"line\", {x1: EMB ? 62 : 155, y1: y, x2: 238, y2: y, stroke: \"#F28C28\", \"stroke-width\": 7}, bg);\n      el(\"polygon\", {points: `270,${y} 234,${y - 16} 234,${y + 16}`, fill: \"#F28C28\"}, bg); return [bg, y]; });\n    const clipId = \"globeClipRot\";\n    const defs = el(\"defs\", {}, svg); const cp = el(\"clipPath\", {id: clipId}, defs); el(\"circle\", {cx: CX, cy: CY, r: R}, cp);\n    el(\"circle\", {cx: CX, cy: CY, r: R, fill: \"#3B82C4\"}, scene);\n    const mg = el(\"g\", {\"clip-path\": `url(#${clipId})`, stroke: \"#fff\", \"stroke-opacity\": 0.35, \"stroke-width\": 2}, scene);\n    const meridians = []; for (let k = 0; k < 12; k++) meridians.push(el(\"line\", {x1: CX, y1: CY}, mg));\n    el(\"circle\", {cx: CX, cy: CY, r: R * Math.cos(LAT), fill: \"none\", stroke: \"#fff\", \"stroke-opacity\": 0.35, \"stroke-width\": 2, \"stroke-dasharray\": \"6 6\"}, scene);\n    el(\"path\", {d: `M${CX},${CY - R} A${R},${R} 0 0 1 ${CX},${CY + R} Z`, fill: \"#2F3640\", \"fill-opacity\": 0.85}, scene);\n    el(\"circle\", {cx: CX, cy: CY, r: R, fill: \"none\", stroke: \"#333\", \"stroke-width\": 5}, scene);\n    el(\"circle\", {cx: CX, cy: CY, r: 60, fill: \"none\", stroke: \"#7B3FA0\", \"stroke-width\": 6}, scene);\n    el(\"polygon\", {points: `${CX - 26},${CY - 60} ${CX - 6},${CY - 71} ${CX - 6},${CY - 49}`, fill: \"#7B3FA0\"}, scene);\n    el(\"circle\", {cx: CX, cy: CY, r: 8, fill: \"#fff\"}, scene);\n    const ray = EMB ? el(\"g\", {}, scene) : null;             // the sunlight arrow to NYC (embed)\n    if (EMB) {   // the \"very far away\" break across every sunlight arrow (drawn over them)\n      const zz = (x) => { const p = []; for (let y = 175, i = 0; y <= 505; y += 15, i++) p.push(`${x + (i % 2 ? 7 : -7)},${y}`); return p; };\n      const L = zz(100), Rt = zz(124);\n      el(\"polygon\", {points: [...L, ...Rt.reverse()].join(\" \"), fill: \"#fff\"}, scene);\n      [zz(100), zz(124)].forEach((p) => el(\"polyline\", {points: p.join(\" \"), fill: \"none\", stroke: \"#777\", \"stroke-width\": 2.5}, scene));\n      txt(svg, 112, 530, \"very far\", {\"font-size\": 17, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#555\"});\n      txt(svg, 112, 551, \"away\", {\"font-size\": 17, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#555\"});\n    }\n    const nyc = el(\"path\", {fill: \"#C2185B\", stroke: \"#fff\", \"stroke-width\": 2}, scene);\n    const fig = makeFigure(scene, 7);\n    const rose = EMB ? el(\"g\", {}, svg) : null;              // NYC's local compass (embed)\n    const city = EMB ? el(\"g\", {}, svg) : null;              // Tokyo, when the parent asks for it (embed)\n    // labels stay upright: place them at the turned positions\n    const lab = (x, y, s, h, anchor) => [txt(svg, x, y, s, {\"font-size\": 21, \"font-weight\": 700, \"text-anchor\": anchor}), h];\n    const GX = SR ? 2 * PX - CX : CX;                        // globe centre after the turn\n    const labs = [lab(GX, SR ? CY + R + 32 : CY - R - 16, \"sunrise\", 6, \"middle\"), lab(GX, SR ? CY - R - 16 : CY + R + 32, \"sunset\", 18, \"middle\"),\n      lab(SR ? 2 * PX - 212 : 212, 318, \"noon\", 12, \"middle\"), lab(SR ? GX - R - 12 : GX + R + 12, CY + 8, \"midnight\", 0, SR ? \"end\" : \"start\")];\n    bubble(svg, 130, 100, [\"Looking down on\", \"the North Pole\"]);\n    const cap = el(\"g\", {\"font-size\": 19, \"text-anchor\": \"middle\", fill: \"#444\", \"font-style\": \"italic\"}, svg);\n    txt(cap, 400, 596, EMB ? \"Earth rotates once a day (purple ring). Its rotation carries NYC (\u2605)\" : \"Earth spins once a day (purple ring). The spin carries NYC (\u2605)\");\n    txt(cap, 400, 622, \"from night into day and back.\");\n    // 3D \u2192 screen for this view (camera above the North Pole): X right, Y up the screen, Z toward the viewer\n    const proj = (v) => [CX + R * v[0], CY - R * v[1]];\n    const angle = (t) => (180 + 15 * (t - 12)) * Math.PI / 180;\n    return function update(t, o) {\n      const a = angle(t);\n      meridians.forEach((m, k) => { const b = a + k * Math.PI / 6; m.setAttribute(\"x2\", CX + R * Math.cos(b)); m.setAttribute(\"y2\", CY - R * Math.sin(b)); });\n      const p = [Math.cos(LAT) * Math.cos(a), Math.cos(LAT) * Math.sin(a), Math.sin(LAT)];\n      const [sx, sy] = proj(p); nyc.setAttribute(\"d\", starPath(sx, sy, 13, 5.5));\n      if (EMB) {\n        ray.replaceChildren();\n        const lit = sx < CX + 0.5;   // includes sunrise and sunset themselves (Adam, 12/7 07:10)\n        beams.forEach(([bg, y]) => bg.style.display = lit && Math.abs(y - sy) < 36 ? \"none\" : \"\");   // no arrow drawn on top of another\n        if (lit) {   // NYC on the day side: sunlight comes in parallel to the other arrows and lands on the \u2605\n          // the tip stops just outside the compass (12/7), so it no longer covers the S arm at noon or the E/W arms at sunrise/sunset\n          const tx = sx - 60;\n          el(\"line\", {x1: 62, y1: sy, x2: tx - 20, y2: sy, stroke: \"#F28C28\", \"stroke-width\": 8}, ray);\n          el(\"polygon\", {points: `${f(tx)},${f(sy)} ${f(tx - 25)},${f(sy - 15)} ${f(tx - 25)},${f(sy + 15)}`, fill: \"#F28C28\", stroke: \"#fff\", \"stroke-width\": 1.5}, ray);\n        }\n        city.replaceChildren();\n        if (showCity === \"tokyo\") {   // Tokyo: 35.7\u00b0 N, 139.7\u00b0 E, so its Sun time is about 14\u00bc h ahead of NYC's\n          const ak = angle(t + 14.25), LK = 35.7 * Math.PI / 180, [kx, ky] = proj([Math.cos(LK) * Math.cos(ak), Math.cos(LK) * Math.sin(ak), Math.sin(LK)]);\n          el(\"circle\", {cx: f(kx), cy: f(ky), r: 10, fill: \"#FFC20E\", stroke: \"#222\", \"stroke-width\": 3}, city);\n          const right = kx >= CX;   // the label goes on the outside of the globe\n          txt(city, f(kx + (right ? 16 : -16)), f(ky + 6), \"Tokyo\", {\"font-size\": 20, \"font-weight\": 700, \"text-anchor\": right ? \"start\" : \"end\", fill: \"#fff\", stroke: \"#222\", \"stroke-width\": 4, \"paint-order\": \"stroke\"});\n        }\n        rose.replaceChildren();   // N points to the North Pole (the centre); E is the way Earth rotates NYC\n        const n = [CX - sx, CY - sy], nl = Math.hypot(n[0], n[1]) || 1, N = [n[0] / nl, n[1] / nl], E = [-N[1], N[0]], L = 34;   // E = N turned clockwise, seen from above\n        [[N, \"N\"], [E, \"E\"], [[-N[0], -N[1]], \"S\"], [[-E[0], -E[1]], \"W\"]].forEach(([v, k]) => {\n          const tip = [sx + v[0] * L, sy + v[1] * L], red = k === \"N\";\n          el(\"line\", {x1: f(sx + v[0] * 15), y1: f(sy + v[1] * 15), x2: f(tip[0]), y2: f(tip[1]), stroke: red ? \"#D7263D\" : \"#fff\", \"stroke-width\": red ? 4.5 : 3.5}, rose);\n          if (red) el(\"polygon\", {points: `${f(tip[0] + v[0] * 9)},${f(tip[1] + v[1] * 9)} ${f(tip[0] - v[1] * 7)},${f(tip[1] + v[0] * 7)} ${f(tip[0] + v[1] * 7)},${f(tip[1] - v[0] * 7)}`, fill: \"#D7263D\"}, rose);\n          // S is pushed sideways (toward E): the stick figure stands along the S arm in this top-down view and hid it (12/7)\n          const off = k === \"S\" ? 26 : 0;\n          txt(rose, f(sx + v[0] * (L + 18) + E[0] * off), f(sy + v[1] * (L + 18) + E[1] * off + 6), k, {\"font-size\": 17, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: red ? \"#D7263D\" : \"#fff\", stroke: \"#222\", \"stroke-width\": red ? 0 : 3.5, \"paint-order\": \"stroke\"});\n        });\n      }\n      fig(proj, p, p, faceSide([1, 0, 0], p), 0.34, 1);\n      labs.forEach(([e, h]) => e.setAttribute(\"fill\", Math.abs(((t - h + 36) % 24) - 12) < 0.5 ? \"#C2185B\" : \"#222\"));\n      cap.style.display = o.captions ? \"\" : \"none\";\n    };\n  }\n\n  // ---------- pane: Earth from the side, from a little above (Sun on the left, or the right) ----------\n  function makeSidePane(host, cfg) {\n    const svg = el(\"svg\", {viewBox: \"0 0 800 640\", preserveAspectRatio: \"xMidYMid meet\"}, host);\n    const SR = !!cfg.sunRight;\n    const CX = SR ? 320 : 480, CY = 350, R = 175, LATR = 40.7 * Math.PI / 180;\n    const E = 25 * Math.PI / 180, se = Math.sin(E), ce = Math.cos(E);\n    // World frame as in the top-down view: Sun toward -X, +Z = north. Camera at -Y (Sun left) or +Y (Sun right), raised 25\u00b0.\n    const sgn = SR ? -1 : 1;\n    const RT = [sgn, 0, 0], UP = [0, sgn * se, ce], TOW = [0, -sgn * ce, se];\n    const dot = v3.dot;\n    const P = (v) => [CX + R * dot(v, RT), CY - R * dot(v, UP)];\n    const vis = (v) => dot(v, TOW) > 0;\n    const poly = (pts) => pts.map(([x, y], i) => (i ? \"L\" : \"M\") + f(x) + \",\" + f(y)).join(\"\");\n    const circlePts = (fn, n) => { const out = []; for (let i = 0; i <= n; i++) out.push(fn(2 * Math.PI * i / n)); return out; };\n    function runs(pts3) { const vs = [], hs = []; let cur = null, curVis = null;\n      pts3.forEach((p) => { const v = vis(p); if (v !== curVis) { if (cur) (curVis ? vs : hs).push(cur); cur = cur ? [cur[cur.length - 1]] : []; curVis = v; } cur.push(P(p)); });\n      if (cur) (curVis ? vs : hs).push(cur); return [vs.map(poly).join(\"\"), hs.map(poly).join(\"\")]; }\n    txt(svg, 400, 34, \"Earth from the side\", {\"font-size\": 26, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#222\"});\n    el(\"rect\", {x: 640, y: 14, width: 150, height: 34, rx: 6, fill: \"#fff\", stroke: \"#555\", \"stroke-width\": 2}, svg);\n    txt(svg, 715, 37, \"NOT TO SCALE\", {\"font-size\": 15, \"font-weight\": 600, fill: \"#555\", \"text-anchor\": \"middle\", \"letter-spacing\": 1.2});\n    const SX = SR ? 720 : 80, dir = SR ? -1 : 1;\n    const sg = el(\"g\", {transform: `translate(${SX},350)`}, svg);\n    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), px = -s, py = c;\n      el(\"polygon\", {fill: \"#FFC20E\", points: `${f(40*c + 8*px)},${f(40*s + 8*py)} ${f(40*c - 8*px)},${f(40*s - 8*py)} ${f(58*c)},${f(58*s)}`}, sg); }\n    el(\"circle\", {r: 32, fill: \"#FFC20E\"}, sg);\n    [265, 350, 435].forEach((y) => {\n      el(\"line\", {x1: SX + dir * 75, y1: y, x2: SX + dir * 158, y2: y, stroke: \"#F28C28\", \"stroke-width\": 7}, svg);\n      el(\"polygon\", {points: `${SX + dir * 190},${y} ${SX + dir * 154},${y - 16} ${SX + dir * 154},${y + 16}`, fill: \"#F28C28\"}, svg);\n    });\n    const [spx, spy] = P([0, 0, -1.35]), [npx, npy] = P([0, 0, 1]), [ntx, nty] = P([0, 0, 1.38]);\n    el(\"line\", {x1: spx, y1: spy, x2: CX, y2: CY, stroke: \"#444\", \"stroke-width\": 3, \"stroke-dasharray\": \"9 7\"}, svg);\n    el(\"circle\", {cx: CX, cy: CY, r: R, fill: \"#3B82C4\"}, svg);\n    const eq = runs(circlePts((a) => [Math.cos(a), Math.sin(a), 0], 120));\n    el(\"path\", {d: eq[0], fill: \"none\", stroke: \"#fff\", \"stroke-opacity\": 0.35, \"stroke-width\": 2}, svg);\n    const lat = runs(circlePts((a) => [Math.cos(LATR) * Math.cos(a), Math.cos(LATR) * Math.sin(a), Math.sin(LATR)], 160));\n    el(\"path\", {d: lat[0], fill: \"none\", stroke: \"#fff\", \"stroke-opacity\": 0.55, \"stroke-width\": 2.5, \"stroke-dasharray\": \"7 6\"}, svg);\n    el(\"path\", {d: `M${CX},${CY - R} A${R},${R} 0 0 ${SR ? 0 : 1} ${CX},${CY + R} Z`, fill: \"#2F3640\", \"fill-opacity\": 0.85}, svg);\n    el(\"circle\", {cx: CX, cy: CY, r: R, fill: \"none\", stroke: \"#333\", \"stroke-width\": 5}, svg);\n    el(\"path\", {d: lat[1], fill: \"none\", stroke: \"#fff\", \"stroke-opacity\": 0.22, \"stroke-width\": 2, \"stroke-dasharray\": \"3 7\"}, svg);\n    el(\"circle\", {cx: npx, cy: npy, r: 5, fill: \"#fff\"}, svg);\n    el(\"line\", {x1: npx, y1: npy, x2: ntx, y2: nty, stroke: \"#444\", \"stroke-width\": 3, \"stroke-dasharray\": \"9 7\"}, svg);\n    txt(svg, ntx, nty - 10, \"N\", {\"font-size\": 24, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#444\"});\n    el(\"path\", {d: poly(circlePts((a) => [0.32 * Math.cos(a), 0.32 * Math.sin(a), 1.2], 80).map(P)), fill: \"none\", stroke: \"#7B3FA0\", \"stroke-width\": 5}, svg);\n    const [ax, ay] = P([0.05 * sgn, -0.32 * sgn, 1.2]);      // front of the ring; it moves to the right\n    el(\"polygon\", {points: `${f(ax + 14)},${f(ay)} ${f(ax - 6)},${f(ay - 10)} ${f(ax - 6)},${f(ay + 10)}`, fill: \"#7B3FA0\"}, svg);\n    const plate = el(\"path\", {fill: \"#7A5230\", \"fill-opacity\": 0.9, stroke: \"#5a3c22\", \"stroke-width\": 1.5}, svg);\n    const star = el(\"path\", {fill: \"#C2185B\", stroke: \"#fff\", \"stroke-width\": 2}, svg);\n    const fig = makeFigure(svg, 7);\n    bubble(svg, SR ? 130 : 130, 100, [\"From space,\", SR ? \"Sun on the right\" : \"Sun on the left\"]);\n    const cap = el(\"g\", {\"font-size\": 19, \"text-anchor\": \"middle\", fill: \"#444\", \"font-style\": \"italic\"}, svg);\n    txt(cap, 400, 596, \"The person stands on NYC. Earth's spin carries them\");\n    txt(cap, 400, 622, \"from night into day and back.\");\n    const ang = (t) => (180 + 15 * (t - 12)) * Math.PI / 180;\n    return function update(t, o) {\n      const a = ang(t), cl = Math.cos(LATR), sl = Math.sin(LATR);\n      const p = [cl * Math.cos(a), cl * Math.sin(a), sl];\n      const front = vis(p), [sx, sy] = P(p), op = front ? 1 : 0.25;\n      const east = [-Math.sin(a), Math.cos(a), 0], north = [-sl * Math.cos(a), -sl * Math.sin(a), cl];\n      plate.setAttribute(\"d\", poly(circlePts((q) => v3.add(v3.add(p, east, 0.22 * Math.cos(q)), north, 0.22 * Math.sin(q)), 40).map(P)) + \"Z\");\n      plate.setAttribute(\"opacity\", op);\n      star.setAttribute(\"d\", starPath(sx, sy, 12, 5)); star.setAttribute(\"opacity\", op);\n      fig(P, p, p, faceSide(RT, p), 0.36, op);\n      cap.style.display = o.captions ? \"\" : \"none\";\n    };\n  }\n\n  // ---------- pane: NYC temperature through one day (U3 p. 5) ----------\n  function makeGraphPane(host) {\n    const svg = el(\"svg\", {viewBox: \"0 0 800 640\", preserveAspectRatio: \"xMidYMid meet\"}, host);\n    const X0 = 90, X1 = 740, YM = 300, AMP = 135;\n    const tx = (t) => X0 + (X1 - X0) * t / 24;\n    // Shape only, from the shared energy model: coldest just after sunrise, warmest mid-afternoon\n    const ty = (t) => YM - AMP * MODEL.temp(t);\n    const curveD = (t0, t1) => { let d = \"\"; for (let t = t0; t <= t1 + 1e-9; t += 0.1) d += (d ? \"L\" : \"M\") + f(tx(t)) + \",\" + f(ty(t)); return d; };\n    txt(svg, 400, 34, \"NYC temperature\", {\"font-size\": 26, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#222\"});\n    txt(svg, 400, 68, \"The shape only. We graph real NYC data in class.\", {\"font-size\": 17, \"font-style\": \"italic\", \"text-anchor\": \"middle\", fill: \"#777\"});\n    el(\"line\", {x1: X0, y1: 480, x2: X0, y2: 112, stroke: \"#555\", \"stroke-width\": 3}, svg);\n    el(\"polygon\", {points: `${X0},94 ${X0 - 9},114 ${X0 + 9},114`, fill: \"#555\"}, svg);\n    el(\"line\", {x1: X0, y1: 480, x2: X1, y2: 480, stroke: \"#888\", \"stroke-width\": 3}, svg);\n    txt(svg, X0 + 18, 118, \"warmer\", {\"font-size\": 18, fill: \"#555\"});\n    const ghost = el(\"path\", {d: curveD(0, 24), fill: \"none\", stroke: \"#D7263D\", \"stroke-opacity\": 0.18, \"stroke-width\": 5, \"stroke-dasharray\": \"2 10\", \"stroke-linecap\": \"round\"}, svg);\n    const curve = el(\"path\", {fill: \"none\", stroke: \"#D7263D\", \"stroke-width\": 6, \"stroke-linejoin\": \"round\", \"stroke-linecap\": \"round\"}, svg);\n    const warm = txt(svg, tx(MODEL.tMax), 150, \"warmest: afternoon\", {\"font-size\": 19, \"font-weight\": 700, fill: \"#D7263D\", \"text-anchor\": \"middle\"});\n    const cold = txt(svg, tx(MODEL.tMin) + 20, 470, \"coldest: around sunrise\", {\"font-size\": 19, \"font-weight\": 700, fill: \"#D7263D\", \"text-anchor\": \"middle\"});\n    const dotC = el(\"circle\", {r: 10, fill: \"#D7263D\", stroke: \"#fff\", \"stroke-width\": 3}, svg);\n    // day-length bar\n    el(\"rect\", {x: X0, y: 500, width: X1 - X0, height: 26, fill: \"#2F3640\"}, svg);\n    el(\"rect\", {x: tx(6), y: 500, width: tx(18) - tx(6), height: 26, fill: \"#FFD95A\"}, svg);\n    [[0, \"midnight\"], [6, \"sunrise\"], [12, \"noon\"], [18, \"sunset\"], [24, \"midnight\"]].forEach(([h, s]) =>\n      txt(svg, tx(h), 556, s, {\"font-size\": 17, fill: \"#444\", \"text-anchor\": \"middle\"}));\n    const now = el(\"line\", {y1: 96, y2: 530, stroke: \"#C2185B\", \"stroke-width\": 2.5, \"stroke-dasharray\": \"7 6\"}, svg);\n    const barStar = el(\"path\", {fill: \"#C2185B\", stroke: \"#fff\", \"stroke-width\": 2}, svg);\n    const cap = el(\"g\", {\"font-size\": 19, \"text-anchor\": \"middle\", fill: \"#444\", \"font-style\": \"italic\"}, svg);\n    txt(cap, 400, 596, \"Sun up: the ground absorbs sunlight and warms.\");\n    txt(cap, 400, 622, \"Sun down: it keeps giving off heat and cools.\");\n    return function update(t, o) {\n      const hide = o.path === \"hide\", whole = o.path === \"whole\";\n      ghost.style.display = o.path === \"trace\" ? \"\" : \"none\";\n      curve.style.display = hide ? \"none\" : \"\";\n      curve.setAttribute(\"d\", whole ? curveD(0, 24) : curveD(0, t));\n      cold.style.display = !hide && (whole || t >= MODEL.tMin + 0.4) ? \"\" : \"none\";\n      warm.style.display = !hide && (whole || t >= MODEL.tMax + 0.4) ? \"\" : \"none\";\n      dotC.style.display = hide ? \"none\" : \"\";\n      dotC.setAttribute(\"cx\", tx(t)); dotC.setAttribute(\"cy\", ty(t));\n      now.setAttribute(\"x1\", tx(t)); now.setAttribute(\"x2\", tx(t)); now.setAttribute(\"y1\", hide ? 490 : 96);\n      barStar.setAttribute(\"d\", starPath(tx(t), 513, 16, 6.5));\n      cap.style.display = o.captions ? \"\" : \"none\";\n    };\n  }\n\n  // ---------- pane: sunlight in vs. heat out (same time axis as the temperature graph, so the two line up) ----------\n  function makeEnergyPane(host) {\n    const svg = el(\"svg\", {viewBox: \"0 0 800 640\", preserveAspectRatio: \"xMidYMid meet\"}, host);\n    const X0 = 90, X1 = 740, Y0 = 480, H = 340;            // same x axis and day bar as the temperature graph\n    const tx = (t) => X0 + (X1 - X0) * t / 24, ey = (e) => Y0 - H * e;\n    const IN = \"#F28C28\", OUT = \"#D7263D\", WARM = \"#FDE3C8\", COOL = \"#D6E4F0\";\n    const line = (fn, t0, t1) => { let d = \"\"; for (let t = t0; t <= t1 + 1e-9; t += 0.1) d += (d ? \"L\" : \"M\") + f(tx(t)) + \",\" + f(ey(fn(t))); return d; };\n    const gap = (t0, t1) => {                                 // the space between the two curves, t0 \u2192 t1\n      if (t1 <= t0) return \"\"; const pts = [];\n      for (let t = t0; t < t1; t += 0.1) pts.push([t, SUN_IN(t), MODEL.out(t)]); pts.push([t1, SUN_IN(t1), MODEL.out(t1)]);\n      return \"M\" + pts.map(([t, a]) => f(tx(t)) + \",\" + f(ey(a))).join(\"L\") + \"L\" + pts.reverse().map(([t, , b]) => f(tx(t)) + \",\" + f(ey(b))).join(\"L\") + \"Z\"; };\n    const {tMin, tMax} = MODEL;\n    txt(svg, 400, 34, \"Sunlight in vs. heat out\", {\"font-size\": 26, \"font-weight\": 700, \"text-anchor\": \"middle\", fill: \"#222\"});\n    const now = txt(svg, 400, 68, \"\", {\"font-size\": 18, \"font-weight\": 600, \"text-anchor\": \"middle\", fill: \"#555\"});\n    const fills = el(\"g\", {}, svg);\n    const coolA = el(\"path\", {fill: COOL}, fills), warmF = el(\"path\", {fill: WARM}, fills), coolB = el(\"path\", {fill: COOL}, fills);\n    el(\"line\", {x1: X0, y1: Y0, x2: X0, y2: 112, stroke: \"#555\", \"stroke-width\": 3}, svg);\n    el(\"polygon\", {points: `${X0},94 ${X0 - 9},114 ${X0 + 9},114`, fill: \"#555\"}, svg);\n    el(\"line\", {x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: \"#888\", \"stroke-width\": 3}, svg);\n    txt(svg, X0 + 18, 118, \"more energy\", {\"font-size\": 18, fill: \"#555\"});\n    // where in = out: the warmest and coldest moments on the temperature graph\n    const marks = [[tMin, \"coldest\"], [tMax, \"warmest\"]].map(([h, s]) => {\n      const g = el(\"g\", {}, svg);\n      const ly = h < 12 ? ey(0.36) : 126;                    // coldest: low, left of its line; warmest: top, right of it\n      el(\"line\", {x1: tx(h), x2: tx(h), y1: Y0, y2: ly - 6, stroke: \"#C2185B\", \"stroke-width\": 2, \"stroke-dasharray\": \"3 6\", \"stroke-opacity\": 0.6}, g);\n      txt(g, tx(h) + (h < 12 ? -8 : 8), ly, `in = out: ${s}`, {\"font-size\": 16, \"font-weight\": 600, fill: \"#C2185B\", \"text-anchor\": h < 12 ? \"end\" : \"start\"});\n      return g; });\n    const ghostIn = el(\"path\", {d: line(SUN_IN, 0, 24), fill: \"none\", stroke: IN, \"stroke-opacity\": 0.25, \"stroke-width\": 5, \"stroke-dasharray\": \"2 10\", \"stroke-linecap\": \"round\"}, svg);\n    const ghostOut = el(\"path\", {d: line(MODEL.out, 0, 24), fill: \"none\", stroke: OUT, \"stroke-opacity\": 0.2, \"stroke-width\": 5, \"stroke-dasharray\": \"2 10\", \"stroke-linecap\": \"round\"}, svg);\n    const cIn = el(\"path\", {fill: \"none\", stroke: IN, \"stroke-width\": 6, \"stroke-linejoin\": \"round\", \"stroke-linecap\": \"round\"}, svg);\n    const cOut = el(\"path\", {fill: \"none\", stroke: OUT, \"stroke-width\": 6, \"stroke-dasharray\": \"16 9\", \"stroke-linejoin\": \"round\"}, svg);\n    const labIn = txt(svg, tx(9.3) - 10, ey(SUN_IN(9.3)) - 8, \"sunlight in\", {\"font-size\": 20, \"font-weight\": 700, fill: IN, \"text-anchor\": \"end\"});\n    const labOut = txt(svg, tx(18.6), ey(MODEL.out(18.6)) - 16, \"heat out\", {\"font-size\": 20, \"font-weight\": 700, fill: OUT, \"text-anchor\": \"start\"});\n    const labWarm = txt(svg, tx(12.4), ey(0.6), \"warming\", {\"font-size\": 19, \"font-weight\": 700, fill: \"#B5651D\", \"text-anchor\": \"middle\"});\n    const labCool = txt(svg, tx(21.6), ey(0.06), \"cooling\", {\"font-size\": 19, \"font-weight\": 700, fill: \"#3E6D96\", \"text-anchor\": \"middle\"});\n    const bracket = el(\"line\", {\"stroke-width\": 5, \"stroke-linecap\": \"round\"}, svg);\n    const dotIn = el(\"circle\", {r: 9, fill: IN, stroke: \"#fff\", \"stroke-width\": 3}, svg);\n    const dotOut = el(\"circle\", {r: 9, fill: OUT, stroke: \"#fff\", \"stroke-width\": 3}, svg);\n    el(\"rect\", {x: X0, y: 500, width: X1 - X0, height: 26, fill: \"#2F3640\"}, svg);\n    el(\"rect\", {x: tx(6), y: 500, width: tx(18) - tx(6), height: 26, fill: \"#FFD95A\"}, svg);\n    [[0, \"midnight\"], [6, \"sunrise\"], [12, \"noon\"], [18, \"sunset\"], [24, \"midnight\"]].forEach(([h, s]) =>\n      txt(svg, tx(h), 556, s, {\"font-size\": 17, fill: \"#444\", \"text-anchor\": \"middle\"}));\n    const nowLine = el(\"line\", {y1: 96, y2: 530, stroke: \"#C2185B\", \"stroke-width\": 2.5, \"stroke-dasharray\": \"7 6\"}, svg);\n    const barStar = el(\"path\", {fill: \"#C2185B\", stroke: \"#fff\", \"stroke-width\": 2}, svg);\n    const cap = el(\"g\", {\"font-size\": 19, \"text-anchor\": \"middle\", fill: \"#444\", \"font-style\": \"italic\"}, svg);\n    txt(cap, 400, 596, \"More sunlight in than heat out: it warms up.\");\n    txt(cap, 400, 622, \"More heat out than sunlight in: it cools down.\");\n    return function update(t, o) {\n      const hide = o.path === \"hide\", whole = o.path === \"whole\", end = whole ? 24 : t;\n      [ghostIn, ghostOut].forEach((e) => e.style.display = o.path === \"trace\" ? \"\" : \"none\");\n      [cIn, cOut, fills, labIn, labOut].forEach((e) => e.style.display = hide ? \"none\" : \"\");\n      cIn.setAttribute(\"d\", line(SUN_IN, 0, end)); cOut.setAttribute(\"d\", line(MODEL.out, 0, end));\n      coolA.setAttribute(\"d\", gap(0, Math.min(end, tMin)));\n      warmF.setAttribute(\"d\", gap(tMin, Math.min(end, tMax)));\n      coolB.setAttribute(\"d\", gap(tMax, end));\n      labWarm.style.display = !hide && end >= 13.8 ? \"\" : \"none\";\n      labCool.style.display = !hide && end >= 22.6 ? \"\" : \"none\";\n      marks[0].style.display = !hide && end >= tMin + 0.3 ? \"\" : \"none\";\n      marks[1].style.display = !hide && end >= tMax + 0.3 ? \"\" : \"none\";\n      const a = SUN_IN(t), b = MODEL.out(t), d = a - b;\n      dotIn.setAttribute(\"cx\", tx(t)); dotIn.setAttribute(\"cy\", ey(a));\n      dotOut.setAttribute(\"cx\", tx(t)); dotOut.setAttribute(\"cy\", ey(b));\n      bracket.setAttribute(\"x1\", tx(t)); bracket.setAttribute(\"x2\", tx(t)); bracket.setAttribute(\"y1\", ey(a)); bracket.setAttribute(\"y2\", ey(b));\n      bracket.setAttribute(\"stroke\", d > 0 ? \"#E08A2E\" : \"#5B8DB8\");\n      [dotIn, dotOut, bracket].forEach((e) => e.style.display = hide ? \"none\" : \"\");\n      now.textContent = Math.abs(d) < 0.012 ? \"Right now: in = out, so the temperature holds steady\"\n        : a === 0 ? \"Right now: no sunlight in, but heat still goes out: cooling\"\n        : d > 0 ? \"Right now: more sunlight in than heat out: warming\"\n        : \"Right now: more heat out than sunlight in: cooling\";\n      now.setAttribute(\"fill\", Math.abs(d) < 0.012 ? \"#C2185B\" : d > 0 ? \"#B5651D\" : \"#3E6D96\");\n      nowLine.setAttribute(\"x1\", tx(t)); nowLine.setAttribute(\"x2\", tx(t)); nowLine.setAttribute(\"y1\", hide ? 490 : 96);\n      barStar.setAttribute(\"d\", starPath(tx(t), 513, 16, 6.5));\n      cap.style.display = o.captions ? \"\" : \"none\";\n    };\n  }\n\n  // ---------- one clock, many panes ----------\n  const cfg = { sunRight: new URLSearchParams(window.SIM_Q || location.search).get(\"sun\") === \"right\" };\n  let panes = [];\n  function buildPanes() {\n    [\"paneRot\", \"paneSide\", \"paneGraph\", \"paneEnergy\", \"paneFlat\", \"pane3d\"].forEach((id) => $(id).replaceChildren());\n    panes = [makeRotationPane($(\"paneRot\"), cfg), makeSidePane($(\"paneSide\"), cfg), makeGraphPane($(\"paneGraph\")),\n             makeEnergyPane($(\"paneEnergy\")), makeFlatPane($(\"paneFlat\")), make3DPane($(\"pane3d\"), cfg)];\n  }\n  buildPanes();\n  const params = new URLSearchParams(window.SIM_Q || location.search);\n  const has = (k) => params.has(k);\n  let t = has(\"t\") ? Math.min(24, Math.max(0, parseFloat(params.get(\"t\")) || 0)) : 0;\n  let playing = false, speed = 1.2, skipNight = false;\n  const opts = { path: params.get(\"path\") || \"trace\", captions: params.get(\"captions\") !== \"off\", direct: params.get(\"direct\") === \"on\" };\n  // Which views start on: ?views=rot,side,graph,energy,flat,3d (default: Earth from space + temperature)\n  const VIEW_IDS = {rot: \"paneRot\", side: \"paneSide\", graph: \"paneGraph\", energy: \"paneEnergy\", flat: \"paneFlat\", \"3d\": \"pane3d\"};\n  const startViews = (params.get(\"views\") || \"rot,graph\").split(\",\").map((k) => VIEW_IDS[k.trim()]).filter(Boolean);\n  Object.values(VIEW_IDS).forEach((id) => $(id).hidden = !startViews.includes(id));\n  if (!startViews.length) $(\"paneRot\").hidden = false;\n  // Grid: 1 view fills the screen, 2 or 3 sit side by side, 4 make a 2 \u00d7 2\n  // Temperature + in/out both on: they stack in one column so their time axes line up; the others span both rows\n  function layout() {\n    const shown = [...document.querySelectorAll(\".pane\")].filter((p) => !p.hidden);\n    const m = document.querySelector(\"main\");\n    document.querySelectorAll(\".pane\").forEach((p) => { p.style.gridRow = \"\"; p.style.gridColumn = \"\"; });\n    if (!$(\"paneGraph\").hidden && !$(\"paneEnergy\").hidden) {\n      const others = shown.filter((p) => p.id !== \"paneGraph\" && p.id !== \"paneEnergy\");\n      others.forEach((p, i) => { p.style.gridColumn = String(i + 1); p.style.gridRow = \"1 / span 2\"; });\n      const c = String(others.length + 1);\n      $(\"paneGraph\").style.gridColumn = c; $(\"paneGraph\").style.gridRow = \"1\";\n      $(\"paneEnergy\").style.gridColumn = c; $(\"paneEnergy\").style.gridRow = \"2\";\n      m.style.gridTemplateColumns = `repeat(${others.length + 1}, minmax(0, 1fr))`;\n      m.style.gridTemplateRows = \"repeat(2, minmax(0, 1fr))\";\n      return;\n    }\n    const n = shown.length;\n    const cols = n === 4 ? 2 : n > 4 ? 3 : n, rows = n >= 4 ? 2 : 1;   // 1\u20133 in a row, 4 = 2 \u00d7 2, 5\u20136 = 3 + 3\n    m.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;\n    m.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;\n  }\n  layout();\n\n  const phaseName = (u) =>\n    u < 5.5 ? \"night\" : u < 6.5 ? \"sunrise\" : u < 11.5 ? \"morning\" : u < 12.5 ? \"noon\" :\n    u < 17.5 ? \"afternoon\" : u < 18.5 ? \"sunset\" : u < 23.5 ? \"evening\" : \"midnight\";\n\n  function render() {\n    $(\"sunUp\").textContent = (t > SUNRISE && t < SUNSET) ? \"YES\" : (t === SUNRISE || t === SUNSET) ? \"at the edge\" : \"NO\";\n    $(\"phase\").textContent = phaseName(t);\n    $(\"slider\").value = t;\n    panes.forEach((u) => u(t, opts));\n  }\n\n  let last = null;\n  function frame(ts) {\n    if (!playing) { last = null; return; }\n    if (last !== null) {\n      t += speed * (ts - last) / 1000;                    // speed = hours per second\n      if (skipNight && t > SUNSET + 0.6) t = SUNRISE - 0.6; // jump the night: a new day, the path restarts\n      if (t >= 24) t -= 24;\n    }\n    last = ts; render(); requestAnimationFrame(frame);\n  }\n  function setPlaying(p) {\n    playing = p;\n    $(\"play\").textContent = p ? \"\u275a\u275a Pause\" : \"\u25b6 Play\";\n    $(\"play\").classList.toggle(\"on\", p);\n    if (p) requestAnimationFrame(frame);\n  }\n\n  $(\"play\").onclick = () => setPlaying(!playing);\n  $(\"slider\").oninput = (e) => { t = parseFloat(e.target.value); render(); };\n  document.querySelectorAll(\"[data-jump]\").forEach((b) => b.onclick = () => { setPlaying(false); t = +b.dataset.jump; render(); });\n  const pick = (attr, cb) => document.querySelectorAll(`[${attr}]`).forEach((b) => b.onclick = () => {\n    document.querySelectorAll(`[${attr}]`).forEach((o) => o.classList.remove(\"on\"));\n    b.classList.add(\"on\"); cb(b.getAttribute(attr)); render();\n  });\n  pick(\"data-speed\", (v) => speed = +v);\n  pick(\"data-path\", (v) => opts.path = v);\n  document.querySelectorAll(\"[data-path]\").forEach((b) => b.classList.toggle(\"on\", b.dataset.path === opts.path));\n  // View toggles: any pane can be switched off, but never the last one showing\n  document.querySelectorAll(\"[data-pane]\").forEach((b) => {\n    b.classList.toggle(\"on\", !$(b.dataset.pane).hidden);\n    b.onclick = () => {\n      const pane = $(b.dataset.pane);\n      const showing = [...document.querySelectorAll(\".pane\")].filter((p) => !p.hidden).length;\n      if (!pane.hidden && showing === 1) return;\n      pane.hidden = !pane.hidden; b.classList.toggle(\"on\", !pane.hidden); layout();\n    };\n  });\n  $(\"nightBtn\").onclick = () => { skipNight = !skipNight; $(\"nightBtn\").classList.toggle(\"on\", skipNight); };\n  // One switch for every view: the space views and the 3D dome move their camera; \"facing south\" stays true to the person\n  const sunLabel = () => { $(\"sunBtn\").textContent = cfg.sunRight ? \"Sun on the right\" : \"Sun on the left\"; $(\"sunBtn\").classList.toggle(\"on\", cfg.sunRight); };\n  sunLabel();\n  $(\"sunBtn\").onclick = () => { cfg.sunRight = !cfg.sunRight; sunLabel(); buildPanes(); render(); };\n  $(\"dirBtn\").classList.toggle(\"on\", opts.direct);\n  $(\"dirBtn\").onclick = () => {                     // turning it on also shows the 3D view if it's off\n    opts.direct = !opts.direct; $(\"dirBtn\").classList.toggle(\"on\", opts.direct);\n    if (opts.direct && $(\"pane3d\").hidden) { $(\"pane3d\").hidden = false; document.querySelector('[data-pane=\"pane3d\"]').classList.add(\"on\"); layout(); }\n    render(); };\n  $(\"capBtn\").classList.toggle(\"on\", opts.captions);\n  $(\"capBtn\").onclick = () => { opts.captions = !opts.captions; $(\"capBtn\").classList.toggle(\"on\", opts.captions); render(); };\n  $(\"fsBtn\").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();\n  document.addEventListener(\"keydown\", (e) => {\n    if (e.key === \" \") { e.preventDefault(); setPlaying(!playing); }\n    else if (e.key === \"ArrowRight\") { setPlaying(false); t = Math.min(24, Math.floor(t + 1e-6) + 1); render(); }\n    else if (e.key === \"ArrowLeft\")  { setPlaying(false); t = Math.max(0, Math.ceil(t - 1e-6) - 1); render(); }\n    else if (e.key === \"f\" || e.key === \"F\") $(\"fsBtn\").click();\n  });\n\n  const menus = [...document.querySelectorAll(\"details.menu\")];\n  menus.forEach((d) => d.addEventListener(\"toggle\", () => { if (d.open) menus.forEach((o) => { if (o !== d) o.open = false; }); }));\n  document.addEventListener(\"click\", (e) => { if (!e.target.closest(\"details.menu\")) menus.forEach((d) => d.open = false); });\n  document.querySelectorAll(\"[data-jump], [data-speed], [data-path]\").forEach((b) =>\n    b.addEventListener(\"click\", () => b.closest(\"details\").open = false));\n  // Embedded in the CER page (?embed=1, 2026-12-06): no title or controls; the page sets the time with postMessage({setT}).\n  if (params.get(\"embed\") === \"1\") {\n    document.querySelector(\"header\").style.display = \"none\"; document.querySelector(\".bar\").style.display = \"none\";\n    window.addEventListener(\"message\", (e) => { const m = e.data || {}; if (\"city\" in m) { showCity = m.city || null; render(); } if (typeof m.setT === \"number\") { setPlaying(false); t = Math.min(24, Math.max(0, m.setT)); render(); } });\n    if (window.parent !== window) window.parent.postMessage({ src: \"oneday\", ready: true }, \"*\");\n  }\n  render();\n  if (params.get(\"play\") === \"1\") setPlaying(true);\n})();\n</script>\n</body>\n</html>\n"};
(function () {
  var d = document, l = d.createElement('link'), st = d.createElement('style');
  l.rel = 'stylesheet'; l.href = "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap"; d.head.appendChild(l);
  st.textContent = "\n:root{--r-bg:#e3f8fd;--r-bd:#00a6c8;--c-bg:#fff4b8;--c-bd:#e0b800;--e-bg:#fde6f3;--e-bd:#d6339a;--ink:#222;--muted:#666;--good:#1e8449;--warn:#A04000}\n*{box-sizing:border-box}\nhtml,body{margin:0;background:#eef0f3;color:var(--ink);font-family:Lexend,Arial,sans-serif}\nbutton{font-family:inherit}\n#bar{display:flex;align-items:center;gap:14px;background:#2F3640;color:#fff;padding:8px 16px;min-height:48px;flex-wrap:wrap;position:relative;z-index:11}\n#bar button.home:disabled{opacity:.35;cursor:default}\n#bar button.home{color:#fff;font-weight:600;background:none;border:0;font-size:16px;cursor:pointer;padding:4px 0}\n#bar .title{font-weight:700;font-size:17px}\n#parts{display:flex;gap:6px;margin-left:auto;flex-wrap:wrap}\n#parts span{font-size:13px;padding:3px 9px;border-radius:12px;background:#454d59;color:#ccd}\n#parts span.now{background:#FFC20E;color:#222;font-weight:700}\n#parts span.done{background:#1e8449;color:#fff}\n#saved{font-size:13px;color:#cfe}\n#main{display:grid;grid-template-columns:minmax(0,58fr) minmax(0,42fr);gap:14px;padding:14px;max-width:1400px;margin:0 auto}\n.panel{background:#fff;border-radius:14px;border:2px solid #cfd4da;padding:14px;position:relative}\n#work{display:flex;flex-direction:column;gap:10px}\n#card,#fcard{font-size:20px;line-height:1.4}\n.help{display:block;margin-top:8px;font-size:17px;color:#6b3a00;background:#FFF3DC;border-left:5px solid #F28C28;padding:8px 12px;border-radius:6px}\n.ok{color:var(--good);font-weight:700}.try{color:var(--warn);font-weight:700}\n.banner{display:block;font-size:16px;color:var(--good);font-weight:600;margin-bottom:6px}\n#stage>svg{width:100%;height:auto;max-height:46vh;display:block}\n.box.N{background:#f3f4f6;border-color:#9aa3ad}\n.stamp{display:inline-block;margin:0 0 8px;padding:6px 16px;border:4px solid #1e8449;border-radius:10px;color:#1e8449;font-weight:700;font-size:20px;letter-spacing:.04em;transform:rotate(-3deg);background:#f2fbf4}\n.stamp.small{font-size:15px;padding:3px 10px;border-width:3px}\n.overview{border:2px solid #cfd4da;border-radius:12px;padding:10px;background:#fff}\n.readback{margin:8px 0 10px;display:flex;flex-direction:column;gap:6px;font-size:17px}\n.rb{display:inline-block;font-size:13px;font-weight:700;padding:1px 8px;border-radius:8px;border:2px solid}\n.rb.C{background:var(--c-bg);border-color:var(--c-bd)}.rb.E{background:var(--e-bg);border-color:var(--e-bd)}.rb.R{background:var(--r-bg);border-color:var(--r-bd)}\n#trk,#globe{width:100%;height:calc(100vh - 330px);min-height:250px;max-height:470px;border:1px solid #d5d9de;border-radius:10px;display:none}\n#views{display:flex;flex-direction:column;gap:10px}\nbody.open #main{grid-template-columns:1fr}body.open #frame{display:none}\nbody.open #views{flex-direction:row;align-items:flex-start}body.open #views>*{flex:1 1 0;min-width:0}\nbody.open #trk,body.open #globe{height:440px;max-height:none}\n#stage:empty{display:none}\n.bigq{display:inline-block;font-size:1.25em;margin:.35em 0}\n.stagehd{font-size:14px;font-weight:700;color:#04566a;letter-spacing:.04em;text-transform:uppercase}\n#controls,#fctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}\n.strip{display:flex;flex-direction:column;gap:8px;background:#F7F8FA;border:2px solid #e1e5ea;border-radius:12px;padding:10px 12px}\n#frame .strip{margin-top:12px}#tray{margin:0}\n#work>.strip:has(#card:empty):has(#controls:empty){display:none}\n.choice{flex:1 1 30%;min-width:180px;text-align:left;font-size:17px;padding:11px 14px;border-radius:10px;border:2px solid #9aa3ad;background:#fff;cursor:pointer}\n.choice:hover{border-color:#2F3640;background:#f6f7f9}\n.choice.wrong{border-color:#b00;background:#fdecea;color:#777}\n/* a right answer is confirmed before the next question (Adam, 12/6: students may not notice the question changed) */\n.choice.right,.pad button.right,.typed.right{border-color:#1e8449!important;background:#e3f4e8!important;color:#14532d!important}\n.ok.big{font-size:22px}\n#card.flash,#fcard.flash{animation:flash 1.4s ease-out;border-radius:8px}\n@keyframes flash{0%{background:#FFF3B0}100%{background:transparent}}\n.btn{font-size:18px;font-weight:600;padding:10px 22px;border-radius:10px;border:0;background:#2F3640;color:#fff;cursor:pointer}\n.btn:disabled{opacity:.4;cursor:default}\n.pad{display:grid;grid-template-columns:repeat(6,50px);gap:6px}\n.pad button,.ampm button{font-size:19px;font-weight:600;height:42px;border-radius:10px;border:2px solid #9aa3ad;background:#fff;cursor:pointer}\n.pad button.on,.ampm button.on{background:#2F3640;color:#fff;border-color:#2F3640}\n.ampm{display:flex;flex-direction:column;gap:6px}.ampm button{width:68px}\n.opts{display:flex;gap:10px;flex-wrap:wrap;width:100%;margin-bottom:2px}\n.dslot{display:inline-block;min-width:200px;min-height:1.6em;padding:4px 12px;border:3px dashed #b08900;border-radius:10px;background:#fff;text-align:center;font-weight:700;font-size:19px;vertical-align:middle}\n.dslot.hot{background:#fff6cf;border-style:solid}.dslot.set{border-style:solid}.dslot.right{border-color:#1e8449!important;background:#e3f4e8!important;color:#14532d}\n.dbank{align-items:center;gap:8px;margin-top:8px}.stem .dslot{min-width:130px;font-size:17px;padding:2px 10px}.dhint{font-size:15px;color:#555}\n.dchip{display:inline-block;padding:6px 14px;border:2px solid #7a6a3a;border-radius:10px;background:#fffdf5;font-weight:600;font-size:18px;color:#333;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 2px 0 #d8cfae}\n.dchip.lift{opacity:.35}.dchip.off{cursor:default;opacity:.55;box-shadow:none}.dchip.wrong{text-decoration:line-through;color:#8a929b}.dchip.right{background:#e3f4e8;border-color:#1e8449;color:#14532d;opacity:1}\n.dchip.ghost{position:fixed;z-index:9999;pointer-events:none;cursor:grabbing;box-shadow:0 6px 14px rgba(0,0,0,.25);opacity:1}\n#fctl .dchip{font-size:15px;padding:4px 10px}#fctl .dslot{min-width:160px;font-size:16px}\n.opt{font-size:18px;padding:8px 14px;border-radius:8px;background:#EEF1F4;color:#2F3640;user-select:none;-webkit-user-select:none;cursor:default}\n.opt.wrong{text-decoration:line-through;color:#8a929b}.opt.right{background:#e3f4e8;color:#14532d;font-weight:700}\ninput.typed.word{width:260px;font-size:20px;text-align:left}\n#fctl .opts{gap:6px;margin-bottom:4px}#fctl .opt{font-size:15px;padding:5px 10px}#fctl input.typed.word{width:190px}\n.stem{font-size:17px;line-height:1.35;margin:0 0 2px;width:100%}.blank{display:inline-block;min-width:90px;border-bottom:3px solid #2F3640;text-align:center;font-weight:700}.blank.filled{color:#14532d;background:#e3f4e8}\n.num{white-space:nowrap;font-size:18px;font-weight:600;display:flex;align-items:center;gap:10px}\ninput.typed{width:70px;min-width:0}\n.typed{font-size:24px;font-weight:700;min-width:96px;padding:6px 12px;border:2px solid #2F3640;border-radius:10px;text-align:center}\n/* the frame */\n#frame h2{margin:0 0 4px;font-size:17px;color:#444}\n#frame .q{font-size:15px;color:var(--muted);margin:0 0 10px}\n.bf{position:relative;display:grid;grid-template-columns:minmax(0,38fr) minmax(0,28fr) minmax(0,34fr);column-gap:28px;align-items:center}\n.bf .col{display:flex;flex-direction:column;gap:14px;border-radius:10px;padding:4px;min-height:110px;justify-content:center}\n.bf.placing .col{cursor:pointer;outline:3px dashed #FFC20E;outline-offset:2px}\n.bf.placing .col:hover{background:#FFF8E1}\n.bf .head{font-size:13px;font-weight:700;letter-spacing:.05em}\n.bf .head.c{color:#04566a}.bf .head.e{color:#a0206f}\n.box{border:3px solid;border-radius:10px;padding:13px 8px 7px;font-size:14.5px;line-height:1.3;display:flex;flex-direction:column;gap:6px;align-items:center;text-align:center;min-height:64px;background:#fff;position:relative}\n.box.R{background:var(--r-bg);border-color:var(--r-bd)}\n.box.C{background:var(--c-bg);border-color:var(--c-bd);font-weight:600;font-size:15.5px}\n.box.E{background:var(--e-bg);border-color:var(--e-bd)}\n.box.empty{background:#fafafa;border:2px dashed #c9ced4;min-height:84px}\n.box.new{animation:pop .9s ease-out}\n.box .th{flex:0 0 auto;width:80px;height:52px;max-width:100%;border-radius:6px;background:#fff;border:1px solid #ddd;overflow:hidden}\n.box .th svg{width:100%;height:100%;display:block}\n/* source tags are Brain Frames thought bubbles (Adam, 12/6 13:11, Q5): a cloud with two small dots trailing to its box */\n.cloud{position:absolute;top:-16px;left:8px;font-size:11px;font-weight:700;background:#fff;border:2px solid #9aa3ad;border-radius:14px 16px 13px 17px / 12px 13px 12px 14px;padding:1px 9px;color:#444;white-space:nowrap;box-shadow:3px -2px 0 -1px #fff,3px -2px 0 1px #9aa3ad}\n.cloud::before,.cloud::after{content:\"\";position:absolute;background:#fff;border:2px solid #9aa3ad;border-radius:50%}\n.cloud::before{width:7px;height:7px;left:12px;bottom:-9px}.cloud::after{width:4px;height:4px;left:20px;bottom:-14px}\n.claimtag{font-size:11px;font-weight:700;color:#6b5500;letter-spacing:.05em}\n#tray{margin:8px 0 10px;padding:6px 10px;border:2px dashed #FFC20E;border-radius:12px;background:#FFFDF3;display:flex;gap:12px;align-items:center}\n#tray .box{width:320px;flex:0 0 auto;flex-direction:row;text-align:left}\n#tray .box .th{width:64px;height:44px}\n#tray .lbl{font-size:14px;color:#6b5500;font-weight:600}\n#arrows{position:absolute;inset:0;pointer-events:none;overflow:visible}\n/* Write (12/7) */\n.wf{margin-bottom:6px}.wf h2{font-size:15px!important}.wf .q{display:none}\n.wf .box{font-size:12.5px;min-height:0;padding:11px 6px 5px}.wf .box .th{display:none}.wf .bf{row-gap:8px}.wf .bf .col{min-height:0;gap:16px}.wf .bf .head{margin-bottom:4px}\n.box.dim{opacity:.25}\n.wchips{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0 2px}\n.wchip{font-size:16px;padding:4px 10px;border-radius:8px;border:2px solid}.wchip.E{background:var(--e-bg);border-color:var(--e-bd)}.wchip.R{background:var(--r-bg);border-color:var(--r-bd)}.wchip.C{background:var(--c-bg);border-color:var(--c-bd)}\n.wlink{font-size:15px;color:var(--muted);font-style:italic}\n.wtxt{width:100%;font-size:20px;font-family:inherit;padding:10px 12px;border:2px solid #2F3640;border-radius:10px;line-height:1.4;resize:vertical}\n.wsent{font-size:22px;line-height:1.45;margin:10px 0;padding:10px 14px;background:#fff;border-left:5px solid #2F3640;border-radius:6px}\n.wall{font-size:19px;line-height:1.7;margin:10px 0;padding:12px 16px;background:#fff;border:2px solid #e1e5ea;border-radius:10px}\n.wall .sent[data-k]{cursor:pointer;border-radius:4px;padding:1px 2px}.wall .sent[data-k]:hover{background:#FFF3B0}.wall .sent.editing{background:#FFF3B0}\n.btn.ghost{background:#fff;color:#2F3640;border:2px solid #2F3640}\n.tiltsim canvas{width:100%;height:auto;display:block}.tiltrow{display:flex;align-items:center;gap:14px;margin-top:6px}.tiltrow input{flex:1;min-width:0}.tiltrow .btn{min-width:118px;padding:8px 14px;font-size:17px}.tiltrow .btn.ghost{min-width:0;background:#fff;color:#333;border:2px solid #bbb}\n.cyc .box,.cyc .det{transition:opacity .25s,box-shadow .25s}.cyc .hot{box-shadow:0 0 0 5px #FFC20E,0 0 18px 4px rgba(255,194,14,.7);opacity:1}.cyc .dim{opacity:.3}\n/* the One day cycle (Adam, 12/7 07:38): built around the day/night Earth, in order from day into night and back */\n/* the sentence matrix (LITERACY-FRAMEWORK \u00a7 Sentence): blue = who/what, orange = what we know, dotted = removable (when,\n   where, condition), and the because-part in the reasoning colour, so it ties back to CAUSES in the frame */\n.mx{margin:10px 0;line-height:2.6;font-size:19px}\n.mxp{display:inline-block;padding:2px 10px;border-radius:8px;border:3px solid;line-height:1.35;vertical-align:top;text-align:center}\n.mxp small{display:block;font-size:11px;font-weight:700;letter-spacing:.03em;opacity:.8}\n.mxp.who{background:#E3EEFB;border-color:#1F5FBF}.mxp.know{background:#FFF0E0;border-color:#E07B00}\n.mxp.when,.mxp.where,.mxp.cond{background:#fff;border-style:dashed;border-color:#777}.mxp.why{background:var(--r-bg);border-color:var(--r-bd)}\n.mxp.blank{color:#666;font-size:14px;font-style:italic;min-width:90px;opacity:.75}.mxp.blank.cur{opacity:1;box-shadow:0 0 0 4px #FFC20E}\n.wsent.nonex{text-decoration:wavy underline #c0392b;text-underline-offset:5px}\n.starter{display:block;margin-top:8px;padding:6px 10px;background:#EEF4FB;border-left:4px solid #3B82C4;border-radius:6px;font-size:16px}\n.cmp{position:relative;display:grid;grid-template-columns:minmax(0,21fr) minmax(0,17fr) minmax(0,30fr) minmax(0,17fr) minmax(0,21fr);column-gap:12px;align-items:center;margin-top:10px}\n.cmp .zone{display:flex;flex-direction:column;gap:12px;justify-content:center;align-items:stretch;min-height:320px;border-radius:12px;position:relative;z-index:1}\n.cmp.placing .zone{cursor:pointer;outline:3px dashed #FFC20E;outline-offset:2px}.cmp.placing .zone:hover{background:#FFF8E1}\n.cmp .tp{border:3px solid #2F3640;border-radius:10px;background:#fff;padding:6px 4px 8px;text-align:center;font-weight:700;font-size:14px;line-height:1.2;position:relative;z-index:1}\n.cmp .tp svg{display:block;width:54px;height:58px;margin:0 auto 4px}\n.cmp .ci{border:3px solid #2F3640;border-radius:50%;background:#fff;padding:10px 10px;text-align:center;font-size:12.5px;line-height:1.2;min-height:64px;display:flex;align-items:center;justify-content:center}\n.cmp .ci.new{animation:pop .9s ease-out}.cmp .dim{opacity:.25}\n.cmp svg.cl{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;overflow:visible}\n.cyc{position:relative;width:min(100%,420px);aspect-ratio:640/560;margin:4px auto 0}\n.cyc svg.cs{position:absolute;inset:0;width:100%;height:100%;overflow:visible}\n.cyc.placing{cursor:pointer;outline:3px dashed #FFC20E;outline-offset:2px;border-radius:14px}\n.cyc.placing:hover{background:#FFFDF3}\n.cyc .box{position:absolute;width:26%;transform:translate(-50%,-50%);font-size:14px;min-height:0;padding:8px 6px}\n.box.S{background:#fff;border-color:#2F3640;font-weight:600}\n.cyc .det{position:absolute;width:19%;aspect-ratio:1;border-radius:50%;border:3px solid #2F3640;background:#fff;display:flex;align-items:center;justify-content:center;text-align:center;font-size:12.5px;line-height:1.2;transform:translate(-50%,-50%);padding:6px}\n.cyc .det.new,.cyc .box.new{animation:pop .9s ease-out}\n.cyc .cloud{top:2px;left:0}\n@keyframes pop{0%{transform:scale(.85);box-shadow:0 0 0 10px rgba(255,194,14,.8)}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(255,194,14,0)}}\n/* focus: everything but the lit panel darkens (Adam, 2026-12-06) */\n#shade{position:fixed;inset:0;background:rgba(20,24,30,.62);z-index:10}\n.lit{position:relative;z-index:11;box-shadow:0 0 0 4px #FFC20E}\n/* the brain-frame board (2026-12-10) */\nbody.boarding #main{grid-template-columns:minmax(0,40fr) minmax(0,60fr)}\n.bfhead{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:6px}.bfhead h2{margin:0}.bfhead .q{font-size:15px;color:var(--muted)}\n#bfDoneSlot{margin-left:auto}#bfHint{font-size:14px;color:#555;min-height:0;margin:-4px 0 4px}#bfHint:empty{display:none}\n.bfboard .bfsvg{max-height:calc(100vh - 205px);margin:0 auto}\n.pics{display:flex;gap:6px;align-items:center;flex-wrap:wrap;background:#F7F8FA;border:2px dashed #cfd4da;border-radius:12px;padding:6px 10px}\n.pics[hidden]{display:none}.pics .lbl{font-size:14px;color:#555;font-weight:600;max-width:90px;line-height:1.2}\nbody.boarding #pics{order:-1}body.boarding #tbar{order:-1}\n#tbar{display:flex;gap:10px;align-items:center;background:#F7F8FA;border:2px solid #cfd4da;border-radius:12px;padding:4px 12px;margin-bottom:6px}#tbar[hidden]{display:none}#tbar .lbl{font-size:14px;color:#555;font-weight:600}#tbar input{flex:1;accent-color:#E0A800;height:28px}#tClk{min-width:78px;text-align:right;font-size:16px}body.boarding #work .strip{order:-2}\n.ptile{width:84px;border:2px solid #cfd4da;border-radius:8px;background:#fff;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;text-align:center;font-size:11px;line-height:1.2;color:#555;padding:3px}\n.ptile:hover{border-color:#FFC20E}.ptile.armed{border-color:#1e8449;box-shadow:0 0 0 3px #1e8449}\nol.mk{margin:6px 0 0;padding-left:26px;font-size:18px;line-height:1.35}ol.mk li{margin:3px 0}.ptile svg{width:100%;height:auto;display:block;pointer-events:none}\n.picghost{position:fixed;z-index:50;width:110px;pointer-events:none;opacity:.9;transform:translate(-50%,-50%) rotate(-3deg);box-shadow:0 6px 18px rgba(0,0,0,.3);border:2px solid #FFC20E;border-radius:8px;background:#fff}\n.picghost svg{width:100%;height:auto;display:block}\nbody.picdrag iframe{pointer-events:none}body.picdrag{cursor:grabbing}\n.bfboard.drop{outline:4px dashed #FFC20E;outline-offset:2px}\n.bfs.droptarget .body{stroke:#FFC20E;stroke-width:6}\n.bfs>text.cap,.bfs.bubble>text.cap,.bfs.circle>text.cap{font-size:12px;font-weight:500;font-style:normal;fill:#666}\n.earthbg .bglab{font-family:Lexend,Arial,sans-serif;font-size:16px;font-weight:700;fill:#555}.earthbg .bglab.w{fill:#fff}\n.earthbg .bgtag{font-family:Lexend,Arial,sans-serif;font-size:13px;font-style:italic;fill:#777}\n.bfwrap{position:relative}\n.bftools{display:flex;gap:6px;align-items:center;flex-wrap:nowrap;margin-bottom:6px}\n.bftools .btn{font-size:16px;padding:8px 12px;white-space:nowrap}\n#bfNew{font-size:17px;font-family:inherit;padding:6px 10px;border:2px solid #2F3640;border-radius:10px;flex:1 1 150px;min-width:120px}\n.btn.soft{background:#fff;color:#2F3640;border:2px solid #cfd4da}\n#bfHint{font-size:15px;color:#555;flex-basis:100%}\n.bfboard{border:2px solid #cfd4da;border-radius:12px;background:#fcfcfd;touch-action:none;user-select:none;-webkit-user-select:none}\n.bfsvg{width:100%;height:auto;display:block}\n.bfs{cursor:grab}\n.bfs .body{stroke-width:3;fill:#fff;stroke:#2F3640}\n.bfs.bubble .body{stroke:#7a7f87;stroke-width:2.5}\n.bfs.claim .body{fill:var(--c-bg);stroke:var(--c-bd)}\n.bfs>text{font-family:Lexend,Arial,sans-serif;font-weight:600;font-size:19px;fill:#222;pointer-events:none}\n.bfs.circle>text{font-size:18px}\n.bfs.bubble>text{font-size:16px;font-style:italic;font-weight:500;fill:#333}\n.bfs>text.ph{fill:#999}\n.bfs .halo{fill:none;stroke:#FFC20E;stroke-width:4;stroke-dasharray:9 6}\n.bfs.pend .halo{stroke:#1e8449;stroke-dasharray:none}\n.bfl .lk{stroke:#333;stroke-width:3}\n.bfl .tail{fill:#fff;stroke:#7a7f87;stroke-width:2}.bfl .onarrow{fill:#7a7f87}\n.bfl .hit{stroke:transparent;stroke-width:26;cursor:pointer}\n.bfl.sel .lk,.bfl.sel .tail{stroke:#d08a00}\n.bfsel[hidden],.bfed[hidden]{display:none!important}\nbody.boarding #work .strip{order:-1}\nbody.boarding #trk,body.boarding #globe{height:calc(100vh - 380px);min-height:240px;max-height:420px}\nbody.boarding #stage>svg{max-height:calc(100vh - 380px)}\nbody.boarding.asking #main{grid-template-columns:minmax(0,56fr) minmax(0,44fr)}\nbody.boarding.asking #trk,body.boarding.asking #globe{height:calc(100vh - 290px);max-height:480px}\nbody.boarding.asking #stage>svg{max-height:calc(100vh - 300px)}\nbody.open #trk,body.open #globe{height:calc(100vh - 300px);min-height:240px}   /* Round 12: taller on See one day */\n.bfsel{position:absolute;z-index:5;display:flex;gap:4px;background:#2F3640;padding:5px;border-radius:10px}\n.bfsel button{background:#454d59;color:#fff;border:0;border-radius:7px;padding:7px 10px;font-size:14px;font-family:inherit;cursor:pointer;white-space:nowrap}\n.bfsel button.on{background:#FFC20E;color:#222;font-weight:700}\n.bfsel button.go{background:#1e8449}.bfsel button.del{background:#a33}.bfsel .sep{width:6px}\n.bfed{position:absolute;z-index:6;font-size:18px;font-family:inherit;padding:6px 8px;border:3px solid #FFC20E;border-radius:10px;height:66px;resize:none}\n.bfview{border:2px solid #cfd4da;border-radius:12px;padding:8px;background:#fff;margin-top:8px}\n.bfview .bfsvg{max-height:40vh}\n.bfdone{display:flex;gap:10px;align-items:center;margin-top:10px;flex-wrap:wrap}\n.found{margin:8px 0 0;padding-left:20px;font-size:16px;line-height:1.35}.found li{margin:3px 0}\np.next{font-size:17px;color:#444;background:#F7F8FA;border-radius:10px;padding:10px 12px}\n.secpick{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}\n@media (max-width:820px){\n  #main{grid-template-columns:1fr;padding:8px}\n  #card,#fcard{font-size:18px}\n  .bf{column-gap:14px}.box{font-size:12.5px;padding:12px 5px 6px}.box .th{width:60px;height:42px}\n  #tray .box{width:150px}\n  #parts{margin-left:0}\n  #trk{height:420px}\n}\n/* Round 12 (Adam, 12/11): \"options to minimize panels to make the canvas larger\" */\nbody.asking #bfWide{display:none}\nbody.boarding.wide #main{grid-template-columns:minmax(0,24fr) minmax(0,76fr)}\nbody.boarding.wide #views,body.boarding.wide #tbar,body.boarding.wide #pics{display:none!important}\n.bfview.target .bfsvg{max-height:calc(100vh - 330px)}\n/* Round 12: the board tour */\n#tourHole{position:fixed;z-index:60;border-radius:12px;box-shadow:0 0 0 4px #FFC20E,0 0 0 9999px rgba(20,24,30,.35);pointer-events:none}\nbody.touring #work .strip,body.touring #back,body.touring #parts,body.touring #bfDoneSlot,body.touring #bfWide,body.touring #bfHow{pointer-events:none;opacity:.35}\n#tourCard{border:3px solid #FFC20E}#tourCard.did{background:#e6f6e6}\n.gdHole{position:fixed;z-index:58;border-radius:12px;box-shadow:0 0 0 4px #FFC20E,0 0 0 9999px rgba(20,24,30,.38);pointer-events:none}\n.gdCard{position:fixed;z-index:59;background:#fff;border:3px solid #FFC20E;border-radius:14px;padding:12px 16px;font-size:19px;line-height:1.4;box-shadow:0 6px 24px rgba(0,0,0,.35)}\n.gdCard .tn{font-size:13px;color:#777;font-weight:700;letter-spacing:.04em;text-transform:uppercase}.gdCard.did{background:#e6f6e6}\n#tourCard{position:fixed;z-index:61;background:#fff;border-radius:14px;padding:14px 18px;max-width:440px;font-size:18px;line-height:1.4;box-shadow:0 6px 24px rgba(0,0,0,.35)}\n#tourCard .tn{font-size:13px;color:#777;font-weight:700;letter-spacing:.04em;text-transform:uppercase}\n#tourCard .row{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}\n/* Round 12 (Adam, 12/11): every question card starts with the CER question it answers */\n.askq{display:block;margin:0 0 6px;font-size:19px;line-height:1.35}.askq .ak{display:inline-block;font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;background:#04566a;color:#fff;border-radius:8px;padding:2px 8px;margin-right:6px;vertical-align:2px}\n/* Round 12 (Adam, 12/11): \"being able to tap on a sim to pop it out bigger\" */\n#views{position:relative}#popB{position:absolute;top:6px;right:6px;z-index:4;font-size:15px;padding:5px 10px}#popB[hidden]{display:none}\nbody.pop #views{position:fixed;inset:58px 20px 20px;z-index:55;background:#fff;border-radius:14px;padding:46px 12px 12px;box-shadow:0 0 0 9999px rgba(20,24,30,.62);flex-direction:row;align-items:stretch}\nbody.pop #work{position:relative;z-index:56}body.pop #frame{visibility:hidden}body.pop #views>*{flex:1 1 0;min-width:0}body.pop #trk,body.pop #globe{height:100%!important;max-height:none!important}\nbody.pop #stage{display:flex;align-items:center;justify-content:center}body.pop #stage:empty{display:none}body.pop #stage svg,body.pop .bfview .bfsvg{max-height:calc(100vh - 150px)!important;width:100%}\n/* Round 12 (Adam, 12/11 12:31): \"dim the screen and grab focus on only that, then extend the focus out to the next question,\n   then to the actual sun tracker, or many of them will just not see what's happening or what they're supposed to do\" */\nbody.spot1 #frame,body.spot1 #views,body.spot2 #frame,body.spot2 #views{opacity:.14;pointer-events:none}   /* faded, not greyed: grey night shading drew the eye to the day (12/11) */\nbody.spot1 #controls,body.spot1 #fctl,body.spot1 .spotrest,body.spot1 #card>.banner,body.spot1 #card>.stagehd,body.spot2 #controls,body.spot2 #fctl{opacity:.12;pointer-events:none}\nbody.spot1 #main,body.spot2 #main{background:rgba(20,24,30,.55);border-radius:14px}\nbody.spot1 .askq{outline:4px solid #FFC20E;outline-offset:4px;border-radius:8px;background:#fff}\nbody.spot2 .spotrest{outline:4px solid #FFC20E;outline-offset:4px;border-radius:8px;background:#fff}\n.spotgo{display:block;margin:8px 0 4px;font-size:17px}.spotgo[hidden]{display:none}.spotrest{display:block}\n"; d.head.appendChild(st);
  d.body.insertAdjacentHTML('afterbegin', "<div id=\"bar\"><button class=\"home\" id=\"home\">\ud83c\udfe0 Home</button><button class=\"home\" id=\"back\">\u2190 Back</button><span class=\"title\">CER 1: Why is it warmer in the day than at night?</span><span id=\"saved\" hidden></span><button class=\"home\" id=\"who\" hidden title=\"Change class\"></button><div id=\"parts\"></div></div>\n<div id=\"shade\"></div>\n<div id=\"main\">\n  <section class=\"panel\" id=\"work\"><div id=\"views\"><button class=\"btn soft\" id=\"popB\" hidden title=\"Make the pictures bigger\">\u2922 Bigger</button><iframe id=\"globe\" title=\"Earth from space\"></iframe><iframe id=\"trk\" title=\"Sun Tracker\"></iframe><div id=\"stage\"></div></div><div id=\"tbar\" hidden><span class=\"lbl\">Time</span><input type=\"range\" id=\"tR\" min=\"1080\" max=\"3240\" step=\"5\" aria-label=\"Time of day\"><b id=\"tClk\"></b></div><div id=\"pics\" class=\"pics\" hidden></div><div class=\"strip\"><div id=\"card\"></div><div id=\"controls\"></div></div></section>\n  <section class=\"panel\" id=\"frame\"></section>\n</div>");
})();

(() => {
"use strict";
const $ = id => document.getElementById(id);
const CTX = window.VOCAB_CTX || {};
const ONLINE = !!(window.google && google.script && google.script.run);
const params = new URLSearchParams(ONLINE ? CTX.params || "" : location.search);
const SVGNS = "http://www.w3.org/2000/svg";
function el(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function text(parent, x, y, s, attrs) { const t = el("text", Object.assign({ x, y }, attrs || {}), parent); t.textContent = s; return t; }
const svgBox = (w, h) => el("svg", { viewBox: `0 0 ${w} ${h}`, "font-family": "Lexend, Arial, sans-serif" });
const KIT = { sun: "#FFC20E", light: "#F28C28", night: "#2F3640", ground: "#7A5230", day: "#FFD95A", heat: "#D7263D" };
// Typed answers: which choice did they mean? Key word anywhere in what they typed, or within 1–2 letters of one.
const lev = (x, y) => { const d = Array.from({ length: x.length + 1 }, (_, i) => [i]); for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); return d[x.length][y.length]; };
function matchTyped(raw, KEY) {
  const t = raw.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim(); if (!t) return null;
  const words = t.split(" ");
  const hits = Object.keys(KEY).filter(c => KEY[c].some(k => k.includes(" ") ? t.includes(k) : words.includes(k)));
  if (hits.length === 1) return hits[0]; if (hits.length > 1) return null;
  let best = null, bd = 99, tie = false;
  Object.keys(KEY).forEach(c => KEY[c].forEach(k => [t, ...words].forEach(w => { const d = lev(w, k), tol = k.length <= 6 ? 1 : 2;
    if (d <= tol) { if (d < bd) { bd = d; best = c; tie = false; } else if (d === bd && best !== c) tie = true; } })));
  return tie ? null : best;
}
// A dragged choice (Adam, 2026-12-10: "we should also have these answers be dragged instead of typed"; it replaces the typed
// choice of 12/6 11:13, and is the practice page's drag pattern of 12/9: no typos, a bit more friction than a tap). Drag a choice
// into the box; a tap does nothing. A wrong choice stays crossed out. The callers are unchanged: the box stands in for the old
// text field (onPick gets the choice, its words, the box, and the list of choices).
function typeChoice(ctl, order, LABEL, KEY, wrongC, cardId, onPick) {
  // a sentence with its own blank (the energy card): the blank is the box; otherwise a "Your answer" box
  const blank = ctl.querySelector(".stem .blank");
  if (blank) { blank.innerHTML = ""; blank.className = "blank dslot"; blank.id = "word"; }
  else { const row = document.createElement("div"); row.className = "num"; row.innerHTML = `Your answer: <span id="word" class="dslot" aria-label="Drag your answer here"></span>`; ctl.appendChild(row); }
  const list = document.createElement("div"); list.className = "opts dbank";
  list.innerHTML = `<span class="dhint">Drag one into the box:</span>`;
  order.forEach(c => { const d = document.createElement("span"); d.className = "dchip" + (wrongC === c ? " wrong off" : ""); d.dataset.c = c; d.textContent = LABEL[c]; list.appendChild(d); });
  ctl.appendChild(list);
  const slot = ctl.querySelector(".dslot");
  list.querySelectorAll(".dchip").forEach(ch => dragChip(ch, slot, c => {
    if (busy || slot.disabled) return;
    slot.textContent = LABEL[c]; slot.classList.add("set"); list.querySelectorAll(".dchip").forEach(x => x.classList.add("off"));
    onPick(c, LABEL[c], slot, list); }));
}
function dragChip(ch, slot, onDrop) {   // drag (mouse or touch) and let go over the box
  ch.onpointerdown = e => {
    if (busy || ch.classList.contains("off")) return;
    e.preventDefault();
    const r = ch.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, g = ch.cloneNode(true);
    g.classList.add("ghost"); Object.assign(g.style, { left: r.left + "px", top: r.top + "px" }); document.body.appendChild(g); ch.classList.add("lift");
    const over = ev => { const b = slot.getBoundingClientRect(), m = 18; return ev.clientX > b.left - m && ev.clientX < b.right + m && ev.clientY > b.top - m && ev.clientY < b.bottom + m; };
    const mv = ev => { g.style.left = ev.clientX - dx + "px"; g.style.top = ev.clientY - dy + "px"; slot.classList.toggle("hot", over(ev)); };
    const up = ev => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      g.remove(); ch.classList.remove("lift"); slot.classList.remove("hot"); if (ev.type === "pointerup" && over(ev)) onDrop(ch.dataset.c); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
}
const esc = x => String(x == null ? "" : x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- the day: real NYC data, Central Park, Tue 9/15/2026, in Sun time (noon = Sun highest) ----------
// Round 4 (Adam, 12/6: "it should not appear to go up at midnight ... Fudge the numbers if needed"): the evening values 6–11 PM
// are ADJUSTED so the night only goes down or stays level, across midnight too. Real readings: NYC-TEMPERATURE-DATA
// (6 PM 66, 7 PM 64, 8 PM 65, 9 PM 65, 10 PM 64, 11 PM 63).
const TEMPS = [64, 63, 61, 61, 60, 58, 57, 60, 62, 66, 67, 68, 70, 71, 71, 71, 69, 68, 67, 66, 66, 65, 65, 64];
const DATA = TEMPS.map((f, i) => ({ t: i, f }));
const RISE = 6, SET = 18;   // the Sun Tracker's equinox Sun
const clock = h => { h = ((h % 24) + 24) % 24; let H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { H = (H + 1) % 24; M = 0; }
  const ap = H < 12 ? "AM" : "PM", h12 = H % 12 === 0 ? 12 : H % 12; return M ? `${h12}:${String(M).padStart(2, "0")} ${ap}` : `${h12} ${ap}`; };
const nb = s => s.replace(/ /g, " ");

// ---------- energy: Lesson 9's model, the same one the Sun Tracker's energy view draws ----------
const sunIn = t => Math.max(0, Math.cos(Math.PI * (t - 12) / 12));
const heatOut = (() => {
  const RATE = 0.15, N = 960, dt = 24 / N; let T = 0.32 / RATE, a = [];
  for (let d = 0; d < 40; d++) { a = []; for (let i = 0; i < N; i++) { a.push(T); T += dt * (sunIn(i * dt) - RATE * T); } }
  a.push(a[0]);
  return t => { t = ((t % 24) + 24) % 24; const i = Math.min(N - 1, Math.floor(t / dt)); return RATE * (a[i] + (a[i + 1] - a[i]) * (t / dt - i)); };
})();
const arrowsFor = x => Math.round(x / 0.2 + 1e-9);
function heatAt(t) { const i = arrowsFor(sunIn(t)), o = Math.max(1, arrowsFor(heatOut(t))); return { in: i, out: o, say: i === o ? "about the same" : i > o ? "warmer" : "colder" }; }

// ---------- drawing ----------
function kitArrow(svg, x1, y1, x2, y2, col, w, head) {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (r, t) => (x2 + r * Math.cos(t)).toFixed(1) + "," + (y2 + r * Math.sin(t)).toFixed(1);
  el("line", { x1, y1, x2: x2 - head * 0.8 * Math.cos(a), y2: y2 - head * 0.8 * Math.sin(a), stroke: col, "stroke-width": w }, svg);
  el("polygon", { points: [x2 + "," + y2, p(head, a + Math.PI - 0.42), p(head, a + Math.PI + 0.42)].join(" "), fill: col }, svg);
}
function wavyArrow(svg, x, y1, y2, w, amp, head) {
  const end = y2 + head * 0.8, n = 6, h = (y1 - end) / n; let d = `M${x},${y1}`;
  for (let i = 0; i < n; i++) d += ` Q${(x + (i % 2 ? -2 : 2) * amp).toFixed(1)},${(y1 - h * (i + 0.5)).toFixed(1)} ${x},${(y1 - h * (i + 1)).toFixed(1)}`;
  el("path", { d, fill: "none", stroke: KIT.heat, "stroke-width": w }, svg);
  el("polygon", { points: `${x},${y2} ${x - head * 0.45},${end + 2} ${x + head * 0.45},${end + 2}`, fill: KIT.heat }, svg);
}
function kitSun(svg, x, y, r) {
  const p = (q, t) => (x + q * Math.cos(t)).toFixed(1) + "," + (y + q * Math.sin(t)).toFixed(1);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; el("polygon", { points: [p(r * 1.6, a), p(r * 1.12, a - 0.26), p(r * 1.12, a + 0.26)].join(" "), fill: KIT.sun, stroke: "#C99700", "stroke-width": 1 }, svg); }
  el("circle", { cx: x, cy: y, r, fill: KIT.sun, stroke: "#C99700", "stroke-width": 2 }, svg);
}
// a small ground patch at time t: sunlight in on the Sun's side, heat out on the other (as in the Sun Tracker's energy view)
function thumbGround(t) {
  const s = svgBox(116, 88), h = heatAt(t), up = t > RISE && t < SET, inLeft = t < 12;
  el("rect", { width: 116, height: 88, fill: up ? "#fff" : "#E3E6EE" }, s);
  el("rect", { y: 66, width: 116, height: 22, fill: KIT.ground }, s);
  el("line", { x1: 58, y1: 4, x2: 58, y2: 66, stroke: "#aaa", "stroke-width": 1, "stroke-dasharray": "3 3" }, s);
  const inX = inLeft ? 0 : 58, outX = inLeft ? 58 : 0;
  for (let k = 0; k < h.in; k++) { const x = inX + 14 + k * 9; kitArrow(s, x + (inLeft ? -12 : 12), 14, x, 64, KIT.light, 3, 8); }
  for (let k = 0; k < h.out; k++) wavyArrow(s, outX + 16 + k * 14, 66, 10, 2.5, 3, 8);
  return s;
}
function thumbGraph(d) {
  const s = svgBox(116, 88);
  el("rect", { width: 116, height: 88, fill: "#fff" }, s);
  el("line", { x1: 12, y1: 8, x2: 12, y2: 76, stroke: "#333", "stroke-width": 2 }, s); el("line", { x1: 12, y1: 76, x2: 112, y2: 76, stroke: "#333", "stroke-width": 2 }, s);
  const X = t => 12 + 100 * t / 24, Y = f => 76 - 66 * (f - 55) / 20;
  el("polyline", { points: DATA.map(e => X(e.t) + "," + Y(e.f)).join(" "), fill: "none", stroke: "#3B82C4", "stroke-width": 3 }, s);
  if (d) el("circle", { cx: X(d.t), cy: Y(d.f), r: 8, fill: "none", stroke: "#d6339a", "stroke-width": 3.5 }, s);
  return s;
}
function thumbSky(t) {   // NYC's sky at time t, facing south: the Sun along its path, or a dark sky when it's down
  const s = svgBox(128, 88), up = t >= RISE && t <= SET;   // at sunrise and sunset the Sun shows on the horizon (Adam, 12/11)
  el("rect", { width: 128, height: 88, fill: up ? "#DCEFFC" : "#2F3640" }, s);
  el("rect", { y: 64, width: 128, height: 24, fill: up ? "#E8D9C2" : "#5b5246" }, s);
  text(s, 6, 82, "E", { "font-size": 12, "font-weight": 700, fill: up ? "#222" : "#ddd" }); text(s, 112, 82, "W", { "font-size": 12, "font-weight": 700, fill: up ? "#222" : "#ddd" });
  if (up) { const u = (t - RISE) / (SET - RISE); kitSun(s, 16 + 96 * u, 62 - 44 * Math.sin(Math.PI * u), 10); }
  else text(s, 64, 40, "Sun down", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: "#fff" });
  return s;
}
function thumbGlobe(t) {   // Earth from space, looking down on the North Pole (as in the One Day animation): Sun on the left
  const s = svgBox(128, 88), cx = 78, cy = 44, r = 34, th = t / 24 * 2 * Math.PI;
  el("rect", { width: 128, height: 88, fill: "#fff" }, s);
  kitSun(s, 12, 44, 7);
  [30, 44, 58].forEach(y => kitArrow(s, 22, y, 40, y, KIT.light, 2.5, 7));
  el("path", { d: `M${cx},${cy - r} A${r},${r} 0 0 0 ${cx},${cy + r} Z`, fill: "#3B82C4" }, s);
  el("path", { d: `M${cx},${cy - r} A${r},${r} 0 0 1 ${cx},${cy + r} Z`, fill: KIT.night }, s);
  el("circle", { cx, cy, r, fill: "none", stroke: "#222", "stroke-width": 2 }, s);
  const x = cx + r * 0.78 * Math.cos(th), y = cy - r * 0.78 * Math.sin(th);
  text(s, x, y + 6, "★", { "font-size": 17, "text-anchor": "middle", fill: "#E6007E" });
  return s;
}
// the graph: axes, numbers, labels, sunrise/sunset lines and the day/night bar
const G = { x0: 78, x1: 700, y0: 40, y1: 282, lo: 55, hi: 75 };
const gx = t => G.x0 + (G.x1 - G.x0) * t / 24, gy = f => G.y1 - (G.y1 - G.y0) * (f - G.lo) / (G.hi - G.lo);
function drawGraph(o) {
  o = o || {};
  const svg = svgBox(720, 382);
  text(svg, G.x0, 20, "NYC temperature on a clear day near the fall equinox (Sept. 15)", { "font-size": 16.5, "font-weight": 700 });
  el("rect", { x: G.x0, y: G.y0, width: gx(RISE) - G.x0, height: G.y1 - G.y0, fill: "#EEF0F4" }, svg);
  el("rect", { x: gx(SET), y: G.y0, width: G.x1 - gx(SET), height: G.y1 - G.y0, fill: "#EEF0F4" }, svg);
  for (let f = G.lo; f <= G.hi; f += 5) {
    el("line", { x1: G.x0, y1: gy(f), x2: G.x1, y2: gy(f), stroke: "#d5d9de", "stroke-width": 1 }, svg);
    text(svg, G.x0 - 8, gy(f) + 5, String(f), { "text-anchor": "end", "font-size": 14, fill: "#333" });
  }
  for (let h = 0; h <= 24; h += 3) {
    el("line", { x1: gx(h), y1: G.y1, x2: gx(h), y2: G.y1 + 6, stroke: "#333", "stroke-width": 1.5 }, svg);
    text(svg, gx(h), G.y1 + 22, h === 12 ? "noon" : nb(clock(h)), { "text-anchor": "middle", "font-size": 13, fill: "#333" });
  }
  el("line", { x1: G.x0, y1: G.y0, x2: G.x0, y2: G.y1, stroke: "#333", "stroke-width": 2 }, svg);
  el("line", { x1: G.x0, y1: G.y1, x2: G.x1, y2: G.y1, stroke: "#333", "stroke-width": 2 }, svg);
  const yt = text(svg, 18, (G.y0 + G.y1) / 2, "Temperature (°F)", { "text-anchor": "middle", "font-size": 14, "font-weight": 600, transform: `rotate(-90 18 ${(G.y0 + G.y1) / 2})` });
  if (o.yHi) yt.setAttribute("fill", "#A04000");
  [[RISE, "sunrise"], [SET, "sunset"]].forEach(([t, s]) => {
    el("line", { x1: gx(t), y1: G.y0, x2: gx(t), y2: G.y1, stroke: "#C99700", "stroke-width": 1.6, "stroke-dasharray": "6 5" }, svg);
    text(svg, gx(t), G.y0 - 5, s, { "text-anchor": "middle", "font-size": 12.5, "font-weight": 600, fill: "#7a5c00" });
  });
  const by = G.y1 + 32, bh = 20;
  el("rect", { x: G.x0, y: by, width: G.x1 - G.x0, height: bh, fill: KIT.night, rx: 4 }, svg);
  el("rect", { x: gx(RISE), y: by, width: gx(SET) - gx(RISE), height: bh, fill: KIT.day }, svg);
  text(svg, gx(12), by + 15, "Sun up", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#5a4500" });
  text(svg, (G.x0 + gx(RISE)) / 2, by + 15, "Sun not up", { "text-anchor": "middle", "font-size": 12, fill: "#fff" });
  text(svg, (gx(SET) + G.x1) / 2, by + 15, "Sun not up", { "text-anchor": "middle", "font-size": 12, fill: "#fff" });
  text(svg, (G.x0 + G.x1) / 2, by + bh + 22, "Time of day (by the Sun: noon = Sun highest)", { "text-anchor": "middle", "font-size": 13, fill: "#444", "font-weight": 600 });
  // Adam, 12/11 12:42 (the night tap, dimmed): "this draws attention to the day, not the night". The part the question is about
  // gets a yellow outline and a label, so the eye goes there.
  (o.hi || []).forEach(([lo, hi]) => { const x = gx(Math.max(0, lo)), w = gx(Math.min(24, hi)) - x;
    el("rect", { x: x + 2, y: G.y0 + 2, width: w - 4, height: G.y1 - G.y0 - 4, fill: "rgba(255,194,14,.13)", stroke: "#FFC20E", "stroke-width": 4, rx: 6 }, svg);
    text(svg, x + w / 2, G.y0 + 22, o.hiLabel || "", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: "#7a5c00" }); });
  el("polyline", { points: DATA.map(d => gx(d.t) + "," + gy(d.f)).join(" "), fill: "none", stroke: "#3B82C4", "stroke-width": 3 }, svg);
  DATA.forEach(d => el("circle", { cx: gx(d.t), cy: gy(d.f), r: 4.5, fill: "#3B82C4" }, svg));
  if (o.pulse) DATA.filter(d => o.pulse.includes(d.f)).forEach(d => {
    const c = el("circle", { cx: gx(d.t), cy: gy(d.f), r: 12, fill: "none", stroke: "#F28C28", "stroke-width": 3 }, svg);
    el("animate", { attributeName: "r", values: "9;16;9", dur: "1.4s", repeatCount: "indefinite" }, c);
  });
  if (o.yHi) { const up = o.yHi === "up";
    kitArrow(svg, G.x0 + 26, up ? G.y1 - 30 : G.y0 + 30, G.x0 + 26, up ? G.y0 + 20 : G.y1 - 20, "#A04000", 4, 14);
    text(svg, G.x0 + 38, up ? G.y0 + 34 : G.y1 - 26, up ? "warmer" : "colder", { "font-size": 15, "font-weight": 700, fill: "#A04000" }); }
  // the graph is one day; the time line loops at midnight (round 4)
  if (o.now != null) { const h = ((o.now % 24) + 24) % 24, i = Math.min(23, Math.floor(h)), f = TEMPS[i] + (TEMPS[(i + 1) % 24] - TEMPS[i]) * (h - i);
    el("line", { x1: gx(h), y1: G.y0, x2: gx(h), y2: G.y1, stroke: "#d6339a", "stroke-width": 2.5 }, svg);
    el("circle", { cx: gx(h), cy: gy(f), r: 8, fill: "#d6339a", stroke: "#fff", "stroke-width": 2 }, svg); }
  if (o.mark) { const d = o.mark;
    el("circle", { cx: gx(d.t), cy: gy(d.f), r: 11, fill: "none", stroke: "#d6339a", "stroke-width": 4 }, svg);
    if (o.drop) { el("line", { x1: gx(d.t), y1: gy(d.f) + 11, x2: gx(d.t), y2: G.y1, stroke: "#d6339a", "stroke-width": 2.5, "stroke-dasharray": "5 4" }, svg);
      el("circle", { cx: gx(d.t), cy: G.y1, r: 5, fill: "#d6339a" }, svg); } }
  return svg;
}
const toHour = (svg, ev) => { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return (q.x - G.x0) / (G.x1 - G.x0) * 24; };
const nearestIn = (t, lo, hi) => DATA.filter(d => d.t >= lo && d.t <= hi).reduce((a, d) => Math.abs(d.t - t) < Math.abs(a.t - t) ? d : a);

// ---------- the Sun Tracker and Earth from space, in frames ----------
// ⚠ publish.sh adds a Home bar to every sims/ page; the embedded copies must not show it (handle when CER 1 is published).
// ⚠ The One Day animation's address on the class site is a guess until it is published there.
const TRK_URL = ONLINE ? "https://adamlaing.github.io/earth-science/sims/sun-tracker.html" : "../Act2-Earths-Temperature/U3p4-Sun-Tracker-Simulation.html";
const GLOBE_URL = ONLINE ? "https://adamlaing.github.io/earth-science/sims/one-day-nyc.html" : "../Act2-Earths-Temperature/U3-One-Day-Animation.html";
const trk = { ready: false, min: null, queue: [], loaded: false };
const glb = { ready: false, loaded: false, t: null };
let live = false;   // the opening: the Sun Tracker's slider drives the globe and the graph too
window.addEventListener("message", e => { const m = e.data || {};
  if (m.src === "oneday") { glb.ready = true; if (glb.t != null) $("globe").contentWindow.postMessage({ setT: glb.t, city: glb.city }, "*"); return; }
  if (m.src !== "suntracker") return;
  trk.min = m.min; if (!trk.ready) { trk.ready = true; trk.queue.forEach(x => $("trk").contentWindow.postMessage(x, "*")); trk.queue = []; }
  if (live) { const h = (m.min / 60) % 24; if (live.globe) globe(true, h); if (live.graph) $("stage").replaceChildren(drawGraph({ now: h })); }
  if (!$("pics").hidden) tbarSync();
  if (VIS.trk && !$("pics").hidden && (PT.t == null || Math.abs((m.min / 60) % 24 - PT.t) > 0.04)) picTray(); });
// 12/11: school Chromebooks block adamlaing.github.io in a frame (scripts from it still load). publish.sh bundles the two sims into
// cer-app.js as window.CER_SIMS, and the frames get their HTML directly (srcdoc), so no github.io page is ever framed. The sims read
// their options from window.SIM_Q when there's no address to read them from.
function simLoad(f, k, url, q) {
  const h = window.CER_SIMS && window.CER_SIMS[k];
  if (h) f.srcdoc = h.replace(/<head>/i, "<head><script>window.SIM_Q=" + JSON.stringify(q) + "<\/script>"); else f.src = url + q;
}
function tracker(show, msg) {
  const f = $("trk"); f.style.display = show ? "block" : "none";
  if (show && !trk.loaded) { trk.loaded = true; simLoad(f, "trk", TRK_URL, "?embed=1&day=36&time=18:00&path=on"); }   // 36 h: sunset → night → day → night → sunrise (Adam, 12/6 12:54)
  if (show && msg) msg = Object.assign({ count: null }, msg);
  if (show && msg) { if (trk.ready) f.contentWindow.postMessage(msg, "*"); else trk.queue.push(msg); }
}
function globe(show, t, city) {   // city: "tokyo" adds a Tokyo marker (the Tokyo part, 12/7)
  const f = $("globe"); f.style.display = show ? "block" : "none";
  if (show && !glb.loaded) { glb.loaded = true; simLoad(f, "globe", GLOBE_URL, "?embed=1&views=rot&path=hide"); }
  if (show && t != null) { glb.t = t; glb.city = city || null; if (glb.ready) f.contentWindow.postMessage({ setT: t, city: glb.city }, "*"); }
}
// which views a step shows: "globe", "trk" (the Sun Tracker), "graph"
let VIS = {};
function views(v, o) {
  o = o || {}; VIS = { trk: v.includes("trk"), globe: v.includes("globe") };
  live = o.live ? { graph: v.includes("graph"), globe: v.includes("globe") } : false;
  const h = trk.min != null ? (trk.min / 60) % 24 : 0;
  globe(v.includes("globe"), o.at != null ? o.at : h, o.city);
  tracker(v.includes("trk"), o.trk || null);
  if (v.includes("graph")) $("stage").appendChild(drawGraph(o.graph || { now: o.live ? h : null }));
  if (v.includes("tilt")) $("stage").appendChild(tiltSim(o.tilt || "both"));
}

// ---------- the parts of CER 1 ----------
// Round 8 (Adam, 12/7): No tilt? moves to the end, after Write, with its own Compare & Contrast frame and 3-sentence CER.
// 2026-12-10 (Adam: "if we need this ready for tomorrow, we skip the write step for now"): Write is out of the list; its code stays.
// Round 10 (Adam, 12/10 15:55): Tokyo and No tilt? are hidden for now (they read the old tap-built cycle); their code stays.
const PARTS = [["open", "See one day"], ["night", "Night"], ["day", "Day"]];   // Round 12 (Adam, 12/11 12:59): "drop the one day altogether for now"
// Reason ideas from the energy counts. The student types the words that differ (Adam, 12/6 11:26); the choices are shown,
// shuffled; the first is the right one. Boxes are short ideas, not sentences (Adam, 12/6 12:04). Wording is Claude's draft.
// Round 4 (Adam, 12/6 13:11, Q3): one energy box per frame, in energy terms. Night "Less energy in than out", day "More…".
const CARDS = {
  night: { stem: "___ energy in than out", opts: ["Less", "More", "The same"] },
  day: { stem: "___ energy in than out", opts: ["More", "Less", "The same"] }
};
const ALIAS = { "the same": ["same"] };
const cardText = (set, w) => CARDS[set].stem.replace("___", w || CARDS[set].opts[0]);
const PLACE = { E: "<b>Evidence</b> goes under <b>EFFECTS</b>.", C: "The <b>claim</b> goes in the <b>middle</b>.", R: "<b>Reasoning</b> goes under <b>CAUSES</b>." };
// Placing a box takes three moves (Adam, 12/6 12:54): (a) something we saw / an explanation of why / the answer to the
// question → (b) so evidence / reasoning / the claim → (c) tap the side. (a) fades once a student gets 2 boxes in a row
// right first try, and comes back after a miss (Adam, 13:11, Q4; the count of 2 is Claude's guess).
const NAME = { C: "the claim", E: "evidence", R: "reasoning" };
const SAW_LABEL = { E: "something we saw", R: "an explanation of why", C: "the answer to the question" };
const SAW_KEY = { E: ["saw", "seen", "see"], R: ["why", "explanation", "explain"], C: ["answer"] };
const NAME_LABEL = { C: "the claim", E: "evidence", R: "reasoning" };
const NAME_KEY = { C: ["claim"], E: ["evidence"], R: ["reasoning", "reason", "reasons"] };
const MAPS = { E: "Something we saw is <b>evidence</b>.", R: "An explanation of why is <b>reasoning</b>.", C: "The answer to the question is <b>the claim</b>." };
const SAWHINT = { E: "This box is something you <b>saw</b>: on the graph or in the Sun Tracker.", C: "This box answers the frame's question.", R: "This box explains <b>why</b>." };

// Typed-choice questions: right answer first (shuffled on screen); keys accept the one or two words that matter.
const SKY = { below: ["below the horizon", ["below", "down", "horizon"]], rising: ["rising in the east", ["rising", "rise"]], high: ["high in the south", ["high", "highest"]], setting: ["setting in the west", ["setting", "set"]], up: ["up in the sky", ["up"]] };
const TEMP = { down: ["going down", ["down"]], up: ["going up", ["up"]], same: ["not changing", ["not changing", "same", "not"]] };
const sayOpts = (...xs) => xs;   // each x = [label, keys]

const FRAMES = {
  open: { steps: [
    { t: "link", v: ["globe", "trk"], stage: "1 of 2 · Earth from space + the Sun Tracker", at: 6, atL: 30, tol: 0.5,
      card: "Both pictures run on the same clock. Move the <b>Sun Tracker's slider</b> until Earth's <b>rotation</b> carries NYC (<span style='color:#E6007E'>★</span>) <b>into the sunlight</b> on the globe. Then press <b>Check</b>.",
      help: "Watch the ★ on the globe as you slide. Stop when it just crosses from the dark side into the light.", ok: "Yes, 6 AM: Earth's rotation carries NYC into the sunlight." },
    { t: "say", v: ["globe", "trk"], stage: "1 of 2 · Earth from space + the Sun Tracker", lock: 6,
      card: "When Earth rotates NYC <b>into</b> the sunlight, the Sun in NYC's sky is…", opts: sayOpts(SKY.rising, SKY.high, SKY.setting),
      help: "Look at the Sun Tracker at 6 AM. Where is the Sun?", ok: "Yes. When Earth rotates NYC into the light, the Sun is rising in the east." },
    { t: "link", v: ["globe", "trk"], stage: "1 of 2 · Earth from space + the Sun Tracker", at: 18, atL: 42, tol: 0.5,
      card: "Now move the slider until Earth's rotation carries NYC <b>out of the sunlight</b>. Then press <b>Check</b>.",
      help: "Keep sliding. Stop when the ★ crosses from the light into the dark side.", ok: "Yes, 6 PM: Earth's rotation carries NYC out of the sunlight." },
    { t: "say", v: ["globe", "trk"], stage: "1 of 2 · Earth from space + the Sun Tracker", lock: 18,
      card: "When Earth rotates NYC <b>out of</b> the sunlight, the Sun is…", opts: sayOpts(SKY.setting, SKY.rising, SKY.high),
      help: "Look at the Sun Tracker at 6 PM. Where is the Sun?", ok: "Yes. When Earth rotates NYC out of the light, the Sun is setting in the west." },
    { t: "say", v: ["trk", "graph"], stage: "2 of 2 · The Sun Tracker + the temperature", live: true,
      card: "Slide through the <b>night</b>, from 6 PM to 6 AM, and watch the graph. While the Sun is down, the temperature is…", opts: sayOpts(TEMP.down, TEMP.up, TEMP.same),
      help: "Follow the pink dot on the graph while the Sun Tracker says the Sun is down. Is it getting lower or higher?", ok: "Yes. While the Sun is down, the temperature goes down." },
    { t: "say", v: ["trk", "graph"], stage: "2 of 2 · The Sun Tracker + the temperature", live: true,
      card: "Now slide from <b>6 AM to 10 AM</b>. While the Sun is coming up, the temperature is…", opts: sayOpts(TEMP.up, TEMP.down, TEMP.same),
      help: "Follow the pink dot on the graph from sunrise to 10 AM. Is it getting higher or lower?", ok: "Yes. After the Sun comes up, the temperature goes up." },
    // "3 of 3 · All three together" (two slider steps: middle of the night, then morning) dropped (Adam, 12/11 12:40: "The Sun
    // tracker spacing on the all three together looks really awkward. I think we maybe just drop that step.")
  ] },
  // Round 4 order (Adam, 12/6 12:54): each frame starts with its question AND its claim (given; placing it is the first
  // action); then evidence and its reason in pairs: Sun down/up (E) → rotation (R), then the temperature (E) → energy (R).
  // Energy: count IN → count OUT → compare → "so the ground is getting ___". The questions' wording is Claude's draft.
  // 2026-12-10 (Round 9): explore first, then BUILD the frame on the board (the Wilson advice: students create the frames). The
  // questions make no boxes any more. Wilson layout: claim = the event (given, with the graph as how we know); evidence = the
  // cause (Sun down / up); reasoning = thought bubbles on the evidence (rotation, energy). The class builds Night together on
  // the board (teacher mode, saved for the section); each student builds Day. Card wording is Claude's draft.
  // Round 10 (Adam, 12/10 15:49–15:55): the frame is built AS WE GO, not after ("right now it's a bit repetitive"). After each
  // right answer, a "make" step: put that idea on the frame, typed in your own words. Night is the teacher's (I do), Day the
  // class's (we do); both are saved for the section. Wilson layout: claim = the event, evidence = its cause (an arrow into the
  // claim), reasoning = thought bubbles on the evidence; the graph goes in a source bubble on the claim. Card wording is Claude's.
  night: { title: "Frame 1 · Night", q: "What happens to NYC's temperature at night, and why?", board: true, at: 2, rel: [20, 4], when: "the middle of the night", steps: [
    { t: "note", v: ["graph"], stage: "Now the CER", btn: "Start the night frame",
      card: "You've seen one day. Now we'll build a <b>CER</b> to answer the big question:<br><b class=\"bigq\">Why is it warmer in the day than at night?</b><br>Two frames: first the <b>night</b>, then the <b>day</b>. Each time we find something, it goes <b>on the frame</b>." },
    { t: "say", v: ["graph"], intro: true, hi: [[0, 6], [18, 24]], hiLabel: "night", ask: ["Claim", "What happens to NYC's temperature at night?"], card: "Look at the graph. At night, NYC's temperature gets…", opts: sayOpts(["colder", ["colder", "cold"]], ["warmer", ["warmer", "warm"]], ["the same", ["same"]]),
      help: "Look at the graph. Night is the shaded part. Is the line going up or down there?", ok: "Yes: colder at night. That answers the question, so it's the <b>claim</b>." },
    { t: "make", role: "claim", card: "That's our <b>claim</b>. Type it in your own words at the top of the frame, then press <b>Add box</b>.", ok: "The claim is on the frame." },
    { t: "tap", ranges: [[0, 6], [18, 24]], boxText: "The temperature goes down at night", ask: ["How we know", "Where does the graph show it getting colder at night?"],
      card: "On the graph, <b>tap a spot</b> where the temperature is going <b>down</b> at night.", help: "Night is the <b>shaded</b> part (Sun not up). Tap a dot there, where the line is going down." },
    { t: "make", role: "source", card: "The graph is <b>how we know</b>. Put it in a <b>thought bubble</b> on the claim:<ol class=\"mk\"><li>Drag the <b>Graph</b> picture (top left) onto the board, near the claim.</li><li>Tap it and press <b>💭 Thought bubble</b>.</li><li>Press <b>→ Connect</b>, then tap the claim.</li></ol>", ok: "The graph is on the frame: how we know." },
    // Round 12 (Adam, 12/11): no second "move the slider to night" (See one day did it); the Sun Tracker opens at {t}, and the
    // question says what it's for ("the confirmation says yes the sun is down as though we'd been asked why it's colder").
    { t: "say", v: ["trk"], lock: "t", ask: ["Evidence", "What causes it to get colder at night?"], card: "Look at the Sun Tracker at {t}, in the middle of the night. The Sun is…", opts: sayOpts(SKY.below, SKY.rising, SKY.high),
      help: "Look at the dome. Is there a Sun in the sky?", ok: "Yes: the Sun is down, and that's what makes it colder. That's our <b>evidence</b>." },
    { t: "make", role: "evidence", card: "Put the <b>evidence</b> on the frame: <b>the Sun is down</b>.<ol class=\"mk\"><li>Type it (in your own words) and press <b>Add box</b>.</li><li>Press <b>→ Connect</b>, then tap the claim.</li><li>Drag the <b>Sun Tracker</b> picture onto it: it shows the Sun is down.</li></ol>", ok: "The evidence points into the claim." },
    { t: "say", v: ["globe"], at: "t", ask: ["Reasoning", "Why is the Sun down at night?"], card: "Look at Earth from space at {t}. Earth's rotation has carried NYC…", opts: sayOpts(["away from the Sun", ["away", "away from"]], ["to face the Sun", ["face", "to face", "facing"]]),
      help: "The Sun is on the left. Is the ★ on the lit side or the dark side?", ok: "Yes. Earth rotates NYC away from the Sun." },
    { t: "make", role: "reason", card: "That's <b>why</b> the Sun is down: <b>reasoning</b>. It goes in a thought bubble on the evidence.<ol class=\"mk\"><li>Type it and press <b>💭 Add bubble</b>.</li><li>Press <b>→ Connect</b>, then tap your evidence box.</li><li>Drag the <b>Earth from space</b> picture onto it: it shows the rotation.</li></ol>", ok: "The reason is a thought bubble on the evidence." },
    { t: "count", what: "in", ask: ["Reasoning", "Why does the Sun being down make NYC colder?"] }, { t: "count", what: "out", ask: ["Reasoning", "Why does the Sun being down make NYC colder?"] },
    { t: "pick", set: "night", ask: ["Reasoning", "Why does the Sun being down make NYC colder?"], card: "Compare your counts at {t}." },
    { t: "bal" },
    { t: "make", role: "reason2", card: "The <b>energy</b> is <b>why</b> the Sun being down makes NYC colder: it explains the <b>arrow</b> from the evidence to the claim.<ol class=\"mk\"><li>Type it and press <b>💭 Add bubble</b>.</li><li>Press <b>→ Connect</b>, then tap the <b>arrow</b> from your evidence to the claim.</li><li>Drag the <b>Energy</b> picture onto it: it shows the energy in and out.</li></ol>", ok: "The energy is on the arrow: why the Sun being down makes NYC colder." },
    { t: "board" }] },
  day: { title: "Frame 2 · Day", q: "What happens to NYC's temperature in the day, and why?", board: true, at: 10, rel: [8, 11.5], when: "the morning", steps: [
    { t: "say", v: [], overview: "night", intro: true, ask: ["Claim", "What happens to NYC's temperature in the day?"], card: "Now the <b>day</b>. In the day, NYC's temperature gets…", opts: sayOpts(["warmer", ["warmer", "warm"]], ["colder", ["colder", "cold"]], ["the same", ["same"]]),
      help: "Look back at the graph from the start: in the day (not shaded), is the line going up or down?", ok: "Yes: warmer in the day. That answers the question, so it's the <b>claim</b>." },
    { t: "make", role: "claim", card: "That's our <b>claim</b>. This is <b>your</b> day frame: it doesn't have to look like the night frame. Different people think differently. Put the claim on it in your own words.", ok: "It's on your frame." },
    { t: "tap", ranges: [[6, 13]], boxText: "The temperature goes up in the day", ask: ["How we know", "Where does the graph show it getting warmer in the day?"],
      card: "On the graph, <b>tap a spot</b> where the temperature is going <b>up</b> in the day.", help: "Day is the part that isn't shaded (Sun up). Tap a dot where the line is going up." },
    { t: "make", role: "source", card: "Add <b>how we know</b> to your frame, in a way that makes sense to you. The <b>Graph</b> picture shows it.", ok: "It's on your frame." },
    { t: "say", v: ["trk"], lock: "t", ask: ["Evidence", "What causes it to get warmer in the day?"], card: "Look at the Sun Tracker at {t}, in the morning. The Sun is…", opts: sayOpts(SKY.up, SKY.below, SKY.setting),
      help: "Look at the dome. Where is the Sun?", ok: "Yes: the Sun is up, and that's what makes it warmer. That's our <b>evidence</b>." },
    { t: "make", role: "evidence", card: "What <b>causes</b> the claim? That's the <b>evidence</b>. Add it to your frame and show how it connects to your claim. A picture can show it too.", ok: "It's on your frame." },
    { t: "say", v: ["globe"], at: "t", ask: ["Reasoning", "Why is the Sun up in the day?"], card: "Look at Earth from space at {t}. Earth's rotation has carried NYC…", opts: sayOpts(["to face the Sun", ["face", "to face", "facing"]], ["away from the Sun", ["away", "away from"]]),
      help: "The Sun is on the left. Is the ★ on the lit side or the dark side?", ok: "Yes. Earth rotates NYC to face the Sun." },
    { t: "make", role: "reason", card: "That's <b>why</b> the Sun is up: <b>reasoning</b>. Add it to your frame wherever it makes sense to you. A picture can help.", ok: "It's on your frame." },
    { t: "count", what: "in", ask: ["Reasoning", "Why does the Sun being up make NYC warmer?"] }, { t: "count", what: "out", ask: ["Reasoning", "Why does the Sun being up make NYC warmer?"] },
    { t: "pick", set: "day", ask: ["Reasoning", "Why does the Sun being up make NYC warmer?"], card: "Compare your counts at {t}." },
    { t: "bal" },
    { t: "make", role: "reason2", card: "The <b>energy</b> is <b>why</b> the Sun being up makes NYC warmer. Add it to your frame however it makes sense to you. A picture can help.", ok: "It's on your frame." },
    { t: "board" }] },
  // One day (Round 10, "you do"): each student builds the cycle on the free board, around the day/night Earth (given, fixed).
  // Light check on Done: four or more events joined in a loop, and a thought bubble. The tap-built cycle (12/7) is not used.
  circle: { title: "One day", q: "Why is it warmer in the day than at night?", board: true, bg: "earth", steps: [{ t: "board" }] },
  tokyo: { ref: "circle", steps: [
    { t: "say", v: ["globe"], at: 7, city: "tokyo", stage: "A new case: Tokyo",
      card: "It's <b>7 AM in NYC</b>. Find <b>Tokyo</b> on Earth from space. Right now, Tokyo is on…", opts: sayOpts(["the night side", ["night"]], ["the day side", ["day"]]),
      help: "The Sun is on the left, so the left half is lit. Find the yellow dot marked Tokyo. Which half is it on?", ok: "Yes. When it's 7 AM in NYC, it's about 9 PM in Tokyo, on the night side." },
    { t: "say", v: ["globe"], at: 7, city: "tokyo", stage: "A new case: Tokyo",
      card: "So right now, Tokyo's temperature is…", opts: sayOpts(TEMP.down, TEMP.up, TEMP.same),
      help: "Look at your cycle. What happens to a place's temperature while it's on the night side?", ok: "Yes. Tokyo's temperature is going down." },
    { t: "say", v: ["globe"], at: 7, city: "tokyo", stage: "A new case: Tokyo",
      card: "Tokyo goes around the same cycle as NYC. Which part of the cycle is Tokyo in right now?",
      opts: sayOpts(["Tokyo gets colder", ["colder", "cold"]], ["Tokyo gets warmer", ["warmer", "warm"]], ["Earth rotates Tokyo to face the Sun", ["face", "to face", "facing"]], ["Earth rotates Tokyo away from the Sun", ["away", "away from"]]),
      help: "Tokyo is on the night side, and its Sun set a few hours ago. Find the night side on your cycle.", ok: "Yes. Tokyo is in the same cycle as NYC, just at a different part of it." },
    { t: "say", v: ["globe"], at: 7, city: "tokyo", stage: "A new case: Tokyo",
      card: "<b>Why</b> is Tokyo getting colder? Use the detail on your cycle. Right now in Tokyo there is…", opts: sayOpts(["less energy in than out", ["less"]], ["more energy in than out", ["more"]], ["the same energy in as out", ["same"]]),
      help: "Look at the detail circle under \u201cNYC gets colder\u201d on your cycle.", ok: "Yes. Earth has rotated Tokyo away from the Sun, so less energy comes in than goes out, and Tokyo gets colder." }] },
  // Write (approved 12/7 07:38 with Adam's changes): the CER from the two frames, one sentence at a time, only that
  // sentence's boxes lit; a light check (both boxes' key words + a linking word), then a pause to reread it as a full
  // sentence; at the end the whole CER, where any sentence can be tapped to edit. No "print" (Adam: later, after review).
  // Everyone starts by just writing (Adam, 12/7 13:53: "maybe don't jump fully into this level of support immediately with
  // everyone … use for students who are showing some real struggle"): 1st stumble → the guide, 2nd → part by part.
  write: { wr: true, lvl0: 0, steps: [{ t: "wr", k: "claim" }, { t: "wr", k: "n1" }, { t: "wr", k: "n2" }, { t: "wr", k: "d1" }, { t: "wr", k: "d2" },
    { t: "wall", done: "Your CER is saved. One last part: what if Earth had no tilt?" }] },
  // No tilt? — Round 8 (Adam, 12/7 10:04; answered ~12:15): after Write. "pull up what they've already done, highlight the
  // steps on the real tilted earth, and then switch to the no-tilt earth, and step by step ask if it's different or the
  // same … in order to actually write a sentence about the no-tilt earth, we need a CER."
  // 1) the student's own cycle, one box at a time, found on the real Earth (they set the clock: an action, not a click-past);
  // 2) the same boxes on the Earth with no tilt, at the time they picked: same or different?;
  // 3) a Compare & Contrast frame (Adam's pick): the shared ideas in the middle, then what IS different (the axis) on the sides;
  // 4) a 3-sentence CER from that frame (Adam's pick). Card wording is Claude's draft.
  tilt: { tilt: true, lvl0: 0, steps: [
    ...["rise", "warm", "set", "cold"].map(k => ({ t: "tclk", k, fr: "cyc", stage: "No tilt? · 1 of 3: your cycle on the real Earth" })),
    ...["rise", "warm", "set", "cold"].map(k => ({ t: "tsame", k, fr: "cyc", stage: "No tilt? · 2 of 3: the Earth with no tilt" })),
    { t: "cmid", stage: "No tilt? · 3 of 3: Compare & Contrast" },
    { t: "say", v: ["tilt"], tilt: "both", keep: "diff", stage: "No tilt? · 3 of 3: Compare & Contrast",
      card: "Both Earths went around the same cycle. So what <b>is</b> different about the two Earths?",
      opts: sayOpts(["the tilt of the axis", ["tilt", "axis", "tilted"]], ["the way Earth rotates", ["rotate", "rotation", "rotates", "spin"]], ["where the Sun is", ["where", "sun"]]),
      help: "Look at the dashed axis through each Earth's North Pole. Is it straight up on both?", ok: "Yes. Only the tilt of the axis is different: tilted 23.5° on the real Earth, straight up on the Earth with no tilt." },
    { t: "cside", stage: "No tilt? · 3 of 3: Compare & Contrast" },
    // 2026-12-10: the no-tilt claim and its 3-sentence CER are skipped for now, with Write (Adam).
  ] }
};
// the cycle's events, in order; th = where each sits around Earth (Sun on the left; Earth rotates counterclockwise, as in
// the One Day view: sunrise at the top, the day side on the left, sunset at the bottom, the night side on the right)
const EV = [
  { k: "rise", t: "Earth rotates NYC to face the Sun", th: 90, where: "sunrise", keys: ["face", "to face", "facing"], at: () => 6 },
  { k: "warm", t: "NYC gets warmer", th: 180, where: "the day side", keys: ["warmer", "warm"], at: () => T("day") },
  { k: "set", t: "Earth rotates NYC away from the Sun", th: 270, where: "sunset", keys: ["away", "away from"], at: () => 18 },
  { k: "cold", t: "NYC gets colder", th: 360, where: "the night side", keys: ["colder", "cold"], at: () => T("night") }];
const WHEREHELP = { rise: "The Sun is on the left, and Earth rotates the way the purple arrow points. Where does a place cross from the dark side <b>into the light</b>?",
  warm: "NYC gets warmer while it <b>faces the Sun</b>. Which side of Earth is lit?",
  set: "Where does a place cross from the light <b>into the dark side</b>?",
  cold: "NYC gets colder while it's <b>away from the Sun</b>. Which side of Earth is dark?" };
const NEXTHELP = { 1: "After sunrise, NYC faces the Sun all day. What happens to its temperature then?",
  2: "Earth keeps rotating, so NYC can't face the Sun forever. What does the rotation do next?" };
// No tilt?: when each cycle box happens on Sept. 15 (sunrise ≈ 6 AM and sunset ≈ 6 PM on both Earths, checked numerically 12/7)
const TRANGE = { rise: [5.5, 6.5], warm: [6.5, 17.5], set: [17.5, 18.5], cold: [18.5, 5.5] };
const TCLK = { rise: "Pause or drag the clock to the moment it happens on the real Earth: NYC (<span style='color:#C2185B'>★</span>) crossing from the dark side into the sunlight.",
  warm: "Set the clock to a time when it's happening on the real Earth: NYC (<span style='color:#C2185B'>★</span>) on the lit side.",
  set: "Set the clock to the moment it happens on the real Earth: NYC (<span style='color:#C2185B'>★</span>) crossing from the sunlight into the dark side.",
  cold: "Set the clock to a time when it's happening on the real Earth: NYC (<span style='color:#C2185B'>★</span>) on the dark side." };
const TSAME = { rise: "Does Earth's rotation still carry the ★ from the dark side into the sunlight, at about the same time?",
  warm: "Is the ★ still facing the Sun in the day? Then is there still more energy in than out, like the circle under this box says?",
  set: "Does Earth's rotation still carry the ★ from the sunlight into the dark side, at about the same time?",
  cold: "Is the ★ still away from the Sun at night? Then is there still less energy in than out, like the circle under this box says?" };
const DETOPTS = [["more energy in than out", ["more"]], ["less energy in than out", ["less"]], ["the same energy in as out", ["same"]]];
// the student's own time in a part (Adam, 12/6: carry their time forward), else the frame's default
const T = p => { p = p || S.part; const a = S.A[p] || {}; return a.t != null ? a.t : FRAMES[p] && FRAMES[p].at; };
const res = v => v === "t" ? T() : v;
const fill = s => s == null ? s : String(s).replace(/\{t\}/g, () => clock(T()));
const inRel = (h, r) => { h = ((h % 24) + 24) % 24; return r[0] <= r[1] ? h >= r[0] - 0.01 && h <= r[1] + 0.01 : h >= r[0] - 0.01 || h <= r[1] + 0.01; };
// the boxes' tags (drawn as thought bubbles) and thumbnails
const META = {
  E1: f => ({ cloud: "Graph", th: () => thumbGraph(S.A[f].dot) }),
  E2: f => ({ cloud: `Sun Tracker · ${clock(T(f))}`, th: () => thumbSky(T(f)) }),
  C: () => ({}),
  R1: f => ({ cloud: `Globe · ${clock(T(f))}`, th: () => thumbGlobe(T(f)) }),
  R2: f => ({ cloud: `Energy · ${clock(T(f))}`, th: () => thumbGround(T(f)) })
};
function boxesOf(f) {
  const a = S.A[f] || {}, got = a.got || {}, B = {};
  if (FRAMES[f] && FRAMES[f].claim) B.C = { k: "C", t: FRAMES[f].claim };   // the claim is given (Adam, 12/6 12:54)
  Object.keys(got).forEach(k => { B[k] = Object.assign({ k: k[0], t: got[k] }, META[k](f)); });
  return B;
}

// ---------- progress, the class frames, and teacher mode (2026-12-10) ----------
// Online, each student's progress is saved to the CER tab (getCer / saveCer in Code.gs); the device keeps a copy. The teacher
// (the Apps Script's owner; ?teach=1 on a copy) picks a section and builds See one day + Night with the class on the board;
// Done on the Night board saves it to Class frames for that section. A student's page shows their class's Night frame and
// opens at Day; until it's saved they wait (Adam's pick, 12/10). An offline copy keeps class frames on the device (?sec=Blue).
const TEACH = ONLINE ? !!CTX.teacher : params.get("teach") === "1";
const GATE = !TEACH && (ONLINE || params.has("sec"));   // a student's page: See one day, Night and Day are the class's
// Adam, 12/10 19:59: a student who missed class does Night and Day themselves. 20:03, by time: "If they open it during class,
// they're there. If they open it for the first time after class is over, they weren't." Every time a student's page opens (or
// they press Check again) the time goes in S.opens. Once both class frames are saved: any open from the start of the period the
// Night frame was saved in to the end of the period the Day frame was saved in → S.mode "class" (start at One day with the
// class's frames); none → "self" (See one day, Night and Day on their own, then One day).
// Round 12 (Adam, 12/11, after Blue P1): the class builds only Night together. Then each student in class REBUILDS the Night frame
// on their own board (just the "put it on the frame" steps, the class's frame beside it as the target: learning the tools), then
// builds Day themselves (all the steps), and One day is a challenge from the end screen. Day ends CER 1. Students who missed class:
// See one day, then Night and Day with every step. The teacher's Save on Night goes on to the student view (DEMO, nothing saved).
let DEMO = false;
const CLASSED = () => (GATE && S.mode === "class") || DEMO;
const REBUILD = p => CLASSED() && (p || S.part) === "night";
const stepOk = (p, i) => !REBUILD(p) || ["make", "board"].includes(FRAMES[p].steps[i].t);
const firstStep = p => { let i = 0; while (FRAMES[p].steps[i + 1] && !stepOk(p, i)) i++; return i; };
const BELLS = [[505, 560], [560, 615], [615, 660], [660, 710], [760, 815], [815, 865]];   // periods 1–6, minutes after midnight (SCHEDULE.md)
function periodOf(t) {   // [start, end] of the class period t falls in (5 minutes early counts), or null
  const d = new Date(t), m = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60, b = BELLS.find(([a, e]) => m >= a - 5 && m < e);
  if (!b) return null; const z = new Date(d); z.setHours(0, 0, 0, 0); return [z.getTime() + b[0] * 60000, z.getTime() + b[1] * 60000];
}
function classWindow() {
  const n = +CLS.night.at || 0, pn = periodOf(n);   // Round 12: the period the Night frame was saved in
  return [(pn ? pn[0] : n - 3600000) - 600000, pn ? pn[1] : n + 3600000];   // a save outside a period: an hour either side
}
function noteOpen() { if (!GATE) return; (S.opens = S.opens || []).push(Date.now()); if (S.opens.length > 40) S.opens.splice(1, 1); }
// Adam, 12/11 14:52 (after Orange P6): "that was a hot mess as soon as they started trying to do it on their own. Turn off the CER on
// the website and we'll need to regroup." Off: a student sees a paused screen; nothing of theirs changes (no mode, no saves). Teacher unaffected.
const CER_OFF = true;
function autoMode() {   // decide once, when the class's night frame is first there
  if (GATE && CER_OFF) return;
  fixNote();
  if (!GATE || S.mode || !clsReady()) return;
  const [a, b] = classWindow(); S.mode = (S.opens || []).some(t => t >= a && t <= b) ? "class" : "self";
  log({ step: 0, kind: "mode", ok: true, val: S.mode + " " + new Date(a).toLocaleString() + "–" + new Date(b).toLocaleTimeString() });
  if (S.mode === "self") { S.part = "open"; S.step = 0; banner = "You weren't in class when your class built the night frame, so you'll start at the beginning and build both frames yourself."; }
  save();
}
const CLASS_PARTS = ["open"];   // Round 12: only See one day is the class's; each student builds Night (rebuilding the class's) and Day
let SEC = ONLINE ? "" : params.get("sec") || "", CLS = {}, SECTIONS = ["Blue", "Green", "Orange", "Purple"], loaded = !ONLINE, loadErr = "";
const PRE = ONLINE && CTX.email ? CTX.email + ":" : "", KEY0 = PRE + "cer-u3-v5";
let KEY = TEACH && SEC ? KEY0 + ":" + SEC : KEY0;   // the teacher keeps one board run per section
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } },
  set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } } };
if (params.get("reset") === "1") store.set(null);
const fresh = () => ({ v: 4, cer: 1, part: "open", step: 0, A: {}, done: {}, log: [], streak: 0 });
let S = store.get() || fresh();
let saveTimer = 0;
// Code.gs takes at most 135,000 characters (PART × 3 cells). The boards are small; the answer log is what grows, so its oldest
// entries go first (12/11: a save that's too long would otherwise fail forever, saying "check the Wi-Fi").
function fitState() { let j = JSON.stringify(S); while (j.length > 120000 && S.log.length > 20) { S.log.splice(0, 40); j = JSON.stringify(S); } return j; }
function save() {
  S.updated = Date.now(); store.set(S);
  if (!ONLINE || TEACH) return;   // the teacher's runs stay on the device; the class frame is saved on its own (saveClassFrame)
  $("saved").hidden = false; $("saved").textContent = "Saving…"; clearTimeout(saveTimer);
  saveTimer = setTimeout(() => google.script.run.withSuccessHandler(() => { $("saved").textContent = "Saved ✓"; })
    .withFailureHandler(() => { $("saved").textContent = "Not saved yet: check the Wi-Fi"; saveTimer = setTimeout(save, 8000); })
    .saveCer({ unit: "cer1", state: fitState() }), 1200);
}
const clsKey = sec => "cer-class-" + String(sec).toLowerCase();
const CLASS_FRAMES = ["night"], clsReady = () => CLASS_FRAMES.every(p => CLS[p]);
function classGate() {   // Round 12 (does nothing while CER_OFF, for students)
  if (GATE && CER_OFF) return;
  classGateOn(); }
function classGateOn() {   // Round 12: in class, each student rebuilds the class's Night frame (shown as their target), then builds Day
  if (!CLASSED() || !clsReady()) return;
  ["night", "day"].forEach(p => { const a = S.A[p];   // Round 10 copied the class's frames in as the student's own (Blue, 12/11 P1): undo that
    if ((a && a.cls) || (S.done[p] && !(a && a.boardDone))) { if (a && a.cls) delete S.A[p]; delete S.done[p]; } });
  S.done.open = S.done.open || 1;
  if (S.part === "open" || (!S.done.night && S.part !== "night")) { S.part = "night"; S.step = firstStep("night"); }
  if (S.part === "night" && !stepOk("night", S.step)) S.step = firstStep("night");
  const a = S.A.night = S.A.night || {}; if (a.t == null) a.t = FRAMES.night.at; if (!a.dot) a.dot = RIGHT_DOT.night;
}
function enterDemo() {   // Round 12: after the teacher saves the Night frame, the page shows what a student in class sees next
  if (!ONLINE) { CLS = {}; CLASS_FRAMES.forEach(p => { try { const j = localStorage.getItem(clsKey(SEC) + ":" + p); if (j) CLS[p] = JSON.parse(j); } catch (e) { } }); }
  if (!CLS.night) return render();
  DEMO = true; KEY = KEY0 + ":" + SEC + ":demo"; S = fresh(); S.mode = "class"; classGate();
  banner = `Student view (${esc(SEC)}): what students see now. Nothing here is saved.`; go(S.part, S.step);
}
function targetView() {   // Round 12: the class's Night frame, read-only, as the student's target
  views([]); let f = null; try { f = JSON.parse(CLS.night.json); } catch (e) { }
  if (!f || !f.bf) return; const d = document.createElement("div"); d.className = "bfview target";
  d.innerHTML = `<div class="stamp small">Your class's night frame</div>`; const sv = bfSvg(f.bf, "night", {}); d.appendChild(sv); $("stage").appendChild(d);
  try { const b = sv.getBBox(); if (b.width > 50) sv.setAttribute("viewBox", `${b.x - 12} ${b.y - 12} ${b.width + 24} ${b.height + 24}`); } catch (e) { }   // fill the pane
}
const tgtBtn = a => `<button class="btn soft" id="tgtTog">${a.sims ? "See your class's frame" : "See the sims"}</button> `;
const tgtWire = a => { if ($("tgtTog")) $("tgtTog").onclick = () => { a.sims = !a.sims; render(); }; };
function loadCer(then) {
  if (!ONLINE) {
    CLS = {}; if (SEC) CLASS_FRAMES.forEach(p => { try { const j = localStorage.getItem(clsKey(SEC) + ":" + p); if (j) CLS[p] = JSON.parse(j); } catch (e) { } });
    loaded = true; noteOpen(); autoMode(); classGate(); save(); return then && then();
  }
  google.script.run.withSuccessHandler(r => {
    r = r || {}; CLS = r.cls || {}; if (r.sections && r.sections.length) SECTIONS = r.sections;
    if (!TEACH) { SEC = r.section || ""; const mine = r.mine ? JSON.parse(r.mine) : null; if (mine && (mine.updated || 0) > (S.updated || 0)) { S = mine; store.set(S); } }
    loaded = true; loadErr = ""; const off = GATE && CER_OFF; if (!TEACH && !off) { noteOpen(); autoMode(); } classGate(); if (!TEACH && !off) save(); then && then();   // off: nothing of theirs is touched
  }).withFailureHandler(er => { loadErr = String((er && er.message) || er); loaded = true; then && then(); }).getCer(TEACH ? SEC : "");
}
function saveClassFrame(part, ok, bad) {   // the teacher's Done on the class's board
  const a = S.A[part], json = JSON.stringify({ bf: a.bf, dot: a.dot, t: a.t });
  if (!ONLINE) { try { localStorage.setItem(clsKey(SEC) + ":" + part, JSON.stringify({ json, at: Date.now() })); } catch (e) { } return ok(); }
  google.script.run.withSuccessHandler(r => { CLS = r || CLS; ok(); }).withFailureHandler(er => bad((er && er.message) || er)).saveClass({ section: SEC, frame: part, json });
}
function pickSection(x) {
  DEMO = false; SEC = x; KEY = KEY0 + ":" + SEC; S = store.get() || fresh(); loaded = false; render();
  loadCer(() => { CLASS_FRAMES.forEach(p => { if (CLS[p] && !(S.A[p] && S.A[p].bf)) { try { S.A[p] = Object.assign(S.A[p] || {}, JSON.parse(CLS[p].json)); } catch (e) { } } }); render(); });
}
function gateScreen() {   // loading, the teacher's class pick, or a student waiting for their class's night frame
  const show = (title, body, btns) => { document.body.classList.remove("boarding"); views([]); $("parts").innerHTML = ""; $("frame").innerHTML = `<h2>${title}</h2>`;
    $("card").innerHTML = body; $("controls").innerHTML = btns || ""; $("back").disabled = true; light("work"); };
  $("who").hidden = !TEACH; $("who").textContent = TEACH ? `Teacher · ${SEC || "pick a class"}${DEMO ? " · student view" : ""}` : "";
  if (!loaded) { show("CER 1", "Loading your work…"); return true; }
  if (GATE && CER_OFF) { show("CER 1 is paused", "Your teacher has paused CER 1 for now. Your work is saved. Your teacher will tell you when it's back.<br><br>Go back to the Home page and work on your <b>homework</b>, any <b>corrections</b>, and any lessons you still need to finish.",
    `<button class="btn" id="offHome">🏠 Back to Home →</button>`); $("offHome").onclick = () => { if (ONLINE && CTX.url) window.open(CTX.url, "_top"); }; return true; }
  if (TEACH && !SEC) {
    show("Teacher", "Which class is building the night frame with you on the board?", `<div class="secpick">${SECTIONS.map(x => `<button class="btn" data-sec="${esc(x)}">${esc(x)}</button>`).join("")}</div>`);
    $("controls").querySelectorAll("[data-sec]").forEach(b => b.onclick = () => pickSection(b.dataset.sec)); return true; }
  if (GATE && !S.mode && !clsReady()) {
    show("Night and Day", (loadErr ? `<span class="try">Couldn't reach the school site: ${esc(loadErr)}</span><br>` : "") +
      `Your class builds the <b>night</b> frame together, on the board. When your teacher saves it, you'll build your own: the <b>night</b> frame first (with your class's beside it), then the <b>day</b> frame.<br><br>Waiting for your class's night frame${SEC ? ` (${esc(SEC)})` : ""}…`,
      `<button class="btn" id="again2">Check again</button>`);
    $("again2").onclick = () => { loaded = false; render(); loadCer(render); }; return true; }
  return false;
}
let shownAt = Date.now();   // time per answer is saved, so very fast answers can be flagged for the teacher
const log = r => { r.at = Date.now(); r.ms = r.at - shownAt; r.part = S.part; S.log.push(r); if (S.log.length > 400) S.log.shift(); };

// ?at=night.5: open there with the right answers filled in (testing and screenshots)
const RIGHT_DOT = { night: DATA[3], day: DATA[9] };
function autoFill(p, n) {
  const a = S.A[p] = { placed: {}, got: {} };
  FRAMES[p].steps.slice(0, n).forEach(st => {
    if (st.t === "tap") a.dot = RIGHT_DOT[p];
    if (st.t === "go" || (st.t === "link" && st.rel)) a.t = FRAMES[p].at != null ? FRAMES[p].at : st.rel[0];
    if (st.box && st.t !== "place") a.got[st.box] = st.t === "pick" ? cardText(st.set) : st.boxText;
    if (st.t === "place") a.placed[st.box] = 1;
    if (st.t === "cyc" || st.t === "cnext") a.ev = st.n + 1;
    if (st.t === "cdet") (a.det = a.det || {})[st.ev] = DETOPTS[st.ev === "warm" ? 0 : 1][0];
    if (st.t === "cwhole") a.loop = 1;
    if (st.t === "wr") (a.s = a.s || {})[st.k] = WR_SAMPLE[st.k];
    if (st.t === "tclk") (a.tt = a.tt || {})[st.k] = EV.find(x => x.k === st.k).at();
    if (st.t === "tsame") (a.same = a.same || {})[st.k] = 1;
    if (st.t === "cmid") a.mid = 1;
    if (st.t === "cside") a.side = 1;
    if (st.t === "make") a.bf = sampleBoard(p, { claim: "source", source: "evidence", evidence: "reason", reason: "reason2" }[st.role]);
    if (st.t === "board") { a.bf = sampleBoard(p); a.boardDone = Date.now(); }
    if (st.keep) a[st.keep] = st.opts[0][0];
  });
}
function applyAt() {   // run at the end of the script, once WR_SAMPLE exists (Write now comes before No tilt?)
  if (!params.get("at")) return;
  const [p, n] = params.get("at").split("."), keys = PARTS.map(x => x[0]);
  S = fresh(); S.part = p; S.step = +n || 0;
  keys.slice(0, keys.indexOf(p)).forEach(k => { if (FRAMES[k]) { autoFill(k, FRAMES[k].steps.length); S.done[k] = Date.now(); } });
  if (FRAMES[p]) autoFill(p, S.step);
}

// ---------- running a step ----------
let miss = params.get("help") === "1" ? 1 : 0, wrong = null, order = null, banner = "", pstage = null, askedA = false, boxMiss = false;
let forceGuide = false;
let spot = 0;   // 1: only the question; 2: the question and its card; 0: everything (Round 12)
function go(part, step) { popSims(false); guideEnd(); forceGuide = false; spot = 1; S.part = part; S.step = step; miss = 0; wrong = null; order = null; pstage = null; askedA = false; boxMiss = false; shownAt = Date.now(); save(); render(); }
function next() {
  const f = FRAMES[S.part];
  let j = S.step + 1; while (j < f.steps.length && !stepOk(S.part, j)) j++;   // a rebuild skips the questions
  if (j < f.steps.length) return go(S.part, j);
  S.done[S.part] = Date.now(); const i = PARTS.findIndex(p => p[0] === S.part);
  if (f.q) banner = (banner ? banner + " " : "") + `✓ ${PARTS[i][1]} frame saved.`;
  go(S.part === "day" || i + 1 >= PARTS.length ? "end" : PARTS[i + 1][0], 0);   // Round 12: Day ends CER 1; One day is a challenge from the end screen
}
const A = () => { const a = S.A[S.part] || (S.A[S.part] = {}); a.placed = a.placed || {}; a.got = a.got || {}; return a; };
// A right answer: the answer turns green and the screen says what was right; then the next question comes, with that line
// still on top of it and a flash, so the change is noticed.
const DELAY = params.get("fast") === "1" ? 0 : 1300;
let busy = false;
function good(msg, elx, then) {
  busy = true; if (elx && elx.classList) elx.classList.add("right");
  document.querySelectorAll("#controls button, #fctl button").forEach(b => b.disabled = true);
  const c = inFrame(FRAMES[S.part], FRAMES[S.part].steps[S.step]) ? $("fcard") : $("card");
  msg = fill(msg); if (c) c.innerHTML = `<span class="ok big">✓ ${msg}</span>`;
  setTimeout(() => { busy = false; banner = "✓ " + msg; (then || next)(); }, DELAY);
}
const notQuite = (id, s) => $(id).insertAdjacentHTML("afterbegin", `<span class="try">${s || "Not quite."}</span> `);
function render() {
  guideEnd();
  if (gateScreen()) return;
  if (S.part === "circle") { S.part = S.done.day ? "end" : S.done.night ? "day" : "night"; S.step = firstStep(S.part === "end" ? "night" : S.part); if (S.part === "end") S.step = 0; save(); }   // One day dropped (12/11 12:59)
  if (FRAMES[S.part] && S.step >= FRAMES[S.part].steps.length) S.step = FRAMES[S.part].steps.length - 1;   // a saved place on a dropped step (12/11)
  $("back").disabled = (S.part === "open" && S.step === 0) || (REBUILD() && S.step <= firstStep("night"));   // students in class: the class did See one day
  $("parts").innerHTML = PARTS.map(([k, n]) => `<span class="${k === S.part ? "now" : S.done[k] ? "done" : ""}">${S.done[k] ? "✓ " : ""}${n}</span>`).join("");
  const f = FRAMES[S.part];
  document.body.classList.toggle("open", S.part === "open");
  $("card").innerHTML = ""; $("controls").innerHTML = ""; $("stage").innerHTML = ""; live = false;
  document.body.classList.toggle("boarding", !!f && !!f.board);
  document.body.classList.toggle("asking", !!f && !!f.board && !["make", "board"].includes(f.steps[S.step].t));   // questions: the sims get the room
  // Round 12 (Adam, 12/11 13:03): "If/when they finish, they are guided back to the home page to work on their
  // homework/correction/overdue lessons." One day is gone (12:59).
  if (!f) { $("card").innerHTML = (banner ? `<span class="banner">${banner}</span>` : "") + (S.done.day ? "<b>CER 1 is done.</b> Nice work. Your teacher will look at your frames.<br><br><b>Next:</b> go back to the Home page and work on your <b>homework</b>, any <b>corrections</b>, and any lessons you still need to finish." : "That's the end of what's built so far.");
    $("controls").innerHTML = (S.done.day ? `<button class="btn" id="goHome">🏠 Back to Home →</button> ` : "") +
      (!GATE && !ONLINE ? `<button class="btn soft" id="again">Start CER 1 again</button>` : "");   // Adam 12/11 13:10: never on the site (erases frames); the local file keeps it for testing   // not on a student's page: it would wipe their saved work
    if ($("goHome")) $("goHome").onclick = () => { log({ step: 0, kind: "end-home", ok: null, val: "" }); if (ONLINE && CTX.url) window.open(CTX.url, "_top"); else $("home").click(); };
    if ($("again")) $("again").onclick = () => { S = fresh(); go("open", 0); };   // for trying it out while the rest is built
    views([]); $("frame").innerHTML = ""; bfView("night", $("frame"), "Frame 1 · Night"); bfView("day", $("frame"), "Frame 2 · Day"); light("both"); return; }
  const st = f.steps[S.step], a = A();
  const lf = inFrame(f, st);
  tiltHi = null;
  if (f.cyc) { cycInit(st); drawCycle(st, a); }
  else if (f.tilt) { if (st.fr === "cyc") drawCycle(null, S.A.circle || {}, $("frame")); else if (st.t !== "wr" && st.t !== "wall") drawCompare(null, lf ? st.t : null); }
  else if (f.ref) drawCycle(null, S.A[f.ref] || {}, $("frame"));
  else if (f.wr) { /* the Write steps draw both frames themselves */ }   // the student's finished cycle, for reference
  else if (f.board) boardPane(S.part);   // Round 10: the frame is on the board from the first step
  else if (f.q) framePane(S.part);
  const ctl = lf ? $("fctl") : $("controls");
  let html = banner ? `<span class="banner">${banner}</span>` : ""; banner = "";
  if (st.stage) html += `<span class="stagehd">${st.stage}</span><br>`;
  if (st.ask) html += `<span class="askq"><span class="ak">${st.ask[0]}</span><b>${st.ask[1]}</b></span>`;
  const pre = html.length, prevQ = (f.steps[S.step - 1] || {}).ask;
  RUN[st.t](st, a, ctl, h => { html += fill(h); });
  if (!st.ask || (prevQ && prevQ[1] === st.ask[1]) || TOGO[st.t] == null) spot = 0;   // the same question again (counting on): no re-staging
  if (spot) { const sim = TOGO[st.t] || (st.v || []).map(v => VIEWNAME[v]).find(Boolean) || "the pictures";
    html = html.slice(0, pre) + `<button class="btn spotgo" id="spot1">OK →</button><span class="spotrest">${html.slice(pre)}<button class="btn spotgo" id="spot2" hidden>Now look at ${sim} →</button></span>`; }
  const cardEl = lf ? $("fcard") : $("card"); cardEl.innerHTML = html;
  spotSet();
  if (html.includes('class="banner"')) { cardEl.classList.remove("flash"); void cardEl.offsetWidth; cardEl.classList.add("flash"); }
  const prev = f.steps[S.step - 1] || {};
  picTray();
  $("popB").hidden = !(VIS.trk || VIS.globe || $("stage").childElementCount);
  // Adam 12/11 13:10: "the whole tutorial without warning and then deleting everything is jarring. Just make sure to walk them through
  // each step as it comes." No board tour; the make steps' guide does it, and ❓ (make steps only) starts the guide for this step.
  if ($("bfHow")) $("bfHow").hidden = st.t !== "make";
  light(f.board || st.t === "whole" || st.t === "note" || f.cyc || f.ref || f.wr || f.tilt || st.overview || (st.claimed && prev.overview) ? "both" : lf ? "frame" : "work");
}
const VIEWNAME = { trk: "the Sun Tracker", globe: "Earth from space", graph: "the graph" };
const TOGO = { say: "", tap: "the graph", count: "the Sun Tracker", pick: "the Sun Tracker" };
function spotSet() {
  document.body.classList.toggle("spot1", spot === 1); document.body.classList.toggle("spot2", spot === 2);
  if ($("spot1")) { $("spot1").hidden = spot !== 1; $("spot1").onclick = () => { spot = 2; spotSet(); log({ step: S.step, kind: "spot", ok: null, val: 2 }); }; }
  if ($("spot2")) { $("spot2").hidden = spot !== 2; $("spot2").onclick = () => { spot = 0; spotSet(); log({ step: S.step, kind: "spot", ok: null, val: 3 }); }; }
  if (spot === 1 && $("spot1")) $("spot1").focus(); else if (spot === 2 && $("spot2")) $("spot2").focus();
}
const RUN = {
  tap(st, a, ctl, put) {
    views([]);
    const svg = drawGraph({ pulse: null, hi: st.ranges, hiLabel: S.part === "night" ? "night" : "morning" });
    svg.style.cursor = "pointer";
    svg.addEventListener("click", ev => {
      if (busy) return; const t = toHour(svg, ev); if (t < -0.5 || t > 24.5) return;
      const ok = st.ranges.some(([lo, hi]) => t >= lo - 0.3 && t <= hi + 0.3); log({ step: S.step, kind: "tap", ok, val: clock(Math.max(0, t)) });
      if (ok) { const r = st.ranges.find(([lo, hi]) => t >= lo - 0.3 && t <= hi + 0.3), d = nearestIn(t, r[0], Math.min(23, r[1])); a.dot = d;
        $("stage").replaceChildren(drawGraph({ mark: d })); good(`Yes: ${st.boxText.toLowerCase()}.`); }
      else { miss++; render(); notQuite("card"); }
    });
    $("stage").appendChild(svg);
    put(st.card); if (miss) put(`<span class="help">${st.help}</span>`);
  },
  link(st, a, ctl, put) {   // move the Sun Tracker's slider to a time; the other views follow it
    views(st.v, { live: true, trk: { energy: false, lock: false, focus: false } });
    ctl.innerHTML = `<button class="btn" id="check">Check</button>`;
    $("check").onclick = () => { const h = (trk.min || 0) / 60, ok = st.rel ? inRel(h, st.rel) : Math.abs(h - st.atL) <= st.tol; log({ step: S.step, kind: "link", ok, val: clock(h) });
      if (ok) { if (st.rel) a.t = Math.round(h * 12) / 12 % 24; good(st.ok); } else { miss++; render(); notQuite("card"); } };
    put(st.card); if (miss) put(`<span class="help">${st.help}</span>`);
  },
  say(st, a, ctl, put) {   // a typed choice about what the views show
    const at = st.lock != null ? res(st.lock) : res(st.at);
    if (st.overview) overview(st.overview); else views(st.v, { live: !!st.live, at, city: st.city, tilt: st.tilt, trk: st.lock != null ? { energy: false, setMin: at * 60, lock: true, focus: false } : { energy: false, lock: false, focus: false },
      graph: st.v.includes("graph") && !st.live ? { mark: a.dot, hi: st.hi, hiLabel: st.hiLabel } : null });
    const LABEL = {}, KEYS = {}; st.opts.forEach(([lab, keys], i) => { LABEL[i] = lab; KEYS[i] = [lab, ...keys]; });
    order = order || shuffle(Object.keys(LABEL));
    typeChoice(ctl, order, LABEL, KEYS, wrong, "card", (c, typed, inp, list) => { const ok = c === "0"; log({ step: S.step, kind: "say", ok, val: LABEL[c], typed });
      if (ok) { if (st.box) a.got[st.box] = st.boxText; if (st.keep) a[st.keep] = LABEL[c]; inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right"); good(st.ok, inp); }
      else { miss++; wrong = c; render(); } });
    put(st.card); if (wrong != null) put(`<span class="help">${st.help}</span>`);
  },
  note(st, a, ctl, put) {   // read, then continue (no answer to check)
    views(st.v || [], { graph: (st.v || []).includes("graph") ? { mark: a.dot } : null });
    ctl.innerHTML = `<button class="btn" id="cont">${st.btn || "Continue"}</button>`;
    $("cont").onclick = () => { if (busy) return; log({ step: S.step, kind: "note", ok: true }); next(); };
    put(st.card);
  },
  go(st, a, ctl, put) {
    views(["trk"], { trk: { energy: !!st.energy, lock: false, focus: false } });
    ctl.innerHTML = `<button class="btn" id="check">Check</button>`;
    const F = FRAMES[S.part];
    $("check").onclick = () => { const h = (trk.min || 0) / 60, ok = inRel(h, F.rel); log({ step: S.step, kind: "go", ok, val: clock(h) });
      if (ok) { a.t = Math.round(h * 12) / 12 % 24; good(`${clock(a.t)} is ${F.when}. We'll use ${clock(a.t)}.`); } else { miss++; render(); notQuite("card"); } };
    put(st.card); if (miss) put(`<span class="help">${st.help}</span>`);
  },
  count(st, a, ctl, put) {   // the time stays put while they count
    const at = T(); views(["trk"], { trk: { energy: true, setMin: at * 60, lock: true, focus: true, count: st.what } });
    const want = heatAt(at)[st.what], what = st.what === "in" ? "straight orange arrows of <b>sunlight coming IN</b>" : "wavy red arrows of <b>heat going OUT</b>";
    // Typed, not tapped (Adam, 12/6 11:13): no row of number buttons to tap through.
    ctl.innerHTML = `<label class="num">Type the number: <input id="num" class="typed" type="text" inputmode="numeric" maxlength="2" autocomplete="off"></label><button class="btn" id="check" disabled>Check</button>`;
    const inp = $("num"), chk = $("check");
    inp.oninput = () => { inp.value = inp.value.replace(/\D/g, ""); chk.disabled = inp.value === ""; };
    inp.onkeydown = e => { if (e.key === "Enter" && !chk.disabled) chk.click(); };
    chk.onclick = () => { if (busy) return; const n = +inp.value, ok = n === want;
      log({ step: S.step, kind: "count-" + st.what, ok, val: n });
      if (ok) { a["n" + st.what] = n; inp.disabled = true; good(`Yes, ${n} arrow${n === 1 ? "" : "s"} of ${st.what === "in" ? "sunlight coming in" : "heat going out"}.`, inp); } else { miss++; render(); notQuite("card"); } };
    setTimeout(() => inp.focus(), 0);
    put(`Now the <b>energy</b> view is on. At <b>${clock(at)}</b>, how many ${what} are there?`);
    if (miss) put(`<span class="help">${st.what === "in" ? "Count only the <b>straight orange</b> arrows on the <b>Sunlight IN</b> side. No arrows means 0." : "Count only the <b>wavy red</b> arrows going up on the <b>Heat OUT</b> side."}${miss > 1 ? " Touch each one as you count." : ""}</span>`);
  },
  bal(st, a, ctl, put) {
    const at = T(); views(["trk"], { trk: { energy: true, setMin: at * 60, lock: true, focus: true } });
    const h = heatAt(at);
    // Typed, not tapped (Adam, 12/6 11:13): the choices are shown as text; the student types one. "about the same" →
    // "staying the same" (Adam: that wording is bad). Matching is on the key word, forgiving of 1–2 letters (Claude's guess).
    const LABEL = { warmer: "getting warmer", colder: "getting colder", "about the same": "staying the same" };
    const KEYS = { warmer: ["warmer", "getting warmer"], colder: ["colder", "getting colder"], "about the same": ["same", "staying the same", "the same"] };
    order = order || shuffle(["warmer", "colder", "about the same"]);
    typeChoice(ctl, order, LABEL, KEYS, wrong, "card", (c, typed, inp, list) => { const ok = c === h.say; log({ step: S.step, kind: "balance", ok, val: c, typed });
      if (ok) { a.bal = c; inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right"); good(`Yes. More ${h.in > h.out ? "comes in than goes out" : "goes out than comes in"}, so the ground is ${LABEL[c]}.`, inp); } else { miss++; wrong = c; render(); } });
    put(`At ${clock(at)} you found <b>${h.in > h.out ? "more" : "less"} energy in than out</b>. So the ground is…`);
    if (wrong) put(`<span class="help">${h.in > h.out ? "More energy comes in than goes out." : "More energy goes out than comes in."} What does that do to the ground?</span>`);
  },
  pick(st, a, ctl, put) {   // fill the blank by typing the differing words (Adam, 12/6 11:26)
    const at = T(); views(["trk"], { trk: { energy: true, setMin: at * 60, lock: true, focus: true } });
    const h = heatAt(at), C = CARDS[st.set], right = C.opts[0];
    const LABEL = {}, KEYS = {}; C.opts.forEach(o => { LABEL[o] = o; KEYS[o] = [o.toLowerCase(), ...(ALIAS[o] || ALIAS[o.toLowerCase()] || [])]; });
    order = order || shuffle(C.opts);
    const sen = document.createElement("div"); sen.className = "stem";
    sen.innerHTML = C.stem.replace("___", `<span class="blank">${wrong ? "?" : "&nbsp;"}</span>`); ctl.appendChild(sen);
    typeChoice(ctl, order, LABEL, KEYS, wrong, "card", (c, typed, inp, list) => { const ok = c === right; log({ step: S.step, kind: "pick", ok, val: c, typed });
      if (ok) { a.got.R2 = cardText(st.set); inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right");
        sen.innerHTML = C.stem.replace("___", `<span class="blank filled">${c}</span>`); good(`Yes: ${h.in} in and ${h.out} out is ${c.toLowerCase()} energy in than out.`, inp); }
      else { miss++; wrong = c; render(); } });
    put(st.card);
    if (wrong) put(`<span class="help">At ${clock(at)} you counted <b>${h.in}</b> arrows of sunlight in and <b>${h.out}</b> of heat out. Which words match those numbers?</span>`);
  },
  place(st, a, ctl, put) {   // the work side keeps its last picture, dimmed
    const F = FRAMES[S.part], k = st.box[0];
    { const last = F.steps[S.step - 1], en = ["count", "bal", "pick"].includes(last.t);
      const lt = en || last.t === "go" ? T() : last.lock != null ? res(last.lock) : last.at != null ? res(last.at) : null;
      if (last.overview) overview(last.overview);
      else if (last.t === "tap") views(["graph"], { graph: { mark: a.dot } });
      else if (last.t === "say" && last.v.includes("globe")) views(["globe"], { at: lt });
      else views(["trk"], { trk: lt != null ? { energy: en, setMin: lt * 60, lock: true, focus: true } : null }); }
    if (pstage == null) { pstage = st.claimed ? "tap" : (S.streak || 0) >= 2 ? "b" : "a"; askedA = pstage === "a"; }
    if (pstage === "a") {
      put(`Is this new box <b>something we saw</b>, <b>an explanation of why</b>, or <b>the answer to the question</b>?`);
      if (wrong != null) put(`<span class="help">Something we <b>saw</b> came from the graph or the Sun Tracker. An explanation of <b>why</b> tells why it happens. The <b>answer</b> answers the frame's question.${miss > 1 ? " " + SAWHINT[k] : ""}</span>`);
      order = order || shuffle(["E", "R", "C"]);
      typeChoice(ctl, order, SAW_LABEL, SAW_KEY, wrong, "fcard", (c, typed, inp, list) => { const ok = c === k; log({ step: S.step, kind: "saw", ok, val: c, typed });
        if (ok) { inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right");
          good(`Yes, it's ${SAW_LABEL[k]}.`, inp, () => { pstage = "b"; miss = 0; wrong = null; order = null; render(); }); }
        else { miss++; wrong = c; boxMiss = true; render(); } });
    } else if (pstage === "b") {
      put(askedA ? `So is it <b>evidence</b>, <b>reasoning</b>, or <b>the claim</b>?` : `Is this new box <b>evidence</b>, <b>reasoning</b>, or <b>the claim</b>?`);
      if (wrong != null) put(`<span class="help">You said it's ${SAW_LABEL[k]}. ${MAPS[k]}</span>`);
      order = order || shuffle(["C", "E", "R"]);
      typeChoice(ctl, order, NAME_LABEL, NAME_KEY, wrong, "fcard", (c, typed, inp, list) => { const ok = c === k; log({ step: S.step, kind: "name", ok, val: c, typed });
        if (ok) { inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right");
          S.streak = boxMiss ? 0 : (S.streak || 0) + 1;
          good(`Yes, it's ${NAME[k]}.`, inp, () => { pstage = "tap"; miss = 0; wrong = null; order = null; render(); }); }
        else if (!askedA) { boxMiss = true; S.streak = 0; pstage = "a"; askedA = true; miss = 0; wrong = null; order = null; banner = "Not quite. Let's go step by step."; render(); }
        else { miss++; wrong = c; boxMiss = true; render(); } });
    } else {
      put(`Now <b>tap where ${NAME[k]} goes</b> in the frame.`);
      if (miss) put(`<span class="help">${PLACE[k]}</span>`);
    }
  },
  make(st, a, ctl, put) {   // Round 10: put the idea just found on the frame, in your own words; the views stay on what was found
    if (REBUILD() && !a.sims) targetView(); else keepViews(FRAMES[S.part]);
    const free = S.part === "day";   // Round 12 (Adam, 12/11 13:03): guided to the same Night frame; Day is their own, "not enforcing a specific shape or structure"
    put(`<span class="stagehd">${REBUILD() ? "Your night frame · your class's is beside it" : free ? "Your day frame, your way" : "Put it on the frame"}</span><br>${st.card}`);
    // Round 12 (Adam, 12/11 12:33): "introducing the steps for adding each thing to the frame, literally step by step, especially
    // the first time. We can release the guardrails the second time, but bring them back when students do the wrong thing or get
    // confused." Guided: the first time each kind of idea goes on (S.guided), after a Next with something missing, or on request.
    const guided = !!GUIDES[st.role] && (forceGuide || (!free && !(S.guided || {})[st.role]));
    ctl.innerHTML = `${REBUILD() ? tgtBtn(a) : ""}<button class="btn" id="mkNext">Next →</button>` +
      (guided ? (forceGuide && !free ? ` <button class="btn soft" id="mkAny">Go on anyway</button>` : "") : ` <button class="btn soft" id="mkHelp">${free ? "Show me one way to do it" : "Show me step by step"}</button>`); tgtWire(a);
    if ($("mkHelp")) $("mkHelp").onclick = () => { forceGuide = true; log({ step: S.step, kind: "guide", ok: null, val: "asked" }); render(); };
    if ($("mkAny")) $("mkAny").onclick = () => { guideEnd(); log({ step: S.step, kind: "make-" + st.role, ok: false, val: "anyway" }); next(); };
    if (guided) setTimeout(() => guideMake(st), 80);
    $("mkNext").onclick = () => { if (busy) return; if (BF && BF.editing) bfCommit();
      const m = makeMissing(st.role, a.bf); log({ step: S.step, kind: "make-" + st.role, ok: !m.length, val: m.length });
      if (!m.length || free) { guideEnd(); if (!m.length) (S.guided = S.guided || {})[st.role] = Date.now(); return good(st.ok || "It's on the frame."); }
      forceGuide = true; banner = `<span class="help">${m[0]}</span> Here it is step by step.`; render(); };
  },
  board(st, a, ctl, put) {   // look over the whole frame, then Done (the class's frames are saved for the section)
    const F = FRAMES[S.part], cyc = !!F.bg, night = S.part === "night", classDone = TEACH && !DEMO && S.part === "night";
    if (REBUILD() && !a.sims) targetView();
    else if (cyc && a.showCls) { views([]); bfView("night", $("stage"), "Night frame"); bfView("day", $("stage"), "Day frame"); }
    else if (cyc) views(["trk"], { trk: { energy: false, lock: false, focus: false } });
    else { const at = T(); views(["trk"], { at, trk: { energy: true, setMin: at * 60, lock: false, focus: false } }); }
    $("bfDoneSlot").innerHTML = `<button class="btn" id="bfDone">${classDone ? `Save for ${esc(SEC || "this class")} →` : "Done →"}</button>`;
    if (cyc) {
      put(`<span class="stagehd">Your turn: one day</span><br>Put the whole day together as a <b>cycle</b> around Earth. Start with any event, like the Sun coming up. <b>What happens next?</b> Add each event in order, near where it happens around Earth, and connect them with <b>arrows</b> all the way around. Then add <b>thought bubbles</b>: <b>why</b> does it warm up or cool down? Drag pictures to show <b>how you know</b>.`);
      ctl.innerHTML = `<button class="btn soft" id="clsTog">${a.showCls ? "Back to the Sun Tracker" : "See your night and day frames"}</button>`;
      $("clsTog").onclick = () => { a.showCls = !a.showCls; render(); };
    } else {
      if (REBUILD()) { ctl.innerHTML = tgtBtn(a); tgtWire(a); }
      if (classDone && CLS.night) { ctl.innerHTML = `<button class="btn soft" id="demoGo">Student view →</button>`; $("demoGo").onclick = enterDemo; }
      put(`<span class="stagehd">${classDone ? "Look it over together" : "Look it over"}</span><br>Here's the whole frame. Move things so it's easy to read, fix any words, then press <b>Done</b>.`);
      const n = (x, w) => `<b>${x}</b> arrow${x === 1 ? "" : "s"} of ${w}`, at = T();
      put(`<ul class="found"><li>The graph: the temperature goes <b>${night ? "down at night" : "up in the day"}</b>.</li><li>At ${clock(at)}, the Sun ${night ? "was <b>below the horizon</b>" : "was <b>up in the sky</b>"}.</li><li>Earth's rotation had carried NYC <b>${night ? "away from the Sun" : "to face the Sun"}</b>.</li>${a.nin != null ? `<li>${n(a.nin, "sunlight in")}, ${n(a.nout, "heat out")}.</li>` : ""}</ul>`);
    }
    const finish = forced => { const bf = a.bf; a.boardDone = Date.now();
      log({ step: S.step, kind: "board-done", ok: !forced, val: JSON.stringify({ shapes: bf.shapes.length, links: bf.links.length, forced: !!forced }) });
      if (classDone) return saveClassFrame(S.part, () => { S.done.night = Date.now(); store.set(S); good(`Saved for ${SEC}. Students in ${SEC} can start now. Here's what they see:`, null, enterDemo); }, er => { $("card").innerHTML = `<span class="try">Not saved: ${esc(er)}</span> Try again.`; });
      good(cyc ? "Your cycle is saved." : "Your frame is saved."); };
    $("bfDone").onclick = () => { if (busy) return; if (BF && BF.editing) bfCommit();
      const miss = cyc ? cycMissing(a.bf) : S.part === "day" ? bfMissing(a.bf).filter(m => /empty/.test(m)) : bfMissing(a.bf);   // Day: their own structure (12/11 13:03)
      if (!miss.length) return finish(false);
      log({ step: S.step, kind: "board-check", ok: false, val: miss.length });
      $("card").innerHTML = `<span class="stagehd">Before you finish</span>` + miss.map(m => `<span class="help">${m}</span>`).join("");
      $("controls").innerHTML = `<button class="btn" id="bfKeep">Keep working</button> <button class="btn soft" id="bfAny">I'm done anyway</button>`;
      $("bfKeep").onclick = () => render();
      $("bfAny").onclick = () => finish(true); };
  },
  whole(st, a, ctl, put) {   // Round 4 (Adam, 12/6 13:11): a stamp and the whole frame read back, then a what-if
    const F = FRAMES[S.part], B = boxesOf(S.part);
    views([]);
    $("frame").insertAdjacentHTML("afterbegin", `<div class="stamp">✓ ${F.title.split(" · ")[1]} frame complete</div>`);
    put(`<span class="stagehd">The whole frame</span><br><b>${F.q}</b>
      <div class="readback"><div><span class="rb C">Claim</span> ${F.claim}</div>
      <div><span class="rb E">We saw</span> ${B.E2.t} <span class="rb R">because</span> ${B.R1.t}</div>
      <div><span class="rb E">We saw</span> ${B.E1.t} <span class="rb R">because</span> ${B.R2.t}</div></div>`);
    put(st.w.card);
    if (wrong != null) put(`<span class="help">${st.w.help}</span>`);
    const LABEL = {}, KEYS = {}; st.w.opts.forEach(([lab, keys], i) => { LABEL[i] = lab; KEYS[i] = [lab, ...keys]; });
    order = order || shuffle(Object.keys(LABEL));
    typeChoice(ctl, order, LABEL, KEYS, wrong, "card", (c, typed, inp, list) => { const ok = c === "0"; log({ step: S.step, kind: "whatif", ok, val: LABEL[c], typed });
      if (ok) { a.whatif = typed; inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right"); good(st.w.ok, inp); }
      else { miss++; wrong = c; render(); } });
  },
  // ---- One day (the cycle) ----
  cyc(st, a, ctl, put) {   // the first box is given; the student taps where it happens
    views(["globe"], { at: T("night") });
    put(`Your two frames are two halves of <b>one day</b>. Now put the day together as a <b>cycle</b> around Earth.<br>Here's the first box. <b>Tap where it happens</b> around Earth.`);
    if (miss) put(`<span class="help">${WHEREHELP[EV[0].k]}</span>`);
  },
  cnext(st, a, ctl, put) {   // "And then what happens?" (typed), then tap where it happens
    const prev = EV[st.n - 1], e = EV[st.n];
    views(["globe"], { at: prev.at() });
    if (pstage === "which") {
      const rest = EV.slice(st.n), LABEL = {}, KEYS = {}; rest.forEach(x => { LABEL[x.k] = x.t; KEYS[x.k] = [x.t.toLowerCase(), ...x.keys]; });
      put(`After “${prev.t}”… <b>And then what happens?</b>`);
      if (wrong != null) put(`<span class="help">${NEXTHELP[st.n]}</span>`);
      order = order || shuffle(rest.map(x => x.k));
      typeChoice(ctl, order, LABEL, KEYS, wrong, "fcard", (c, typed, inp, list) => { const ok = c === e.k; log({ step: S.step, kind: "cycle-next", ok, val: c, typed });
        if (ok) { inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right");
          good(`Yes. And then ${e.t}.`, inp, () => { pstage = "where"; miss = 0; wrong = null; order = null; render(); }); }
        else { miss++; wrong = c; render(); } });
      return;
    }
    put(st.n === EV.length - 1 ? `And then the last box: <b>tap where it happens</b> around Earth.` : `<b>Tap where it happens</b> around Earth.`);
    if (miss) put(`<span class="help">${WHEREHELP[e.k]}</span>`);
  },
  cdet(st, a, ctl, put) {   // a detail circle under a temperature event, from the student's own energy counts
    const day = st.ev === "warm", fr = day ? "day" : "night", at = T(fr), h = heatAt(at), e = EV.find(x => x.k === st.ev);
    views(["trk"], { trk: { energy: true, setMin: at * 60, lock: true, focus: false } });
    put(`Now a detail for “${e.t}”. <b>Why</b> does NYC get ${day ? "warmer while it faces the Sun" : "colder while it's away from the Sun"}? At ${clock(at)} there is…`);
    if (wrong != null) put(`<span class="help">In your ${day ? "Day" : "Night"} frame you counted <b>${h.in}</b> arrows of sunlight in and <b>${h.out}</b> of heat out at ${clock(at)}.</span>`);
    const LABEL = {}, KEYS = {}; DETOPTS.forEach(([lab, keys], i) => { LABEL[i] = lab; KEYS[i] = [lab, ...keys]; });
    const want = day ? "0" : "1";
    order = order || shuffle(Object.keys(LABEL));
    typeChoice(ctl, order, LABEL, KEYS, wrong, "card", (c, typed, inp, list) => { const ok = c === want; log({ step: S.step, kind: "cycle-detail", ok, val: LABEL[c], typed });
      if (ok) { (a.det = a.det || {})[st.ev] = LABEL[c]; inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right"); good(`Yes: ${LABEL[c]}. That detail hangs under “${e.t}”.`, inp); }
      else { miss++; wrong = c; render(); } });
  },
  cwhole(st, a, ctl, put) {   // stamp, the cycle read around once with "and then", then a check
    views(["globe"], { at: T("day") });
    $("frame").insertAdjacentHTML("afterbegin", `<div class="stamp">✓ One day cycle complete</div>`);
    const d = a.det || {};
    put(`<span class="stagehd">Read it around</span><div class="readback"><div>${EV[0].t},</div><div><b>and then</b> ${EV[1].t} (${d.warm}),</div>
      <div><b>and then</b> ${EV[2].t},</div><div><b>and then</b> ${EV[3].t} (${d.cold}),</div><div><b>and then</b> it starts again.</div></div>`);
    put(`How long does it take NYC to go around this cycle <b>once</b>?`);
    if (wrong != null) put(`<span class="help">The cycle goes from sunrise, through the day and the night, to the next sunrise. How long is that?</span>`);
    const LABEL = { day: "one day", year: "one year", hour: "one hour" }, KEYS = { day: ["one day", "day", "a day", "24"], year: ["one year", "year"], hour: ["one hour", "hour"] };
    order = order || shuffle(Object.keys(LABEL));
    typeChoice(ctl, order, LABEL, KEYS, wrong, "card", (c, typed, inp, list) => { const ok = c === "day"; log({ step: S.step, kind: "cycle-check", ok, val: c, typed });
      if (ok) { a.loop = 1; inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right"); good("Yes. Earth rotates once a day, so NYC goes around this cycle once every day.", inp); }
      else { miss++; wrong = c; render(); } });
  },
  // ---- No tilt? ----
  tclk(st, a, ctl, put) {   // a box of the student's own cycle is lit; they set the real Earth's clock to when it happens
    const e = EV.find(x => x.k === st.k), first = st.k === "rise";
    tiltHi = st.k; views(["tilt"], { tilt: "tilt" });
    ctl.innerHTML = `<button class="btn" id="check">Check</button>`;
    $("check").onclick = () => { if (busy) return; const h = tiltT, ok = inRel(h, TRANGE[st.k]); log({ step: S.step, kind: "tilt-clock", ok, val: clock(h), k: st.k });
      if (ok) { (a.tt = a.tt || {})[st.k] = Math.round(h * 60) / 60 % 24; tiltPlay = false; good(`Yes. On the real Earth, “${e.t}” happens at ${clock(a.tt[st.k])}.`); }
      else { miss++; render(); notQuite("card"); } };
    put((first ? "Here's your cycle from One day, and the <b>real Earth</b>, tilted 23.5°, on <b>Sept. 15</b>. " : "") +
      `The lit box on your cycle is <b>“${e.t}”</b>. ${TCLK[st.k]} Then press <b>Check</b>.`);
    if (miss) put(`<span class="help">Press <b>❚❚ Pause</b>, then drag the clock slowly and watch the ★. ${WHEREHELP[st.k]}</span>`);
  },
  tsame(st, a, ctl, put) {   // the same box on the Earth with no tilt, at the time the student picked: same or different?
    const e = EV.find(x => x.k === st.k), tt = (a.tt || {})[st.k];
    tiltHi = st.k; tiltT = tt != null ? tt : e.at(); tiltPlay = false; views(["tilt"], { tilt: "flat" });
    const LABEL = { same: "the same", diff: "different" }, KEYS = { same: ["the same", "same"], diff: ["different", "differs", "not the same"] };
    order = order || shuffle(["same", "diff"]);
    typeChoice(ctl, order, LABEL, KEYS, wrong, "card", (c, typed, inp, list) => { const ok = c === "same"; log({ step: S.step, kind: "tilt-same", ok, val: c, typed, k: st.k });
      if (ok) { (a.same = a.same || {})[st.k] = 1; inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right");
        good(st.k === "warm" ? "Yes, the same. With no tilt, NYC still faces the Sun in the day, with more energy in than out, so it still gets warmer."
          : st.k === "cold" ? "Yes, the same. With no tilt, NYC is still away from the Sun at night, with less energy in than out, so it still gets colder."
          : `Yes, the same. With no tilt, “${e.t}” still happens, at about ${clock(tiltT)}.`, inp); }
      else { miss++; wrong = c; render(); } });
    put((st.k === "rise" ? "Now switch to an Earth with <b>no tilt</b>: its axis points straight up. Same day, same rotation. " : "") +
      `On the Earth with no tilt, at ${clock(tiltT)} (your time), is <b>“${e.t}”</b> <b>the same</b> or <b>different</b>? You can play it or drag the clock.`);
    if (wrong != null) put(`<span class="help">${TSAME[st.k]}</span>`);
  },
  cmid(st, a, ctl, put) {   // the Compare & Contrast frame starts: where do the shared ideas go?
    tiltT = 9; tiltPlay = false; views(["tilt"], { tilt: "both" });
    put(`Every box on your cycle was <b>the same</b> on both Earths. Now make a <b>Compare &amp; Contrast</b> frame: one box for each Earth. <b>Tap where ideas that are the same for both Earths go.</b>`);
    if (miss) put(`<span class="help">An idea that's true of <b>both</b> goes <b>between</b> the two boxes, so it can connect to both.</span>`);
  },
  cside(st, a, ctl, put) {
    views(["tilt"], { tilt: "both" });
    put(`Now the difference. <b>Tap where an idea that's only true of the real Earth goes.</b>`);
    if (miss) put(`<span class="help">An idea that's true of only one Earth goes on the <b>outside</b>, next to that Earth's box.</span>`);
  },
  // ---- Write ----
  wr(st, a, ctl, put) {
    const w = WR[st.k], F = FRAMES[S.part], parts = MX[st.k]; a.s = a.s || {}; a.draft = a.draft || {}; a.lvAt = a.lvAt || {}; a.mx = a.mx || {}; a.stum = a.stum || {};
    if (a.lvAt[st.k] == null) { a.lvAt[st.k] = a.lvl != null ? a.lvl : F.lvl0 || 0; log({ step: S.step, kind: "write-level", ok: null, val: a.lvAt[st.k], k: st.k }); save(); }
    const L = a.lvAt[st.k], got = a.mx[st.k] = a.mx[st.k] || [];
    views([]); if (w.cmp) drawCompare(w.cmp); else drawWrite(w.boxes);
    if (pstage == null) pstage = L === 2 && got.length < parts.length ? (modelSeen() ? "piece" : "model") : "edit";
    const chips = (w.chips || w.boxes.map(([p, b]) => boxT(p, b))).map((t, i) => `<span class="wchip ${w.chips ? "S" : w.boxes[i][1][0]}">${t}</span>`).join(w.link ? ` <span class="wlink">+ because +</span> ` : ` <span class="wlink">and</span> `);
    put(`<span class="stagehd">Write · sentence ${w.n} of ${w.of || 5}</span><br>`);
    if (pstage === "model") {   // once, the first time a student reaches part by part: box notes vs a full sentence (Adam 13:53: "it's missing a verb")
      put(`Here's an idea copied straight from the boxes, and the same idea as a full sentence:<div class="wsent nonex">Tokyo cold because Less energy in than out.</div><div class="wsent">Tokyo <b>gets</b> colder at night because less energy <b>comes</b> in than <b>goes</b> out.</div>What does the first one leave out?`);
      if (wrong != null) put(`<span class="help">Look at the words in bold in the full sentence. They say what <b>happens</b>. Does the first one have them?</span>`);
      const LABEL = { v: "verbs: words that say what happens, like gets, comes, goes", b: "the word “because”", p: "a period at the end" },
        KEYS = { v: ["verb", "verbs", "happens", "what happens"], b: ["because", "the word", "word because"], p: ["period", "a period"] };
      order = order || shuffle(Object.keys(LABEL));
      typeChoice(ctl, order, LABEL, KEYS, wrong, "card", (c, typed, inp, list) => { const ok = c === "v"; log({ step: S.step, kind: "write-model", ok, val: c, typed, k: st.k });
        if (ok) { a.modSeen = 1; save(); inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right");
          good("Yes. Box notes leave out the verbs. A sentence needs a verb that says what happens. Now build yours one part at a time.", inp, () => { pstage = "piece"; miss = 0; wrong = null; order = null; render(); }); }
        else { miss++; wrong = c; render(); } });
      return;
    }
    if (pstage === "piece") {   // level 2: build it one part at a time from the boxes
      const i = got.length, P = parts[i], opts = [P[1], ...P[2]], LABEL = {}, KEYS = mxKeys(opts); opts.forEach((l, j) => LABEL[j] = l);
      put((i === 0 ? `Build your <b>${w.lab.toLowerCase()}</b> sentence one part at a time, from these ideas:<div class="wchips">${chips}</div>` : "") + mxHtml(parts.map((p, j) => [p[0], j < i ? got[j] : p[1]]), i, i) + ROLE[P[0]][1]);
      if (wrong != null) put(`<span class="help">Look at the ideas above${w.cmp ? " and your frame" : " and the lit boxes in your frame"}. The part you need answers: <b>${ROLE[P[0]][0]}</b></span>`);
      order = order || shuffle(Object.keys(LABEL));
      typeChoice(ctl, order, LABEL, KEYS, wrong, "card", (c, typed, inp, list) => { const ok = c === "0"; log({ step: S.step, kind: "write-part", ok, val: LABEL[c], typed, k: st.k, role: P[0] });
        if (ok) { got.push(P[1]); save(); inp.disabled = true; list.querySelector(`[data-c="${c}"]`).classList.add("right");
          good(`Yes: “${P[1]}”.`, inp, () => { miss = 0; wrong = null; order = null; if (got.length === parts.length) pstage = "edit"; render(); }); }
        else { a.stum[st.k] = 1; miss++; wrong = c; render(); } });
      return;
    }
    if (pstage === "pause") {   // Adam, 12/7: make them pause and check it's a full sentence
      put(`<b>Stop and read your sentence</b> slowly, in your head:<div class="wsent">${esc(a.draft[st.k])}</div>Is it a <b>full sentence</b> that makes sense on its own, if someone read only this sentence?`);
      ctl.innerHTML = `<button class="btn" id="yes">Yes, it's a full sentence</button><button class="btn ghost" id="fix">No, let me fix it</button>`;
      $("yes").onclick = () => { if (busy) return; a.s[st.k] = a.draft[st.k];
        a.lvl = a.stum[st.k] ? L : Math.max(0, L - 1);   // no stumble: release one level for the next sentence
        log({ step: S.step, kind: "write", ok: true, val: a.s[st.k], k: st.k, lvl: L, next: a.lvl }); good("Saved.", null); };
      $("fix").onclick = () => { log({ step: S.step, kind: "write-fix", ok: null }); pstage = "edit"; render(); };
      return;
    }
    if (L === 2) put(`Here's your sentence in parts:${mxHtml(parts.map((p, j) => [p[0], got[j]]), parts.length, -1, false)}Now <b>write it as one full sentence</b> in the box. You can change the words, as long as every part is there.`);
    else put(w.prompt + `<div class="wchips">${chips}</div>` + (L === 1 ? `Use these parts:${mxHtml(parts, 0, -1, false)}` : ""));
    if (a.st && a.st[st.k]) put(`<span class="starter">Sentence starter: <b>${STARTER[st.k]}</b></span>`);
    if (wrong) put(`<span class="help">${wrong.join("<br>")}</span>`);
    // optional sentence starter (Adam, 12/7 12:15): hidden until the student taps for it; its use is logged for the teacher
    ctl.innerHTML = `<textarea id="wtxt" class="wtxt" rows="3" spellcheck="true" placeholder="Write your sentence here."></textarea><button class="btn" id="check">Check</button>` +
      (L === 2 || (a.st && a.st[st.k]) ? "" : `<button class="btn ghost" id="starter">Show a sentence starter</button>`);
    if ($("starter")) $("starter").onclick = () => { if (busy) return; (a.st = a.st || {})[st.k] = 1; log({ step: S.step, kind: "starter", ok: null, k: st.k }); save(); render(); };
    const ta = $("wtxt"); ta.value = a.draft[st.k] || a.s[st.k] || "";
    ta.oninput = () => { a.draft[st.k] = ta.value; save(); };
    $("check").onclick = () => { if (busy) return; a.draft[st.k] = ta.value; const probs = wrCheck(st.k, ta.value);
      log({ step: S.step, kind: "write-check", ok: !probs.length, val: ta.value, k: st.k, lvl: L });
      if (!probs.length) { wrong = null; pstage = "pause"; return render(); }
      miss++; wrong = probs;
      if (probs.big) { a.stum[st.k] = 1;   // a stumble on the ideas or the structure: the scaffold comes back now
        if (L < 2) { a.lvAt[st.k] = L + 1; a.lvl = L + 1; log({ step: S.step, kind: "write-level", ok: null, val: L + 1, k: st.k, why: "stumble" });
          if (L + 1 === 2) { a.mx[st.k] = []; wrong = null; pstage = modelSeen() ? "piece" : "model"; banner = "Let's build this sentence one part at a time."; }
          else banner = "Here are the parts this sentence needs."; } }
      render(); };
    setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 0);
  },
  wall(st, a, ctl, put) {   // the whole CER; tap any sentence to edit it (Adam, 12/7)
    a.s = a.s || {}; views([]); const KS = st.keys || WR_KEYS; if (st.keys) drawCompare(null); else drawWrite(null);
    const ed = pstage && pstage.startsWith("ed:") ? pstage.slice(3) : null;
    put(`<span class="stagehd">Your whole ${st.keys ? "no-tilt " : ""}CER</span><br>Read it all the way through. <b>Tap any sentence</b> to change it.`);
    put(`<div class="wall">${KS.map(k => k === ed ? `<span class="sent editing">${esc(a.s[k])}</span>` : `<span class="sent" data-k="${k}">${esc(a.s[k])}</span>`).join(" ")}</div>`);
    if (ed) {
      if (wrong) put(`<span class="help">${wrong.join("<br>")}</span>`);
      ctl.innerHTML = `<textarea id="wtxt" class="wtxt" rows="3"></textarea><button class="btn" id="save">Save this sentence</button><button class="btn ghost" id="cancel">Cancel</button>`;
      const ta = $("wtxt"); ta.value = a.s[ed]; setTimeout(() => ta.focus(), 0);
      $("cancel").onclick = () => { pstage = null; wrong = null; render(); };
      $("save").onclick = () => { const probs = wrCheck(ed, ta.value); log({ step: S.step, kind: "write-edit", ok: !probs.length, val: ta.value, k: ed });
        if (probs.length) { wrong = probs; render(); } else { a.s[ed] = ta.value.trim(); a.draft[ed] = a.s[ed]; save(); pstage = null; wrong = null; render(); } };
      return;
    }
    ctl.innerHTML = `<button class="btn" id="done">My CER is done</button>`;
    setTimeout(() => document.querySelectorAll(".wall .sent[data-k]").forEach(sp => sp.onclick = () => { pstage = "ed:" + sp.dataset.k; wrong = null; render(); }), 0);
    $("done").onclick = () => { if (busy) return; a.final = Date.now(); log({ step: S.step, kind: "write-done", ok: true, val: KS.map(k => a.s[k]).join(" ") }); good(st.done || "Your CER 1 is saved. Your teacher will read it.", null); };
  }
};
// ---------- No tilt? (12/7; reworked ~09:50, 3D ~10:00): the real Earth (tilted 23.5°), an Earth with no tilt, or both, Sept. 15 ----------
// Adam 12/7: "It needs to be a draggable 3d sim so the camera angle is understandable." Drag the picture to turn the view,
// from side-on (in the plane of Earth's orbit) to straight down on the North Pole. The camera stays on the near side of the
// Sun–Earth line (±80°), so the Sun is always on the left. The sunlight arrows are
// drawn in 3D, so they foreshorten as the view turns, and the Sun moves round the edge to stay where they come from. Both Earths get sunrise at 6 and sunset at 6 (checked numerically).
// It plays (a day in about 16 s); dragging the clock pauses it. The continents turn with Earth (Adam: without them "it looks like
// the star is moving on a track"), so NYC's path line is gone.
// While it runs, the box of the student's own cycle (frame side) that's happening right now lights up; the rest fade.
// Coastlines: Natural Earth 1:110m (public domain), lon,lat rings, copied from U3L6-Latitude-Globe-Simulation.html.
const TILT_LAND = "-60,-80 -60,-81 -66,-81 -60,-80|-45,-78 -43,-80 -50,-81 -54,-80 -49,-78 -45,-78|-68,-71 -69,-72 -71,-73 -75,-72 -74,-71 -72,-71 -72,-70 -70,-69 -68,-71|-59,-64 -62,-65 -62,-66 -66,-68 -62,-71 -61,-74 -71,-77 -77,-77 -74,-78 -78,-78 -78,-79 -58,-83 -29,-80 -30,-79 -36,-79 -35,-78 -18,-75 -16,-74 -16,-74 -15,-73 -7,-71 0,-72 8,-70 11,-71 13,-70 27,-70 34,-69 39,-70 55,-66 61,-68 69,-68 70,-69 68,-70 69,-71 68,-72 70,-72 74,-70 88,-66 90,-67 100,-67 103,-66 106,-67 114,-66 117,-67 133,-66 135,-65 137,-67 145,-67 149,-68 171,-71 171,-72 169,-74 164,-76 165,-78 167,-79 162,-79 160,-81 169,-84 180,-85 180,-90 -180,-90 -180,-85 -179,-84 -170,-84 -158,-85 -143,-85 -154,-84 -153,-82 -157,-81 -146,-80 -155,-79 -158,-78 -158,-77 -151,-77 -146,-76 -146,-75 -145,-75 -114,-74 -112,-75 -101,-75 -104,-73 -75,-74 -67,-72 -69,-70 -68,-67 -63,-65 -58,-63 -59,-64|-68,-54 -65,-55 -68,-56 -73,-54 -75,-53 -71,-54 -69,-53 -68,-54|145,-41 148,-41 148,-43 146,-44 145,-41 145,-41|173,-41 174,-41 173,-44 168,-47 167,-46 167,-45 173,-41|175,-36 177,-38 179,-38 175,-41 174,-40 175,-37 173,-35 175,-36|50,-14 50,-16 47,-25 44,-25 43,-21 44,-16 48,-15 49,-12 50,-14|144,-14 145,-15 146,-19 149,-20 153,-26 153,-32 149,-38 146,-39 145,-38 144,-39 141,-38 138,-36 138,-34 137,-35 138,-33 136,-35 134,-33 131,-31 117,-35 115,-34 116,-32 115,-29 113,-26 114,-26 113,-24 114,-22 114,-23 121,-20 126,-14 130,-15 131,-13 133,-12 132,-11 136,-12 136,-15 140,-18 142,-11 144,-14|109,-7 111,-6 116,-8 111,-8 105,-7 106,-6 109,-7|134,-1 135,-3 138,-2 145,-4 151,-10 148,-10 145,-8 143,-9 138,-8 139,-7 138,-5 134,-4 133,-4 132,-3 134,-2 131,-1 134,-1|125,1 124,0 120,0 121,-1 123,-1 122,-2 123,-5 121,-5 121,-3 120,-6 119,-5 119,-3 120,1 125,1|106,-6 103,-4 95,5 97,5 104,0 103,-1 106,-3 106,-6|118,2 119,1 118,1 116,-4 115,-4 110,-3 109,0 110,2 110,2 117,7 119,5 117,3 118,2|126,8 125,6 124,8 123,7 122,7 122,8 125,9 125,10 126,8|81,6 80,7 80,10 81,9 82,8 81,6|121,19 123,17 122,14 124,14 124,13 123,13 120,15 121,19|-73,20 -68,19 -71,18 -74,18 -72,19 -73,20 -73,20|-80,23 -74,20 -78,20 -77,20 -79,22 -82,23 -85,22 -82,23 -80,23|141,37 140,35 136,33 135,35 131,34 132,33 131,31 129,33 133,35 136,36 137,37 139,38 140,41 141,41 142,40 141,37|144,44 145,44 146,43 140,42 142,46 144,44|-56,51 -57,50 -53,49 -53,47 -54,48 -55,47 -59,48 -57,51 -56,52 -56,51|144,51 145,49 143,49 143,48 144,46 142,46 142,50 142,54 144,51|-7,52 -10,52 -10,54 -8,55 -6,55 -7,52|-3,59 -4,58 -2,58 -3,56 2,53 1,51 -6,50 -3,51 -5,52 -3,54 -6,55 -6,57 -5,59 -3,59|-85,66 -80,64 -83,64 -87,64 -85,66|-15,66 -14,65 -19,63 -23,64 -22,64 -24,65 -22,65 -24,66 -24,66 -15,66|-175,67 -170,66 -173,65 -173,64 -176,65 -179,66 -180,65 -180,69 -175,67|-91,69 -91,68 -89,69 -87,67 -86,70 -83,70 -81,69 -81,68 -86,67 -87,65 -93,62 -95,59 -93,59 -92,57 -82,55 -82,53 -80,51 -79,53 -80,55 -77,57 -79,59 -77,60 -78,62 -74,62 -70,61 -69,59 -68,58 -65,60 -62,56 -57,55 -56,52 -60,50 -66,50 -71,47 -65,49 -64,49 -65,48 -64,46 -62,46 -61,47 -60,46 -65,44 -66,44 -64,45 -67,45 -71,43 -70,42 -74,41 -72,41 -74,41 -75,39 -76,39 -76,37 -76,39 -77,38 -76,36 -81,31 -80,25 -84,30 -89,30 -90,29 -94,30 -97,28 -98,22 -96,19 -94,18 -92,19 -90,21 -87,22 -89,16 -83,15 -84,11 -81,9 -80,10 -77,9 -75,11 -72,12 -72,9 -70,12 -68,11 -62,11 -62,10 -57,6 -54,6 -51,4 -50,2 -50,0 -45,-2 -45,-3 -40,-3 -36,-5 -35,-7 -39,-13 -41,-22 -48,-25 -49,-29 -54,-34 -56,-35 -58,-34 -57,-37 -59,-39 -62,-39 -63,-41 -65,-41 -63,-43 -67,-46 -68,-46 -66,-47 -69,-51 -68,-52 -71,-54 -75,-52 -76,-49 -74,-47 -76,-47 -74,-44 -73,-44 -73,-42 -74,-43 -74,-37 -71,-32 -70,-20 -71,-17 -76,-15 -80,-7 -81,-6 -80,-3 -81,-2 -81,-1 -77,4 -78,8 -80,9 -81,7 -86,10 -87,13 -104,18 -105,20 -106,23 -114,32 -115,32 -115,30 -109,23 -110,23 -112,25 -112,26 -115,28 -114,29 -117,33 -121,35 -124,40 -125,48 -123,47 -123,49 -127,51 -128,52 -134,58 -147,61 -152,59 -151,61 -158,56 -165,54 -158,58 -157,59 -162,59 -162,60 -166,62 -165,63 -161,64 -162,64 -161,65 -165,64 -168,66 -162,66 -167,68 -157,71 -137,69 -128,70 -109,67 -108,68 -109,68 -108,69 -106,69 -101,68 -98,69 -96,68 -96,67 -94,69 -96,70 -95,72 -91,69|-114,73 -110,73 -108,72 -108,73 -105,73 -104,71 -101,70 -103,70 -102,69 -107,69 -116,69 -117,70 -112,70 -118,71 -116,71 -119,72 -114,73|-87,73 -86,73 -82,74 -81,72 -78,73 -72,72 -68,70 -67,69 -69,69 -62,67 -64,65 -68,66 -65,63 -65,63 -69,64 -66,62 -75,65 -79,65 -74,65 -73,68 -79,70 -89,70 -90,72 -88,74 -86,74 -87,73|-100,74 -97,73 -98,73 -97,73 -97,72 -98,71 -102,73 -100,73 -102,73 -100,74|-93,73 -95,72 -95,74 -91,74 -93,73|-120,71 -123,71 -126,72 -124,74 -125,74 -122,74 -116,73 -120,71|145,76 139,75 137,75 139,76 145,76|-98,77 -98,75 -101,76 -103,76 -98,77|-108,76 -106,76 -106,75 -116,75 -118,75 -115,76 -109,75 -110,76 -108,76|58,71 54,71 51,72 56,75 61,76 69,77 58,74 55,72 58,71|-95,77 -89,76 -81,76 -80,75 -80,75 -92,75 -94,76 -97,77 -95,77|-116,78 -117,77 -123,76 -116,78|107,77 114,76 109,74 123,73 123,74 127,74 131,71 132,72 140,71 139,72 140,73 159,71 161,69 168,70 170,69 171,69 170,70 179,69 180,69 180,65 177,65 179,63 174,62 170,60 164,60 162,58 163,58 162,55 157,51 156,57 164,61 164,63 160,61 159,62 157,61 154,60 155,59 142,59 135,55 140,54 141,52 138,46 135,43 132,43 128,40 129,37 129,35 126,34 126,37 127,37 125,38 125,40 121,39 122,41 118,39 119,37 122,37 119,35 122,32 122,28 116,23 111,21 110,20 109,22 106,20 109,13 109,12 105,9 105,10 100,13 99,9 103,6 104,1 101,3 100,6 98,8 99,11 97,17 94,16 94,18 91,23 87,21 86,20 80,16 80,10 78,8 74,16 73,21 70,21 66,25 57,26 56,27 55,26 52,28 50,30 48,30 51,25 52,26 52,24 54,24 56,26 57,24 60,22 55,17 43,13 43,17 35,28 35,30 34,28 32,30 37,22 37,19 43,12 43,12 45,10 51,12 51,9 47,3 40,-3 39,-6 41,-15 35,-20 35,-24 33,-26 32,-29 28,-33 20,-35 18,-34 14,-22 12,-17 14,-11 12,-5 9,-1 9,4 9,5 6,4 4,6 -2,5 -9,5 -17,12 -18,15 -16,18 -17,22 -14,26 -10,30 -9,33 -6,36 -2,35 1,37 10,37 11,37 10,34 19,30 22,33 29,31 34,31 36,37 28,37 26,39 34,42 38,41 42,42 37,45 39,47 35,46 36,45 34,44 32,45 33,46 31,47 28,43 29,41 23,40 24,38 23,38 22,36 19,40 20,42 13,46 13,44 18,40 17,40 16,38 15,40 9,44 3,43 3,42 1,41 0,39 -2,37 -5,36 -9,37 -9,43 -1,44 -1,46 -5,49 -2,49 -2,50 1,50 5,53 8,54 9,57 11,58 11,56 10,55 11,54 20,54 21,55 22,57 24,57 24,58 23,59 29,60 23,60 21,61 22,63 25,65 22,66 18,63 17,61 19,60 17,59 16,56 13,55 10,59 8,58 6,59 5,62 15,68 25,71 28,71 31,70 30,70 31,70 40,68 41,67 40,66 33,67 35,66 35,64 37,64 37,65 40,65 42,66 44,66 45,67 43,69 46,68 47,68 46,67 46,67 54,69 60,68 61,69 61,70 69,68 69,69 67,69 67,71 69,73 73,73 72,71 74,68 71,66 72,66 75,68 74,70 74,71 73,71 75,73 76,71 76,72 78,72 82,72 81,74 87,74 86,74 87,75 101,76 104,78 107,77|105,78 99,78 102,79 105,78|18,80 22,79 19,79 17,77 13,78 10,80 18,80|25,80 27,80 26,80 18,80 25,80|100,79 91,80 96,81 100,80 100,79|-87,80 -86,79 -91,78 -96,80 -97,80 -95,81 -92,81 -87,80|-68,83 -62,82 -77,79 -75,79 -80,77 -78,77 -89,76 -88,77 -88,78 -85,78 -88,78 -85,79 -87,80 -82,80 -88,81 -92,82 -68,83|-27,84 -21,83 -31,82 -12,81 -20,80 -18,80 -20,79 -18,77 -22,77 -20,76 -20,75 -21,75 -19,74 -24,73 -22,72 -25,72 -22,71 -26,71 -26,70 -22,70 -40,65 -43,63 -43,60 -46,61 -49,61 -54,66 -54,67 -51,70 -55,70 -54,71 -51,71 -56,72 -55,73 -57,75 -61,76 -69,76 -71,77 -67,77 -73,78 -66,79 -68,80 -60,82 -45,82 -47,83 -43,83 -27,84";
let tiltMask = null;   // a 720×360 land/sea map (½° cells), drawn once from the coastlines
function tiltLandMask() {
  if (tiltMask) return tiltMask;
  const c = document.createElement("canvas"); c.width = 720; c.height = 360; const x = c.getContext("2d"); x.fillStyle = "#000";
  TILT_LAND.split("|").forEach(ring => { x.beginPath(); ring.trim().split(" ").forEach((pt, i) => { const [lo, la] = pt.split(",").map(Number); const X = (lo + 180) * 2, Y = (90 - la) * 2; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); x.fill(); });
  const dta = x.getImageData(0, 0, 720, 360).data; tiltMask = new Uint8Array(720 * 360); for (let i = 0; i < tiltMask.length; i++) tiltMask[i] = dta[i * 4 + 3] > 127 ? 1 : 0;
  return tiltMask;
}
let tiltT = 7, tiltPlay = true, camA = -25, camE = 30, tiltHi = null;   // tiltHi: the cycle box to light (null = whatever is happening now)
const CAM0 = [-25, 30];
const cycNow = t => { t = ((t % 24) + 24) % 24; return t >= 5.5 && t < 6.5 ? "rise" : t >= 6.5 && t < 17.5 ? "warm" : t >= 17.5 && t < 18.5 ? "set" : "cold"; };
function cycHot(k) {
  document.querySelectorAll("#frame .cyc .box[data-k], #frame .cyc .det[data-d]").forEach(el => {
    const on = (el.dataset.k || el.dataset.d) === k; el.classList.toggle("hot", on); el.classList.toggle("dim", !on); });
}
function tiltSim(mode) {
  const W = 900, H = 450, CY = 245, wrap = document.createElement("div"); wrap.className = "tiltsim";
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.style.touchAction = "none"; cv.style.cursor = "grab"; wrap.appendChild(cv);
  const row = document.createElement("div"); row.className = "tiltrow";
  row.innerHTML = `<button class="btn" id="tiltP"></button><input type="range" min="0" max="24" step="0.0166667" id="tiltR" aria-label="Time of day"><button class="btn ghost" id="tiltV">Reset view</button>`; wrap.appendChild(row);
  const nrm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const TI = 23.5 * Math.PI / 180, LAT = 40.7 * Math.PI / 180;
  const TILTED = { a: [0, -Math.sin(TI), Math.cos(TI)], name: "Real Earth: tilted 23.5°" }, FLAT = { a: [0, 0, 1], name: "Earth with no tilt" };
  const EARTHS = mode === "both" ? [Object.assign({ cx: 430, R: 108 }, TILTED), Object.assign({ cx: 720, R: 108 }, FLAT)]
    : [Object.assign({ cx: 560, R: 135 }, mode === "flat" ? FLAT : TILTED)];
  EARTHS.forEach(E => { E.e1 = nrm([-1, 0, 0].map((x, i) => x - dot([-1, 0, 0], E.a) * E.a[i])); E.e2 = cross(E.a, E.e1); });
  const g = cv.getContext("2d"), off = document.createElement("canvas"); off.width = W; off.height = H; const og = off.getContext("2d");
  let d, r, u, camKey = "";
  function camera() {   // world: Sun off to -x, Earth's orbit in the x–y plane, z = up out of the orbit plane
    const A = camA * Math.PI / 180, E = camE * Math.PI / 180;
    d = [Math.sin(A) * Math.cos(E), -Math.cos(A) * Math.cos(E), Math.sin(E)];   // toward the viewer
    r = Math.abs(camE) > 89.5 ? [Math.cos(A), Math.sin(A), 0] : nrm([-d[1], d[0], 0]); u = cross(d, r);
    // per globe pixel, worked out only when the view turns: which side of the terminator it's on, its shading, its
    // latitude, and its angle round the axis (the clock then just turns the map under it)
    EARTHS.forEach(E => { const RR = E.R, k = [], row = [], phi = [], lt = [], sh = [];
      for (let y = -RR; y <= RR; y++) for (let x = -RR; x <= RR; x++) { const q = 1 - (x * x + y * y) / (RR * RR); if (q < 0) continue;
        const nx = x / RR, ny = -y / RR, nz = Math.sqrt(q), n = [0, 1, 2].map(i => nx * r[i] + ny * u[i] + nz * d[i]);
        k.push(((CY + y) * W + (E.cx + x)) * 4); lt.push(n[0] < 0 ? 1 : 0); sh.push(0.78 + 0.22 * nz);
        row.push(Math.min(359, Math.max(0, Math.floor((90 - Math.asin(Math.max(-1, Math.min(1, dot(n, E.a)))) * 180 / Math.PI) * 2)))); phi.push(Math.atan2(dot(n, E.e2), dot(n, E.e1))); }
      E.px = { k: Int32Array.from(k), row: Int16Array.from(row), phi: Float32Array.from(phi), lt: Uint8Array.from(lt), sh: Float32Array.from(sh) }; });
  }
  // the globes' surface for this moment: land and sea, lit and dark; NYC is at longitude 74° W and at the angle lam round the axis
  const COL = [[[47, 54, 64], [59, 130, 196]], [[58, 70, 52], [104, 160, 84]]];   // [sea, land] × [dark, lit]
  function surface(lam) {
    const mask = tiltLandMask(), img = og.createImageData(W, H), D = img.data;
    EARTHS.forEach(E => { const P = E.px; for (let i = 0; i < P.k.length; i++) {
      let lon = -74 + (P.phi[i] - lam) * 180 / Math.PI; lon = ((lon + 180) % 360 + 360) % 360;
      const c = COL[mask[P.row[i] * 720 + Math.min(719, Math.floor(lon * 2))]][P.lt[i]], s = P.sh[i], j = P.k[i];
      D[j] = c[0] * s; D[j + 1] = c[1] * s; D[j + 2] = c[2] * s; D[j + 3] = 255; } });
    og.clearRect(0, 0, W, H); og.putImageData(img, 0, 0);
  }
  const pos = (E, lat, lam) => [0, 1, 2].map(i => Math.cos(lat) * (Math.cos(lam) * E.e1[i] + Math.sin(lam) * E.e2[i]) + Math.sin(lat) * E.a[i]);
  const scr = (E, p, k) => [E.cx + E.R * (k || 1) * dot(p, r), CY - E.R * (k || 1) * dot(p, u)];
  function star(x, y, rad) { g.beginPath(); for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? rad * 0.43 : rad; g.lineTo(x + rr * Math.cos(ang), y + rr * Math.sin(ang)); } g.closePath(); }
  function head(x, y, ang, s, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x + s * Math.cos(ang), y + s * Math.sin(ang)); g.lineTo(x + s * 0.8 * Math.cos(ang + 2.3), y + s * 0.8 * Math.sin(ang + 2.3)); g.lineTo(x + s * 0.8 * Math.cos(ang - 2.3), y + s * 0.8 * Math.sin(ang - 2.3)); g.fill(); }
  // things around a globe drawn in two passes: the parts behind it before the globe, the parts in front after
  function around(E, front) {
    // the axis sticks out at both poles; a stub on the far side goes behind the globe
    [1, -1].forEach(sg => { const a = E.a.map(x => x * sg); if ((dot(a, d) > 0) !== front) return;
      g.strokeStyle = "#111"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(...scr(E, a)); g.lineTo(...scr(E, a, 1.32)); g.stroke(); });
    if (E !== EARTHS[0]) return;
    // sunlight: parallel arrows from the Sun, in 3D, stopping just short of the globe
    [-0.66, -0.22, 0.22, 0.66].forEach(t => { const y = t, z = t * 0.9;   // on a slant, so no view stacks them on top of each other
      const tl = [-3.6, y, z], tip = [-Math.sqrt(Math.max(0, 1 - y * y - z * z)) - 0.15, y, z]; if ((dot(tip, d) > 0) !== front) return;
      const [x1, y1] = scr(E, tl), [x2, y2] = scr(E, tip); g.strokeStyle = KIT.light; g.lineWidth = 6; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      if (Math.hypot(x2 - x1, y2 - y1) > 20) head(x2, y2, Math.atan2(y2 - y1, x2 - x1), 16, KIT.light); });
  }
  function draw() {
    const key = camA.toFixed(2) + "," + camE.toFixed(2); if (key !== camKey) { camKey = key; camera(); }
    g.clearRect(0, 0, W, H);
    // a big Sun, far off the way the sunlight comes from: it moves round the edge as the view turns
    const E0 = EARTHS[0], sv = nrm([-r[0], u[0], 0]), dist = 420 + E0.cx - 95, sc = [E0.cx + sv[0] * dist, CY + sv[1] * dist];
    g.fillStyle = KIT.sun; g.beginPath(); g.arc(sc[0], sc[1], 420, 0, 2 * Math.PI); g.fill();
    const lb = [Math.max(30, Math.min(W - 30, E0.cx + sv[0] * (dist - 380))), Math.max(24, Math.min(H - 12, CY + sv[1] * (dist - 380)))];
    g.fillStyle = "#7a5c00"; g.font = "700 20px Lexend, Arial"; g.textAlign = "center"; g.fillText("Sun", lb[0], lb[1]); g.textAlign = "start";
    g.fillStyle = "#222"; g.font = "700 26px Lexend, Arial"; g.textAlign = "end"; g.fillText(clock(tiltT % 24) + " in NYC", W - 16, 34);
    g.fillStyle = "#666"; g.font = "600 14px Lexend, Arial"; g.fillText("Sun time · Sept. 15", W - 16, 54);
    g.textAlign = "center"; g.fillStyle = "#555"; g.font = "600 15px Lexend, Arial"; g.fillText("NOT TO SCALE", W - 80, H - 14);
    g.fillStyle = "#7B3FA0"; g.font = "700 16px Lexend, Arial"; g.fillText("✋ Drag the picture to turn your view", (EARTHS[0].cx + EARTHS[EARTHS.length - 1].cx) / 2, H - 14);
    EARTHS.forEach(E => around(E, false));
    const lam = 2 * Math.PI * (tiltT - 12) / 24;
    surface(lam); g.drawImage(off, 0, 0);
    EARTHS.forEach(E => {
      g.strokeStyle = "#333"; g.lineWidth = 4; g.beginPath(); g.arc(E.cx, CY, E.R, 0, 2 * Math.PI); g.stroke();
      for (let i = 0; i < 120; i++) { const p1 = pos(E, 0, i / 120 * 2 * Math.PI), p2 = pos(E, 0, (i + 1) / 120 * 2 * Math.PI); if (dot(p1, d) <= 0) continue;   // the equator, front only
        g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 2; g.beginPath(); g.moveTo(...scr(E, p1)); g.lineTo(...scr(E, p2)); g.stroke(); }
      // the axis: the part inside the globe only shows where it pokes out in front
      const n1 = scr(E, E.a, 1.32);
      g.fillStyle = "#111"; g.font = "700 18px Lexend, Arial"; const nl = [n1[0] + (n1[0] - E.cx) * 0.08, n1[1] + (n1[1] - CY) * 0.08 - 4]; g.fillText("N", ...nl);
      // the purple rotation arrow above the North Pole (Act II kit), centred on its front-most side
      const rp = [], lat2 = 72 * Math.PI / 180; let lf = 0, bf = -9;
      for (let i = 0; i < 72; i++) { const l = i / 72 * 2 * Math.PI, f = dot(pos(E, lat2, l), d); if (f > bf) { bf = f; lf = l; } }
      for (let i = 0; i <= 40; i++) { const l = lf - Math.PI * 0.4 + i / 40 * Math.PI * 0.8, p = pos(E, lat2, l).map((x, j) => x + 0.18 * E.a[j]); rp.push(scr(E, p)); }
      g.strokeStyle = "#7B3FA0"; g.lineWidth = 4; g.beginPath(); rp.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke();
      const [ex, ey] = rp[rp.length - 1], [px, py] = rp[rp.length - 4]; head(ex, ey, Math.atan2(ey - py, ex - px), 12, "#7B3FA0");
      if (E.a[1] !== 0) { const up = scr(E, [0, 0, 1], 1.32); g.strokeStyle = "#888"; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(...scr(E, [0, 0, 1])); g.lineTo(...up); g.stroke(); g.setLineDash([]);
        g.fillStyle = "#555"; g.font = "600 15px Lexend, Arial"; g.fillText("23.5°", (up[0] + n1[0]) / 2 + (up[0] <= n1[0] ? -30 : 30), Math.min(up[1], n1[1]) - 6); }
      g.fillStyle = "#222"; g.font = "700 19px Lexend, Arial"; g.fillText(E.name, E.cx, CY + E.R + 44);
      const p = pos(E, LAT, lam), [sx, sy] = scr(E, p), front = dot(p, d) > 0;   // NYC's star
      g.globalAlpha = front ? 1 : 0.5; g.fillStyle = "#C2185B"; g.strokeStyle = "#fff"; g.lineWidth = 2.5; star(sx, sy, 17); g.fill(); g.stroke(); g.globalAlpha = 1;
    });
    EARTHS.forEach(E => around(E, true));
    g.textAlign = "start";
    sl.value = tiltT; cycHot(tiltHi || cycNow(tiltT));
  }
  const sl = wrap.querySelector("#tiltR"), pb = wrap.querySelector("#tiltP");
  const setP = on => { tiltPlay = on; pb.textContent = on ? "❚❚ Pause" : "▶ Play"; };
  pb.onclick = () => setP(!tiltPlay);
  sl.oninput = () => { setP(false); tiltT = +sl.value; draw(); };
  wrap.querySelector("#tiltV").onclick = () => { [camA, camE] = CAM0; draw(); };
  // drag to turn the view: sideways turns around Earth, up/down goes between side-on and straight down on the North Pole
  let drag = null;
  cv.onpointerdown = e => { drag = [e.clientX, e.clientY, camA, camE]; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; };
  cv.onpointermove = e => { if (!drag) return; const k = 180 / cv.getBoundingClientRect().width * 1.6;
    camA = Math.max(-80, Math.min(80, drag[2] - (e.clientX - drag[0]) * k)); camE = Math.max(0, Math.min(90, drag[3] + (e.clientY - drag[1]) * k)); draw(); };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; cv.style.cursor = "grab"; };
  let last = null;
  const tick = now => { if (!wrap.isConnected && last !== null) return; if (tiltPlay && last !== null) { tiltT = (tiltT + (now - last) / 1000 * 1.5) % 24; draw(); }
    last = now; requestAnimationFrame(tick); };
  setP(tiltPlay); draw(); requestAnimationFrame(tick);
  return wrap;
}
// ---------- the One day cycle ----------
const CYC = { w: 640, h: 560, cx: 320, cy: 280, rx: 190, ry: 178 }, DETAT = { warm: [80, 410], cold: [560, 410] };
const cycPt = th => { const r = th * Math.PI / 180; return [CYC.cx + CYC.rx * Math.cos(r), CYC.cy - CYC.ry * Math.sin(r)]; };
const pct = (x, y) => `left:${(x / CYC.w * 100).toFixed(2)}%;top:${(y / CYC.h * 100).toFixed(2)}%`;
const inFrame = (f, st) => st.t === "place" || (!!f.cyc && (st.t === "cyc" || st.t === "cnext")) || (!!f.tilt && (st.t === "cmid" || st.t === "cside"));
function cycInit(st) { if (pstage == null) pstage = st.t === "cyc" || (st.t === "cnext" && st.n === EV.length - 1) ? "where" : st.t === "cnext" ? "which" : "ask"; }
function drawCycle(st, a, target) {
  const fr = target || $("frame"), n = a.ev || 0, det = a.det || {};
  const pending = !target && st && (st.t === "cyc" || st.t === "cnext") && pstage === "where" ? EV[st.n] : null;
  const f = v => v.toFixed(1), { cx, cy } = CYC, R = 72;
  let g = `<defs><marker id="cah" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="10" refY="8" orient="auto"><path d="M0,0 L16,8 L0,16 z" fill="#333"/></marker>
    <marker id="rah" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="6" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#7B3FA0"/></marker></defs>`;
  // Earth from above the North Pole: Sun on the left, so the left half is lit; purple rotation ring; NOT TO SCALE
  g += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#3B82C4"/><path d="M${cx},${cy - R} A${R},${R} 0 0 1 ${cx},${cy + R} Z" fill="#2F3640" fill-opacity=".9"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#333" stroke-width="3"/>
    <path d="M${cx + 26},${cy - 14} A30,30 0 1 0 ${cx + 24},${cy + 18}" fill="none" stroke="#7B3FA0" stroke-width="4" marker-end="url(#rah)"/>
    <circle cx="${cx}" cy="${cy}" r="5" fill="#fff"/>`;
  [cy - 34, cy, cy + 34].forEach(y => { g += `<line x1="${cx - R - 36}" y1="${y}" x2="${cx - R - 12}" y2="${y}" stroke="${KIT.light}" stroke-width="5"/><path d="M${cx - R - 2},${y} L${cx - R - 14},${y - 7} L${cx - R - 14},${y + 7} z" fill="${KIT.light}"/>`; });
  g += `<text x="${cx - R - 26}" y="${cy + 66}" font-size="14" font-weight="700" fill="#7a5c00" text-anchor="middle">Sun</text>
    <text x="${cx}" y="${cy + R + 20}" font-size="12" fill="#666" text-anchor="middle">NOT TO SCALE</text>`;
  // an arrow from each placed event to the next, the way Earth rotates; the loop closes once all four are in
  const arc = (a1, a2) => { const pts = []; for (let t = a1 + 30; t <= a2 - 30 + 0.01; t += 3) pts.push(cycPt(t)); return `<path d="M${pts.map(p => f(p[0]) + "," + f(p[1])).join(" L")}" fill="none" stroke="#333" stroke-width="3" marker-end="url(#cah)"/>`; };
  for (let i = 0; i + 1 < n; i++) g += arc(EV[i].th, EV[i + 1].th);
  if (n === EV.length) g += arc(EV[EV.length - 1].th, EV[0].th + 360);
  Object.keys(det).forEach(k => { const e = EV.find(x => x.k === k), [bx, by] = cycPt(e.th), [dx, dy] = DETAT[k]; g += `<line x1="${f(bx + (dx - bx) * 0.35)}" y1="${f(by + 32)}" x2="${f(dx)}" y2="${f(dy - 56)}" stroke="#2F3640" stroke-width="3"/>`; });
  let html = `<span class="cloud">Looking down on the North Pole</span><svg class="cs" viewBox="0 0 ${CYC.w} ${CYC.h}" font-family="Lexend, Arial, sans-serif">${g}</svg>`;
  EV.slice(0, n).forEach((e, i) => { const [x, y] = cycPt(e.th); html += `<div class="box S" data-k="${e.k}" style="${pct(x, y)}">${e.t}</div>`; });
  Object.keys(det).forEach(k => { html += `<div class="det" data-d="${k}" style="${pct(...DETAT[k])}">${det[k]}</div>`; });
  const title = `<h2>${FRAMES.circle.title}</h2><p class="q">${FRAMES.circle.q}</p>`;
  fr.innerHTML = title + `<div class="cyc${pending ? " placing" : ""}">${html}</div>` + (target || !inFrame(FRAMES.circle, st) ? "" :
    `<div class="strip">${pending ? `<div id="tray"><span class="lbl">New box:</span>${boxHtml({ k: "S", t: pending.t }, "new", true)}</div>` : ""}<div id="fcard"></div><div id="fctl"></div></div>`);
  if (pending) fr.querySelector(".cyc").onclick = ev => cycTap(ev, st);
}
function cycTap(ev, st) {
  if (busy || pstage !== "where") return;
  const r = ev.currentTarget.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * CYC.w, y = (ev.clientY - r.top) / r.height * CYC.h;
  const th = (Math.atan2(-(y - CYC.cy) / CYC.ry, (x - CYC.cx) / CYC.rx) * 180 / Math.PI + 360) % 360;
  const dist = (p, q) => Math.min(Math.abs(p - q), 360 - Math.abs(p - q));
  const pick = [0, 90, 180, 270].reduce((b, q) => dist(th, q) < dist(th, b) ? q : b), e = EV[st.n], ok = pick === e.th % 360;
  log({ step: S.step, kind: "cycle-place", ok, val: pick });
  if (ok) { A().ev = st.n + 1; good(`Yes: “${e.t}” happens at ${e.where}.`); } else { miss++; render(); notQuite("fcard", "Not there."); }
}
// ---------- Write ----------
// each sentence: the boxes it joins ([frame, box key]) and, per box, words that must all appear (Claude's draft, forgiving)
const WR = {
  claim: { n: 1, lab: "Claim", boxes: [["night", "C"], ["day", "C"]], link: false,
    need: [[/\bwarm|\bhot|\bcold|\bcool/i, /\bday/i, /\bnight/i]],
    prompt: "Start with your <b>claim</b>. Write one full sentence that answers the question: what happens to NYC's temperature in the day compared with at night? Use your two claim boxes." },
  n1: { n: 2, lab: "Night", boxes: [["night", "E2"], ["night", "R1"]], link: true,
    need: [[/\bsun/i, /\bdown|\bset|\bbelow|\bnot up/i], [/rotat/i, /\baway/i]], prompt: "Now the night. Join these two boxes into one full sentence: what we saw, and why." },
  n2: { n: 3, lab: "Night", boxes: [["night", "E1"], ["night", "R2"]], link: true,
    need: [[/temp|\bcold|\bcool/i], [/energy/i, /\bless|\bmore\b.*\bout/i]], prompt: "Next: what we saw on the graph at night, and why." },
  d1: { n: 4, lab: "Day", boxes: [["day", "E2"], ["day", "R1"]], link: true,
    need: [[/\bsun/i, /\bup\b|\brise|\brisen|\bhigh/i], [/rotat/i, /\bface|\bfacing|\btoward/i]], prompt: "Now the day. Join these two boxes into one full sentence: what we saw, and why." },
  d2: { n: 5, lab: "Day", boxes: [["day", "E1"], ["day", "R2"]], link: true,
    need: [[/temp|\bwarm|\bhot/i], [/energy/i, /\bmore/i]], prompt: "Last: what we saw on the graph in the day, and why." },
  // the no-tilt CER (Round 8, Adam 12/7: 3 sentences), from the Compare & Contrast frame. Wording is Claude's draft.
  tc: { n: 1, of: 3, lab: "Claim", cmp: ["T-R", "m-warm"], chips: ["Earth with no tilt", "still warmer in the day"], link: false,
    need: [[/\bno tilt|\bwithout (a |any |the )?tilt|\bnot tilted|\bwasn'?t tilted|\bdidn'?t tilt|\bstraight up|\buntilted/i], [/\bwarm|\bhot/i, /\bday/i]],
    prompt: "Start with your <b>claim</b>. Write one full sentence that answers: with <b>no tilt</b>, would NYC still be warmer in the day than at night?" },
  te: { n: 2, of: 3, lab: "Evidence", cmp: ["T-R", "m-rise", "m-set"], chips: ["Earth with no tilt", "Earth still rotates NYC to face the Sun and away from it"], link: false,
    need: [[/\bno tilt|\bwithout (a |any |the )?tilt|\bnot tilted|\bstraight up|\buntilted/i], [/rotat|\bspin|\bturn/i, /\bface|\bfacing|\btoward|\binto|\baway|\bsunrise|\bsunset/i]],
    prompt: "Now the <b>evidence</b>: what did you <b>see</b> stay the same in the sim? Write one full sentence about the Earth with no tilt." },
  tr: { n: 3, of: 3, lab: "Reasoning", cmp: ["d-L", "d-R", "m-rise", "m-set"], chips: ["Only the tilt of the axis is different", "rotation is the same, and rotation makes day and night"], link: true,
    need: [[/\btilt|\baxis/i], [/rotat|\bspin/i]],
    prompt: "Last, the <b>reasoning</b>: <b>why</b> doesn't the tilt change day and night? Join the difference and what stayed the same with <b>because</b>." } };
const WR_SAMPLE = { claim: "NYC is warmer in the day than at night.", n1: "At night the Sun is down because Earth rotates NYC away from the Sun.",
  n2: "The temperature goes down at night because less energy comes in than goes out.", d1: "In the day the Sun is up because Earth rotates NYC to face the Sun.",
  d2: "The temperature goes up in the day because more energy comes in than goes out.",
  tc: "With no tilt, NYC would still be warmer in the day than at night.", te: "In the sim, the Earth with no tilt still rotated NYC to face the Sun and then away from it.",
  tr: "The tilt doesn't change day and night, because Earth's rotation makes day and night." };   // for ?at= testing only
const WR_KEYS = ["claim", "n1", "n2", "d1", "d2"];
// ---- the sentence matrix (LITERACY-FRAMEWORK § Sentence: colour carries function; because lives inside the routine) ----
// Adaptive scaffolds (Adam, 12/7 12:29): "If students are getting things right, release the scaffolds quicker. If they make
// mistakes, pull them back to the scaffolds." Level 2 = build the sentence part by part (typed choices), then write it;
// 1 = write it with an empty matrix as a guide; 0 = write it freely (starter button). A sentence done with no stumble
// releases one level for the next; a stumble (an idea or structure problem, not a capital or period) brings the next level
// back right away. CER 1 starts at 2 (the matrix is new to them); No tilt? starts at 0 ("They can try it first").
// Each part: [role, right answer, [other choices]]. Choices are Claude's draft; none should plant a misconception.
const MX = {
  claim: [["who", "NYC", ["the Sun", "Earth"]], ["know", "is warmer", ["is colder", "is the same"]], ["when", "in the day than at night", ["at night than in the day", "all day and all night"]]],
  n1: [["who", "the Sun", ["the temperature", "NYC"]], ["know", "is down", ["is up", "is high"]], ["when", "at night", ["in the day", "at noon"]],
    ["why", "because Earth rotates NYC away from the Sun", ["because Earth rotates NYC to face the Sun", "because more energy comes in than goes out"]]],
  n2: [["who", "the temperature", ["the Sun", "NYC"]], ["know", "goes down", ["goes up", "stays the same"]], ["when", "at night", ["in the day", "at noon"]],
    ["why", "because less energy comes in than goes out", ["because more energy comes in than goes out", "because Earth rotates NYC to face the Sun"]]],
  d1: [["who", "the Sun", ["the temperature", "NYC"]], ["know", "is up", ["is down", "is setting"]], ["when", "in the day", ["at night", "at midnight"]],
    ["why", "because Earth rotates NYC to face the Sun", ["because Earth rotates NYC away from the Sun", "because less energy comes in than goes out"]]],
  d2: [["who", "the temperature", ["the Sun", "NYC"]], ["know", "goes up", ["goes down", "stays the same"]], ["when", "in the day", ["at night", "at midnight"]],
    ["why", "because more energy comes in than goes out", ["because less energy comes in than goes out", "because Earth rotates NYC away from the Sun"]]],
  tc: [["cond", "with no tilt", ["with more tilt", "with a faster rotation"]], ["who", "NYC", ["the Sun", "the axis"]], ["know", "would still be warmer in the day", ["would be the same all day and night", "would be warmer at night"]]],
  te: [["where", "in the sim", ["in Tokyo", "at noon"]], ["who", "the Earth with no tilt", ["the real Earth", "the Sun"]], ["know", "still rotated NYC to face the Sun and away from it", ["stopped rotating", "stayed in the dark"]]],
  tr: [["who", "the tilt", ["the rotation", "the Sun"]], ["know", "doesn't change day and night", ["makes day and night", "makes NYC warmer at night"]], ["why", "because Earth's rotation makes day and night", ["because the axis is straight up", "because NYC is in the north"]]] };
const ROLE = { who: ["who or what?", "Who or what is this sentence about?"], know: ["what do we know?", "What do we know about it? This part has the <b>verb</b>."], when: ["when?", "When?"],
  why: ["because… why?", "Why? It starts with <b>because</b>."], cond: ["what's different?", "Which Earth is this about? Start with what's different about it."], where: ["where?", "Where did we see it?"] };
const modelSeen = () => !!((S.A.write || {}).modSeen || (S.A.tilt || {}).modSeen);
const mxSentence = parts => { let s = parts.map(([r, t], i) => i === 0 && (r === "cond" || r === "where") ? t + "," : t).join(" "); return s[0].toUpperCase() + s.slice(1) + "."; };
// the matrix as coloured parts: filled ones show their words; the rest (and every part, for the level-1 guide) show their job
function mxHtml(parts, n, cur, labels) {
  return `<div class="mx">${parts.map(([r, t], i) => i < n ? `<span class="mxp ${r}">${i === 0 ? t[0].toUpperCase() + t.slice(1) : t}${labels ? `<small>${ROLE[r][0]}</small>` : ""}</span>`
    : `<span class="mxp ${r} blank${i === cur ? " cur" : ""}">${ROLE[r][0]}</span>`).join(" ")}${n === parts.length ? "." : ""}</div>`;
}
// typed-answer keys for a set of choices: the whole choice, plus the words that only it has
function mxKeys(labels) {
  const W = l => l.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
  const K = {}; labels.forEach((l, i) => { const mine = W(l), other = new Set(labels.filter((_, j) => j !== i).flatMap(W));
    K[i] = [l.toLowerCase(), ...mine.filter(w => !other.has(w) && w.length > 1)]; });
  return K;
}
// optional starters, one per sentence (Claude's draft; to be reworked with the prompts after Adam's 12/7 review)
const STARTER = { claim: "NYC is ___ in the day than at night.", n1: "At night, the Sun is ___ because ___.", n2: "At night, the temperature ___ because ___.",
  d1: "In the day, the Sun is ___ because ___.", d2: "In the day, the temperature ___ because ___.",
  tc: "With no tilt, NYC would ___.", te: "In the sim, the Earth with no tilt ___.", tr: "The tilt doesn't ___, because ___." };
const LINKRE = /\b(because|since|so|therefore|due to|which means|that means|as a result|this is why|that's why|that is why)\b/i;
const boxT = (part, k) => (boxesOf(part)[k] || {}).t || "";
// the check: both boxes' ideas + a linking word, and the mechanics of a full sentence. Returns the problems, kindest first.
// out.big: an idea or structure problem (a stumble: the scaffold comes back); capitals, periods and spelling are not.
function wrCheck(k, raw) {
  const w = WR[k], t = raw.trim(), out = [];
  if (t.split(/\s+/).filter(Boolean).length < 5) { const o = ["Write a whole sentence: it's too short to hold both ideas yet."]; o.big = true; return o; }
  const idea = i => w.chips ? w.chips[i] : boxT(...w.boxes[i]);
  w.need.forEach((res, i) => { if (!res.every(r => r.test(t))) out.push(`Use the idea <b>“${idea(i)}”</b>.`); });
  if (w.link && !LINKRE.test(t)) out.push("Join the two ideas with <b>because</b>: what we saw, <b>because</b> why.");
  // box notes pasted in as they are (Adam's 12/7 test: "Sun down because…", "because Less energy in than out")
  const sd = t.match(/\bsun (down|up)\b/i);
  if (sd) out.push(`“Sun ${sd[1]}” is a short note from a box. Say what we know about the Sun: the Sun <b>is</b> ${sd[1]}.`);
  const le = t.match(/\b(less|more) energy in than out\b/i);
  if (le) out.push(`“${le[0]}” is a short note from a box. Say what the energy does: ${le[1].toLowerCase()} energy <b>comes in</b> than <b>goes out</b>.`);
  const big = out.length > 0;
  // the order (12/7): after "because" comes the reason; after "so" comes what we saw (the result)
  const m = w.link && !out.length ? t.match(LINKRE) : null;
  let order = false;
  if (m) { const after = t.slice(m.index + m[0].length), cause = /^(because|since|due to)$/i.test(m[0]), i = cause ? 1 : 0;
    if (!w.need[i].every(r => r.test(after))) { order = true; out.push(cause ? `Check the order. After <b>“${m[0]}”</b> comes the reason <b>why</b>: the idea <b>“${idea(i)}”</b>.`
      : `Check the order. After <b>“${m[0]}”</b> comes <b>what happens as a result</b>: the idea <b>“${idea(i)}”</b>.`); } }
  if (/^(because|so|since)\b/i.test(t) && !t.includes(",")) { order = true; out.push("This starts with <b>because</b> but doesn't finish the thought. Start with what we saw, then <b>because</b>, then why."); }
  if (/\btemp\b/i.test(t)) out.push("Write the whole word: <b>temperature</b>.");
  const cap = t.match(/\b(because|so|since|than|and) ([A-Z][a-z]+)/);
  if (cap && !["Earth", "Earth's", "Tokyo", "Sun", "Sun's", "NYC"].includes(cap[2])) out.push(`“${cap[2]}” is in the middle of the sentence, so it starts with a small letter: “${cap[2].toLowerCase()}”.`);
  if (!/^[A-Z]/.test(t)) out.push("Start the sentence with a capital letter.");
  if (!/[.!?]$/.test(t)) out.push("End the sentence with a period.");
  out.big = big || order;
  return out;
}
function drawWrite(lit) {   // both frames, small; only the current sentence's boxes lit
  const fr = $("frame"); fr.innerHTML = `<h2>Your CER</h2><p class="q">Why is it warmer in the day than at night?</p><div class="wf" id="wf-night"></div><div class="wf" id="wf-day"></div>`;
  ["night", "day"].forEach(p => { const d = $("wf-" + p); drawFrame(p, null, d);
    if (lit) d.querySelectorAll(".bf .box").forEach(bx => { if (!lit.some(([lp, lk]) => lp === p && lk === bx.dataset.k)) bx.classList.add("dim"); }); });
}
// ---------- No tilt?: the Compare & Contrast frame (Adam, 12/7). Two topic boxes; ideas true of both in circles between
// them, joined to both by lines; ideas true of only one on its outer side. Only circles already decided show (no empty slots).
function cmpEarth(tilt) {   // a mini diagram for a topic box: Earth with its dashed axis, tilted 23.5° or straight up
  return `<svg viewBox="-30 -32 60 64"><g transform="rotate(${tilt ? 23.5 : 0})"><circle r="19" fill="#3B82C4" stroke="#333" stroke-width="2"/>
    <line x1="0" y1="-29" x2="0" y2="29" stroke="#444" stroke-width="2" stroke-dasharray="4 3"/><text x="0" y="-22" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">N</text></g></svg>`;
}
function drawCompare(lit, pending) {
  const fr = $("frame"), a = S.A.tilt || {}, ci = (k, t) => `<div class="ci${lit && !lit.includes(k) ? " dim" : ""}" data-k="${k}">${t}</div>`;
  const dimT = k => lit && !lit.includes(k) ? " dim" : "";
  const mid = a.mid ? EV.map(e => ci("m-" + e.k, e.t)).join("") : "";
  fr.innerHTML = `<h2>No tilt?</h2><p class="q">How is an Earth with no tilt the same as the real Earth, and how is it different?</p>
    <div class="cmp${pending ? " placing" : ""}"><svg class="cl"></svg>
      <div class="zone" data-z="L">${a.side ? ci("d-L", "Axis tilted 23.5°") : ""}</div>
      <div class="tp${dimT("T-L")}" data-k="T-L">${cmpEarth(true)}Real Earth</div>
      <div class="zone" data-z="M">${mid}</div>
      <div class="tp${dimT("T-R")}" data-k="T-R">${cmpEarth(false)}Earth with no tilt</div>
      <div class="zone" data-z="R">${a.side ? ci("d-R", "Axis straight up") : ""}</div></div>` +
    (pending ? `<div class="strip"><div id="fcard"></div><div id="fctl"></div></div>` : "");
  if (pending) fr.querySelectorAll(".cmp .zone").forEach(z => z.onclick = () => cmpTap(z.dataset.z));
  requestAnimationFrame(() => cmpLines(fr));
}
function cmpTap(z) {
  if (busy) return;
  const st = FRAMES[S.part].steps[S.step], want = st.t === "cmid" ? "M" : "L", ok = z === want;
  log({ step: S.step, kind: st.t === "cmid" ? "cmp-mid" : "cmp-side", ok, val: z });
  if (ok) { A()[st.t === "cmid" ? "mid" : "side"] = 1; drawCompare(null, st.t); $("frame").querySelector(".cmp").classList.remove("placing");
    fr_new(st.t === "cmid" ? "[data-z=M] .ci" : ".zone .ci[data-k^=d]");
    good(st.t === "cmid" ? "Yes. Ideas true of both go in the middle, joined to both boxes." : "Yes. An idea true of only the real Earth goes on its outer side. The Earth with no tilt gets its own on the other side."); }
  else { miss++; render(); notQuite("fcard", "Not there."); }
}
const fr_new = sel => document.querySelectorAll("#frame " + sel).forEach(x => x.classList.add("new"));
function cmpLines(fr) {   // lines (not arrows): each idea "holds hands" with its topic box
  const svg = fr.querySelector(".cmp svg.cl"); if (!svg) return; const box = fr.querySelector(".cmp").getBoundingClientRect();
  const R = k => fr.querySelector(`.cmp [data-k="${k}"]`).getBoundingClientRect(), L = R("T-L"), Rt = R("T-R");
  const ln = (x1, y1, x2, y2, dim) => `<line x1="${x1 - box.left}" y1="${y1 - box.top}" x2="${x2 - box.left}" y2="${y2 - box.top}" stroke="#2F3640" stroke-width="2.5"${dim ? ' opacity=".25"' : ""}/>`;
  let s = "";
  fr.querySelectorAll(".cmp .ci").forEach(c => { const r = c.getBoundingClientRect(), y = r.top + r.height / 2, z = c.closest(".zone").dataset.z, dim = c.classList.contains("dim");
    if (z === "M" || z === "L") s += z === "M" ? ln(L.right, L.top + L.height / 2, r.left, y, dim) : ln(r.right, y, L.left, L.top + L.height / 2, dim);
    if (z === "M" || z === "R") s += z === "M" ? ln(r.right, y, Rt.left, Rt.top + Rt.height / 2, dim) : ln(Rt.right, Rt.top + Rt.height / 2, r.left, y, dim); });
  svg.innerHTML = s;
}
function overview(part) {   // the finished frame, small, on the work side (Frame 1 → Frame 2, Adam 12/6 12:54)
  views([]);
  bfView(part, $("stage"), S.A[part] && S.A[part].cls ? "✓ Your class's night frame" : `✓ ${FRAMES[part].title} complete`);
}
function framePane(part) {   // the frame panel while exploring: the question, and what comes next
  const F = FRAMES[part], fr = $("frame");
  fr.innerHTML = `<h2>${F.title}</h2><p class="q">${F.q}</p><p class="next">First, explore. Then you'll <b>build this frame</b> here: type your ideas, drag them where they go, and connect them.</p>`;
  const st = FRAMES[part].steps[S.step] || {};
  if (part === "day" && S.A.night && S.A.night.bf && !st.overview) bfView("night", fr, S.A.night.cls ? "✓ Your class's night frame" : "✓ Your night frame");
}
function placeTap(col) {
  if (busy) return;
  if (pstage !== "tap") { const cd = $("fcard"); cd.querySelector(".unclear")?.remove(); cd.insertAdjacentHTML("beforeend", `<span class="help unclear">First type what this box is.</span>`); return; }
  const st = FRAMES[S.part].steps[S.step], ok = col === st.box[0]; log({ step: S.step, kind: "place", ok, val: col });
  if (ok) { A().placed[st.box] = 1; const c = document.querySelector(`.bf .col[data-col="${col}"]`); if (c) c.style.background = "#e3f4e8";
    good({ E: "Evidence goes under EFFECTS.", C: "The claim goes in the middle.", R: "Reasons go under CAUSES." }[col]); } else { miss++; render(); notQuite("fcard", "Not there."); }
}
function keepViews(F) {   // a make step: the work side keeps the last question's picture
  const last = F.steps[S.step - 1] || {}, a = A(), en = ["count", "bal", "pick"].includes(last.t);
  const lt = en || last.t === "go" ? T() : last.lock != null ? res(last.lock) : last.at != null ? res(last.at) : null;
  if (last.overview) { overview(last.overview); if (!(last.v || []).length) return; }
  if (last.t === "tap" || (last.v || []).includes("graph")) views(["graph"], { graph: { mark: a.dot } });
  else if (last.t === "say" && last.v.includes("globe")) views(["globe"], { at: lt });
  else views(["trk"], { trk: lt != null ? { energy: en, setMin: lt * 60, lock: true, focus: true } : null });
}
function light(which) {
  $("work").classList.toggle("lit", which === "work" || which === "both"); $("frame").classList.toggle("lit", which === "frame" || which === "both");
  light.last = which;
}

// ---------- the brain-frame board (Adam, 2026-12-10) ----------
// "typing ideas to make a box and then dragging the box around on the screen freely to make the brain frame, with a simple gui
// to create connections or change the shape." Students build the frame themselves (the Wilson Brain Frames advice, 12/10:
// "students need to be actually creating the brain frames, if not co-creating them with me as a group"). Built on the 11/19
// Telling board (00-Meta/Tools/brain-frame-telling.html): the text wrapping, the cloud shape and the bubble tails come from it.
// A frame = { shapes: [{ id, k: "box" | "circle" | "bubble", t, x, y, given, pic }], links: [{ id, a, b, k: "arrow" | "line" | "dots" }] }.
// Given shapes (the claim and its graph bubble) can be moved and connected, not edited or deleted. A link touching a thought
// bubble is always dots (a bubble's tail), never an arrow. The light check on Done (Adam's pick, 12/10) only says what's missing.
const BW = 1000, BH = 580;
const bctx = document.createElement("canvas").getContext("2d");
function bwrap(s, size, weight, maxW) {
  bctx.font = `${weight} ${size}px Lexend, Arial, sans-serif`;
  const lines = [];
  String(s).split("\n").forEach(para => {
    const words = para.split(/\s+/).filter(Boolean); if (!words.length) { lines.push(""); return; }
    let line = words[0];
    for (let i = 1; i < words.length; i++) { const t = line + " " + words[i]; if (bctx.measureText(t).width <= maxW) line = t; else { lines.push(line); line = words[i]; } }
    lines.push(line);
  });
  return { lines, w: Math.max(0, ...lines.map(l => bctx.measureText(l).width)), h: lines.length * size * 1.2, size };
}
const PIC = { w: 120, h: 80, cap: 16 };   // a picture inside a shape, with its caption (Round 10: dragged in from the sims)
const PICNAME = { graph: "Graph", sky: "Sun Tracker", globe: "Earth from space", energy: "Energy" };
const picOf = (p, part) => p === "graph" ? { v: "graph", dot: (S.A[part] || {}).dot } : p;
const picCap = p => PICNAME[p.v] + (p.v !== "graph" && p.t != null ? " · " + clock(p.t) : "");
function thumbFor(p, part) {
  p = picOf(p, part);
  return p.v === "graph" ? thumbGraph(p.dot) : p.v === "sky" ? thumbSky(p.t) : p.v === "globe" ? thumbGlobe(p.t) : thumbGround(p.t);
}
function geom(s) {
  if (s.pic) {   // the picture on top, its caption, then the words (if any)
    const tx = String(s.t || "").trim(), mk = (size, wt, mw) => tx ? bwrap(tx, size, wt, mw) : { lines: [], w: 0, h: 0, size };
    const L = s.k === "bubble" ? mk(16, "italic 500", 200) : s.k === "circle" ? mk(18, 600, 150) : mk(19, 600, 220);
    const ch = PIC.h + PIC.cap + (L.lines.length ? 6 + L.h : 0), cw = Math.max(PIC.w, L.w, bwrap(picCap(picOf(s.pic, BF ? BF.part : S.part)), 12, 500, 999).w + 8);
    if (s.k === "box") return { L, ch, rx: Math.max(72, cw / 2 + 14), ry: ch / 2 + 11 };
    if (s.k === "circle") { const r = Math.max(60, Math.hypot(cw / 2, ch / 2) + 4); return { L, ch, rx: r, ry: r }; }
    return { L, ch, rx: Math.max(100, cw / 2 + 40), ry: ch / 2 + 28 };
  }
  const t = s.t || (s.k === "bubble" ? "…" : " ");
  if (s.k === "box") { const L = bwrap(t, 19, 600, 220); return { L, rx: Math.max(72, L.w / 2 + 18), ry: Math.max(30, L.h / 2 + 14) }; }
  if (s.k === "circle") { let best = null;
    [90, 120, 150, 190].forEach(mw => { const L = bwrap(t, 18, 600, mw), r = Math.max(50, Math.hypot(L.w / 2, L.h / 2) + 14); if (!best || r < best.r - 0.5) best = { L, r }; });
    return { L: best.L, rx: best.r, ry: best.r }; }
  const L = bwrap(t, 16, "italic 500", 200);
  return { L, rx: Math.max(66, L.w / 2 + 32), ry: Math.max(40, L.h / 2 + 26) };
}
function cloudPath(cx, cy, rx, ry) {   // a scalloped cloud around an ellipse (from the Telling board)
  const n = Math.max(9, Math.round((rx + ry) / 13)), pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], c = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.62; d += ` A${c.toFixed(1)},${c.toFixed(1)} 0 0 1 ${q[0].toFixed(1)},${q[1].toFixed(1)}`; }
  return d + "Z";
}
function tspans(cx, cy, L, cls) {
  const lh = L.size * 1.2, y0 = cy - (L.lines.length - 1) * lh / 2;
  return `<text text-anchor="middle" dominant-baseline="central"${cls ? ` class="${cls}"` : ""}>` + L.lines.map((l, i) => `<tspan x="${cx.toFixed(1)}" y="${(y0 + i * lh).toFixed(1)}">${esc(l) || " "}</tspan>`).join("") + `</text>`;
}
const edgeAt = (s, g, ux, uy) => s.k === "box" ? Math.min(g.rx / Math.max(1e-6, Math.abs(ux)), g.ry / Math.max(1e-6, Math.abs(uy))) + 3
  : (s.k === "bubble" ? 1.06 : 1) / Math.sqrt((ux / g.rx) ** 2 + (uy / g.ry) ** 2) + 3;
const bfShape = (F, id) => F.shapes.find(s => s.id === id);
// A link's drawn segment [p, q], edge to edge. A link whose end (b) is another link ends at that link's middle: a thought
// bubble on an arrow (Adam, 12/10 19:29: the energy is "why the sun being down makes the earth colder", so it goes on the arrow).
function bfSeg(F, L, depth) {
  const A = bfShape(F, L.a); if (!A) return null;
  const B = bfShape(F, L.b); let bx, by;
  if (B) { bx = B.x; by = B.y; }
  else { const T = F.links.find(x => x.id === L.b), t = T && !depth && bfSeg(F, T, 1); if (!t) return null; bx = (t[0][0] + t[1][0]) / 2; by = (t[0][1] + t[1][1]) / 2; }
  const dx = bx - A.x, dy = by - A.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, ea = edgeAt(A, geom(A), ux, uy), p = [A.x + ux * ea, A.y + uy * ea];
  if (!B) return [p, [bx, by]];
  const eb = edgeAt(B, geom(B), -ux, -uy); return [p, [B.x - ux * eb, B.y - uy * eb]];
}
const onLink = (F, lid) => F.links.filter(L => L.b === lid && !bfShape(F, L.b)).map(L => bfShape(F, L.a)).filter(s => s && s.k === "bubble");
const bfUid = F => { let n = 1; const used = new Set(F.shapes.map(s => s.id).concat(F.links.map(l => l.id))); while (used.has("b" + n)) n++; return "b" + n; };
// Round 10: every board starts empty; the claim is typed (the make step marks it), the graph is dragged into a bubble on it.
// The One day board starts with the day/night Earth in the middle (fixed, not a shape).
function bfStart(part) { const F = { shapes: [], links: [] }; if (FRAMES[part].bg) F.bg = FRAMES[part].bg; return F; }
const claimOf = F => F.shapes.find(s => s.role === "claim") || bfShape(F, "claim");
const evOf = (F, c) => c ? F.links.filter(L => L.k === "arrow" && L.b === c.id).map(L => bfShape(F, L.a)).filter(s => s && s.k !== "bubble") : [];
const bubOn = (F, id) => F.links.filter(L => L.k === "dots" && (L.a === id || L.b === id)).map(L => bfShape(F, L.a === id ? L.b : L.a)).filter(s => s && s.k === "bubble");
// The make steps' light check (prompts, never a judgment of the words). The claim step marks the box just added as the claim.
function makeMissing(role, F) {
  const c = claimOf(F);
  if (role === "claim") {
    if (c) return [];
    const cand = F.shapes.filter(s => s.k !== "bubble" && !s.given && String(s.t || "").trim()).pop();
    if (cand) { cand.role = "claim"; save(); bfDraw(); return []; }
    return ["Type the <b>claim</b> in the box at the top of the frame, then press <b>Add box</b>."];
  }
  if (!c) return ["First put the <b>claim</b> on the frame: type it and press <b>Add box</b>."];
  if (role === "source") {
    const gp = F.shapes.filter(s => s.pic && picOf(s.pic).v === "graph" && s.role !== "claim"), linked = g => F.links.some(L => (L.a === g.id && L.b === c.id) || (L.b === g.id && L.a === c.id));
    if (c.pic && picOf(c.pic).v === "graph") return [];
    if (!gp.length) return ["Drag the <b>Graph</b> picture (top left) onto the board, near the claim."];
    const g = gp.find(linked);
    if (!g) return ["The graph isn't <b>connected</b> to the claim yet. Tap the graph, press <b>→ Connect</b>, then tap the claim."];
    if (g.k !== "bubble") return ["Make the graph a <b>thought bubble</b>: tap it and press <b>💭 Thought bubble</b>."];
    return [];
  }
  const ev = evOf(F, c);
  if (!ev.length) return ["Nothing points into your <b>claim</b> yet. Add the <b>cause</b> as a box, tap it, press <b>→ Connect</b>, then tap the claim."];
  const n = ev.reduce((k, e) => k + bubOn(F, e.id).length, 0);
  if (role === "reason" && n < 1) return ["Your evidence has no <b>thought bubble</b> yet. Press <b>💭 Add bubble</b>, then <b>connect</b> it to your evidence."];
  if (role === "reason2" && !ev.some(e => F.links.some(L => L.a === e.id && L.b === c.id && onLink(F, L.id).length)))
    return ["The energy explains the <b>arrow</b>. Make it a thought bubble, press <b>→ Connect</b>, then tap the <b>arrow</b> from your evidence to the claim."];
  return [];
}
// The day/night Earth in the middle of the One day board: looking down on the North Pole, Sun on the left, rotation arrow.
function earthBg() {
  const cx = 500, cy = 290, r = 92, arr = y => `<line x1="96" y1="${y}" x2="${cx - r - 14}" y2="${y}" stroke="${KIT.light}" stroke-width="4" opacity=".55" marker-end="url(#bfsun)"/>`;
  let rays = ""; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, P = (q, t) => (46 + q * Math.cos(t)).toFixed(1) + "," + (cy + q * Math.sin(t)).toFixed(1); rays += `<polygon points="${P(38, a)} ${P(27, a - 0.26)} ${P(27, a + 0.26)}" fill="${KIT.sun}" stroke="#C99700"/>`; }
  return `<g class="earthbg" pointer-events="none">${rays}<circle cx="46" cy="${cy}" r="24" fill="${KIT.sun}" stroke="#C99700" stroke-width="2"/>
    <text x="46" y="${cy + 58}" text-anchor="middle" class="bglab">Sun</text>${[cy - 60, cy, cy + 60].map(arr).join("")}
    <path d="M${cx},${cy - r} A${r},${r} 0 0 0 ${cx},${cy + r} Z" fill="#3B82C4"/><path d="M${cx},${cy - r} A${r},${r} 0 0 1 ${cx},${cy + r} Z" fill="${KIT.night}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#222" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="5" fill="#fff" stroke="#222" stroke-width="2"/>
    <text x="${cx - 46}" y="${cy + 5}" text-anchor="middle" class="bglab w">day</text><text x="${cx + 46}" y="${cy + 5}" text-anchor="middle" class="bglab w">night</text>
    <path d="M${cx + 112},${cy - 26} A116,116 0 0 0 ${cx + 26},${cy - 112}" fill="none" stroke="#7B3FA0" stroke-width="5" marker-end="url(#bfrot)"/>
    <text x="${cx}" y="568" text-anchor="middle" class="bgtag">Looking down on the North Pole · not to scale</text></g>`;
}
function bfSvg(F, part, o) {   // the frame's picture; o.sel = the selected shape or link id, o.pend = connecting from this id
  o = o || {};
  let s = `<defs><marker id="bfah" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="12" refY="8" orient="auto"><path d="M0,0 L16,8 L0,16 z" fill="#333"/></marker>
    <marker id="bfsun" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" refX="10" refY="7" orient="auto"><path d="M0,0 L14,7 L0,14 z" fill="${KIT.light}" opacity=".55"/></marker>
    <marker id="bfrot" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" refX="12" refY="9" orient="auto"><path d="M0,0 L18,9 L0,18 z" fill="#7B3FA0"/></marker></defs>`;
  if (F.bg === "earth") s += earthBg();
  F.links.forEach(L => {
    const A = bfShape(F, L.a), sg = bfSeg(F, L); if (!sg) return;
    const [p, q] = sg, on = o.sel === L.id;
    s += `<g class="bfl${on ? " sel" : ""}" data-l="${L.id}">`;
    if (L.k === "dots") {   // a thought bubble's tail: dots shrinking from the bubble toward what it's about
      const fromA = A.k === "bubble", st = fromA ? p : q, en = fromA ? q : p, gap = Math.hypot(en[0] - st[0], en[1] - st[1]);
      if (gap > 8) [[0.18, 9], [0.5, 6.5], [0.8, 4.5]].forEach(([f, r]) => { s += `<circle class="tail" cx="${(st[0] + (en[0] - st[0]) * f).toFixed(1)}" cy="${(st[1] + (en[1] - st[1]) * f).toFixed(1)}" r="${r}"/>`; });
      if (!bfShape(F, L.b)) s += `<circle class="onarrow" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.5"/>`;   // where it sits on the arrow
    } else s += `<line class="lk" x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"${L.k === "arrow" ? ` marker-end="url(#bfah)"` : ""}/>`;
    s += `<line class="hit" x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/></g>`;
  });
  F.shapes.forEach(sh => {
    const g = geom(sh), on = o.sel === sh.id, pend = o.pend === sh.id;
    s += `<g class="bfs ${sh.k}${sh.role === "claim" || sh.id === "claim" ? " claim" : ""}${on ? " sel" : ""}${pend ? " pend" : ""}" data-s="${sh.id}">`;
    if (on || pend) s += sh.k === "box" ? `<rect class="halo" x="${sh.x - g.rx - 8}" y="${sh.y - g.ry - 8}" width="${2 * g.rx + 16}" height="${2 * g.ry + 16}" rx="16"/>`
      : `<ellipse class="halo" cx="${sh.x}" cy="${sh.y}" rx="${g.rx + 12}" ry="${g.ry + 12}"/>`;
    if (sh.k === "box") s += `<rect class="body" x="${sh.x - g.rx}" y="${sh.y - g.ry}" width="${2 * g.rx}" height="${2 * g.ry}" rx="10"/>`;
    else if (sh.k === "circle") s += `<circle class="body" cx="${sh.x}" cy="${sh.y}" r="${g.rx}"/>`;
    else s += `<path class="body" d="${cloudPath(sh.x, sh.y, g.rx, g.ry)}"/>`;
    if (sh.pic) { const y0 = sh.y - g.ch / 2;
      s += `<g class="pic" data-sid="${sh.id}" data-x="${sh.x - PIC.w / 2}" data-y="${y0}"></g><text class="cap" x="${sh.x}" y="${y0 + PIC.h + 12}" text-anchor="middle">${esc(picCap(picOf(sh.pic, part)))}</text>`;
      if (g.L.lines.length) s += tspans(sh.x, y0 + PIC.h + PIC.cap + 6 + g.L.h / 2, g.L, ""); }
    else s += tspans(sh.x, sh.y, g.L, sh.k === "bubble" && !sh.t ? "ph" : "");
    s += `</g>`;
  });
  const svg = svgBox(BW, BH); svg.classList.add("bfsvg"); svg.innerHTML = s;
  svg.querySelectorAll("g.pic").forEach(gp => {   // each shape's picture
    const sh = bfShape(F, gp.dataset.sid), th = sh && thumbFor(sh.pic, part); if (!th) return;
    Object.entries({ x: gp.dataset.x, y: gp.dataset.y, width: PIC.w, height: PIC.h }).forEach(([k, v]) => th.setAttribute(k, v));
    gp.appendChild(th);
  });
  return svg;
}
// What's missing (Adam's pick, 12/10: prompts if something's missing, never a judgment of the words): an arrow into the claim
// from evidence (a box or circle), and a thought bubble on that evidence. Empty shapes are pointed out too.
function bfMissing(F) {
  const out = [], c = claimOf(F), into = evOf(F, c);
  if (!c) out.push("Your frame has no <b>claim</b> yet: the answer to the question.");
  else if (!into.length) out.push("Nothing points into your <b>claim</b> yet. What <b>causes</b> it? That's your <b>evidence</b>: add it, then connect it with an <b>arrow</b> into the claim.");
  else if (!into.some(ev => F.links.some(L => L.k === "dots" && [L.a, L.b].includes(ev.id) && bfShape(F, L.a === ev.id ? L.b : L.a)?.k === "bubble")))
    out.push("Your evidence has no <b>thought bubble</b> yet. <b>Why</b> does that cause lead to the claim? That's your <b>reasoning</b>: put it in a thought bubble on the evidence.");
  if (F.shapes.some(s => !s.given && !s.pic && !String(s.t || "").trim())) out.push("One of your shapes is empty. Type in it, or delete it.");
  return out;
}
// The One day cycle's light check: four or more events joined by arrows in a loop, and a thought bubble (why).
function cycMissing(F) {
  const out = [], ev = F.shapes.filter(s => s.k !== "bubble"), ids = new Set(ev.map(s => s.id)), nx = {};
  F.links.forEach(L => { if (L.k === "arrow" && ids.has(L.a) && ids.has(L.b)) (nx[L.a] = nx[L.a] || []).push(L.b); });
  const col = {}, loop = id => { col[id] = 1; for (const b of nx[id] || []) { if (col[b] === 1 || (!col[b] && loop(b))) return true; } col[id] = 2; return false; };
  const hasLoop = ev.some(s => !col[s.id] && loop(s.id));
  if (ev.length < 4) out.push(`A cycle shows what happens <b>in order, all the way around</b> one day. You have ${ev.length} event${ev.length === 1 ? "" : "s"}. What happens next? Add the rest.`);
  else if (!hasLoop) out.push("A cycle comes <b>back to where it started</b>. Connect the events with arrows in order, and the last one back to the first.");
  if (!F.shapes.some(s => s.k === "bubble")) out.push("Add <b>why</b>: a <b>thought bubble</b> on an event that says what the <b>energy</b> is doing.");
  if (F.shapes.some(s => !s.pic && !String(s.t || "").trim())) out.push("One of your shapes is empty. Type in it, or delete it.");
  return out;
}

// The board itself: one at a time, in the frame panel. bfOpen(part, host, { done, readonly })
let BF = null;   // { part, F, host, sel, pend, undo: [], drag, editing, lastTap, done }
function bfOpen(part, host, o) {
  o = o || {};
  const a = S.A[part] || (S.A[part] = {}); if (!a.bf) a.bf = bfStart(part);
  host.innerHTML = `<div class="bfwrap"><div class="bftools">
      <input id="bfNew" type="text" maxlength="80" autocomplete="off" spellcheck="true" placeholder="Type an idea…">
      <button class="btn" id="bfAdd" disabled>Add box</button>
      <button class="btn soft" id="bfAddB" disabled>💭 Add bubble</button>
      <button class="btn soft" id="bfUndo" disabled title="Undo">↶</button>
      <button class="btn soft" id="bfWide" title="Hide the sims to make the frame bigger">${document.body.classList.contains("wide") ? "⤡ Smaller" : "⤢ Bigger"}</button>
      <button class="btn soft" id="bfHow" title="Show me step by step">❓</button>
      <span id="bfDoneSlot"></span>
    </div><div id="bfHint"></div>
    <div class="bfboard" id="bfBoard"></div><div id="bfSel" class="bfsel" hidden></div>
    <textarea id="bfEd" class="bfed" hidden maxlength="80"></textarea></div>`;
  BF = { part, F: a.bf, host, sel: null, pend: null, undo: BF && BF.part === part ? BF.undo : [], drag: null, editing: null, lastTap: null };
  const inp = $("bfNew"), add = $("bfAdd"), addB = $("bfAddB");
  inp.oninput = () => { add.disabled = addB.disabled = !inp.value.trim(); };
  const put = k => { if (!inp.value.trim()) return; bfAddIdea(inp.value.trim(), k); inp.value = ""; add.disabled = addB.disabled = true; inp.focus(); };
  inp.onkeydown = e => { if (e.key === "Enter" && inp.value.trim()) { e.preventDefault(); put("box"); } };
  add.onclick = () => put("box"); addB.onclick = () => put("bubble");
  $("bfWide").onclick = () => { const w = !document.body.classList.contains("wide"); document.body.classList.toggle("wide", w); try { localStorage.setItem("cer-wide", w ? "1" : ""); } catch (e) { } log({ step: S.step, kind: "wide", ok: null, val: w }); render(); };
  $("bfHow").onclick = () => { const st = (FRAMES[S.part] || { steps: [] }).steps[S.step] || {}; if (st.t !== "make") return; forceGuide = true; log({ step: S.step, kind: "guide", ok: null, val: "asked-?" }); render(); };
  $("bfUndo").onclick = () => { const u = BF.undo.pop(); if (!u) return; S.A[BF.part].bf = BF.F = JSON.parse(u); BF.sel = BF.pend = null; bfChanged(); };
  const ed = $("bfEd");
  ed.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); bfCommit(); } else if (e.key === "Escape") { e.preventDefault(); bfCommit(true); } e.stopPropagation(); };
  ed.onblur = () => bfCommit();
  const bd = $("bfBoard");   // on the container, so redrawing the picture mid-drag doesn't drop the pointer
  bd.addEventListener("pointerdown", bfDown); bd.addEventListener("pointermove", bfMove); bd.addEventListener("pointerup", bfUp); bd.addEventListener("pointercancel", bfUp);
  bfDraw();
}
const bfPush = () => { BF.undo.push(JSON.stringify(BF.F)); if (BF.undo.length > 60) BF.undo.shift(); };
function bfChanged(what) { if (what) log({ step: S.step, kind: "board", ok: null, val: what }); save(); bfDraw(); }
function bfHint(h) { const e = $("bfHint"); if (e) e.innerHTML = h || ""; }
function bfDraw() {
  if (!BF || !$("bfBoard")) return;
  const svg = bfSvg(BF.F, BF.part, { sel: BF.sel, pend: BF.pend }), host = $("bfBoard");
  host.replaceChildren(svg); BF.svg = svg;
  $("bfUndo").disabled = !BF.undo.length;
  bfHint(BF.pend ? `Now <b>tap the shape</b> to connect it to${bfShape(BF.F, BF.pend)?.k === "bubble" ? ", or an <b>arrow</b>" : ""}. (Tap the empty board to stop.)` : !BF.F.shapes.some(s => !s.given) ? "Type an idea and press <b>Add box</b>. Drag shapes anywhere. Tap a shape to change it or connect it." : "");
  bfTools();
}
function bfPt(e) { return new DOMPoint(e.clientX, e.clientY).matrixTransform(BF.svg.getScreenCTM().inverse()); }
function bfScreen(x, y) { const p = new DOMPoint(x, y).matrixTransform(BF.svg.getScreenCTM()), r = BF.host.querySelector(".bfwrap").getBoundingClientRect(); return { x: p.x - r.left, y: p.y - r.top }; }
function bfFree() {   // a free spot for a new shape: left of the claim first, the side causes go on (One day: around Earth)
  const taken = BF.F.shapes.map(s => ({ x: s.x, y: s.y, r: Math.max(geom(s).rx, geom(s).ry) }));
  if (BF.F.bg) { for (const d of [90, 0, 270, 180, 45, 315, 225, 135]) { const r = d * Math.PI / 180, x = 500 + 320 * Math.cos(r), y = 290 - 205 * Math.sin(r);
      if (taken.every(t => Math.hypot(t.x - x, t.y - y) > t.r + 80)) return { x: Math.max(110, Math.min(890, x)), y: Math.max(70, Math.min(510, y)) }; }
    return { x: 150 + Math.random() * 700, y: 80 + Math.random() * 420 }; }
  if (!BF.F.shapes.length) return { x: 690, y: 300 };   // the first box (the claim) goes on the right
  for (const y of [300, 180, 430, 95, 510]) for (const x of [250, 120, 400, 520, 860]) if (taken.every(t => Math.hypot(t.x - x, t.y - y) > t.r + 95)) return { x, y };
  return { x: 200 + Math.random() * 300, y: 120 + Math.random() * 380 };
}
function bfAddIdea(t, k) {
  bfPush(); const p = bfFree(), id = bfUid(BF.F); BF.F.shapes.push({ id, k: k || "box", t, x: p.x, y: p.y }); BF.sel = id; BF.pend = null; bfChanged("add " + (k || "box") + ": " + t);
}
function bfTools() {
  const box = $("bfSel"); if (!box) return;
  const sh = BF.sel && bfShape(BF.F, BF.sel), L = BF.sel && !sh && BF.F.links.find(l => l.id === BF.sel);
  if ((!sh && !L) || BF.drag?.moved || BF.editing || BF.pend) { box.hidden = true; return; }
  const b = (lab, on, fn, cls) => `<button class="${cls || ""}${on ? " on" : ""}" data-f="${fn}">${lab}</button>`;
  let html = "", at;
  if (sh) {
    const g = geom(sh); at = bfScreen(sh.x, sh.y - g.ry - 10);
    if (!sh.given) html += b("▭ Box", sh.k === "box", "k:box") + b("◯ Circle", sh.k === "circle", "k:circle") + b("💭 Thought bubble", sh.k === "bubble", "k:bubble") + `<span class="sep"></span>`;
    html += b("→ Connect", false, "connect", "go") + (sh.given ? "" : b("✏️ Edit", false, "edit") + (sh.pic ? b("✕ Picture", false, "unpic") : "") + b("🗑", false, "del", "del"));
  } else {
    const sg = bfSeg(BF.F, L) || [[0, 0], [0, 0]]; at = bfScreen((sg[0][0] + sg[1][0]) / 2, (sg[0][1] + sg[1][1]) / 2 - 16);
    if (L.k !== "dots") html += b("→ Arrow", L.k === "arrow", "l:arrow") + b("— Line", L.k === "line", "l:line") + (L.k === "arrow" ? b("⇄ Flip", false, "flip") : "");
    html += b("🗑", false, "del", "del");
  }
  box.innerHTML = html; box.hidden = false;
  const W = BF.host.querySelector(".bfwrap").clientWidth;
  box.style.left = Math.max(4, Math.min(W - box.offsetWidth - 4, at.x - box.offsetWidth / 2)) + "px"; box.style.top = Math.max(46, at.y - box.offsetHeight) + "px";
  box.querySelectorAll("button").forEach(bt => bt.onpointerdown = e => e.stopPropagation());
  box.querySelectorAll("button").forEach(bt => bt.onclick = e => { e.stopPropagation(); bfDo(bt.dataset.f); });
}
function bfDo(f) {
  const sh = bfShape(BF.F, BF.sel), L = !sh && BF.F.links.find(l => l.id === BF.sel);
  if (f.startsWith("k:")) { bfPush(); sh.k = f.slice(2);   // a bubble's links become its tail; a box's tail from a bubble stays dots
    BF.F.links.forEach(l => { if (l.a === sh.id || l.b === sh.id) { const o = bfShape(BF.F, l.a === sh.id ? l.b : l.a); l.k = !o || sh.k === "bubble" || o.k === "bubble" ? "dots" : l.k === "dots" ? "arrow" : l.k; } });
    return bfChanged("shape: " + sh.k); }
  if (f === "connect") { BF.pend = sh.id; return bfDraw(); }
  if (f === "edit") return bfEdit(sh.id);
  if (f === "unpic") { bfPush(); delete sh.pic; return bfChanged("picture removed"); }
  if (f === "del") { bfPush(); const gone = new Set();
    if (sh) { BF.F.shapes = BF.F.shapes.filter(s => s.id !== sh.id); BF.F.links.forEach(l => { if (l.a === sh.id || l.b === sh.id) gone.add(l.id); }); } else gone.add(L.id);
    BF.F.links.forEach(l => { if (gone.has(l.b)) gone.add(l.id); });   // a bubble's tail on a deleted arrow
    BF.F.links = BF.F.links.filter(l => !gone.has(l.id));
    BF.sel = null; return bfChanged("delete"); }
  if (f.startsWith("l:")) { bfPush(); L.k = f.slice(2); return bfChanged("link: " + L.k); }
  if (f === "flip") { bfPush(); [L.a, L.b] = [L.b, L.a]; return bfChanged("flip"); }
}
function bfConnect(to) {
  const from = BF.pend; BF.pend = null;
  if (!to || to === from) return bfDraw();
  const T = !bfShape(BF.F, to) && BF.F.links.find(l => l.id === to);
  if (T) {   // onto an arrow (or line): only a thought bubble, and not onto a bubble's own tail
    const A = bfShape(BF.F, from);
    if (A.k !== "bubble") { bfDraw(); return bfHint("Only a <b>thought bubble</b> can go on an arrow. Make it a thought bubble first."); }
    if (T.k === "dots" || T.a === from || T.b === from) { bfDraw(); return bfHint("Connect it to an <b>arrow</b> between two other shapes."); }
    if (BF.F.links.some(l => l.a === from && l.b === to)) { bfDraw(); return bfHint("That bubble is already on that arrow."); }
    bfPush(); const id = bfUid(BF.F); BF.F.links.push({ id, a: from, b: to, k: "dots" }); BF.sel = id;
    return bfChanged("connect: " + (A.t || A.k) + " → arrow"); }
  if (BF.F.links.some(l => (l.a === from && l.b === to) || (l.a === to && l.b === from))) { BF.sel = to; bfDraw(); return bfHint("Those two are already connected. Tap the connection to change it."); }
  bfPush(); const A = bfShape(BF.F, from), B = bfShape(BF.F, to), id = bfUid(BF.F);
  BF.F.links.push({ id, a: from, b: to, k: A.k === "bubble" || B.k === "bubble" ? "dots" : "arrow" }); BF.sel = id;
  bfChanged("connect: " + (A.t || A.k) + " → " + (B.t || B.k));
}
function bfDown(e) {
  if (BF.editing) bfCommit();
  if (PT.armed) { e.preventDefault(); const p = PT.armed; PT.armed = null; picDrop(e.clientX, e.clientY, p); picTray(true); return; }
  const g = e.target.closest("[data-s]"), l = e.target.closest("[data-l]");
  if (BF.pend) { e.preventDefault(); return bfConnect(g ? g.dataset.s : l ? l.dataset.l : null); }
  if (!g && !l) { if (BF.sel) { BF.sel = null; bfDraw(); } return; }
  e.preventDefault(); document.activeElement && document.activeElement.blur && document.activeElement !== document.body && document.activeElement.blur();
  if (l && !g) { BF.sel = l.dataset.l; return bfDraw(); }
  const id = g.dataset.s, now = Date.now(), dbl = BF.lastTap && BF.lastTap.id === id && now - BF.lastTap.t < 380;
  BF.lastTap = { id, t: now }; BF.sel = id;
  const sh = bfShape(BF.F, id);
  if (dbl && !sh.given) { BF.lastTap = null; bfDraw(); return bfEdit(id); }
  const p = bfPt(e); BF.drag = { id, ox: p.x - sh.x, oy: p.y - sh.y, sx: e.clientX, sy: e.clientY, moved: false };
  try { $("bfBoard").setPointerCapture(e.pointerId); } catch (er) { } bfDraw();
}
function bfMove(e) {
  const d = BF.drag; if (!d) return;
  if (!d.moved) { if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5) return; d.moved = true; bfPush(); $("bfSel").hidden = true; }
  const sh = bfShape(BF.F, d.id), g = geom(sh), p = bfPt(e);
  sh.x = Math.max(g.rx + 4, Math.min(BW - g.rx - 4, p.x - d.ox)); sh.y = Math.max(g.ry + 4, Math.min(BH - g.ry - 4, p.y - d.oy));
  bfDraw();
}
function bfUp() { const d = BF.drag; BF.drag = null; if (d && d.moved) { BF.lastTap = null; bfChanged(); } else bfTools(); }
function bfEdit(id) {
  const sh = bfShape(BF.F, id), ed = $("bfEd"), sp = bfScreen(sh.x, sh.y), W = BF.host.querySelector(".bfwrap").clientWidth;
  BF.editing = { id, before: sh.t || "" }; ed.value = sh.t || ""; ed.hidden = false; $("bfSel").hidden = true;
  ed.style.width = "260px"; ed.style.left = Math.max(6, Math.min(W - 266, sp.x - 130)) + "px"; ed.style.top = Math.max(50, sp.y - 30) + "px";
  ed.focus(); ed.select();
}
function bfCommit(cancel) {
  const E = BF.editing; if (!E) return; BF.editing = null; const ed = $("bfEd"); ed.hidden = true;
  const sh = bfShape(BF.F, E.id), v = cancel ? E.before : ed.value.trim();
  if (!sh || v === E.before) return bfDraw();
  bfPush(); sh.t = v; bfChanged("edit: " + v);
}
// A finished frame, small and read-only (the class's night frame beside the day; the end screen).
function bfView(part, host, label) {
  const a = S.A[part]; if (!a || !a.bf) return;
  const d = document.createElement("div"); d.className = "bfview";
  if (label) d.innerHTML = `<div class="stamp small">${label}</div>`;
  d.appendChild(bfSvg(a.bf, part, {})); host.appendChild(d);
}
function sampleBoard(part, upto) {   // ?at= testing: a finished frame, or the frame as it is when a make step opens
  const F = bfStart(part), night = part === "night", t = FRAMES[part].at;
  if (part === "circle") {
    F.shapes.push({ id: "b1", k: "box", t: "Sun comes up", x: 500, y: 85 }, { id: "b2", k: "box", t: "Warms up", x: 180, y: 290, pic: { v: "sky", t: 10 } },
      { id: "b3", k: "box", t: "Sun goes down", x: 500, y: 495 }, { id: "b4", k: "box", t: "Cools down", x: 820, y: 290 },
      { id: "b5", k: "bubble", t: "More energy in than out", x: 190, y: 480 });
    F.links.push({ id: "b6", a: "b1", b: "b2", k: "arrow" }, { id: "b7", a: "b2", b: "b3", k: "arrow" }, { id: "b8", a: "b3", b: "b4", k: "arrow" }, { id: "b9", a: "b4", b: "b1", k: "arrow" }, { id: "b10", a: "b5", b: "b2", k: "dots" });
    return F; }
  const R = ["claim", "source", "evidence", "reason", "reason2"], n = upto ? R.indexOf(upto) : R.length, add = (k, ...x) => { if (R.indexOf(k) < n) x.forEach(f => f()); };
  add("claim", () => F.shapes.push({ id: "b1", k: "box", t: night ? "Colder at night" : "Warmer in the day", x: 690, y: 300, role: "claim" }));
  add("source", () => F.shapes.push({ id: "b2", k: "bubble", t: "", x: 760, y: 110, pic: { v: "graph", dot: RIGHT_DOT[part] } }), () => F.links.push({ id: "b3", a: "b2", b: "b1", k: "dots" }));
  add("evidence", () => F.shapes.push({ id: "b4", k: "box", t: night ? "Sun down" : "Sun up", x: 300, y: 300, pic: { v: "sky", t } }), () => F.links.push({ id: "b5", a: "b4", b: "b1", k: "arrow" }));
  add("reason", () => F.shapes.push({ id: "b6", k: "bubble", t: night ? "Earth rotates NYC away from the Sun" : "Earth rotates NYC to face the Sun", x: 250, y: 95 }), () => F.links.push({ id: "b7", a: "b6", b: "b4", k: "dots" }));
  add("reason2", () => F.shapes.push({ id: "b8", k: "bubble", t: night ? "Less energy in than out" : "More energy in than out", x: 500, y: 470 }), () => F.links.push({ id: "b9", a: "b8", b: "b5", k: "dots" }));
  return F;
}
// Round 12 (Adam, 12/11): "students should get a click-through tutorial to introduce them to the BF interface". It runs the first
// time a student (or the teacher's student view) reaches a board step; ❓ on the board runs it again. Wording is Claude's draft.
try { if (localStorage.getItem("cer-wide") === "1") document.body.classList.add("wide"); } catch (e) { }
// Adam, 12/11 12:29: "the tutorial needs to force them to actually do each step, they will not actually read and process all of
// those boxes". Each step waits until the student has done it, on their own board; the practice shapes are taken off at the end
// (the board goes back to how it was). No Skip for students (the teacher's runs have one). Wording is Claude's draft.
const SH = () => (BF && BF.F && BF.F.shapes) || [], LK = () => (BF && BF.F && BF.F.links) || [];
const TOUR = [
  { q: ".bftools", t: "<b>Type any word</b> in the box up here (try your name), then press <b>Add box</b>.", ok: c => SH().length > c.n },
  { q: "#bfBoard", t: "<b>Drag</b> your box to a new spot on the board.", ok: c => SH().some(x => c.pos[x.id] && Math.hypot(x.x - c.pos[x.id][0], x.y - c.pos[x.id][1]) > 20) },
  { q: ".bftools", t: "Type another word and press <b>Add box</b> again. Now you have two boxes.", ok: c => SH().filter(x => x.k !== "bubble").length > c.boxes },
  { q: "#bfBoard", t: "Make an <b>arrow</b>: tap one box, press <b>→ Connect</b>, then tap the other box.", ok: c => LK().filter(l => l.k === "arrow").length > c.arrows },
  { q: ".bftools", t: "Type another word and press <b>💭 Add bubble</b>. That makes a <b>thought bubble</b>.", ok: c => SH().filter(x => x.k === "bubble").length > c.bubbles },
  { q: "#bfBoard", t: "Connect your bubble: tap the bubble, press <b>→ Connect</b>, then tap a box <b>or the arrow</b>.", ok: c => LK().filter(l => l.k === "dots").length > c.dots },
  { q: "#pics", t: "<b>Drag a picture</b> from up here onto one of your boxes. (Or tap a picture, then tap a box.)", ok: c => SH().filter(x => x.pic).length > c.pics, need: () => { const e = $("pics"); return e && !e.hidden && e.offsetParent; } },
  { q: "#bfUndo", t: "Press <b>↶</b> to undo your last change.", ok: c => BF && BF.undo.length < c.undo },
  { q: "#bfBoard", t: "That's how the board works. <b>⤢ Bigger</b> makes the board bigger; <b>❓</b> runs this practice again.<br>Your practice shapes come off now.", end: true }];
function bfTour(force) {
  if (!BF || !$("bfBoard") || (!force && S.bfTour)) return;
  if ($("tourCard")) return;
  S.bfTour = Date.now(); save(); log({ step: S.step, kind: "tour", ok: null, val: force ? "again" : "first" });
  document.body.classList.remove("wide"); popSims(false);
  const part = BF.part, keep = JSON.stringify(S.A[part].bf || { shapes: [], links: [] }), steps = TOUR.filter(x => !x.need || x.need());
  const hole = document.createElement("div"), card = document.createElement("div"); hole.id = "tourHole"; card.id = "tourCard";
  document.body.append(hole, card); document.body.classList.add("touring");
  let i = 0, snap = null, timer = 0, t0 = Date.now();
  const count = () => ({ n: SH().length, boxes: SH().filter(x => x.k !== "bubble").length, bubbles: SH().filter(x => x.k === "bubble").length,
    arrows: LK().filter(l => l.k === "arrow").length, dots: LK().filter(l => l.k === "dots").length, pics: SH().filter(x => x.pic).length,
    undo: BF ? BF.undo.length : 0, pos: Object.fromEntries(SH().map(x => [x.id, [x.x, x.y]])) });
  const end = () => { clearInterval(timer); hole.remove(); card.remove(); document.body.classList.remove("touring");
    if (BF && BF.part === part) { BF.F = S.A[part].bf = JSON.parse(keep); BF.undo = []; BF.sel = BF.pend = null; bfChanged(); } else { S.A[part].bf = JSON.parse(keep); save(); }
    log({ step: S.step, kind: "tour-end", ok: i >= steps.length - 1, val: Math.round((Date.now() - t0) / 1000) + "s, step " + (i + 1) }); };
  const place = () => {
    const st = steps[i], e = document.querySelector(st.q); if (!e) return;
    const r = e.getBoundingClientRect(), pad = 6, w = $("work").getBoundingClientRect();
    Object.assign(hole.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + 2 * pad + "px", height: r.height + 2 * pad + "px" });
    card.style.left = w.left + 10 + "px"; card.style.width = Math.max(260, w.width - 20) + "px"; card.style.top = ""; card.style.bottom = "16px";
  };
  function show() {
    const st = steps[i]; snap = count();
    const btn = st.end ? `<button class="btn" id="tourNext">Got it ✓</button>` : (TEACH ? `<button class="btn soft" id="tourSkip">Skip (teacher)</button>` : "");
    card.innerHTML = `<div class="tn">Practice the board · ${i + 1} of ${steps.length}</div><div>${st.t}</div>${btn ? `<div class="row">${btn}</div>` : ""}`;
    if ($("tourNext")) $("tourNext").onclick = end; if ($("tourSkip")) $("tourSkip").onclick = end;
    place();
  }
  timer = setInterval(() => { if (!document.body.contains(card)) return clearInterval(timer);
    place(); const st = steps[i]; if (st.end || !BF) return;
    if (st.ok(snap)) { log({ step: S.step, kind: "tour-step", ok: true, val: i + 1 }); card.classList.add("did"); setTimeout(() => card.classList.remove("did"), 500); i++; show(); } }, 250);
  show();
}
// The step-by-step guide for a make step: one action at a time, highlighted, each waiting until it's done (state-based, so after a
// miss it starts at the first thing still missing). Waits while the board tour is up. Wording is Claude's draft.
const inpVal = () => ($("bfNew") && $("bfNew").value.trim()) || "";
const mmOk = (r, F) => !makeMissing(r, F).length;
const txtBoxes = F => F.shapes.filter(s => s.k !== "bubble" && !s.given && s.role !== "claim" && String(s.t || "").trim());
const txtBubs = F => F.shapes.filter(s => s.k === "bubble" && String(s.t || "").trim());
const isGraph = s => s.pic && picOf(s.pic).v === "graph" && s.role !== "claim";
const own = () => REBUILD() ? " (Your class's frame is on the left.)" : "";
const GUIDES = {
  // typing and its button are one step (Adam, 12/11 12:42: "You jump to add box way too fast, I only got 'col'")
  claim: [{ q: ["#bfNew", "#bfAdd"], t: () => "Type the <b>claim</b> here, in your own words. Then press <b>Add box</b>." + own(), done: F => mmOk("claim", F) }],
  source: [{ q: "#pics", t: () => "Drag the <b>Graph</b> picture onto the board, near your claim. (Or tap it, then tap the board.)", done: F => F.shapes.some(isGraph) || mmOk("source", F) },
    { q: "#bfBoard", t: () => "<b>Tap</b> the graph picture on your board, then press <b>💭 Thought bubble</b>.", done: F => F.shapes.some(s => isGraph(s) && s.k === "bubble") || mmOk("source", F) },
    { q: "#bfBoard", t: () => "Tap the graph bubble, press <b>→ Connect</b>, then <b>tap your claim</b>.", done: F => mmOk("source", F) }],
  evidence: [{ q: ["#bfNew", "#bfAdd"], t: () => "Type the <b>evidence</b> here, in your own words: what is the Sun doing? Then press <b>Add box</b>." + own(), done: F => txtBoxes(F).length || mmOk("evidence", F) },
    { q: "#bfBoard", t: () => "Make an <b>arrow</b> into the claim: tap your new box, press <b>→ Connect</b>, then tap the <b>claim</b>.", done: F => mmOk("evidence", F) }],
  reason: [{ q: ["#bfNew", "#bfAddB"], t: () => "Type the <b>reasoning</b> here, in your own words: why is the Sun where it is? Then press <b>💭 Add bubble</b>: reasoning goes in a thought bubble." + own(), done: F => txtBubs(F).length || mmOk("reason", F) },
    { q: "#bfBoard", t: () => "Connect it to your <b>evidence</b>: tap the bubble, press <b>→ Connect</b>, then tap your <b>evidence box</b>.", done: F => mmOk("reason", F) }],
  reason2: [{ q: ["#bfNew", "#bfAddB"], t: () => "Type the <b>energy</b> reasoning here, in your own words. Then press <b>💭 Add bubble</b>." + own(), done: F => txtBubs(F).length > 1 || mmOk("reason2", F) },
    { q: "#bfBoard", t: () => "This one explains the <b>arrow</b>: tap the bubble, press <b>→ Connect</b>, then tap the <b>arrow</b> from your evidence to the claim.", done: F => mmOk("reason2", F) }]
};
// Adam, 12/11 12:52: "There's also nothing encouraging using any of the icons except for the graph" → a picture step in each guide.
const evBoxes = F => { const c = claimOf(F); return c ? evOf(F, c) : []; };
const realPic = x => x && x.pic && picOf(x.pic).v !== "graph";
const picGuide = (name, where, done) => ({ q: ["#pics", "#bfBoard"], t: () => `Drag the <b>${name}</b> picture (top left) onto ${where}: it shows how we know.`, done });
GUIDES.evidence.push(picGuide("Sun Tracker", "your <b>evidence</b> box", F => evBoxes(F).some(realPic)));
GUIDES.reason.push(picGuide("Earth from space", "your <b>rotation</b> bubble", F => evBoxes(F).some(e => bubOn(F, e.id).some(realPic))));
GUIDES.reason2.push(picGuide("Energy", "your <b>energy</b> bubble", F => { const c = claimOf(F); return evBoxes(F).some(e => F.links.some(L => L.a === e.id && c && L.b === c.id && onLink(F, L.id).some(realPic))); }));
let GD = null;
function guideEnd() { if (!GD) return; clearInterval(GD.timer); GD.hole.remove(); GD.card.remove(); GD = null; }
function guideMake(st) {
  guideEnd(); if (!BF || !GUIDES[st.role]) return;
  const steps = GUIDES[st.role].concat([{ q: "#mkNext", t: () => "It's on your frame. Press <b>Next →</b>.", done: () => false }]);
  const hole = document.createElement("div"), card = document.createElement("div"); hole.className = "gdHole"; card.className = "gdCard";
  document.body.append(hole, card); GD = { hole, card, i: -1, ids: new Set(BF.F.shapes.map(s => s.id)) };
  // Adam 12/11 13:10: "if they type something and hit enter when they're going for a thought bubble, follow them to the box they made
  // and have them change it to a bubble." Any idea added this step as the wrong kind (a box for reasoning, a bubble for the claim or evidence).
  const want = { claim: "box", evidence: "box", reason: "bubble", reason2: "bubble" }[st.role];
  const tick = () => {
    if (!GD || !document.body.contains(card)) return;
    const tour = !!$("tourCard"); hole.style.display = card.style.display = tour ? "none" : ""; if (tour || !BF) return;
    const stray = want && BF.F.shapes.find(s => !GD.ids.has(s.id) && !s.pic && String(s.t || "").trim() && (want === "bubble" ? s.k !== "bubble" : s.k === "bubble"));
    let i = 0; while (i < steps.length - 1 && steps[i].done(BF.F)) i++;
    const on = stray && BF.sel === stray.id, kb = want === "bubble" ? "k:bubble" : "k:box";   // just added, it's already selected: point at the button
    const cur = stray ? { q: on ? [`#bfBoard [data-s="${stray.id}"]`, `#bfSel [data-f="${kb}"]`] : `#bfBoard [data-s="${stray.id}"]`, t: () => (want === "bubble"
      ? `That made a <b>box</b>. ${st.role === "reason2" ? "The energy" : "Reasoning"} goes in a <b>thought bubble</b>: `
      : `That made a <b>thought bubble</b>. The ${st.role === "claim" ? "claim" : "evidence"} goes in a <b>box</b>: `) +
      (on ? "" : "<b>tap it</b>, then ") + `press <b>${want === "bubble" ? "💭 Thought bubble" : "▭ Box"}</b>${on ? " above it" : ""}.` } : steps[i];
    if (stray) i = "fix" + stray.id + on;
    if (i !== GD.i) { if (stray) log({ step: S.step, kind: "guide-fix", ok: false, val: st.role + " " + stray.k }); if (GD.i >= 0 && i > GD.i) { card.classList.add("did"); setTimeout(() => card.classList.remove("did"), 400); log({ step: S.step, kind: "guide-step", ok: true, val: st.role + " " + i }); }
      GD.i = i; card.innerHTML = stray ? `<div class="tn">Fix it</div><div>${cur.t()}</div>` : `<div class="tn">Step ${i + 1} of ${steps.length}</div><div>${cur.t()}</div>`; }
    const els = [].concat(cur.q).map(q => document.querySelector(q)).filter(e => e && (e.offsetParent || (e instanceof SVGElement && e.getBoundingClientRect().width))); if (!els.length) { hole.style.display = "none"; return; }
    const rs = els.map(e => e.getBoundingClientRect()), r = { left: Math.min(...rs.map(x => x.left)), top: Math.min(...rs.map(x => x.top)), right: Math.max(...rs.map(x => x.right)), bottom: Math.max(...rs.map(x => x.bottom)) };
    r.width = r.right - r.left; r.height = r.bottom - r.top; const pad = 6, w = $("work").getBoundingClientRect();
    Object.assign(hole.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + 2 * pad + "px", height: r.height + 2 * pad + "px" });
    card.style.left = w.left + 10 + "px"; card.style.width = Math.max(260, w.width - 20) + "px"; card.style.bottom = "16px";
  };
  GD.timer = setInterval(tick, 250); tick();
}
// Round 12 (Adam, 12/11): "once we confirm that the sim is loading properly now, anyone in blue should get a message that the blocked
// part got fixed (everyone was in class), and that they should work through the self-paced CER." Off until the sims are seen loading.
// On: a Blue student who hasn't finished their own Night goes to the self path (See one day, then Night and Day, every step), once.
const FIXED = { Blue: false };
function fixNote() {
  if (!GATE || !FIXED[SEC] || S.fixed) return; S.fixed = Date.now();
  const own = S.A.night && !S.A.night.cls && S.A.night.boardDone;
  if (!own) { S.mode = "self"; ["night", "day"].forEach(p => { if (S.A[p] && S.A[p].cls) delete S.A[p]; if (!(S.A[p] && S.A[p].boardDone)) delete S.done[p]; }); delete S.done.open; S.part = "open"; S.step = 0; }
  banner = "Good news: the part of this page that was blocked in class is fixed. " + (own ? "Keep going where you left off." : "Work through CER 1 on your own, step by step: See one day, then your night and day frames.");
  log({ step: 0, kind: "fixed", ok: true, val: own ? "kept" : "self" }); save();
}
// The board panel (Round 10): up from the first step of Night, Day and One day.
function boardPane(part) {
  const F = FRAMES[part], fr = $("frame");
  fr.innerHTML = `<div class="bfhead"><h2>${F.title}</h2><span class="q">${F.q}</span></div><div id="bfHost"></div>`;
  bfOpen(part, $("bfHost"));
}
// The picture tray (Adam, 12/10: "I want to be able to drag images from the sims into idea boxes in the BF"): a snapshot of each
// view at the sims' current time. Dropped on a shape, the picture goes inside it above the words; on empty board, a new box.
const PT = { t: null, drag: null, armed: null, sig: "" };
function tbarSync() {   // the page's own time slider (12/11), shown with the tray while the Sun Tracker is up
  const b = $("tbar"); b.hidden = !VIS.trk || trk.min == null; if (b.hidden) return;
  if (document.activeElement !== $("tR")) $("tR").value = trk.min < 1080 ? trk.min + 1440 : trk.min; $("tClk").textContent = clock((trk.min / 60) % 24);
}
function picTime() { if (VIS.trk && trk.min != null) return Math.round(((trk.min / 60) % 24) * 12) / 12; if (VIS.globe && glb.t != null) return glb.t; return null; }
function picTray(force) {
  const host = $("pics"), f = FRAMES[S.part]; if (!host) return;
  if (!f || !f.board || !BF || !["make", "board"].includes((f.steps[S.step] || {}).t)) { host.hidden = true; $("tbar").hidden = true; PT.t = null; PT.armed = null; return; }
  tbarSync();
  if (PT.drag) return;
  const a = S.A[S.part] || {}, tgt = REBUILD() && !a.sims, t = tgt ? T() : picTime(), list = [{ v: "graph", dot: t != null ? DATA[Math.round(t) % 24] : a.dot || null }];   // the circle follows the time, like the other three (Adam, 12/11)
  if (t != null) { if (VIS.trk || tgt) list.push({ v: "sky", t }, { v: "energy", t }); list.push({ v: "globe", t }); }   // the rebuild: pictures at the class's time
  const sig = JSON.stringify(list) + S.part + S.step + (PT.armed ? PT.armed.v : "");
  if (!force && sig === PT.sig && !host.hidden && host.childElementCount) return;
  PT.t = t; PT.sig = sig; if (PT.armed) PT.armed = list.find(x => x.v === PT.armed.v) || null;
  host.innerHTML = `<span class="lbl">Drag a picture to your frame →</span>`;
  list.forEach(p => { const d = document.createElement("div"); d.className = "ptile" + (PT.armed && PT.armed.v === p.v ? " armed" : ""); d.title = picCap(p); d.appendChild(thumbFor(p, S.part));
    d.insertAdjacentHTML("beforeend", `<span>${esc(picCap(p))}</span>`); d.addEventListener("pointerdown", e => picDown(e, p, d)); host.appendChild(d); });
  host.hidden = false;
}
function picHit(x, y) {   // where a dragged picture is over the board: the point, and the shape under it (if any)
  if (!BF || !BF.svg || !BF.svg.isConnected) return null; const r = BF.svg.getBoundingClientRect();
  if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
  const e = document.elementFromPoint(x, y), g = e && e.closest && e.closest("#bfBoard [data-s]");
  return { pt: new DOMPoint(x, y).matrixTransform(BF.svg.getScreenCTM().inverse()), id: g ? g.dataset.s : null };
}
function picOver(x, y) {
  const h = x == null ? null : picHit(x, y), bd = $("bfBoard"); if (!bd) return;
  bd.classList.toggle("drop", !!h); bd.querySelectorAll(".droptarget").forEach(g => g.classList.remove("droptarget"));
  if (h && h.id) { const g = bd.querySelector(`[data-s="${h.id}"]`); if (g) g.classList.add("droptarget"); }
}
function picEnd() {   // clear any drag or pick in progress
  const d = PT.drag; PT.drag = null; if (d) { d.off(); d.gh.remove(); }
  document.body.classList.remove("picdrag"); picOver();
}
function picDown(e, p, tile) {
  if (busy || !BF) return; e.preventDefault(); picEnd();
  const gh = document.createElement("div"); gh.className = "picghost"; gh.appendChild(thumbFor(p, S.part)); gh.style.display = "none"; document.body.appendChild(gh);
  const mv = ev => { const d = PT.drag; if (!d) return; if (!d.moved && Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > 6) { d.moved = true; gh.style.display = ""; document.body.classList.add("picdrag"); }
    if (d.moved) { gh.style.left = ev.clientX + "px"; gh.style.top = ev.clientY + "px"; picOver(ev.clientX, ev.clientY); } };
  const up = ev => { const d = PT.drag; if (!d) return; picEnd();
    if (ev.type !== "pointerup") return;
    if (d.moved) { picDrop(ev.clientX, ev.clientY, p); PT.armed = null; }
    else { PT.armed = PT.armed && PT.armed.v === p.v ? null : p; bfHint(PT.armed ? `Now <b>tap a shape</b> on your frame to put the ${esc(PICNAME[p.v])} picture in it, or tap empty space for a new box.` : ""); }
    picTray(true); };
  const key = ev => { if (ev.key === "Escape") { picEnd(); PT.armed = null; picTray(true); } };
  addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up); addEventListener("keydown", key);
  PT.drag = { p, gh, sx: e.clientX, sy: e.clientY, moved: false, off: () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("keydown", key); } };
  try { tile.setPointerCapture(e.pointerId); } catch (er) { }
}
function picDrop(x, y, p) {
  const h = picHit(x, y); if (!h) return;
  const pic = Object.assign({}, p);
  if (h.id) { const sh = bfShape(BF.F, h.id); if (!sh) return; bfPush(); sh.pic = pic; BF.sel = sh.id; return bfChanged("picture: " + p.v + " → " + (sh.t || sh.k)); }
  bfPush(); const id = bfUid(BF.F), sh = { id, k: "box", t: "", x: h.pt.x, y: h.pt.y, pic }, g = geom(sh);
  sh.x = Math.max(g.rx + 4, Math.min(BW - g.rx - 4, sh.x)); sh.y = Math.max(g.ry + 4, Math.min(BH - g.ry - 4, sh.y));
  BF.F.shapes.push(sh); BF.sel = id; bfChanged("picture: " + p.v + " (new box)");
}

// ---------- the frame (causes left, claim middle, effects right; one idea per box, each with its own arrow) ----------
// Built box by box (Adam, 12/6 12:04): only boxes already placed show; no empty slots, so a side never "fills up".
function boxHtml(b, key, isNew) {
  // a new box is grey until it's placed; its colour (and CLAIM tag) comes after the decision (Adam, 12/6 12:54)
  return `<div class="box ${isNew ? "N new" : b.k}" data-k="${key}">${b.cloud ? `<span class="cloud">${b.cloud}</span>` : ""}${b.k === "C" && !isNew ? `<span class="claimtag">CLAIM</span>` : ""}${b.th ? `<span class="th"></span>` : ""}<span>${b.t}</span></div>`;
}
function drawFrame(part, pending, target) {
  const fr = target || $("frame"), B = boxesOf(part), a = S.A[part] || { placed: {} }, P = a.placed || {};
  const ORD = ["R1", "R2", "C", "E2", "E1"];   // each piece of evidence sits across from its reason (Sun down ↔ rotation, temp ↔ energy)
  const col = pre => Object.keys(B).filter(k => k[0] === pre && P[k]).sort((x, y) => ORD.indexOf(x) - ORD.indexOf(y)).map(k => boxHtml(B[k], k, false)).join("");
  fr.innerHTML = `<h2>${(FRAMES[part] || FRAMES.night).title}</h2><p class="q">${(FRAMES[part] || FRAMES.night).q}</p>
    <div class="bf${pending && pstage === "tap" ? " placing" : ""}"><div class="col" data-col="R"><div class="head c">CAUSES (reasoning)</div>${col("R")}</div>
    <div class="col" data-col="C">${col("C")}</div>
    <div class="col" data-col="E"><div class="head e">EFFECTS (evidence)</div>${col("E")}</div>
    <svg id="arrows"></svg></div>` + (pending ? `<div class="strip"><div id="tray"><span class="lbl">New box:</span>${boxHtml(B[pending], "new", true)}</div><div id="fcard"></div><div id="fctl"></div></div>` : "");
  fr.querySelectorAll(".box").forEach(bx => { const k = bx.dataset.k, b = k === "new" ? B[pending] : B[k], th = bx.querySelector(".th"); if (b && th && b.th) th.appendChild(b.th()); });
  if (pending) fr.querySelectorAll(".bf .col").forEach(c => c.onclick = () => placeTap(c.dataset.col));
  requestAnimationFrame(() => arrows(fr));
}
function arrows(fr) {   // an arrow from each reason to the claim, and from the claim to each piece of evidence, once the claim is in
  const svg = fr.querySelector("#arrows"); if (!svg) return; const bfEl = fr.querySelector(".bf"); if (!bfEl) return; const bf = bfEl.getBoundingClientRect();
  svg.innerHTML = `<defs><marker id="ah" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="8" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#333"/></marker></defs>`;
  const cEl = fr.querySelector('.bf [data-k="C"]'); if (!cEl) return; const c = cEl.getBoundingClientRect();
  const mid = (r, side) => ({ x: (side === "r" ? r.right : r.left) - bf.left, y: r.top + r.height / 2 - bf.top });
  fr.querySelectorAll('.bf [data-k^="R"], .bf [data-k^="E"]').forEach(b => {
    const r = b.getBoundingClientRect(), L = b.dataset.k[0] === "R";
    const p = L ? mid(r, "r") : mid(c, "r"), q = L ? mid(c, "l") : mid(r, "l");
    el("line", { x1: p.x + 3, y1: p.y, x2: q.x - 9, y2: q.y, stroke: "#333", "stroke-width": 2.5, "marker-end": "url(#ah)" }, svg);
  });
}
$("home").onclick = () => { if (ONLINE && CTX.url) window.open(CTX.url, "_top"); };
// Back (Adam, 12/6): the previous step opens again and its answer is cleared, so the student redoes it. Boxes made at or
// after that step come out of the frame. From the first step of a part it goes to the last step of the one before.
function undoFrom(part, k) {
  const a = S.A[part] || (S.A[part] = {}); a.placed = a.placed || {}; a.got = a.got || {};
  let lvlBack = false;   // going back to a sentence restores the scaffold level it started at
  FRAMES[part].steps.slice(k).forEach(st => {
    if (st.t === "wr") { if (!lvlBack && a.lvAt && a.lvAt[st.k] != null) { a.lvl = a.lvAt[st.k]; lvlBack = true; }
      if (a.lvAt) delete a.lvAt[st.k]; if (a.mx) delete a.mx[st.k]; if (a.stum) delete a.stum[st.k]; }
    if (st.t === "tap") delete a.dot;
    if (st.t === "go") delete a.t;
    if (st.t === "whole") delete a.whatif;
    if (st.t === "cyc" || st.t === "cnext") a.ev = Math.min(a.ev || 0, st.n);
    if (st.t === "cdet" && a.det) delete a.det[st.ev];
    if (st.t === "cwhole") delete a.loop;
    if (st.t === "wr" && a.s) delete a.s[st.k];   // the draft stays, so going back doesn't lose their words
    if (st.t === "wall") delete a.final;
    if (st.t === "tclk" && a.tt) delete a.tt[st.k];
    if (st.t === "tsame" && a.same) delete a.same[st.k];
    if (st.t === "cmid") delete a.mid;
    if (st.t === "cside") delete a.side;
    if (st.t === "board") delete a.boardDone;   // the frame itself stays, so going back doesn't lose it (the make steps too)
    if (st.keep) delete a[st.keep];
    if (st.t === "place") delete a.placed[st.box];
    else if (st.box) delete a.got[st.box];
  });
}
$("back").onclick = () => {
  if (busy) return;
  const keys = PARTS.map(p => p[0]); let part = S.part, k = S.step - 1;
  while (FRAMES[part] && k >= 0 && !stepOk(part, k)) k--;   // a rebuild skips the questions going back too
  if (!FRAMES[part] || k < 0) { const i = (part === "end" ? keys.indexOf("day") + 1 : keys.indexOf(part)) - 1; if (i < 0) return; part = keys[i];
    if (CLASSED() && CLASS_PARTS.includes(part)) return;   // the class built these together
    k = FRAMES[part].steps.length - 1; delete S.done[part]; }
  undoFrom(part, k); log({ step: k, kind: "back", ok: true, val: part + "." + k }); go(part, k);
};
window.addEventListener("resize", () => { arrows($("frame")); cmpLines($("frame")); });
window.CER_TEST = { heatAt, S: () => S, trk: () => trk, CARDS, FRAMES, pstage: () => pstage, BF: () => BF, bfMissing, cycMissing, makeMissing, bfDo, bfConnect, bfAddIdea, bfDraw, picDrop, picHit, sampleBoard, render, go };
$("tR").oninput = () => { const v = +$("tR").value; $("tClk").textContent = clock((v / 60) % 24); if (trk.ready) $("trk").contentWindow.postMessage({ setMin: v }, "*"); };   // the page's slider drives the Sun Tracker (12/11)
function popSims(on) { document.body.classList.toggle("pop", !!on); $("popB").textContent = on ? "✕ Close" : "⤢ Bigger"; if (on) log({ step: S.step, kind: "pop", ok: null, val: 1 }); }
$("popB").onclick = () => popSims(!document.body.classList.contains("pop"));
addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("pop")) popSims(false); });
$("who").onclick = () => { if (TEACH) { DEMO = false; SEC = ""; KEY = KEY0; render(); } };
applyAt();
render();
if (ONLINE || GATE) loadCer(render);
})();

