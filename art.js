// One familiar, animated view per project, drawn on a 400 x 300 canvas.
// Each function receives (pen, time, step 0-2, progress 0-1).
(function () {
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
  const mix = (a, b, k) => a + (b - a) * ease(k);
  const TAU = Math.PI * 2;

  function pen(c) {
    const P = {
      c,
      bg(color) { c.fillStyle = color; c.fillRect(0, 0, 400, 300); },
      box(x, y, w, h, color, r = 0) { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); },
      edge(x, y, w, h, color, r = 0, width = 2) { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); },
      dot(x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); },
      ring(x, y, r, color, width = 2, from = 0, to = TAU) { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.arc(x, y, Math.max(0, r), from, to); c.stroke(); },
      line(points, color, width = 2, dash = []) { c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round"; c.setLineDash(dash); c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.setLineDash([]); },
      shape(points, color) { c.fillStyle = color; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); },
      text(s, x, y, size = 14, color = "#222", align = "left", weight = 600) { c.fillStyle = color; c.font = weight + " " + size + "px 'Nunito Sans', system-ui, sans-serif"; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y); },
      alpha(a, draw) { c.save(); c.globalAlpha = clamp(a); draw(); c.restore(); },
      pop(x, y, k, draw) { const s = ease(k); if (s <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); draw(); c.restore(); },
      tick(x, y, r, color = "#1f9d62") { P.dot(x, y, r, color); P.line([[x - r * 0.45, y], [x - r * 0.1, y + r * 0.38], [x + r * 0.5, y - r * 0.32]], "#fff", r * 0.2); },
      phone(x, y, w, h, screen = "#fff") { P.box(x - 6, y - 14, w + 12, h + 28, "#1d1d22", 22); P.box(x, y, w, h, screen, 8); P.box(x + w / 2 - 22, y - 9, 44, 5, "#3a3a42", 3); },
      browser(x, y, w, h, url) { P.box(x, y, w, h, "#fff", 10); P.box(x, y, w, 30, "#dfe3ea", [10, 10, 0, 0]); ["#ee6a5f", "#f5bd4f", "#61c454"].forEach((col, i) => P.dot(x + 16 + i * 15, y + 15, 4.5, col)); P.box(x + 66, y + 7, w - 80, 16, "#fff", 8); P.text(url, x + 76, y + 15, 10, "#666"); },
      car(x, y, color, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); P.box(-48, -24, 96, 28, color, 10); P.shape([[-28, -24], [-14, -44], [20, -44], [34, -24]], color); P.shape([[-20, -26], [-10, -39], [2, -39], [2, -26]], "#cfeaf5"); P.shape([[8, -26], [8, -39], [18, -39], [27, -26]], "#cfeaf5"); [-28, 28].forEach((wx) => { P.dot(wx, 4, 12, "#222"); P.dot(wx, 4, 5, "#aaa"); }); c.restore(); },
      // Shaded colour helper: lighten (k > 0) or darken (k < 0) a hex colour.
      shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(Math.min(255, Math.max(0, k > 0 ? v + (255 - v) * k : v * (1 + k)))); return "rgb(" + f(n >> 16) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")"; },
      // A realistic head and shoulders. open: eyes open 0-1.
      face(x, y, r, { skin = "#8a5535", shirt = "#c8563a", open = 1, smile = 1, tilt = 0, hair = "#17100c" } = {}) {
        c.save(); c.translate(x, y); c.rotate(tilt);
        const body = c.createLinearGradient(-r * 1.6, 0, r * 1.6, 0); body.addColorStop(0, P.shade(shirt, -0.25)); body.addColorStop(0.5, shirt); body.addColorStop(1, P.shade(shirt, -0.35));
        c.fillStyle = body; c.beginPath(); c.moveTo(-r * 1.7, r * 2.2); c.quadraticCurveTo(-r * 1.65, r * 0.95, -r * 0.5, r * 0.82); c.lineTo(r * 0.5, r * 0.82); c.quadraticCurveTo(r * 1.65, r * 0.95, r * 1.7, r * 2.2); c.closePath(); c.fill();
        c.fillStyle = P.shade(skin, -0.2); c.beginPath(); c.moveTo(-r * 0.32, r * 0.5); c.lineTo(r * 0.32, r * 0.5); c.lineTo(r * 0.36, r * 0.9); c.quadraticCurveTo(0, r * 1.12, -r * 0.36, r * 0.9); c.fill();
        [-1, 1].forEach((s) => P.dot(s * r * 0.9, r * 0.05, r * 0.17, P.shade(skin, -0.12)));
        const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, P.shade(skin, 0.18)); g.addColorStop(1, P.shade(skin, -0.22));
        c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * 0.88, r * 1.02, 0, 0, TAU); c.fill();
        c.fillStyle = hair; c.beginPath(); c.ellipse(0, -r * 0.42, r * 0.92, r * 0.66, 0, Math.PI, TAU); c.quadraticCurveTo(r * 0.5, -r * 0.58, -r * 0.92, -r * 0.4); c.fill();
        for (let i = -4; i <= 4; i++) P.dot(i * r * 0.2, -r * 0.92 + Math.abs(i) * r * 0.06, r * 0.13, hair);
        [-1, 1].forEach((s) => {
          P.line([[s * r * 0.52, -r * 0.3], [s * r * 0.18, -r * 0.34]], P.shade(hair, 0.1), r * 0.09);
          c.fillStyle = "#fbf6ef"; c.beginPath(); c.ellipse(s * r * 0.34, -r * 0.08, r * 0.17, r * 0.11 * Math.max(0.06, open), 0, 0, TAU); c.fill();
          if (open > 0.35) { P.dot(s * r * 0.33, -r * 0.08, r * 0.085, "#3b2414"); P.dot(s * r * 0.33, -r * 0.08, r * 0.045, "#0d0805"); P.dot(s * r * 0.3, -r * 0.11, r * 0.022, "#fff"); }
          else P.line([[s * r * 0.5, -r * 0.08], [s * r * 0.18, -r * 0.08]], "#2a1a10", r * 0.05);
        });
        c.fillStyle = P.shade(skin, -0.28); c.beginPath(); c.ellipse(0, r * 0.2, r * 0.17, r * 0.1, 0, 0, Math.PI); c.fill();
        c.fillStyle = P.shade(skin, -0.38); c.beginPath(); c.moveTo(-r * 0.3, r * 0.47); c.quadraticCurveTo(0, r * (0.47 + 0.16 * smile), r * 0.3, r * 0.47); c.quadraticCurveTo(0, r * (0.52 + 0.28 * smile), -r * 0.3, r * 0.47); c.fill();
        if (smile > 1.1) { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-r * 0.22, r * 0.5); c.quadraticCurveTo(0, r * 0.6, r * 0.22, r * 0.5); c.fill(); }
        c.restore();
      },
      // A realistic standing person. Feet at (x, y).
      figure(x, y, s, shirt, t = 0, walking = false) {
        c.save(); c.translate(x, y); c.scale(s, s);
        const a = walking ? Math.sin(t * 9) * 11 : 2, skin = "#7a482c";
        c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(0, 1, 20, 4, 0, 0, TAU); c.fill();
        [[-5, -a], [5, a]].forEach(([hip, foot]) => { P.line([[hip, -40], [foot * 0.6, -18], [foot, -3]], "#2d3550", 10); P.box(foot - 6, -5, 14, 6, "#141414", 3); });
        const g = c.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, P.shade(shirt, -0.25)); g.addColorStop(0.5, shirt); g.addColorStop(1, P.shade(shirt, -0.3));
        c.fillStyle = g; c.beginPath(); c.moveTo(-15, -76); c.quadraticCurveTo(-18, -55, -12, -38); c.lineTo(12, -38); c.quadraticCurveTo(18, -55, 15, -76); c.quadraticCurveTo(0, -80, -15, -76); c.fill();
        const swing = walking ? a * 0.7 : 0;
        [[-15, -swing], [15, swing]].forEach(([sx, sw]) => { const hx = sx * 1.25 + sw, hy = -42; P.line([[sx, -72], [sx * 1.15 + sw * 0.5, -58], [hx, hy]], P.shade(shirt, -0.1), 7); P.dot(hx, hy + 2, 4, skin); });
        P.box(-3.5, -84, 7, 8, P.shade(skin, -0.15), 2);
        const h = c.createRadialGradient(-3, -97, 2, 0, -93, 13); h.addColorStop(0, P.shade(skin, 0.2)); h.addColorStop(1, P.shade(skin, -0.2));
        c.fillStyle = h; c.beginPath(); c.ellipse(0, -93, 10, 12, 0, 0, TAU); c.fill();
        c.fillStyle = "#17100c"; c.beginPath(); c.ellipse(0, -99, 10.5, 7, 0, Math.PI, TAU); c.fill();
        P.dot(-3.5, -93, 1.3, "#140c07"); P.dot(3.5, -93, 1.3, "#140c07"); P.line([[-3, -87.5], [3, -87.5]], P.shade(skin, -0.4), 1.2);
        c.restore();
      },
    };
    return P;
  }

  const ART = {
    // Network map of care centres.
    "RISAC platform"(P, t, s, k) {
      P.bg("#e9f4ef");
      const nodes = [[70, 80], [150, 200], [250, 70], [330, 170], [210, 150], [90, 245], [310, 260]];
      [[0, 4], [1, 4], [2, 4], [3, 4], [1, 5], [3, 6]].forEach(([a, b]) => P.line([nodes[a], nodes[b]], "#a9cfc0", 2, [5, 6]));
      const house = (x, y, col, sc = 1) => P.pop(x, y, sc, () => { P.dot(0, 0, 27, "#fff"); P.shape([[-15, -2], [0, -16], [15, -2]], col); P.box(-11, -2, 22, 15, col); P.box(-3, 4, 6, 9, "#fff"); });
      nodes.forEach(([x, y], i) => { if (i !== 4) house(x, y, "#2f8f74"); });
      if (s === 0) P.ring(210, 150, 32 + k * 30, "rgba(224,112,47," + (1 - k) + ")", 3);
      house(210, 150, "#e0702f", s === 0 ? 0.8 + Math.sin(t * 6) * 0.1 : 1);
      if (s === 1) { P.box(236, 90, 150, 112, "#fff", 12); P.text("New centre", 250, 110, 13, "#e0702f"); [0, 1, 2].forEach((i) => { P.box(250, 126 + i * 22, 120, 12, "#eef1f0", 6); P.box(250, 126 + i * 22, 120 * clamp(k * 2.4 - i * 0.6), 12, "#7cbfa8", 6); }); P.pop(370, 192, (k - 0.75) * 4, () => P.tick(0, 0, 14)); }
      if (s === 2) nodes.forEach(([x, y], i) => { if (i !== 4) { const q = (t * 0.8 + i * 0.17) % 1; P.dot(mix(x, 210, q), mix(y, 150, q), 5, "#e0702f"); } });
    },
    // Top-down street map with a truck and its route.
    "Vehicle tracking"(P, t, s, k) {
      P.bg("#e6e2d8");
      [[10, 10, 90, 60], [130, 10, 130, 60], [290, 10, 100, 60], [10, 100, 90, 90], [130, 100, 130, 90], [290, 100, 100, 90], [10, 220, 90, 70], [290, 220, 100, 70]].forEach(([x, y, w, h], i) => P.box(x, y, w, h, i % 3 === 1 ? "#c9ddb4" : "#d6d0c3", 8));
      P.box(130, 220, 130, 70, "#b9dbe8", 8);
      [[[0, 85], [400, 85]], [[0, 205], [400, 205]], [[115, 0], [115, 300]], [[275, 0], [275, 300]]].forEach((r) => P.line(r, "#fff", 20));
      const route = [[20, 205], [115, 205], [115, 85], [275, 85], [275, 160]];
      const at = (q) => { const L = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1])); let d = q * L.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const f = d / L[i]; return [route[i][0] + (route[i + 1][0] - route[i][0]) * f, route[i][1] + (route[i + 1][1] - route[i][1]) * f, i]; } d -= L[i]; } return [...route[route.length - 1], L.length - 1]; };
      const q = s === 0 ? ease(k) * 0.4 : s === 1 ? 0.4 + ease(k) * 0.6 : 1;
      const [x, y, seg] = at(q);
      P.line(route, "#7fb0ee", 5, [3, 9]); P.line([...route.slice(0, seg + 1), [x, y]], "#2370d8", 6);
      P.dot(300, 160, 9, s === 2 ? "#1f9d62" : "#e0572f"); P.text("Bin", 316, 160, 12);
      P.ring(x, y, 18 + ((t * 20) % 18), "rgba(35,112,216," + (1 - ((t * 20) % 18) / 18) + ")", 3);
      P.box(x - 14, y - 10, 28, 20, "#2f7d4f", 5); P.box(x + 5, y - 7, 6, 14, "#cfeaf5", 2);
      if (s === 1) { P.box(130, 228, 140, 54, "#fff", 10); P.text("Truck 04 · live", 142, 244, 12, "#2370d8"); P.text("Route " + Math.round(q * 100) + "%", 142, 265, 17); }
      if (s === 2) P.pop(200, 250, k * 2, () => { P.box(-95, -24, 190, 48, "#fff", 24); P.tick(-66, 0, 15); P.text("Bin collected", -40, 0, 15); });
    },
    // Mobile Money app screen.
    "Panoptes-X"(P, t, s, k) {
      P.bg("#fdeccc"); P.phone(118, 24, 164, 252, "#f7f8fb");
      P.box(118, 24, 164, 76, "#123c5c", [8, 8, 0, 0]); P.text("Agent balance", 132, 48, 11, "#b9d4e8");
      const bal = s === 0 ? 250 : s === 1 ? Math.round(mix(250, 270, k * 1.4 - 0.2)) : 270;
      P.text(bal + " $", 132, 74, 26, "#fff", "left", 800);
      const rows = [["Airtime", "+5 $"], ["Cash out", "-40 $"], ["Transfer", "+15 $"]];
      if (s >= 1) rows.unshift(["Deposit", "+20 $"]);
      rows.forEach(([name, v], i) => { const slide = i === 0 && s === 1 ? (1 - ease(k * 2)) * 180 : 0; P.c.save(); P.c.beginPath(); P.c.rect(118, 100, 164, 176); P.c.clip(); P.box(128 + slide, 112 + i * 40, 144, 33, i === 0 && s >= 1 ? "#dcf5e7" : "#fff", 8); P.dot(143 + slide, 128 + i * 40, 8, v[0] === "+" ? "#1f9d62" : "#e0572f"); P.text(name, 158 + slide, 128 + i * 40, 12); P.text(v, 264 + slide, 128 + i * 40, 12, v[0] === "+" ? "#1f9d62" : "#e0572f", "right"); P.c.restore(); });
      if (s === 0) P.figure(mix(-30, 60, k), 270, 1.25, "#c8563a", t, k < 0.9); else P.figure(60, 270, 1.25, "#c8563a");
      if (s > 0) [0, 1, 2].forEach((i) => P.pop(340, 230 - i * 22, s === 1 ? k * 3 - i * 0.6 : 1, () => { P.box(-26, -8, 52, 16, "#e8a72c", 8); P.text("$", 0, 0, 11, "#fff", "center"); }));
      if (s === 2) P.pop(340, 130, k * 2.5, () => P.tick(0, 0, 24));
    },
    // Child support app: need card, reading, donation hearts.
    "Espoir Enfants"(P, t, s, k) {
      P.bg("#fde4dc"); P.phone(36, 30, 170, 240);
      P.box(46, 42, 150, 108, "#ffd9a8", 12); P.face(121, 100, 30, { skin: "#6f4128", shirt: "#2f7d6b", smile: s === 2 ? 1.4 : 0.6 });
      P.text("School kit needed", 50, 170, 14, "#2b211c", "left", 800); P.box(50, 188, 142, 12, "#f0e4de", 6);
      const g = s < 2 ? 0.45 : 0.45 + ease(k) * 0.55; P.box(50, 188, 142 * g, 12, "#e0572f", 6); P.text(Math.round(g * 100) + "% funded", 50, 214, 11, "#7a5a50");
      const press = s === 1 && k > 0.6; P.box(62, 232, 118, 30, press ? "#a83f24" : "#e0572f", 15); P.text("Support", 121, 247, 13, "#fff", "center");
      P.face(320, 140, 34, { skin: "#a86f47", shirt: "#3d6a9e", smile: s > 0 ? 1.2 : 0.7 });
      if (s === 1) P.ring(121, 247, 14 + ((t * 30) % 20), "rgba(255,255,255,.7)", 3);
      if (s === 2) for (let i = 0; i < 6; i++) { const q = k * 1.6 - i * 0.1; if (q > 0 && q < 1) P.text("♥", 300 - q * 190, 150 - Math.sin(q * Math.PI) * (70 + i * 6) + q * 40, 22 + (i % 3) * 6, "#e0572f", "center"); }
    },
    // Rental contract being filled, signed, keys.
    "Municipal rental management"(P, t, s, k) {
      P.bg("#b98a5f");
      P.c.save(); P.c.translate(150, 150); P.c.rotate(-0.04); P.box(-98, -128, 196, 256, "#fffdf8", 4); P.text("RENTAL CONTRACT", 0, -102, 15, "#2b211c", "center", 800);
      ["Tenant", "Address", "Monthly rent", "Start date"].forEach((label, i) => { const y = -66 + i * 36; P.text(label, -78, y, 10, "#8a7a6c"); P.line([[-78, y + 18], [78, y + 18]], "#ddd2c4", 1); const f = s === 0 ? 0 : s === 1 ? clamp(k * 4.4 - i) : 1; if (f > 0) P.line([[-76, y + 12], [-76 + [110, 140, 60, 80][i] * f, y + 12]], "#31485e", 5); });
      P.text("Signature", -78, 88, 10, "#8a7a6c"); P.line([[-78, 112], [78, 112]], "#ddd2c4", 1);
      if (s === 2) { const pts = Array.from({ length: 30 }, (_, i) => [-40 + i * 3.2, 102 + Math.sin(i * 0.9) * 9 * (1 - i / 40)]); P.line(pts.slice(0, Math.max(2, Math.ceil(clamp(k * 2) * 30))), "#1f4fa8", 2.5); }
      P.c.restore();
      if (s === 1) { const x = 100 + ((t * 60) % 120); P.line([[x, 150], [x + 34, 110]], "#31485e", 9); P.shape([[x - 4, 155], [x + 3, 143], [x + 9, 150]], "#222"); }
      if (s === 0) P.pop(320, 150, k * 2, () => P.face(0, 0, 38, { shirt: "#2f7d6b" }));
      if (s === 2) P.pop(320, 140, k * 2 - 0.7, () => { P.c.rotate(Math.sin(t * 5) * 0.25); P.ring(0, -18, 24, "#ffcf4a", 10); P.line([[0, 8], [0, 70]], "#ffcf4a", 11); P.line([[0, 50], [18, 50]], "#ffcf4a", 9); P.line([[0, 68], [24, 68]], "#ffcf4a", 9); });
    },
    // Website on a phone showing the place, then people arriving.
    "Shimekah missionary centre"(P, t, s, k) {
      const sky = P.c.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, "#35407a"); sky.addColorStop(1, "#f2a56b"); P.bg(sky);
      P.box(0, 250, 400, 50, "#3c5a3a");
      P.box(200, 130, 160, 120, "#fbf1e0"); P.shape([[188, 134], [280, 68], [372, 134]], "#8f3b2c"); P.box(275, 28, 10, 44, "#fbf1e0"); P.box(262, 40, 36, 9, "#fbf1e0"); P.box(258, 188, 44, 62, s === 2 ? "#ffd77a" : "#6a4328", [22, 22, 0, 0]);
      [222, 322].forEach((x) => P.box(x, 162, 18, 32, "#ffd77a", [9, 9, 0, 0]));
      if (s < 2) { P.phone(32, 50, 112, 190); P.box(32, 50, 112, 52, "#4b3f86", [8, 8, 0, 0]); P.text("Shimekah", 88, 76, 15, "#fff", "center", 800); if (s === 0) [0, 1, 2].forEach((i) => P.box(44, 116 + i * 30, 88 * clamp(k * 3 - i), 16, "#e8e3f4", 8)); else { P.box(42, 112, 92, 110, "#dcead2", 8); P.line([[46, 200], [78, 168], [112, 180], [128, 130]], "#fff", 7); P.pop(112, 140 + Math.abs(Math.sin(t * 5)) * -9, k * 2.5, () => { P.dot(0, 0, 11, "#e0442f"); P.shape([[-8, 7], [8, 7], [0, 24]], "#e0442f"); P.dot(0, 0, 4, "#fff"); }); } }
      else [0, 1, 2, 3].forEach((i) => { const x = mix(i % 2 ? 420 : -20, 190 + i * 50, k * 1.3 - i * 0.08); P.figure(x, 270 + (i % 2) * 12, 0.75, ["#c8563a", "#f2a93b", "#2f7d6b", "#8f3b4c"][i], t + i, k < 0.8); });
    },
    // Drone camera view with HUD and target lock.
    "AI surveillance drone"(P, t, s, k) {
      P.bg("#3f5a45"); const zoom = s === 0 ? mix(1.9, 1, k) : 1; const pan = s === 2 ? ease(k) * 90 : 0;
      P.c.save(); P.c.translate(200, 150); P.c.scale(zoom, zoom); P.c.translate(-200 - pan * 0.5, -150);
      for (let i = -1; i < 8; i++) { P.box(i * 90, 20, 56, 56, "#76695c", 4); P.box(i * 90 + 8, 28, 40, 40, "#8d8074", 3); P.dot(i * 90 + 30, 245, 20, "#2f4a35"); P.dot(i * 90 + 58, 262, 14, "#35553c"); }
      P.box(-100, 130, 800, 60, "#55585d"); for (let i = 0; i < 20; i++) P.box(i * 42 - 60, 158, 22, 4, "#e8e4d4");
      const px = 190 + pan; P.dot(px, 117, 13, "rgba(0,0,0,.25)"); P.box(px - 10, 104, 20, 14, "#c8563a", 6); P.dot(px, 100, 8, "#7a482c");
      P.c.restore();
      const lockX = 190 + pan * 0.5;
      [[16, 16, 1, 1], [384, 16, -1, 1], [16, 284, 1, -1], [384, 284, -1, -1]].forEach(([x, y, a, b]) => P.line([[x, y + 24 * b], [x, y], [x + 24 * a, y]], "#7dffb0", 3)); P.dot(34, 36, 6, Math.sin(t * 6) > 0 ? "#ff4d3d" : "#7a2a22"); P.text("REC", 46, 36, 12, "#fff"); P.text("ALT " + (s === 0 ? Math.round(mix(2, 24, k)) : 24) + " m", 370, 36, 12, "#7dffb0", "right");
      if (s >= 1) { const grow = s === 1 ? mix(2.6, 1, k * 1.6) : 1; P.edge(lockX - 28 * grow, 112 - 30 * grow, 56 * grow, 56 * grow, "#ffd23f", 4, 3); if (s === 2 || k > 0.65) { P.box(lockX - 42, 54, 84, 20, "#ffd23f", 4); P.text(s === 2 ? "FOLLOWING" : "FACE 0.97", lockX, 64, 11, "#222", "center", 800); } }
      if (s === 2) P.text("→ moving with target", 200, 270, 13, "#fff", "center");
    },
    // Chat question, document search, answer with source.
    "RAG assistant"(P, t, s, k) {
      P.bg("#eef0ff"); P.box(16, 18, 220, 264, "#fff", 16);
      P.box(76, 36, 146, 44, "#4f56d9", [16, 16, 4, 16]); P.text("How many leave", 90, 50, 12, "#fff"); P.text("days do I have?", 90, 66, 12, "#fff");
      [0, 1, 2].forEach((i) => { const y = 48 + i * 78, hit = (s === 1 && k > 0.55 && i === 1) || (s === 2 && i === 1); P.box(264, y, 120, 64, hit ? "#fff2b8" : "#fff", 8); P.edge(264, y, 120, 64, hit ? "#e0a100" : "#c9cdf0", 8, 2); P.text(["Contract.pdf", "HR policy.pdf", "Handbook.pdf"][i], 274, y + 14, 11, "#333", "left", 800); [0, 1, 2].forEach((j) => P.box(274, y + 28 + j * 11, 96 - j * 18, 5, "#cfd3e8", 3)); });
      if (s === 1) { const y = 80 + Math.abs(((t * 0.8) % 2) - 1) * 156; P.ring(250, y, 13, "#4f56d9", 5); P.line([[259, y + 10], [272, y + 22]], "#4f56d9", 6); [0, 1, 2].forEach((i) => P.dot(40 + i * 18, 120 + Math.sin(t * 8 - i) * 5, 5, "#9aa0e6")); }
      if (s === 2) { P.line([[206, 160], [264, 158]], "#e0a100", 3, [5, 5]); P.pop(116, 160, k * 3, () => { P.box(-86, -52, 178, 104, "#eceefa", 14); ["You have 18 days", "of paid leave", "per year."].forEach((l, i) => { if (k * 5 > i) P.text(l, -72, -32 + i * 19, 13, "#222", "left", 800); }); P.box(-72, 22, 140, 20, "#fff2b8", 10); P.text("Source: HR policy.pdf", -64, 32, 10, "#7a5600"); }); }
    },
    // Simulator view: waypoints, flight path, target.
    "PySimVerse drone missions"(P, t, s, k) {
      P.bg("#101c2c"); for (let i = 0; i <= 8; i++) { P.line([[200 + (i - 4) * 28, 110], [200 + (i - 4) * 105, 300]], "#24456a", 1.5); const y = 110 + i * i * 3; P.line([[0, y], [400, y]], "#24456a", 1.5); }
      const w = [[70, 235], [120, 120], [250, 90], [315, 150]];
      P.line(w, "#4cc9f0", 2, [6, 7]); w.slice(1).forEach(([x, y], i) => { const done = s === 2 || (s === 1 && k * 3 > i + 0.9); P.dot(x, y, 12, done ? "#2ec27e" : "#33507a"); P.text(String(i + 1), x, y + 1, 12, "#fff", "center", 800); });
      let x = w[0][0], y = 235 - ease(k) * 55;
      if (s === 1) { const f = Math.min(2.999, k * 3), i = Math.floor(f); x = w[i][0] + (w[i + 1][0] - w[i][0]) * (f - i); y = w[i][1] + (w[i + 1][1] - w[i][1]) * (f - i); }
      if (s === 2) { const tx = 315 - ease(k) * 130, ty = 235; x = mix(315, tx, k * 2); y = mix(150, 165, k * 2); P.dot(tx, ty, 11, "#ff6b57"); P.edge(tx - 18, ty - 18, 36, 36, "#ffd23f", 4, 3); P.line([[x, y + 12], [tx, ty - 18]], "#ffd23f", 2, [4, 5]); }
      P.line([[x - 30, y], [x + 30, y]], "#e9f1ff", 5); P.box(x - 14, y - 8, 28, 18, "#4cc9f0", 7); [-30, 30].forEach((o) => P.line([[x + o - 17 * Math.cos(t * 38), y - 7], [x + o + 17 * Math.cos(t * 38), y - 7]], "#fff", 3));
      P.box(12, 12, 156, 46, "rgba(0,0,0,.5)", 8); P.text("SIMULATION", 24, 26, 11, "#7dffb0", "left", 800); P.text(s === 0 ? "takeoff" : s === 1 ? "go to waypoint" : "follow target", 24, 44, 13, "#fff");
    },
    // ROS node graph with messages.
    "ROS robotics integration"(P, t, s, k) {
      P.bg("#1e1f26"); P.text("ROS node graph", 20, 24, 14, "#9aa4c0", "left", 800);
      const node = (x, y, name, on) => { P.c.fillStyle = on ? "#2e7d5b" : "#32384a"; P.c.beginPath(); P.c.ellipse(x, y, 62, 30, 0, 0, TAU); P.c.fill(); P.text(name, x, y + 1, 13, "#fff", "center", 800); };
      const link = (a, b, topic, active) => { P.line([a, b], active ? "#ffd23f" : "#555d75", 3); P.text(topic, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 14, 11, active ? "#ffd23f" : "#7f88a5", "center"); if (active) [0, 0.33, 0.66].forEach((o) => { const q = (t * 0.7 + o) % 1; P.box(a[0] + (b[0] - a[0]) * q - 6, a[1] + (b[1] - a[1]) * q - 5, 12, 10, "#ffd23f", 2); }); };
      link([75, 85], [200, 160], "/image", s >= 1); link([200, 160], [325, 85], "/target", s === 2 || (s === 1 && k > 0.4)); link([325, 85], [325, 220], "/cmd_vel", s === 2);
      node(75, 85, "/camera", true); node(200, 160, "/detector", s >= 1); node(325, 85, "/control", s === 2 || (s === 1 && k > 0.7));
      const dy = 238 - (s === 2 ? ease(k) * 14 : 0) + Math.sin(t * 5) * 2, dx = 325 - (s === 2 ? ease(k) * 90 : 0);
      P.line([[dx - 30, dy], [dx + 30, dy]], "#e9f1ff", 5); P.box(dx - 13, dy - 7, 26, 17, "#4cc9f0", 6); [-30, 30].forEach((o) => P.line([[dx + o - 16 * Math.cos(t * 38), dy - 7], [dx + o + 16 * Math.cos(t * 38), dy - 7]], "#fff", 3));
      P.box(20, 205, 150, 72, "#0f1016", 8); P.text("topic output", 32, 224, 11, "#7dffb0"); P.text(s === 0 ? "frame: 640x480" : s === 1 ? "target: x=0.42" : "linear.x: 0.5", 32, 250, 12, "#fff");
    },
    // Pipeline: sources, cleaning, storage, dashboard and model.
    "Data engineering pipelines"(P, t, s, k) {
      P.bg("#f2f7f6");
      const pipe = [[[70, 70], [150, 150]], [[70, 150], [150, 150]], [[70, 230], [150, 150]], [[150, 150], [255, 150]], [[255, 150], [340, 90]], [[255, 150], [340, 220]]];
      pipe.forEach((p) => P.line(p, "#c3d6d2", 12));
      const flow = (list, color) => list.forEach((i) => [0, 1, 2, 3].forEach((o) => { const [a, b] = pipe[i], q = (t * 0.6 + o / 4) % 1; P.dot(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, 5, color || ["#e0572f", "#e8a72c", "#7b5bd1", "#3d6a9e"][o]); }));
      flow([0, 1, 2]); if (s >= 1) flow([3], "#16876f"); if (s === 2) flow([4, 5], "#16876f");
      ["CSV", "API", "Logs"].forEach((n, i) => { P.box(18, 46 + i * 80, 58, 48, "#fff", 10); P.edge(18, 46 + i * 80, 58, 48, "#3d6a9e", 10, 2); P.text(n, 47, 71 + i * 80, 13, "#223", "center", 800); });
      P.dot(150, 150, 36, s === 1 ? "#16876f" : "#5f8f86"); P.c.save(); P.c.translate(150, 150); P.c.rotate(s >= 1 ? t * 2 : 0); for (let i = 0; i < 8; i++) { P.c.rotate(TAU / 8); P.box(-5, -28, 10, 12, "#fff", 2); } P.ring(0, 0, 13, "#fff", 7); P.c.restore(); P.text("Clean", 150, 206, 12, "#223", "center", 800);
      [0, 1, 2].forEach((i) => { P.box(226, 124 + i * 18, 58, 15, "#31485e", 7); if (s >= 1) P.dot(238, 131 + i * 18, 3, "#7dffb0"); }); P.text("Storage", 255, 194, 12, "#223", "center", 800);
      P.box(318, 54, 70, 66, "#fff", 10); [0, 1, 2, 3].forEach((i) => { const h = s === 2 ? 10 + ease(k * 2 - i * 0.2) * (14 + i * 7) : 8; P.box(326 + i * 15, 110 - h, 10, h, "#e0572f", 2); }); P.text("Dashboard", 353, 40, 11, "#223", "center", 800);
      const n = [[334, 205], [334, 237], [353, 221], [373, 221]]; P.box(318, 188, 70, 66, "#fff", 10); [[0, 2], [1, 2], [2, 3]].forEach(([a, b]) => P.line([n[a], n[b]], "#9ecfc0", 2)); n.forEach(([x, y], i) => P.dot(x, y, 6, s === 2 && Math.floor(t * 5) % 4 === i ? "#e8a72c" : "#16876f")); P.text("Model", 353, 270, 11, "#223", "center", 800);
    },
    // Phone face scan for attendance.
    "Electronic attendance system"(P, t, s, k) {
      P.bg("#dfe9f7"); P.phone(112, 26, 176, 248, "#101828");
      P.pop(200, 118, s === 0 ? 0.4 + ease(k) * 0.6 : 1, () => P.face(0, 0, 46, { shirt: "#3d6a9e", smile: s === 2 ? 1.4 : 0.7, open: s === 1 && k > 0.5 && k < 0.62 ? 0 : 1 }));
      const color = s === 2 ? "#38d996" : "#fff"; [[140, 62, 1, 1], [260, 62, -1, 1], [140, 186, 1, -1], [260, 186, -1, -1]].forEach(([x, y, a, b]) => P.line([[x, y + 22 * b], [x, y], [x + 22 * a, y]], color, 4));
      if (s === 1) { const y = 66 + Math.abs(((t * 0.9) % 2) - 1) * 116; P.line([[140, y], [260, y]], "#38d996", 3); for (let i = 0; i < 14; i++) P.dot(200 + Math.cos(i * 0.45) * 34 * (i % 2 ? 1 : -1), 92 + i * 4.5, 2, "#38d996"); }
      P.text(s === 0 ? "Look at the camera" : s === 1 ? "Blink to confirm" : "Present · 08:02", 200, 215, 14, color, "center", 800);
      P.box(132, 232, 136, 28, "#1e2a44", 14); P.dot(148, 246, 5, s === 0 ? "#e0a72f" : "#38d996"); P.text(s === 0 ? "Locating…" : "Inside office zone", 160, 246, 11, "#cfe0ff");
      if (s === 2) P.pop(342, 80, k * 2.5, () => P.tick(0, 0, 30));
      P.ring(54, 150, 36, "#7c9fd1", 2); P.dot(54, 150, 6, "#3d6a9e"); P.ring(54, 150, 8 + ((t * 18) % 28), "rgba(61,106,158," + (1 - ((t * 18) % 28) / 28) + ")", 2);
    },
    // Driver close-up: eyes closing, alarm.
    "Computer vision studies"(P, t, s, k) {
      P.bg(s === 2 && Math.sin(t * 14) > 0 && k < 0.6 ? "#5a1f24" : "#1b2437");
      P.box(0, 0, 400, 150, "#26324c"); for (let i = 0; i < 6; i++) { const x = 420 - ((t * 120 + i * 80) % 480); P.dot(x, 40 + (i % 2) * 14, 5, "#ffe9a8"); }
      const open = s === 0 ? 1 : s === 1 ? 1 - ease(k * 1.8) : ease(k * 3 - 0.6);
      const tilt = s === 1 ? ease(k) * 0.22 : s === 2 ? 0.22 * (1 - ease(k * 2.5)) : 0;
      P.box(90, 40, 220, 260, "#10182a", [60, 60, 0, 0]); P.face(200, 140, 70, { shirt: "#c8563a", open, smile: 0.4, tilt });
      P.ring(200, 330, 100, "#0a0f1c", 22, Math.PI, TAU);
      if (s >= 1) { const col = open < 0.4 ? "#ff5a4d" : "#52e39b"; P.edge(154, 120, 40, 32, col, 4, 3); P.edge(206, 120, 40, 32, col, 4, 3); P.box(14, 16, 116, 46, "rgba(0,0,0,.55)", 8); P.text("Eyes open", 26, 30, 11, "#ccd"); P.box(26, 42, 92, 8, "#333b52", 4); P.box(26, 42, 92 * Math.max(0.05, open), 8, col, 4); }
      if (s === 2) P.pop(340, 70, k * 3, () => { P.c.rotate(Math.sin(t * 30) * 0.18); P.shape([[0, -36], [36, 28], [-36, 28]], "#ffd23f"); P.text("!", 0, 8, 34, "#222", "center", 800); });
    },
    // Hand controlling a pong paddle.
    "Computer vision with OpenCV"(P, t, s, k) {
      P.bg("#14141c"); const y = s === 0 ? mix(230, 150, k) : 150 + Math.sin(t * 2.6) * 70;
      P.box(150, 40, 234, 220, "#000", 10); P.line([[267, 48], [267, 252]], "#444", 3, [8, 10]);
      const q = Math.abs(((t * 0.75) % 2) - 1); const bx = 174 + q * 188, by = 150 + Math.sin(t * 2.6) * 70 * (1 - q) + Math.sin(t * 3.7) * 60 * q;
      P.box(162, y - 30, 8, 60, "#ffd23f", 4); P.box(366, by - 30, 8, 60, "#fff", 4); P.dot(bx, by, 7, "#fff"); P.text("3", 240, 65, 24, "#777", "center"); P.text("2", 294, 65, 24, "#777", "center");
      P.box(56, y + 30, 28, 150, "#2f7d6b", 8); P.box(48, y - 6, 44, 42, "#a86f47", 14); [0, 1, 2, 3].forEach((i) => P.box(50 + i * 10.5, y - 40 + Math.abs(i - 1.5) * 5, 9, 42, "#a86f47", 5)); P.line([[48, y + 14], [30, y - 4]], "#a86f47", 11);
      if (s >= 1) { P.edge(22, y - 48, 82, 94, "#3dff8f", 4, 2); [[30, y - 4], [54, y - 36], [65, y - 41], [76, y - 41], [86, y - 36]].forEach(([x, py]) => { P.line([[70, y + 18], [x, py]], "#3dff8f", 1.5); P.dot(x, py, 3.5, "#ff5d7a"); }); P.dot(70, y + 18, 3.5, "#ff5d7a"); }
      if (s === 2) P.line([[106, y], [158, y]], "#ffd23f", 2, [4, 6]);
    },
    // Building site, bounding boxes with labels.
    "YOLO detection and segmentation"(P, t, s, k) {
      P.bg("#bfe0f0"); P.box(0, 220, 400, 80, "#c9a67c"); P.line([[330, 220], [330, 40], [200, 40]], "#e8a72c", 9); P.line([[225, 40], [225, 80]], "#555", 2); P.box(205, 80, 42, 24, "#a8644a", 3);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i % 2); j++) P.box(285 + j * 34, 196 - i * 24, 31, 21, "#b5694b", 2);
      const x = s === 0 ? mix(-40, 130, k) : 130; P.figure(x, 252, 1.6, "#f2762e", t, s === 0 && k < 0.9);
      P.c.fillStyle = "#ffd23f"; P.c.beginPath(); P.c.arc(x, 117, 22, Math.PI, TAU); P.c.fill(); P.box(x - 27, 115, 54, 6, "#ffd23f", 3);
      const label = (bx, by, w, h, text, col) => { P.edge(bx, by, w, h, col, 3, 3); if (text) { P.box(bx, by - 18, text.length * 7 + 12, 18, col, 3); P.text(text, bx + 6, by - 9, 11, "#fff"); } };
      if (s === 1) { label(x - 42, 90, 84, 170, "person 0.98", "#1667d9"); if (k > 0.45) label(x - 31, 90, 62, 36, "", "#e0442f"); }
      if (s === 2) { P.alpha(ease(k * 2) * 0.5, () => { P.c.fillStyle = "#1fdc7a"; P.c.beginPath(); P.c.arc(x, 117, 23, Math.PI, TAU); P.c.fill(); }); label(x - 30, 90, 60, 36, "helmet ✓", "#14935a"); if (k > 0.35) label(278, 118, 116, 104, "bricks 0.91", "#c26a12"); }
    },
    // Car front at a gate, plate read, barrier lifts.
    "Text and number plate recognition"(P, t, s, k) {
      P.bg("#9fc7dd"); P.box(0, 200, 400, 100, "#4d5157");
      P.pop(170, 205, s === 0 ? 0.45 + ease(k) * 0.55 : 1, () => { P.shape([[-75, -45], [-52, -105], [52, -105], [75, -45]], "#b52f2a"); P.shape([[-60, -52], [-44, -95], [44, -95], [60, -52]], "#cfe8f6"); P.box(-104, 28, 34, 34, "#1d1d22", 8); P.box(70, 28, 34, 34, "#1d1d22", 8); P.box(-112, -52, 224, 90, "#d63b33", 26); P.dot(-82, -14, 15, "#fff3c0"); P.dot(82, -14, 15, "#fff3c0"); P.box(-52, -4, 104, 30, "#fff", 4); P.text("KN 4821 BB", 0, 12, 15, "#111", "center", 800); });
      const lift = s === 2 ? ease(k * 2) : 0; P.box(342, 130, 22, 110, "#777", 4); P.c.save(); P.c.translate(352, 150); P.c.rotate(lift * 1.35); for (let i = 0; i < 9; i++) P.box(-306 + i * 34, -8, 34, 16, i % 2 ? "#fff" : "#e0442f"); P.c.restore();
      if (s === 1) { P.edge(112, 196, 116, 42, "#3dff8f", 4, 3); P.line([[112 + ((t * 90) % 116), 192], [112 + ((t * 90) % 116), 242]], "#3dff8f", 3); P.box(96, 20, 208, 50, "#101820", 10); P.text("KN 4821 BB".slice(0, Math.ceil(k * 14)), 200, 46, 24, "#3dff8f", "center", 800); }
      if (s === 2) P.pop(200, 50, k * 2.5, () => { P.box(-92, -22, 184, 44, "#14935a", 22); P.text("Access granted", 0, 0, 16, "#fff", "center", 800); });
    },
    // Push-up skeleton side view with counter.
    "Pose estimation"(P, t, s, k) {
      P.bg("#232a3a"); P.box(0, 236, 400, 64, "#3a4258"); P.box(48, 232, 310, 12, "#2f9e8f", 6);
      const d = s === 0 ? 0 : (Math.sin(t * 4 - 1.57) + 1) / 2;
      const foot = [320, 228], hand = [118, 228], shoulder = [122, 140 + d * 60], hip = [220, 176 + d * 36], knee = [272, 204 + d * 20], elbow = [96 - d * 4, 186 + d * 12], head = [88, 128 + d * 62];
      const bones = [[head, shoulder], [shoulder, hip], [hip, knee], [knee, foot], [shoulder, elbow], [elbow, hand]];
      bones.forEach((b, i) => P.line(b, i === 1 ? "#c8563a" : i === 2 || i === 3 ? "#56648c" : "#a86f47", i === 1 ? 30 : 18)); P.dot(head[0], head[1], 20, "#a86f47"); P.ring(head[0], head[1] - 1, 17, "#1c120d", 7, Math.PI, TAU);
      if (s >= 1) { bones.forEach((b) => P.line(b, "#52f0a8", 3)); [head, shoulder, elbow, hand, hip, knee, foot].forEach(([x, y]) => P.dot(x, y, 6, "#ffd23f")); P.ring(elbow[0], elbow[1], 24, "#ffd23f", 2, -1.4, 1); P.text(Math.round(165 - d * 90) + "°", elbow[0] - 52, elbow[1] - 14, 14, "#ffd23f"); }
      const reps = s === 2 ? 1 + (Math.floor((t * 4) / TAU) % 12) : 0; P.text("PUSH-UPS", 330, 42, 12, "#9fb0cb", "center"); P.text(String(reps), 330, 82, 50, "#fff", "center", 800);
    },
    // Photo with segmentation masks appearing.
    "Deep learning with PyTorch"(P, t, s, k) {
      P.bg("#2b2b31"); P.box(28, 24, 344, 252, "#fff", 6);
      const scene = (mask) => { P.box(40, 36, 320, 200, mask ? "#4c6ef5" : "#bfe3f5"); if (!mask) P.dot(318, 70, 22, "#ffd76a"); P.box(40, 176, 320, 60, mask ? "#ff9f1c" : "#8f9096"); P.box(92, 142, 12, 40, mask ? "#12b886" : "#7a5230"); P.dot(98, 118, 40, mask ? "#12b886" : "#4f9657"); P.car(240, 198, mask ? "#ff2d55" : "#d8432f", 1.15); P.figure(150, 214, 1, mask ? "#ffe600" : "#f2a93b", t); };
      P.c.save(); P.c.beginPath(); P.c.rect(40, 36, 320, 200); P.c.clip(); scene(false);
      const sweep = s === 0 ? 0 : s === 1 ? ease(k) : 1;
      if (sweep > 0) { P.c.beginPath(); P.c.rect(40, 36, 320 * sweep, 200); P.c.clip(); P.alpha(0.72, () => scene(true)); }
      P.c.restore();
      if (s === 1) P.line([[40 + 320 * sweep, 36], [40 + 320 * sweep, 236]], "#fff", 3);
      if (s === 2) [["tree", 98, 80, "#087f5b"], ["person", 160, 104, "#8a6d00"], ["car", 246, 134, "#c2143c"]].forEach(([n, x, y, col], i) => P.pop(x, y, k * 3 - i * 0.5, () => { P.box(-30, -12, 60, 22, col, 11); P.text(n, 0, -1, 12, "#fff", "center", 800); }));
      P.text(s === 0 ? "Input photo" : s === 1 ? "Segmenting…" : "3 objects labelled", 200, 257, 14, "#333", "center", 800);
    },
    // Training chart then forecast.
    "Deep learning with TensorFlow"(P, t, s, k) {
      P.bg("#fff"); for (let i = 0; i < 6; i++) P.line([[44, 40 + i * 42], [380, 40 + i * 42]], "#eceef2", 1); P.line([[44, 30], [44, 250], [384, 250]], "#9aa1ad", 2);
      const f = (i) => 200 - i * 3.6 - Math.sin(i * 0.7) * 30; const past = Array.from({ length: 24 }, (_, i) => [52 + i * 9.4, f(i) + Math.sin(i * 7.3) * 6]);
      P.line(past.slice(0, s === 0 ? Math.max(2, Math.ceil(k * 24)) : 24), "#2563eb", 3);
      if (s === 1) { P.line(Array.from({ length: 24 }, (_, i) => [52 + i * 9.4, 150 + (f(i) - 150) * ease(k) + (1 - ease(k)) * Math.sin(i * 1.9 + t * 5) * 30]), "#f97316", 3, [6, 5]); P.box(262, 196, 110, 44, "#fff7ed", 8); P.text("epoch " + Math.ceil(k * 50), 274, 210, 11, "#9a3412"); P.text("loss " + (0.9 - ease(k) * 0.82).toFixed(2), 274, 228, 13, "#9a3412", "left", 800); }
      if (s === 2) { const fut = Array.from({ length: 12 }, (_, i) => [52 + (23 + i) * 9.4, f(23 + i)]); const n = Math.max(2, Math.ceil(clamp(k * 1.5) * 12)); P.alpha(0.18, () => P.shape([...fut.slice(0, n).map(([x, y], i) => [x, y - 4 - i * 2.2]), ...fut.slice(0, n).map(([x, y], i) => [x, y + 4 + i * 2.2]).reverse()], "#f97316")); P.line(fut.slice(0, n), "#f97316", 3.5, [7, 5]); P.text("forecast", 330, 30, 13, "#f97316", "center", 800); }
      P.text("past data", 90, 272, 12, "#2563eb"); P.text("model", 200, 272, 12, "#f97316");
    },
    // House price: comparing similar homes.
    "Machine learning and data analysis"(P, t, s, k) {
      P.bg("#f4efe4");
      const house = (x, y, sc, col) => { P.c.save(); P.c.translate(x, y); P.c.scale(sc, sc); P.box(-40, -20, 80, 62, col, 3); P.shape([[-52, -16], [0, -62], [52, -16]], "#a4432f"); P.box(-12, 8, 24, 34, "#6a4328"); P.box(-32, -6, 16, 16, "#cfeaf5"); P.box(16, -6, 16, 16, "#cfeaf5"); P.c.restore(); };
      if (s === 0) { house(150, 180, 1.8, "#f2c36b"); P.pop(300, 100, k * 2, () => { P.box(-50, -38, 100, 76, "#fff", 20); P.text("? $", 0, 2, 34, "#2b211c", "center", 800); }); return; }
      P.box(150, 26, 232, 232, "#fff", 12); P.line([[172, 40], [172, 236], [370, 236]], "#999", 2); P.text("price", 178, 44, 10, "#888"); P.text("size", 362, 249, 10, "#888", "right");
      for (let i = 0; i < 22; i++) { const x = 184 + i * 8.2, y = 222 - i * 7.4 + Math.sin(i * 5.1) * 18; P.pop(x, y, s === 1 ? k * 2.6 - i * 0.07 : 1, () => P.dot(0, 0, 5, "#3d6a9e")); }
      const fit = s === 2 ? 1 : clamp((k - 0.65) * 3); if (fit > 0) P.line([[180, 226], [180 + 186 * fit, 226 - 170 * fit]], "#e0572f", 3);
      house(74, 190, 0.95, "#f2c36b");
      if (s === 2) { P.line([[296, 236], [296, 120], [172, 120]], "#1f9d62", 2, [5, 5]); P.dot(296, 120, 4 + 7 * ease(k * 3), "#1f9d62"); P.pop(74, 78, k * 2.5, () => { P.box(-64, -22, 128, 44, "#1f9d62", 22); P.text("≈ 82,000 $", 0, 0, 17, "#fff", "center", 800); }); }
    },
    // Drone remote controller, drone following in the sky.
    "Drone programming"(P, t, s, k) {
      P.bg("#8fd0f5"); [[60, 60], [250, 40], [340, 100]].forEach(([x, y], i) => { const cx = ((x + t * (6 + i * 3)) % 460) - 30; P.dot(cx, y, 18, "#fff"); P.dot(cx + 20, y + 5, 14, "#fff"); P.dot(cx - 20, y + 6, 12, "#fff"); });
      P.box(0, 215, 400, 85, "#79b867");
      const px = s === 2 ? 180 + Math.sin(k * TAU) * 90 : 130; P.figure(px, 255, 1.1, "#c8563a", t, s === 2);
      const dx = s === 0 ? 270 : s === 1 ? mix(270, 220, k) : px + 80, dy = s === 0 ? mix(220, 90, k) : 90 + Math.sin(t * 4) * 6;
      if (s >= 1) { P.alpha(0.35, () => P.shape([[dx, dy + 14], [px - 24, 172], [px + 24, 172]], "#fff27a")); P.edge(px - 18, 150, 36, 36, "#e0442f", 3, 2.5); }
      P.line([[dx - 40, dy], [dx + 40, dy]], "#222", 5); P.box(dx - 18, dy - 7, 36, 18, "#333", 8); P.dot(dx, dy + 13, 6, "#111"); [-40, 40].forEach((o) => P.line([[dx + o - 22 * Math.cos(t * 40), dy - 7], [dx + o + 22 * Math.cos(t * 40), dy - 7]], "#445", 3));
      P.box(120, 262, 160, 34, "#262a33", 17); [145, 255].forEach((x, i) => { P.dot(x, 279, 13, "#444b5a"); P.dot(x + Math.sin(t * 3 + i * 2) * 5, 279 + (s === 0 ? -5 : Math.cos(t * 2) * 4), 7, "#ddd"); }); P.text("python drone.py", 200, 279, 10, "#7dffb0", "center");
    },
    // Quiz app on two phones.
    "Android applications"(P, t, s, k) {
      P.bg("#3ddc84");
      const screen = (x, name, picked, score) => { P.phone(x, 36, 140, 228); P.box(x, 36, 140, 36, "#1a7f52", [8, 8, 0, 0]); P.text(name, x + 12, 54, 12, "#fff", "left", 800); P.text("★ " + score, x + 128, 54, 12, "#ffe45e", "right", 800); P.text("2 + 3 × 2 = ?", x + 70, 98, 16, "#222", "center", 800); ["8", "10", "12"].forEach((a, i) => { const on = picked === i; P.box(x + 14, 120 + i * 40, 112, 30, on ? (i === 0 ? "#1f9d62" : "#e0572f") : "#eef2f0", 15); P.text(a, x + 70, 135 + i * 40, 14, on ? "#fff" : "#333", "center", 800); }); };
      const amani = (s === 1 && k > 0.25) || s === 2, bella = (s === 1 && k > 0.65) || s === 2;
      screen(36, "Amani", amani ? 0 : -1, amani ? 5 : 4); screen(224, "Bella", bella ? 1 : -1, 4);
      if (s === 0) P.pop(200, 150, k * 2, () => { P.dot(0, 0, 24, "#222"); P.text("VS", 0, 0, 15, "#fff", "center", 800); });
      if (s === 2) { for (let i = 0; i < 40; i++) { const x = (i * 53) % 400, y = ((t * (60 + (i % 5) * 20) + i * 31) % 320) - 10; P.box(x, y, 6, 10, ["#ff4d6d", "#ffd23f", "#3d6aff", "#fff"][i % 4]); } P.pop(200, 150, k * 2, () => { P.box(-96, -26, 192, 52, "#222", 26); P.text("Amani wins!", 0, 0, 20, "#ffd23f", "center", 800); }); }
    },
    // Blog in a browser: typing, publishing, reading.
    "Web applications"(P, t, s, k) {
      P.bg("#6b7fd7"); P.browser(34, 28, 332, 244, "myblog.example/new");
      const title = "My first story", cursor = Math.sin(t * 8) > 0 ? "|" : "";
      if (s < 2) { P.text("New post", 56, 80, 12, "#888"); P.edge(56, 92, 288, 32, "#d5d9e2", 6, 1.5); P.text(s === 0 ? cursor : title.slice(0, Math.ceil(clamp(k * 2.2) * title.length)) + (k < 0.45 ? cursor : ""), 68, 109, 15, "#222", "left", 800); [0, 1, 2, 3].forEach((i) => { const w = (i === 3 ? 160 : 288) * (s === 1 ? clamp(k * 5 - 1.6 - i * 0.6) : 0); if (w > 0) P.box(56, 138 + i * 18, w, 8, "#c9cfdb", 4); }); P.box(244, 224, 100, 32, s === 1 && k > 0.85 ? "#243b9f" : "#3d55c9", 8); P.text("Publish", 294, 240, 13, "#fff", "center", 800); const cx = s === 1 ? mix(120, 300, k * 1.4 - 0.35) : 120, cy = s === 1 ? mix(200, 242, k * 1.4 - 0.35) : 200; P.shape([[cx, cy], [cx, cy + 20], [cx + 5, cy + 15], [cx + 10, cy + 24], [cx + 14, cy + 22], [cx + 9, cy + 13], [cx + 16, cy + 13]], "#111"); }
      else { P.box(56, 74, 288, 92, "#ffd9a8", 8); P.dot(300, 100, 16, "#ff9f43"); P.shape([[56, 166], [150, 100], [240, 166]], "#2f7d6b"); P.text(title, 56, 188, 18, "#222", "left", 800); [0, 1].forEach((i) => P.box(56, 205 + i * 17, 200 - i * 50, 8, "#c9cfdb", 4)); P.pop(320, 232, k * 2.5, () => { P.dot(0, 0, 22, "#ffe3ea"); P.text("♥", 0, 2, 24, "#e0335a", "center"); }); P.text(Math.ceil(k * 24) + " reads", 340, 188, 11, "#888", "right"); }
    },
    // Video call interface.
    "Video chat"(P, t, s, k) {
      P.bg("#111418");
      if (s === 0) { P.face(96, 140, 36, { shirt: "#2f7d6b" }); P.face(304, 140, 36, { skin: "#c58c64", shirt: "#8f3b4c" }); P.line([[165, 150], [235, 150]], "#555", 3, [4, 10]); P.text("Kinshasa", 96, 240, 14, "#ccd", "center"); P.text("Ahmedabad", 304, 240, 14, "#ccd", "center"); }
      else if (s === 1) { P.dot(200, 120, 62 + ((t * 40) % 30), "rgba(61,220,132," + (0.35 - ((t * 40) % 30) / 90) + ")"); P.dot(200, 120, 58, "#2b323c"); P.face(200, 106, 30, { skin: "#c58c64", shirt: "#8f3b4c" }); P.text("Calling…", 200, 208, 17, "#fff", "center", 800); P.dot(150, 250, 22, "#e0442f"); P.dot(250, 250, 22 + Math.sin(t * 9) * 3, "#2ecc71"); P.text("✕", 150, 251, 18, "#fff", "center"); P.text("✆", 250, 251, 22, "#fff", "center"); }
      else { P.box(10, 10, 380, 232, "#6d4a63", 14); P.face(200, 120, 62, { skin: "#c58c64", shirt: "#8f3b4c", smile: 1 + Math.abs(Math.sin(t * 7)) * 0.6, tilt: Math.sin(t * 1.5) * 0.06 }); P.box(272, 22, 106, 80, "#25584a", 10); P.face(325, 56, 20, { shirt: "#e8a72c", smile: 1.2 }); [["🎤", 140], ["📹", 200]].forEach(([icon, x]) => { P.dot(x, 270, 20, "#2b323c"); P.text(icon, x, 272, 17, "#fff", "center"); }); P.dot(260, 270, 20, "#e0442f"); P.text("✕", 260, 271, 17, "#fff", "center"); P.box(20, 210, 78, 22, "rgba(0,0,0,.5)", 11); P.dot(33, 221, 4, "#2ecc71"); P.text("00:" + String(10 + Math.floor((t * 3) % 49)), 44, 221, 12, "#fff"); }
    },
    // Pomodoro timer.
    "Python applications"(P, t, s, k) {
      const rest = s === 2; P.bg(rest ? "#2f8f6b" : "#c5432f");
      P.text(rest ? "Break time" : "Focus", 200, 36, 26, "#fff", "center", 800);
      const left = s === 0 ? 25 * 60 : s === 1 ? Math.round(25 * 60 * (1 - k)) : 5 * 60 - Math.round(k * 40);
      P.ring(200, 152, 86, "rgba(255,255,255,.25)", 16); P.ring(200, 152, 86, "#fff", 16, -Math.PI / 2, -Math.PI / 2 + TAU * (s === 1 ? 1 - k : 1));
      P.text(String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0"), 200, 152, 40, "#fff", "center", 800);
      P.box(150, 258, 100, 30, "#fff", 15); P.text(s === 0 ? "Start" : s === 1 ? "Pause" : "Relax", 200, 273, 14, rest ? "#2f8f6b" : "#c5432f", "center", 800);
      for (let i = 0; i < 4; i++) P.text("✔", 340, 110 + i * 28, 20, i < (rest ? 2 : 1) ? "#fff" : "rgba(255,255,255,.25)", "center");
      if (rest) { P.box(36, 160, 44, 40, "#fff", [4, 4, 16, 16]); P.ring(82, 176, 11, "#fff", 6, -1.4, 1.4); [48, 64].forEach((x, i) => P.line([[x, 152], [x + Math.sin(t * 3 + i) * 6, 138], [x, 124]], "rgba(255,255,255,.7)", 3)); }
    },
    // Night lock screen with an incoming notification.
    "Automation and alerts"(P, t, s, k) {
      P.bg("#0d1230"); for (let i = 0; i < 30; i++) P.dot((i * 97) % 400, (i * 53) % 300, 1 + Math.abs(Math.sin(t + i)), "#fff6d0"); P.dot(60, 56, 24, "#ffe9a8"); P.dot(72, 48, 22, "#0d1230");
      if (s < 2) { P.box(24, 186, 66, 34, "#fff", 14); P.face(62, 184, 22, { shirt: "#31589c", open: 0, smile: 0.4, tilt: -1.2 }); P.box(66, 190, 160, 66, "#31589c", 24); P.box(18, 250, 220, 14, "#6a4328", 5); [0, 1, 2].forEach((i) => { const q = (t * 0.5 + i / 3) % 1; P.text("z", 100 + q * 40, 160 - q * 60, 12 + q * 14, "rgba(255,255,255," + (1 - q) + ")"); }); }
      if (s === 1) { P.box(248, 60, 140, 150, "#141a22", 10); P.text("watch.py", 260, 76, 11, "#7dffb0"); ["checking price…", "no change", "checking price…", "no change", "price dropped!"].forEach((line, i) => { if (k * 6 > i) P.text("> " + line, 260, 98 + i * 22, 11, i === 4 ? "#ffd23f" : "#9fb0cb"); }); }
      if (s === 2) { P.phone(125, 40, 150, 230, "#1b2350"); P.text("03:14", 200, 90, 34, "#fff", "center", 800); P.c.save(); P.c.translate(Math.sin(t * 40) * (k < 0.5 ? 3 : 0), 0); P.pop(200, 160, k * 3, () => { P.box(-66, -30, 132, 62, "#fff", 14); P.dot(-48, -12, 8, "#e0572f"); P.text("Price alert", -34, -12, 12, "#222", "left", 800); P.text("Flight now 240 $", -54, 12, 12, "#444"); }); P.c.restore(); }
    },
    // Snake game board.
    "Python games"(P, t, s, k) {
      P.bg("#1d2b16"); P.box(40, 30, 320, 240, "#9bbc0f"); for (let x = 0; x < 16; x++) for (let y = 0; y < 12; y++) if ((x + y) % 2) P.box(40 + x * 20, 30 + y * 20, 20, 20, "#92b30e");
      const loop = [[2, 2], [12, 2], [12, 8], [5, 8], [5, 5], [2, 5], [2, 2]];
      const cells = []; loop.slice(1).forEach(([x, y], i) => { let [a, b] = loop[i]; while (a !== x || b !== y) { cells.push([a, b]); a += Math.sign(x - a); b += Math.sign(y - b); } });
      const head = s === 0 ? Math.floor(k * 8) : 8 + Math.floor((s - 1 + k) * 12); const ate = (s === 1 && k > 0.5) || s === 2; const len = s === 2 && k > 0.5 ? 8 : ate ? 7 : 5;
      const food = cells[(ate ? 30 : 14) % cells.length]; P.dot(50 + food[0] * 20, 40 + food[1] * 20, 8 + Math.sin(t * 8), "#c0262c");
      for (let i = len - 1; i >= 0; i--) { const [x, y] = cells[(((head - i) % cells.length) + cells.length) % cells.length]; P.box(41 + x * 20, 31 + y * 20, 18, 18, i ? "#1f3a0f" : "#0f2005", 4); if (!i) { P.dot(46 + x * 20, 37 + y * 20, 2.5, "#fff"); P.dot(54 + x * 20, 37 + y * 20, 2.5, "#fff"); } }
      P.text("SCORE " + (len - 5) * 10, 200, 15, 14, "#d7f26b", "center", 800);
      if (s === 2) P.pop(200, 150, k * 2.5 - 0.5, () => { P.box(-70, -24, 140, 48, "#0f2005", 8); P.text("+10 points!", 0, 0, 18, "#d7f26b", "center", 800); });
    },
    // Token moving through a chain of blocks.
    "Web3 applications"(P, t, s, k) {
      P.bg("#151233");
      const wallet = (x, name, amount) => { P.box(x - 46, 52, 92, 74, "#2a2560", 12); P.text(name, x, 72, 13, "#c9c4ff", "center"); P.text(amount + " T", x, 102, 22, "#fff", "center", 800); };
      wallet(70, "Amani", s === 0 ? 50 : 40); wallet(330, "Bella", s === 2 && k > 0.35 ? 20 : 10);
      [0, 1, 2, 3].forEach((i) => { const x = 40 + i * 86, glow = s === 1 && Math.floor(k * 4.5) === i; if (i) P.line([[x - 22, 218], [x, 218]], "#7a74c9", 5); P.box(x, 186, 64, 64, glow ? "#ffb82e" : "#37317a", 8); P.edge(x, 186, 64, 64, "#8d86e0", 8, 2); P.text("#" + (118 + i), x + 32, 206, 13, "#fff", "center", 800); [0, 1].forEach((j) => P.box(x + 12, 220 + j * 11, 40 - j * 14, 5, "#b6b1f0", 3)); if (s === 2 && k > i * 0.1) P.tick(x + 58, 188, 9); });
      const q = s === 0 ? 0 : s === 1 ? ease(k) : 1; const x = 138 + q * 124, y = s === 1 ? 90 + Math.sin(q * Math.PI) * 70 : 90;
      if (s < 2 || k < 0.35) { P.dot(x, y, 17, "#ffcf3f"); P.ring(x, y, 11, "#b98500", 3); P.text("T", x, y + 1, 13, "#7a5600", "center", 800); }
      if (s === 0) P.text("Send 10 T →", 200, 140, 14, "#ffcf3f", "center", 800);
      if (s === 2) P.text("Transfer confirmed", 200, 160, 15, "#52e39b", "center", 800);
    },
  };

  window.ART = { pen, views: ART };
})();
