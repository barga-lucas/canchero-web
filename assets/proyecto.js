// Un proyecto: el complejo se enciende con su cartel, su página pasa por el celular al bajar y al final el cartel queda libre para el tuyo.
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], H = document.documentElement, D = document.body.dataset, calma = matchMedia("(prefers-reduced-motion:reduce)");
const N = +D.canchas, TODAS = Array.from({ length: N }, (_, i) => i), VISTAS = ["cancha", "tabla", "bar", "cancha"], pasos = $$(".py-paso"), Y = pasos.map((e) => +e.dataset.y), viaje = $("#viaje"), fin = $("#fin"), foto = $("#pantalla img"), marco = $("#pantalla");
let M = null, quieto = calma.matches, pausa = false, paso = 0, cartel = "", prendido = false;
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (k) => k * k * (3 - 2 * k);
H.classList.add("js");
function poner(c) { if (!M || c === cartel) return; cartel = c; c === "suyo" ? M.escribir(D.cartel, D.tinta, D.luz) : M.escribir("Tu complejo"); }
function recorrer() {
  const a = innerHeight, v = viaje.getBoundingClientRect(), f = fin.getBoundingClientRect().top, x = lim(-v.top / Math.max(1, v.height - a)) * (pasos.length - 1), i = Math.min(pasos.length - 2, Math.floor(x)), k = suave(lim((x - i - .22) / .56)), q = Math.round(x);
  H.dataset.acto = f < a * .5 ? "cierre" : v.top < a * .5 ? "viaje" : "apertura";
  if (q !== paso) { paso = q; pasos.forEach((e, j) => { e.classList.toggle("esta", j === q); e.classList.toggle("fue", j < q); }); }
  const e = marco.clientWidth / 390, tope = Math.max(0, foto.clientHeight - marco.clientHeight); foto.style.transform = `translate3d(0,${-Math.min(tope, (Y[i] + (Y[i + 1] - Y[i]) * k) * e).toFixed(1)}px,0)`;
  if (!M) return;
  poner(f < a * .7 ? "tuyo" : "suyo"); if (prendido) M.encender(TODAS); M.enfocar(q % N);
  if (f < a) M.ver(VISTAS[pasos.length - 1], "todo", lim((a - f) / (a * .8))); else if (v.top > 0) M.ver("todo", VISTAS[0], lim((a - v.top) / (a * .9))); else M.ver(VISTAS[i], VISTAS[i + 1], k);
  M.andar(!document.hidden && !pausa);
}
let pedido = 0; const pedir = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; recorrer(); }); };
addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir); foto.addEventListener("load", pedir); document.addEventListener("visibilitychange", recorrer);
async function montar() {
  if (navigator.connection?.saveData) return;
  try {
    const { crear } = await import("./cancha.js"), cv = $("#cancha"); await document.fonts.load("700 40px Sora");
    M = crear(cv, { quieto, ...(D.pasto && { pasto: D.pasto.split(",") }) }); M.canchas(N); recorrer(); H.classList.add("viva"); window.__mundo = M;
    setTimeout(() => { prendido = true; recorrer(); }, quieto ? 0 : 900);
    const mide = new ResizeObserver(() => M?.medir()); mide.observe(cv); $("#pausa").hidden = quieto;
    cv.addEventListener("webglcontextlost", () => { M?.andar(false); M = null; mide.disconnect(); H.classList.remove("viva"); $("#pausa").hidden = true; });
  } catch { /* sin 3D queda la foto */ }
}
$("#pausa").addEventListener("click", (e) => { pausa = !pausa; const b = e.currentTarget; b.classList.toggle("quieta", pausa); b.setAttribute("aria-label", pausa ? "Reanudar la animación" : "Pausar la animación"); recorrer(); });
calma.addEventListener("change", () => { quieto = calma.matches; M?.calma(quieto); $("#pausa").hidden = quieto || !M; recorrer(); });
recorrer(); requestAnimationFrame(() => requestAnimationFrame(() => H.classList.add("lista")));
if (document.readyState === "complete") montar(); else addEventListener("load", () => setTimeout(montar, 60));
