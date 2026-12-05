/**
 * The Bundu scene (issue 160): a savanna in cut-away, painted on a canvas
 * and animated. A baobab, an umbrella thorn, a granite kopje, a Kenyan
 * top-bar hive and its bees stand on rolling ground; below the ground line
 * the two trees' roots are joined by fungal threads, and light travels from
 * one tree to the other.
 *
 * Brand-neutral, for any Nyuchi site: the scene keeps nature's colours, and
 * the one brand colour, the light in the root network, is the CSS variable
 * --scene-accent on the canvas (Mzizi's mineral for the brand, in its dark
 * value), or options.accent.
 *
 *   mountBunduScene(canvas, host, options)
 *
 * host is the element the scene fills (the canvas is sized to it). options:
 * time "auto" | "golden" | "night" ("auto" follows the theme: golden hour in
 * light, a moonlit night in dark); ground(host) gives the y of the ground
 * line in px; band is the px height of the scene on a phone.
 *
 * It is decoration. The frame is drawn once and stays still under
 * prefers-reduced-motion; it sleeps off screen and in a hidden tab; and
 * setPaused(true) stops it (WCAG 2.2.2).
 */
export function mountBunduScene(cvs, host, options = {}) {
  const ctx = cvs.getContext("2d"),
    TAU = Math.PI * 2;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)"),
    scheme = matchMedia("(prefers-color-scheme: dark)");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    mix = (a, b, u) => a + (b - a) * u;
  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hexRgb = (h) => {
    h = h.trim().replace("#", "");
    if (h.length === 3) h = [...h].map((c) => c + c).join("");
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(",");
  };
  const PAL = {
    golden: {
      night: false,
      skyTop: "255,236,205",
      skyLow: "250,196,128",
      sun: "255,214,140",
      sunCore: "255,244,214",
      cloud: "255,246,232",
      cloudLow: "240,150,104",
      ridges: [
        ["#d6c1b0", "#e9d6c0"],
        ["#bda581", "#d6c098"],
        ["#a68f58", "#c4ab6c"],
      ],
      farTree: "#a99a78",
      rock: ["#7d6d66", "#c2ab95", "#f8e2bc", "#4f423e"],
      bark: ["#3f2f29", "#70574c", "#f2c48f"],
      aBark: ["#261d18", "#463830", "#e0ac6c"],
      leaf: ["#2e3a1c", "#55642c", "#cdbf5e"],
      grass: ["#8a733e", "#c0a257", "#ead28e"],
      seed: "#f0dfae",
      ground: "#8f7848",
      soil: ["#5d4330", "#3a2a20"],
      speck: ["rgba(20,12,8,.35)", "rgba(255,225,190,.16)"],
      stone: ["#8a7a6c", "#b3a595"],
      root: ["#8f6f55", "#c29b78", "rgba(20,12,8,.4)"],
      shadow: "rgba(40,24,10,.22)",
      hive: ["#b9854e", "#6b4526", "#3a2413"],
      rope: "#4a3a2c",
      petal: ["#f6c21a", "#fff3d0"],
      wing: "255,255,255",
      mote: "255,226,150",
    },
    night: {
      night: true,
      skyTop: "10,18,34",
      skyLow: "28,48,66",
      sun: "170,195,235",
      sunCore: "236,242,255",
      cloud: "70,88,112",
      cloudLow: "30,42,60",
      ridges: [
        ["#16222b", "#1c2c35"],
        ["#101a1f", "#152228"],
        ["#0b1213", "#101a1a"],
      ],
      farTree: "#0e171b",
      rock: ["#10171d", "#1c2830", "#5a6f7b", "#090d11"],
      bark: ["#07090a", "#14191b", "#6f8791"],
      aBark: ["#060808", "#11161a", "#5f7884"],
      leaf: ["#0a1c18", "#123229", "#3f7a6c"],
      grass: ["#0d1a16", "#16302a", "#2f5a4e"],
      seed: "#3d6a5e",
      ground: "#0a1110",
      soil: ["#1a1512", "#0c0a09"],
      speck: ["rgba(0,0,0,.4)", "rgba(255,240,220,.06)"],
      stone: ["#2b2927", "#3d3a37"],
      root: ["#3d332c", "#6a5a4d", "rgba(0,0,0,.5)"],
      shadow: "rgba(0,0,0,.35)",
      hive: ["#5a4330", "#2e2118", "#120c08"],
      rope: "#2c241d",
      petal: ["#8f8a5a", "#c9c6a8"],
      wing: "200,220,255",
      mote: "255,255,255",
    },
  };
  let P,
    W,
    H,
    dpr,
    k,
    gy,
    ground,
    sunX,
    sunY,
    mobile,
    back,
    front,
    tree,
    glow,
    scene,
    t = 0,
    last = 0,
    raf = 0,
    onScreen = true,
    paused = false,
    time = options.time || "auto",
    accent = "255,197,51";

  const isNight = () => {
    if (time !== "auto") return time === "night";
    const a = document.documentElement.dataset.theme;
    return a ? a === "dark" : scheme.matches;
  };
  function layer(w = W, h = H) {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * dpr);
    c.height = Math.ceil(h * dpr);
    const x = c.getContext("2d");
    x.scale(dpr, dpr);
    return [c, x];
  }
  function ridgeFn(seed, base, amp) {
    const R = rng(seed),
      p = [R() * TAU, R() * TAU, R() * TAU];
    return (x) =>
      base -
      amp *
        (0.55 * Math.sin(x / (W * 0.23) + p[0]) +
          0.3 * Math.sin(x / (W * 0.09) + p[1]) +
          0.15 * Math.sin(x / (W * 0.035) + p[2]));
  }
  function fillRidge(c, fn, cols, depth) {
    c.beginPath();
    c.moveTo(-4, gy + 24 * k);
    for (let x = -4; x <= W + 6; x += 6) c.lineTo(x, fn(x));
    c.lineTo(W + 6, gy + 24 * k);
    c.closePath();
    const g = c.createLinearGradient(0, gy - depth, 0, gy);
    g.addColorStop(0, cols[0]);
    g.addColorStop(1, cols[1]);
    c.fillStyle = g;
    c.fill();
  }

  /* A limb is a tapering ribbon along a wandering path, lit on the side that
   faces the light; it ends by forking into thinner limbs. Trees and roots
   are both grown with it. */
  function limb(c, o, x, y, ang, len, w0, depth, parent) {
    const R = o.R,
      n = 7,
      seg = len / n,
      w1 = w0 * o.taper,
      base = o.flare && depth === o.depth,
      wAt = (u) =>
        base ? w1 + (w0 * o.flare - w1) * Math.pow(1 - u, 2.4) : mix(w0, w1, u),
      pts = [[x, y]],
      ws = [wAt(0)];
    let a = ang,
      px = x,
      py = y;
    const curl = ((R() - 0.5) * (o.curl || 0)) / n;
    for (let i = 1; i <= n; i++) {
      a +=
        curl +
        (R() - 0.5) * o.wander +
        (o.target(a, px, py, depth) - a) * o.pull;
      px += Math.cos(a) * seg;
      py += Math.sin(a) * seg;
      if (o.floor && py > o.floor) {
        py = o.floor - R() * 3;
        a = Math.cos(a) >= 0 ? -0.1 : Math.PI + 0.1;
      }
      const cl = o.ceil ? o.ceil(px) : 0;
      if (cl && py < cl) {
        py = cl + R() * 2;
        a = Math.cos(a) >= 0 ? 0.25 : Math.PI - 0.25;
      }
      pts.push([px, py]);
      ws.push(wAt(i / n));
    }
    const L = [],
      Rt = [];
    for (let i = 0; i <= n; i++) {
      const p0 = pts[Math.max(0, i - 1)],
        p1 = pts[Math.min(n, i + 1)],
        d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1,
        nx = -(p1[1] - p0[1]) / d,
        ny = (p1[0] - p0[0]) / d,
        h = ws[i] / 2;
      L.push([pts[i][0] + nx * h, pts[i][1] + ny * h]);
      Rt.push([pts[i][0] - nx * h, pts[i][1] - ny * h]);
    }
    const poly = () => {
      c.beginPath();
      c.moveTo(L[0][0], L[0][1]);
      for (const p of L) c.lineTo(p[0], p[1]);
      for (let i = n; i >= 0; i--) c.lineTo(Rt[i][0], Rt[i][1]);
      c.closePath();
    };
    if (o.outline) {
      poly();
      c.lineWidth = 1.6 * k;
      c.strokeStyle = o.outline;
      c.lineJoin = "round";
      c.stroke();
    }
    poly();
    c.fillStyle = depth > o.depth - 3 ? o.col[0] : o.col[1];
    c.fill();
    if (base) {
      const bp = new Path2D();
      bp.moveTo(L[0][0], L[0][1]);
      for (const p of L) bp.lineTo(p[0], p[1]);
      for (let i = n; i >= 0; i--) bp.lineTo(Rt[i][0], Rt[i][1]);
      bp.closePath();
      o.bases.push(bp);
    }
    c.beginPath();
    c.arc(px, py, w1 / 2, 0, TAU);
    c.fill();
    if (!base) {
      c.beginPath();
      c.arc(x, y, w0 / 2, 0, TAU);
      c.fill();
    }
    /* light along the edge that faces the sun (or, for roots, the top edge) */
    const mid = pts[n >> 1],
      lx = o.lx - mid[0],
      ly = o.ly - mid[1],
      side =
        (L[n >> 1][0] - mid[0]) * lx + (L[n >> 1][1] - mid[1]) * ly > 0
          ? L
          : Rt,
      core = side === L ? Rt : L;
    c.beginPath();
    c.moveTo(side[0][0], side[0][1]);
    for (const p of side) c.lineTo(p[0], p[1]);
    for (let i = n; i >= 0; i--)
      c.lineTo(
        mix(side[i][0], core[i][0], 0.2),
        mix(side[i][1], core[i][1], 0.2),
      );
    c.closePath();
    c.globalAlpha = o.rim;
    c.fillStyle = o.col[2];
    c.fill();
    c.globalAlpha = 1;
    if (o.under) {
      c.beginPath();
      c.moveTo(core[0][0], core[0][1]);
      for (const p of core) c.lineTo(p[0], p[1]);
      for (let i = n; i >= 0; i--)
        c.lineTo(
          mix(core[i][0], side[i][0], 0.34),
          mix(core[i][1], side[i][1], 0.34),
        );
      c.closePath();
      c.fillStyle = `rgba(0,0,0,${o.under})`;
      c.fill();
    }
    /* twigs: short side shoots off the thinner limbs */
    if (o.twig && depth <= 2)
      for (let j = 0; j < 2; j++) {
        const i = 2 + Math.floor(R() * 5),
          p = pts[i],
          ta = a + (R() < 0.5 ? 1 : -1) * (0.5 + R() * 0.6),
          tl = (9 + R() * 12) * o.twig,
          mx = p[0] + Math.cos(ta) * tl * 0.5,
          my = p[1] + Math.sin(ta) * tl * 0.5 - tl * 0.08,
          ex = p[0] + Math.cos(ta - 0.25) * tl,
          ey = p[1] + Math.sin(ta - 0.25) * tl - tl * 0.2;
        c.strokeStyle = o.col[1];
        c.lineCap = "round";
        c.lineWidth = Math.max(0.7 * k, ws[i] * 0.3);
        c.beginPath();
        c.moveTo(p[0], p[1]);
        c.quadraticCurveTo(mx, my, ex, ey);
        c.stroke();
        o.tips.push({ pts: Array(8).fill([ex, ey]), twig: true });
      }
    const node = { pts, parent, kids: [], w: w1 };
    if (parent) parent.kids.push(node);
    else o.out.push(node);
    if (depth <= 0 || w1 < o.minW) {
      o.tips.push(node);
      return node;
    }
    const kids = o.kids(R, depth);
    for (let i = 0; i < kids; i++) {
      const main = i === 0,
        s = (i % 2 ? 1 : -1) * (main ? 0.12 : 0.35 + R() * o.spread);
      limb(
        c,
        o,
        px,
        py,
        a + s,
        len * o.shrink * (main ? 1 : 0.8) * (0.85 + R() * 0.3),
        w1 * (main ? 0.9 : 0.66),
        depth - 1,
        node,
      );
    }
    return node;
  }
  function leafCloud(c, R, cx, cy, rx, ry, n, size, cols) {
    for (let i = 0; i < n; i++) {
      const a = R() * TAU,
        r = Math.sqrt(R()),
        x = cx + Math.cos(a) * rx * r,
        y = cy + Math.sin(a) * ry * r,
        up = (cy - y) / ry,
        toSun = ((sunX > cx ? 1 : -1) * (x - cx)) / rx;
      const lit = up * 0.6 + toSun * 0.5 + R() * 0.5;
      c.fillStyle = lit > 0.95 ? cols[2] : lit > 0.3 ? cols[1] : cols[0];
      c.globalAlpha = 0.82 + R() * 0.18;
      c.beginPath();
      c.ellipse(
        x,
        y,
        size * (0.7 + R() * 0.7),
        size * 0.5,
        R() * Math.PI,
        0,
        TAU,
      );
      c.fill();
    }
    c.globalAlpha = 1;
  }
  /* A granite castle kopje, as on the Zimbabwean highveld: weathered boulders
   piled on one another, a balancing rock on top, bush in the crevices. Each
   boulder is an irregular rounded block with a flattened foot, lit from the
   sun's side, stained by rain streaks, and shadowed where it rests. */
  function boulder(c, cx, cy, rx, ry, seed, lit) {
    const R = rng(seed),
      n = 18,
      pts = [],
      p = 2.3 + R() * 1.2,
      tilt = (R() - 0.5) * 0.5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        ca = Math.cos(a),
        sa = Math.sin(a),
        r =
          Math.pow(
            Math.pow(Math.abs(ca), p) + Math.pow(Math.abs(sa), p),
            -1 / p,
          ) *
          (0.93 + R() * 0.14);
      let x = ca * r * rx,
        y = Math.min(sa * r * ry, ry * 0.72);
      pts.push([
        cx + x * Math.cos(tilt) - y * Math.sin(tilt) * 0.4,
        cy + y + x * Math.sin(tilt) * 0.25,
      ]);
    }
    const shape = new Path2D();
    for (let i = 0; i <= n; i++) {
      const a = pts[i % n],
        b = pts[(i + 1) % n],
        mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2;
      if (i) shape.quadraticCurveTo(a[0], a[1], mx, my);
      else shape.moveTo(mx, my);
    }
    shape.closePath();
    let g = c.createRadialGradient(
      cx,
      cy + ry * 0.8,
      0,
      cx,
      cy + ry * 0.8,
      rx * 1.25,
    );
    g.addColorStop(0, "rgba(0,0,0,.38)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.save();
    c.translate(cx, cy + ry * 0.8);
    c.scale(1, 0.3);
    c.translate(-cx, -(cy + ry * 0.8));
    c.fillStyle = g;
    c.fillRect(cx - rx * 1.3, cy + ry * 0.8 - rx * 1.3, rx * 2.6, rx * 2.6);
    c.restore();
    g = c.createLinearGradient(
      cx + lit * rx,
      cy - ry,
      cx - lit * rx * 0.7,
      cy + ry,
    );
    g.addColorStop(0, P.rock[2]);
    g.addColorStop(0.14, P.rock[1]);
    g.addColorStop(0.62, P.rock[0]);
    g.addColorStop(1, P.rock[3]);
    c.fillStyle = g;
    c.fill(shape);
    c.save();
    c.clip(shape);
    g = c.createLinearGradient(0, cy + ry * 0.1, 0, cy + ry);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,.34)");
    c.fillStyle = g;
    c.fillRect(cx - rx * 1.3, cy, rx * 2.6, ry * 1.2);
    for (let i = 0; i < 5; i++) {
      const sx = cx + (R() * 2 - 1) * rx * 0.8,
        w = (0.05 + R() * 0.1) * rx;
      g = c.createLinearGradient(0, cy - ry, 0, cy + ry * 0.5);
      g.addColorStop(0, "rgba(20,14,10,.2)");
      g.addColorStop(1, "rgba(20,14,10,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(sx - w, cy - ry);
      c.quadraticCurveTo(
        sx + (R() - 0.5) * rx * 0.2,
        cy,
        sx + (R() - 0.5) * rx * 0.3,
        cy + ry * 0.6,
      );
      c.lineTo(sx + w, cy - ry);
      c.fill();
    }
    for (let i = 0; i < rx * 0.9; i++) {
      c.fillStyle = R() < 0.5 ? "rgba(0,0,0,.1)" : "rgba(255,240,220,.1)";
      c.fillRect(
        cx + (R() * 2 - 1) * rx,
        cy + (R() * 2 - 1) * ry,
        1 + R(),
        1 + R(),
      );
    }
    if (R() < 0.6) {
      c.strokeStyle = "rgba(0,0,0,.22)";
      c.lineWidth = Math.max(0.6, rx * 0.025);
      const sx = cx + (R() - 0.5) * rx;
      c.beginPath();
      c.moveTo(sx, cy - ry);
      c.bezierCurveTo(
        sx + rx * 0.2,
        cy - ry * 0.3,
        sx - rx * 0.15,
        cy + ry * 0.2,
        sx + rx * 0.1,
        cy + ry,
      );
      c.stroke();
    }
    c.restore();
  }
  function kopje(c, x, base, s) {
    const R = rng(55),
      lit = sunX > x ? 1 : -1;
    const bush = (bx, by, r) => {
      for (let i = 0; i < 9; i++) {
        c.fillStyle = P.leaf[i % 3 === 0 ? 1 : 0];
        c.globalAlpha = 0.9;
        c.beginPath();
        c.ellipse(
          bx + (R() - 0.5) * r * 1.6,
          by - R() * r * 0.8,
          r * (0.4 + R() * 0.4),
          r * (0.3 + R() * 0.25),
          0,
          0,
          TAU,
        );
        c.fill();
      }
      c.globalAlpha = 1;
    };
    /* far to near, and bottom to top, so each rock rests on the ones below */
    const rows = [
      [
        [-96, -8, 24, 16],
        [92, -9, 28, 18],
        [-50, -20, 42, 30],
        [26, -24, 50, 34],
      ],
      [
        [-72, -50, 24, 19],
        [58, -58, 26, 20],
        [-18, -66, 36, 27],
      ],
      [
        [22, -98, 22, 17],
        [-34, -100, 17, 13],
      ],
      [[18, -128, 13, 18]],
    ];
    rows.forEach((row, ri) => {
      for (const [dx, dy, rx, ry] of row)
        boulder(
          c,
          x + dx * s,
          base + dy * s,
          rx * s,
          ry * s,
          500 + ri * 17 + dx,
          lit,
        );
      if (ri === 0) {
        bush(x - 4 * s, base - 46 * s, 11 * s);
        bush(x + 74 * s, base - 30 * s, 9 * s);
      }
      if (ri === 1) bush(x - 52 * s, base - 72 * s, 8 * s);
    });
    for (let i = 0; i < 8; i++)
      bush(x + (R() * 2 - 1) * 120 * s, base + 2 * s, (7 + R() * 7) * s);
  }
  function growAcacia(c, x, base, s, seed, flat) {
    const R = rng(seed),
      tips = [],
      o = {
        R,
        out: [],
        tips,
        depth: 5,
        taper: 0.72,
        wander: 0.2,
        curl: 0.5,
        pull: 0.13,
        spread: 0.5,
        shrink: 0.84,
        minW: 0.6 * s,
        rim: flat ? 0 : 0.5,
        lx: sunX,
        ly: sunY,
        col: flat ? [flat, flat, flat] : P.aBark,
        kids: (R, d) => (d === 5 ? 3 : 2),
        /* an umbrella thorn climbs, then spreads flat */
        target: (a, px, py, d) =>
          d > 4 ? a : a < -Math.PI / 2 ? -Math.PI + 0.3 : -0.3,
      };
    limb(c, o, x, base, -Math.PI / 2 - 0.26, 46 * s, 10 * s, 5);
    const top = Math.min(...tips.map((n) => n.pts[7][1]));
    /* fill between neighbouring tips so the crown reads as one flat table */
    const xs = tips.map((n) => n.pts[7]).sort((p, q) => p[0] - q[0]);
    for (let i = 1; i < xs.length; i++) {
      const gap = xs[i][0] - xs[i - 1][0],
        m = Math.floor(gap / (15 * s));
      for (let j = 1; j <= m; j++) {
        const u = j / (m + 1);
        tips.push({
          pts: Array(8).fill([
            mix(xs[i - 1][0], xs[i][0], u),
            mix(xs[i - 1][1], xs[i][1], u) - Math.sin(u * Math.PI) * 5 * s,
          ]),
        });
      }
    }
    for (const pass of [0, 1])
      for (const n of tips) {
        const [tx, ty] = n.pts[7],
          cy = mix(top, ty, 0.22) + (pass ? -2 * s : 3 * s);
        if (flat) {
          c.fillStyle = flat;
          c.beginPath();
          c.ellipse(tx, cy, 15 * s, 4.5 * s, 0, 0, TAU);
          c.fill();
        } else
          leafCloud(
            c,
            R,
            tx,
            cy,
            24 * s,
            4.6 * s,
            pass ? 46 : 30,
            1.5 * s,
            pass ? P.leaf : [P.leaf[0], P.leaf[0], P.leaf[1]],
          );
      }
  }
  function growBaobab(c, x, s) {
    const R = rng(7),
      th = 205 * s,
      bw = 40 * s,
      tw = 31 * s,
      top = gy - th,
      lit = sunX < x ? -1 : 1;
    const trunk = new Path2D();
    trunk.moveTo(x - bw * 1.3, gy + 5);
    trunk.bezierCurveTo(
      x - bw * 1.02,
      gy - th * 0.1,
      x - bw * 1.18,
      gy - th * 0.55,
      x - tw,
      top,
    );
    trunk.quadraticCurveTo(x, top - 9 * s, x + tw, top);
    trunk.bezierCurveTo(
      x + bw * 1.18,
      gy - th * 0.55,
      x + bw * 1.02,
      gy - th * 0.1,
      x + bw * 1.3,
      gy + 5,
    );
    trunk.closePath();
    c.save();
    c.clip(trunk);
    /* a column lit from the sun's side: rim, falloff, core shadow, bounce */
    let g = c.createLinearGradient(
      x + lit * bw * 1.3,
      0,
      x - lit * bw * 1.3,
      0,
    );
    g.addColorStop(0, P.bark[2]);
    g.addColorStop(0.1, P.bark[1]);
    g.addColorStop(0.55, P.bark[0]);
    g.addColorStop(0.9, P.bark[0]);
    g.addColorStop(1, P.bark[1]);
    c.fillStyle = g;
    c.fillRect(x - bw * 2, top - 12 * s, bw * 4, th + 20 * s);
    /* bark: long fibres that follow the bottle, creases, and a shadow at the foot */
    for (let i = 0; i < 34; i++) {
      const u = R() * 2 - 1,
        fx = x + u * bw * 1.3,
        tx = x + u * tw * 0.98;
      c.strokeStyle =
        R() < 0.5
          ? "rgba(0,0,0,.08)"
          : `rgba(255,236,214,${P.night ? 0.02 : 0.05})`;
      c.lineWidth = (0.5 + R() * 1.3) * s;
      const y0 = gy - R() * th * 0.35,
        y1 = top + R() * th * 0.3;
      c.beginPath();
      c.moveTo(fx + (R() - 0.5) * 4 * s, y0);
      c.bezierCurveTo(
        mix(fx, tx, 0.2) + (R() - 0.5) * 7 * s,
        mix(y0, y1, 0.4),
        mix(fx, tx, 0.8) + (R() - 0.5) * 7 * s,
        mix(y0, y1, 0.7),
        tx,
        y1,
      );
      c.stroke();
    }
    for (let i = 0; i < 22; i++) {
      const y = top + (0.06 + R() * 0.9) * th,
        hw = mix(tw, bw * 1.15, (y - top) / th);
      c.strokeStyle = `rgba(0,0,0,${0.07 + R() * 0.1})`;
      c.lineWidth = (0.6 + R()) * s;
      c.beginPath();
      c.ellipse(
        x + (R() - 0.5) * hw * 0.3,
        y,
        hw * (0.75 + R() * 0.4),
        (2 + R() * 3) * s,
        0,
        0.05,
        Math.PI - 0.05,
      );
      c.stroke();
    }
    g = c.createLinearGradient(0, gy - 30 * s, 0, gy + 5);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,.32)");
    c.fillStyle = g;
    c.fillRect(x - bw * 2, gy - 30 * s, bw * 4, 36 * s);
    c.restore();
    /* the crown: thick fingers from the shoulder, forking fast into twigs */
    const tips = [],
      out = [],
      o = {
        R,
        out,
        tips,
        depth: 3,
        taper: 0.56,
        flare: 1.7,
        bases: [],
        wander: 0.22,
        curl: 0.8,
        twig: s,
        pull: 0.11,
        spread: 0.55,
        shrink: 0.74,
        minW: 0.7 * s,
        rim: 0.45,
        lx: sunX,
        ly: sunY,
        col: P.bark,
        kids: (R) => (R() < 0.35 ? 3 : 2),
        target: () => -Math.PI / 2,
      },
      n = 8;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1),
        a = -Math.PI * 0.98 + u * Math.PI * 0.96 + (R() - 0.5) * 0.12;
      limb(
        c,
        o,
        x + (u - 0.5) * tw * 1.7,
        top + (12 + Math.abs(u - 0.5) * 14) * s,
        a,
        (30 + R() * 12) *
          s *
          (0.7 + Math.abs(u - 0.5) * 1.1) *
          (i === 0 ? 1.3 : 1),
        17 * s * (1 - Math.abs(u - 0.5) * 0.25),
        3,
      );
    }
    /* the shoulder: the trunk's own light and grain carry up into the foot
     of each bough, so the boughs grow out of the trunk */
    const sh = 70 * s,
      [tc, tx] = layer(bw * 4, sh + 26 * s),
      union = new Path2D();
    for (const bp of o.bases) union.addPath(bp);
    tx.translate(-(x - bw * 2), -(top - sh));
    let tg = tx.createLinearGradient(
      x + lit * bw * 1.3,
      0,
      x - lit * bw * 1.3,
      0,
    );
    tg.addColorStop(0, P.bark[2]);
    tg.addColorStop(0.1, P.bark[1]);
    tg.addColorStop(0.55, P.bark[0]);
    tg.addColorStop(0.9, P.bark[0]);
    tg.addColorStop(1, P.bark[1]);
    tx.fillStyle = tg;
    tx.fillRect(x - bw * 2, top - sh, bw * 4, sh + 26 * s);
    tx.globalCompositeOperation = "destination-in";
    tg = tx.createLinearGradient(0, top - sh, 0, top + 4 * s);
    tg.addColorStop(0, "rgba(0,0,0,0)");
    tg.addColorStop(0.75, "rgba(0,0,0,.9)");
    tg.addColorStop(1, "rgba(0,0,0,1)");
    tx.fillStyle = tg;
    tx.fillRect(x - bw * 2, top - sh, bw * 4, sh + 26 * s);
    c.save();
    c.clip(union);
    c.drawImage(tc, x - bw * 2, top - sh, bw * 4, sh + 26 * s);
    for (const nd of out)
      for (let j = 0; j < 5; j++) {
        const q = nd.pts[3 + (j % 3)],
          off = (R() - 0.5) * 12 * s;
        c.strokeStyle =
          j % 2
            ? "rgba(0,0,0,.17)"
            : `rgba(255,236,214,${P.night ? 0.03 : 0.08})`;
        c.lineWidth = (0.6 + R()) * s;
        c.beginPath();
        c.moveTo(nd.pts[0][0] + off, top + (26 + R() * 30) * s);
        c.quadraticCurveTo(
          nd.pts[0][0] + off * 0.7,
          nd.pts[0][1] - 8 * s,
          q[0] + off * 0.25,
          q[1],
        );
        c.stroke();
      }
    c.restore();
    /* the shadowed crotch where two boughs part */
    for (let i = 1; i < out.length; i++) {
      const a = out[i - 1].pts[3],
        b2 = out[i].pts[3],
        mx = (a[0] + b2[0]) / 2,
        my = (a[1] + b2[1]) / 2 + 3 * s,
        cg = c.createRadialGradient(mx, my, 0, mx, my, 9 * s);
      cg.addColorStop(0, "rgba(0,0,0,.34)");
      cg.addColorStop(1, "rgba(0,0,0,0)");
      c.save();
      c.clip(union);
      c.fillStyle = cg;
      c.fillRect(mx - 9 * s, my - 9 * s, 18 * s, 18 * s);
      c.restore();
    }
    for (const nd of tips)
      if (nd.twig || R() < 0.8)
        leafCloud(
          c,
          R,
          nd.pts[7][0],
          nd.pts[7][1] - 3 * s,
          11 * s,
          3.4 * s,
          nd.twig ? 10 : 15,
          1.8 * s,
          P.leaf,
        );
    return { out, bw };
  }
  /* Roots leave the base of the trunk at the trunk's own scale and run wide
   and shallow, as a baobab's do, thinning to hairs. */
  function growRoots(c, x, half, w, s, seed, count, reach) {
    const R = rng(seed),
      tips = [],
      out = [];
    const o = {
      R,
      out,
      tips,
      depth: 4,
      taper: 0.64,
      wander: 0.5,
      pull: 0.16,
      spread: 0.5,
      shrink: 0.76,
      minW: 0.45 * s,
      rim: 0.45,
      under: 0.3,
      lx: x,
      ly: gy - 400,
      col: [P.root[0], P.root[0], P.root[1]],
      outline: P.root[2],
      floor: H - 7,
      ceil: (px) => ground(px) + 7 * s,
      kids: () => 2,
      target: (a, px, py) => {
        const deep = (py - gy) / (H - gy),
          dip = mix(0.5, -0.05, deep);
        return Math.cos(a) >= 0 ? dip : Math.PI - dip;
      },
    };
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1),
        a = mix(Math.PI - 0.2, 0.2, u) + (R() - 0.5) * 0.12,
        side = Math.abs(u - 0.5) * 2;
      limb(
        c,
        o,
        x + (u - 0.5) * 2 * half,
        ground(x + (u - 0.5) * 2 * half) + 2,
        a,
        reach * (0.55 + side * 0.55) * (0.85 + R() * 0.3),
        w * (0.62 + side * 0.38),
        4,
      );
    }
    c.strokeStyle = P.root[0];
    c.lineCap = "round";
    c.lineWidth = 0.55 * s;
    c.beginPath();
    for (const nd of tips) {
      const [tx, ty] = nd.pts[7],
        [qx, qy] = nd.pts[5],
        dir = Math.atan2(ty - qy, tx - qx);
      for (let j = 0; j < 4; j++) {
        const a = dir + (R() - 0.5) * 2,
          l = (6 + R() * 10) * s;
        c.moveTo(tx, ty);
        c.quadraticCurveTo(
          tx + Math.cos(a) * l * 0.5,
          ty + Math.sin(a) * l * 0.5 + 2 * s,
          tx + Math.cos(a + 0.3) * l,
          Math.min(H - 3, ty + Math.sin(a + 0.3) * l),
        );
      }
    }
    c.stroke();
    return { out, tips };
  }
  const chain = (node) => {
    const pts = [];
    for (let n = node; n; n = n.parent) pts.unshift(...n.pts);
    return pts;
  };
  function path(pts) {
    const len = [0];
    for (let i = 1; i < pts.length; i++)
      len.push(
        len[i - 1] +
          Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
      );
    return { pts, len, total: len[len.length - 1] };
  }
  function along(rt, d) {
    let i = 1;
    while (i < rt.len.length - 1 && rt.len[i] < d) i++;
    const u = (d - rt.len[i - 1]) / (rt.len[i] - rt.len[i - 1] || 1);
    return [
      mix(rt.pts[i - 1][0], rt.pts[i][0], u),
      mix(rt.pts[i - 1][1], rt.pts[i][1], u),
    ];
  }

  function build() {
    const r = host.getBoundingClientRect();
    W = r.width;
    H = r.height;
    if (!W || !H) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    cvs.width = W * dpr;
    cvs.height = H * dpr;
    P = PAL[isNight() ? "night" : "golden"];
    try {
      accent = hexRgb(
        options.accent ||
          getComputedStyle(cvs).getPropertyValue("--scene-accent") ||
          "#ffc533",
      );
    } catch {
      accent = "255,197,51";
    }
    mobile = W < 900;
    const band = mobile ? options.band || 300 : H,
      soil = mobile ? 96 : clamp(H * 0.2, 120, 170);
    gy = options.ground ? options.ground(host) : H - soil;
    k = clamp((band - soil) / (mobile ? 290 : 520), 0.55, 1.3);
    /* the ground is never flat: it rolls a little, and everything stands on it */
    ground = ridgeFn(77, gy, (mobile ? 7 : 17) * k);
    const bx = mobile ? W * 0.7 : W * 0.8,
      ax = mobile ? W * 0.24 : W * 0.6,
      R = rng(9);
    sunX = mobile ? W * 0.44 : mix(ax, bx, 0.42);
    sunY = gy - (isNight() ? 250 : 92) * k;
    scene = { routes: [] };

    /* back: sky, sun or moon, rays, hills, the far tree line */
    let [c, x] = layer();
    back = c;
    let g = x.createLinearGradient(0, gy - 560 * k, 0, gy);
    g.addColorStop(0, `rgba(${P.skyTop},0)`);
    g.addColorStop(0.45, `rgba(${P.skyTop},.85)`);
    g.addColorStop(1, `rgba(${P.skyLow},1)`);
    x.fillStyle = g;
    x.fillRect(0, 0, W, gy);
    if (P.night) {
      x.fillStyle = "#fff";
      for (let i = 0; i < 150; i++) {
        x.globalAlpha = 0.15 + R() * 0.7;
        x.beginPath();
        x.arc(R() * W, R() * (gy - 120 * k), R() * 1.05 + 0.25, 0, TAU);
        x.fill();
      }
      x.globalAlpha = 1;
    }
    g = x.createRadialGradient(sunX, sunY, 0, sunX, sunY, 420 * k);
    g.addColorStop(0, `rgba(${P.sun},${P.night ? 0.3 : 0.75})`);
    g.addColorStop(0.25, `rgba(${P.sun},${P.night ? 0.1 : 0.3})`);
    g.addColorStop(1, `rgba(${P.sun},0)`);
    x.fillStyle = g;
    x.fillRect(0, 0, W, gy);
    if (!P.night) {
      x.save();
      x.translate(sunX, sunY);
      x.globalCompositeOperation = "lighter";
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * (0.08 + R() * 0.84),
          wd = 0.03 + R() * 0.05,
          len = (380 + R() * 260) * k;
        g = x.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
        g.addColorStop(0, `rgba(${P.sun},.07)`);
        g.addColorStop(1, `rgba(${P.sun},0)`);
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(Math.cos(a - wd) * len, Math.sin(a - wd) * len);
        x.lineTo(Math.cos(a + wd) * len, Math.sin(a + wd) * len);
        x.closePath();
        x.fill();
      }
      x.restore();
    }
    const sr = (P.night ? 21 : 44) * k;
    g = x.createRadialGradient(sunX, sunY, 0, sunX, sunY, sr);
    g.addColorStop(0, `rgba(${P.sunCore},1)`);
    g.addColorStop(0.75, `rgba(${P.sunCore},.92)`);
    g.addColorStop(1, `rgba(${P.sun},0)`);
    x.fillStyle = g;
    x.beginPath();
    x.arc(sunX, sunY, sr, 0, TAU);
    x.fill();
    if (P.night) {
      x.fillStyle = "rgba(120,140,180,.22)";
      for (const [dx, dy, rr] of [
        [-0.3, -0.2, 0.22],
        [0.25, 0.15, 0.3],
        [-0.1, 0.4, 0.16],
      ]) {
        x.beginPath();
        x.arc(sunX + dx * sr, sunY + dy * sr, rr * sr, 0, TAU);
        x.fill();
      }
    }
    const far = ridgeFn(11, gy - 70 * k, 24 * k),
      midR = ridgeFn(23, gy - 34 * k, 14 * k),
      near = (px) => ground(px) - 4 * k;
    fillRidge(x, far, P.ridges[0], 110 * k);
    {
      const kx = mobile ? W * 0.5 : W * 0.43;
      kopje(x, kx, midR(kx) + 10 * k, (mobile ? 0.55 : 0.82) * k);
    }
    for (let i = 0; i < 9; i++) {
      const fx = W * (0.3 + R() * 0.7),
        fs = (0.22 + R() * 0.16) * k;
      if (Math.abs(fx - bx) < 70 * k || Math.abs(fx - ax) < 60 * k) continue;
      growAcacia(x, fx, midR(fx) + 3, fs, 300 + i, P.farTree);
    }
    fillRidge(x, midR, P.ridges[1], 60 * k);
    g = x.createLinearGradient(0, gy - 110 * k, 0, gy);
    g.addColorStop(0, `rgba(${P.skyLow},0)`);
    g.addColorStop(1, `rgba(${P.skyLow},${P.night ? 0.25 : 0.42})`);
    x.fillStyle = g;
    x.fillRect(0, gy - 110 * k, W, 110 * k + 24 * k);
    for (const [tx, wd] of [
      [ax, 90],
      [bx, 120],
    ]) {
      const ty = ground(tx);
      g = x.createRadialGradient(tx, ty, 0, tx, ty, wd * k);
      g.addColorStop(0, P.shadow);
      g.addColorStop(1, "rgba(0,0,0,0)");
      x.save();
      x.translate(tx, ty - 2 * k);
      x.scale(1, 0.12);
      x.translate(-tx, -ty);
      x.fillStyle = g;
      x.fillRect(tx - wd * k, ty - wd * k, wd * 2 * k, wd * 2 * k);
      x.restore();
    }

    /* the umbrella thorn, on its own layer so it can move in the wind */
    const ag = ground(ax),
      tw = 300 * k,
      thh = 300 * k;
    [c, x] = layer(tw * 2, thh);
    x.translate(tw - ax, thh - 6 - ag);
    growAcacia(x, ax, ag + 3, (mobile ? 1.0 : 1.12) * k, 5);
    tree = {
      c,
      x: ax - tw,
      y: ag + 6 - thh,
      w: tw * 2,
      h: thh,
      px: ax,
      py: ag,
    };

    /* front: the baobab, the ground, and the cut-away below it */
    [c, x] = layer();
    front = c;
    const soilP = new Path2D(),
      line = new Path2D();
    soilP.moveTo(-4, H + 4);
    for (let px = -4; px <= W + 6; px += 6) {
      soilP.lineTo(px, ground(px));
      if (px === -4) line.moveTo(px, ground(px));
      else line.lineTo(px, ground(px));
    }
    soilP.lineTo(W + 6, H + 4);
    soilP.closePath();
    g = x.createLinearGradient(0, gy - 10 * k, 0, H);
    g.addColorStop(0, P.soil[0]);
    g.addColorStop(1, P.soil[1]);
    x.fillStyle = g;
    x.fill(soilP);
    x.save();
    x.clip(soilP);
    for (let i = 0; i < (W * (H - gy)) / 45; i++) {
      x.fillStyle = P.speck[R() < 0.6 ? 0 : 1];
      x.beginPath();
      x.arc(
        R() * W,
        gy - 12 * k + R() * (H - gy + 12 * k),
        0.5 + R() * 1.3,
        0,
        TAU,
      );
      x.fill();
    }
    for (let i = 0; i < W / 55; i++) {
      const px = R() * W,
        py = gy + 16 + R() * (H - gy - 22),
        rr = (3 + R() * 6) * k;
      if (py < ground(px) + 14 * k) continue;
      g = x.createLinearGradient(0, py - rr, 0, py + rr);
      g.addColorStop(0, P.stone[1]);
      g.addColorStop(1, P.stone[0]);
      x.fillStyle = g;
      x.globalAlpha = 0.55;
      x.beginPath();
      x.ellipse(px, py, rr * (1 + R() * 0.6), rr * 0.65, R(), 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
    for (const [dy, lw, col] of [
      [52, 16, "rgba(255,214,170,.05)"],
      [60, 1, "rgba(0,0,0,.14)"],
      [104, 22, "rgba(255,214,170,.04)"],
      [116, 1, "rgba(0,0,0,.12)"],
    ]) {
      x.save();
      x.translate(0, dy * k);
      x.strokeStyle = col;
      x.lineWidth = lw * k;
      x.stroke(line);
      x.restore();
    }
    for (const [lw, al] of [
      [52, 0.12],
      [30, 0.14],
      [14, 0.16],
    ]) {
      x.strokeStyle = `rgba(0,0,0,${al})`;
      x.lineWidth = lw * k;
      x.stroke(line);
    }
    x.restore();
    const reach = (mobile ? 50 : 78) * k;
    const aRoots = growRoots(x, ax, 5 * k, 7 * k, k, 202, 5, reach * 0.8),
      bRoots = growRoots(x, bx, 56 * k, 21 * k, k, 101, 7, reach);
    x.save();
    x.clip(soilP);
    g = x.createLinearGradient(0, gy + 30 * k, 0, H);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,.34)");
    x.fillStyle = g;
    x.fillRect(0, gy, W, H - gy);
    x.restore();
    const flat = gy;
    gy = ground(bx) + 1;
    const b = growBaobab(x, bx, k);
    gy = flat;
    /* fungal threads between the two root systems: each joins one root tip
     of the baobab to the nearest free tip of the thorn tree */
    const pairs = [];
    for (const n of bRoots.tips)
      for (const m of aRoots.tips) {
        const d = Math.hypot(
          m.pts[7][0] - n.pts[7][0],
          m.pts[7][1] - n.pts[7][1],
        );
        if (d < 190 * k) pairs.push([d, n, m]);
      }
    pairs.sort((p, q) => p[0] - q[0]);
    const used = new Set();
    x.lineCap = "round";
    x.lineJoin = "round";
    for (const [d, n, m] of pairs) {
      if (used.has(n) || used.has(m) || used.size >= 12) continue;
      used.add(n);
      used.add(m);
      const [x1, y1] = n.pts[7],
        [x2, y2] = m.pts[7],
        th = [],
        f1 = 3 + R() * 4,
        f2 = 7 + R() * 6,
        amp = Math.min(9 * k, d * 0.12);
      for (let i = 0; i <= 30; i++) {
        const u = i / 30,
          e = Math.sin(u * Math.PI);
        th.push([
          mix(x1, x2, u) + Math.sin(u * f2 + x1) * amp * 0.4 * e,
          clamp(
            mix(y1, y2, u) +
              (Math.sin(u * f1 + y1) * amp + Math.sin(u * f2) * amp * 0.4) * e,
            ground(mix(x1, x2, u)) + 8,
            H - 5,
          ),
        ]);
      }
      for (const [lw, al] of [
        [2.2, 0.07],
        [0.7, 0.34],
      ]) {
        x.strokeStyle = `rgba(${accent},${al})`;
        x.lineWidth = lw * k;
        x.beginPath();
        th.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
        x.stroke();
      }
      scene.routes.push(path([...chain(n), ...th, ...chain(m).reverse()]));
    }
    for (const set of [bRoots, aRoots])
      for (let i = 0; i < 4; i++)
        scene.routes.push(
          path(chain(set.tips[Math.floor(R() * set.tips.length)])),
        );
    /* the ground itself, over the trunk's foot and the roots' shoulders */
    x.save();
    x.translate(0, -3 * k);
    x.strokeStyle = P.ridges[2][1];
    x.lineWidth = 7 * k;
    x.lineJoin = "round";
    x.stroke(line);
    x.restore();
    x.strokeStyle = P.ground;
    x.lineWidth = 4 * k;
    x.stroke(line);
    for (let gx = W * 0.1; gx < W; gx += 2.1 * k) {
      const h = (4 + R() * 12) * k;
      x.strokeStyle = P.grass[R() < 0.5 ? 0 : 1];
      x.lineWidth = k;
      x.beginPath();
      x.moveTo(gx, ground(gx) + 2);
      x.quadraticCurveTo(
        gx + (R() - 0.5) * 3,
        ground(gx) - h * 0.6,
        gx + (R() - 0.5) * 7 * k,
        near(gx) - h,
      );
      x.stroke();
    }

    /* the hive hangs from the baobab's limb nearest the other tree */
    /* the hive hangs from the long low bough on the side of the other tree */
    const hp = b.out[0].pts[7];
    scene.hive = {
      x: hp[0],
      y: hp[1] + 3 * k,
      L: 30 * k,
      marks: Array.from({ length: 46 }, () => [
        R() * 2 - 1,
        R(),
        0.1 + R() * 0.3,
        R() < 0.5,
      ]),
    };
    scene.grass = [];
    for (let gx = W * 0.1; gx < W; gx += (1.6 + R() * 2.6) * k)
      scene.grass.push({
        x: gx + R() * 2.5 * k,
        h:
          (4 +
            R() * 12 +
            22 *
              Math.pow(
                0.5 +
                  0.5 * Math.sin(gx / (29 * k) + 1.7) * Math.sin(gx / (11 * k)),
                2,
              ) *
              (0.5 + R())) *
          k,
        lean: (R() - 0.5) * 9 * k,
        ph: R() * TAU,
        tone: R() < 0.3 ? 2 : R() < 0.6 ? 1 : 0,
        seed: R() < 0.16,
      });
    scene.flowers = [];
    for (let i = 0; i < 18; i++) {
      const fx = W * (mobile ? 0.04 : 0.34) + R() * W * (mobile ? 0.92 : 0.64);
      if (Math.abs(fx - bx) < 62 * k) continue;
      scene.flowers.push({
        x: fx,
        h: (15 + R() * 13) * k,
        ph: R() * TAU,
        white: R() < 0.35,
      });
    }
    for (const it of [...scene.grass, ...scene.flowers]) it.y0 = ground(it.x);
    scene.bees = [];
    for (let i = 0; i < (P.night ? 5 : 19); i++) {
      const bee = {
        x: scene.hive.x + (R() - 0.5) * 90 * k,
        y: scene.hive.y + (R() - 0.2) * 70 * k,
        vx: 0,
        vy: 0,
        wait: 0,
        ph: R() * TAU,
        sp: (95 + R() * 70) * k,
        z: 0.42 + R() * 0.3,
      };
      pick(bee);
      scene.bees.push(bee);
    }
    scene.motes = [];
    for (let i = 0; i < (P.night ? 38 : 60); i++)
      scene.motes.push({
        x: W * 0.3 + R() * W * 0.7,
        y: gy - R() * (P.night ? 170 : 420) * k,
        ph: R() * TAU,
        sp: (3 + R() * 7) * k,
      });
    scene.clouds = [0, 1, 2, 3].map((i) => cloud(R, i));
    scene.birds = P.night
      ? []
      : [0, 1, 2, 3].map((i) => ({
          x: W * (0.5 + R() * 0.5),
          y: gy - (300 + R() * 110) * k + i * 6,
          ph: R() * TAU,
          s: (0.7 + R() * 0.5) * k,
        }));
    scene.pulses = Array.from({ length: mobile ? 6 : 10 }, (_, i) => ({
      route: scene.routes[i % scene.routes.length],
      d: R() * 300,
      v: (38 + R() * 30) * k,
      dir: R() < 0.5 ? 1 : -1,
    }));
    glow = document.createElement("canvas");
    glow.width = glow.height = 64;
    const sc = glow.getContext("2d");
    g = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.12, `rgba(${accent},.95)`);
    g.addColorStop(0.4, `rgba(${accent},.28)`);
    g.addColorStop(1, `rgba(${accent},0)`);
    sc.fillStyle = g;
    sc.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 150; i++) step(1 / 30);
    draw();
  }
  function cloud(R, i) {
    const w = (220 + R() * 200) * k,
      h = w * 0.3,
      [c, x] = layer(w, h);
    for (let j = 0; j < 26; j++) {
      const u = R(),
        cx = w * (0.14 + u * 0.72),
        rr = h * (0.2 + 0.3 * Math.sin(u * Math.PI)) * (0.7 + R() * 0.5),
        cy = h * 0.66 - rr * 0.55 * R(),
        g = x.createRadialGradient(cx, cy - rr * 0.3, 0, cx, cy, rr);
      g.addColorStop(0, `rgba(${P.cloud},.5)`);
      g.addColorStop(0.6, `rgba(${P.cloud},.2)`);
      g.addColorStop(1, `rgba(${P.cloud},0)`);
      x.fillStyle = g;
      x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    }
    x.globalCompositeOperation = "source-atop";
    const g = x.createLinearGradient(0, h * 0.4, 0, h * 0.85);
    g.addColorStop(0, `rgba(${P.cloudLow},0)`);
    g.addColorStop(1, `rgba(${P.cloudLow},.55)`);
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    return {
      c,
      w,
      h,
      x: W * (0.25 + R() * 0.8),
      y: gy - (250 + i * 58 + R() * 30) * k,
      v: (2.5 + R() * 3) * k,
    };
  }
  function pick(b) {
    const r = Math.random(),
      hv = scene.hive;
    if (r < 0.3) {
      b.tx = hv.x - 13 * k + (Math.random() - 0.5) * 14 * k;
      b.ty = hv.y + hv.L + 17 * k;
      b.goal = "hive";
    } else if (r < 0.78 && scene.flowers && scene.flowers.length) {
      const f = scene.flowers[Math.floor(Math.random() * scene.flowers.length)];
      b.tx = f.x;
      b.ty = f.y0 - f.h - 3 * k;
      b.goal = "flower";
    } else {
      b.tx = hv.x + (Math.random() - 0.35) * 300 * k;
      b.ty = hv.y + (Math.random() - 0.5) * 150 * k;
      b.goal = "air";
    }
  }
  function step(dt) {
    t += dt;
    for (const p of scene.pulses) {
      p.d += p.v * dt * p.dir;
      if (p.d > p.route.total || p.d < 0) {
        p.route = scene.routes[Math.floor(Math.random() * scene.routes.length)];
        p.dir = Math.random() < 0.5 ? 1 : -1;
        p.d = p.dir > 0 ? 0 : p.route.total;
      }
    }
    for (const b of scene.bees) {
      if (b.wait > 0) {
        b.wait -= dt;
        b.vx *= 0.86;
        b.vy *= 0.86;
        b.vx += Math.sin(t * 9 + b.ph) * 26 * k * dt;
        b.vy += Math.cos(t * 7 + b.ph) * 22 * k * dt;
        if (b.wait <= 0) pick(b);
      } else {
        const dx = b.tx - b.x,
          dy = b.ty - b.y,
          d = Math.hypot(dx, dy) || 1,
          want = Math.min(b.sp, d * 2.6),
          zig = 70 * k;
        b.vx +=
          ((dx / d) * want - b.vx) * 2.4 * dt +
          Math.sin(t * 4.3 + b.ph) * zig * dt;
        b.vy +=
          ((dy / d) * want - b.vy) * 2.4 * dt +
          Math.cos(t * 3.7 + b.ph * 1.7) * zig * dt;
        if (d < 6 * k) {
          if (b.goal === "air") pick(b);
          else
            b.wait =
              b.goal === "hive"
                ? 0.3 + Math.random() * 0.8
                : 1.2 + Math.random() * 2.4;
        }
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      {
        const fl = ground(b.x) - 3 * k;
        if (b.y > fl) b.y = fl;
      }
    }
    for (const m of scene.motes) {
      m.y -= m.sp * dt * 0.3;
      m.x += (Math.sin(t * 0.5 + m.ph) * 6 + 3) * k * dt;
      if (m.y < gy - 430 * k) m.y = gy - 3 * k;
      if (m.x > W + 5) m.x = W * 0.3;
    }
    for (const c of scene.clouds) {
      c.x += c.v * dt;
      if (c.x > W + 10) c.x = W * 0.2 - c.w;
    }
    for (const b of scene.birds) {
      b.x -= 22 * k * dt;
      if (b.x < W * 0.25) b.x = W + 30;
    }
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(back, 0, 0, W, H);
    for (const c of scene.clouds) ctx.drawImage(c.c, c.x, c.y, c.w, c.h);
    ctx.strokeStyle = P.bark[0];
    ctx.lineWidth = 1.1 * k;
    ctx.lineCap = "round";
    for (const b of scene.birds) {
      const f = Math.sin(t * 5 + b.ph) * 3.2 * b.s,
        sp = 6 * b.s,
        y = b.y + Math.sin(t * 0.7 + b.ph) * 4;
      ctx.beginPath();
      ctx.moveTo(b.x - sp, y - f);
      ctx.quadraticCurveTo(b.x - sp * 0.4, y - f * 0.2 - 1.5 * b.s, b.x, y);
      ctx.quadraticCurveTo(
        b.x + sp * 0.4,
        y - f * 0.2 - 1.5 * b.s,
        b.x + sp,
        y - f,
      );
      ctx.stroke();
    }
    /* the thorn tree leans a little with the wind */
    const lean = Math.sin(t * 0.55) * 0.006 + Math.sin(t * 1.3) * 0.0025;
    ctx.save();
    ctx.translate(tree.px, tree.py);
    ctx.rotate(lean);
    ctx.translate(-tree.px, -tree.py);
    ctx.drawImage(tree.c, tree.x, tree.y, tree.w, tree.h);
    ctx.restore();
    ctx.drawImage(front, 0, 0, W, H);
    /* light travelling through the roots and the threads between them */
    ctx.globalCompositeOperation = "lighter";
    for (const p of scene.pulses)
      for (let i = 0; i < 7; i++) {
        const d = p.d - i * 5 * k * p.dir;
        if (d < 0 || d > p.route.total) continue;
        const [x, y] = along(p.route, d),
          r = (i ? 6 : 11) * k;
        ctx.globalAlpha = i ? 0.42 - i * 0.055 : 0.95;
        ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
      }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    /* a Kenyan top-bar hive: a wooden trough with sloping sides, top bars
     across it under a corrugated iron roof, hung level on two wires, with
     the entrance holes low on the long side */
    const hv = scene.hive,
      sw = Math.sin(t * 0.85) * 0.03,
      hw = 26 * k,
      bh = 15 * k,
      y0 = hv.L,
      wood = P.hive,
      tin = P.night
        ? ["#4a5158", "#2a3035", "#1b1f22"]
        : ["#d5d0c6", "#a39c90", "#7b7469"];
    ctx.save();
    ctx.translate(hv.x, hv.y);
    ctx.rotate(sw);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = P.rope;
    ctx.lineWidth = 0.9 * k;
    for (const fx of [-0.78, 0.78]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(fx * hw, y0 - 3 * k);
      ctx.stroke();
    }
    /* the end wall: a trapezium, wide at the top, turned a little toward us */
    ctx.fillStyle = wood[2];
    ctx.beginPath();
    ctx.moveTo(-hw - 9 * k, y0 + 1 * k);
    ctx.lineTo(-hw, y0 + 3 * k);
    ctx.lineTo(-hw + 3.5 * k, y0 + 3 * k + bh);
    ctx.lineTo(-hw - 3 * k, y0 + bh + 0.5 * k);
    ctx.closePath();
    ctx.fill();
    /* the long side: three planks, leaning in toward the floor */
    const side = new Path2D();
    side.moveTo(-hw, y0 + 3 * k);
    side.lineTo(hw, y0 + 3 * k);
    side.lineTo(hw - 3.5 * k, y0 + 3 * k + bh);
    side.lineTo(-hw + 3.5 * k, y0 + 3 * k + bh);
    side.closePath();
    let g = ctx.createLinearGradient(0, y0 + 3 * k, 0, y0 + 3 * k + bh);
    g.addColorStop(0, wood[0]);
    g.addColorStop(0.5, wood[1]);
    g.addColorStop(1, wood[2]);
    ctx.fillStyle = g;
    ctx.fill(side);
    ctx.save();
    ctx.clip(side);
    for (const [u, v, len, dark] of hv.marks) {
      const y = y0 + 3 * k + v * bh,
        x0 = u * hw;
      ctx.strokeStyle = dark ? "rgba(0,0,0,.16)" : "rgba(255,232,196,.13)";
      ctx.lineWidth = 0.6 * k;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + len * hw, y + (dark ? 0.5 : -0.4) * k);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(0,0,0,.4)";
    ctx.lineWidth = 0.8 * k;
    for (const v of [0.34, 0.67]) {
      ctx.beginPath();
      ctx.moveTo(-hw, y0 + 3 * k + v * bh);
      ctx.lineTo(hw, y0 + 3 * k + v * bh);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(0,0,0,.45)";
    for (const fx of [-0.86, 0.86])
      for (const v of [0.17, 0.5, 0.84]) {
        ctx.beginPath();
        ctx.arc(fx * hw * (1 - v * 0.1), y0 + 3 * k + v * bh, 0.6 * k, 0, TAU);
        ctx.fill();
      }
    ctx.fillStyle = "rgba(70,40,10,.4)";
    ctx.beginPath();
    ctx.ellipse(
      -hw * 0.45,
      y0 + 3 * k + bh * 0.9,
      hw * 0.3,
      bh * 0.16,
      0,
      0,
      TAU,
    );
    ctx.fill();
    ctx.fillStyle = "#0a0705";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(
        -hw * 0.66 + i * 3.4 * k,
        y0 + 3 * k + bh * 0.84,
        0.95 * k,
        0,
        TAU,
      );
      ctx.fill();
    }
    ctx.restore();
    /* the ends of the top bars, showing under the roof */
    ctx.fillStyle = wood[0];
    ctx.fillRect(-hw - 0.5 * k, y0 + 1.2 * k, hw * 2 + k, 2 * k);
    ctx.strokeStyle = "rgba(0,0,0,.35)";
    ctx.lineWidth = 0.5 * k;
    ctx.beginPath();
    for (let bx = -hw; bx <= hw; bx += 2.6 * k) {
      ctx.moveTo(bx, y0 + 1.2 * k);
      ctx.lineTo(bx, y0 + 3.2 * k);
    }
    ctx.stroke();
    /* the roof: a corrugated iron sheet, overhanging all round, a stone on it */
    g = ctx.createLinearGradient(0, y0 - 5 * k, 0, y0 + 1.5 * k);
    g.addColorStop(0, tin[0]);
    g.addColorStop(1, tin[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-hw - 15 * k, y0 - 5 * k);
    ctx.lineTo(hw + 1 * k, y0 - 5 * k);
    ctx.lineTo(hw + 5 * k, y0 - 0.5 * k);
    ctx.lineTo(-hw - 11 * k, y0 - 0.5 * k);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.2)";
    ctx.lineWidth = 0.5 * k;
    ctx.beginPath();
    for (let bx = -hw - 10 * k; bx <= hw + 4 * k; bx += 2.2 * k) {
      ctx.moveTo(bx, y0 - 0.5 * k);
      ctx.lineTo(bx - 4 * k, y0 - 5 * k);
    }
    ctx.stroke();
    ctx.fillStyle = tin[2];
    ctx.fillRect(-hw - 11 * k, y0 - 0.5 * k, hw * 2 + 16 * k, 1.5 * k);
    ctx.fillStyle = "rgba(150,74,30,.4)";
    for (const [rx, rw] of [
      [-0.5, 6],
      [0.55, 4],
    ]) {
      ctx.beginPath();
      ctx.ellipse(rx * hw, y0 - 2.6 * k, rw * k, 1.3 * k, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = P.rock[0];
    ctx.beginPath();
    ctx.ellipse(hw * 0.25, y0 - 5.6 * k, 4 * k, 2.4 * k, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = P.rock[1];
    ctx.beginPath();
    ctx.ellipse(hw * 0.25 - 0.8 * k, y0 - 6.2 * k, 2.6 * k, 1.3 * k, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    /* grass and flowers in the wind */
    const wind = (b) =>
      Math.sin(t * 1.6 + b.ph) * 1.5 * k +
      Math.sin(t * 0.5 + b.x * 0.005) * 3.4 * k;
    for (let tone = 0; tone < 3; tone++) {
      ctx.strokeStyle = P.grass[tone];
      ctx.lineWidth = 1.05 * k;
      ctx.beginPath();
      for (const b of scene.grass) {
        if (b.tone !== tone) continue;
        ctx.moveTo(b.x, b.y0 + 2);
        ctx.quadraticCurveTo(
          b.x + b.lean * 0.25,
          b.y0 - b.h * 0.6,
          b.x + b.lean + wind(b),
          b.y0 - b.h,
        );
      }
      ctx.stroke();
    }
    ctx.fillStyle = P.seed;
    for (const b of scene.grass) {
      if (!b.seed) continue;
      ctx.beginPath();
      ctx.ellipse(
        b.x + b.lean + wind(b),
        b.y0 - b.h - 2 * k,
        1.1 * k,
        3.4 * k,
        b.lean * 0.04,
        0,
        TAU,
      );
      ctx.fill();
    }
    for (const f of scene.flowers) {
      const s = Math.sin(t * 1.25 + f.ph) * 2.2 * k,
        hx = f.x + s,
        hy = f.y0 - f.h;
      ctx.strokeStyle = P.grass[1];
      ctx.lineWidth = 1.1 * k;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y0 + 2);
      ctx.quadraticCurveTo(f.x, f.y0 - f.h * 0.5, hx, hy);
      ctx.stroke();
      ctx.fillStyle = P.petal[f.white ? 1 : 0];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + f.ph;
        ctx.beginPath();
        ctx.ellipse(
          hx + Math.cos(a) * 2.5 * k,
          hy + Math.sin(a) * 2.5 * k,
          2.1 * k,
          1.2 * k,
          a,
          0,
          TAU,
        );
        ctx.fill();
      }
      ctx.fillStyle = P.hive[1];
      ctx.beginPath();
      ctx.arc(hx, hy, 1.25 * k, 0, TAU);
      ctx.fill();
    }
    /* pollen in the light, or fireflies in the dark */
    for (const m of scene.motes) {
      const a = 0.5 + 0.5 * Math.sin(t * 1.7 + m.ph * 3);
      if (P.night) {
        if (m.ph > 2.2) continue;
        const r = 8 * k * (0.5 + a);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = a * a;
        ctx.drawImage(glow, m.x - r, m.y - r, r * 2, r * 2);
        ctx.globalCompositeOperation = "source-over";
      } else {
        ctx.globalAlpha = 0.15 + a * 0.4;
        ctx.fillStyle = `rgb(${P.mote})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, (0.7 + (m.ph % 1)) * k, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    /* bees: banded abdomen, furred thorax, wings as a blur */
    for (const b of scene.bees) {
      const flip = b.vx < 0,
        tilt = clamp(b.vy / (Math.abs(b.vx) + 40), -0.6, 0.6),
        s = b.z * k;
      ctx.save();
      ctx.translate(b.x, b.y);
      if (flip) ctx.scale(-1, 1);
      ctx.rotate(tilt);
      ctx.scale(s, s);
      ctx.strokeStyle = "rgba(20,14,8,.8)";
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(0.5, 2);
      ctx.lineTo(-0.5, 5);
      ctx.moveTo(2, 2);
      ctx.lineTo(2.4, 4.8);
      ctx.moveTo(-2, 2.4);
      ctx.lineTo(-4, 4.6);
      ctx.stroke();
      const fl = Math.sin(t * 95 + b.ph);
      for (const [ra, al] of [
        [-0.9 + fl * 0.5, 0.2],
        [-1.25 - fl * 0.4, 0.16],
        [-0.55, 0.1],
      ]) {
        ctx.save();
        ctx.translate(1, -1.8);
        ctx.rotate(ra);
        ctx.fillStyle = `rgba(${P.wing},${al})`;
        ctx.beginPath();
        ctx.ellipse(-4.6, 0, 5, 1.9, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      let ab = ctx.createLinearGradient(-8, -3, -8, 3);
      ab.addColorStop(0, "#6a4418");
      ab.addColorStop(1, "#2a1708");
      ctx.fillStyle = ab;
      ctx.beginPath();
      ctx.ellipse(-4.6, 0.4, 5.2, 2.8, -0.12, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(-4.6, 0.4, 5.2, 2.8, -0.12, 0, TAU);
      ctx.clip();
      ctx.fillStyle = "#e3a530";
      for (const sx of [-8.2, -6.1, -4, -1.9]) ctx.fillRect(sx, -4, 1.1, 8);
      ctx.restore();
      ab = ctx.createRadialGradient(1, -0.8, 0, 1.2, 0, 3.2);
      ab.addColorStop(0, "#d9a441");
      ab.addColorStop(1, "#6b4a14");
      ctx.fillStyle = ab;
      ctx.beginPath();
      ctx.arc(1.2, 0, 2.9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#17110a";
      ctx.beginPath();
      ctx.ellipse(4.6, 0.3, 2, 2.2, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#17110a";
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.moveTo(5.4, -1.4);
      ctx.lineTo(7.6, -3.2);
      ctx.moveTo(5, -1.6);
      ctx.lineTo(6.4, -3.8);
      ctx.stroke();
      ctx.restore();
    }
  }
  const live = () =>
    onScreen && !paused && !reduce.matches && !document.hidden && scene;
  function frame(now) {
    step(Math.min(0.05, (now - last) / 1000 || 0));
    last = now;
    draw();
    raf = live() ? requestAnimationFrame(frame) : 0;
  }
  function play() {
    if (!raf && live()) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  const rebuild = () => {
    build();
    play();
  };
  let rt;
  const ro = new ResizeObserver(() => {
    clearTimeout(rt);
    rt = setTimeout(rebuild, 90);
  });
  ro.observe(host);
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    play();
  });
  io.observe(host);
  document.addEventListener("visibilitychange", play);
  scheme.addEventListener("change", rebuild);
  reduce.addEventListener("change", play);
  const mo = new MutationObserver(rebuild);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  void (document.fonts ? document.fonts.ready : Promise.resolve()).then(
    rebuild,
  );
  return {
    rebuild,
    setTime(v) {
      time = v;
      rebuild();
    },
    setPaused(v) {
      paused = v;
      play();
    },
  };
}
