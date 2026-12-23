// Cierre de caja: al bajar pasa la noche. Cada movimiento cambia el número, y al final se cuenta y se apagan las luces.
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const el = (t, p = {}, ...h) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) k === "class" ? (e.className = v) : k.startsWith("on") ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); e.append(...h.filter(Boolean)); return e; };
const pesos = (n) => "$" + n.toLocaleString("es-AR"), calma = matchMedia("(prefers-reduced-motion:reduce)");
let M = null, quieto = calma.matches, pausa = false, paso = 0, acto = "", cerrada = false, contado = null;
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
const luces = () => M?.encender(cerrada && acto !== "noche" ? [] : acto === "noche" ? PASOS[paso].luces : [0, 1, 2], !(cerrada && acto !== "noche"));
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
const TOPE = 1e9, hay = () => contado ?? TOTAL, mal = () => (Number.isNaN(hay()) ? "Escribí cuánto contaste. Puede ser $0." : hay() > TOPE ? "Ese número es demasiado grande." : ""), dif = () => hay() - TOTAL;
const veredicto = () => mal() || (dif() === 0 ? "Está justo." : `${dif() < 0 ? "Faltan" : "Sobran"} ${pesos(Math.abs(dif()))}.`);
function cierre(enfoque) {
  const g = $("#cj"); g.classList.toggle("cerrada", cerrada);
  if (!cerrada) {
    const v = el("p", { class: "cj-v" + (dif() ? " mal" : ""), role: "status" }, veredicto());
    const i = el("input", { id: "contado", type: "text", inputmode: "numeric", autocomplete: "off", maxlength: "16", value: Number.isNaN(hay()) ? "" : hay().toLocaleString("es-AR"), onfocus: () => i.select(), oninput: () => { const resta = i.value.length - i.selectionEnd, n = i.value.replace(/,.*$/, "").replace(/\D/g, ""); contado = n ? +n : NaN; i.value = n ? contado.toLocaleString("es-AR") : ""; const x = Math.max(0, i.value.length - resta); i.setSelectionRange(x, x); v.textContent = veredicto(); v.classList.toggle("mal", dif() !== 0); } });
    g.replaceChildren(el("div", { class: "cj-a" }, el("p", {}, "Tendría que haber en efectivo"), el("b", { class: "cj-n" }, pesos(TOTAL)), el("dl", {}, ...[["Había al arrancar", pesos(20000)], ["Cobros en efectivo", "+" + pesos(88500)], ["Gastos en efectivo", "−" + pesos(9000)]].map(([a, b]) => el("div", {}, el("dt", {}, a), el("dd", {}, b))))),
      el("form", { class: "cj-b", onsubmit: (e) => { e.preventDefault(); if (mal()) return i.focus(); cerrada = true; luces(); cierre("#cj-t"); } }, el("label", { for: "contado" }, "Cuánto efectivo contaste"), el("div", { class: "cj-i" }, el("span", { "aria-hidden": "true" }, "$"), i), v, el("button", { class: "bt verde", type: "submit" }, "Cerrar la caja"), el("small", {}, "Caja de ejemplo")));
    $("#cj-baja").replaceChildren(el("p", { class: "baja" }, "Es el número que viste armarse. Probá poner de menos y después cerrá."));
  } else {
    g.replaceChildren(el("p", { class: "cj-f" + (dif() ? " mal" : ""), id: "cj-t", tabindex: "-1" }, veredicto()), el("h3", {}, "Quién hizo cada cosa"), el("ul", { class: "cj-q" }, ...[["20:55", "Ana", "Cobró $45.000 en efectivo"], ["21:20", "Ana", "Vendió 3 gaseosas"], ["21:55", "Ana", "Anotó una transferencia de $31.500"], ["22:30", "Ana", "Anotó $9.000 de hielo"], ["23:55", "Ana", "Cobró $31.500 en efectivo"], ["01:00", "Vos", `Cerraste con ${pesos(hay())}`]].map(([h, q, x]) => el("li", {}, el("span", {}, h), el("b", {}, q), el("span", {}, x)))));
    $("#cj-baja").replaceChildren(el("p", { class: "baja" }, dif() ? "Queda anotada la diferencia y quién cerró." : "Caja cerrada. Luces apagadas."), el("div", { class: "fila" }, el("button", { class: "bt borde", type: "button", onclick: () => { cerrada = false; luces(); cierre("#contado"); } }, "Abrir de nuevo")));
  }
  if (enfoque) { $(enfoque, g)?.focus({ preventScroll: true }); if (innerWidth < 1024) secCaja.scrollIntoView({ behavior: "instant", block: "start" }); }
}
cierre(); recorrer();
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("lista")));
if (document.readyState === "complete") montar(); else addEventListener("load", () => setTimeout(montar, 60));
