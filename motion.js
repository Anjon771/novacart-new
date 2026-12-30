// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Always left: up, left, down, left
  const P = [[520, 470], [520, 140], [92, 140], [92, 500], [470, 500]], L = [330, 428, 360, 378], tins = [...$("tn").children];
  function scene(p) {
    const t = part(p, 0.05, 0.9) * 1496; let s = t, i = 0; while (i < 3 && s > L[i]) { s -= L[i]; i++; } const k = Math.min(1, s / L[i]), x = P[i][0] + (P[i + 1][0] - P[i][0]) * k, y = P[i][1] + (P[i + 1][1] - P[i][1]) * k, turn = Math.min(1, s / 70), a = i ? -90 * (i - 1) - 90 * turn : 0;
    $("ca").setAttribute("transform", `translate(${x} ${y}) rotate(${a + (p > 0.05 && p < 0.9 ? Math.sin(p * 260) * 3 : 0)}) scale(.92)`); $("rt").setAttribute("d", "M520 470" + P.slice(1, i + 1).map((q) => `L${q[0]} ${q[1]}`).join("") + `L${x} ${y}`);
    const h = part(p, 0.44, 0.56); tins.forEach((e, j) => { const c = j % 3, r = Math.floor(j / 3), an = j * 0.75 + 0.2; e.setAttribute("transform", `translate(${52 + c * 38 + Math.cos(an) * h * (90 + j * 14)} ${72 + r * 38 + Math.abs(Math.sin(an)) * h * (150 + j * 30)}) scale(${1 + Math.sin(h * 3.14) * 0.3})`); });
    [...$("in").children].forEach((e, j) => (e.style.opacity = t > [260, 480, 760, 860, 1200][j] ? 1 : 0)); const c = part(p, 0.74, 0.9); $("kt").style.opacity = c > 0 ? 1 : 0; $("kt").setAttribute("transform", `translate(${92 + c * 220} ${620 - part(p, 0.74, 0.79) * 80}) rotate(${90 + Math.sin(p * 80) * 6}) scale(.9)`);
    $("st").textContent = p < 0.5 ? "squeak" : p < 0.62 ? "oh no" : p < 0.8 ? "squeak" : "miaow"; $("sq").setAttribute("transform", `translate(${p < 0.8 ? 300 : 306} ${p < 0.8 ? 250 : 420})`); $("sq").style.opacity = p > 0.08 ? 1 : 0;
  }
  const AT = [0, 0.27, 0.52, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
