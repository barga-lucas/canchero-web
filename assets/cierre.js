// Cierre de caja: al bajar pasa la noche. Cada movimiento cambia el número, y al final se cuenta y se apagan las luces.
import { cajaAbierta, cajaCerrada, el, HOY, pesos } from "./panel-real.js";
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const calma = matchMedia("(prefers-reduced-motion:reduce)");
let M = null, quieto = calma.matches, pausa = false, paso = 0, acto = "", cerrada = false, conteo = {};
const PASOS = $$(".ca-paso").map((e) => ({ e, suma: +e.dataset.suma, vista: e.dataset.vista, cancha: +e.dataset.cancha, luces: [...e.dataset.luces].map(Number) }));
const hasta = (i) => PASOS.slice(0, i + 1).reduce((n, p) => n + p.suma, 0), TOTAL = hasta(PASOS.length - 1);
document.documentElement.classList.add("js");

// ---------- el número ----------
const num = $("#ca-n"), caja = $(".ca-total"); let visto = PASOS[0].suma, vuelta = 0;
function contar(a) {
  const de = visto, yo = ++vuelta, t0 = performance.now(); if (quieto || de === a) { visto = a; num.textContent = pesos(a); return; }
  const p = (t) => { if (yo !== vuelta) return; const k = Math.max(0, Math.min(1, (t - t0) / 850)); visto = Math.round((de + (a - de) * (1 - Math.pow(1 - k, 4))) / 100) * 100; num.textContent = pesos(visto); if (k < 1) requestAnimationFrame(p); }; requestAnimationFrame(p);
}
function ir(i) {
  if (i === paso) return; paso = i; const P = PASOS[i];
  PASOS.forEach((p, j) => { p.e.classList.toggle("esta", j === i); p.e.classList.toggle("fue", j < i); });
  $("#ca-rot").textContent = i ? "En la caja hay" : "Arrancás con"; caja.classList.toggle("resta", P.suma < 0); caja.classList.toggle("quieta", P.suma === 0); contar(hasta(i)); luces();
}

// ---------- la cancha ----------
// Las canchas que terminan quedan tenues, no a oscuras: todo se apaga recién al cerrar la caja.
const luces = () => { const no = cerrada && acto !== "noche"; M?.encender(no ? [] : acto === "noche" ? PASOS[paso].luces : [0, 1, 2], !no, no ? 0 : .6); };
const noche = $("#noche"), secCaja = $("#caja"), fin = $("#fin");
function recorrer() {
  const a = innerHeight, n = noche.getBoundingClientRect(), c = secCaja.getBoundingClientRect().top, f = fin.getBoundingClientRect().top;
  const antes = acto; acto = f < a * .5 ? "fin" : c < a * .5 ? "caja" : "noche"; document.documentElement.dataset.acto = acto; if (antes !== acto) luces();
  const x = Math.max(0, Math.min(PASOS.length - 1, -n.top / (n.height - a) * (PASOS.length - 1))), i = Math.min(PASOS.length - 2, Math.floor(x)), k = Math.max(0, Math.min(1, (x - i - .2) / .6));
  ir(Math.round(x));
  if (M) { M.enfocar(PASOS[Math.round(x)].cancha); c < a * .95 ? M.ver(PASOS.at(-1).vista, "caja", Math.min(1, (a * .95 - c) / (a * .75))) : M.ver(PASOS[i].vista, PASOS[i + 1].vista, k); M.andar(!document.hidden && !pausa); }
}
let pedido = 0; const pedir = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; recorrer(); }); };
// Seguro: en cualquier ventana, ningún texto toca el número. Primero se achica y, si no alcanza, se va la bajada.
const fijo = $(".ca-fijo"), cabe = () => { const y = caja.getBoundingClientRect().top - 12; return PASOS.every(({ e }) => e.offsetTop + e.offsetHeight <= y - fijo.getBoundingClientRect().top) && num.scrollWidth <= innerWidth - num.offsetLeft - caja.offsetLeft; };
function ajustar() { const h = document.documentElement; h.classList.remove("ajusta"); for (const corta of [false, true]) { h.classList.toggle("ajusta", corta); for (let f = 1; f >= .55; f -= .05) { fijo.style.setProperty("--f", f.toFixed(2)); if (cabe()) return; } } }
ajustar(); addEventListener("resize", ajustar); document.fonts.ready.then(ajustar);
addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir); document.addEventListener("visibilitychange", recorrer);
async function montar() {
  if (navigator.connection?.saveData) return;
  try {
    const { crear } = await import("./cancha.js"), cv = $("#cancha"); await document.fonts.load("700 40px Sora");
    M = crear(cv, { quieto }); M.canchas(3); M.escribir("Tu complejo"); luces(); recorrer(); document.documentElement.classList.add("viva"); window.__mundo = M;
    const mide = new ResizeObserver(() => M?.medir()); mide.observe(cv); $("#pausa").hidden = quieto;
    cv.addEventListener("webglcontextlost", () => { M?.andar(false); M = null; mide.disconnect(); document.documentElement.classList.remove("viva"); $("#pausa").hidden = true; });
  } catch { /* sin 3D queda la foto */ }
}
$("#pausa").addEventListener("click", (e) => { pausa = !pausa; const b = e.currentTarget; b.classList.toggle("quieta", pausa); b.setAttribute("aria-label", pausa ? "Reanudar la animación" : "Pausar la animación"); recorrer(); });
calma.addEventListener("change", () => { quieto = calma.matches; M?.calma(quieto); $("#pausa").hidden = quieto || !M; recorrer(); });

// ---------- contar y cerrar ----------
const CAJA = { inicial: 20000, cobros: 88500, gastos: 9000 };
function cierre(enfoque) {
  const g = $("#cj"); g.classList.toggle("cerrada", cerrada);
  if (!cerrada) {
    g.replaceChildren(...cajaAbierta({ ...CAJA, v: conteo, desde: `Sólo efectivo, desde hoy, ${HOY} a las 06:00.`, cerrar: () => { cerrada = true; luces(); cierre("#cj-t"); } }));
    $("#cj-baja").replaceChildren(el("p", { class: "baja" }, "Es el número que viste armarse. Probá poner de menos y después cerrá."));
  } else {
    // Entró en caja suma todos los medios: el efectivo y la transferencia de Martín.
    g.replaceChildren(...cajaCerrada({ ...CAJA, nombre: "Tu complejo", entro: CAJA.cobros + 31500, v: conteo, quien: "Ana", anular: () => { cerrada = false; luces(); cierre("#contado"); } }));
    $("#cj-baja").replaceChildren(el("p", { class: "baja" }, conteo.contado !== TOTAL ? "Queda anotada la diferencia y quién cerró." : "Caja cerrada. Luces apagadas."));
  }
  if (enfoque) { $(enfoque, g)?.focus({ preventScroll: true }); if (innerWidth < 1024) secCaja.scrollIntoView({ behavior: "instant", block: "start" }); }
}
cierre(); recorrer();
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("lista")));
if (document.readyState === "complete") montar(); else addEventListener("load", () => setTimeout(montar, 60));
