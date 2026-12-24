// Portada de Mi Canchero: el nombre que se escribe acá es el de toda la página. No se guarda ni se manda a ningún lado
// hasta que la persona toca WhatsApp.
import { ESCUDOS, RACHA } from "./escudos.js";
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const el = (t, p = {}, ...h) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) k === "class" ? (e.className = v) : k.startsWith("on") ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); e.append(...h.filter((x) => x != null && x !== false)); return e; };
const pesos = (n) => "$" + n.toLocaleString("es-AR"), calma = matchMedia("(prefers-reduced-motion:reduce)");
let quieto = calma.matches, pausa = false;
const HORAS = [20, 21, 22, 23], PRECIO = 45000, SENA = 13500, hh = (h) => `${h}:00`;
const E = { nombre: "", n: 3, encendido: false, cancha: 0, hora: null, paso: "elegir", reserva: null, moviendo: false, bar: [2, 0, 0], cobrado: null, resultado: null, confirmado: false, contado: null, cerrada: false };
const llamado = () => E.nombre || "Tu complejo";
const hoy = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "numeric" }).format(new Date()).replace(",", "");

// Turnos de ejemplo. En todas las canchas queda algo libre.
const OCUPA = [
  { 20: ["La Banda del Barrio", "pagado"], 22: ["Deportivo Birra", "sena"] },
  { 20: ["Los de Siempre", "fijo"], 21: ["Sereno FC", "sena"] },
  { 20: ["Amigos del Laburo", "pagado"], 21: ["Ex Normal 2", "pagado"], 23: ["Facultad FC", "sena"] },
  { 21: ["Los del Fondo", "sena"], 22: ["Atlético Asado", "pagado"] },
  { 20: ["Juventud Unida", "sena"], 23: ["Tercer Tiempo", "pagado"] },
  { 20: ["Los Veteranos", "fijo"], 22: ["Los Cuervos", "sena"] }];
const libre = (c, h) => !OCUPA[c][h] && !(E.reserva && E.reserva.c === c && E.reserva.h === h);
const entro = () => { let t = 0; for (let c = 0; c < E.n; c++) for (const h of HORAS) { const o = OCUPA[c][h]; if (o) t += o[1] === "pagado" ? PRECIO : o[1] === "sena" ? SENA : 0; } return t + (E.reserva ? SENA + (E.cobrado?.monto ?? 0) : 0); };

// ---------- la cancha de fondo ----------
let M = null;
const prendidas = () => { if (acto === "empezar") return [[], [], [0], [...Array(E.n).keys()]][puesta]; if (!E.encendido || (E.cerrada && acto === "caja")) return []; const t = [...Array(E.n).keys()]; return enJugador && !E.reserva ? t.filter((i) => i !== E.cancha) : t; };
let enJugador = false, acto = "apertura", porVer = false, seVe = false, puesta = 0;
const luces = () => { M?.encender(prendidas(), acto === "empezar" ? puesta > 0 : E.encendido && !(E.cerrada && acto === "caja")); };
const PUESTA = $$(".pasos li"), secPuesta = $("#empezar");
async function montar() {
  const cv = $("#cancha"); if (navigator.connection?.saveData) return;
  try {
    const { crear } = await import("./cancha.js"); await document.fonts.load("700 40px Sora");
    M = crear(cv, { quieto }); M.canchas(E.n); M.escribir(E.nombre); M.enfocar(E.cancha); luces(); recorrer(); document.documentElement.classList.add("viva");
    const mide = new ResizeObserver(() => M?.medir()); mide.observe(cv);
    cv.addEventListener("webglcontextlost", () => { M?.andar(false); M = null; mide.disconnect(); document.documentElement.classList.remove("viva"); $("#pausa").hidden = true; });
    $("#pausa").hidden = quieto;
    window.__mundo = M;
  } catch { /* sin 3D queda la foto */ }
}
// Al bajar, la cámara recorre el complejo: cada pantalla tiene su lugar.
const VISTAS = [["apertura", "todo"], ["jugador", "cancha"], ["panel", "agenda"], ["bar", "bar"], ["equipos", "tabla"], ["caja", "caja"], ["empezar", "puesta"], ["proyectos", "caja"], ["precio", "todo"], ["contacto", "final"]];
function recorrer() {
  const y = scrollY, a = innerHeight, tope = VISTAS.map(([id]) => { const s = $("#" + id); return s.getBoundingClientRect().top + y; });
  let i = 0; while (i < tope.length - 1 && y > tope[i + 1] - a * .95) i++; const k = i ? Math.max(0, Math.min(1, (y - (tope[i] - a * .95)) / (a * .75))) : 0;
  M?.ver(VISTAS[Math.max(0, i - 1)][1], VISTAS[i][1], k);
  let q = 0; while (q < tope.length - 1 && y > tope[q + 1] - a * .5) q++; const ahora = VISTAS[q][0], cambio = ahora !== acto; acto = ahora; document.documentElement.dataset.acto = acto;
  // mientras escribe, un corrimiento por el teclado no enciende: hace falta bajar de verdad
  if (acto !== "apertura" && !E.encendido && (!forma.contains(document.activeElement) || y > tope[1] - a * .15)) encender();
  // la puesta en marcha: datos, cartel, una cancha de prueba, todo prendido
  const av = Math.max(0, Math.min(.9999, (y - tope[6]) / (secPuesta.offsetHeight - a))) * 4, pu = Math.floor(av);
  PUESTA[pu].style.setProperty("--av", (av - pu).toFixed(3)); if (pu !== puesta || cambio) { puesta = pu; PUESTA.forEach((e, i) => { e.classList.toggle("esta", i === pu); e.classList.toggle("fue", i < pu); }); $("#bajar").classList.toggle("fin", pu === PUESTA.length - 1); if (acto === "empezar") luces(); }
  const ju = acto === "jugador"; if (cambio || ju !== enJugador) { enJugador = ju; luces(); }
  const tapada = (y > tope[2] && y < tope[3] - a); // detrás de la agenda no hace falta moverse
  M?.andar(!document.hidden && !pausa && !tapada);
}
let pedido = 0; addEventListener("scroll", () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; recorrer(); }); }, { passive: true });

document.addEventListener("visibilitychange", recorrer);
$("#pausa").addEventListener("click", (e) => { pausa = !pausa; const b = e.currentTarget; b.classList.toggle("quieta", pausa); b.setAttribute("aria-label", pausa ? "Reanudar la animación" : "Pausar la animación"); recorrer(); });
calma.addEventListener("change", () => { quieto = calma.matches; M?.calma(quieto); $("#pausa").hidden = quieto || !M; recorrer(); });

// ---------- apertura ----------
const forma = $("#complejo"), campo = $("#nombre");
$("#n" + E.n).checked = $("#m" + E.n).checked = true;
campo.addEventListener("input", () => { E.nombre = campo.value.trim().replace(/\s+/g, " "); M?.escribir(E.nombre); nombrar(); });
// Se elige arriba o en el precio: las dos listas y la escena van siempre juntas, y la pantalla no se corre de lugar.
function cambiarCanchas(n, donde) {
  const y = donde.getBoundingClientRect().top; otraNoche(); E.n = n; $("#n" + n).checked = $("#m" + n).checked = true; E.cancha = Math.min(E.cancha, E.n - 1); fin(); M?.canchas(E.n); M?.enfocar(E.cancha); luces(); telefono(); agenda(); nombrar();
  if (E.encendido) $("#listo-t").textContent = cartel();
  const d = donde.getBoundingClientRect().top - y; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: "instant" });
}
for (const id of ["#cuantas", "#cuantas2"]) $(id).addEventListener("change", (e) => cambiarCanchas(+e.target.value, e.currentTarget));
const cartel = () => `${llamado()}, ${E.n === 1 ? "una cancha" : E.n + " canchas"}. Son las ocho de la noche.`;
forma.addEventListener("submit", (e) => { e.preventDefault(); campo.blur(); encender(); $("#listo-t").focus({ preventScroll: true }); });
function encender() { E.encendido = true; if (!E.nombre) M?.escribir("Tu complejo"); luces(); document.documentElement.classList.add("prendido"); forma.hidden = true; $("#listo").hidden = false; $("#listo-t").textContent = cartel(); }
$("#cambiar").addEventListener("click", () => { E.encendido = false; if (!E.nombre) M?.escribir(""); luces(); document.documentElement.classList.remove("prendido"); $("#listo").hidden = true; forma.hidden = false; campo.focus(); campo.select(); });
// quien baja sin escribir nada igual lo ve prendido
new IntersectionObserver(([x]) => { if (x.isIntersecting && !E.encendido && !forma.contains(document.activeElement)) encender(); }, { rootMargin: "0px 0px -45% 0px" }).observe($("#jugador"));
function nombrar() {
  $("#ci-n").textContent = llamado(); $("#pr-b").textContent = `Pedir precio para ${E.n === 1 ? "1 cancha" : E.n + " canchas"}`; $$("[data-n]").forEach((x) => (x.textContent = llamado()));
  const m = `Hola, vi la página de Mi Canchero${E.nombre ? ` y armé ${E.nombre}` : ""}${E.nombre ? ` (${E.n === 1 ? "1 cancha" : E.n + " canchas"})` : ""}. Quiero ver cómo quedaría.`;
  const pr = `Hola, vi la página de Mi Canchero. Quiero saber el precio para ${E.nombre || "mi complejo"}, con ${E.n === 1 ? "1 cancha" : E.n + " canchas"}.`;
  $$("[data-wa]").forEach((a) => (a.href = "https://wa.me/5493413149689?text=" + encodeURIComponent(a.dataset.wa === "precio" ? pr : m)));
}

// ---------- el celular del jugador ----------
function telefono(enfoque) {
  const t = $("#tel"), sigla = llamado().split(" ").filter((p) => p.length > 2 || /^[A-ZÁÉÍÓÚ]/.test(p)).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "TC";
  const cab = el("div", { class: "tl-cab" }, el("i", { "aria-hidden": "true" }, sigla), el("b", { "data-n": true }, llamado()));
  let cuerpo;
  if (E.paso === "elegir") {
    cuerpo = el("div", { class: "tl-c" }, el("h3", {}, "Elegí tu turno"), el("p", { class: "tl-d" }, `Hoy, ${hoy}`),
      E.n > 1 && el("div", { class: "tl-can", role: "group", "aria-label": "Cancha", style: `--n:${Math.min(E.n, 3)}` }, ...Array.from({ length: E.n }, (_, i) => el("button", { type: "button", "aria-pressed": String(i === E.cancha), "data-c": i, onclick: () => { E.cancha = i; E.hora = E.hora && libre(i, E.hora) ? E.hora : null; M?.enfocar(i); luces(); telefono(`[data-c="${i}"]`); } }, `Cancha ${i + 1}`))),
      el("div", { class: "tl-h" }, ...HORAS.map((h) => { const l = libre(E.cancha, h); return el("button", { type: "button", "data-h": h, disabled: !l, "aria-pressed": String(E.hora === h), onclick: () => { E.hora = h; telefono(`[data-h="${h}"]`); } }, el("b", {}, hh(h)), el("small", {}, l ? pesos(PRECIO) : "Ocupado")); })),
      E.hora ? el("div", { class: "tl-pago" }, el("p", {}, el("span", {}, "Seña para confirmar"), el("b", {}, pesos(SENA))), el("button", { class: "tl-bt", type: "button", onclick: pagar }, "Simular el pago"), el("small", {}, "Es una prueba, no se cobra nada.")) : el("p", { class: "tl-ay" }, "La seña se paga acá mismo, con Mercado Pago."));
  } else if (E.paso === "pagando") cuerpo = el("div", { class: "tl-c tl-esp" }, el("i", { class: "gira", "aria-hidden": "true" }), el("p", { role: "status" }, "Confirmando el pago…"));
  else cuerpo = el("div", { class: "tl-c tl-ok" }, el("i", { class: "tilde", "aria-hidden": "true" }), el("h3", { tabindex: "-1", id: "tl-ok" }, "Turno confirmado"), el("dl", {}, ...[["Cancha", String(E.reserva.c + 1)], ["Hora", hh(E.reserva.h)], ["A nombre de", E.reserva.quien], ["Seña pagada", pesos(SENA)], ...(E.cobrado ? [["Pagado en la cancha", pesos(PRECIO - SENA)], ...(delBar() ? [["Pagado en el bar", pesos(delBar())]] : [])] : [["Falta en la cancha", pesos(PRECIO - SENA)]])].flatMap(([a, b]) => [el("dt", {}, a), el("dd", {}, b)])), el("button", { class: "tl-otra", type: "button", onclick: () => { otraNoche(); luces(); fin(); agenda(); telefono(".tl-h button:not(:disabled)"); } }, "Empezar de nuevo"));
  t.replaceChildren(cab, cuerpo); if (enfoque) $(enfoque, t)?.focus({ preventScroll: true });
}
let turnoPago = 0;
function pagar() {
  const c = E.cancha, h = E.hora, yo = ++turnoPago; if (!h || !libre(c, h)) return; E.paso = "pagando"; telefono();
  setTimeout(() => { if (yo !== turnoPago || E.paso !== "pagando") return; otraNoche(); E.hora = h; E.reserva = { c, h, quien: "Martín Sosa" }; E.paso = "listo"; luces(); telefono("#tl-ok"); fin(); agenda(true); }, quieto ? 200 : 1100);
}
function fin() { const si = E.paso === "listo"; $("#ju-fin").hidden = !si; $("#ju-baja").hidden = si; }

// ---------- la agenda del dueño ----------
const TXT = { pagado: () => "Pagado", sena: () => `Falta ${pesos(PRECIO - SENA)}`, fijo: () => "Turno fijo" };
let mostrado = null, conteo = 0, resto = 3600 - 60; const faltan = () => `${Math.floor(resto / 60)}:${String(resto % 60).padStart(2, "0")}`;
setInterval(() => { if (!seVe || quieto || pausa || document.hidden || resto < 1) return; resto--; const r = $("#reloj"); if (r) r.textContent = faltan(); }, 1000); // el reloj de la cancha, como en el panel
function agenda(nueva) {
  const g = $("#agenda"), R = E.reserva; conteo++; if (!R) porVer = false;
  const celda = (c, h) => {
    const o = OCUPA[c][h], mia = R && R.c === c && R.h === h, can = el("small", { class: "ag-can" }, `Cancha ${c + 1}`);
    if (mia && E.cobrado) return el("div", { class: "cel pagado mia-p" }, can, el("b", {}, R.quien), el("span", {}, "Pagado"));
    if (mia) return el("button", { type: "button", class: "cel sena mia" + (nueva ? " entra" : ""), "data-mia": true, "aria-pressed": String(E.moviendo), "aria-label": `${R.quien}, cancha ${c + 1}, ${hh(h)}. Falta ${pesos(PRECIO - SENA)}. Mover a otro horario`, onclick: () => { if (arrastro) return; E.moviendo = !E.moviendo; agenda(); $("[data-mia]").focus({ preventScroll: true }); } }, can, el("b", {}, R.quien), el("span", {}, TXT.sena()));
    if (o) return el("div", { class: "cel " + o[1] }, can, el("b", {}, o[0]), el("span", {}, TXT[o[1]]()));
    return E.moviendo ? el("button", { type: "button", class: "cel libre va", "aria-label": `Mover a cancha ${c + 1}, ${hh(h)}`, "data-va": `${c}-${h}`, onclick: () => mover(c, h) }, can, el("b", {}, "Mover acá"), el("span", {}, hh(h))) : el("div", { class: "cel libre", "data-va": `${c}-${h}` }, can, el("b", {}, "Libre"), el("span", {}, pesos(PRECIO)));
  };
  g.style.setProperty("--n", E.n); g.classList.toggle("moviendo", E.moviendo);
  const total = el("b", { class: "ag-n" }, pesos(mostrado ?? entro()));
  g.replaceChildren(el("div", { class: "ag-cab" }, el("div", {}, el("strong", { "data-n": true }, llamado()), el("span", {}, `Hoy, ${hoy}. Agenda de ejemplo`)), el("p", {}, el("span", {}, "Entró hoy"), total)),
    el("div", { class: "ag-g" }, el("div", { class: "ag-f ag-t", "aria-hidden": "true" }, el("span"), el("div", { class: "ag-cs" }, ...Array.from({ length: E.n }, (_, i) => el("span", {}, `Cancha ${i + 1}`)))), ...HORAS.map((h) => el("div", { class: "ag-f", role: "group", "aria-label": hh(h) }, el("span", { class: "ag-h" }, hh(h), h === 20 && el("small", {}, "quedan ", el("i", { id: "reloj" }, faltan()))), el("div", { class: "ag-cs" }, ...Array.from({ length: E.n }, (_, c) => celda(c, h)))))));
  $("#pa-baja").replaceChildren(...(!R ? ["Las reservas de tu página caen acá solas. ", el("a", { href: "#jugador" }, "Reservá una y mirá.")] : [E.moviendo ? "Elegí un horario libre." : E.cobrado ? "Martín ya pagó todo." : R.movida ? `Movido: Cancha ${R.c + 1}, ${hh(R.h)}. La seña sigue ahí.` : matchMedia("(pointer:fine)").matches ? "¿Llamó para cambiar? Arrastrá a Martín a otro horario." : "¿Llamó para cambiar? Tocá a Martín y elegí otro horario."]), R && !E.moviendo ? el("a", { href: "#bar", class: "sigue" }, "Seguir con la noche") : "");
  noche();
  if (nueva) { porVer = true; if (seVe) requestAnimationFrame(revelar); } else if (!porVer) { mostrado = entro(); total.textContent = pesos(mostrado); }
}
// El número sube recién cuando el dueño lo está mirando.
function revelar() { if (!porVer) return; porVer = false; $("[data-mia]")?.classList.add("ya"); const yo = ++conteo, de = mostrado ?? 0, a = entro(), t0 = performance.now(), dur = quieto ? 1 : 900; const p = (t) => { if (yo !== conteo) return; const k = Math.max(0, Math.min(1, (t - t0) / dur)); mostrado = Math.round(de + (a - de) * (1 - Math.pow(1 - k, 3))); const n = $(".ag-n"); if (n) n.textContent = pesos(mostrado); if (k < 1) requestAnimationFrame(p); }; requestAnimationFrame(p); }
new IntersectionObserver(([x]) => { seVe = x.isIntersecting; if (seVe) revelar(); }, { rootMargin: "0px 0px -35% 0px" }).observe($("#agenda"));
function mover(c, h) { if (!E.reserva || !libre(c, h)) return agenda(); E.reserva = { ...E.reserva, c, h, movida: true }; E.cancha = c; E.hora = h; E.moviendo = false; M?.enfocar(c); telefono(); agenda(); $("[data-mia]")?.focus({ preventScroll: true }); }
let toma = null, arrastro = false;
$("#agenda").addEventListener("pointerdown", (e) => { const m = e.target.closest("[data-mia]"); if (m && e.button === 0 && e.pointerType !== "touch") toma = { m, x: e.clientX, y: e.clientY, id: e.pointerId }; });
addEventListener("pointermove", (e) => {
  if (!toma) return;
  if (!toma.f) { if (Math.hypot(e.clientX - toma.x, e.clientY - toma.y) < 7) return; const c = toma.m.getBoundingClientRect(); toma.dx = toma.x - c.left; toma.dy = toma.y - c.top; toma.f = toma.m.cloneNode(true); toma.f.className = "cel sena mia fantasma"; toma.f.style.width = c.width + "px"; toma.f.setAttribute("aria-hidden", "true"); $(".panel").append(toma.f); toma.m.classList.add("ida"); $("#agenda").classList.add("moviendo"); document.body.classList.add("arrastra"); }
  toma.f.style.transform = `translate(${e.clientX - toma.dx}px,${e.clientY - toma.dy}px) rotate(-1.5deg)`; const s = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-va]"); if (s !== toma.s) { toma.s?.classList.remove("aca"); s?.classList.add("aca"); toma.s = s; }
});
const suelta = (va) => { if (!toma) return; const { f, s } = toma; toma = null; if (!f) return; f.remove(); document.body.classList.remove("arrastra"); arrastro = true; setTimeout(() => (arrastro = false)); va && s ? mover(...s.dataset.va.split("-").map(Number)) : agenda(); };
addEventListener("pointerup", () => suelta(true)); addEventListener("pointercancel", () => suelta(false));
addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (toma) suelta(false); else if (E.moviendo) { E.moviendo = false; agenda(); $("[data-mia]").focus({ preventScroll: true }); } });
document.addEventListener("dragstart", (e) => e.preventDefault());

// ---------- el bar: lo que piden va al turno y se cobra junto ----------
const BAR = [["Gaseosa", 4000], ["Cerveza", 3000], ["Agua", 1500]];
const turno = () => E.reserva ?? { c: 0, h: 21, quien: "Martín Sosa" }, dos = (h) => String(h % 24).padStart(2, "0");
const delBar = () => BAR.reduce((n, [, p], i) => n + p * E.bar[i], 0), falta = () => (E.cobrado ? 0 : PRECIO - SENA + delBar());
// Otra noche empieza entera de cero: ni un cobro ni un resultado de la anterior.
function otraNoche() { vaConfirma++; turnoPago++; Object.assign(E, { reserva: null, paso: "elegir", hora: null, moviendo: false, bar: [2, 0, 0], cobrado: null, contado: null, cerrada: false, reabierta: false, resultado: null, confirmado: false }); equipos(); }
// Quien llega al bar sin haber reservado cobra el turno de ejemplo: al cobrarlo entra también en la agenda, así las cuentas coinciden.
function cobrar(medio) { const monto = falta(); if (!E.reserva) { turnoPago++; const T = turno(); E.reserva = { ...T, ejemplo: true }; E.paso = "listo"; E.cancha = T.c; E.hora = T.h; M?.enfocar(T.c); fin(); } E.cobrado = { medio, monto }; E.moviendo = false; tocoCaja(); $("#ba-ok").focus({ preventScroll: true }); }
function deshacer() { E.cobrado = null; if (E.reserva?.ejemplo) { E.reserva = null; E.paso = "elegir"; E.hora = null; fin(); } tocoCaja(); $("#ba-cobro .bt").focus({ preventScroll: true }); }
function tocoCaja() { if (E.cerrada) E.reabierta = true; E.cerrada = false; luces(); agenda(); telefono(); }
let vaFalta = null;
function bar(enfoque) {
  const T = turno(), f = falta(), num = el("b", { class: "gigante" }, pesos(vaFalta ?? f));
  $("#ba-hora").textContent = `${T.h}:50`; $("#eq-hora").textContent = `${dos(T.h + 1)}:00`;
  $("#ba-cobro").replaceChildren(el("p", { class: "ba-f" }, "Falta cobrar"), num, E.cobrado
    ? el("div", { class: "ba-ok" }, el("p", { class: "baja", id: "ba-ok", tabindex: "-1" }, `Entraron ${pesos(E.cobrado.monto)} por ${E.cobrado.medio.toLowerCase()}. La cuenta quedó en cero.`), el("div", { class: "fila" }, el("a", { class: "bt lleno", href: "#equipos" }, "Ver quién ganó"), el("button", { class: "bt liso", type: "button", onclick: deshacer }, "Deshacer")))
    : el("div", { class: "fila" }, ...["Efectivo", "Transferencia"].map((m, i) => el("button", { class: "bt " + (i ? "borde" : "lleno"), type: "button", onclick: () => cobrar(m) }, i ? "Transferencia" : "Cobrar en efectivo"))));
  const ren = (a, b, c) => el("li", { class: c }, el("span", {}, a), el("b", {}, b));
  $("#ticket").replaceChildren(el("p", { class: "ti-q" }, el("strong", {}, T.quien), el("span", {}, `Cancha ${T.c + 1}, ${hh(T.h)}`)),
    el("ul", { class: "ti-l" }, ren("Cancha", pesos(PRECIO)), ren("Seña, ya pagada", "−" + pesos(SENA), "resta"), ...BAR.map(([n, p], i) => E.bar[i] > 0 && el("li", {}, el("span", {}, `${E.bar[i]} × ${n}`), el("b", {}, pesos(p * E.bar[i])), !E.cobrado && el("button", { type: "button", class: "ti-x", "aria-label": `Sacar ${n}`, "data-x": i, onclick: () => { E.bar[i]--; bar(E.bar[i] ? `[data-x="${i}"]` : `[data-mas="${i}"]`); caja(); } }, "−")))),
    E.cobrado ? el("p", { class: "ti-sello" }, "Pagado") : el("div", { class: "ti-mas" }, el("p", {}, "¿Piden algo más?"), el("div", {}, ...BAR.map(([n, p], i) => el("button", { type: "button", "data-mas": i, disabled: E.bar[i] > 8, onclick: () => { E.bar[i]++; bar(`[data-mas="${i}"]`); caja(); } }, el("b", {}, n), el("small", {}, pesos(p)))))),
    el("small", { class: "ti-e" }, "Cuenta de ejemplo"));
  if (enfoque) $(enfoque, $("#ticket"))?.focus({ preventScroll: true });
  if (vaFalta !== null && vaFalta !== f) subir(num, vaFalta, f, E.cobrado ? 700 : 280); vaFalta = f;
}
function subir(n, de, a, dur) { if (quieto) return void (n.textContent = pesos(a)); const t0 = performance.now(), p = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / dur)); n.textContent = pesos(Math.round((de + (a - de) * (1 - Math.pow(1 - k, 3))) / 100) * 100); if (k < 1 && n.isConnected) requestAnimationFrame(p); }; requestAnimationFrame(p); }

// ---------- los equipos: el puntaje se calcula igual que en el sistema ----------
const TABLA = [["La Banda del Barrio", 4, 0, 1, 1040], ["Los Pibes de Fisherton", 3, 0, 1, 1033], ["Deportivo Birra", 3, 0, 1, 1028], ["Ex Normal 2", 2, 1, 2, 998], ["Amigos del Laburo", 0, 2, 3, 959], ["Sereno FC", 0, 1, 4, 942]];
const UNO = "Deportivo Birra", OTRO = "La Banda del Barrio", svg = (h, c) => { const s = el("span", { class: c, "aria-hidden": "true" }); s.innerHTML = h; return s; };
function tabla() {
  const t = TABLA.map(([n, g, e, p, elo]) => ({ n, g, e, p, elo, antes: elo })); if (!E.confirmado) return t;
  const a = t.find((x) => x.n === UNO), b = t.find((x) => x.n === OTRO), pts = { A: 1, E: .5, B: 0 }[E.resultado], esp = 1 / (1 + 10 ** ((b.elo - a.elo) / 400));
  a.elo = Math.round(a.elo + 32 * (pts - esp)); b.elo = Math.round(b.elo + 32 * (esp - pts)); if (pts === 1) { a.g++; b.p++; } else if (pts) { a.e++; b.e++; } else { a.p++; b.g++; }
  return t.sort((x, y) => y.elo - x.elo);
}
let vaConfirma = 0;
function equipos(enfoque) {
  const g = $("#ranking"), viejo = new Map($$("[data-eq]", g).map((r) => [r.dataset.eq, r.getBoundingClientRect().top]));
  const t = tabla(), puesto = t.findIndex((x) => x.n === UNO) + 1;
  g.replaceChildren(el("table", {}, el("caption", {}, el("strong", { "data-n": true }, llamado()), el("span", {}, "Ranking de ejemplo")), el("thead", {}, el("tr", {}, ...[["", "Puesto"], ["Equipo"], ["G", "Ganados"], ["E", "Empatados"], ["P", "Perdidos"], ["Elo"]].map(([x, l]) => el("th", { scope: "col", "aria-label": l }, x)))),
    el("tbody", {}, ...t.map((x, i) => { const d = x.elo - x.antes; return el("tr", { "data-eq": x.n, class: x.n === UNO ? "uno" : x.n === OTRO ? "otro" : null }, el("td", { class: "rk-p" }, String(i + 1)), el("th", { scope: "row" }, el("div", {}, svg(ESCUDOS[x.n], "rk-e"), el("span", {}, x.n), x.n === UNO && E.confirmado && E.resultado === "A" ? svg(RACHA, "racha") : "")), el("td", {}, String(x.g)), el("td", {}, String(x.e)), el("td", {}, String(x.p)), el("td", { class: "rk-n" }, d ? el("small", { class: d > 0 ? "sube" : "baja-p" }, (d > 0 ? "+" : "−") + Math.abs(d)) : "", el("b", {}, String(x.elo)))); }))));
  if (!quieto) for (const r of $$("[data-eq]", g)) { const d = viejo.get(r.dataset.eq) - r.getBoundingClientRect().top; if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 750, easing: "cubic-bezier(.2,.9,.25,1)" }); }
  const c = $("#eq-elige"), R = E.resultado;
  c.replaceChildren(...(!R ? [el("p", {}, `${UNO} contra ${OTRO}. ¿Cómo terminó?`), el("div", { class: "fila" }, ...[["A", "Ganó Birra"], ["E", "Empate"], ["B", "Ganó La Banda"]].map(([k, x]) => el("button", { class: "bt " + (k === "A" ? "lleno" : "borde"), type: "button", onclick: () => { E.resultado = k; equipos("#eq-t"); const yo = ++vaConfirma; setTimeout(() => { if (yo !== vaConfirma) return; E.confirmado = true; equipos("#eq-t"); }, quieto ? 300 : 1300); } }, x)))]
    : [el("p", { id: "eq-t", tabindex: "-1", role: "status" }, !E.confirmado ? `Falta que ${OTRO} confirme…` : R === "E" ? `En el ejemplo, ${OTRO} confirmó el empate. Los dos cambiaron su Elo.` : R === "A" ? `En el ejemplo, ${OTRO} confirmó. ${UNO} pasó al puesto ${puesto} y ganó una insignia por tres victorias seguidas.` : `En el ejemplo, ${OTRO} confirmó y sigue en la punta.`), E.confirmado && el("div", { class: "fila" }, el("a", { class: "bt lleno", href: "#caja" }, "Cerrar la noche"), el("button", { class: "bt liso", type: "button", onclick: () => { vaConfirma++; E.resultado = null; E.confirmado = false; equipos("button"); } }, "Cambiar resultado"))]).filter(Boolean));
  if (enfoque && (c.contains(document.activeElement) || document.activeElement === document.body)) $(enfoque, c)?.focus({ preventScroll: true });
}

// ---------- la caja: al cerrarla se apagan las luces ----------
const INICIAL = 20000, GASTOS = 9000;
const efectivo = () => { let t = 0; for (let c = 0; c < E.n; c++) for (const h of HORAS) { const o = OCUPA[c][h]; if (o) t += o[1] === "sena" ? PRECIO - SENA : o[1] === "fijo" ? PRECIO : 0; } return t + (E.cobrado?.medio === "Efectivo" ? E.cobrado.monto : 0); };
const deberia = () => INICIAL + efectivo() - GASTOS, contado = () => E.contado ?? deberia(), dif = () => contado() - deberia();
const TOPE = 1e9, mal = () => (Number.isNaN(contado()) ? "Escribí cuánto contaste. Puede ser $0." : contado() > TOPE ? "Ese número es demasiado grande." : "");
const veredicto = () => mal() || (dif() === 0 ? "Está justo." : `${dif() < 0 ? "Faltan" : "Sobran"} ${pesos(Math.abs(dif()))}.`);
const debe = () => { const T = turno(); return falta() ? el("p", { class: "cj-debe" }, `Queda un turno sin cobrar: ${T.quien}, ${pesos(falta())}. `, el("a", { href: "#bar" }, "Ir a cobrarlo")) : ""; };
function caja(enfoque) {
  const g = $("#cj"), T = turno(); g.classList.toggle("cerrada", E.cerrada);
  if (!E.cerrada) {
    const v = el("p", { class: "cj-v" + (dif() ? " mal" : ""), role: "status" }, veredicto());
    const i = el("input", { id: "contado", type: "text", inputmode: "numeric", autocomplete: "off", maxlength: "16", value: Number.isNaN(contado()) ? "" : contado().toLocaleString("es-AR"), oninput: () => { const resta = i.value.length - i.selectionEnd, n = i.value.replace(/,.*$/, "").replace(/\D/g, ""); E.contado = n ? +n : NaN; i.value = n ? E.contado.toLocaleString("es-AR") : ""; const x = Math.max(0, i.value.length - resta); i.setSelectionRange(x, x); v.textContent = veredicto(); v.classList.toggle("mal", dif() !== 0); }, onfocus: () => i.select() });
    g.replaceChildren(el("div", { class: "cj-a" }, el("p", {}, "Tendría que haber en efectivo"), el("b", { class: "cj-n" }, pesos(deberia())), el("dl", {}, ...[["Había al arrancar", pesos(INICIAL)], ["Cobros en efectivo", "+" + pesos(efectivo())], ["Gastos en efectivo", "−" + pesos(GASTOS)]].map(([a, b]) => el("div", {}, el("dt", {}, a), el("dd", {}, b))))),
      el("form", { class: "cj-b", onsubmit: (e) => { e.preventDefault(); if (mal()) return i.focus(); E.cerrada = true; E.reabierta = false; luces(); caja("#cj-t"); } }, el("label", { for: "contado" }, "Cuánto efectivo contaste"), el("div", { class: "cj-i" }, el("span", { "aria-hidden": "true" }, "$"), i), v, el("button", { class: "bt verde", type: "submit" }, "Cerrar la caja"), el("small", {}, "Caja de ejemplo")));
    $("#cj-baja").replaceChildren(el("p", { class: "baja" }, "Contás el efectivo y el sistema te dice si está justo. Probá cambiar el número."), E.reabierta ? el("p", { class: "cj-debe" }, "La caja se reabrió porque cambió un cobro. Volvé a contar el efectivo.") : "", debe());
  } else {
    const hizo = [[`${T.h}:40`, "Ana", BAR.some((_, i) => E.bar[i]) ? "Anotó " + BAR.map(([n], i) => E.bar[i] && `${E.bar[i]} × ${n}`).filter(Boolean).join(", ") : null], [`${T.h}:50`, "Ana", E.cobrado && `Cobró ${pesos(E.cobrado.monto)} por ${E.cobrado.medio.toLowerCase()}`], ["01:00", "Vos", `Cerraste la caja con ${pesos(contado())}`]].filter((x) => x[2]);
    g.replaceChildren(el("p", { class: "cj-f", id: "cj-t", tabindex: "-1" }, veredicto()), el("h3", {}, "Quién hizo cada cosa"), el("ul", { class: "cj-q" }, ...hizo.map(([h, q, x]) => el("li", {}, el("span", {}, h), el("b", {}, q), el("span", {}, x)))), debe());
    $("#cj-baja").replaceChildren(el("p", { class: "baja" }, dif() ? "Queda anotada la diferencia y quién cerró." : "Caja cerrada. Luces apagadas."), el("div", { class: "fila" }, el("a", { class: "bt lleno", href: "#empezar" }, "Al otro día"), el("button", { class: "bt liso", type: "button", onclick: () => { E.cerrada = false; luces(); caja("#contado"); } }, "Abrir de nuevo")));
  }
  if (enfoque) $(enfoque, g)?.focus({ preventScroll: true });
}
const noche = () => { bar(); caja(); };

$$("[data-con-js]").forEach((x) => (x.hidden = false)); document.documentElement.classList.add("js");
$("#ju-baja").textContent = "Esto ve tu jugador en el celular. Elegí un horario.";
nombrar(); telefono(); agenda(); equipos(); recorrer();
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("lista")));
if (document.readyState === "complete") montar(); else addEventListener("load", () => setTimeout(montar, 60));

// ---- cuenta regresiva al 2 de enero de 2027 (hora de Argentina): al llegar a cero se va sola ----
{
  const fin = Date.parse("2027-01-02T00:00:00-03:00"), caja = $("#cuenta"), dos = (n) => String(n).padStart(2, "0"), pon = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
  const marca = () => { const f = Math.floor((fin - Date.now()) / 1000); if (f <= 0) { caja.remove(); clearInterval(cada); return; } pon("#cu-d", String(Math.floor(f / 86400))); pon("#cu-h", dos(Math.floor(f / 3600) % 24)); pon("#cu-m", dos(Math.floor(f / 60) % 60)); if (!quieto && !pausa) pon("#cu-s", dos(f % 60)); caja.classList.toggle("sin-seg", quieto); caja.hidden = false; };
  const cada = setInterval(() => { if (!document.hidden) marca(); }, 1000); marca();
}
