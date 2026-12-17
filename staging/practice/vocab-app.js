/* Built from vocab-practice.html by build-app.py. Do not edit; edit the vault file and publish. */
/* Vocab symbols: one small picture per word, drawn to the Act II symbol kit (ACT2-VISUAL-KEY § Symbols v1):
   same shapes and colors, shape carries the meaning (each must still read in grayscale), no word text inside.
   Keyed by word id (the bank heading, slugged). Used by vocab-practice.html on the word card (Frayer picture box),
   beside some questions, and in My words. Claude's drawing, 2026-11-29; the thermometer (temperature) and the
   shaded half (hemisphere) are new, not in the kit. */
window.VOCAB_SYMBOLS = (function () {
  var C = { sun: "#FFC20E", sunEdge: "#C99700", light: "#F28C28", earth: "#3B82C4", earthEdge: "#1F4F80",
    axis: "#444", nyc: "#C2185B", red: "#D7263D", rot: "#7B3FA0", orbit: "#2E9E5B", pale: "#FDE3C8",
    ground: "#7A5230", dome: "#E0A800", ink: "#222" };
  var R2 = Math.PI / 180;
  function f(n) { return (Math.round(n * 10) / 10).toString(); }
  function svg(b) { return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + b + "</svg>"; }
  function pt(cx, cy, r, a) { return f(cx + r * Math.cos(a)) + "," + f(cy + r * Math.sin(a)); }

  function arrow(x1, y1, x2, y2, col, w, head) {
    w = w || 4; head = head || 11;
    var a = Math.atan2(y2 - y1, x2 - x1), bx = x2 - head * 0.8 * Math.cos(a), by = y2 - head * 0.8 * Math.sin(a);
    return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(bx) + '" y2="' + f(by) + '" stroke="' + col +
      '" stroke-width="' + w + '" stroke-linecap="round"/><polygon points="' + f(x2) + "," + f(y2) + " " +
      pt(x2, y2, head, a + Math.PI - 0.45) + " " + pt(x2, y2, head, a + Math.PI + 0.45) + '" fill="' + col + '"/>';
  }
  // heat out: a wavy red arrow going straight up from (x, y1) to its tip at y2
  function wavy(x, y1, y2, col) {
    col = col || C.red;
    var n = 4, top = y2 + 10, h = (y1 - top) / n, d = "M" + f(x) + "," + f(y1);
    for (var i = 0; i < n; i++) d += " Q" + f(x + (i % 2 ? -7 : 7)) + "," + f(y1 - h * i - h / 2) + " " + f(x) + "," + f(y1 - h * (i + 1));
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="4" stroke-linecap="round"/>' +
      '<polygon points="' + f(x) + "," + f(y2) + " " + f(x - 7) + "," + f(top + 1) + " " + f(x + 7) + "," + f(top + 1) + '" fill="' + col + '"/>';
  }
  function sun(cx, cy, r) {
    var s = "";
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      s += '<polygon points="' + pt(cx, cy, r + 8, a) + " " + pt(cx, cy, r + 1, a - 0.24) + " " + pt(cx, cy, r + 1, a + 0.24) +
        '" fill="' + C.sun + '" stroke="' + C.sunEdge + '" stroke-width="1"/>';
    }
    return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + C.sun + '" stroke="' + C.sunEdge + '" stroke-width="2"/>';
  }
  function star(x, y, r, col) {
    var p = [];
    for (var i = 0; i < 10; i++) p.push(pt(x, y, i % 2 ? r * 0.45 : r, -Math.PI / 2 + i * Math.PI / 5));
    return '<polygon points="' + p.join(" ") + '" fill="' + (col || C.nyc) + '" stroke="#fff" stroke-width="1.2"/>';
  }
  function disc(cx, cy, r, fill) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (fill || C.earth) + '" stroke="' + C.earthEdge + '" stroke-width="2.5"/>';
  }
  // a line on the globe, seen from a camera `el` degrees above the equator; only the near side is drawn
  function onGlobe(cx, cy, r, el, pts, style) {
    var e = el * R2, d = "", pen = false;
    pts.forEach(function (p) {
      var lam = p[0] * R2, phi = p[1] * R2, X = r * Math.cos(phi) * Math.sin(lam), Y = r * Math.sin(phi), Z = r * Math.cos(phi) * Math.cos(lam);
      var y2 = Y * Math.cos(e) - Z * Math.sin(e), z2 = Y * Math.sin(e) + Z * Math.cos(e);
      if (z2 < r * 0.15) { pen = false; return; } // stop short of the edge so thick lines stay inside the globe
      d += (pen ? " L" : " M") + f(cx + X) + "," + f(cy - y2); pen = true;
    });
    return '<path d="' + d + '" fill="none" ' + style + "/>";
  }
  function lat(cx, cy, r, el, phi, style) {
    var p = []; for (var l = -180; l <= 180; l += 6) p.push([l, phi]); return onGlobe(cx, cy, r, el, p, style);
  }
  function lon(cx, cy, r, el, lam, style) {
    var p = []; for (var ph = -90; ph <= 90; ph += 5) p.push([lam, ph]); return onGlobe(cx, cy, r, el, p, style);
  }
  var THIN = 'stroke="#fff" stroke-opacity="0.75" stroke-width="1.6"', BOLD = 'stroke="#fff" stroke-width="4" stroke-linecap="round"';
  function axisLine(x1, y1, x2, y2, w) {
    return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + C.axis +
      '" stroke-width="' + (w || 3) + '" stroke-dasharray="7 4" stroke-linecap="round"/>';
  }
  function letter(x, y, t, col, size) {
    return '<text x="' + f(x) + '" y="' + f(y) + '" font-family="Lexend, Arial, sans-serif" font-weight="700" font-size="' + (size || 13) +
      '" text-anchor="middle" dominant-baseline="central" fill="' + (col || C.ink) + '">' + t + "</text>";
  }
  function ground(y, h) { return '<rect x="4" y="' + y + '" width="112" height="' + h + '" rx="3" fill="' + C.ground + '"/>'; }
  function pole(x, y, on) {
    return on ? '<circle cx="' + x + '" cy="' + y + '" r="11" fill="none" stroke="' + C.ink + '" stroke-width="2.5"/><circle cx="' + x + '" cy="' + y + '" r="6" fill="' + C.ink + '" stroke="#fff" stroke-width="1.5"/>'
      : '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#fff" stroke="#999" stroke-width="1.5"/>';
  }
  function squares(n, x0, y, s, fillFn) {
    var o = "";
    for (var i = 0; i < n; i++) o += '<rect x="' + (x0 + i * s) + '" y="' + y + '" width="' + s + '" height="' + s + '" fill="' + (fillFn(i) || "#fff") + '" stroke="#777" stroke-width="1.5"/>';
    return o;
  }

  var S = {};
  S.energy = svg(sun(24, 24, 12) +
    arrow(38, 36, 66, 82, C.light) + arrow(26, 48, 50, 82, C.light) + arrow(50, 26, 82, 82, C.light) +
    ground(86, 26) + wavy(98, 84, 28));
  S.absorb = svg(ground(66, 46) +
    '<ellipse cx="60" cy="84" rx="26" ry="11" fill="' + C.light + '" fill-opacity="0.55"/>' +
    arrow(60, 8, 60, 86, C.light, 7, 18));
  S.release = svg(ground(78, 34) +
    '<ellipse cx="60" cy="90" rx="40" ry="9" fill="' + C.red + '" fill-opacity="0.35"/>' +
    wavy(38, 82, 14) + wavy(60, 82, 8) + wavy(82, 82, 14));
  S.temperature = svg(
    '<rect x="48" y="8" width="24" height="82" rx="12" fill="#fff" stroke="' + C.axis + '" stroke-width="3"/>' +
    '<circle cx="60" cy="96" r="17" fill="#fff" stroke="' + C.axis + '" stroke-width="3"/>' +
    '<rect x="51" y="12" width="18" height="80" rx="9" fill="#fff"/>' +
    '<rect x="55" y="40" width="10" height="56" rx="5" fill="' + C.red + '"/><circle cx="60" cy="96" r="11" fill="' + C.red + '"/>' +
    [20, 32, 44, 56, 68].map(function (y, i) { return '<line x1="76" y1="' + y + '" x2="' + (i % 2 ? 84 : 90) + '" y2="' + y + '" stroke="' + C.axis + '" stroke-width="2.5"/>'; }).join(""));
  S.rotation = svg(disc(60, 78, 34) + axisLine(60, 18, 60, 118) +
    '<ellipse cx="60" cy="30" rx="26" ry="8" fill="none" stroke="' + C.rot + '" stroke-width="4"/>' +
    arrow(52, 38, 75, 36.5, C.rot, 0.1, 12) + letter(60, 8, "N"));
  S.revolution = svg('<circle cx="60" cy="60" r="44" fill="none" stroke="' + C.orbit + '" stroke-width="3.5"/>' +
    arrow(66, 16.4, 54, 16.4, C.orbit, 0.1, 12) + arrow(54, 103.6, 66, 103.6, C.orbit, 0.1, 12) +
    sun(60, 60, 13) + disc(104, 60, 9));
  S.axis = svg(disc(60, 62, 38) + lat(60, 62, 38, 0, 0, THIN) + axisLine(60, 14, 60, 112, 4) + letter(60, 6, "N"));
  S.tilt = svg(disc(60, 64, 36) +
    '<line x1="60" y1="14" x2="60" y2="114" stroke="#9aa5b1" stroke-width="2" stroke-dasharray="3 4"/>' +
    axisLine(60 - 50 * Math.sin(23.5 * R2), 64 + 50 * Math.cos(23.5 * R2), 60 + 50 * Math.sin(23.5 * R2), 64 - 50 * Math.cos(23.5 * R2), 4) +
    '<path d="M60,34 A30,30 0 0 1 ' + f(60 + 30 * Math.sin(23.5 * R2)) + "," + f(64 - 30 * Math.cos(23.5 * R2)) + '" fill="none" stroke="' + C.ink + '" stroke-width="2.5"/>' +
    letter(60 + 57 * Math.sin(23.5 * R2), 64 - 57 * Math.cos(23.5 * R2), "N"));
  S["cardinal-directions"] = svg(
    '<circle cx="60" cy="62" r="7" fill="#fff" stroke="' + C.ink + '" stroke-width="2.5"/>' +
    arrow(60, 55, 60, 18, C.red, 5, 14) + arrow(67, 62, 98, 62, "#555", 3.5, 10) +
    arrow(60, 69, 60, 98, "#555", 3.5, 10) + arrow(53, 62, 22, 62, "#555", 3.5, 10) +
    letter(60, 9, "N", C.red, 15) + letter(110, 62, "E", C.ink, 14) + letter(60, 111, "S", C.ink, 14) + letter(10, 62, "W", C.ink, 14));
  S["north-pole"] = svg(disc(60, 70, 38) + lat(60, 70, 38, 0, 0, THIN) + axisLine(60, 22, 60, 118) +
    pole(60, 32, true) + pole(60, 108, false) + letter(60, 9, "N"));
  S["south-pole"] = svg(disc(60, 50, 38) + lat(60, 50, 38, 0, 0, THIN) + axisLine(60, 2, 60, 98) +
    pole(60, 12, false) + pole(60, 88, true) + letter(60, 111, "S"));
  S.equator = svg(disc(60, 60, 46) + [-55, -28, 28, 55].map(function (p) { return lat(60, 60, 46, 14, p, THIN); }).join("") +
    lat(60, 60, 46, 14, 0, 'stroke="' + C.earthEdge + '" stroke-width="8"') + lat(60, 60, 46, 14, 0, 'stroke="#fff" stroke-width="4.5"'));
  S.hemisphere = svg('<path d="M14,60 A46,46 0 0 1 106,60 Z" fill="' + C.earth + '"/>' +
    '<path d="M14,60 A46,46 0 0 0 106,60 Z" fill="#dfe8f2"/>' +
    '<circle cx="60" cy="60" r="46" fill="none" stroke="' + C.earthEdge + '" stroke-width="2.5"/>' +
    '<line x1="14" y1="60" x2="106" y2="60" stroke="' + C.ink + '" stroke-width="3"/>');
  S.latitude = svg(disc(60, 60, 46) + [-60, -30, 0, 30, 60].map(function (p) {
    return lat(60, 60, 46, 14, p, 'stroke="#fff" stroke-width="3.2"');
  }).join(""));
  S.longitude = svg(disc(60, 60, 46) + [-60, -30, 30, 60].map(function (l) {
    return lon(60, 60, 46, 14, l, 'stroke="#fff" stroke-width="3"');
  }).join("") + lon(60, 60, 46, 14, 0, 'stroke="' + C.earthEdge + '" stroke-width="7"') + lon(60, 60, 46, 14, 0, BOLD));
  (function () {
    var la = 41, lo = -22, e = 14 * R2, r = 46, X = r * Math.cos(la * R2) * Math.sin(lo * R2), Y = r * Math.sin(la * R2), Z = r * Math.cos(la * R2) * Math.cos(lo * R2);
    S.coordinates = svg(disc(60, 60, r) +
      [-30, 0, 60].map(function (p) { return lat(60, 60, r, 14, p, THIN); }).join("") +
      [-55, 10, 40].map(function (l) { return lon(60, 60, r, 14, l, THIN); }).join("") +
      lat(60, 60, r, 14, la, 'stroke="#fff" stroke-width="3.6"') + lon(60, 60, r, 14, lo, 'stroke="#fff" stroke-width="3.6"') +
      star(60 + X, 60 - (Y * Math.cos(e) - Z * Math.sin(e)), 10));
  })();
  S.horizon = svg('<path d="M14,82 A46,46 0 0 1 106,82" fill="none" stroke="' + C.dome + '" stroke-width="2" stroke-dasharray="5 4"/>' +
    sun(22, 82, 10) + ground(82, 22) +
    '<line x1="4" y1="82" x2="116" y2="82" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>' +
    '<g stroke="' + C.ink + '" stroke-width="2.5" stroke-linecap="round" fill="none"><circle cx="60" cy="58" r="4.5"/>' +
    '<line x1="60" y1="62.5" x2="60" y2="73"/><line x1="60" y1="73" x2="55" y2="81"/><line x1="60" y1="73" x2="65" y2="81"/><line x1="53" y1="67" x2="67" y2="67"/></g>' +
    letter(14, 112, "E", C.ink, 12) + letter(60, 112, "S", C.ink, 12) + letter(106, 112, "W", C.ink, 12));
  S["direct-sunlight"] = svg(arrow(48, 14, 48, 84, C.light) + arrow(60, 14, 60, 84, C.light) + arrow(72, 14, 72, 84, C.light) +
    squares(6, 6, 88, 18, function (i) { return i === 2 || i === 3 ? C.light : ""; }));
  S["spread-out-indirect-sunlight"] = svg(
    [54, 78, 102].map(function (x) { return arrow(x - 60 * Math.cos(30 * R2), 84 - 60 * Math.sin(30 * R2), x, 84, C.light); }).join("") +
    squares(6, 6, 88, 18, function (i) { return i >= 2 ? C.pale : ""; }));
  return S;
})();

window.VOCAB = window.VOCAB || {};
window.VOCAB["u3"] = {
 "key": "u3",
 "title": "Unit 3",
 "reviewed": true,
 "words": [
  {
   "word": "energy",
   "id": "energy",
   "yes": [
    "Sunlight that warms a sidewalk",
    "Electricity that runs a fan"
   ],
   "no": [
    {
     "text": "A thermometer reading of 70°F",
     "why": "that is a temperature, a measurement"
    },
    {
     "text": "A rock",
     "why": "a rock is matter (stuff), not energy"
    }
   ],
   "answers": [],
   "overlaps": [
    "absorb",
    "release",
    "direct sunlight",
    "spread-out (indirect) sunlight"
   ],
   "meaning": "What makes things happen or change.",
   "example": "Sunlight is energy",
   "say": "en·er·gy",
   "confusable": "temperature",
   "situation": "A solar panel turns sunlight into electricity that runs a fan. What is the sunlight carrying to the panel?",
   "explains": [
    {
     "kind": "so",
     "stem": "Sunlight is energy, so ___",
     "right": "the ground warms up when sunlight hits it.",
     "wrong": [
      "the ground gets colder when sunlight hits it.",
      "nothing changes when sunlight hits the ground."
     ]
    },
    {
     "kind": "because",
     "stem": "The ground warms up when sunlight hits it because ___",
     "right": "sunlight is energy, and the ground absorbs it.",
     "wrong": [
      "sunlight is cold until it hits the ground.",
      "the ground makes its own energy in the daytime."
     ]
    },
    {
     "kind": "but",
     "stem": "Sunlight adds energy to the ground all day, but ___",
     "right": "at night no sunlight comes in, so the ground cools.",
     "wrong": [
      "at night sunlight keeps adding energy to the ground.",
      "the ground never gives any energy off."
     ]
    }
   ],
   "explain": {
    "kind": "so",
    "stem": "Sunlight is energy, so ___",
    "right": "the ground warms up when sunlight hits it.",
    "wrong": [
     "the ground gets colder when sunlight hits it.",
     "nothing changes when sunlight hits the ground."
    ]
   }
  },
  {
   "word": "absorb",
   "id": "absorb",
   "yes": [
    "A dark parking lot taking in sunlight at noon",
    "A black T-shirt warming in the sun"
   ],
   "no": [
    {
     "text": "A warm sidewalk giving off heat after sunset",
     "why": "that is releasing heat"
    },
    {
     "text": "A hot pan cooling on the counter",
     "why": "it is releasing heat"
    }
   ],
   "answers": [
    "absorbs",
    "absorbing"
   ],
   "overlaps": [],
   "meaning": "To take in.",
   "example": "The ground absorbs sunlight and warms up.",
   "say": "ab·sorb",
   "confusable": "release",
   "situation": "At noon, a dark rooftop takes in sunlight and gets hot. What does the roof do with the sunlight?",
   "explains": [
    {
     "kind": "because",
     "stem": "The sidewalk warms up in the morning because ___",
     "right": "it absorbs sunlight.",
     "wrong": [
      "it releases heat.",
      "it moves closer to the Sun."
     ]
    },
    {
     "kind": "but",
     "stem": "A dark parking lot absorbs sunlight at noon, but ___",
     "right": "at midnight there is no sunlight for it to absorb.",
     "wrong": [
      "at midnight it absorbs even more sunlight.",
      "it can never absorb sunlight."
     ]
    },
    {
     "kind": "so",
     "stem": "The ground absorbs sunlight, so ___",
     "right": "it warms up.",
     "wrong": [
      "it gets colder.",
      "nothing about it changes."
     ]
    }
   ],
   "explain": {
    "kind": "because",
    "stem": "The sidewalk warms up in the morning because ___",
    "right": "it absorbs sunlight.",
    "wrong": [
     "it releases heat.",
     "it moves closer to the Sun."
    ]
   }
  },
  {
   "word": "release",
   "id": "release",
   "yes": [
    "A warm sidewalk giving off heat after sunset",
    "A hot pan cooling on the counter"
   ],
   "no": [
    {
     "text": "A rooftop taking in sunlight at noon",
     "why": "that is absorbing"
    },
    {
     "text": "A black T-shirt warming in the sun",
     "why": "that is absorbing"
    }
   ],
   "answers": [
    "releases",
    "releasing"
   ],
   "overlaps": [],
   "meaning": "To give off.",
   "example": "Earth releases heat all the time, day and night.",
   "say": "re·lease",
   "confusable": "absorb",
   "situation": "After sunset, the ground keeps giving off heat and cools down. What is the ground doing with its heat?",
   "explains": [
    {
     "kind": "but",
     "stem": "The ground absorbs sunlight during the day, but ___",
     "right": "at night it only releases heat, so it cools.",
     "wrong": [
      "at night it absorbs even more sunlight.",
      "at night it stops giving off heat."
     ]
    },
    {
     "kind": "because",
     "stem": "The ground cools at night because ___",
     "right": "it keeps releasing heat, and no sunlight comes in.",
     "wrong": [
      "it absorbs cold from the dark sky.",
      "Earth stops spinning at night."
     ]
    },
    {
     "kind": "so",
     "stem": "Earth releases heat all the time, so ___",
     "right": "when the Sun goes down, the ground cools.",
     "wrong": [
      "the ground keeps getting warmer all night.",
      "Earth stays warm without any sunlight."
     ]
    }
   ],
   "explain": {
    "kind": "but",
    "stem": "The ground absorbs sunlight during the day, but ___",
    "right": "at night it only releases heat, so it cools.",
    "wrong": [
     "at night it absorbs even more sunlight.",
     "at night it stops giving off heat."
    ]
   }
  },
  {
   "word": "temperature",
   "id": "temperature",
   "yes": [
    "How hot a sidewalk is at noon",
    "A fever of 102°F"
   ],
   "no": [
    {
     "text": "Sunlight",
     "why": "that is energy coming in, not a measurement"
    },
    {
     "text": "A thermometer",
     "why": "that is the tool that measures it"
    }
   ],
   "answers": [],
   "overlaps": [],
   "meaning": "How hot or cold something is. Temperature is a measurement of the movement of atoms/molecules",
   "example": "In a hot coffee, the molecules are moving fast and have more heat energy (a form of Kinetic Energy)",
   "say": "tem·per·a·ture",
   "confusable": "energy",
   "recall": "How hot or cold something is.",
   "situation": "A thermometer in Central Park reads 60°F at 6 AM and 75°F at 3 PM. What are these readings called?",
   "explains": [
    {
     "kind": "because",
     "stem": "In NYC, the afternoon is usually warmer than the early morning because ___",
     "right": "the ground has been absorbing sunlight all day.",
     "wrong": [
      "the Sun is closest to Earth in the afternoon.",
      "Earth stops releasing heat in the afternoon."
     ]
    },
    {
     "kind": "but",
     "stem": "In NYC the Sun is highest at noon, but ___",
     "right": "the warmest temperature usually comes in the afternoon.",
     "wrong": [
      "the coldest temperature of the day is at noon.",
      "the temperature stops changing after noon."
     ]
    },
    {
     "kind": "so",
     "stem": "The molecules in hot coffee move faster than the molecules in cold coffee, so ___",
     "right": "the hot coffee has a higher temperature.",
     "wrong": [
      "the hot coffee has a lower temperature.",
      "both cups have the same temperature."
     ]
    }
   ],
   "explain": {
    "kind": "because",
    "stem": "In NYC, the afternoon is usually warmer than the early morning because ___",
    "right": "the ground has been absorbing sunlight all day.",
    "wrong": [
     "the Sun is closest to Earth in the afternoon.",
     "Earth stops releasing heat in the afternoon."
    ]
   }
  },
  {
   "word": "rotation",
   "id": "rotation",
   "yes": [
    "A top spinning on a table",
    "Earth spinning once a day"
   ],
   "no": [
    {
     "text": "Earth going around the Sun",
     "why": "that is revolution"
    },
    {
     "text": "A car driving laps around a track",
     "why": "it goes around something else"
    }
   ],
   "answers": [
    "rotate",
    "rotates",
    "rotating"
   ],
   "overlaps": [
    "tilt"
   ],
   "meaning": "Spinning around itself.",
   "example": "Earth rotates once a day. This makes day and night.",
   "say": "ro·ta·tion",
   "parts": "rotate + ion",
   "confusable": "revolution",
   "situation": "NYC goes from daytime to nighttime. Which motion of Earth explains why?",
   "explains": [
    {
     "kind": "because",
     "stem": "NYC has day and night because ___",
     "right": "Earth rotates (spins) once a day.",
     "wrong": [
      "Earth revolves around the Sun once a year.",
      "the Sun goes around Earth every day."
     ]
    },
    {
     "kind": "but",
     "stem": "The Sun looks like it moves across the sky, but ___",
     "right": "really Earth's rotation turns us past the Sun.",
     "wrong": [
      "really the Sun goes around Earth every day.",
      "really Earth stops spinning at night."
     ]
    },
    {
     "kind": "so",
     "stem": "Earth rotates toward the east, so ___",
     "right": "the Sun rises in the east.",
     "wrong": [
      "the Sun rises in the west.",
      "the Sun rises in the north."
     ]
    }
   ],
   "explain": {
    "kind": "because",
    "stem": "NYC has day and night because ___",
    "right": "Earth rotates (spins) once a day.",
    "wrong": [
     "Earth revolves around the Sun once a year.",
     "the Sun goes around Earth every day."
    ]
   }
  },
  {
   "word": "revolution",
   "id": "revolution",
   "yes": [
    "Earth going around the Sun",
    "The Moon going around Earth"
   ],
   "no": [
    {
     "text": "A top spinning on a table",
     "why": "that is rotation"
    },
    {
     "text": "Earth spinning once a day",
     "why": "that is rotation"
    }
   ],
   "answers": [
    "revolve",
    "revolves",
    "revolving"
   ],
   "overlaps": [],
   "meaning": "Going around something else.",
   "example": "Earth revolves around the Sun once a year.",
   "say": "rev·o·lu·tion",
   "parts": "related word: revolve",
   "confusable": "rotation",
   "situation": "It takes Earth one whole year to travel all the way around the Sun. What is this trip called?",
   "explains": [
    {
     "kind": "but",
     "stem": "Earth rotates once a day, but ___",
     "right": "it takes a whole year to revolve around the Sun.",
     "wrong": [
      "it also revolves around the Sun once a day.",
      "it never moves around the Sun."
     ]
    },
    {
     "kind": "because",
     "stem": "A year is about 365 days long because ___",
     "right": "that is how long one revolution around the Sun takes.",
     "wrong": [
      "that is how long Earth takes to spin once.",
      "that is how long the Sun takes to go around Earth."
     ]
    },
    {
     "kind": "so",
     "stem": "One revolution takes a whole year, so ___",
     "right": "in one day Earth moves only a little way around the Sun.",
     "wrong": [
      "Earth goes all the way around the Sun every day.",
      "day and night come from revolution."
     ]
    }
   ],
   "explain": {
    "kind": "but",
    "stem": "Earth rotates once a day, but ___",
    "right": "it takes a whole year to revolve around the Sun.",
    "wrong": [
     "it also revolves around the Sun once a day.",
     "it never moves around the Sun."
    ]
   }
  },
  {
   "word": "axis",
   "id": "axis",
   "yes": [
    "The metal rod a classroom globe spins on",
    "An imaginary line through a spinning top, from its top to its point"
   ],
   "no": [
    {
     "text": "A line around the middle of Earth",
     "why": "that is the equator"
    },
    {
     "text": "The North Pole by itself",
     "why": "that is one end of the axis, not the whole line"
    }
   ],
   "answers": [],
   "overlaps": [],
   "meaning": "An imaginary line through Earth from the North Pole to the South Pole.",
   "example": "Earth spins around its axis once every 24 hours.",
   "say": "ax·is",
   "confusable": "equator",
   "situation": "A classroom globe spins on a metal rod that goes through the North Pole and the South Pole. What does the rod stand for?",
   "explains": [
    {
     "kind": "so",
     "stem": "Earth spins around its axis, so ___",
     "right": "every place on Earth turns into the sunlight and out of it each day.",
     "wrong": [
      "the poles move to the equator.",
      "the Sun always stays on the same side of each city."
     ]
    },
    {
     "kind": "because",
     "stem": "The North Pole and South Pole stay put as Earth spins because ___",
     "right": "they are the two ends of the axis Earth spins around.",
     "wrong": [
      "they are the warmest places on Earth.",
      "they are on the equator."
     ]
    },
    {
     "kind": "but",
     "stem": "Earth spins around its axis, but ___",
     "right": "the axis is an imaginary line, not a real pole sticking out.",
     "wrong": [
      "you can see the axis sticking out of the North Pole.",
      "the axis runs from east to west."
     ]
    }
   ],
   "explain": {
    "kind": "so",
    "stem": "Earth spins around its axis, so ___",
    "right": "every place on Earth turns into the sunlight and out of it each day.",
    "wrong": [
     "the poles move to the equator.",
     "the Sun always stays on the same side of each city."
    ]
   }
  },
  {
   "word": "tilt",
   "id": "tilt",
   "yes": [
    "A globe whose rod leans to one side",
    "A spinning top leaning to one side"
   ],
   "no": [
    {
     "text": "A globe whose rod points straight up and down",
     "why": "it has no tilt"
    },
    {
     "text": "A spinning top standing straight up",
     "why": "it does not lean"
    }
   ],
   "answers": [
    "tilted",
    "tilts"
   ],
   "overlaps": [],
   "meaning": "Earth's axis leans to one side. It is not straight up and down.",
   "example": "Sometimes the Earth's axis is tilted towards the Sun, and sometimes it is tilted away",
   "say": "tilt",
   "confusable": "axis",
   "situation": "On a classroom globe, the rod through the poles leans to one side instead of standing straight up. What is this lean called?",
   "explains": [
    {
     "kind": "but",
     "stem": "In our Unit 3 model we leave out Earth's tilt, but ___",
     "right": "we still get day and night from rotation.",
     "wrong": [
      "then there would be no day and night.",
      "then the Sun would stop moving across the sky."
     ]
    },
    {
     "kind": "because",
     "stem": "In Unit 3 we can leave out tilt because ___",
     "right": "day and night come from rotation, even without tilt.",
     "wrong": [
      "tilt is what makes day and night.",
      "Earth has no axis."
     ]
    },
    {
     "kind": "so",
     "stem": "Earth's axis has a tilt, so ___",
     "right": "it leans to one side instead of pointing straight up and down.",
     "wrong": [
      "it points straight up and down.",
      "Earth stops rotating."
     ]
    }
   ],
   "explain": {
    "kind": "but",
    "stem": "In our Unit 3 model we leave out Earth's tilt, but ___",
    "right": "we still get day and night from rotation.",
    "wrong": [
     "then there would be no day and night.",
     "then the Sun would stop moving across the sky."
    ]
   }
  },
  {
   "word": "cardinal directions",
   "id": "cardinal-directions",
   "yes": [
    "West",
    "South"
   ],
   "no": [
    {
     "text": "Up",
     "why": "up is not a compass direction"
    },
    {
     "text": "Left",
     "why": "left changes when you turn around"
    }
   ],
   "answers": [
    "cardinal direction",
    "cardinal"
   ],
   "overlaps": [],
   "meaning": "The main compass directions",
   "example": "North, south, east, and west. North is towards the North Pole",
   "say": "car·di·nal di·rec·tions",
   "confusable": "coordinates",
   "recall": "The four main compass points: north, south, east, and west.",
   "situation": "The corner of a map shows N, S, E, and W. What are these four called?",
   "explains": [
    {
     "kind": "because",
     "stem": "On a globe, north always points toward the North Pole because ___",
     "right": "north means \"toward the North Pole,\" wherever you are.",
     "wrong": [
      "north always means \"up.\"",
      "north is the top of the page."
     ]
    },
    {
     "kind": "but",
     "stem": "On a flat map north is usually up, but ___",
     "right": "on a globe north means toward the North Pole.",
     "wrong": [
      "on a globe north means toward the equator.",
      "on a globe there is no north."
     ]
    },
    {
     "kind": "so",
     "stem": "In NYC the noon Sun is in the south, so ___",
     "right": "you face south to see it.",
     "wrong": [
      "you face north to see it.",
      "you look straight up to see it."
     ]
    }
   ],
   "explain": {
    "kind": "because",
    "stem": "On a globe, north always points toward the North Pole because ___",
    "right": "north means \"toward the North Pole,\" wherever you are.",
    "wrong": [
     "north always means \"up.\"",
     "north is the top of the page."
    ]
   }
  },
  {
   "word": "North Pole",
   "id": "north-pole",
   "yes": [
    "The point at 90° N",
    "The end of Earth's axis in the Arctic Ocean"
   ],
   "no": [
    {
     "text": "A place at 0° latitude",
     "why": "that is on the equator"
    },
    {
     "text": "The point at 90° S",
     "why": "that is the South Pole"
    }
   ],
   "answers": [],
   "overlaps": [],
   "meaning": "The north end of Earth's axis.",
   "example": "The North Pole is 90º N.",
   "say": "North Pole",
   "confusable": "South Pole",
   "called": "the North Pole",
   "recall": "The end of Earth's axis at 90° N.",
   "situation": "You are standing at a spot where every direction you can walk is south. Where are you?",
   "explains": [
    {
     "kind": "so",
     "stem": "The North Pole is one end of Earth's axis, so ___",
     "right": "walking north from anywhere on Earth takes you toward it.",
     "wrong": [
      "it is the warmest place on Earth.",
      "it is on the equator."
     ]
    },
    {
     "kind": "because",
     "stem": "Every direction from the North Pole is south because ___",
     "right": "the North Pole is as far north as you can go.",
     "wrong": [
      "the North Pole is on the equator.",
      "south always means down."
     ]
    },
    {
     "kind": "but",
     "stem": "The North Pole and South Pole are both on Earth's axis, but ___",
     "right": "they are at opposite ends of it.",
     "wrong": [
      "they are right next to each other.",
      "they are both in the Northern Hemisphere."
     ]
    }
   ],
   "explain": {
    "kind": "so",
    "stem": "The North Pole is one end of Earth's axis, so ___",
    "right": "walking north from anywhere on Earth takes you toward it.",
    "wrong": [
     "it is the warmest place on Earth.",
     "it is on the equator."
    ]
   }
  },
  {
   "word": "South Pole",
   "id": "south-pole",
   "yes": [
    "The point at 90° S",
    "The end of Earth's axis in Antarctica"
   ],
   "no": [
    {
     "text": "The point at 90° N",
     "why": "that is the North Pole"
    },
    {
     "text": "The equator",
     "why": "that is the line halfway between the poles"
    }
   ],
   "answers": [],
   "overlaps": [],
   "meaning": "The south end of Earth's axis.",
   "example": "The South Pole is 90º S.",
   "say": "South Pole",
   "confusable": "North Pole",
   "called": "the South Pole",
   "recall": "The end of Earth's axis at 90° S.",
   "situation": "You are standing at a spot where every direction you can walk is north. Where are you?",
   "explains": [
    {
     "kind": "so",
     "stem": "The South Pole is at 90° S, so ___",
     "right": "it is in the Southern Hemisphere.",
     "wrong": [
      "it is in the Northern Hemisphere.",
      "it is on the equator."
     ]
    },
    {
     "kind": "because",
     "stem": "Every direction from the South Pole is north because ___",
     "right": "the South Pole is as far south as you can go.",
     "wrong": [
      "the South Pole is on the equator.",
      "north always means up."
     ]
    },
    {
     "kind": "but",
     "stem": "The North Pole is at 90° N, but ___",
     "right": "the South Pole is at 90° S, at the other end of the axis.",
     "wrong": [
      "the South Pole is at 0°.",
      "the South Pole is right next to it."
     ]
    }
   ],
   "explain": {
    "kind": "so",
    "stem": "The South Pole is at 90° S, so ___",
    "right": "it is in the Southern Hemisphere.",
    "wrong": [
     "it is in the Northern Hemisphere.",
     "it is on the equator."
    ]
   }
  },
  {
   "word": "equator",
   "id": "equator",
   "yes": [
    "The line at 0° latitude",
    "The line that splits Earth into a northern and a southern half"
   ],
   "no": [
    {
     "text": "A line from the North Pole to the South Pole",
     "why": "that is a line of longitude"
    },
    {
     "text": "The North Pole",
     "why": "that is at 90° N, not 0°"
    }
   ],
   "answers": [],
   "overlaps": [
    "latitude"
   ],
   "meaning": "An imaginary line around the middle of Earth, halfway between the poles.",
   "example": "The equator is 0º latitude, exactly halfway between the poles",
   "say": "e·qua·tor",
   "parts": "related word: equal",
   "tip": "The equator cuts Earth into two equal halves.",
   "confusable": "axis",
   "called": "the equator",
   "situation": "Quito, Ecuador is at 0° latitude, halfway between the poles. What line is Quito on?",
   "explains": [
    {
     "kind": "because",
     "stem": "Places on the equator are warm all year because ___",
     "right": "the sunlight there is the most direct.",
     "wrong": [
      "they are closer to the Sun.",
      "they never have night."
     ]
    },
    {
     "kind": "but",
     "stem": "The equator is drawn on maps and globes, but ___",
     "right": "there is no real line on the ground.",
     "wrong": [
      "you can see it painted across the ocean.",
      "it runs from the North Pole to the South Pole."
     ]
    },
    {
     "kind": "so",
     "stem": "The equator is halfway between the poles, so ___",
     "right": "it is at 0° latitude.",
     "wrong": [
      "it is at 90° latitude.",
      "it runs through the North Pole."
     ]
    }
   ],
   "explain": {
    "kind": "because",
    "stem": "Places on the equator are warm all year because ___",
    "right": "the sunlight there is the most direct.",
    "wrong": [
     "they are closer to the Sun.",
     "they never have night."
    ]
   }
  },
  {
   "word": "hemisphere",
   "id": "hemisphere",
   "yes": [
    "Everything north of the equator",
    "The half of Earth south of the equator"
   ],
   "no": [
    {
     "text": "The equator itself",
     "why": "it is a line, not half of Earth"
    },
    {
     "text": "The North Pole",
     "why": "that is one point, not half of Earth"
    }
   ],
   "answers": [
    "hemispheres"
   ],
   "overlaps": [],
   "meaning": "Half of Earth. \"hemi\" = half, \"sphere\" = Earth",
   "example": "The equator splits Earth into the Northern and Southern Hemispheres.",
   "say": "hem·i·sphere",
   "parts": "hemi (half) + sphere (ball)",
   "confusable": "equator",
   "recall": "Half of Earth.",
   "situation": "NYC is north of the equator. NYC is in the Northern ___.",
   "explains": [
    {
     "kind": "so",
     "stem": "The equator splits Earth into two halves, so ___",
     "right": "NYC is in the Northern Hemisphere.",
     "wrong": [
      "NYC is in the Southern Hemisphere.",
      "the North Pole and South Pole are in the same hemisphere."
     ]
    },
    {
     "kind": "because",
     "stem": "A hemisphere is half of Earth because ___",
     "right": "\"hemi\" means half and \"sphere\" means a ball, like Earth.",
     "wrong": [
      "\"hemi\" means whole.",
      "\"sphere\" means a flat circle."
     ]
    },
    {
     "kind": "but",
     "stem": "Bogotá is very close to the equator, but ___",
     "right": "it is still in the Northern Hemisphere.",
     "wrong": [
      "it is in both hemispheres at once.",
      "it is in no hemisphere at all."
     ]
    }
   ],
   "explain": {
    "kind": "so",
    "stem": "The equator splits Earth into two halves, so ___",
    "right": "NYC is in the Northern Hemisphere.",
    "wrong": [
     "NYC is in the Southern Hemisphere.",
     "the North Pole and South Pole are in the same hemisphere."
    ]
   }
  },
  {
   "word": "latitude",
   "id": "latitude",
   "yes": [
    "NYC is about 41° N",
    "Miami is about 26° N"
   ],
   "no": [
    {
     "text": "NYC is about 74° W",
     "why": "that is longitude"
    },
    {
     "text": "Los Angeles is about 118° W",
     "why": "that is longitude"
    }
   ],
   "answers": [],
   "overlaps": [
    "equator",
    "hemisphere"
   ],
   "meaning": "Lines that run east and west around Earth. They tell how far north or south of the equator a place is.",
   "example": "Latitude lines are like the streets of Manhattan – they run East-West, but they are numbered North-South",
   "say": "lat·i·tude",
   "tip": "Lines of latitude lie flat, like the rungs of a ladder.",
   "confusable": "longitude",
   "situation": "Two cities are both 41° north of the equator. What do they have the same of?",
   "explains": [
    {
     "kind": "because",
     "stem": "Miami is warmer than NYC in winter because ___",
     "right": "Miami is at a lower latitude, closer to the equator.",
     "wrong": [
      "Miami is farther east than NYC.",
      "Miami is closer to the Sun."
     ]
    },
    {
     "kind": "but",
     "stem": "NYC and Madrid are at about the same latitude, but ___",
     "right": "Madrid is far to the east of NYC.",
     "wrong": [
      "Madrid is far to the north of NYC.",
      "Madrid is in the Southern Hemisphere."
     ]
    },
    {
     "kind": "so",
     "stem": "Latitude tells how far north or south of the equator a place is, so ___",
     "right": "a city at 60° N is farther north than NYC (41° N).",
     "wrong": [
      "a city at 60° N is closer to the equator than NYC.",
      "latitude tells how far east a city is."
     ]
    }
   ],
   "explain": {
    "kind": "because",
    "stem": "Miami is warmer than NYC in winter because ___",
    "right": "Miami is at a lower latitude, closer to the equator.",
    "wrong": [
     "Miami is farther east than NYC.",
     "Miami is closer to the Sun."
    ]
   }
  },
  {
   "word": "longitude",
   "id": "longitude",
   "yes": [
    "NYC is about 74° W",
    "Los Angeles is about 118° W"
   ],
   "no": [
    {
     "text": "NYC is about 41° N",
     "why": "that is latitude"
    },
    {
     "text": "Miami is about 26° N",
     "why": "that is latitude"
    }
   ],
   "answers": [],
   "overlaps": [
    "hemisphere"
   ],
   "meaning": "Lines that run from the North Pole to the South Pole. They tell how far east or west a place is.",
   "example": "Longitude lines are like the avenues of Manhattan – they run North-South, but they are numbered East-West",
   "say": "lon·gi·tude",
   "tip": "Lines of longitude are long: they run all the way from pole to pole.",
   "confusable": "latitude",
   "situation": "NYC and Bogotá, Colombia are both at about 74° W. What do they have about the same of?",
   "explains": [
    {
     "kind": "so",
     "stem": "NYC and Bogotá are at about the same longitude, so ___",
     "right": "when it is noon in NYC, it is about noon in Bogotá.",
     "wrong": [
      "Bogotá is always colder than NYC.",
      "the Sun rises in the west in Bogotá."
     ]
    },
    {
     "kind": "because",
     "stem": "Longitude lines are like the avenues of Manhattan because ___",
     "right": "they run north-south, but they are numbered east-west.",
     "wrong": [
      "they run east-west.",
      "they never meet."
     ]
    },
    {
     "kind": "but",
     "stem": "Longitude lines are far apart at the equator, but ___",
     "right": "they all meet at the North Pole and the South Pole.",
     "wrong": [
      "they never meet anywhere.",
      "they all meet at the equator."
     ]
    }
   ],
   "explain": {
    "kind": "so",
    "stem": "NYC and Bogotá are at about the same longitude, so ___",
    "right": "when it is noon in NYC, it is about noon in Bogotá.",
    "wrong": [
     "Bogotá is always colder than NYC.",
     "the Sun rises in the west in Bogotá."
    ]
   }
  },
  {
   "word": "coordinates",
   "id": "coordinates",
   "yes": [
    "41° N, 74° W",
    "26° N, 80° W (Miami)"
   ],
   "no": [
    {
     "text": "North and west",
     "why": "those are directions, not coordinates"
    },
    {
     "text": "41° N by itself",
     "why": "you also need the longitude"
    }
   ],
   "answers": [
    "coordinate"
   ],
   "overlaps": [],
   "meaning": "A place's latitude and longitude, written as a pair.",
   "example": "NYC is about 41° N, 74° W.",
   "say": "co·or·di·nates",
   "confusable": "cardinal directions",
   "situation": "A pilot needs the exact spot of Honolulu: 21° N, 158° W. What is this pair of numbers called?",
   "explains": [
    {
     "kind": "because",
     "stem": "Coordinates have two numbers because ___",
     "right": "one tells how far north or south (latitude) and one tells how far east or west (longitude).",
     "wrong": [
      "one tells the temperature and one tells the time.",
      "one is for the city and one is for the country."
     ]
    },
    {
     "kind": "but",
     "stem": "41° N tells how far north NYC is, but ___",
     "right": "you also need 74° W to find NYC exactly.",
     "wrong": [
      "that number alone tells you exactly where NYC is.",
      "41° N tells how far east NYC is."
     ]
    },
    {
     "kind": "so",
     "stem": "NYC's coordinates are about 41° N, 74° W, so ___",
     "right": "NYC is in the Northern Hemisphere.",
     "wrong": [
      "NYC is in the Southern Hemisphere.",
      "NYC is on the equator."
     ]
    }
   ],
   "explain": {
    "kind": "because",
    "stem": "Coordinates have two numbers because ___",
    "right": "one tells how far north or south (latitude) and one tells how far east or west (longitude).",
    "wrong": [
     "one tells the temperature and one tells the time.",
     "one is for the city and one is for the country."
    ]
   }
  },
  {
   "word": "horizon",
   "id": "horizon",
   "yes": [
    "The line where the ocean seems to meet the sky",
    "The edge of the land where the Sun first peeks up at sunrise"
   ],
   "no": [
    {
     "text": "The point in the sky straight above your head",
     "why": "that is overhead, not where the sky meets the ground"
    },
    {
     "text": "The noon Sun high in the south",
     "why": "it is up in the sky, not at the edge"
    }
   ],
   "answers": [],
   "overlaps": [],
   "meaning": "Where the sky seems to meet the ground.",
   "example": "Horizontal is named after the horizon",
   "say": "ho·ri·zon",
   "parts": "related word: horizontal",
   "called": "the horizon",
   "situation": "At sunrise, the Sun first peeks up where the sky seems to meet the ground. Where is the Sun?",
   "explains": [
    {
     "kind": "so",
     "stem": "At sunrise the Sun is right at the horizon, so ___",
     "right": "its light is very spread out.",
     "wrong": [
      "its light is the most direct of the day.",
      "it is straight overhead."
     ]
    },
    {
     "kind": "because",
     "stem": "At sunrise the Sun looks like it touches the ground because ___",
     "right": "it is right at the horizon.",
     "wrong": [
      "it is straight overhead.",
      "it is closer to Earth at sunrise."
     ]
    },
    {
     "kind": "but",
     "stem": "At sunrise the Sun is on the horizon, but ___",
     "right": "at noon in NYC it is high in the southern sky.",
     "wrong": [
      "at noon in NYC it is straight overhead.",
      "at noon it is still on the horizon."
     ]
    }
   ],
   "explain": {
    "kind": "so",
    "stem": "At sunrise the Sun is right at the horizon, so ___",
    "right": "its light is very spread out.",
    "wrong": [
     "its light is the most direct of the day.",
     "it is straight overhead."
    ]
   }
  },
  {
   "word": "direct sunlight",
   "id": "direct-sunlight",
   "yes": [
    "A flashlight pointed straight down at the paper, making a small bright circle",
    "Noon sunlight at the equator"
   ],
   "no": [
    {
     "text": "A flashlight held low, making a long stretched patch",
     "why": "that light is spread out"
    },
    {
     "text": "Sunlight at 7 AM, low in the sky",
     "why": "that light is spread out"
    }
   ],
   "answers": [
    "direct",
    "direct light"
   ],
   "overlaps": [],
   "meaning": "Sunlight that hits the ground straight on.",
   "example": "More direct sunlight puts more energy on each patch of ground.",
   "say": "di·rect sun·light",
   "confusable": "spread-out (indirect) sunlight",
   "situation": "At noon the Sun is highest in NYC's sky, and each patch of ground gets the most energy of the day. What kind of sunlight is this?",
   "explains": [
    {
     "kind": "because",
     "stem": "Noon is usually warmer than early morning because ___",
     "right": "the sunlight at noon is more direct.",
     "wrong": [
      "the Sun is closer to Earth at noon.",
      "Earth releases no heat at noon."
     ]
    },
    {
     "kind": "but",
     "stem": "NYC's sunlight is most direct at noon, but ___",
     "right": "the Sun is never straight overhead in NYC.",
     "wrong": [
      "the Sun is straight overhead at noon in NYC.",
      "the Sun is on the horizon at noon."
     ]
    },
    {
     "kind": "so",
     "stem": "Direct sunlight hits the ground straight on, so ___",
     "right": "its energy lands on fewer squares and heats each one more.",
     "wrong": [
      "its energy spreads over more squares.",
      "it adds less energy to each square."
     ]
    }
   ],
   "explain": {
    "kind": "because",
    "stem": "Noon is usually warmer than early morning because ___",
    "right": "the sunlight at noon is more direct.",
    "wrong": [
     "the Sun is closer to Earth at noon.",
     "Earth releases no heat at noon."
    ]
   }
  },
  {
   "word": "spread-out (indirect) sunlight",
   "id": "spread-out-indirect-sunlight",
   "yes": [
    "Sunlight at 7 AM, low in the sky",
    "A flashlight held low, making a long stretched patch"
   ],
   "no": [
    {
     "text": "A flashlight pointed straight down",
     "why": "that light is direct"
    },
    {
     "text": "Noon sunlight at the equator",
     "why": "that light is direct"
    }
   ],
   "answers": [
    "spread-out sunlight",
    "spread out sunlight",
    "indirect sunlight",
    "indirect",
    "spread out",
    "spread-out",
    "indirect light"
   ],
   "overlaps": [],
   "meaning": "Sunlight that hits the ground at a low angle.",
   "example": "Less direct sunlight energy spreads out more, so each patch heats less.",
   "say": "spread-out sun·light",
   "confusable": "direct sunlight",
   "situation": "At 7 AM, sunlight hits the ground at a low angle and makes long, stretched patches. What kind of sunlight is this?",
   "explains": [
    {
     "kind": "but",
     "stem": "The Sun is up at 7 AM, but ___",
     "right": "its light is spread out, so each patch of ground warms only a little.",
     "wrong": [
      "its light is more direct than at noon.",
      "its light adds no energy at all."
     ]
    },
    {
     "kind": "because",
     "stem": "Early-morning sunlight warms the ground only a little because ___",
     "right": "it comes in at a low angle and is spread out.",
     "wrong": [
      "the Sun is farther from Earth in the morning.",
      "morning sunlight has no energy."
     ]
    },
    {
     "kind": "so",
     "stem": "Spread-out sunlight hits the ground at a low angle, so ___",
     "right": "its energy covers more ground, and each patch gets less.",
     "wrong": [
      "each patch gets more energy than at noon.",
      "it adds no energy at all."
     ]
    }
   ],
   "explain": {
    "kind": "but",
    "stem": "The Sun is up at 7 AM, but ___",
    "right": "its light is spread out, so each patch of ground warms only a little.",
    "wrong": [
     "its light is more direct than at noon.",
     "its light adds no energy at all."
    ]
   }
  }
 ]
};

(function () {
  var d = document, l = d.createElement('link'), st = d.createElement('style');
  l.rel = 'stylesheet'; l.href = "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap"; d.head.appendChild(l);
  st.textContent = "\n  :root { --teal: #1F8A9E; --ok: #2E8B57; --okbg: #E5F4EA; --bad: #C0392B; --badbg: #FDECEA;\n          --font: Lexend, \"Segoe UI\", Helvetica, Arial, sans-serif; }\n  body { margin: 0; font-family: var(--font); color: #222; background: #fff; font-size: 20px; line-height: 1.5; }\n  main { max-width: 760px; margin: 0 auto; padding: 20px 20px 60px; }\n  h1 { font-size: 34px; margin: 4px 0 4px; }\n  h2 { font-size: 24px; margin: 24px 0 8px; color: var(--teal); }\n  button { font-family: var(--font); }\n  #draft { background: #FFF4D6; border: 2px solid #E0B23A; border-radius: 10px; padding: 8px 14px; font-size: 16px; margin: 8px 0; }\n  .muted { color: #666; font-size: 17px; }\n  .bigbtn { display: block; width: 100%; text-align: left; border: 3px solid var(--teal); border-radius: 14px; background: #fff;\n            padding: 14px 20px; margin: 10px 0; font-size: 22px; font-weight: 600; color: #222; cursor: pointer; }\n  .bigbtn span { display: block; font-size: 16px; font-weight: 400; color: #555; }\n  .bigbtn.unfin { border-color: #E0A800; background: #FFFBEA; }\n  .bigbtn.unfin span b { color: #8a4b00; }\n  .bigbtn:hover, .bigbtn:focus-visible { background: #EAF5F7; }\n  .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }\n  .tag { background: var(--teal); color: #fff; border-radius: 20px; padding: 2px 14px; font-size: 16px; font-weight: 600; }\n  .prog { color: #666; font-size: 16px; }\n  .card { border: 3px solid var(--teal); border-radius: 16px; padding: 18px 20px; }\n  .ask { margin: 0 0 4px; color: #444; }\n  .big { font-size: 26px; font-weight: 600; margin: 0; }\n  .word { font-size: 40px; font-weight: 700; margin: 0; }\n  .syl { font-size: 22px; color: var(--teal); letter-spacing: 1px; margin: 2px 0 10px; }\n  .meet p { margin: 6px 0; }\n  .meet b { color: #555; font-weight: 600; }\n  .choices { display: grid; gap: 10px; margin: 16px 0; }\n  .choice { text-align: left; border: 3px solid #9fc9d2; border-radius: 12px; background: #fff; padding: 12px 16px;\n            font-size: 20px; min-height: 56px; cursor: pointer; color: #222; }\n  .choice:hover:enabled { border-color: var(--teal); background: #F2F9FA; }\n  .choice.right { border-color: var(--ok); background: var(--okbg); }\n  .choice.wrong { border-color: var(--bad); background: var(--badbg); }\n  .choice:disabled { cursor: default; color: #222; }\n  .yn { grid-template-columns: 1fr 1fr; }\n  .yn .choice { text-align: center; font-weight: 600; }\n  .typed { display: flex; gap: 10px; margin: 16px 0 6px; flex-wrap: wrap; }\n  .typed input { flex: 1; min-width: 200px; font: 24px var(--font); padding: 10px 14px; border: 3px solid #9fc9d2; border-radius: 12px; }\n  .typed input:focus { outline: none; border-color: var(--teal); }\n  .act { border: 3px solid var(--teal); background: var(--teal); color: #fff; border-radius: 12px; padding: 10px 20px;\n         font-size: 20px; font-weight: 600; cursor: pointer; }\n  .act.soft { background: #fff; color: var(--teal); }\n  a.act { display: inline-block; text-decoration: none; } a.act[hidden], .act[hidden] { display: none; }\n  .act:disabled { opacity: .4; cursor: default; }\n  .hint { font-size: 26px; letter-spacing: 6px; color: var(--teal); margin: 4px 0; font-weight: 600; }\n  .fb { border-radius: 12px; padding: 12px 16px; margin: 12px 0; }\n  .fb.ok { background: var(--okbg); border-left: 6px solid var(--ok); }\n  .fb.bad { background: var(--badbg); border-left: 6px solid var(--bad); }\n  .fb.info { background: #F2F9FA; border-left: 6px solid var(--teal); }\n  .row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }\n  .sayrow { display: flex; gap: 10px; align-items: flex-start; }\n  .sayrow > :first-child { flex: 1; min-width: 0; }\n  .say { flex: none; width: 44px; height: 44px; margin-top: 2px; border: 2px solid var(--teal); border-radius: 50%; background: #fff;\n         color: var(--teal); cursor: pointer; padding: 0; display: flex; align-items: center; justify-content: center; }\n  .say svg { width: 24px; height: 24px; }\n  .say.on { background: var(--teal); color: #fff; }\n  body.nospeech .say, [hidden] { display: none !important; }\n  .spellmark span { font-size: 30px; font-weight: 700; letter-spacing: 2px; }\n  .spellmark .m { color: var(--ok); }\n  .spellmark .x { color: var(--bad); text-decoration: underline; }\n  table { border-collapse: collapse; width: 100%; font-size: 18px; }\n  td, th { text-align: left; padding: 8px 6px; border-bottom: 1px solid #ddd; vertical-align: top; }\n  .dots { letter-spacing: 2px; font-size: 20px; white-space: nowrap; } .dots .f { color: var(--ok); } .dots .h { color: #C98A00; } .dots .e { color: #bbb; }\n  .stepname { font-size: 15px; color: #444; }\n  .key h3 { margin: 22px 0 4px; display: flex; align-items: center; gap: 12px; } .ksym svg { width: 90px; height: 90px; display: block; } .key td:first-child { width: 120px; color: #555; }\n  #selftest { white-space: pre-wrap; font: 14px monospace; background: #f4f4f4; padding: 10px; }\n  #saved { position: fixed; right: 14px; bottom: 12px; background: #fff; border: 2px solid #ccc; border-radius: 20px;\n           padding: 2px 14px; font-size: 15px; color: #555; }\n  #saved.ok { border-color: var(--ok); color: var(--ok); } #saved.err { border-color: var(--bad); color: var(--bad); }\n\n  /* Report a problem (Adam, 2026-12-02): \"unclear/confusing\" or \"an error on the site\", saved to the Feedback tab. School page only. */\n  #topnav #navFb { margin-left: auto; border-color: #b9770e; color: #8a4b00; font-size: 15px; }\n  #topnav #navFb[hidden], #fbPop[hidden], #fbForm[hidden], #fbDone[hidden] { display: none; }\n  #fbPop { position: fixed; inset: 0; z-index: 70; background: rgba(20, 30, 40, 0.55); display: flex; align-items: center; justify-content: center; padding: 16px; }\n  #fbPop .card { background: #fff; border: 3px solid #b9770e; border-radius: 16px; padding: 16px 20px; width: 100%; max-width: 520px; box-sizing: border-box;\n                 max-height: calc(100vh - 32px); overflow: auto; font-size: 18px; line-height: 1.4; }\n  #fbPop h2 { font-size: 22px; margin: 0 0 8px; }\n  #fbPop .fbKind { display: block; width: 100%; text-align: left; font-family: var(--font); font-size: 18px; padding: 10px 14px; margin: 8px 0;\n                   border: 3px solid #ccc; border-radius: 10px; background: #fff; color: #222; cursor: pointer; }\n  #fbPop .fbKind.sel { border-color: var(--teal); background: #e8f4f6; font-weight: 700; }\n  #fbPop label { display: block; margin-top: 10px; }\n  #fbPop textarea { width: 100%; box-sizing: border-box; font-family: var(--font); font-size: 17px; padding: 8px; border: 2px solid #ccc; border-radius: 8px; margin-top: 4px; }\n  #fbPop .small { font-size: 15px; color: #555; margin: 6px 0 0; }\n  #fbPop .go { font-family: var(--font); font-size: 18px; font-weight: 700; padding: 8px 18px; margin-top: 12px; border-radius: 10px;\n               border: 3px solid var(--teal); background: var(--teal); color: #fff; cursor: pointer; }\n  #fbPop .go:disabled { opacity: 0.4; cursor: default; }\n  #fbPop .go.alt { background: #fff; color: var(--teal); }\n  #fbMsg { color: #a04000; margin: 8px 0 0; }\n  #fbMsg:empty { display: none; }\n  .stale { font-size: 15px; color: #8a5a00; }\n  .from { font-size: 15px; color: #555; margin-left: 8px; }\n  /* top bar: the same as the practice site's Home (2026-11-29) */\n  header { padding: 10px 20px 0; }\n  #topnav { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; padding-bottom: 8px; border-bottom: 3px solid var(--teal); }\n  #topnav button, #topnav a { font-family: var(--font); font-size: 17px; font-weight: 600; padding: 7px 14px; border: 3px solid var(--teal);\n               border-radius: 10px; background: #fff; color: var(--teal); cursor: pointer; text-decoration: none; line-height: 1.3; }\n  #topnav button.on { background: var(--teal); color: #fff; }\n  /* the vocab homework line and the word bars (same colors as the practice site's homework box) */\n  .hwline { border: 3px solid #E0A800; border-radius: 14px; background: #FFFBEA; padding: 8px 14px; margin: 10px 0; font-size: 17px;\n            display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }\n  .week { display: flex; gap: 5px; }\n  .week span { min-width: 30px; text-align: center; border: 2px solid #c9b46a; border-radius: 8px; padding: 1px 4px; font-size: 14px; background: #fff; }\n  .week span.done { background: #1e8449; border-color: #1e8449; color: #fff; }\n  .week span.today { outline: 3px solid #1a4f8b; outline-offset: 1px; }\n  .wbars { display: grid; grid-template-columns: auto 1fr auto; gap: 4px 10px; align-items: center; font-size: 16px; margin: 8px 0 4px; max-width: 520px; }\n  .wbar { height: 12px; border-radius: 6px; background: #e6e6e6; overflow: hidden; }\n  .wbar i { display: block; height: 100%; border-radius: 6px; background: var(--teal); }\n  /* Frayer model (2026-11-29): definition | picture, the word, examples | non-examples. One column on narrow screens. */\n  .frayer { display: grid; grid-template-columns: 1fr 1fr; grid-template-areas: \"def pic\" \"word word\" \"ex non\";\n            border: 3px solid var(--teal); border-radius: 16px; overflow: hidden; margin: 12px 0; background: #fff; }\n  .fx { padding: 8px 12px 12px; font-size: 17px; line-height: 1.35; min-height: 70px; }\n  .fx h4 { margin: 0 0 4px; font-size: 13px; color: var(--teal); text-transform: uppercase; letter-spacing: .5px; }\n  .fx ul { margin: 0; padding-left: 20px; } .fx li { margin: 2px 0; }\n  .fdef { grid-area: def; border-right: 2px solid #9fc9d2; } .fpic { grid-area: pic; text-align: center; }\n  .fex { grid-area: ex; border-right: 2px solid #9fc9d2; } .fnon { grid-area: non; }\n  .fpic svg { width: 100px; height: 100px; }\n  .fword { grid-area: word; display: flex; justify-content: center; border-top: 2px solid #9fc9d2; border-bottom: 2px solid #9fc9d2;\n           background: #F2F9FA; padding: 6px; }\n  .fword span { border: 3px solid var(--teal); border-radius: 999px; background: #fff; padding: 2px 22px; font-size: 24px; font-weight: 700; }\n  .fx.hid, .fword.hid span { background: repeating-linear-gradient(45deg, #FFF4D6, #FFF4D6 10px, #FFEBB0 10px, #FFEBB0 20px); }\n  .fx.hid .q, .fword.hid span { font-size: 30px; font-weight: 700; color: #8a5a00; display: block; text-align: center; }\n  .fx.hid h4 { color: #8a5a00; }\n  .fx .empty { color: #888; font-size: 15px; font-style: italic; }\n  .after { margin-top: 6px; } .after > p { margin: 10px 0 0; font-size: 15px; color: #555; }\n  .sortcards { display: grid; gap: 10px; margin: 10px 0; }\n  .scard { border: 3px solid #9fc9d2; border-radius: 12px; padding: 10px 14px; }\n  .scard p { margin: 0 0 8px; font-size: 19px; }\n  .scard .why { margin: 8px 0 0; font-size: 16px; background: var(--badbg); border-left: 5px solid var(--bad); padding: 6px 10px; border-radius: 6px; }\n  .scard .act { font-size: 17px; padding: 6px 14px; }\n  .scard.placed { display: none; }\n  .fx li.new { animation: pop .5s ease; } @keyframes pop { from { background: #E5F4EA; } to { background: transparent; } }\n  .qsym svg { width: 64px; height: 64px; display: block; }\n  .tsym svg { width: 30px; height: 30px; vertical-align: middle; margin-right: 6px; }\n  .choice.pic svg { width: 84px; height: 84px; display: block; margin: 0 auto; }\n  .choices.pics { grid-template-columns: repeat(3, 1fr); } .choices.pics .choice { text-align: center; }\n  @media (max-width: 560px) {\n    .frayer { grid-template-columns: 1fr; grid-template-areas: \"word\" \"def\" \"pic\" \"ex\" \"non\"; }\n    .fdef, .fex { border-right: none; } .fx { border-bottom: 2px solid #9fc9d2; } .fword { border-top: none; }\n  }\n"; d.head.appendChild(st);
  d.body.insertAdjacentHTML('afterbegin', "<header>\n  <nav id=\"topnav\"><a id=\"navHome\" hidden target=\"_top\">\ud83c\udfe0 Home</a><a id=\"navReview\" hidden target=\"_top\">Daily review</a><button id=\"navVocab\" class=\"on\">Vocab words</button><button id=\"navFb\" hidden>\ud83d\udea9 Report a problem</button></nav>\n</header>\n<main>\n  <div id=\"draft\" hidden>Draft: these practice items have not been checked by your teacher yet.</div>\n  <div id=\"app\"></div>\n  <div id=\"selftest\" hidden></div>\n  <div id=\"saved\" hidden></div>\n</main>\n<div id=\"fbPop\" hidden role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"fbTitle\"><div class=\"card\">\n  <h2 id=\"fbTitle\">Report a problem</h2>\n  <div id=\"fbForm\">\n    <p style=\"margin:0\">What's the problem? Pick one.</p>\n    <button class=\"fbKind\" data-k=\"unclear\">\ud83d\ude15 Something is unclear or confusing</button>\n    <button class=\"fbKind\" data-k=\"error\">\u26a0\ufe0f Something on the site is wrong (an error)</button>\n    <label for=\"fbNote\">Tell us more if you want (you can skip this):</label>\n    <textarea id=\"fbNote\" rows=\"3\" maxlength=\"500\"></textarea>\n    <p class=\"small\">Your teacher will see what you write and which screen you were on.</p>\n    <p id=\"fbMsg\"></p>\n    <button class=\"go\" id=\"fbSend\" disabled>Send</button> <button class=\"go alt\" id=\"fbCancel\">Cancel</button>\n  </div>\n  <div id=\"fbDone\" hidden><p style=\"margin:0\">Thanks! Your teacher will see this.</p><button class=\"go\" id=\"fbOk\">Close</button></div>\n</div></div>");
})();

(() => {
"use strict";
const $ = id => document.getElementById(id);
// inside the school Apps Script page, the page is told who is signed in (window.VOCAB_CTX) and can save to the Sheet
const CTX = window.VOCAB_CTX || {};
const ONLINE = !!(window.google && google.script && google.script.run);
const params = new URLSearchParams(ONLINE ? CTX.params || "" : location.search);
const SELFTEST = params.get("selftest") === "1";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- data ----------
const UNITS = window.VOCAB || {};
const UNIT_KEYS = Object.keys(UNITS);
if (!UNIT_KEYS.length) { $("app").textContent = "No word lists found."; return; }

// ---------- device storage ----------
// keys start with the student's email online, so two students sharing a Chromebook don't mix
const PRE = ONLINE && CTX.email ? CTX.email + ":" : "";
const store = {
  get(k, d) { try { const v = localStorage.getItem(PRE + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(PRE + k, JSON.stringify(v)); } catch (e) { } }
};
let NOW = () => Date.now();   // swapped by the self-test to fake the calendar
const today = () => Math.floor((NOW() - new Date(NOW()).getTimezoneOffset() * 60000) / 86400000);
const INTERVAL = [0, 0, 1, 3, 7, 14];   // days until due again, by box
const skey = k => "vocab-" + k + "-v1";
// ALL holds every unit's progress; unit / byName / S point at the unit being practised right now
let ALL = {}, unit, byName, S, homeKey;
if (!SELFTEST) UNIT_KEYS.forEach(k => { ALL[k] = store.get(skey(k), { words: {} }); });
function ctx(key) {   // switch to a unit (also used for one review question from another unit)
  unit = UNITS[key] || UNITS[UNIT_KEYS[0]];
  byName = {}; unit.words.forEach(w => byName[w.word] = w);
  S = ALL[unit.key] || (ALL[unit.key] = { words: {} });
}
function useUnit(key) {   // the unit the student picked
  ctx(key); homeKey = unit.key;
  if (!SELFTEST) store.set("vocab-unit", unit.key);
  $("draft").hidden = !!unit.reviewed;
}
const dirty = new Set();
function save() {
  if (SELFTEST) return;
  takeDevice(unit.key);
  S.sum = sumOf();   // read by the practice site's Home (word bars)
  putDevice(unit.key);
  dirty.add(unit.key); syncSoon();
}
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
const BUCKETS = ["rec", "tell", "recall", "apply", "explain"];
const gradedN = s => s.n || BUCKETS.reduce((n, k) => n + (s[k] || []).length, 0);   // times graded: only ever goes up
function mergeWord(a, b) {   // a = from the newer copy; the copy with more graded answers keeps its schedule (box, due...)
  if (!a || !b) return a || b;
  const out = Object.assign({}, gradedN(b) > gradedN(a) ? b : a);
  BUCKETS.forEach(k => { if (a[k] || b[k]) out[k] = mergeLog(a[k], b[k]).slice(-12); });
  out.met = !!(a.met || b.met);
  if (a.spell || b.spell) out.spell = ((b.spell || {}).tries || 0) > ((a.spell || {}).tries || 0) ? b.spell : a.spell;
  return out;
}
function mergeCopies(x, y) {
  const [a, b] = (y.updated || 0) > (x.updated || 0) ? [y, x] : [x, y], out = Object.assign({}, b, a), wa = a.words || {}, wb = b.words || {};
  out.words = {};
  new Set([...Object.keys(wa), ...Object.keys(wb)]).forEach(id => { out.words[id] = mergeWord(wa[id], wb[id]); });
  if (a.days || b.days) out.days = union(a.days, b.days).slice(-60);
  return out;
}
const base = {}, onDevice = {};   // by unit: the version of the Sheet's copy and of this device's copy that this tab has seen
function takeDevice(k) {   // another tab may have saved on this device since
  const d = store.get(skey(k), null);
  ALL[k].updated = Math.max(NOW(), (ALL[k].updated || 0) + 1, ((d || {}).updated || 0) + 1);   // first, so what was just done here counts as newer
  if (d && d.words && (d.updated || 0) !== (onDevice[k] || 0)) {
    ALL[k] = mergeCopies(ALL[k], d);
    if (unit && unit.key === k) S = ALL[k];
  }
}
function putDevice(k) { onDevice[k] = ALL[k].updated; store.set(skey(k), ALL[k]); }
function combine(k, theirs) {   // theirs = the Sheet's copy
  base[k] = theirs.updated || 0;
  const mine = ALL[k] || { words: {} }, both = mergeCopies(mine, theirs);
  if (sameCopy(both, theirs)) { ALL[k] = theirs; dirty.delete(k); }
  else { both.updated = Math.max(NOW(), (mine.updated || 0) + 1, base[k] + 1); ALL[k] = both; dirty.add(k); }
  const back = unit && unit.key; ctx(k); if (dirty.has(k)) S.sum = sumOf(); if (back) ctx(back);
  putDevice(k);
}
if (!SELFTEST) UNIT_KEYS.forEach(k => { onDevice[k] = ALL[k].updated || 0; });
function ws(w) {
  return S.words[w.id] || (S.words[w.id] = { met: false, box: 0, due: 0, rec: [], tell: [], recall: [], apply: [], explain: [], last: "", spell: null });
}
// where results go: the device log, and (online) a queue that is sent to the teacher's Sheet
const Q = store.get("vocab-queue", { answers: [], sessions: [] });
function recordResult(r) {
  if (SELFTEST) return;
  const log = store.get("vocab-log", []); log.push(r); store.set("vocab-log", log.slice(-500));
  if (!ONLINE) return;
  if (r.type === "session") Q.sessions.push({ unit: r.unit, n: r.n, right: r.right, at: r.at });
  else Q.answers.push(Object.assign({ unit: r.unit, word: r.word, step: r.type, ok: !!r.ok, hinted: !!r.hinted, at: r.at }, r.pick ? { pick: r.pick } : {}));
  store.set("vocab-queue", Q); syncSoon();
}

// ---------- saving to the teacher's Sheet (online only) ----------
let syncTimer = null, syncing = false;
function showSaved(state) {
  if (!ONLINE) return;
  const el = $("saved"); el.hidden = false; el.className = state;
  el.textContent = { ok: "Saved ✓", busy: "Saving…", err: "Not saved yet. Will try again." }[state];
}
function syncSoon(ms) {
  if (!ONLINE || SELFTEST) return;
  clearTimeout(syncTimer); syncTimer = setTimeout(sync, ms == null ? 1500 : ms);
}
function sync() {
  if (syncing) return syncSoon(1000);
  const keys = [...dirty], nA = Q.answers.length, nS = Q.sessions.length;
  if (!keys.length && !nA && !nS) return;
  const units = {};
  keys.forEach(k => { units[k] = { state: JSON.stringify(ALL[k]), levels: JSON.stringify(levelsOf(k)), base: base[k] || 0 }; });
  const sent = keys.map(k => [k, ALL[k].updated]);
  syncing = true; showSaved("busy");
  google.script.run
    .withSuccessHandler(r => {
      const old = (r && r.old) || {};   // units not saved, because the Sheet had a copy this tab hadn't seen
      syncing = false;
      Q.answers.splice(0, nA); Q.sessions.splice(0, nS); store.set("vocab-queue", Q);
      sent.forEach(([k, u]) => {
        if (k in old) { let t = null; try { t = JSON.parse(old[k]); } catch (e) { } if (t && t.words) combine(k, t); else base[k] = Number((t || {}).updated) || 0; return; }
        base[k] = u; if (ALL[k].updated === u) dirty.delete(k);   // changed again meanwhile -> send again
      });
      showSaved(dirty.size ? "busy" : "ok");
      if (dirty.size || Q.answers.length || Q.sessions.length) syncSoon(); else lessonReady();
    })
    .withFailureHandler(() => { syncing = false; showSaved("err"); syncSoon(15000); })
    .saveMine({ units, answers: Q.answers.slice(0, nA), sessions: Q.sessions.slice(0, nS) });
}
// each met word's two track levels, due day and box, so the teacher's Summary can work out decay on the day it's refreshed
function levelsOf(k) {
  const back = unit.key; ctx(k);
  const out = {};
  unit.words.forEach(w => { const s = ws(w); if (s.met) out[w.word] = [knowRaw(w), useRaw(w), s.due, s.box]; });
  ctx(back);
  return out;
}

// ---------- homework days (Adam, 2026-11-29; replaces points) ----------
// Vocab is its own homework track: 5 days a week, every week. A day counts when a Practice session's last question is answered
// (spelling doesn't count); more sessions that day help the words, not the day count.
const VOCAB_GOAL = 5, DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekStart = d => d - (d + 3) % 7;   // day numbers count from Thu 1 Jan 1970, so this lands on Monday
function allDays() { const s = new Set(); Object.values(ALL).forEach(u => (u.days || []).forEach(d => s.add(d))); return [...s]; }
function recordDay() {   // S = the unit just practised
  const d = today(), days = S.days || (S.days = []);
  if (!days.includes(d)) { days.push(d); S.days = days.slice(-60); }
}
function daysLine() {
  const t = today(), w0 = weekStart(t), days = allDays(), n = days.filter(d => d >= w0 && d <= w0 + 6).length;
  return `<div class="hwline"><b>Vocab homework this week</b><span class="week">${DAY_NAMES.map((nm, i) => { const on = days.includes(w0 + i);
    return `<span class="${on ? "done" : ""}${w0 + i === t ? " today" : ""}">${nm}${on ? " ✓" : ""}</span>`; }).join("")}</span>` +
    `<span><b>${n} of ${VOCAB_GOAL} days</b>${n >= VOCAB_GOAL ? " 🎉 Goal reached!" : days.includes(t) ? " · today ✓" : ""}</span></div>`;
}
// word bars: how many of the unit's words a student has met, can remember (Know it done) and can use (Use it done)
function sumOf() {
  const met = unit.words.filter(w => ws(w).met);
  return { met: met.length, remember: met.filter(w => know(w) === 3).length, use: met.filter(w => use(w) >= 1).length, total: unit.words.length };
}
function wordBars(x) {
  const row = (name, n) => `<span>${name}</span><div class="wbar" role="img" aria-label="${n} of ${x.total}"><i style="width:${x.total ? Math.round(100 * n / x.total) : 0}%"></i></div><span>${n} of ${x.total}</span>`;
  return `<div class="wbars">${row("Met", x.met)}${row("Can remember", x.remember)}${row("Can use", x.use)}</div>`;
}

// ---------- levels: two tracks per word (Adam, 2026-11-26; see CLASS-WEBSITE.md § Vocab practice) ----------
// Know it (memory): Pick it -> Tell apart -> Remember it (typed from memory, spelling forgiven; was "Type it" until 2026-11-29).  Use it (understanding): Use it -> Explain.
// The tracks are separate, so a student can show they can use a word before they can type it.
// A step counts when its last try was right; Remember it and Use it need right answers on 2 different days (half after 1).
// (The paper self-check keeps M / C / B as the students' own rating.)
const okDays = arr => new Set((arr || []).filter(r => r.ok).map(r => r.d)).size;
const lastOk = arr => !!arr && arr.length > 0 && arr[arr.length - 1].ok;
const KNOW = [0, 1, 2, 2.5, 3], USE = [0, 0.5, 1, 2];   // the notches on each track
function knowRaw(w) {   // 0 not yet · 1 Pick it · 2 Tell apart · 2.5 Remember it (1 day) · 3 Remember it (2 days)
  const s = ws(w);
  if (lastOk(s.recall)) return okDays(s.recall) >= 2 ? 3 : 2.5;
  if (lastOk(s.tell)) return 2;
  return lastOk(s.rec) ? 1 : 0;
}
function useRaw(w) {    // 0 not yet · 0.5 Use it (1 day) · 1 Use it (2 days) · 2 Explain
  const s = ws(w);
  const u = lastOk(s.apply) ? (okDays(s.apply) >= 2 ? 1 : 0.5) : 0;
  return u === 1 && lastOk(s.explain) ? 2 : u;
}
// decay: a word overdue by more than its own spacing (at least 3 days) drops one notch on each track until it's answered right again
const isStale = w => { const s = ws(w); return s.met && s.due < today() - Math.max(3, INTERVAL[Math.min(s.box, 5)]); };
const notch = (steps, v) => steps[Math.max(0, steps.indexOf(v) - 1)];
const know = w => isStale(w) ? notch(KNOW, knowRaw(w)) : knowRaw(w);
const use = w => isStale(w) ? notch(USE, useRaw(w)) : useRaw(w);
const KNOW_STEPS = ["Pick it", "Tell apart", "Remember it"], USE_STEPS = ["Use it", "Explain"];
// one dot per step: full when reached, half when right on 1 day of the 2 needed
const dots = (v, n) => `<span class="dots">${Array.from({ length: n }, (_, i) => v >= i + 1 ? '<span class="f">●</span>' : v >= i + 0.5 ? '<span class="h">◐</span>' : '<span class="e">○</span>').join("")}</span>`;
const stepName = (v, steps) => v === 0 ? "not yet" : steps[Math.ceil(v) - 1] + (v % 1 ? " (once)" : "");
const knowCell = w => { const v = know(w); return `${dots(v, 3)} <span class="stepname">${stepName(v, KNOW_STEPS)}</span>`; };
const useCell = w => { const v = use(w); return `${dots(v, 2)} <span class="stepname">${stepName(v, USE_STEPS)}</span>`; };
const TRACK_KEY = `<b>Know it:</b> Pick it → Tell apart → Remember it. <b>Use it:</b> Use it → Explain.<br>● done · ◐ right once, needs another day · ○ not yet`;

// ---------- reading aloud ----------
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>' +
  '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const DIR_WORD = { N: "north", S: "south", E: "east", W: "west" };
function spoken(t) {
  return String(t).replace(/(\d)\s*[°º]\s*([NSEW])\b/g, (m, d, c) => `${d} degrees ${DIR_WORD[c]}`)
    .replace(/[°º]F/g, " degrees").replace(/[°º]/g, " degrees").replace(/_{2,}/g, " blank ").replace(/·/g, "")
    .replace(/\bNYC\b/g, "New York City").replace(/[✓→←]/g, " ").replace(/\s+/g, " ").trim();
}
const sentences = parts => parts.filter(Boolean).map(p => String(p).trim()).reduce((a, p) => !a ? p : a + (/[.?!:]$/.test(a) ? " " : ". ") + p, "");
let sayingBtn = null;
const HAS_SPEECH = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
if (!HAS_SPEECH) document.body.classList.add("nospeech"); else speechSynthesis.getVoices();
function stopSpeech() { if (HAS_SPEECH) speechSynthesis.cancel(); if (sayingBtn) sayingBtn.classList.remove("on"); sayingBtn = null; }
function speak(btn, text) {
  if (!HAS_SPEECH) return;
  if (btn && sayingBtn === btn) { stopSpeech(); return; }
  stopSpeech();
  if (!text) return;
  const u = new SpeechSynthesisUtterance(spoken(text));
  u.lang = "en-US"; u.rate = 0.9;
  const vs = speechSynthesis.getVoices().filter(v => /^en(-|_)US/i.test(v.lang));
  const v = vs.find(v => /Google/.test(v.name)) || vs[0]; if (v) u.voice = v;
  u.onend = u.onerror = () => { if (btn && sayingBtn === btn) { btn.classList.remove("on"); sayingBtn = null; } };
  if (btn) { sayingBtn = btn; btn.classList.add("on"); }
  speechSynthesis.speak(u);
}
const sayBtn = id => `<button class="say" id="${id}" title="Read aloud" aria-label="Read aloud">${SPEAKER}</button>`;
function bindSay(id, fn) { const b = $(id); if (b) b.onclick = () => speak(b, fn()); }

// ---------- matching typed answers (spelling forgiven) ----------
const norm = s => String(s).toLowerCase().replace(/\([^)]*\)/g, "").replace(/^\s*(the|a|an)\s+/, "").replace(/[^a-z]/g, "");
function osa(a, b) {   // edit distance; swapping two neighbouring letters counts as one
  const d = [];
  for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const answersOf = w => [...new Set([w.word, ...(w.answers || [])].map(norm).filter(Boolean))];
const tolerance = n => n <= 5 ? 1 : n <= 9 ? 2 : 3;
function judge(w, input) {
  const t = norm(input);
  if (!t) return null;
  const near = x => answersOf(x).reduce((b, a) => { const d = osa(t, a); return d < b.d ? { d, a } : b; }, { d: Infinity, a: "" });
  const mine = near(w);
  let other = null, od = Infinity;
  for (const x of unit.words) if (x !== w) { const n = near(x); if (n.d < od) { od = n.d; other = x; } }
  if (mine.d === 0) return { ok: true, exact: true };
  if (mine.d <= tolerance(mine.a.length) && mine.d < od) return { ok: true, exact: false };
  return { ok: false, other: od <= tolerance(norm(other ? other.word : "").length) && od < mine.d ? other : null };
}
const spellOf = w => (w.spell || w.word.replace(/\s*\([^)]*\)/g, "")).trim();
const spellNorm = s => String(s).toLowerCase().replace(/[-\s]+/g, " ").trim();

// ---------- building one practice item ----------
// fw / fb: the Frayer questions (2026-11-29). fw (word hidden) sits with Pick it in boxes 0-1; fb (one box hidden) with Tell apart in boxes 1-2.
const TYPES_BY_BOX = [["mw", "wm", "fw"], ["mw", "wm", "yn", "pair", "fw", "fb"], ["yn", "pair", "recall", "apply", "fb"],
                      ["recall", "apply", "explain"], ["recall", "apply", "explain"], ["recall", "apply", "explain"]];
const TAG = { mw: "Which word?", wm: "What does it mean?", pair: "Which one?", yn: "Example or not?",
              recall: "Type the word", apply: "Use it", explain: "Finish the sentence", fw: "Which word is this?", fb: "What goes here?" };
const confusableOf = w => byName[w.confusable] || null;
const linkedTo = w => unit.words.filter(x => x !== w && (x.confusable === w.word || w.confusable === x.word));
function available(w, type) {
  const c = confusableOf(w);
  return { mw: true, wm: true, recall: true, yn: (w.yes.length + w.no.length) > 0, pair: !!(c && (w.yes.length || c.yes.length)),
           apply: !!w.situation, explain: !!w.explain, fw: w.yes.length + w.no.length > 0, fb: fbHides(w).length > 0 }[type];
}
function typesFor(w) {
  const box = Math.min(ws(w).box, 5);
  const t = TYPES_BY_BOX[box].filter(x => available(w, x));
  return t.length ? t : ["mw"];
}
function chooseType(w) {
  const t = typesFor(w), last = ws(w).last;
  const fresh = t.filter(x => x !== last);
  return pick(fresh.length ? fresh : t);
}
// 'overlaps': one word is a kind of the other (heat is kinetic energy), so it is never offered as a wrong choice
const overlapping = (a, b) => (a.overlaps || []).includes(b.word) || (b.overlaps || []).includes(a.word);
function distractors(w, n, hard) {
  const close = linkedTo(w).filter(x => !overlapping(w, x));
  let pool = shuffle(unit.words.filter(x => x !== w && !close.includes(x) && !overlapping(w, x)));
  pool = hard ? shuffle(close.slice()).concat(pool) : pool;
  return pool.slice(0, n);
}
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const meaningWhy = x => `${cap(x.word)} means: ${x.meaning}`;
// the clue used when the word itself is hidden: a short 'recall' line if there is one, else the meaning
const clueOf = w => w.recall && !/_{2,}/.test(w.recall) ? w.recall : w.meaning;
// the spelling clue: its own 'spellclue' line if there is one (e.g. when only part of a heading is spelled)
const spellClue = w => w.spellclue || clueOf(w);
// does a clue give the word away? (any 5-letter start of a word in the answer, e.g. "tempe", "direc", "hemis")
const toks = a => a.toLowerCase().replace(/\([^)]*\)/g, "").split(/[^a-z]+/).filter(x => x.length >= 4);
function leaks(text, w) {   // a word shared with another answer ("sunlight") doesn't give anything away
  const t = String(text).toLowerCase();
  const shared = new Set(unit.words.filter(x => x !== w).flatMap(x => [x.word, ...(x.answers || [])].flatMap(toks)));
  return [w.word, ...(w.answers || [])].some(a => toks(a).some(tok => !shared.has(tok) && t.includes(tok.slice(0, 5))));
}
// ---------- Frayer model + symbols (2026-11-29) ----------
const SYM = window.VOCAB_SYMBOLS || {};
const symOf = w => SYM[w.id] || "";
// which 2 examples and 2 non-examples a Frayer shows (picked once per screen, so the after-answer model matches)
const frayerData = w => ({ ex: shuffle(w.yes.slice()).slice(0, 2), non: shuffle(w.no.slice()).slice(0, 2) });
// hide every word in a text that would give the word away ("rotates" in an example of rotation)
function maskLeaks(text, w) {
  const shared = new Set(unit.words.filter(x => x !== w).flatMap(x => [x.word, ...(x.answers || [])].flatMap(toks)));
  const pre = [w.word, ...(w.answers || [])].flatMap(toks).filter(t => !shared.has(t)).map(t => t.slice(0, 5));
  return String(text).replace(/[A-Za-z][A-Za-z'-]*/g, m => pre.some(x => m.toLowerCase().includes(x)) ? "___" : m);
}
// hide: "word" | "def" | "pic" | "ex" | "non" shows a ? box. sort: the examples boxes start empty (the word card's sort).
function frayer(w, d, hide, sort) {
  const T = t => hide === "word" ? maskLeaks(t, w) : t;
  const box = (k, cls, title, inner) => hide === k
    ? `<div class="fx ${cls} hid"><h4>${title}</h4><span class="q">?</span></div>`
    : `<div class="fx ${cls}"><h4>${title}</h4>${inner}</div>`;
  const list = (arr, id) => sort ? `<ul id="${id}"></ul><p class="empty" id="${id}Empty">Sort the cards below.</p>`
    : arr.length ? `<ul>${arr.map(t => `<li>${esc(T(t))}</li>`).join("")}</ul>` : `<p class="empty">none yet</p>`;
  const def = hide === "word" ? clueOf(w) : w.meaning;   // word hidden: the short clue, so "hemi = half" can't give it away (2026-12-17)
  return `<div class="frayer">${box("def", "fdef", "Definition", `<div>${esc(T(def))}</div>`)}` +
    box("pic", "fpic", "Picture", symOf(w) || `<p class="empty">no picture yet</p>`) +
    `<div class="fword${hide === "word" ? " hid" : ""}"><span>${hide === "word" ? "?" : esc(w.word)}</span></div>` +
    box("ex", "fex", "Examples", list(d.ex, "fxEx")) + box("non", "fnon", "Non-examples", list(d.non.map(n => n.text), "fxNon")) + `</div>`;
}
const frayerSay = (w, d, hide) => sentences([hide !== "def" && hide !== "word" ? "Definition: " + w.meaning : hide === "word" ? "Definition: " + maskLeaks(clueOf(w), w) : "",
  hide !== "ex" && d.ex.length ? "Examples: " + d.ex.map(t => hide === "word" ? maskLeaks(t, w) : t).join(". ") : "",
  hide !== "non" && d.non.length ? "Non-examples: " + d.non.map(n => hide === "word" ? maskLeaks(n.text, w) : n.text).join(". ") : ""]);
// the boxes a "What goes here?" question can hide for this word (each needs 2 other words that have something to show)
function fbHides(w) {
  const h = ["def"];
  if (symOf(w)) h.push("pic");
  if (w.yes.length) h.push("ex");
  return h;
}
// a non-example's reason is shown only if it doesn't name a word the student hasn't met yet ("it is releasing heat"
// on the absorb card, before release); otherwise the page falls back to the definition (Adam, 2026-11-29)
const whyOK = (why, w) => !!why && !unit.words.some(x => x !== w && !ws(x).met && leaks(why, x));
function makeItem(w, type) {
  const hard = ws(w).box >= 1;
  if (type === "mw") {
    const opts = [w, ...distractors(w, 3, hard)];
    return { type, w, ask: "Which word means:", big: clueOf(w),
      choices: shuffle(opts.map(x => ({ text: x.word, ok: x === w, why: meaningWhy(x) }))) };
  }
  if (type === "wm") {
    const opts = [w, ...distractors(w, 3, hard)];
    return { type, w, ask: "What does this word mean?", big: w.word,
      choices: shuffle(opts.map(x => ({ text: clueOf(x), ok: x === w, why: x === w ? meaningWhy(w) : `That one is "${x.word}".` }))) };
  }
  if (type === "pair") {
    const c = confusableOf(w);
    const fromC = c.yes.length && (!w.yes.length || Math.random() < 0.5);
    const ans = fromC ? c : w, cue = pick(ans.yes);
    return { type, w, ans, ask: "Which word fits?", big: cue,
      choices: shuffle([w, c].map(x => ({ text: x.word, ok: x === ans, why: meaningWhy(x) }))) };
  }
  if (type === "yn") {
    const useYes = w.yes.length && (!w.no.length || Math.random() < 0.5);
    const ex = useYes ? { text: pick(w.yes), why: "" } : pick(w.no);
    const right = useYes ? `Yes. ${ex.text}: that is ${w.called || w.word}. ${meaningWhy(w)}` : `No. ${whyOK(ex.why, w) ? ex.why[0].toUpperCase() + ex.why.slice(1) + "." : ""} ${meaningWhy(w)}`;
    return { type, w, ask: w.called ? `Is this ${w.called}?` : `Is this an example of ${w.word}?`, big: ex.text, yn: true,
      choices: [{ text: "Yes", ok: !!useYes, why: right }, { text: "No", ok: !useYes, why: right }] };
  }
  if (type === "apply") {
    const opts = [w, ...distractors(w, 3, true)];
    return { type, w, ask: "Which word fits this situation?", big: w.situation,
      choices: shuffle(opts.map(x => ({ text: x.word, ok: x === w, why: meaningWhy(x) }))) };
  }
  if (type === "explain") {
    const list = w.explains || [w.explain], s = ws(w), e = list[(s.exk || 0) % list.length], full = end => e.stem.replace(/_{2,}/, end);
    s.exk = ((s.exk || 0) + 1) % list.length;   // because, but and so take turns (Adam, 2026-11-29)
    return { type, w, ask: "Pick the ending that makes the sentence true.", big: e.stem.replace(/_{2,}/, "______"),
      choices: shuffle([{ text: e.right, ok: true, why: "" }, ...e.wrong.map(t => ({ text: t, ok: false, why: "" }))])
        .map(c => Object.assign(c, { why: `The sentence that is true: ${full(e.right)}` })) };
  }
  if (type === "fw") {
    const d = frayerData(w), opts = [w, ...distractors(w, 3, hard)];
    return { type, w, fd: d, ask: "Which word is this Frayer model about?", big: "", frayer: frayer(w, d, "word"), say: frayerSay(w, d, "word"),
      choices: shuffle(opts.map(x => ({ text: x.word, ok: x === w, why: meaningWhy(x) }))) };
  }
  if (type === "fb") {
    const d = frayerData(w), hide = pick(fbHides(w));
    const has = x => hide === "pic" ? !!symOf(x) : hide === "ex" ? x.yes.length > 0 && !x.yes.some(t => w.yes.includes(t)) : true;
    const others = distractors(w, unit.words.length, hard).filter(has).slice(0, 2);
    const show = x => hide === "def" ? { text: x.meaning } : hide === "pic" ? { text: x.word + " picture", html: symOf(x) }
      : { text: (x === w ? d.ex : shuffle(x.yes.slice()).slice(0, 2)).join(" · ") };
    const where = { def: "the definition", pic: "the picture", ex: "the examples" }[hide];
    return { type, w, fd: d, hide, ask: `What goes in the ? box: ${where}?`, big: "", frayer: frayer(w, d, hide), say: frayerSay(w, d, hide),
      pics: hide === "pic", choices: shuffle([w, ...others].map(x => Object.assign(show(x), { ok: x === w,
        why: x === w ? `That one is right for ${w.word}.` : `That one goes with "${x.word}".` }))) };
  }
  // recall: typed
  const prompt = w.recall || w.meaning;
  return { type: "recall", w, ask: "Type the word that means:", big: prompt, typed: true };
}

// ---------- scheduling ----------
function grade(it, ok, hinted) {
  const s = ws(it.w), t = today();
  const bucket = { mw: "rec", wm: "rec", fw: "rec", pair: "tell", yn: "tell", fb: "tell", recall: "recall", apply: "apply", explain: "explain" }[it.type];
  const hist = s[bucket] || (s[bucket] = []);
  s.n = gradedN(s) + 1;
  hist.push({ d: t, ok: ok && !hinted, s: secOf(NOW()) }); if (hist.length > 12) hist.shift();
  s.last = it.type;
  let again = false;
  if (!it.retry) {
    // a new word can climb to box 2 on its first day; after that, at most one box per day,
    // so repeats inside one session don't count as spacing
    if (ok && !hinted) { if (s.box < 2 || s.upDay !== t) { s.box = Math.min(5, s.box + 1); s.upDay = t; s.due = t + INTERVAL[s.box]; } }
    else if (ok) { s.due = t + Math.min(1, INTERVAL[s.box]); }
    else { s.box = Math.min(s.box, 1); s.due = t; again = true; }
  }
  // a typed answer's tries that weren't spelled exactly (wrong ones, and misspellings that were accepted) go to the Sheet's
  // Picked column, so real misspellings can be looked at (Adam, 2026-12-17). When Right is TRUE, the last one was accepted.
  const pick = (it.missed || []).join(" | ");
  recordResult({ unit: unit.key, word: it.w.word, type: it.type, ok, hinted: !!hinted, day: t, at: NOW(), ...(pick ? { pick } : {}) });
  save();
  return again;
}
// due words from the other units this student has started, oldest first (each at most once a session)
function otherDue(n) {
  const t = today(), back = unit.key, out = [];
  Object.keys(UNITS).filter(k => k !== back).forEach(k => {
    ctx(k);
    unit.words.filter(w => ws(w).met && ws(w).due <= t).forEach(w => out.push({ w, u: k, due: ws(w).due }));
  });
  ctx(back);
  return out.sort((a, b) => a.due - b.due).slice(0, n);
}
function buildSession(force) {
  const t = today(), W = unit.words, PER = 3, NEW = 3;
  const others = otherDue(3), MAX = 10 - others.length;
  const met = W.filter(w => ws(w).met);
  const due = met.filter(w => ws(w).due <= t).sort((a, b) => ws(a).due - ws(b).due || ws(a).box - ws(b).box);
  const fresh = W.filter(w => !ws(w).met).slice(0, NEW);
  if (!force && !due.length && !fresh.length && !others.length) return null;
  const count = new Map(), list = [];
  const add = w => { if (list.length >= MAX || (count.get(w) || 0) >= PER) return false; count.set(w, (count.get(w) || 0) + 1); list.push(w); return true; };
  due.forEach(add);
  fresh.forEach(add);
  const extra = [...due, ...fresh, ...met.filter(w => !due.includes(w)).sort((a, b) => ws(a).box - ws(b).box || ws(a).due - ws(b).due)];
  for (let round = 0; round < PER && list.length < MAX; round++) extra.forEach(add);
  // order: round by round, so the same word never comes twice in a row
  const rounds = [];
  const seen = new Map();
  list.forEach(w => { const r = seen.get(w) || 0; seen.set(w, r + 1); (rounds[r] = rounds[r] || []).push(w); });
  const order = [];
  rounds.forEach((r, i) => {
    const rr = i === 0 ? r : shuffle(r.slice());
    if (order.length && rr[0] === order[order.length - 1].w) {
      if (rr.length > 1) rr.push(rr.shift());
      else {   // a round with one word that was just asked: put it earlier, between two other words
        const w = rr.shift(); let at = order.length - 1;
        while (at > 0 && (order[at].w === w || order[at - 1].w === w)) at--;
        order.splice(at, 0, { kind: "q", w, u: homeKey });
      }
    }
    rr.forEach(w => order.push({ kind: "q", w, u: homeKey }));
  });
  // review words from other units go in evenly spread out
  const len = order.length;
  others.forEach((o, i) => order.splice(Math.round((i + 1) * len / (others.length + 1)) + i, 0, { kind: "q", w: o.w, u: o.u }));
  // a new word's card goes one item before its first question when possible
  fresh.forEach(w => {
    const at = order.findIndex(e => e.kind === "q" && e.w === w);
    if (at < 0) return;
    order.splice(Math.max(0, at - 1), 0, { kind: "meet", w, u: homeKey });
  });
  const words = new Map();
  order.forEach(e => words.set(e.w, e.u));
  return { queue: order, i: 0, right: 0, total: 0, redone: new Set(), words };
}

// ---------- pick up where you left off (Adam, 2026-12-01) ----------
// A practice in progress is kept on this device (one per unit), so a student who leaves partway gets the same practice back
// that day. An answered question isn't asked again, even if they left before pressing Next. Home (U3-Practical-Practice.html,
// vocabLeft) reads d, n, of and done from the same note, so change both pages together.
const nowKey = k => "vocab-now-" + k;
function packSession(s, at) {   // at = the next item to show
  const qs = s.queue.filter(e => e.kind === "q").length, n = s.queue.slice(0, at).filter(e => e.kind === "q").length;
  return { id: s.id, d: today(), n, of: qs, i: at, right: s.right, total: s.total, redone: [...s.redone].map(w => w.id),
    q: s.queue.map(e => ({ k: e.kind, u: e.u, w: e.w.id, t: e.type, r: e.retry ? 1 : 0 })) };
}
function unpackSession(p) {   // null = nothing to pick up (none, finished, another day, or a word that's no longer on the list)
  if (!p || p.done || p.d !== today() || !Array.isArray(p.q) || !(p.i < p.q.length)) return null;
  const back = unit.key, queue = [], words = new Map(), carded = new Set();
  let i = p.i, ok = true;
  p.q.forEach((e, j) => {
    const w = UNITS[e.u] && UNITS[e.u].words.find(x => x.id === e.w);
    if (!w) { ok = false; return; }
    ctx(e.u);
    if (j >= p.i && e.k === "meet") carded.add(w);
    // progress from another device can be missing a word this practice already showed: show its card before its question
    if (j >= p.i && e.k === "q" && !ws(w).met && !carded.has(w)) { carded.add(w); queue.push({ kind: "meet", w, u: e.u }); }
    const item = { kind: e.k, w, u: e.u };
    if (e.t && available(w, e.t)) item.type = e.t;
    if (e.r) item.retry = true;
    queue.push(item); words.set(w, e.u);
  });
  ctx(back);
  if (!ok) return null;
  const redone = new Set([...words.keys()].filter(w => (p.redone || []).includes(w.id)));
  return { id: p.id, queue, i, right: p.right, total: p.total, redone, words };
}
function leftOff() {   // today's unfinished practice in this unit, or null
  const p = SELFTEST ? null : store.get(nowKey(homeKey), null);
  return unpackSession(p) && p;
}
function keepPlace(at) {
  if (SELFTEST || !sess.id) return;
  const p = store.get(nowKey(homeKey), null);
  // another tab finished this practice, got further in it, or started a newer one: leave its note alone
  if (p && p.d === today() && (p.id !== sess.id || p.done || p.i > at)) return;
  store.set(nowKey(homeKey), packSession(sess, at));
}
// A practice counts as soon as its last question is answered, even without pressing Next (Adam, 2026-12-01), and only once.
function countSession() {
  if (!sess.total || sess.counted) return;
  sess.counted = true;
  const back = unit.key, p = SELFTEST ? null : store.get(nowKey(homeKey), null), mine = !!(p && sess.id && p.id === sess.id);
  ctx(homeKey);
  if (!(mine && p.done)) recordResult({ unit: homeKey, type: "session", n: sess.total, right: sess.right, day: today(), at: NOW() });
  recordDay(); save();
  if (mine) store.set(nowKey(homeKey), { id: sess.id, d: today(), done: 1 });
  syncSoon(0);
  ctx(back);   // the feedback still on the screen may be for a word from another unit
}

// ---------- screens ----------
let sess = null;
function home() {
  if (lessonsLock()) return lockScreen();
  stopSpeech(); sess = null; ctx(homeKey);
  const t = today(), W = unit.words;
  const due = W.filter(w => ws(w).met && ws(w).due <= t).length, fresh = W.filter(w => !ws(w).met).length;
  const nMet = W.length - fresh, nOld = otherDue(3).length, left = leftOff(), extra = allDays().includes(t);
  const unitPick = UNIT_KEYS.length > 1 ? `<p><label>Unit: <select id="unitSel">${UNIT_KEYS.map(k => `<option value="${k}"${k === unit.key ? " selected" : ""}>${esc(UNITS[k].title)}</option>`).join("")}</select></label></p>` : "";
  $("app").innerHTML = `
    <h2>${esc(unit.title)} words</h2>${unitPick}
    <p class="muted">Ready today: ${due}${nOld ? ` (+${nOld} from other units)` : ""} · New words left: ${fresh}</p>
    ${daysLine()}
    ${nMet ? `<p style="margin:8px 0 0"><b>My words</b></p>${wordBars(sumOf())}` : ""}
    ${left ? `<button class="bigbtn unfin" id="goPractice">Keep going →<span><b>${extra ? "Extra practice" : "Not finished yet"}: ${left.n} of ${left.of}</b>. Pick up where you left off.</span></button>`
      : `<button class="bigbtn" id="goPractice">Practice<span>10 questions. This is your vocab homework. Words you miss come back sooner.</span></button>`}
    <button class="bigbtn" id="goSpell">Spelling (extra)<span>Hear a word, type it. Not part of the homework.</span></button>
    <button class="bigbtn" id="goWords">My words<span>Where you are with each word you've met.</span></button>
    <p class="muted">${ONLINE ? "Your progress is saved to your school account." : "Your progress is saved on this device."}</p>`;
  if ($("unitSel")) $("unitSel").onchange = e => { useUnit(e.target.value); home(); };
  $("goPractice").onclick = () => startPractice(false);
  $("goSpell").onclick = startSpelling;
  $("goWords").onclick = myWords;
}
function startPractice(force) {
  if (lessonsLock() && !store.get(nowKey(homeKey), null)) return lockScreen();   // a practice already started can be finished
  // nothing due today -> the same 10 questions from words already met, so the homework can always be done (2026-11-29)
  sess = SELFTEST ? null : unpackSession(store.get(nowKey(homeKey), null));
  if (!sess) {
    sess = buildSession(force) || buildSession(true);
    if (sess && !SELFTEST) { sess.id = NOW() + "-" + Math.random().toString(36).slice(2, 8); store.set(nowKey(homeKey), packSession(sess, 0)); }
  }
  if (!sess) { $("app").innerHTML = `<p>No words in this unit yet.</p>`; return; }
  next();
}
const qCount = () => sess.queue.filter(e => e.kind === "q").length;
const qDone = () => sess.queue.slice(0, sess.i).filter(e => e.kind === "q").length;
function next() {
  stopSpeech();
  const e = sess.queue[sess.i];
  if (!e) return endSession();
  ctx(e.u);   // a review word from another unit is asked inside its own unit
  if (e.kind === "meet") { keepPlace(sess.i); return showMeet(e.w); }
  const type = e.type || chooseType(e.w);
  e.type = type; keepPlace(sess.i);
  showItem(Object.assign(makeItem(e.w, type), { retry: !!e.retry }));
}
function header(tag) {
  const from = unit.key !== homeKey ? `<span class="from">Review from ${esc(unit.title)}</span>` : "";
  return `<div class="top"><span><span class="tag">${esc(tag)}</span>${from}</span><span class="prog">${Math.min(qDone() + 1, qCount())} of ${qCount()}</span></div>`;
}
function meetHTML(w) {
  return `<div class="sayrow"><div><p class="word">${esc(w.word)}</p>${w.say ? `<p class="syl">${esc(w.say)}</p>` : ""}</div>${sayBtn("sayMeet")}</div>
    ${w.parts ? `<p><b>Word parts:</b> ${esc(w.parts)}</p>` : ""}${w.tip ? `<p><b>Tip:</b> ${esc(w.tip)}</p>` : ""}
    <p><b>Example:</b> ${esc(w.example)}</p>`;
}
// the new-word card: a Frayer model with the definition and picture filled in; the student sorts 4 cards into
// Examples / Non-examples. A wrong press shows why and the card stays. Teaching, not graded (nothing is recorded).
function showMeet(w) {
  const d = frayerData(w);
  const cards = shuffle([...d.ex.map(t => ({ text: t, ex: true, why: "" })), ...d.non.map(n => ({ text: n.text, ex: false, why: n.why }))]);
  $("app").innerHTML = `<div class="top"><span class="tag">New word</span><span class="prog"></span></div>
    <div class="card meet">${meetHTML(w)}${frayer(w, d, null, true)}
    ${cards.length ? `<p><b>Sort each card:</b> ${w.called ? `is it ${esc(w.called)}` : `is it an example of ${esc(w.word)}`}, or not?</p>` : ""}
    <div class="sortcards">${cards.map((c, i) => `<div class="scard" id="sc${i}"><p>${esc(c.text)}</p>
      <button class="act soft" data-i="${i}" data-ex="1">✓ Example</button> <button class="act soft" data-i="${i}" data-ex="0">✗ Not an example</button>
      <p class="why" hidden></p></div>`).join("")}</div></div>
    <div class="row"><button class="act" id="next"${cards.length ? " hidden" : ""}>Got it →</button></div>`;
  bindSay("sayMeet", () => sentences([w.word, "It means: " + w.meaning, "For example: " + w.example]));
  const s = ws(w); if (!s.met) { s.met = true; s.box = 0; s.due = today(); save(); }
  let left = cards.length;
  document.querySelectorAll(".scard button").forEach(b => b.onclick = () => {
    const i = +b.dataset.i, c = cards[i], card = $("sc" + i), why = card.querySelector(".why");
    if ((b.dataset.ex === "1") !== c.ex) {
      why.hidden = false;
      why.textContent = c.ex ? `This one is an example. ${meaningWhy(w)}` : whyOK(c.why, w) ? `Not an example: ${c.why}.` : `Not an example. ${meaningWhy(w)}`;
      return;
    }
    card.classList.add("placed");
    const ul = $(c.ex ? "fxEx" : "fxNon"); $(ul.id + "Empty").hidden = true;
    ul.insertAdjacentHTML("beforeend", `<li class="new">${esc(c.text)}</li>`);   // the box shows just the phrase
    left--;
    const nextCard = document.querySelector(".scard:not(.placed) button");
    if (left === 0) { $("next").hidden = false; $("next").focus(); } else if (nextCard) nextCard.focus();
  });
  $("next").onclick = () => { sess.i++; next(); };
  (document.querySelector(".scard button") || $("next")).focus();
}
function showItem(it) {
  // the small picture only where the word is already on the screen, so it never gives the answer away
  const side = ["wm", "yn", "explain"].includes(it.type) && symOf(it.w) ? `<span class="qsym">${symOf(it.w)}</span>` : "";
  $("app").innerHTML = header(TAG[it.type]) + `
    <div class="card"><div class="sayrow"><div><p class="ask">${esc(it.ask)}</p>${it.big ? `<p class="big">${esc(it.big)}</p>` : ""}${it.frayer || ""}</div>${side}${sayBtn("sayQ")}</div></div>
    ${it.typed ? `<div id="hintBox"></div><div class="typed"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type the word">
      <button class="act" id="check">Check</button><button class="act soft" id="hint">Hint</button></div>`
      : `<div class="choices${it.yn ? " yn" : ""}${it.pics ? " pics" : ""}">${it.choices.map((c, i) => `<button class="choice${c.html ? " pic" : ""}" data-i="${i}"${c.html ? ` aria-label="Picture ${i + 1}"` : ""}>${c.html || esc(c.text)}</button>`).join("")}</div>`}
    <div class="sayrow" id="fbRow" hidden><div id="fb"></div>${sayBtn("sayFb")}</div>
    <div class="row"><button class="act" id="next" hidden>Next →</button></div><div id="after"></div>`;
  bindSay("sayQ", () => sentences([it.ask, it.big, it.say || "", it.choices && !it.pics ? "The choices are: " + it.choices.map(c => c.text).join(". ") : ""]));
  bindSay("sayFb", () => $("fb").innerText);
  const finish = (ok, hinted, msg) => {
    if (!it.retry) { sess.total++; if (ok && !hinted) sess.right++; }
    const again = grade(it, ok, hinted);
    if (again && !sess.redone.has(it.w)) {   // the word comes back a few questions later
      sess.redone.add(it.w);
      sess.queue.splice(Math.min(sess.i + 4, sess.queue.length), 0, { kind: "q", w: it.w, u: unit.key, type: it.type, retry: true });
    }
    if (sess.i + 1 < sess.queue.length) keepPlace(sess.i + 1); else countSession();
    $("fb").className = "fb " + (ok ? "ok" : "bad"); $("fb").innerHTML = msg; $("fbRow").hidden = false;
    // the whole Frayer model: a Frayer question fills in its ? box in place; any other question shows it under Next.
    // A "Which one?" question shows the right answer's model, which may be the partner word (tilt for axis) (2026-12-17)
    if (it.frayer) document.querySelector(".card .frayer").outerHTML = frayer(it.w, it.fd);
    else { const fw = it.ans || it.w; $("after").innerHTML = `<div class="after"><p>The whole Frayer model:</p>${frayer(fw, frayerData(fw))}</div>`; }
    $("next").hidden = false; $("next").focus();
    $("next").onclick = () => { sess.i++; next(); };
  };
  if (!it.typed) {
    document.querySelectorAll(".choice").forEach(b => b.onclick = () => {
      const c = it.choices[+b.dataset.i], right = it.choices.find(x => x.ok);
      document.querySelectorAll(".choice").forEach((x, i) => { x.disabled = true; if (it.choices[i].ok) x.classList.add("right"); });
      if (!c.ok) b.classList.add("wrong");
      const msg = c.ok ? `✓ Right. ${esc(right.why)}` : `Not quite. ${c.why && c.why !== right.why ? esc(c.why) + "<br>" : ""}${esc(right.why)}`;
      finish(c.ok, false, msg);
    });
    return;
  }
  // typed recall: one more try (with the first letter) after a miss
  let tries = 0, hinted = false;
  // the word shown in the hint and the feedback; a fill-in-the-blank prompt expects its first listed answer
  const target = /_{2,}/.test(it.w.recall || "") && (it.w.answers || [])[0] ? it.w.answers[0] : it.w.word.replace(/\s*\([^)]*\)/g, "");
  const showHint = () => {
    hinted = true;
    const first = target[0] || "";
    const shape = target.split("").map((ch, i) => i === 0 ? ch : /[a-z]/i.test(ch) ? "_" : ch === " " ? "  " : ch).join(" ");
    $("hintBox").innerHTML = `<p class="hint" aria-label="Starts with ${esc(first)}">${esc(shape)}</p>`;
    $("hint").disabled = true; $("ans").focus();
  };
  $("hint").onclick = showHint;
  const check = () => {
    const r = judge(it.w, $("ans").value);
    if (!r) { $("ans").focus(); return; }
    tries++;
    if (!r.exact) (it.missed || (it.missed = [])).push($("ans").value.trim().slice(0, 40));   // wrong, or accepted but misspelled
    if (r.ok) {
      $("ans").disabled = $("check").disabled = $("hint").disabled = true;
      return finish(true, hinted, `✓ Right${r.exact ? "" : `. It's spelled: <b>${esc(target)}</b>`}. ${esc(meaningWhy(it.w))}`);
    }
    if (tries === 1) {
      showHint();
      $("fb").className = "fb info";
      $("fb").innerHTML = r.other ? `"${esc($("ans").value)}" is a different word: ${esc(meaningWhy(r.other))}<br>Try once more.` : "Not quite. Here's a hint. Try once more.";
      $("fb").innerHTML += `<br><span class="muted">🎤 Hard to spell? You can say it with dictation.</span>`;
      $("fbRow").hidden = false; $("ans").select();
      return;
    }
    $("ans").disabled = $("check").disabled = $("hint").disabled = true;
    finish(false, hinted, `The word is <b>${esc(target)}</b>. ${esc(meaningWhy(it.w))}`);
  };
  $("check").onclick = check;
  $("ans").onkeydown = e => { if (e.key === "Enter") check(); };
  $("ans").focus();
}
// After a practice, point students to Lesson 1 until they've finished it (Adam, 2026-12-01). LESSON1 = that lesson's id in
// TABS in U3-Practical-Practice.html. The school page doesn't pass ?tab= on, so the click leaves a note ("go-lesson1", the
// time) that Home reads to open Lesson 1. The link shows once everything is saved, or after 30 seconds if saving is stuck
// (progress is kept on this device).
const LESSON1 = 6;
let lessonsSaved = null;   // the practice site's progress from the Sheet
function lesson1Next() {
  if (!ONLINE || !CTX.url || SELFTEST) return false;
  return ![lessonsSaved, store.get("u3pp-targets-v1", null)].some(t => t && t.met && t.met[LESSON1]);
}
// Behind on lessons = no vocab (Adam, 2026-12-04: "force them through the lessons before they can do anything else"), except a
// student's very first vocab practice ("introducing the whole site, one vocab is still the right move"). LESSONS_DUE = the ids
// (TABS in U3-Practical-Practice.html) of Lessons 1 and 3-8. ⚠ Change it together with DUE_THROUGH in that file.
const LESSONS_DUE = [6, 0, 1, 2, 3, 4, 5];
function lessonsLock() {
  if (!ONLINE || !CTX.url || SELFTEST || !allDays().length) return false;
  const saved = [lessonsSaved, store.get("u3pp-targets-v1", null)];
  return LESSONS_DUE.some(id => !saved.some(t => t && t.met && t.met[id]));
}
function lockScreen() {
  stopSpeech(); sess = null;
  $("app").innerHTML = `<h2>🔒 Finish your lessons first</h2><p>Vocab opens again when your lessons are done.</p>
    <div class="row"><a class="act" href="${esc(CTX.url)}" target="_top">Go to my lessons →</a></div>`;
}
function lessonReady() {
  if ($("toLesson")) { $("toLesson").hidden = false; $("lessonWait").hidden = true; }
}
function endSession() {
  countSession();   // already counted if the last question was answered on this page
  ctx(homeKey);
  const rows = [...sess.words].map(([w, u]) => { ctx(u); return `<tr><td>${esc(w.word)}${u !== homeKey ? ` <span class="from">${esc(unit.title)}</span>` : ""}</td><td>${knowCell(w)}</td><td>${useCell(w)}</td></tr>`; });
  ctx(homeKey);
  const toL1 = sess.total && lesson1Next();
  $("app").innerHTML = `<h2>Done!</h2><p>Right on the first try: <b>${sess.right} of ${sess.total}</b></p>
    ${toL1 ? `<div class="row"><button class="act" id="lessonWait" disabled>Saving…</button><a class="act" id="toLesson" href="${esc(CTX.url)}" target="_top" hidden>Go to Lesson 1 →</a></div>` : ""}${daysLine()}
    <table><tr><th>Word</th><th>Know it</th><th>Use it</th></tr>${rows.join("")}</table><p class="muted">${TRACK_KEY}</p>
    <div class="row"><button class="act${toL1 ? " soft" : ""}" id="more">${toL1 ? "More vocab" : "Keep going"}</button><button class="act soft" id="back">Back</button></div>`;
  $("more").onclick = () => startPractice(true); $("back").onclick = home;
  if (toL1) { $("toLesson").onclick = () => store.set("go-lesson1", Date.now()); setTimeout(lessonReady, 30000); }
}
// the student's own dashboard (v1): only words they have met
function myWords() {
  stopSpeech(); ctx(homeKey);
  const t = today();
  const when = s => s.due <= t ? "today" : s.due - t === 1 ? "tomorrow" : `in ${s.due - t} days`;
  const sp = s => !s.spell ? "–" : s.spell.last ? "✓" : "✗";
  const met = unit.words.filter(w => ws(w).met);
  $("app").innerHTML = `<h2>My words: ${esc(unit.title)}</h2>${daysLine()}${met.length ? wordBars(sumOf()) : ""}
    <p class="muted">${TRACK_KEY}</p>
    ${met.length ? `<table><tr><th>Word</th><th>Know it</th><th>Use it</th><th>Spelling</th><th>Next practice</th></tr>
    ${met.map(w => { const s = ws(w); return `<tr><td>${symOf(w) ? `<span class="tsym">${symOf(w)}</span>` : ""}${esc(w.word)}${isStale(w) ? ` <span class="stale">⏳ due for a check</span>` : ""}</td><td>${knowCell(w)}</td><td>${useCell(w)}</td><td>${sp(s)}</td><td>${when(s)}</td></tr>`; }).join("")}</table>
    <p class="muted">You've met ${met.length} of ${unit.words.length} words. New ones come in as you practice.</p>`
    : `<p>You haven't met any words in ${esc(unit.title)} yet. Press Practice to start.</p>`}
    <div class="row"><button class="act soft" id="back">Back</button></div>`;
  $("back").onclick = home;
}

// ---------- spelling strand ----------
function startSpelling() {
  if (lessonsLock()) return lockScreen();
  const order = unit.words.slice().sort((a, b) => {
    const r = w => { const s = ws(w).spell; return !s ? 1 : s.last ? 2 : 0; };
    return r(a) - r(b) || ((ws(a).spell || {}).d || 0) - ((ws(b).spell || {}).d || 0);
  });
  sess = { spell: shuffle(order.slice(0, 10)), i: 0, right: 0 };
  nextSpell();
}
function markSpelling(typed, correct) {   // line the attempt up with the right spelling; mark each correct letter
  const a = spellNorm(typed), b = spellNorm(correct), d = [];
  for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const hit = new Array(b.length).fill(false);
  let i = a.length, j = b.length;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1] && d[i][j] === d[i - 1][j - 1]) { hit[j - 1] = true; i--; j--; }
    else if (d[i][j] === d[i - 1][j - 1] + 1) { i--; j--; }
    else if (d[i][j] === d[i - 1][j] + 1) i--; else j--;
  }
  return b.split("").map((ch, k) => `<span class="${hit[k] || ch === " " ? "m" : "x"}">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
}
function nextSpell() {
  stopSpeech();
  const w = sess.spell[sess.i];
  if (!w) {
    $("app").innerHTML = `<h2>Spelling done</h2><p>Spelled right on the first try: <b>${sess.right} of ${sess.spell.length}</b></p>
      <div class="row"><button class="act" id="more">Another 10</button><button class="act soft" id="back">Back</button></div>`;
    $("more").onclick = startSpelling; $("back").onclick = home;
    return;
  }
  const target = spellOf(w);
  $("app").innerHTML = `<div class="top"><span class="tag">Spelling</span><span class="prog">${sess.i + 1} of ${sess.spell.length}</span></div>
    <div class="card"><div class="sayrow"><div><p class="ask">Listen, then type the word.</p><p class="muted">Clue: ${esc(spellClue(w))}</p></div>${sayBtn("sayW")}</div></div>
    <div class="typed"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type the word"><button class="act" id="check">Check</button></div>
    <div id="fb"></div><div class="row"><button class="act" id="next" hidden>Next →</button></div>`;
  bindSay("sayW", () => target);
  speak($("sayW"), target);
  let stage = 0;   // 0 = first try; 1 = copy the right spelling once
  const check = () => {
    const v = $("ans").value;
    if (!v.trim()) return;
    const right = spellNorm(v) === spellNorm(target);
    if (stage === 0) {
      const s = ws(w); s.spell = { last: right, d: today(), right: ((s.spell || {}).right || 0) + (right ? 1 : 0), tries: ((s.spell || {}).tries || 0) + 1 };
      save(); recordResult({ unit: unit.key, word: w.word, type: "spell", ok: right, day: today(), at: NOW() });
      if (right) { sess.right++; return done(`✓ Spelled right: <b>${esc(target)}</b>`, true); }
      stage = 1;
      $("fb").className = "fb bad";
      $("fb").innerHTML = `<p>It's spelled:</p><p class="spellmark">${markSpelling(v, target)}</p><p class="muted">Underlined letters are the ones to fix. Type it once more, the right way.</p>`;
      $("ans").value = ""; $("ans").focus();
      return;
    }
    if (right) return done(`✓ Now it's right: <b>${esc(target)}</b>`, true);
    $("ans").select();
  };
  const done = (msg) => {
    $("fb").className = "fb ok"; $("fb").innerHTML = msg;
    $("ans").disabled = $("check").disabled = true;
    $("next").hidden = false; $("next").focus();
    $("next").onclick = () => { sess.i++; nextSpell(); };
  };
  $("check").onclick = check;
  $("ans").onkeydown = e => { if (e.key === "Enter") check(); };
  $("ans").focus();
}

// ---------- teacher list (?key=1) ----------
function keyView() {
  const row = (k, v) => v ? `<tr><td>${k}</td><td>${v}</td></tr>` : "";
  $("app").innerHTML = `<div class="key"><h2>${esc(unit.title)}: every item (${unit.words.length} words)</h2>` + unit.words.map(w => `
    <h3>${symOf(w) ? `<span class="ksym">${symOf(w)}</span>` : ""}${esc(w.word)}</h3><table>
    ${row("say", esc(w.say || ""))}${row("parts", esc(w.parts || ""))}${row("tip", esc(w.tip || ""))}
    ${row("meaning", esc(w.meaning))}${row("example", esc(w.example))}
    ${row("typed recall", esc(w.recall || w.meaning) + " → " + esc(answersOf(w).join(", ")))}
    ${row("spelling", esc(spellOf(w)) + " (clue: " + esc(spellClue(w)) + ")")}${row("confusable", esc(w.confusable || ""))}${w.overlaps && w.overlaps.length ? row("never a wrong choice", esc(w.overlaps.join(", "))) : ""}
    ${row("examples", w.yes.map(esc).join("<br>"))}${row("non-examples", w.no.map(n => esc(n.text) + (n.why ? " <i>(" + esc(n.why) + ")</i>" : "")).join("<br>"))}
    ${row("situation", esc(w.situation || ""))}
    ${(w.explains || (w.explain ? [w.explain] : [])).map(e => row(esc(e.kind), esc(e.stem) + "<br>✓ " + esc(e.right) + e.wrong.map(x => "<br>✗ " + esc(x)).join(""))).join("")}
    </table>`).join("") + "</div>";
}

// ---------- self-test (?selftest=1) ----------
function selftest() {
  const out = [], bad = [];
  let items = 0;
  for (const k of UNIT_KEYS) {
    useUnit(k);
    for (const w of unit.words) {
      for (const type of ["mw", "wm", "pair", "yn", "recall", "apply", "explain", "fw", "fb"]) {
        if (!available(w, type)) continue;
        for (let n = 0; n < 15; n++) {
          ws(w).box = n % 6;
          const it = makeItem(w, type); items++;
          if ((!it.big && !it.frayer) || !it.ask) bad.push(`${k} ${w.word} ${type}: empty prompt`);
          const plain = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
          if (type === "fw") {
            const txt = plain(it.frayer);
            if (txt.toLowerCase().includes(w.word.toLowerCase()) || leaks(txt, w)) bad.push(`${k} ${w.word} fw: the Frayer gives the word away: "${txt.replace(/\s+/g, " ").trim()}"`);
          }
          if (type === "fb") {
            const shown = { def: [esc(w.meaning)], pic: [symOf(w)], ex: w.yes.map(esc) }[it.hide];
            if (shown.some(x => x && it.frayer.includes(x))) bad.push(`${k} ${w.word} fb: the hidden ${it.hide} box is shown on the screen`);
            if (it.choices.length !== 3) bad.push(`${k} ${w.word} fb (${it.hide}): ${it.choices.length} choices, not 3`);
            if (it.pics && new Set(it.choices.map(c => c.html)).size !== it.choices.length) bad.push(`${k} ${w.word} fb: repeated picture`);
            if (it.hide === "ex" && it.choices.some(c => !c.ok && w.yes.some(t => c.text.includes(t)))) bad.push(`${k} ${w.word} fb: a wrong choice is one of its own examples`);
          }
          if (["mw", "recall", "apply"].includes(type) && leaks(it.big, w)) bad.push(`${k} ${w.word} ${type}: the prompt gives the word away: "${it.big}"`);
          if (type === "pair" && !it.choices.some(c => c.ok && c.text === it.ans.word)) bad.push(`${k} ${w.word} pair: the Frayer shown after would not be the right answer's`);
          if (it.typed) continue;
          const texts = it.choices.map(c => c.text);
          if (it.choices.filter(c => c.ok).length !== 1) bad.push(`${k} ${w.word} ${type}: ${it.choices.filter(c => c.ok).length} right answers`);
          if (new Set(texts).size !== texts.length) bad.push(`${k} ${w.word} ${type}: repeated choice`);
          if (it.choices.some(c => !c.ok && byName[c.text] && overlapping(w, byName[c.text]))) bad.push(`${k} ${w.word} ${type}: an overlapping word is offered as wrong`);
          if (texts.length < 2 || texts.some(t => !t)) bad.push(`${k} ${w.word} ${type}: missing choices`);
        }
      }
      if (leaks(spellClue(w), w)) bad.push(`${k} ${w.word}: spelling clue gives the word away`);
      if (unit.reviewed && k === "u3") {   // the Frayer bank (2026-11-29): a picture and 2 + 2 examples for every word
        if (!symOf(w)) bad.push(`${k} ${w.word}: no picture`);
        if (w.yes.length < 2 || w.no.length < 2) bad.push(`${k} ${w.word}: ${w.yes.length} examples, ${w.no.length} non-examples (need 2 + 2)`);
        if (w.no.some(n => !n.why)) bad.push(`${k} ${w.word}: a non-example has no reason`);
      }
      // typed answers: every listed answer passes; a dropped letter passes; other words' names fail
      for (const a of [w.word, ...(w.answers || [])]) if (!(judge(w, a) || {}).ok) bad.push(`${k} ${w.word}: answer "${a}" not accepted`);
      const n = norm(w.word);
      if (n.length >= 6) { const typo = n.slice(0, 3) + n.slice(4); if (!(judge(w, typo) || {}).ok) bad.push(`${k} ${w.word}: typo "${typo}" not accepted`); }
      for (const x of unit.words) if (x !== w && (judge(w, x.word) || {}).ok) bad.push(`${k} ${w.word}: "${x.word}" wrongly accepted`);
    }
    // the calendar: right answers space a word out; the two tracks fill up step by step
    ALL[unit.key] = S = { words: {} };
    const w = unit.words[0];
    let day = 20000; NOW = () => day * 86400000 + 12 * 3600000 + new Date(day * 86400000).getTimezoneOffset() * 60000;
    const at = d => { day = 20000 + d; };
    const go = (type, ok) => grade({ w, type, retry: false }, ok, false);
    const tracks = () => know(w) + "/" + use(w);
    at(0); ws(w).met = true;
    const expect = (cond, msg) => { if (!cond) bad.push(`${k} schedule: ${msg}`); };
    expect(know(w) === 0 && use(w) === 0, "a word just met: nothing yet, got " + tracks());
    go("mw", true); expect(ws(w).box === 1 && ws(w).due === today(), "first right answer: box 1, due today");
    expect(know(w) === 1 && use(w) === 0, "after a right pick-it answer: Know it = Pick it, got " + tracks());
    go("yn", true); expect(know(w) === 2, "after a right tell-apart answer: Know it = Tell apart, got " + tracks());
    expect(ws(w).due === today() + 1, "second right answer: due tomorrow");
    go("recall", true); go("apply", true);
    expect(ws(w).box === 2 && ws(w).due === today() + 1, "more right answers the same day don't skip ahead: box 2, due tomorrow");
    expect(know(w) === 2.5 && use(w) === 0.5, "type it + use it on one day: half on each track, got " + tracks());
    go("explain", true); expect(use(w) === 0.5, "explain doesn't count until Use it is done (2 days), got " + tracks());
    at(3); go("recall", true); go("apply", true);
    expect(know(w) === 3 && use(w) === 2, "type it + use it right on 2 different days: both done, and the earlier right explain now counts, got " + tracks());
    go("explain", false); expect(use(w) === 1, "a wrong explain: back to Use it, got " + tracks());
    go("explain", true); expect(use(w) === 2, "then a right explain: Use it = Explain, got " + tracks());
    at(4); const again = go("recall", false);
    expect(again && ws(w).box <= 1 && ws(w).due === today() && know(w) < 2.5 && use(w) === 2, "a typing miss: back to box 1, due today, Know it drops, Use it stays, got " + tracks());
    // the tracks are separate: using a word right on 2 days counts even if it was never typed
    ALL[unit.key] = S = { words: {} };
    at(0); ws(w).met = true; go("mw", true); go("apply", true); at(2); go("apply", true);
    expect(use(w) === 1 && know(w) === 1, "Use it can be done before Type it, got " + tracks());
    ALL[unit.key] = S = { words: {} }; at(0);
    const s1 = buildSession(false);
    expect(s1 && s1.queue.filter(e => e.kind === "q").length === 9 && s1.queue.filter(e => e.kind === "meet").length === 3,
      "first session: 3 new words, 9 questions");
    expect(s1 && s1.queue.every((e, i, a) => i === 0 || e.kind !== "q" || a[i - 1].kind !== "q" || a[i - 1].w !== e.w), "no word twice in a row");
    // decay: a word left alone drops one notch on each track, and one right answer brings it back
    ALL[unit.key] = S = { words: {} };
    at(0); ws(w).met = true; go("mw", true); go("mw", true); go("recall", true); go("apply", true);
    at(3); go("recall", true); go("apply", true);
    expect(know(w) === 3 && use(w) === 1 && ws(w).due === today() + 3, "decay setup: both done, due in 3 days, got " + tracks());
    at(8); expect(know(w) === 3 && use(w) === 1 && !isStale(w), "2 days overdue: no change, got " + tracks());
    at(10); expect(know(w) === 2.5 && use(w) === 0.5 && isStale(w), "4 days overdue (spacing 3): one notch down on each track, got " + tracks());
    at(33); expect(know(w) === 2.5 && knowRaw(w) === 3, "a month without practice: still one notch down");
    go("recall", true); expect(know(w) === 3 && use(w) === 1 && !isStale(w), "one right answer brings both back, got " + tracks());
    const lv = levelsOf(unit.key)[w.word];
    expect(lv && lv[0] === 3 && lv[1] === 1 && lv[2] === ws(w).due && lv[3] === ws(w).box, "levels sent to the Sheet: [know, use, due, box]");
    // the Frayer questions count on their steps: fw = Pick it, fb = Tell apart
    ALL[unit.key] = S = { words: {} }; at(0); ws(w).met = true;
    go("fw", true); expect(ws(w).rec.length === 1 && know(w) === 1, "a right fw answer counts on Pick it, got " + tracks());
    go("fb", true); expect(ws(w).tell.length === 1 && know(w) === 2, "a right fb answer counts on Tell apart, got " + tracks());
    // the word card's sort teaches, it doesn't grade: pressing every button leaves the word's history empty
    ALL[unit.key] = S = { words: {} }; at(0);
    sess = { queue: [{ kind: "meet", w, u: k }], i: 0, right: 0, total: 0, redone: new Set(), words: new Map() };
    showMeet(w);
    const nCards = document.querySelectorAll(".scard").length;
    expect(nCards === Math.min(2, w.yes.length) + Math.min(2, w.no.length), "word card: 2 + 2 cards to sort, got " + nCards);
    document.querySelectorAll(".scard button").forEach(b => b.click());   // every card: both buttons (one wrong, one right)
    const hs = ws(w);
    expect(["rec", "tell", "recall", "apply", "explain"].every(b => !hs[b].length) && hs.box === 0, "the sort records no answers");
    expect(document.querySelectorAll(".scard.placed").length === nCards && !$("next").hidden, "all cards placed: Got it shows");
    expect($("fxEx").children.length === Math.min(2, w.yes.length) && $("fxNon").children.length === Math.min(2, w.no.length), "each card lands in its own box");
    sess = null;
    // a reason that names a word not met yet falls back to the definition
    { const ab = byName.absorb, rel = byName.release;
      if (ab && rel) { ALL[unit.key] = S = { words: {} }; const hot = ab.no.find(n => /releas/.test(n.why));
        if (hot) { expect(!whyOK(hot.why, ab), "absorb's 'releasing heat' reason hidden before release is met");
                   ws(rel).met = true; expect(whyOK(hot.why, ab), "...and shown once release is met"); } } }
    // old saved progress without a tell-apart history still works
    ALL[unit.key] = S = { words: {} }; at(0); ws(w).met = true; delete ws(w).tell;
    go("pair", true); expect(know(w) === 2, "progress saved before the two tracks: a tell-apart answer still counts");
    ALL[unit.key] = S = { words: {} };
    // other units: due words from an older unit come in, at most 3, and the session stays at 10 questions
    UNITS.zzold = { key: "zzold", title: "Old unit", reviewed: true, words: unit.words.map(x => Object.assign({}, x, { id: "old-" + x.id })) };
    ALL.zzold = { words: {} };
    ctx("zzold"); unit.words.slice(0, 5).forEach(x => { const s = ws(x); s.met = true; s.box = 3; s.due = today() - 1; });
    ctx(k);
    const s2 = buildSession(false), q2 = s2 ? s2.queue.filter(e => e.kind === "q") : [];
    expect(q2.filter(e => e.u === "zzold").length === 3, "3 review words from the older unit, got " + q2.filter(e => e.u === "zzold").length);
    expect(q2.length <= 10 && q2.length >= 9, "still about 10 questions, got " + q2.length);
    expect(q2.every((e, i, a) => i === 0 || a[i - 1].w !== e.w), "no word twice in a row (with review words)");
    for (let n = 0; n < 30; n++) {   // a brand-new unit plus review words: 7 slots, so the last round has one word
      ALL[k] = S = { words: {} };
      const q3 = buildSession(false).queue.filter(e => e.kind === "q");
      if (!q3.every((e, i, a) => i === 0 || a[i - 1].w !== e.w)) { expect(false, "new unit + review words: a word twice in a row"); break; }
    }
    delete UNITS.zzold; delete ALL.zzold; ctx(k);
    // homework days: weeks run Monday to Sunday; one day per day however many sessions; a finished Practice session counts
    const mon = weekStart(20000);
    expect((mon + 3) % 7 === 0 && weekStart(mon + 6) === mon && weekStart(mon + 7) === mon + 7, "weeks start on Monday");
    ALL[k] = S = { words: {} }; at(0);
    sess = buildSession(false); sess.total = 10; sess.right = 7; endSession();
    sess = buildSession(true); sess.total = 10; endSession();
    expect((S.days || []).length === 1 && S.days[0] === today(), "two sessions on one day = 1 homework day, got " + JSON.stringify(S.days));
    at(1); sess = buildSession(false); sess.total = 0; endSession();
    expect(S.days.length === 1, "a session with no answers doesn't count");
    at(2); startSpelling(); expect(S.days.length === 1, "spelling doesn't count as a homework day");
    at(2); sess = buildSession(true); sess.total = 10; endSession();
    expect(S.days.length === 2 && allDays().length === 2, "a session on another day adds a day");
    expect(daysLine().includes("2 of 5 days"), "the homework line counts this week's days");
    // picking up where you left off: the same practice comes back, and it counts once
    ALL[k] = S = { words: {} }; at(5);
    { const a = buildSession(false); a.id = "x"; a.right = 1; a.total = 2; a.queue[0].type = "mw";
      const rw = a.queue.find(e => e.kind === "q").w, nq = a.queue.filter(e => e.kind === "q").length;
      a.redone.add(rw); a.queue.splice(6, 0, { kind: "q", w: rw, u: k, type: "wm", retry: true });
      a.queue.forEach(e => { ws(e.w).met = true; });
      const p = JSON.parse(JSON.stringify(packSession(a, 5))), b = unpackSession(p);
      expect(!!b && JSON.stringify(packSession(b, 5)) === JSON.stringify(p), "a saved practice comes back the same");
      expect(!!b && b.redone.has(rw) && b.words.size === a.words.size && b.queue[6].retry === true, "missed words and the word list come back");
      expect(p.n === a.queue.slice(0, 5).filter(e => e.kind === "q").length && p.of === nq + 1, "saved count: " + p.n + " of " + p.of);
      expect(unpackSession(Object.assign({}, p, { done: 1 })) === null && unpackSession(Object.assign({}, p, { i: p.q.length })) === null && unpackSession(null) === null, "a finished practice doesn't come back");
      expect(unpackSession(Object.assign({}, p, { q: [...p.q, { k: "q", u: k, w: "no-such-word" }] })) === null && unit.key === k, "a word that's gone: start a new practice");
      ALL[k] = S = { words: {} };
      const c = unpackSession(p), left = new Set(p.q.slice(5).filter(e => e.k === "q").map(e => e.w)), cards = new Set();
      expect(c.queue.slice(c.i).every(e => e.kind === "meet" ? cards.add(e.w.id) : cards.has(e.w.id)) && [...left].every(id => cards.has(id)), "words this copy hasn't met get their card first");
      at(6); expect(unpackSession(p) === null, "yesterday's practice doesn't come back");
      ALL[k] = S = { words: {} }; sess = buildSession(false); sess.total = 10; countSession(); countSession();
      expect(S.days.length === 1 && sess.counted === true, "counting twice is still one day"); sess = null; }
    // nothing due: Practice still gives a session (the homework can always be done)
    ALL[k] = S = { words: {} }; at(0);
    unit.words.forEach(x => { const s = ws(x); s.met = true; s.box = 5; s.due = today() + 10; });
    expect(buildSession(false) === null && !!buildSession(true), "all caught up: the normal session is empty, the homework one isn't");
    // word counts kept with the progress, for Home's bars
    ALL[k] = S = { words: {} }; at(0); ws(w).met = true; go("mw", true); go("recall", true); go("apply", true); at(3); go("recall", true); go("apply", true);
    const sm = sumOf();
    expect(sm.met === 1 && sm.remember === 1 && sm.use === 1 && sm.total === unit.words.length, "word counts: " + JSON.stringify(sm));
    ALL[k] = S = { words: {} }; sess = null;
    NOW = () => Date.now();
    out.push(`${unit.title}: ${unit.words.length} words`);
  }
  useUnit(UNIT_KEYS[0]);
  $("selftest").hidden = false;
  $("selftest").textContent = `vocab selftest: ${out.join(", ")} · items checked ${items} · broken ${bad.length}` + (bad.length ? "\n" + [...new Set(bad)].slice(0, 40).join("\n") : "");
}

// ---------- start ----------
function start() {
  if (ONLINE && CTX.url) {
    $("navHome").href = CTX.url; $("navHome").hidden = false;
    $("navReview").href = CTX.url + "?go=review"; $("navReview").hidden = false;
  }
  $("navVocab").onclick = home;
  useUnit(store.get("vocab-unit", UNIT_KEYS[UNIT_KEYS.length - 1]));   // first visit: the newest unit
  if (SELFTEST) { selftest(); home(); }
  else if (params.get("key") === "1" && (!ONLINE || CTX.teacher)) keyView();
  else home();
}
// online: combine the Sheet's copy with this device's (e.g. the student used another Chromebook)
function merge(r) {
  r = r || {};
  const srv = {};
  Object.keys(r.units || {}).forEach(k => { try { srv[k] = JSON.parse(r.units[k]); } catch (e) { } });
  lessonsSaved = srv.u3t || null;
  UNIT_KEYS.forEach(k => {
    const mine = ALL[k], theirs = srv[k];
    if (theirs && theirs.words) combine(k, theirs);
    else if (mine.updated) dirty.add(k);   // not in the Sheet yet: send it
  });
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
function fbSnap() {   // the vocab page: which screen, the word and question type, and the words on the screen
  const d = [];
  let where = "Vocab words";
  if (sess && sess.spell) where += ` · Spelling ${sess.i + 1} of ${sess.spell.length}`;
  else if (sess && sess.queue) {
    const e = sess.queue[sess.i];
    where += ` · Practice ${Math.min(qDone() + 1, qCount())} of ${qCount()}`;
    if (e) d.push(`Word: ${e.w.word} (${e.kind === "meet" ? "new word card" : e.type || "question"}, unit ${e.u})`);
  } else if (unit) where += ` · ${unit.title}`;
  d.push("Screen: " + fbText($("app")).slice(0, 1200));
  return { page: "vocab", where: where, detail: d.join("\n") };
}
if (!SELFTEST) fbSetup();
if (!ONLINE || SELFTEST) start();
else {
  $("app").innerHTML = `<p class="muted">Loading your words…</p>`;
  google.script.run
    .withSuccessHandler(r => { merge(r); start(); syncSoon(0); })
    .withFailureHandler(() => { start(); showSaved("err"); syncSoon(15000); })
    .getMine();
}
})();

