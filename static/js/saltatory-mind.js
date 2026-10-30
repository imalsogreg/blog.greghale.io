// Saltatory consciousness animation — drop-in, dependency-free.
// Usage: <figure class="saltatory-mind"></figure> + <script src="/js/saltatory-mind.js" defer></script>
//
// A raster of pixel neurons is painted continuously as time sweeps left to
// right. Only at discrete "ignition" moments, when activity synchronizes, does
// a conscious moment appear above it: a thought bubble holding one experience,
// tinted by the brain state under it. Each pass shows the moments of one small
// story; the "felt continuity" toggle draws the thread, and names the story, we
// imagine connecting them.
(function () {
  if (window.__saltatoryMindLoaded) return;
  window.__saltatoryMindLoaded = true;

  const CSS = `
.saltatory-mind{--sm-text:#5F5E5A;--sm-btn-border:#B4B2A9;--sm-pressed:#F1EFE8;margin:1.5rem 0;font-family:inherit}
@media (prefers-color-scheme:dark){.saltatory-mind{--sm-text:#B4B2A9;--sm-btn-border:#5F5E5A;--sm-pressed:#2C2C2A}}
body.dark .saltatory-mind{--sm-text:#B4B2A9;--sm-btn-border:#5F5E5A;--sm-pressed:#2C2C2A}
.saltatory-mind canvas{width:100%;aspect-ratio:680/270;display:block}
.saltatory-mind .sm-controls{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:.5rem;
  font-size:14px;color:var(--sm-text)}
.saltatory-mind button{background:transparent;border:1px solid var(--sm-btn-border);color:inherit;
  border-radius:8px;height:32px;cursor:pointer;font-size:14px;font-family:inherit}
.saltatory-mind .sm-play{width:36px}
.saltatory-mind .sm-felt{padding:0 12px}
.saltatory-mind .sm-felt[aria-pressed=true]{background:var(--sm-pressed)}
.saltatory-mind .sm-dot{width:10px;height:10px;border-radius:50%;display:inline-block}
`;

  function injectCSS() {
    const s = document.createElement("style");
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // Logical drawing size; the canvas is scaled to fit its container.
  const W = 680, H = 270;
  const COLS = 160, ROWS = 40;                  // pixel neurons: time columns x neurons
  const RX = 20, RY = 112, RW = 640, RH = 140;  // raster rectangle
  const GY = 58;                                // glyph row center
  const SWEEP = 12, DT = SWEEP / COLS;          // seconds per pass, seconds per column
  const HOLD = 2, FADE = 0.6;                   // seconds the finished pass is shown, then faded

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const C0 = hex("#5DCAA5"), C1 = hex("#EF9F27"), C2 = hex("#D85A30");
  function ramp(a) {
    const [A, B, t] = a < 0.5 ? [C0, C1, a * 2] : [C1, C2, (a - 0.5) * 2];
    return A.map((v, i) => Math.round(lerp(v, B[i], t)));
  }
  // Clamped: at x=0 rounding gives -5.6e-16, and canvas arc() throws on a negative radius.
  const easeOutBack = (x) => Math.max(0, 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2));

  // One little story per pass. Each icon is a single conscious moment; the
  // story only exists when the viewer (or the "felt continuity" thread) joins them.
  const SCENES = [
    { title: "a morning", icons: ["sun", "cup", "note", "book"] },
    { title: "a walk", icons: ["tree", "flower", "cloud", "house"] },
    { title: "a visit", icons: ["house", "face", "speech", "heart"] },
    { title: "an evening", icons: ["book", "cup", "moon", "star"] },
  ];

  // Line-art icons in a 24-unit box centered on the origin. `dot` fills small details.
  const ICONS = {
    sun(c, dot) {
      c.moveTo(5, 0); c.arc(0, 0, 5, 0, Math.PI * 2);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        c.moveTo(7.5 * Math.cos(a), 7.5 * Math.sin(a));
        c.lineTo(10.5 * Math.cos(a), 10.5 * Math.sin(a));
      }
    },
    cup(c) {
      c.moveTo(-7, -1); c.lineTo(-6, 9); c.lineTo(4, 9); c.lineTo(5, -1); c.closePath();
      c.moveTo(5, 1.5); c.arc(5.5, 4, 2.5, -Math.PI / 2, Math.PI / 2);
      c.moveTo(-3, -4); c.quadraticCurveTo(-5, -7, -3, -10);
      c.moveTo(1, -4); c.quadraticCurveTo(-1, -7, 1, -10);
    },
    note(c, dot) {
      c.moveTo(-3, 6); c.lineTo(-3, -8); c.lineTo(7, -10); c.lineTo(7, 4);
      dot(-5.5, 6, 2.8); dot(4.5, 4, 2.8);
    },
    book(c) {
      c.moveTo(0, -6); c.quadraticCurveTo(-5, -9, -10, -7); c.lineTo(-10, 7);
      c.quadraticCurveTo(-5, 5, 0, 8); c.quadraticCurveTo(5, 5, 10, 7); c.lineTo(10, -7);
      c.quadraticCurveTo(5, -9, 0, -6); c.lineTo(0, 8);
    },
    tree(c) {
      c.moveTo(0, 10); c.lineTo(0, 3);
      c.moveTo(7, -3); c.arc(0, -3, 7, 0, Math.PI * 2);
    },
    flower(c, dot) {
      c.moveTo(0, 11); c.lineTo(0, 3);
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5 - Math.PI / 2, x = 4.5 * Math.cos(a), y = -4 + 4.5 * Math.sin(a);
        c.moveTo(x + 3, y); c.arc(x, y, 3, 0, Math.PI * 2);
      }
      dot(0, -4, 1.6);
    },
    cloud(c) {
      c.moveTo(-5, 3); c.arc(-5, -1, 4, Math.PI / 2, 1.5 * Math.PI);
      c.arc(1, -4, 5, Math.PI, 2 * Math.PI); c.arc(6, -1, 4, 1.5 * Math.PI, 0.5 * Math.PI); c.closePath();
      for (const x of [-4, 0, 4]) { c.moveTo(x, 6); c.lineTo(x - 1, 9.5); }
    },
    house(c) {
      c.moveTo(-9, -1); c.lineTo(0, -9); c.lineTo(9, -1);
      c.moveTo(-6, -3); c.lineTo(-6, 9); c.lineTo(6, 9); c.lineTo(6, -3);
      c.moveTo(-2, 9); c.lineTo(-2, 3); c.lineTo(2, 3); c.lineTo(2, 9);
    },
    face(c, dot) {
      c.moveTo(9, 0); c.arc(0, 0, 9, 0, Math.PI * 2);
      c.moveTo(4.4, 2.5); c.arc(0, 1, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
      dot(-3, -2.5, 1.3); dot(3, -2.5, 1.3);
    },
    speech(c) {
      c.moveTo(-9, -7); c.lineTo(9, -7); c.lineTo(9, 4); c.lineTo(-1, 4);
      c.lineTo(-5, 8); c.lineTo(-5, 4); c.lineTo(-9, 4); c.closePath();
      c.moveTo(-5, -3); c.lineTo(5, -3); c.moveTo(-5, 0); c.lineTo(2, 0);
    },
    heart(c) {
      c.moveTo(0, 8); c.bezierCurveTo(-12, 0, -7, -10, 0, -4); c.bezierCurveTo(7, -10, 12, 0, 0, 8);
    },
    moon(c) {
      // Crescent: the part of a radius-8 circle outside a radius-7 circle at (4,-3).
      c.moveTo(7.36, 3.14); c.arc(0, 0, 8, 0.403, 4.592); c.arc(4, -3, 7, 3.925, 1.07, true); c.closePath();
    },
    star(c) {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 4 : 9.5;
        c[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a));
      }
      c.closePath();
    },
  };

  function build(root) {
    const cap = root.querySelector("figcaption");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label",
      "Animated raster of neurons firing continuously as time sweeps left to right. Only at occasional moments of synchronized firing does a thought bubble appear above the activity, holding one moment of experience such as sunlight, a cup of coffee or a song. Each pass shows the moments of one small story, like a morning or a walk.");
    root.insertBefore(canvas, cap);
    const ctx = canvas.getContext("2d");

    const off = document.createElement("canvas");
    off.width = COLS; off.height = ROWS;
    const octx = off.getContext("2d");
    const img = octx.createImageData(COLS, ROWS);

    const ctr = document.createElement("div");
    ctr.className = "sm-controls";
    ctr.innerHTML = `<button type="button" class="sm-play" aria-label="Pause">❚❚</button>
      <button type="button" class="sm-felt" aria-pressed="false">Felt continuity</button>
      <span class="sm-dot" style="background:#D85A30"></span>Neuron firing
      <span class="sm-dot" style="background:hsl(200,65%,80%);border:1px solid hsl(200,45%,45%)"></span>Conscious moment`;
    root.insertBefore(ctr, cap);
    const btn = ctr.querySelector(".sm-play"), feltBtn = ctr.querySelector(".sm-felt");

    // Each neuron's ongoing activity: a slow private rhythm plus a wave that
    // travels across the population.
    const freq = [], ph = [], ph2 = [];
    for (let i = 0; i < ROWS; i++) {
      freq.push(0.6 + Math.random() * 1.4);
      ph.push(Math.random() * 6.28);
      ph2.push(Math.random() * 0.8);
    }
    const base = (i, t) => clamp(0.5 + 0.28 * Math.sin(t * freq[i] + ph[i]) + 0.22 * Math.sin(2.1 * t - i * 0.3 + ph2[i]));

    // Ignitions: brief moments of global synchrony, one per moment of the
    // pass's scene, at irregular intervals across the sweep.
    let igns = [], scene = 0;
    function schedulePass() {
      const n = SCENES[scene].icons.length, slot = (SWEEP - 1.6) / n;
      igns = Array.from({ length: n }, (_, j) => passStart + 0.7 + slot * (j + 0.2 + 0.6 * Math.random()));
    }
    function ignition(t) {
      let g = 0;
      for (const tI of igns) { const d = (t - tI) / 0.13; g = Math.max(g, Math.exp(-d * d)); }
      return g;
    }

    // Each pass starts on a blank canvas at passStart; k is the next column to paint.
    let glyphs = [], k = 0, time = 0, passStart = 0, felt = false;

    function setPx(c, r, rgb, a) {
      const o = (r * COLS + c) * 4;
      img.data[o] = rgb[0]; img.data[o + 1] = rgb[1]; img.data[o + 2] = rgb[2]; img.data[o + 3] = a;
    }

    function column(c, born) {
      const t = passStart + c * DT, g = ignition(t);
      const v = [];
      for (let r = 0; r < ROWS; r++) {
        const b = base(r, t), a = b * 0.5 + g * 0.65;
        v.push(b);
        if (Math.random() < a * a * 0.6) setPx(c, r, ramp(0.55 + 0.45 * clamp(a)), 255);
        else setPx(c, r, C0, Math.round((0.08 + 0.3 * b) * 255));
      }
      if (igns.some((tI) => tI > t - DT && tI <= t)) glyphs.push(makeGlyph(c, v, born));
    }

    // A conscious moment: the scene's next experience, in a thought bubble
    // tinted by the activity of the whole population at that instant.
    function makeGlyph(col, v, born) {
      let h = 0;
      v.forEach((x, r) => { h += x * ((r * 47) % 360); });
      const icons = SCENES[scene].icons;
      return { col, born, icon: icons[Math.min(glyphs.length, icons.length - 1)], hue: Math.round(h) % 360 };
    }

    function drawGlyph(gl, x, s, text, bg) {
      ctx.save();
      ctx.translate(x, GY);
      ctx.scale(s, s);
      ctx.lineWidth = 1.5;
      ctx.lineJoin = ctx.lineCap = "round";
      // Bubble, with the little trailing circles that make it read as a thought.
      for (const [bx, by, br] of [[0, 0, 20], [1, 27, 3.5], [-1, 34, 2]]) {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = bg; ctx.fill();
        ctx.fillStyle = `hsla(${gl.hue},70%,60%,0.22)`; ctx.fill();
        ctx.strokeStyle = `hsl(${gl.hue},45%,45%)`; ctx.stroke();
      }
      ctx.strokeStyle = ctx.fillStyle = text;
      ctx.scale(1.2, 1.2);
      ctx.lineWidth = 1.4;
      const dots = [];
      ctx.beginPath();
      ICONS[gl.icon](ctx, (dx, dy, r) => dots.push([dx, dy, r]));
      ctx.stroke();
      for (const [dx, dy, r] of dots) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }

    const colX = (c) => RX + ((c + 0.5) * RW) / COLS;
    let scale = 1;

    // The bubbles are filled with the page background so the felt thread passes behind them.
    function pageBg() {
      for (let e = root; e; e = e.parentElement) {
        const c = getComputedStyle(e).backgroundColor;
        if (c && c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c)) return c;
      }
      return "#fff";
    }

    function draw() {
      const text = getComputedStyle(root).getPropertyValue("--sm-text").trim() || "#5F5E5A";
      const bg = pageBg();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, W, H);

      ctx.font = "12px sans-serif";
      ctx.fillStyle = text;
      ctx.fillText("experience", RX, 16);
      ctx.fillText("brain activity", RX, RY - 8);

      octx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, RX, RY, RW, RH);

      const sx = RX + clamp((time - passStart) / SWEEP) * RW;

      // Tethers from each conscious moment down to the activity that produced it.
      ctx.setLineDash([2, 3]);
      ctx.strokeStyle = text;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;
      for (const gl of glyphs) {
        ctx.beginPath();
        ctx.moveTo(colX(gl.col), GY + 38);
        ctx.lineTo(colX(gl.col), RY - 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // The felt thread: joins moments on the current pass and runs on to "now".
      if (felt && glyphs.length) {
        ctx.strokeStyle = "rgba(239,159,39,0.85)";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        let prev = null;
        for (const gl of glyphs) {
          const x = colX(gl.col);
          if (prev != null && x > prev) ctx.quadraticCurveTo((prev + x) / 2, GY + 14, x, GY);
          else ctx.moveTo(x, GY);
          prev = x;
        }
        if (sx > prev) ctx.quadraticCurveTo((prev + sx) / 2, GY + 14, sx, GY);
        ctx.stroke();
      }
      // ...and the story that thread seems to tell.
      if (felt) {
        ctx.font = "italic 13px sans-serif";
        ctx.fillStyle = "rgb(216,90,48)";
        ctx.textAlign = "right";
        ctx.fillText(`“${SCENES[scene].title}”`, RX + RW, 16);
        ctx.textAlign = "left";
      }

      ctx.strokeStyle = text;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, 24);
      ctx.lineTo(sx, RY + RH + 4);
      ctx.stroke();
      ctx.globalAlpha = 1;

      for (const gl of glyphs) {
        const pop = gl.born < 0 ? 1 : easeOutBack(clamp((time - gl.born) / 0.35));
        drawGlyph(gl, colX(gl.col), pop, text, bg);
      }
    }

    function advance() {
      while (k < COLS && passStart + k * DT <= time) column(k++, time);
      // Hold the finished pass, fade it out, then start the next one blank.
      const over = time - passStart - SWEEP - HOLD;
      canvas.style.opacity = clamp(1 - (over + FADE) / FADE);
      if (over >= 0) {
        img.data.fill(0);
        glyphs = [];
        k = 0;
        passStart = time;
        scene = (scene + 1) % SCENES.length;
        schedulePass();
        canvas.style.opacity = 1;
      }
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1, w = canvas.clientWidth || W;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(((w * H) / W) * dpr);
      scale = canvas.width / W;
      draw();
    }

    // Pre-paint most of a pass so the figure is never empty, even when paused.
    schedulePass();
    while (k < COLS * 0.75) column(k++, -1);
    time = k * DT;

    let last = null, visible = true, rafId = null;
    let run = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function frame(ts) {
      if (last == null) last = ts;
      time += Math.min(0.1, (ts - last) / 1000);
      last = ts;
      advance();
      draw();
      rafId = requestAnimationFrame(frame);
    }
    function sync() {
      const shouldRun = run && visible;
      if (shouldRun && rafId == null) { last = null; rafId = requestAnimationFrame(frame); }
      if (!shouldRun && rafId != null) { cancelAnimationFrame(rafId); rafId = null; }
      btn.textContent = run ? "❚❚" : "▶";
      btn.setAttribute("aria-label", run ? "Pause" : "Play");
    }

    btn.addEventListener("click", () => { run = !run; sync(); });
    feltBtn.addEventListener("click", () => {
      felt = !felt;
      feltBtn.setAttribute("aria-pressed", felt);
      draw();
    });
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);
    if ("IntersectionObserver" in window)
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; sync(); }).observe(root);
    resize();
    sync();
  }

  function init() {
    injectCSS();
    document.querySelectorAll(".saltatory-mind").forEach(build);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
