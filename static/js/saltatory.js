// Saltatory conduction animation — drop-in, dependency-free.
// Usage: <div class="saltatory"></div> + <script src="/js/saltatory.js" defer></script>
(function () {
  if (window.__saltatoryLoaded) return;
  window.__saltatoryLoaded = true;

  const NS = "http://www.w3.org/2000/svg";

  const CSS = `
.saltatory{--sc-line:#888780;--sc-myelin:#F1EFE8;--sc-myelin-stroke:#B4B2A9;--sc-text:#5F5E5A;
  --sc-btn-border:#B4B2A9;margin:1.5rem 0;font-family:inherit}
@media (prefers-color-scheme:dark){.saltatory{--sc-line:#888780;--sc-myelin:#2C2C2A;
  --sc-myelin-stroke:#5F5E5A;--sc-text:#B4B2A9;--sc-btn-border:#5F5E5A}}
.saltatory svg{width:100%;height:auto;display:block}
.saltatory .sc-label{font-size:12px;fill:var(--sc-text);font-family:inherit}
.saltatory .sc-controls{display:flex;align-items:center;gap:12px;margin-top:.5rem;
  font-size:14px;color:var(--sc-text)}
.saltatory button{background:transparent;border:1px solid var(--sc-btn-border);color:inherit;
  border-radius:8px;width:36px;height:32px;cursor:pointer;font-size:14px}
.saltatory input[type=range]{flex:1}
.saltatory .sc-dot{width:10px;height:10px;border-radius:50%;display:inline-block}
`;

  function injectCSS() {
    const s = document.createElement("style");
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  const mk = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const C0 = hex("#5DCAA5"), S0 = hex("#9FE1CB"), C1 = hex("#EF9F27"), C2 = hex("#D85A30");
  function ramp(base, a) {
    const [A, B, t] = a < 0.5 ? [base, C1, a * 2] : [C1, C2, (a - 0.5) * 2];
    return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(",")})`;
  }
  function env(t, T) {
    const d = t - T;
    if (d < 0) return 0;
    if (d < 0.12) return d / 0.12;
    return Math.max(0, 1 - (d - 0.12) / 0.7);
  }

  function build(root) {
    const X = [140, 245, 350, 455, 560], Y = 115;
    const CYC = 4.6, SOMA = 0.9, HOP = 0.42;

    const svg = mk("svg", { viewBox: "0 0 680 230", role: "img",
      "aria-label": "Animated neuron: voltage builds in the soma, then jumps between nodes of Ranvier along a myelinated axon to the axon terminal." }, root);
    const line = (d) => mk("path", { d, fill: "none", stroke: "var(--sc-line)", "stroke-width": 3, "stroke-linecap": "round" }, svg);
    line(`M118 ${Y} L572 ${Y}`);

    const my = mk("g", {}, svg);
    for (let i = 0; i < X.length - 1; i++)
      mk("rect", { x: X[i] + 11, y: Y - 14, width: X[i + 1] - X[i] - 22, height: 28, rx: 14,
        fill: "var(--sc-myelin)", stroke: "var(--sc-myelin-stroke)", "stroke-width": 0.75 }, my);

    line(`M572 ${Y} Q600 ${Y} 618 80`);
    line(`M572 ${Y} L620 ${Y}`);
    line(`M572 ${Y} Q600 ${Y} 618 150`);

    const ag = mk("g", {}, svg), ng = mk("g", {}, svg), tg = mk("g", {}, svg), vg = mk("g", {}, svg);
    const arcs = [], nodes = [];
    for (let i = 0; i < X.length; i++) {
      const x0 = i === 0 ? 118 : X[i - 1], x1 = X[i], mx = (x0 + x1) / 2;
      const path = mk("path", { d: `M${x0} ${Y} Q${mx} ${Y - 70} ${x1} ${Y}`, fill: "none",
        stroke: "#EF9F27", "stroke-width": 1.5, "stroke-dasharray": "3 4", opacity: 0 }, ag);
      const dots = [0, 1, 2].map((k) => mk("circle", { r: 4 - k, fill: "#EF9F27", opacity: 0 }, ag));
      arcs.push({ x0, x1, mx, path, dots });
      const halo = mk("circle", { cx: x1, cy: Y, r: 6, fill: "#EF9F27", opacity: 0 }, ng);
      const c = mk("circle", { cx: x1, cy: Y, r: 6, fill: "#5DCAA5", stroke: "var(--sc-myelin-stroke)", "stroke-width": 0.5 }, ng);
      const t = mk("text", { x: x1, y: Y + 38, "text-anchor": "middle", class: "sc-label" }, ng);
      t.textContent = "-70";
      nodes.push({ halo, c, t });
    }

    const bulbs = [[622, 74], [628, 115], [622, 156]].map(([x, y]) => ({
      x, y,
      h: mk("circle", { cx: x, cy: y, r: 10, fill: "#EF9F27", opacity: 0 }, tg),
      c: mk("circle", { cx: x, cy: y, r: 9, fill: "#9FE1CB", stroke: "#0F6E56", "stroke-width": 1 }, tg),
    }));
    const ves = [];
    for (let i = 0; i < 9; i++)
      ves.push({ e: mk("circle", { r: 2.5, fill: "#D4537E", opacity: 0 }, vg),
        b: i % 3, ang: (Math.random() - 0.5) * 1.4, sp: 0.6 + Math.random() * 0.6 });

    const sh = mk("circle", { cx: 78, cy: Y, r: 46, fill: "#EF9F27", opacity: 0 }, svg);
    const soma = mk("circle", { cx: 78, cy: Y, r: 40, fill: "#9FE1CB", stroke: "#0F6E56", "stroke-width": 1 }, svg);

    const label = (x, y, txt) => { const e = mk("text", { x, y, "text-anchor": "middle", class: "sc-label" }, svg); e.textContent = txt; return e; };
    label(78, 186, "Soma");
    label(350, 186, "Myelin (insulated, no channels)");
    label(625, 186, "Terminal");
    const sv = label(78, 206, "-70 mV");

    const ctr = document.createElement("div");
    ctr.className = "sc-controls";
    ctr.innerHTML = `<button type="button" aria-label="Pause">❚❚</button>
      <span>Speed</span><input type="range" min="0.25" max="2" step="0.25" value="1" aria-label="Speed">
      <span class="sc-spd" style="min-width:36px">1×</span>
      <span class="sc-dot" style="background:#5DCAA5"></span>Resting
      <span class="sc-dot" style="background:#D85A30"></span>Firing`;
    root.appendChild(ctr);
    const btn = ctr.querySelector("button"), sp = ctr.querySelector("input"), spo = ctr.querySelector(".sc-spd");

    let time = 0, last = null, speed = 1, visible = true, rafId = null;
    let run = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function render() {
      const t = time;
      const sa = t < SOMA ? Math.pow(t / SOMA, 2) : env(t, SOMA - 0.12);
      soma.setAttribute("fill", ramp(S0, sa));
      soma.setAttribute("r", 40 + 4 * sa + (sa > 0.9 ? Math.sin(t * 60) * 0.8 : 0));
      sh.setAttribute("opacity", 0.25 * sa);
      sh.setAttribute("r", 44 + 14 * sa);
      sv.textContent = Math.round(-70 + 110 * sa) + " mV";

      for (let i = 0; i < X.length; i++) {
        const T = SOMA + i * HOP, a = env(t, T), n = nodes[i];
        const bob = a > 0 ? Math.sin((t - T) * 30) * 2 * a : 0;
        n.c.setAttribute("r", 6 + 7 * a);
        n.c.setAttribute("cy", Y - bob);
        n.c.setAttribute("fill", ramp(C0, a));
        n.halo.setAttribute("r", 6 + 20 * a);
        n.halo.setAttribute("opacity", 0.3 * a);
        n.t.textContent = Math.round(-70 + 110 * a);

        const A = arcs[i], s = T - HOP * 0.85, p = (t - s) / (HOP * 0.85);
        const on = p >= 0 && p <= 1.25;
        A.path.setAttribute("opacity", on ? 0.6 * (1 - Math.max(0, p - 1) * 4) : 0);
        A.dots.forEach((d, k) => {
          const raw = p - k * 0.08;
          if (!on || raw < 0 || p > 1.1) { d.setAttribute("opacity", 0); return; }
          const q = Math.min(1, raw);
          const bx = (1 - q) ** 2 * A.x0 + 2 * (1 - q) * q * A.mx + q * q * A.x1;
          const by = (1 - q) ** 2 * Y + 2 * (1 - q) * q * (Y - 70) + q * q * Y;
          d.setAttribute("cx", bx); d.setAttribute("cy", by); d.setAttribute("opacity", 1 - k * 0.3);
        });
      }

      const TT = SOMA + X.length * HOP - 0.1, ta = env(t, TT);
      bulbs.forEach((b) => {
        b.c.setAttribute("fill", ramp(S0, ta));
        b.c.setAttribute("r", 9 + 3 * ta);
        b.h.setAttribute("opacity", 0.3 * ta);
        b.h.setAttribute("r", 10 + 10 * ta);
      });
      ves.forEach((v) => {
        const d = (t - TT - 0.1) * v.sp, b = bulbs[v.b];
        if (d < 0 || d > 1) { v.e.setAttribute("opacity", 0); return; }
        v.e.setAttribute("cx", b.x + 8 + d * 30 * Math.cos(v.ang));
        v.e.setAttribute("cy", b.y + d * 30 * Math.sin(v.ang));
        v.e.setAttribute("opacity", 1 - d);
      });
    }

    function frame(ts) {
      if (last == null) last = ts;
      const dt = Math.min(0.1, (ts - last) / 1000);
      last = ts;
      time = (time + dt * speed) % CYC;
      render();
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
    sp.addEventListener("input", () => { speed = +sp.value; spo.textContent = speed + "×"; });
    if ("IntersectionObserver" in window)
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; sync(); }).observe(root);

    render();
    sync();
  }

  function init() {
    injectCSS();
    document.querySelectorAll(".saltatory").forEach(build);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
