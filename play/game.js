var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key2, value) => key2 in obj ? __defProp(obj, key2, { enumerable: true, configurable: true, writable: true, value }) : obj[key2] = value;
var __publicField = (obj, key2, value) => __defNormalProp(obj, typeof key2 !== "symbol" ? key2 + "" : key2, value);

// ../play/rules.mjs
var END = 1200;
var STEP = 74;
var FIRST = 92;
var SLOTS = 15;
var SPEED = 3.25;
var stages = [
  ["Palm Pier", "..c...c...c...."],
  ["Crab Club", ".c..p...c..p..."],
  ["Tide Pools", "..g..c.g...pc.."],
  ["Coconut Cove", ".p.c..g.c.p..g."],
  ["Sunset Market", "..b..c..b.p..g."],
  ["Mango Express", ".pg..b..cp..gb."],
  ["Kite Parade", "..d.gc..b.dp..c"],
  ["Honey Heights", ".gd.b.pc..bd.g."],
  ["Moonrise", "..t..pd.t.cg..b"],
  ["Jelly Junction", ".tc.b.dgpt..gb."],
  ["Midnight Dash", "t.bd.gpc.tb.dgp"],
  ["Star Summit", "ctpgdbgtcpbdgtc"]
];
var traps = { c: "Crab", p: "Spikes", g: "Gap", b: "Puffer", d: "Drone", t: "Totem" };
var dayId = (now = Date.now()) => Math.floor(now / 864e5);
function pattern(level) {
  if (Number.isInteger(level) && level >= 0 && level < stages.length) return stages[level][1];
  if (!Number.isInteger(level) || level < 19e3 || level > 9e4) throw Error("Unknown course");
  let seed2 = level;
  const rnd = () => (seed2 = Math.imul(seed2, 1664525) + 1013904223 >>> 0) / 4294967296;
  return Array.from(
    { length: SLOTS },
    (_, i) => i % 4 === 1 ? "." : "ccgpdbt"[Math.floor(rnd() * 7)]
  ).join("");
}
var slotTick = (i) => FIRST + i * STEP;
function nameOK(s) {
  return typeof s === "string" && /^[\p{L}\p{N} _-]{1,12}$/u.test(s) && s === s.trim() && s.length > 0;
}
function course(level, added = []) {
  const tiles = pattern(level).split(""), authors = [];
  if (!Array.isArray(added) || added.length > SLOTS) throw Error("Too many traps");
  for (const trap of added) {
    if (!Array.isArray(trap) || trap.length !== 3) throw Error("Bad trap");
    const [i, k, n] = trap;
    if (!Number.isInteger(i) || tiles[i] !== "." || typeof k !== "string" || !Object.hasOwn(traps, k) || !nameOK(n))
      throw Error("Bad placement");
    tiles[i] = k;
    authors[i] = n;
  }
  const gems = [];
  tiles.forEach((k, i) => {
    const high = k === "t" || k === "b";
    const ys = k === "d" ? [17, 17, 17] : k === "." ? i % 3 === 0 ? [50, 98, 50] : [17, 17, 17] : high ? [92, 161, 118] : [65, 102, 65];
    ys.forEach((y, j) => gems.push({ tick: slotTick(i) + (j - 1) * 12, y, star: j === 1 }));
  });
  return {
    level,
    tiles,
    authors,
    gems,
    added,
    theme: level >= 19e3 ? level % 3 : Math.floor(level / 4)
  };
}
function start(c) {
  return {
    c,
    tick: 0,
    y: 0,
    v: 0,
    jumps: 0,
    combo: 0,
    peak: 0,
    points: 0,
    stars: 0,
    hits: /* @__PURE__ */ new Set(),
    taps: [],
    dead: false,
    won: false
  };
}
var puffer = (t) => 25 + Math.round(49 * Math.abs(Math.sin(t * 0.055)));
function step(s, jump = false) {
  if (s.dead || s.won) return;
  if (jump && s.jumps < 2) {
    s.taps.push(s.tick);
    s.v = 94;
    s.jumps++;
  }
  s.tick++;
  s.y += s.v;
  s.v -= 5;
  if (s.y <= 0) {
    s.v = s.y = s.jumps = 0;
  }
  const y = s.y / 10, t = s.tick, i = Math.round((t - FIRST) / STEP), k = s.c.tiles[i], dx = Math.abs(t - slotTick(i)) * SPEED;
  if (k && k !== ".") {
    const hit = k === "c" ? dx < 23 && y < 26 : k === "g" ? dx < 34 && y === 0 : k === "p" ? dx < 25 && y < 30 : k === "t" ? dx < 22 && y < 99 : k === "d" ? dx < 24 && y + 28 > 60 && y < 90 : dx < 25 && Math.abs(y + 14 - puffer(t)) < 27;
    if (hit) {
      s.dead = true;
      s.cause = i;
      return;
    }
  }
  for (let j = Math.max(0, i * 3); j < Math.min(s.c.gems.length, i * 3 + 3); j++) {
    const g2 = s.c.gems[j], d = t - g2.tick;
    if (s.hits.has(j)) continue;
    if (d === 8) {
      s.combo = 0;
      continue;
    }
    if (Math.abs(d) <= 7 && (d * SPEED) ** 2 + (y + 17 - g2.y) ** 2 <= 23 ** 2) {
      s.hits.add(j);
      s.combo++;
      s.peak = Math.max(s.peak, s.combo);
      if (g2.star) s.stars++;
      s.points += (g2.star ? 50 : 10) + Math.min(s.combo - 1, 10) * 2;
    }
  }
  if (t === END) {
    s.won = true;
    s.points += 500;
  }
}
function replay(c, taps, finish3 = true) {
  if (!Array.isArray(taps) || taps.length > 80 || taps.some((t, i) => !Number.isInteger(t) || t < 0 || t >= END || i && t <= taps[i - 1]))
    throw Error("Invalid replay");
  const s = start(c);
  while (!s.dead && !s.won) step(s, s.tick === taps[s.taps.length]);
  if (finish3 && (!s.won || s.taps.length !== taps.length)) throw Error("Incomplete replay");
  return s;
}
function unpack(data) {
  if (!Array.isArray(data) || data.length !== 5 || data[0] !== 1 || !nameOK(data[3]))
    throw Error("Invalid link");
  const [, level, added, by, taps] = data, c = course(level, added);
  return { c, by, taps, score: replay(c, taps).points };
}
function encode(c, by, taps) {
  const data = [1, c.level, c.added, by, taps];
  unpack(data);
  return btoa(
    Array.from(new TextEncoder().encode(JSON.stringify(data)), (b) => String.fromCharCode(b)).join(
      ""
    )
  ).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
function decode(code) {
  if (!code || code.length > 2400) throw Error("Invalid link");
  return unpack(
    JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(
          atob(code.replaceAll("-", "+").replaceAll("_", "/")),
          (c) => c.charCodeAt(0)
        )
      )
    )
  );
}

// ../play/art.mjs
var g;
var pi = Math.PI;
var ta = pi * 2;
var sin = Math.sin;
var cos = Math.cos;
var ink = "#292244";
var white = "#fffef2";
var golden = "#ffba22";
var peach = "#ff7551";
var skins = [
  ["Mango", "#ffda35", "#ff9418", "#1777dd"],
  ["Berry", "#ff9fbe", "#ed487d", "#8741cf"],
  ["Mint", "#a1ffbb", "#21c4ae", "#ff6e41"],
  ["Sky", "#92e9ff", "#4386ff", "#ff4f76"],
  ["Plum", "#deb0ff", "#9b58fc", "#19cbbb"],
  ["Midnight", "#5a5689", "#2d2b51", "#f95062"]
];
var palettes = [
  [
    "#3caaf8",
    "#72defa",
    "#ffeeb6",
    "#fffce6",
    "#ceeff6",
    "#71cbd4",
    "#329eb0",
    "#00b5bf",
    "#54efdb",
    "#99ee40",
    "#36b540",
    "#176a67",
    "#d87b4e"
  ],
  [
    "#7761de",
    "#ff9889",
    "#ffef9b",
    "#fff7c5",
    "#ffccc2",
    "#df7892",
    "#a85886",
    "#7d6bc8",
    "#ffb094",
    "#ffe147",
    "#ff852d",
    "#b64b5a",
    "#a04b52"
  ],
  [
    "#181953",
    "#5148b3",
    "#f89dcc",
    "#a095e4",
    "#716ac2",
    "#514894",
    "#40377e",
    "#282882",
    "#6071d7",
    "#7fffd9",
    "#12bdba",
    "#3b5190",
    "#503475"
  ]
];
function use(ctx2) {
  g = ctx2;
  g.lineJoin = g.lineCap = "round";
}
function finish(f, s, l) {
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
  if (s) {
    g.strokeStyle = s;
    g.lineWidth = l || 2;
    g.stroke();
  }
}
function oval(x, y, r, h, f, s, l) {
  g.beginPath();
  g.ellipse(x, y, r, h, 0, 0, ta);
  finish(f, s, l);
}
function dot(x, y, r, f, s, l) {
  oval(x, y, r, r, f, s, l);
}
function box(x, y, w, h, r, f, s, l) {
  g.beginPath();
  if (g.roundRect) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
  finish(f, s, l);
}
function poly(a, f, s, l) {
  g.beginPath();
  g.moveTo(a[0], a[1]);
  for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]);
  if (f) g.closePath();
  finish(f, s, l);
}
function path(d, f, s, l) {
  let p = new Path2D(d);
  if (f) {
    g.fillStyle = f;
    g.fill(p);
  }
  if (s) {
    g.lineWidth = l || 2;
    g.strokeStyle = s;
    g.stroke(p);
  }
}
function grad(a, b, ...colors) {
  let p = g.createLinearGradient(0, a, 0, b);
  colors.forEach((c, i) => p.addColorStop(i / (colors.length - 1), c));
  return p;
}
function at(x, y, k = 1, r = 0, sy = k) {
  g.save();
  g.translate(x, y);
  g.rotate(r);
  g.scale(k, sy);
}
var end = () => g.restore();
function seed(i) {
  return Math.abs(sin(i * 37.1 + 4.7) * 43758.54) % 1;
}
function star(x, y, r, f = white, s, l = 2, n = 5) {
  let a = [];
  for (let i = 0; i < n * 2; i++) {
    let v = i * pi / n - pi / 2, w = r * (i % 2 ? n === 4 ? 0.28 : 0.58 : 1);
    a.push(x + w * cos(v), y + w * sin(v));
  }
  poly(a, f, s, l);
}
function label(text, x, y, size, col = white, stroke = ink, weight = 4) {
  g.font = size + "px Lilita, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = weight;
    g.strokeText(text, x, y);
  }
  g.fillStyle = col;
  g.fillText(text, x, y);
}
function leaf(x, y, scale, r, a, b) {
  at(x, y, scale, r);
  path("M0 0 Q-22 -20 2 -49 Q24 -23 0 0", a, b, 1.8);
  path("M0 -1 Q-1 -20 2 -45 Q-16 -20 0 -1", b);
  end();
}
function flower(x, y, k, col) {
  at(x, y, k, 0.4);
  for (let j = 0; j < 5; j++) {
    g.rotate(ta / 5);
    oval(0, 6, 4.5, 6, col);
  }
  dot(0, 0, 4, "#ffb212");
  end();
}
function bushes(x, y, k, dark = false) {
  at(x, y, k);
  for (let i = 0; i < 9; i++) {
    let a = i % 2 === 0;
    leaf(
      (i - 4) * 3,
      0,
      0.52 + seed(i + 21) * 0.55,
      (i - 4) * 0.38,
      dark ? a ? "#107d7a" : "#18a986" : a ? "#90e542" : "#45ce64",
      dark ? "#085e69" : "#169a57"
    );
  }
  flower(14, -13, 0.82, "#ff5875");
  flower(-14, -8, 0.62, "#fff6d3");
  end();
}
function tendril(x, y, length, t, theme) {
  let dir = sin(length) * 0.22;
  at(x, y, 1, dir * 0.4 + sin(t * 1.6 + length) * 0.04);
  for (let j = 0; j < length; j++) {
    let a = sin(j * 0.85 + x) * 5;
    poly([a, 0, sin((j + 1) * 0.85 + x) * 5, 13], null, "#145562", 3);
    at(a, 0, 0.45, j % 2 ? 2.5 : -2.5);
    path(
      "M0 0 Q-22 -20 2 -42 Q24 -23 0 0",
      theme === 2 ? "#35d7cd" : j % 2 ? "#45c953" : "#9beb41",
      "#10665f",
      4
    );
    end();
    g.translate(0, 13);
  }
  end();
}
function palm(x, y, k, r) {
  at(x, y, k, r);
  path("M-11 2 Q12 -46 -5 -105 L2 -106 Q21 -45 10 2Z", "#ad6054", "#593856", 2.5);
  for (let j = 0; j < 7; j++) {
    let q = j / 7;
    poly(
      [-6 + 8 * sin(q * pi) - q * 3, -j * 14, 6 + 8 * sin(q * pi) - q * 3, -j * 14 - 2],
      null,
      "#e89556",
      4
    );
  }
  at(0, -104);
  for (let i = 0; i < 8; i++) {
    let right = i % 2 === 0;
    at(
      0,
      0,
      (right ? 1 : -1) * (i < 4 ? 1 : 0.81),
      (right ? 1 : -1) * [0.48, 0.28, -0.1, -0.22, -0.7, -0.99, 0.95, 0.84][i],
      1
    );
    path(
      "M0 0 Q46 -46 78 14 L56 7 L48 -2 L51 7 L34 5 L24 -5 L27 4Z",
      i < 2 ? "#08796e" : i < 4 ? "#23ab63" : "#64db54",
      "#126467",
      2
    );
    path("M2 0 Q42 -38 76 12 Q46 -21 2 0", "#acfa58");
    end();
  }
  dot(-8, 5, 7, "#b96940", "#703c48");
  dot(5, 8, 8, "#c37546", "#703c48");
  end();
  end();
}
function cloud(x, y, k, p) {
  at(x, y, k);
  for (let y0 of [6, 0]) {
    const f = y0 ? p[4] : p[3];
    box(-92, y0 - 6, 180, 17, 9, f);
    for (let [a, b, r] of [
      [-51, -11, 19],
      [-26, -21, 29],
      [5, -32, 40],
      [38, -15, 25],
      [61, -7, 15]
    ])
      dot(a, b + y0, r, f);
  }
  end();
}
function cliff(x, y, k, p, front) {
  at(x, y, k);
  const c = front ? p[6] : p[5];
  path(
    "M-93 0Q-70 -13 -68 -52Q-64 -67 -52 -65L-39 -65Q-40 -119 -13 -117L9 -117Q29 -119 31 -96L42 -53L64 -50L73 -15L90 0Z",
    c
  );
  path("M-87 0 L-55 -57 L-44 -63L-44 -23L-28 -98L-10 -110L-18 -40L-28 0Z", "#ffffff24");
  for (let a of [
    [-52, -65, 19],
    [-19, -116, 24],
    [7, -111, 26],
    [37, -55, 21],
    [62, -49, 12],
    [-73, -30, 14]
  ]) {
    dot(...a, front ? "#129977" : c);
    oval(a[0] - 3, a[1] - a[2] * 0.65, a[2] * 0.7, a[2] * 0.4, "#ffffff24");
  }
  if (front) {
    path("M-15 -104Q-16 -32 -30 0H-3L-4 -104Z", "#7af7eb");
    poly([-12, -94, -17, -29, -21, -11], null, white, 3);
    oval(-15, 0, 28, 7, "#e5fff3");
  }
  end();
}
function backdrop(ctx2, w, h, theme) {
  use(ctx2);
  const p = palettes[theme], u = Math.min(w / 440, h / 760) * 1.12;
  const sea = h * 0.62;
  box(0, 0, w, h, 0, grad(0, sea, p[0], p[1], p[2]));
  const sx = w * 0.78, sy = h * 0.26, sr = Math.min(w, h) * 0.076;
  for (let i = 5; i > 0; i--) dot(sx, sy, sr * (1 + i * 0.44), "#fffacc10");
  dot(sx, sy, sr, theme === 2 ? "#fdffed" : "#fff9ca");
  if (theme === 2) {
    dot(sx + sr * 0.38, sy - sr * 0.3, sr * 0.9, p[1]);
    for (let i = 0; i < 75; i++)
      star(seed(i) * w, seed(i + 80) * sea, 1 + seed(i + 23) * 3, white, null, 0, 4);
  }
  for (let i = 0; i < 8; i++)
    cloud(
      (i * 0.16 - 0.07) * w,
      sea - (0.09 + 0.085 * seed(i)) * h,
      u * (0.35 + 0.58 * seed(i + 51)),
      p
    );
  cloud(5, h * 0.29, u * 0.83, p);
  cloud(w, h * 0.37, u * 0.76, p);
  for (let i = 0; i < 11; i++) cliff(i * w / 10, sea + 2, (0.25 + 0.74 * seed(i)) * u, p, false);
  box(0, sea, w, h - sea, 0, grad(sea, h, p[8], p[7], theme === 2 ? "#271d52" : "#0069a3"));
  for (let i = 0; i < 120; i++) {
    let r = seed(i + 17);
    box(
      w * seed(i),
      sea + r * h * 0.36,
      u * (12 + seed(i + 93) * 70),
      u * (1 + r * 3),
      2,
      i % 2 ? "#ffffff40" : "#163d7518"
    );
  }
  for (let i = 0; i < 19; i++)
    oval(
      sx + sin(9 * i) * sr * 0.4,
      sea + i * 6 * u,
      seed(i) * sr * (1 - i / 22),
      1.7 * u,
      "#fff9c576"
    );
  cliff(w * 0.1, sea + 22 * u, 1.05 * u, p, true);
  cliff(w * 0.94, sea + 5 * u, 0.83 * u, p, true);
  if (theme === 1) {
    for (let j = 0; j < 12; j++) {
      at(w * j / 11, sea, u * (0.42 + seed(j) * 0.5));
      let top = -42 - 72 * seed(j + 5);
      box(-36, top, 72, -top, 5, "#c64f69");
      box(-35, top, 24, -top, 3, "#ed7968");
      poly([-41, top + 6, 0, top - 27, 42, top + 6], "#863e69");
      for (let x = -22; x < 30; x += 21) box(x - 5, top + 16, 10, 16, 4, "#ffcc76");
      for (let x = -34; x < 32; x += 12) box(x, -33, 13, 13, 5, x % 8 ? "#ff9a65" : "#fff2a0");
      end();
    }
  }
  if (theme === 2) {
    at(w * 0.74, sea, u * 0.8);
    poly([-30, 0, -16, -142, 16, -142, 30, 0], "#a599e9", "#382875", 3);
    for (let j = 0; j < 3; j++) {
      const a = 18 + j * 4, y = -130 + 44 * j;
      poly([-a, y, a, y - 8, a + 1, y + 14, -a - 1, y + 22], "#d75385");
    }
    box(-23, -172, 46, 32, 4, "#fff789", "#3d3281", 4);
    box(-33, -146, 66, 9, 4, "#3d3281");
    poly([-30, -173, 0, -201, 30, -173], "#f36894", "#3d3281", 3);
    dot(0, -201, 4, "#fff699");
    end();
  }
  if (theme !== 0) box(0, 0, w, h, 0, theme === 1 ? "#f855491c" : "#22176544");
}
function sky(w, h, t, scroll, theme) {
  let u = Math.min(w / 400, h / 700);
  if (theme === 2) {
    at(w * 0.74, h * 0.62 - 156 * u * 0.8, 1, sin(t * 1.8) * 0.14);
    poly([0, 0, -w, -h * 0.23, -w, h * 0.01], "#fff5b72e");
    for (let i = 1; i < 6; i++) dot(0, 0, i * 9 * u, "#fff27917");
    end();
  }
  if (theme === 1) {
    for (let i = 0; i < 11; i++) {
      const x = w * seed(66 + i) + sin(t + i) * 9, y = h * (0.49 - (t * 0.026 + seed(i) * 0.37) % 0.37);
      at(x, y, u * (0.42 + seed(i) * 0.52), sin(t * 2 + i) * 0.12);
      oval(0, 0, 9, 12, "#f15452", "#b64268", 2);
      oval(0, 1, 5, 10, "#ffb04f");
      box(-6, -14, 12, 4, 1, "#7f3562");
      box(-6, 10, 12, 4, 1, "#7f3562");
      end();
    }
  }
  for (let i = 0; i < 5; i++) {
    let x = (w * 2 + 100 + w * seed(i + 33) + t * 8 - scroll * 0.02) % (w + 140) - 70, y = h * (0.13 + seed(i) * 0.32);
    at(x, y, u * (0.54 + i * 0.11));
    let a = sin(t * 4 + i) * 5;
    poly([-10, a, 0, 3, 10, a - 1], null, theme === 2 ? "#ffaeda" : "#375482", 2.2);
    end();
  }
  for (let j = 0; j < 16; j++) {
    let q = sin(j * 7 + t * 2);
    if (q > 0) star(seed(j + 77) * w, h * (0.63 + seed(j + 2) * 0.22), q * 6 * u, white, null, 0, 4);
  }
  at(w * 0.79 - scroll * 0.036, h * 0.67 + sin(t * 2) * 2, u * 0.74, sin(t) * 0.05);
  poly([-24, 0, 25, 0, 15, 10, -15, 10], "#813853");
  poly([0, -39, 0, -3, -21, -3], white);
  poly([4, -30, 19, -4, 4, -4], "#ff6649");
  end();
}
function ground(x, y, w, h, theme, detail = 1) {
  const p = palettes[theme];
  at(x, y);
  box(1, 3, w - 2, h, Math.min(18, w / 3), grad(0, h, p[12], "#572c50"), ink, 3);
  for (let j = 0; j < Math.ceil(w / 42); j++) {
    const a = 8 + j * 42;
    if (a + 23 > w) break;
    box(a, 35 + seed(j) * 18, 20, 10, 5, "#541f4c48");
    box(a + 14, 65 + seed(j + 9) * 10, 10, 8, 4, "#ffdf8035");
  }
  box(0, 5, w, 24, 12, p[11], ink, 2);
  for (let j = 12; j < w - 9; j += 30) oval(j, 25, 10, 7 + seed(j) * 11, p[11]);
  box(0, 0, w, 23, 11, p[10], ink, 2.5);
  box(1, 0, w - 2, 13, 7, p[9]);
  box(8, 1, w - 16, 3, 2, "#ffffa9");
  for (let j = 12; j < w - 12; j += 18) {
    let d = seed(j) * 8;
    poly([j, 7, j - 5, 4 - d, j + 2, 7 - d * 0.4, j + 6, 3 - d, j + 4, 7], p[9]);
    if (detail && j % 3 === 0) oval(j, 13, 4, 2, "#ffffff55");
  }
  end();
}
function bird(x, y, size, t, skin = 0, pose = "idle", jump = 0, tilt = 0, squash = 0) {
  const [name, a, b, scarf] = skins[skin] || skins[0], run = pose === "run", air = pose === "air", oops = pose === "hurt", happy = pose === "win";
  const phase2 = t * (run ? 21 : 3.4), bob = run ? Math.abs(sin(phase2)) * 5 : sin(phase2) * 1.7;
  at(x, y, size, tilt);
  for (let i of [-1, 1]) {
    let step2 = run ? i * cos(phase2) : 0;
    at(
      i * 15 + step2 * 12,
      -6 - (air ? 6 : 0) - Math.max(0, i * sin(phase2)) * 8 * (run ? 1 : 0),
      1,
      step2 * 0.7 + (air ? -i * 0.5 : 0)
    );
    oval(0, 0, 11, 6, "#ff8432", ink, 3);
    end();
  }
  at(0, -43 - bob + 32 * squash, 1 + squash, run ? 0.09 : 0.027 * sin(phase2), 1 - squash);
  at(-24, 12, 1, sin(t * 9) * 0.14);
  path("M2 -9 Q-26 -12 -44 -1 L-33 4 L-40 15 Q-21 7 1 7Z", scarf, ink, 3);
  poly([-27, -5, -22, 8], null, white, 3);
  end();
  at(-3, -34, 0.75, -0.26 + sin(t * 4) * 0.15 + (run ? -0.45 : 0));
  path("M0 2 Q3 -31 -26 -28 Q-25 -7 0 2 M0 2 Q-1 -38 29 -32 Q27 -6 0 2", "#6ee335", ink, 4);
  poly([2, -5, 17, -21], null, "#25ac5e", 4);
  end();
  if (air || oops) {
    at(32, 7, 1, -0.7 + sin(phase2 * 4) * 0.18);
    oval(3, -12, 11, 23, a, ink, 3);
    end();
  }
  path(
    "M-38 5 Q-44 -39 -3 -41 Q34 -44 39 -7 Q49 37 4 38 Q-36 41 -38 5",
    grad(-28, 36, a, b),
    ink,
    3.6
  );
  path("M-29 -18 Q-25 -30 -9 -32", null, "#ffffff88", 5);
  oval(8, 21, 22, 14, "#fff4cf");
  path("M-35 9 Q-4 21 37 9 L36 18 Q5 30 -34 18Z", scarf, ink, 2.4);
  path("M-19 13 Q8 21 30 14", null, "#ffffff62", 2);
  dot(-16, 17, 6, golden, ink, 2);
  star(-16, 17, 4, white);
  at(
    -32,
    13,
    1,
    air || oops ? 1.95 + sin(phase2 * 5) * 0.25 : run ? 1.1 + sin(phase2) * 0.43 : 0.45 + sin(phase2) * 0.13
  );
  oval(0, 6, 10, 16, a, ink, 2.8);
  end();
  at(run || air ? 6 : 2 + sin(t * 1.8) * 2, -7);
  for (let i of [-1, 1]) {
    let xx = i * 15 + 2;
    oval(xx + 3 * i, 8, 6.4, 3.4, "#ff7863");
    if (oops) {
      poly([xx - 4, -5, xx + 4, 4], null, ink, 3);
      poly([xx + 4, -5, xx - 4, 4], null, ink, 3);
    } else if (happy || t % 3.8 < 0.13) {
      poly([xx - 5, 0, xx, -4, xx + 5, 0], null, ink, 3.1);
    } else {
      oval(xx, -2, 5.3, 7.2, ink);
      dot(xx + 1.6, -5, 2.2, white);
      dot(xx - 1, 1.8, 1, "#8477bc");
    }
  }
  if (skin === 1) {
    at(-25, -22, 0.91, -0.32);
    path("M0 0 Q-21 -25 -19 5 Q-16 18 0 4 Q18 17 20 -1 Q20 -17 0 0", "#f54368", ink, 3);
    dot(0, 2, 6, "#ffe674", ink, 2);
    end();
  }
  if (skin === 2) {
    for (let i of [-1, 1]) dot(i * 15 + 2, -2, 10, "#bafffa42", ink, 2.4);
    poly([-3, -2, 7, -2], null, ink, 2.4);
  }
  if (skin === 3) {
    at(-3, -20, 1, 0.05);
    path("M-34 -4 Q-32 -27 -8 -26 Q15 -27 23 -9L29 -6Z", "#247adb", ink, 3);
    box(-35, -8, 73, 8, 4, "#8af5ff", ink, 2.4);
    star(-8, -17, 7, "#fff453", ink, 1.4);
    end();
  }
  if (skin === 4) {
    path("M-39 -2 C-43 -55 36 -55 36 -5", null, ink, 6);
    for (let i of [-1, 1]) {
      box(i * 35 - 7, -13, 13, 24, 6, "#34e7c6", ink, 2.6);
      box(i * 35 - 4, -9, 6, 15, 3, "#4761bd");
    }
  }
  if (skin === 5) {
    at(1, -32, 0.9, 0.09);
    poly([-19, 0, -23, -19, -10, -10, 0, -25, 11, -10, 22, -19, 18, 0], golden, ink, 3);
    box(-21, -4, 42, 8, 4, "#fff07b", ink, 2.5);
    dot(0, -7, 4, peach, ink);
    end();
  }
  if (oops || happy) oval(3, 7, 6, 7, "#b33545", ink, 2);
  path("M-5 3 Q2 -4 11 3 Q4 13 -5 3", "#ff8622", ink, 2.3);
  end();
  end();
  end();
}
function lobby(w, h, t, skin, bounce2, theme) {
  const u = Math.min(w / 400, h / 765), cx = w / 2, y = h * 0.548;
  const limit = Math.min(w * 0.49, 364 * u);
  for (let i of [-1, 1]) {
    at(cx + i * limit, y, i < 0 ? u : -u, 0, u);
    palm(18, 13, 1.26, 0.24 + sin(t * 1.7) * 0.023);
    bushes(20, 10, 1.4, true);
    end();
  }
  at(cx, y, u);
  const half = Math.min(w / u * 0.5 + 12, 395);
  const p = palettes[theme];
  for (let i = -1; i <= 1; i += 2) {
    at(0, 0, i, 0, 1);
    poly(
      [
        0,
        20,
        half - 5,
        20,
        half - 23,
        64,
        half - 66,
        77,
        half - 76,
        132,
        half * 0.66,
        158,
        half * 0.56,
        190,
        half * 0.2,
        218,
        0,
        239
      ],
      grad(12, 211, p[12], "#54305d"),
      ink,
      3
    );
    poly(
      [
        half - 40,
        36,
        half - 23,
        64,
        half - 66,
        77,
        half - 76,
        132,
        half * 0.66,
        158,
        half * 0.56,
        190,
        half * 0.2,
        218,
        half * 0.5,
        175,
        half * 0.56,
        118,
        half * 0.7,
        112,
        half * 0.7,
        65
      ],
      "#44214b44"
    );
    poly(
      [half * 0.56, 52, half * 0.62, 100, half * 0.64, 68, half * 0.87, 51, half * 0.9, 32],
      "#ffdf8166"
    );
    for (let j = 0; j < 8; j++) {
      let a = half * (j + 1) * 0.1;
      box(a, 48 + seed(j) * 37, 8 + seed(j + 8) * 15, 8, 5, "#2e154d33");
    }
    end();
  }
  ground(-half, 0, 2 * half, 45, theme);
  for (let d of [-1, 1])
    for (let j = 0; j < 4; j++)
      tendril(d * (half - 12 - j * 21), 23, 3 + Math.floor(seed(j + 2) * 6), t, theme);
  for (let i of [-1, 1]) {
    bushes(i * 132, 4, 1.22);
    bushes(i * 181, 42, 1.45, true);
    flower(i * 91, 1, 0.93, "#fff4c9");
    flower(i * 75, 3, 0.58, "#ff6792");
  }
  oval(0, 2, 62 - 16 * bounce2, 9, "#14244050");
  bird(0, -1 - bounce2 * 62, 1.54, t, skin, bounce2 > 0.1 ? "win" : "idle", 0, sin(bounce2 * 3) * 0.14);
  let bx = 93 + cos(t * 1.38) * 15, by = -113 + sin(t * 2.45) * 10;
  at(bx, by, 1, 0.2);
  for (let s of [-1, 1]) oval(s * 6, -2, Math.abs(cos(t * 11)) * 5 + 1, 7, "#ff7395", ink, 1.6);
  oval(0, 1, 2, 6, ink);
  end();
  for (let i = 0; i < 9; i++)
    star(
      (i % 2 ? -1 : 1) * (72 + seed(i + 1) * 89),
      -30 - 128 * seed(i),
      4 + 3 * sin(t * 3 + i),
      white,
      null,
      0,
      4
    );
  end();
  if (h > 610 || h >= w) {
    const v = Math.min(h / 760, 1.45);
    for (let d of [-1, 1]) {
      at(d === -1 ? 0 : w, h, d === -1 ? v : -v, 0, v);
      for (let i = 0; i < 6; i++) {
        leaf(9 * i, 15, 4 - i * 0.21, 0.03 + i * 0.29, "#087578", "#064766");
      }
      bushes(44, 14, 2.8, true);
      bushes(118, 31, 2.1, true);
      end();
    }
    for (let j = 0; j < 18; j++) {
      let a = (t * 0.071 + seed(j + 9)) % 1;
      if (j % 2)
        star(
          seed(j + 102) * w + 15 * sin(a * 6),
          h * (1 - a * 0.29),
          1 + 4 * sin(pi * a),
          "#fff984",
          null,
          0,
          4
        );
    }
  }
  if (h > 610 || h >= w)
    for (let i of [-1, 1]) {
      at(i === -1 ? 0 : w, -8, i === -1 ? u : -u, 0, u);
      for (let j = 0; j < 6; j++)
        leaf(j * 11, 0, 1.55 - j * 0.08, pi - 0.32 * j + 0.05 * sin(t + j), "#3bbf76", "#168975");
      end();
    }
}
function hazard(k, x, y, t) {
  at(x, y);
  if (k === "g") {
    for (let i = -1; i < 2; i++)
      poly([i * 22 - 9, 58, i * 22, 36 + sin(t * 0.1 + i) * 6, i * 22 + 9, 58], "#f55874", ink, 2);
  } else if (k === "p") {
    for (let i = -1; i <= 1; i++) {
      at(i * 14, -3);
      poly([-10, 0, 0, -(i ? 29 : 38), 10, 0], "#fc5273", ink, 2.7);
      poly([-6, -4, 0, -24, 0, -5], "#ffd8be");
      end();
    }
    box(-24, -7, 48, 8, 4, "#753353", ink, 2.3);
  } else if (k === "t") {
    for (let i = 0; i < 3; i++) {
      at(sin(0.09 * t + i) * 2, -17 - i * 33);
      box(-17, -17, 34, 34, 7, i === 2 ? "#ff7936" : "#e64155", ink, 2.5);
      for (let x2 of [-7, 7]) {
        dot(x2, -2, 4, white);
        dot(x2 - 1, -2, 2, ink);
      }
      poly([-14, -10, 0, -5, 13, -10], null, ink, 3);
      box(-8, 7, 16, 4, 1, ink);
      end();
    }
  } else if (k === "c") {
    for (let i of [-1, 1]) {
      let a = sin(t * 0.17) * 3 * i;
      poly([i * 17, 0, i * 10, -10, i * 23, -24 - a], null, ink, 4);
      dot(i * 24, -23 - a, 8, "#ff454d", ink, 2.3);
      dot(i * 19, -27 - a, 4, "#ff8a38", ink);
    }
    oval(0, -13, 18, 13, "#fc5257", ink, 2.5);
    for (let i of [-1, 1]) {
      dot(i * 7, -22, 6.8, white, ink, 2);
      dot(i * 7 - 2, -22, 3, ink);
    }
    poly([-4, -10, 0, -13, 4, -10], null, ink, 2);
  } else if (k === "b") {
    at(0, -puffer(t), 1, sin(t * 0.09) * 0.16);
    star(0, 0, 24, "#c058fa", ink, 2.5, 10);
    dot(0, 0, 16, "#b95bf3");
    for (let i of [-1, 1]) dot(6 * i, -2, 3.4, ink);
    oval(0, 7, 5, 4, peach, ink);
    end();
  } else {
    at(0, -76 + sin(t * 0.14) * 2);
    for (let i of [-1, 1]) {
      box(i * 16 - 4, -16, 8, 17, 3, "#ff4082", ink);
      oval(i * 16, -16, 11 * Math.abs(cos(t * 0.46)) + 2, 3, white, ink);
    }
    box(-19, -14, 38, 28, 11, "#ff6181", ink, 2.5);
    box(-14, -10, 28, 16, 6, ink);
    for (let i of [-1, 1]) dot(i * 6, -3, 3, "#ffeb69");
    end();
  }
  end();
}
function game(w, h, s, t, skin, fx3, ghost2, editor2, reduced2) {
  const scale = Math.min(h / 338, w / 332, Math.max(1.15, h / 450));
  const base = editor2 ? h < 420 ? h * 0.61 : h * 0.54 : Math.min(h - 60 * scale, Math.max(213 * scale, h * 0.695)), pos = editor2 ? h < 610 && w > h ? w * 0.37 : w * 0.5 : w < 600 ? w * 0.2 : Math.min(w * 0.25, 245 * scale);
  const scroll = s.tick * SPEED;
  at(pos, base, scale);
  let left = -scroll - 440;
  const right = (w - pos) / scale + 200;
  const xx = (tick2) => (tick2 - s.tick) * SPEED;
  for (let i = 0; i <= s.c.tiles.length; i++) {
    const k = s.c.tiles[i], x = xx(slotTick(i));
    if (i === s.c.tiles.length || k === "g") {
      const edge = i === s.c.tiles.length ? Math.max(right, xx(END) + 400) : x - 36;
      if (edge > -pos / scale - 50 && left < right) {
        const l = Math.max(left, -pos / scale - 100);
        const span = Math.min(edge - l, right - l + 110);
        ground(l, 0, span, Math.min(78, (h - base) / scale + 20), s.c.theme);
        if (h - base > 90 * scale)
          for (let f = 0; f < Math.ceil(w / scale / 88) + 3; f++) {
            const tx = (f - 1) * 88 - scroll % 88 - pos / scale;
            if (tx > l + 12 && tx < l + span - 12)
              tendril(tx, 22, 3 + Math.floor((tx + scroll + pos / scale) / 88) % 3, t, s.c.theme);
          }
      }
      left = edge + 72;
    }
  }
  for (let i = -1; i < 17; i++) {
    let x = xx(slotTick(i) - 37);
    if (x < -pos / scale - 100 || x > right) continue;
    if (i % 3 === 0) {
      at(x, 0, 0.36);
      palm(0, 1, 1, 0.12);
      end();
    } else if (i % 2) bushes(x, 1, 0.48);
    else flower(x, -3, 0.49, white);
  }
  const finish3 = xx(END);
  if (finish3 < right) {
    box(finish3 - 4, -157, 8, 160, 4, white, ink, 2);
    dot(finish3, -159, 7, golden, ink, 2);
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 3; b++)
        box(
          finish3 + 3 + a * 12,
          -152 + b * 12 + 3 * sin(t * 5 + a * 0.8),
          12.7,
          12,
          0,
          (a + b) % 2 ? white : ink
        );
    label("FINISH", finish3, -180, 16);
  }
  s.c.tiles.forEach((k, i) => {
    let x = xx(slotTick(i));
    if (x < -pos / scale - 90 || x > right || k === ".") return;
    hazard(k, x, 0, editor2 ? t * 60 : s.tick);
    if (s.c.authors[i])
      label(
        s.c.authors[i],
        x,
        -(k === "t" || k === "d" || k === "b" ? 125 : 52),
        14,
        "#fff7a1",
        ink,
        3.4
      );
  });
  for (let [i, o] of s.c.gems.entries()) {
    let x = xx(o.tick);
    if (s.hits.has(i) || x < -pos / scale - 30 || x > right) continue;
    const y = -o.y + sin(t * 5 + i) * 2;
    if (o.star) {
      at(x, y, 1, sin(t * 4 + i) * 0.14);
      star(0, 0, 13, "#ffb81f", "#9a4925", 2.6);
      star(0, -1.6, 10, "#ffed42");
      star(-3, -4, 4, white, null, 0, 4);
      end();
    } else {
      oval(x, y, 5.5, 7.5, "#ffbd20", "#bc6123", 1.7);
      oval(x, y - 2, 4, 5, "#ffe948");
      dot(x - 1, y - 4, 1.6, white);
    }
  }
  if (ghost2 && !editor2) {
    g.globalAlpha = 0.48;
    bird(xx(ghost2.tick) + 17, -ghost2.y / 10, 0.43, t, 4, ghost2.jumps ? "air" : "run");
    g.globalAlpha = 1;
  }
  if (editor2 && h > 675) {
    poly([-9, -195, 0, -186 + sin(t * 5) * 3, 9, -195], null, ink, 4);
  }
  if (!editor2) {
    let dt = fx3.age, dy = s.dead ? Math.max(-110, dt * dt * 730 - dt * 490) : 0;
    if (!s.dead) oval(0, 2, 16 - s.y / 180, 3, "#11244455");
    if (s.combo >= 10 && !reduced2 && !s.dead) {
      for (let i = 0; i < 4; i++) {
        let arr = [];
        for (let j = 0; j < 13; j++)
          arr.push(-10 - j * 5, -s.y / 10 - 20 + (i - 1.5) * 3 + sin(t * 15 + j * 0.45) * j * 0.3);
        poly(arr, null, ["#ff6577", "#ffdf4e", "#43ffd5", "#fffde0"][i], 3);
      }
      star(-74, -s.y / 10 - 18, 5 + 2 * sin(13 * t), "#fff979", null, 0, 4);
    }
    if (s.jumps === 2 && !s.dead && !reduced2) {
      for (let j = 0; j < 6; j++)
        star(
          -12 - j * 6,
          -s.y / 10 - 12 + 4 * sin(t * 20 + j),
          5 - j * 0.65,
          j % 2 ? white : "#ffee47",
          null,
          0,
          4
        );
    }
    bird(
      0,
      -s.y / 10 + dy,
      0.48,
      t,
      skin,
      s.dead ? "hurt" : s.won ? "win" : s.jumps ? "air" : s.tick ? "run" : "idle",
      0,
      s.dead ? -dt * 8 : s.jumps ? -s.v * 2e-3 : 0,
      fx3.squash
    );
  }
  for (let p of fx3.bits) {
    g.globalAlpha = Math.min(1, p.life * 3);
    star(p.x - scroll, p.y, p.r * p.life * 2, p.color, null, 0, p.sides);
  }
  g.globalAlpha = 1;
  end();
  return { base, scale, pos };
}

// ../play/ui.mjs
var icons = {
  play: '<path fill="#fffef2" d="M6 4Q6 1 9 3L21 10Q24 12 21 14L9 21Q6 23 6 20Z"/>',
  star: '<path fill="#ffd12e" d="m12 1 3.6 6.4 7 1-5.2 5.3 1.4 7.4L12 18l-6.8 3.1L6.6 14 1 8.4l7.2-1Z"/>',
  coin: '<circle cx="12" cy="12" r="10" fill="#ffbb1c"/><circle cx="12" cy="12" r="7.5" stroke="#fff083" stroke-width="2" fill="#ffcb25"/><path stroke="#df8520" d="M12 8v8"/>',
  trap: '<path fill="#ff6b48" d="M17 9q5 0 3-5M18 2l4 4m-1-5-4 5"/><circle cx="10" cy="14" r="8" fill="#4c3c72"/><path stroke="#fff" fill="none" d="m5 12 1-2m3 4 4 2m-3 1 2-4"/>',
  cup: '<path fill="#ffd74d" d="M6 5H1q0 7 7 7m10-7h5q0 7-7 7M11 13v5l-4 1v2h10v-2l-4-1v-5"/><path d="M5 2h14q0 13-7 13T5 2Z" fill="#ffbe21"/><path d="M9 5v3" stroke="white"/>',
  medal: '<path fill="#ff6082" d="M6 13 3 23l6-2 3-5 3 5 6 2-3-10"/><circle cx="12" cy="9" r="8" fill="#ffcd33"/><path d="m8 9 3 3 5-6" fill="none"/>',
  calendar: '<rect x="2" y="4" width="20" height="17" fill="#fff9e7" rx="3"/><path d="M2 10V7q0-3 3-3h14q3 0 3 3v3Z" fill="#ff5c67"/><path d="M7 2v4m10-4v4m-9 9 3 3 5-6" fill="none"/>',
  shirt: '<path fill="#8d6bff" d="m8 3-7 4 3 6 3-1v9h11v-9l2 1 3-6-7-4q-4 6-8 0Z"/><path d="M11 11h3v3h-3Z" stroke="#ffe87b" fill="#ffe87b"/>',
  gear: '<path d="M10 2h4l1 3 3-1 3 4-2 3v2l2 3-3 4-3-1-1 3h-4l-1-3-3 1-3-4 2-3v-2L3 8l3-4 3 1Z" fill="#b4c6ec"/><circle cx="12" cy="12" r="4"/>',
  pause: '<rect x="5" y="4" width="5" height="16" rx="2" fill="#563789"/><rect x="14" y="4" width="5" height="16" rx="2" fill="#563789"/>',
  close: '<path d="m6 6 12 12M6 18 18 6" stroke-width="4"/>',
  back: '<path d="m15 4-8 8 8 8" stroke-width="4" fill="none"/>',
  next: '<path d="m9 4 8 8-8 8" stroke-width="4" fill="none"/>',
  check: '<path d="m4 13 5 5L20 6" stroke-width="4" fill="none"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3" fill="#dabff9"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" fill="none"/>',
  share: '<path d="m18 5-12 7 12 7" fill="none" stroke-width="3"/><circle cx="18" cy="5" r="3" fill="#fff"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>',
  map: '<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2Z" fill="#9ff39c"/><path d="M8 3v15m8 3V6M5 11l6 2 8-3" fill="none"/>'
};
var icon = (k) => k ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[k] + "</svg>" : "";
var btn = (act, txt, kind = "", ic = "") => '<button class="btn ' + kind + '" data-a="' + act + '">' + icon(ic) + txt + "</button>";
var round = (act, ic, title, kind = "") => '<button class="circle ' + kind + '" aria-label="' + title + '" data-a="' + act + '">' + icon(ic) + "</button>";
var small = (n) => Number(n).toLocaleString("en-US");
var tag = (t) => '<div class="tag">' + t + "</div>";
var row = (...e) => '<div class="row">' + e.join("") + "</div>";
var stat = (n, ic) => '<div class="stat">' + icon(ic) + n + "</div>";
var list = (e) => '<div class="list">' + e.join("") + "</div>";
var dock = (a, i, t, k = "") => '<button data-a="' + a + '"><span class="circle ' + k + '">' + icon(i) + "</span>" + t + "</button>";
var item = (a, i, title, desc, end2 = "", k = "") => '<button class="item ' + k + '" data-a="' + a + '">' + i + '<span class="fill"><b>' + title + "</b><small>" + desc + "</small></span>" + end2 + "</button>";
var $ = (s) => document.querySelector(s);
var ctx;
function audio() {
  try {
    ctx ?? (ctx = new AudioContext());
    if (ctx.state === "suspended") ctx.resume().catch(() => {
    });
  } catch {
  }
}
var fx = {
  button: [620, 430, 0.065, 0.06],
  jump: [330, 790, 0.14, 0.065],
  double: [470, 1250, 0.18, 0.06],
  coin: [1450, 1760, 0.067, 0.033],
  star: [1260, 2380, 0.13, 0.048],
  crash: [163, 33, 0.29, 0.14],
  land: [110, 54, 0.07, 0.045],
  win: [400, 1560, 0.36, 0.095],
  place: [265, 120, 0.12, 0.085]
};
function play(name) {
  if (!ctx || ctx.state !== "running") return;
  const [a, b, d, v] = fx[name], t = ctx.currentTime, o = ctx.createOscillator(), gain = ctx.createGain();
  o.type = name === "crash" || name === "land" ? "triangle" : "sine";
  o.frequency.setValueAtTime(a, t);
  o.frequency.exponentialRampToValueAtTime(b, t + d);
  gain.gain.setValueAtTime(1e-4, t);
  gain.gain.linearRampToValueAtTime(v, t + 7e-3);
  gain.gain.exponentialRampToValueAtTime(1e-4, t + d);
  o.connect(gain);
  gain.connect(ctx.destination);
  o.start(t);
  o.stop(t + d + 0.01);
}

// ../play/app.mjs
var menu = $("#menu");
var shade = $("#shade");
var panel = $("#panel");
var state = {
  name: "Mango",
  coins: 0,
  skin: 0,
  owned: [0],
  best: {},
  peak: 0,
  stars: 0,
  wins: 0,
  proofs: 0,
  races: 0,
  cups: 0,
  sound: true,
  motion: !matchMedia("(prefers-reduced-motion:reduce)").matches,
  ghost: true,
  events: {},
  latest: ""
};
var key = "campuspal.sabotage.1";
var persistent = true;
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key)));
} catch {
  persistent = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    persistent = false;
  }
}
if (!nameOK(state.name)) state.name = "Mango";
if (!state.id) {
  state.id = Array.from(
    crypto.getRandomValues(new Uint8Array(24)),
    (i) => i.toString(16).padStart(2, "0")
  ).join("");
  save();
}
function count(e) {
  state.events[e] = (state.events[e] || 0) + 1;
  save();
}
var root = "https://allen739.github.io/campuspal/play/";
var api = ["127.0.0.1", "localhost"].includes(location.hostname) && location.protocol === "http:" ? "http://127.0.0.1:8787" : "https://campuspal-10t1.onrender.com";
var reduced = () => !state.motion;
document.body.classList.toggle("reduce", reduced());
var sound = (k) => {
  if (state.sound) play(k);
};
var toastTimer;
function toast(msg) {
  const box2 = $("#toast");
  box2.textContent = msg;
  box2.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box2.classList.remove("show"), 2350);
}
var mode = "home";
var phase = "";
var dialog = "";
var dismiss = null;
var sim;
var ghost;
var opponent;
var challenge;
var latestWin;
var editor;
var trackTime = 0;
var bounce = 0;
var elapsed = 0;
var pending = 0;
var attempt = 0;
var review = null;
var lastFrame;
var ghostOn = false;
var boardState;
var boardTimer;
var activeC;
var returnTo;
var fx2 = { bits: [], squash: 0, age: 0 };
var titles = ["Baobab Bay", "Saffron Skies", "Moonlit Reef"];
var scenes = [
  "A storm blew Mango\u2019s stars across the bay. Follow the trail past the crabs.",
  "The market is closing. Bounce above the puffers and slip under delivery drones.",
  "The lighthouse needs its last spark. Double jump over the stacked totems."
];
var levels = () => stages.filter((_, i) => state.best[i]).length;
var nextStage = () => Math.min(levels(), 11);
var stageName = (c) => c.level >= 19e3 ? "Daily Cup" : stages[c.level][0];
var coins = () => stat(small(state.coins), "coin");
var face = (skin) => '<canvas class="face" width="220" height="220" data-skin="' + skin + '"></canvas>';
function faces() {
  for (let el of document.querySelectorAll(".face")) {
    const ctx2 = el.getContext("2d");
    use(ctx2);
    bird(110, 202, 1.9, 1.2, +el.dataset.skin);
  }
}
function hide() {
  clearTimeout(boardTimer);
  dialog = "";
  dismiss = null;
  shade.hidden = true;
  panel.innerHTML = "";
  $("#toast").classList.remove("show");
}
function modal(id, title, content, close = home) {
  hide();
  dialog = id;
  dismiss = close;
  shade.hidden = false;
  panel.innerHTML = '<header><h1 id="heading">' + title + "</h1>" + (close ? round("close", "close", "Close", "close rose") : "") + '</header><div class="stack">' + content + "</div>";
  panel.scrollTop = 0;
  faces();
}
function home() {
  hide();
  mode = "home";
  phase = "";
  menu.className = "";
  challenge = null;
  review = null;
  opponent = null;
  activeC = null;
  menu.innerHTML = '<div class="bar"><button id="profile" class="pill" data-a="echo">' + icon("back") + " Echo Run</button>" + row(coins(), round("settings", "gear", "Settings")) + '</div><div class="logo" aria-label="CampusPal Sabotage"><span class="name">Campus<i>Pal</i></span><span class="ribbon">' + icon("star") + "SABOTAGE" + icon("star") + '</span></div><div class="home">' + btn("go", "Play", "gold", "play") + btn("sabotage", "Sabotage", "violet", "trap") + '</div><div class="dock">' + dock("map", "map", "Islands") + dock("daily", "calendar", "Daily Cup", state.day === dayId() ? "" : "new") + dock("shop", "shirt", "Outfits") + dock("awards", "medal", "Awards") + dock("board", "cup", "Ranks") + "</div>";
  faces();
  if (!persistent) toast("Storage unavailable. Progress lasts this session.");
}
function mapPage(zone = Math.floor(nextStage() / 4)) {
  const current = nextStage();
  modal(
    "map",
    titles[zone],
    row(
      round("world-" + (zone + 2) % 3, "back", "Previous island"),
      tag("ISLAND " + (zone + 1) + " / 3"),
      round("world-" + (zone + 1) % 3, "next", "Next island")
    ) + "<p>" + scenes[zone] + "</p>" + list(
      stages.slice(zone * 4, zone * 4 + 4).map(([name], i) => {
        const id = zone * 4 + i, r = state.best[id];
        return item(
          "stage-" + id,
          '<b class="badge">' + (id + 1) + "</b>",
          name,
          r ? small(r.score) + " pts \xB7 " + r.stars + " / 15 stars" : id > current ? "Clear the previous course" : "Ready to run",
          icon(id > current ? "lock" : r ? "star" : "play"),
          id > current ? "off" : id === current ? "me" : ""
        );
      })
    ) + btn("sabotage", "Remix a course", "violet", "trap")
  );
}
function settings() {
  modal(
    "settings",
    "Your Pal",
    '<div class="crest">' + face(state.skin) + '</div><label>Nickname on shared links<input id="nickname" maxlength="12" value="' + state.name + '" autocomplete="off"></label><small>Friends can see this name in your challenges. Pick a nickname you\u2019re happy to share.</small>' + list(
      [
        ["sound", "Sound effects"],
        ["motion", "Extra motion"],
        ["ghost", "Show race ghost"]
      ].map(
        ([k, v]) => item("toggle-" + k, "", v, "", state[k] ? "On" : "Off", state[k] ? "me" : "")
      )
    ) + btn("save", "Save", "gold", "check") + btn("help", "How to play") + '<small>Progress and play counters stay on this device. Daily Cup scores are only sent when you post them.</small><a class="foot" href="https://campuspal-10t1.onrender.com/" target="_blank" rel="noopener">Open the original CampusPal</a>'
  );
}
function help() {
  modal(
    "help",
    "Field guide",
    list(
      [
        ["play", "Tap to jump", "Tap again in the air to double jump. Space and \u2191 work too."],
        [
          "star",
          "Follow the stars",
          "Grab 10 in a row for a comet trail. Each 10 in your longest chain earns 10 bonus coins on a win."
        ],
        [
          "trap",
          "Beat your trap",
          "Dodge crabs, spikes and gaps. Double jump over pink puffers and tall totems. Stay low for drones."
        ],
        [
          "share",
          "Pass it on",
          "Add one trap, clear the new route, then send the link. Friends can race your ghost."
        ]
      ].map(([i, t, d]) => item("none", icon(i), t, d))
    ) + btn("go", "Play", "gold", "play")
  );
}
function shop() {
  modal(
    "shop",
    "Outfits",
    coins() + '<div class="tiles">' + skins.map(
      ([n], i) => '<button data-a="wear-' + i + '" class="tile ' + (state.skin === i ? "chosen" : "") + '">' + face(i) + n + "<small>" + (state.skin === i ? "Wearing" : state.owned.includes(i) ? "Equip" : i * 45 + " coins") + "</small></button>"
    ).join("") + "</div><p>Earn coins by finishing courses. Every outfit has the same jump height.</p>"
  );
}
function achievements() {
  return [
    ["First flight", "Finish a run", state.wins, 1],
    ["Bay explorer", "Clear the first island", levels(), 4],
    ["Troublemaker", "Prove your first trap", state.proofs, 1],
    ["Catch me", "Finish a friend\u2019s challenge", state.races, 1],
    ["Star power", "Collect stars in winning runs", state.stars, 100],
    ["Golden touch", "Build a 25-pickup combo", state.peak, 25],
    ["Morning bird", "Finish a Daily Cup", state.cups, 1],
    ["Fashion flock", "Own every outfit", state.owned.length, 6],
    ["Island legend", "Clear all 12 courses", levels(), 12]
  ];
}
function awards() {
  const a = achievements();
  modal(
    "awards",
    "Your awards",
    tag(a.filter(([, , v, n]) => v >= n).length + " / " + a.length + " UNLOCKED") + list(
      a.map(
        ([title, desc, v, n]) => item(
          "none",
          icon("medal"),
          title,
          desc + '<div class="meter"><div style="width:' + Math.min(100, v / n * 100) + '%"></div></div>',
          v >= n ? icon("check") : v + "/" + n,
          v >= n ? "me" : "off"
        )
      )
    )
  );
}
function daily() {
  modal(
    "daily",
    "Daily Cup",
    tag("ONE COURSE \xB7 24 HOURS") + "<p>Race today\u2019s route as often as you like. Everyone gets the same traps until midnight UTC.</p>" + (state.day === dayId() ? stat("Best " + small(state.dayScore) + " pts", "star") : "") + btn("cup", "Start cup", "gold", "play") + btn("board", "World rankings", "violet", "cup")
  );
}
function hub() {
  modal(
    "hub",
    "Sabotage",
    tag("ONE MORE TRAP") + "<p>Pick a spot, drop a trap and beat your own creation. Send the replay to a friend and see what they add.</p>" + btn("make", "Create challenge", "gold", "trap") + (state.latest ? btn("latest", "My last challenge", "", "share") : "") + (state.inbox ? btn("inbox", "Last received challenge") : "") + '<textarea aria-label="Challenge link" placeholder="Paste a friend\u2019s link here" maxlength="2550" id="invite"></textarea>' + btn("join", "Open challenge", "violet", "play") + "<small>Placing traps as " + state.name + ". Change your nickname in Settings.</small>"
  );
}
function invite(raw) {
  try {
    const code = raw.trim().split("#s=").at(-1);
    challenge = decode(code);
    count("opened");
    state.inbox = code;
    save();
    const { c, score, by } = challenge;
    modal(
      "invite",
      by + "\u2019s challenge",
      tag(stageName(c)) + "<p>" + c.added.length + " added traps \xB7 " + small(score) + " points to beat</p>" + (c.added.length ? list(
        c.added.slice(-3).reverse().map(
          ([i, k, n]) => item("none", icon("trap"), traps[k] + " by " + n, "Spot " + (i + 1))
        )
      ) : "") + btn("race", "Race the ghost", "gold", "play") + btn("watch", "Watch replay") + "<small>Complete the run to add your own trap. Nicknames are chosen by players.</small>"
    );
  } catch {
    toast("Invalid challenge. Copy the entire link.");
  }
}
function edit(c, spot = 0, k = "c") {
  const free = c.tiles.flatMap((a, i) => a === "." ? [i] : []);
  if (!free.length) {
    toast("Course full! Start a new chain.");
    return;
  }
  hide();
  mode = "edit";
  phase = "";
  spot = (spot + free.length) % free.length;
  const slot = free[spot];
  editor = { c, spot, k, slot };
  const next = course(c.level, [...c.added, [slot, k, state.name]]);
  sim = start(next);
  sim.tick = slotTick(slot);
  fx2 = { bits: [], age: 0, squash: 0 };
  const tip = {
    c: "Jump over the claw",
    b: "Double jump the bounce",
    d: "Stay below the drone",
    p: "Jump the spikes",
    g: "Watch the edge",
    t: "Double jump the stack"
  };
  const slots = next.tiles.map(
    (a, i) => '<button aria-label="Spot ' + (i + 1) + '" data-a="slot-' + free.indexOf(i) + '" ' + (i === slot ? 'class="current"' : a !== "." ? "disabled" : "") + "></button>"
  ).join("");
  menu.innerHTML = '<div class="editTip">' + tag("PLACE ONE TRAP") + '<div class="slots">' + slots + "</div><div>" + tip[k] + '</div></div><div class="row spread" id="editnav">' + round("home", "close", "Cancel", "rose") + row(
    round("left", "back", "Previous spot"),
    stat("Spot " + (slot + 1) + " / 15", "trap"),
    round("right", "next", "Next spot")
  ) + '</div><div id="editor"><div class="row">' + Object.entries(traps).map(
    ([id, n]) => '<button class="tile ' + (id === k ? "chosen" : "") + '" data-a="trap-' + id + '"><canvas width="88" height="88" data-trap="' + id + '"></canvas>' + n + "</button>"
  ).join("") + "</div>" + row(btn("verify", "Beat your trap", "gold", "play")) + "</div>";
  for (const el of document.querySelectorAll("[data-trap]")) {
    const id = el.dataset.trap, ctx2 = el.getContext("2d");
    use(ctx2);
    ctx2.scale(2, 2);
    ctx2.translate(22, id === "g" ? 3 : 40);
    let size = { g: 0.57, d: 0.41, b: 0.78, t: 0.36, c: 0.64, p: 0.88 }[id];
    ctx2.scale(size, size);
    hazard(id, 0, 0, 0);
  }
}
function startRun(c, type, rival = null, back = null) {
  hide();
  mode = type;
  activeC = c;
  opponent = rival;
  returnTo = back;
  attempt = 0;
  resetRun();
}
function resetRun(fast = false) {
  hide();
  phase = fast ? "run" : "ready";
  attempt++;
  elapsed = pending = 0;
  review = null;
  sim = start(activeC);
  ghost = opponent ? start(activeC) : null;
  ghostOn = !!ghost && state.ghost && mode !== "replay";
  fx2 = { bits: [], age: 0, squash: 0 };
  menu.className = "run";
  menu.innerHTML = '<div class="bar">' + stat('<span id="points">0</span>', "star") + '<div id="racebar"><div class="track"><div id="fill"></div></div></div>' + stat('<span id="seconds">20s</span>', "") + round("pause", "pause", "Pause") + '</div><div id="combo"></div><div class="strip" id="strip">' + tag(
    mode === "verify" ? "PROVE YOUR TRAP" : mode === "race" ? "RACE " + opponent.by : mode === "replay" ? "REPLAY" : mode === "cup" ? "DAILY CUP" : "COURSE " + (activeC.level + 1) + " / 12"
  ) + "<h2>" + stageName(activeC) + '</h2></div><div id="prompt" class="prompt"></div>';
  if (!fast)
    $("#prompt").innerHTML = '<button class="tag tap" data-a="begin">' + icon("play") + (mode === "replay" ? "Watch run" : "Tap to start") + "</button>" + (mode === "replay" ? "Recorded run" : activeC.tiles.includes("t") ? "Double jump the totems \xB7 Stay low for drones" : activeC.tiles.includes("b") ? "Double jump the puffers" : "Tap to jump \xB7 Tap again for a double");
  else begin();
}
function begin() {
  phase = "run";
  $("#strip").hidden = true;
  $("#prompt").innerHTML = mode === "replay" ? tag("REPLAY \xB7 " + opponent.by) : "";
  if (mode !== "replay") {
    count("started");
    sound("button");
  }
}
function pause() {
  if (phase !== "run" && phase !== "ready" && phase !== "review") return;
  const prev = phase;
  phase = "paused";
  pending = 0;
  const resume = () => {
    hide();
    phase = prev;
    elapsed = 0;
  };
  modal(
    "pause",
    "Paused",
    tag(stageName(activeC)) + row(stat(sim.stars + " / 15", "star"), stat("Try " + attempt, "play")) + btn("close", "Resume", "gold", "play") + btn("retry", "Restart") + (mode === "verify" ? btn("change", "Move trap") : "") + btn("home", "Back to menu"),
    resume
  );
}
function finish2() {
  if (mode === "replay") {
    modal(
      "watched",
      "Replay complete",
      stat(small(sim.points) + " pts", "star") + btn("retry", "Watch again", "gold", "play") + btn("return", "Back"),
      returnTo || home
    );
    return;
  }
  if (sim.dead) {
    if (!review) count("crashes");
    const i = sim.cause, k = activeC.tiles[i], by = activeC.authors[i];
    const hint = {
      p: "Jump just before the spikes.",
      c: "Jump a little before you reach the crab.",
      b: "Tap twice to clear the bouncing puffer.",
      d: "Stay on the ground under the drone.",
      t: "Jump early, then tap again on the way up.",
      g: "Jump near the edge to clear the gap."
    }[k];
    const crashTitle = by ? mode === "verify" && by === state.name ? "Your own trap!" : by + " got you!" : { g: "Splash!", c: "Snapped!", p: "Ouch!", t: "Bonk!", b: "Puffed!", d: "Buzzed!" }[k];
    modal(
      "lost",
      crashTitle,
      tag(Math.floor(sim.tick / 12) + "% \xB7 TRY " + attempt) + '<div class="crash"><canvas width="190" height="140" id="oops"></canvas></div><p>' + hint + "</p>" + btn("retry", "Try again", "gold", "play") + btn("slow", "See the crash in slow motion") + (mode === "verify" ? btn("change", "Move trap") : mode === "race" ? btn("watch", "Watch their run") : "") + btn("home", "Back to menu")
    );
    use($("#oops").getContext("2d"));
    bird(90, 130, 1.18, 2, state.skin, "hurt", 0, -0.16);
    star(159, 27, 15, "#ffd524", ink, 3);
    star(39, 31, 10, "#ffe169", ink, 3);
    return;
  }
  const before = achievements().map((a) => a[2] >= a[3]);
  const bonus = Math.floor(sim.peak / 10) * 10, gain = sim.hits.size + 5 + bonus;
  state.wins++;
  state.stars += sim.stars;
  state.coins += gain;
  state.peak = Math.max(state.peak, sim.peak);
  let extra = "", title = "Made it!";
  const rec = { score: sim.points, stars: sim.stars, taps: sim.taps };
  if (mode === "story") {
    const i = activeC.level;
    if (!state.best[i] || state.best[i].score < rec.score) state.best[i] = rec;
    title = i === 11 ? "Stars restored!" : (i + 1) % 4 === 0 ? "Island clear!" : "Course clear!";
    extra = i < 11 ? btn("stage-" + (i + 1), "Next course", "gold", "next") : "<p>The lighthouse shines again. Mango made it home!</p>" + btn("map", "All islands", "gold", "map");
  } else if (mode === "cup") {
    state.cups++;
    if (activeC.level === dayId()) {
      if (state.day !== dayId() || sim.points > state.dayScore) {
        state.dayScore = sim.points;
        state.dayTaps = sim.taps;
      }
      state.day = dayId();
      extra = btn("publish", "Post best to World", "gold", "cup") + "<small>Optional. Posts your best score and replay under a random alias until the cup resets.</small>";
    } else extra = btn("daily", "New day \xB7 New cup", "gold");
  } else if (mode === "verify") {
    state.proofs++;
    title = "Trap verified!";
  } else {
    state.races++;
    title = sim.points > opponent.score ? "Ghost beaten!" : sim.points === opponent.score ? "It\u2019s a tie!" : "Challenge clear!";
  }
  latestWin = { c: activeC, ...rec, by: state.name };
  const code = encode(activeC, state.name, sim.taps);
  if (mode === "verify") {
    state.latest = code;
    extra = btn("share", "Challenge a friend", "gold", "share");
  }
  if (mode !== "verify" && activeC.tiles.includes("."))
    extra += btn("remix", "Add a trap", "violet", "trap");
  const award = achievements().filter((a, i) => !before[i] && a[2] >= a[3]).map((a) => a[0]);
  count("finishes");
  modal(
    "won",
    title,
    tag(small(sim.points) + " POINTS") + row(stat("+" + gain, "coin"), stat(sim.stars + "/15", "star"), stat("\xD7" + sim.peak, "")) + (bonus ? "<p>Comet streak \xB7 " + bonus + " bonus coins included!</p>" : "") + (mode === "race" ? "<p>" + opponent.by + " scored " + small(opponent.score) + "</p>" : "") + (award.length ? "<p>New award \xB7 " + award.join(" \xB7 ") + "</p>" : "") + extra + row(
      btn("retry", "Retry"),
      btn("replay", "Replay"),
      mode !== "verify" ? btn("share", "Share", "", "share") : ""
    ) + btn("home", "Menu")
  );
}
function winLink() {
  return root + "#s=" + encode(latestWin.c, latestWin.by, latestWin.taps);
}
function shareBox() {
  const link = winLink();
  state.latest = link.split("#s=")[1];
  save();
  modal(
    "link",
    "Your challenge",
    tag(stageName(latestWin.c)) + '<p>Anyone with the link can race this ghost, see the nicknames and add a trap after winning.</p><textarea readonly aria-label="Challenge link" id="sharelink">' + link + "</textarea>" + btn("send", "Send challenge", "gold", "share") + btn("copy", "Copy link") + btn("home", "Menu")
  );
}
async function share(send) {
  const url = winLink(), text = "Can you beat my " + latestWin.score + " on " + stageName(latestWin.c) + "?";
  try {
    if (send && window.Capacitor?.isNativePlatform()) {
      await window.Capacitor.Plugins.Share.share({ title: "CampusPal", text, url });
      count("shared");
      return;
    }
    if (send && navigator.share) {
      await navigator.share({ title: "CampusPal", text, url });
      count("shared");
      return;
    }
    await navigator.clipboard.writeText(url);
    count("copied");
    toast("Challenge link copied!");
  } catch (e) {
    if (e.name === "AbortError") return;
    $("#sharelink")?.select();
    if (document.execCommand("copy")) toast("Copied!");
    else toast("Select the link and copy it.");
  }
}
var request = 0;
async function board(action2 = "read") {
  const n = ++request, day = dayId();
  if (dialog !== "board" || action2 !== "read")
    modal(
      "board",
      "World ranks",
      tag("DAILY CUP") + "<p>" + (action2 === "post" ? "Checking your replay\u2026" : "Getting today\u2019s scores\u2026") + "</p><small>The free server can take a minute to wake up.</small>" + btn("daily", "Play now", "gold")
    );
  clearTimeout(boardTimer);
  const timeout = new AbortController(), timer = setTimeout(() => timeout.abort(), 85e3);
  try {
    const r = await fetch(api + "/api/sabotage", {
      method: "POST",
      body: JSON.stringify({
        action: action2,
        key: state.id,
        day,
        taps: action2 === "post" ? state.dayTaps : void 0
      }),
      signal: timeout.signal
    });
    if (!r.ok) throw Error();
    const data = await r.json();
    if (dialog !== "board" || n !== request) return;
    const mine = data.rows.find((p) => p.me), scroll = panel.scrollTop;
    boardState = data;
    modal(
      "board",
      "World ranks",
      tag("DAILY CUP \xB7 UTC") + "<p>Today you\u2019re " + data.alias + ". Tap a score to race its ghost.</p>" + (data.rows.length ? list(
        data.rows.map(
          (p, i) => item(
            "rival-" + i,
            '<span class="badge">' + p.rank + "</span>",
            p.me ? "You" : p.name,
            small(p.score) + " pts",
            icon("play"),
            p.me ? "me" : ""
          )
        )
      ) : "<p>No runs posted yet. Set the first score!</p>") + btn("cup", "Run today\u2019s cup", "gold", "play") + (state.day === day && (!mine || mine.score < state.dayScore) ? btn("publish", "Post my best replay") + "<small>Shares your taps and score under today\u2019s alias.</small>" : "") + (mine ? btn("remove", "Remove my score") : "") + "<small>Top 30 and your place \xB7 Updates every 30 seconds</small>"
    );
    panel.scrollTop = scroll;
    boardTimer = setTimeout(() => {
      if (!document.hidden && dialog === "board") board();
    }, 3e4);
  } catch {
    if (dialog === "board" && n === request)
      modal(
        "offline",
        "Ranks offline",
        "<p>Your best run is saved locally. Try again when connected.</p>" + btn("board", "Reconnect", "gold") + btn("cup", "Play Daily Cup")
      );
  } finally {
    clearTimeout(timer);
  }
}
var sceneFX = () => {
};
function action(cmd) {
  const [a, id] = cmd.split("-"), i = Number(id);
  audio();
  if (a !== "begin" && a !== "none") sound("button");
  switch (a) {
    case "close":
      return dismiss?.();
    case "home":
      return home();
    case "go":
      return startRun(course(nextStage()), "story", state.best[nextStage()] || null);
    case "echo":
      return location.assign("./index.html");
    case "settings":
      return settings();
    case "help":
      return help();
    case "toggle":
      state[id] = !state[id];
      document.body.classList.toggle("reduce", reduced());
      save();
      {
        const v = $("#nickname").value;
        settings();
        $("#nickname").value = v;
      }
      return;
    case "save": {
      let v = $("#nickname").value.trim();
      if (!nameOK(v)) return toast("Use 1\u201312 letters, numbers, spaces, - or _.");
      state.name = v;
      save();
      return home();
    }
    case "shop":
      return shop();
    case "wear": {
      if (!state.owned.includes(i)) {
        if (state.coins < i * 45)
          return toast("Finish more runs to earn " + (i * 45 - state.coins) + " coins.");
        return modal(
          "buy",
          "Unlock " + skins[i][0] + "?",
          '<div class="crest">' + face(i) + "</div>" + coins() + btn("buy-" + i, "Spend " + i * 45 + " coins", "gold", "coin"),
          shop
        );
      }
      state.skin = i;
      save();
      home();
      shop();
      bounce = 1;
      return;
    }
    case "buy":
      if (!state.owned.includes(i) && state.coins >= i * 45) {
        state.coins -= i * 45;
        state.owned.push(i);
        action("wear-" + i);
        sound("win");
      }
      return;
    case "map":
      return mapPage();
    case "world":
      return mapPage(i);
    case "stage":
      if (i > nextStage()) return toast("Finish the previous course first.");
      return startRun(course(i), "story", state.best[i] || null);
    case "awards":
      return awards();
    case "daily":
      return daily();
    case "cup":
      return startRun(course(dayId()), "cup");
    case "board":
      return board();
    case "publish":
      return board("post");
    case "remove":
      return board("remove");
    case "rival": {
      let p = boardState.rows[i];
      return startRun(course(boardState.day), "cup", { by: p.name, taps: p.taps, score: p.score });
    }
    case "sabotage":
      return hub();
    case "latest":
      return invite(state.latest);
    case "inbox":
      return invite(state.inbox);
    case "join":
      return invite($("#invite").value);
    case "watch":
      return startRun(challenge.c, "replay", challenge, () => {
        home();
        invite(state.inbox);
      });
    case "race":
      return startRun(challenge.c, "race", challenge);
    case "make":
      return edit(course(0), 4);
    case "remix":
      return edit(activeC);
    case "slot":
      if (i >= 0) edit(editor.c, i, editor.k);
      return;
    case "trap":
      sound("place");
      return edit(editor.c, editor.spot, id);
    case "left":
    case "right":
      return edit(editor.c, editor.spot + (a === "left" ? -1 : 1), editor.k);
    case "verify":
      return startRun(sim.c, "verify");
    case "change":
      return edit(editor.c, editor.spot, editor.k);
    case "begin":
      return begin();
    case "pause":
      return pause();
    case "slow": {
      const taps = sim.taps, until = sim.tick;
      review = { taps };
      hide();
      phase = "review";
      elapsed = 0;
      pending = 0;
      ghostOn = false;
      fx2 = { bits: [], age: 0, squash: 0 };
      sim = start(activeC);
      while (sim.tick < until - 112 && !sim.dead) step(sim, taps[sim.taps.length] === sim.tick);
      $("#strip").hidden = false;
      $("#strip").innerHTML = tag("SLOW MO \xB7 0.5\xD7");
      $("#prompt").innerHTML = btn("retry", "Retry now", "gold", "play");
      return;
    }
    case "retry":
      resetRun(true);
      $("#strip").innerHTML = "";
      return;
    case "replay":
      return startRun(latestWin.c, "replay", latestWin, home);
    case "return":
      return returnTo?.();
    case "send":
    case "copy":
      return share(a === "send");
    case "share":
      return shareBox();
  }
}
function press() {
  if (dialog) return;
  audio();
  if (mode === "home") {
    bounce = 1;
    sound("jump");
    return;
  }
  if (phase === "ready") {
    begin();
    return;
  }
  if (phase === "run" && mode !== "replay" && sim.jumps < 2)
    pending = Math.min(pending + 1, 2 - sim.jumps);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-a]");
  if (a && !a.disabled) {
    if (e.detail) a.blur();
    action(a.dataset.a);
  }
  if (e.target === shade) dismiss?.();
});
var dragX = null;
window.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button,a,input,textarea") || dialog || e.button !== 0) return;
  if (mode === "edit") {
    dragX = e.clientX;
    return;
  }
  press();
});
window.addEventListener("pointerup", (e) => {
  if (mode === "edit" && dragX !== null && Math.abs(e.clientX - dragX) > 35)
    action(e.clientX < dragX ? "right" : "left");
  dragX = null;
});
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.code === "Escape") {
    if (dialog) dismiss?.();
    else if (mode === "edit") home();
    else pause();
    return;
  }
  if (e.target.closest("textarea,input")) return;
  if (dialog) {
    if (dialog === "lost" && e.code === "Space") {
      e.preventDefault();
      action("retry");
    }
    return;
  }
  if (mode === "edit" && ["ArrowLeft", "ArrowRight"].includes(e.code)) {
    action(e.code === "ArrowRight" ? "right" : "left");
    return;
  }
  if (e.code === "KeyP") pause();
  if (["Space", "ArrowUp", "KeyW"].includes(e.code) && !e.target.closest("button")) {
    e.preventDefault();
    press();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
  else if (dialog === "board") board();
});
function followLink() {
  if (location.hash === "#shop") {
    home();
    shop();
    return;
  }
  if (location.hash.startsWith("#s=")) {
    home();
    invite(location.hash);
  }
}
window.addEventListener("hashchange", followLink);
function burst(x, y, color, n = 6, sides = 4) {
  if (reduced()) return;
  for (let i = 0; i < n; i++)
    fx2.bits.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 190,
      vy: -Math.random() * 158 - 32,
      color,
      r: 2 + Math.random() * 5,
      life: 0.32 + Math.random() * 0.28,
      sides
    });
}
function tick() {
  const prev = sim.hits.size, old = sim.jumps;
  const jump = review ? review.taps[sim.taps.length] === sim.tick : mode === "replay" ? opponent.taps[sim.taps.length] === sim.tick : pending > 0;
  if (pending) pending--;
  step(sim, jump);
  if (ghostOn) step(ghost, opponent.taps[ghost.taps.length] === ghost.tick);
  const x = sim.tick * SPEED;
  if (jump) {
    if (review || mode === "replay") burst(x, -sim.y / 10, "#50fdfe", 12, 4);
    sound(old ? "double" : "jump");
    fx2.squash = -0.12;
    burst(x, -sim.y / 10, old ? "#ffdf2a" : "#fffce8", 8);
  }
  if (old && !sim.jumps && !sim.dead) {
    sound("land");
    fx2.squash = 0.19;
    burst(x, 0, "#efffbd", 6);
  }
  if (!sim.jumps && sim.tick % 5 === 0) burst(x - 12, 0, "#fffbd4", 1);
  if (sim.hits.size !== prev) {
    const star2 = activeC.gems[Array.from(sim.hits).at(-1)].star;
    sound(star2 ? "star" : "coin");
    burst(x, -sim.y / 10 - 14, star2 ? "#fff373" : "#ffbf45", star2 ? 9 : 4, 5);
    $("#points").textContent = small(sim.points);
    if (sim.combo === 10) {
      sound("win");
      burst(x, -sim.y / 10 - 18, "#65ecff", 16, 4);
    }
    if (sim.combo >= 5 && !reduced())
      $("#combo").animate([{ transform: "scale(1.35) rotate(-7deg)" }, { transform: "scale(1)" }], {
        duration: 190
      });
  }
  const combo = sim.combo >= 5 ? (sim.combo >= 10 ? "COMET " : "") + "\xD7" + sim.combo : "";
  if ($("#combo").textContent !== combo) $("#combo").textContent = combo;
  $("#fill").style.transform = "scaleX(" + sim.tick / END + ")";
  if (sim.tick % 60 === 0 || review)
    $("#seconds").textContent = Math.ceil((END - sim.tick) / 60) + "s";
  if (!review && mode !== "replay" && (attempt === 1 || state.wins < 2)) {
    const time = sim.tick, slot = Math.round((time + 48 - slotTick(0)) / 74), distance = slotTick(slot) - time, k = activeC.tiles[slot];
    let hint = "";
    if (distance > 8 && distance < 75) {
      if (k === "d") hint = "Stay low";
      if (k === "t" || k === "b")
        hint = distance > 39 ? "Double jump" : sim.jumps === 1 ? "Tap again!" : "Jump!";
      if (activeC.level === 0 && (k === "c" || k === "g" || k === "p"))
        hint = distance > 30 ? "Get ready\u2026" : "Jump!";
    }
    if ($("#prompt").textContent !== hint) $("#prompt").innerHTML = hint ? tag(hint) : "";
  }
  if (sim.dead || sim.won) {
    phase = "out";
    fx2.age = 0;
    $("#prompt").innerHTML = "";
    if (sim.dead) {
      sound("crash");
      burst(x, -sim.y / 10 - 18, "#fff4ac", 23);
      if (!reduced()) {
        sceneFX("hit");
        navigator.vibrate?.(30);
      }
    } else {
      sound("win");
      $("#points").textContent = small(sim.points);
      for (const color of ["#ff5188", "#fff468", "#7bffad", "#b597ff"]) burst(x, -62, color, 15, 5);
      if (!reduced()) sceneFX("win");
    }
  }
}
function init(effects) {
  sceneFX = effects;
  home();
  followLink();
}
function frame(context, w, h, dt) {
  const paused = phase === "paused" || document.hidden;
  if (!paused) {
    trackTime += dt;
    bounce = Math.max(0, bounce - 2 * dt);
  }
  const time = reduced() ? 1.1 : trackTime;
  if (phase === "run" || phase === "review") {
    elapsed += dt * (review ? 30 : 60);
    while (elapsed >= 1 && (phase === "run" || phase === "review")) {
      tick();
      elapsed--;
    }
  }
  if (phase === "out") {
    fx2.age += dt;
    if (fx2.age >= (reduced() ? 0.14 : sim.won ? 0.76 : 0.53)) {
      phase = "done";
      finish2();
    }
  }
  if (!paused) {
    fx2.squash *= Math.exp(-dt * 13);
    fx2.bits = fx2.bits.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 330 * dt;
      p.life -= dt;
      return p.life > 0;
    });
  }
  use(context);
  const theme = mode === "home" ? Math.floor(nextStage() / 4) : sim.c.theme;
  if (!lastFrame || lastFrame.w !== w || lastFrame.h !== h || lastFrame.theme !== theme || lastFrame.dpr !== context.canvas.width) {
    const b = document.createElement("canvas");
    b.width = context.canvas.width;
    b.height = context.canvas.height;
    const c = b.getContext("2d");
    c.scale(b.width / w, b.height / h);
    backdrop(c, w, h, theme);
    lastFrame = { w, h, theme, b, dpr: b.width };
    use(context);
  }
  context.drawImage(lastFrame.b, 0, 0, w, h);
  sky(w, h, time, mode === "home" ? 0 : sim.tick * SPEED, theme);
  if (mode === "home") {
    const short = h <= 610 && w > h;
    if (short) {
      context.save();
      context.translate(w * -0.22, h * 0.175);
      lobby(w, h, time, state.skin, Math.sin(Math.PI * bounce), theme);
      context.restore();
    } else lobby(w, h, time, state.skin, Math.sin(Math.PI * bounce), theme);
  } else
    game(
      w,
      h,
      sim,
      time,
      mode === "replay" ? 4 : state.skin,
      fx2,
      ghostOn ? ghost : null,
      mode === "edit",
      reduced()
    );
}

// engine.ts
var screenCanvas = document.querySelector("#world");
var dimensions = () => {
  const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 2, Math.sqrt(16e5 / (w * h)));
  return { w, h, x: Math.round(w * r), y: Math.round(h * r) };
};
function paint(c, delta) {
  const { w, h } = dimensions();
  c.setTransform(c.canvas.width / w, 0, 0, c.canvas.height / h, 0, 0);
  frame(c, w, h, Math.min(0.1, delta / 1e3));
}
function startPhaser() {
  class Islands extends Phaser.Scene {
    constructor() {
      super(...arguments);
      __publicField(this, "surface");
      __publicField(this, "layer");
    }
    create() {
      screenCanvas.dataset.engine = "phaser";
      const { x: x2, y: y2 } = dimensions();
      this.surface = this.textures.createCanvas("islands", x2, y2);
      this.layer = this.add.image(0, 0, "islands").setOrigin(0);
      const renderer = this.game.renderer;
      if (renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer) {
        const lens = new Phaser.Renderer.WebGL.Pipelines.SinglePipeline({
          game: this.game,
          fragShader: `
     precision mediump float;
     uniform sampler2D uMainSampler;
     varying vec2 outTexCoord;
     void main(){
       vec2 uv=outTexCoord;
       vec4 base=texture2D(uMainSampler,uv);
       vec2 edge=uv-vec2(.5);
       float shade=smoothstep(.14,.52,dot(edge,edge));
       float sun=1.0-smoothstep(.0,.44,distance(uv,vec2(.78,.26)));
       vec3 col=base.rgb*mix(vec3(1.),vec3(.83,.89,.97),shade);
       col+=sun*vec3(.042,.021,.004)*smoothstep(.4,.9,base.g);
       gl_FragColor=vec4(col,base.a);
     }`
        });
        renderer.pipelines.add("IslandLight", lens);
        this.layer.setPipeline("IslandLight");
      }
      init((event) => {
        if (event === "hit") this.cameras.main.shake(135, 8e-3);
        else this.cameras.main.flash(190, 255, 244, 180);
      });
    }
    update(_time, delta) {
      const { x: x2, y: y2 } = dimensions();
      if (this.surface.width !== x2 || this.surface.height !== y2) {
        this.scale.resize(x2, y2);
        this.surface.setSize(x2, y2);
        this.layer.setSizeToFrame();
      }
      paint(this.surface.getContext(), delta);
      if (this.game.renderer.type === Phaser.WEBGL) this.surface.refresh();
    }
  }
  const { x, y } = dimensions();
  new Phaser.Game({
    type: document.createElement("canvas").getContext("webgl") ? Phaser.WEBGL : Phaser.CANVAS,
    canvas: screenCanvas,
    width: x,
    height: y,
    scene: Islands,
    backgroundColor: "#6ed5ff",
    banner: false,
    scale: { mode: Phaser.Scale.NONE },
    fps: { target: 60, smoothStep: false },
    input: { mouse: false, touch: false, keyboard: false, gamepad: false },
    audio: { noAudio: true },
    render: { antialias: true, transparent: false, roundPixels: false, clearBeforeRender: true }
  });
}
function fallback() {
  const c = screenCanvas.getContext("2d", { alpha: false });
  init(() => {
  });
  let prior = performance.now();
  function loop(now) {
    const { x, y } = dimensions();
    if (screenCanvas.width !== x || screenCanvas.height !== y) {
      screenCanvas.width = x;
      screenCanvas.height = y;
    }
    paint(c, now - prior);
    prior = now;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
var started = false;
function boot() {
  if (started) return;
  started = true;
  if (typeof Phaser === "undefined") fallback();
  else startPhaser();
}
var script = document.createElement("script");
var native = location.hostname === "localhost" && location.protocol === "https:";
script.src = native ? "phaser.min.js" : "https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js";
if (!native) {
  script.crossOrigin = "anonymous";
  script.integrity = "sha384-AvQiDMZAVLda3VtAoU5MCfBz8pzXhteb2CiUJeKBmPlWzpXj1uJ96Km11+YuFNu/";
}
script.onload = script.onerror = boot;
document.head.appendChild(script);
setTimeout(boot, 2200);
