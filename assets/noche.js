// Portada de Mi Canchero: el nombre que se escribe acá es el de toda la página. No se guarda ni se manda a ningún lado
// hasta que la persona toca WhatsApp.
import { ESCUDOS, RACHA } from "./escudos.js";
import { cajaAbierta, cajaCerrada, el, HOY, ico, pesos } from "./panel-real.js";
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const calma = matchMedia("(prefers-reduced-motion:reduce)"), celu = matchMedia("(max-width:760px)");
let quieto = calma.matches, pausa = false;
const HORAS = [20, 21, 22, 23], PRECIO = 45000, SENA = 13500, hh = (h) => `${h}:00`;
const E = { nombre: "", n: 3, encendido: false, cancha: 0, hora: null, paso: "elegir", reserva: null, moviendo: false, bar: [0, 0, 0], pidio: false, cobrado: null, resultado: null, confirmado: false, caja: {}, cerrada: false, pago: "sena", filtro: "", abierto: false, destino: null };
const llamado = () => E.nombre || "Tu complejo";
// Turnos de ejemplo. En todas las canchas queda algo libre.
const OCUPA = [
  { 20: ["La Banda del Barrio", "pagado"], 22: ["Deportivo Birra", "sena"] },
  { 20: ["Los de Siempre", "fijo"], 21: ["Sereno FC", "sena"] },
  { 20: ["Amigos del Laburo", "pagado"], 21: ["Ex Normal 2", "pagado"], 23: ["Facultad FC", "sena"] },
  { 21: ["Los del Fondo", "sena"], 22: ["Atlético Asado", "pagado"] },
  { 20: ["Juventud Unida", "sena"], 23: ["Tercer Tiempo", "pagado"] },
  { 20: ["Los Veteranos", "fijo"], 22: ["Los Cuervos", "sena"] }];
const libre = (c, h) => !OCUPA[c][h] && !(E.reserva && E.reserva.c === c && E.reserva.h === h);
// Lo que ya pagó el turno reservado al confirmarlo: la seña o todo.
const anticipo = () => (E.reserva?.todo ? PRECIO : SENA);

// ---------- la cancha de fondo ----------
let M = null;
let acto = "apertura", porVer = false, seVe = false, puesta = 0;
// Lo que se encendió queda encendido en todo el recorrido. Sólo se apaga al cerrar la caja; en la puesta en marcha las canchas que faltan quedan tenues.
function luces() {
  const todas = [...Array(E.n).keys()], noche = E.cerrada && acto === "caja";
  if (!E.encendido || noche) M?.encender([], false); else if (acto === "empezar") M?.encender([[], [], [0], todas][puesta], true, .6); else M?.encender(todas);
}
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
  let i = 0; while (i < tope.length - 1 && y > tope[i + 1] - a * .95) i++; const k = i ? Math.max(0, Math.min(1, (y - (tope[i] - a * .95)) / (a * .9))) : 0;
  M?.ver(VISTAS[Math.max(0, i - 1)][1], VISTAS[i][1], k);
  let q = 0; while (q < tope.length - 1 && y > tope[q + 1] - a * .5) q++; const ahora = VISTAS[q][0], cambio = ahora !== acto; acto = ahora; document.documentElement.dataset.acto = acto;
  if (cambio && acto === "bar" && !E.pidio) { E.pidio = true; if (!E.cobrado) { E.bar[0] = 2; agenda(); } } // al llegar al bar, piden las primeras dos gaseosas
  // mientras escribe, un corrimiento por el teclado no enciende: hace falta bajar de verdad
  if (acto !== "apertura" && !E.encendido && (!forma.contains(document.activeElement) || y > tope[1] - a * .15)) encender();
  // la puesta en marcha: datos, cartel, una cancha de prueba, todo prendido
  const av = Math.max(0, Math.min(.9999, (y - tope[6]) / (secPuesta.offsetHeight - a))) * 4, pu = Math.floor(av);
  PUESTA[pu].style.setProperty("--av", (av - pu).toFixed(3)); if (pu !== puesta || cambio) { puesta = pu; PUESTA.forEach((e, i) => { e.classList.toggle("esta", i === pu); e.classList.toggle("fue", i < pu); }); $("#bajar").classList.toggle("fin", pu === PUESTA.length - 1); luces(); }
  M?.detras(acto === "panel" || acto === "proyectos"); M?.andar(!document.hidden && !pausa);
}
addEventListener("pointerdown", () => M?.respiro(450), { passive: true }); for (const li of $$(".demos li")) li.addEventListener("pointerover", () => M?.respiro(550), { passive: true });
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
  const canchas = [...Array(E.n).keys()], cuales = (h) => canchas.filter((c) => libre(c, h));
  if (E.paso === "elegir") {
    // Igual que en la página del complejo: primero la hora, y cada luz es una cancha libre.
    cuerpo = el("div", { class: "tl-c" }, el("h3", {}, "¿A qué hora juegan?"), el("p", { class: "tl-d" }, `Hoy, ${HOY}. Cada luz es una cancha libre.`),
      el("div", { class: "tl-h" }, ...HORAS.map((h) => { const l = cuales(h); return el("button", { type: "button", "data-h": h, disabled: !l.length, "aria-pressed": String(E.hora === h), "aria-label": `${hh(h)}, ${l.length ? `${l.length} ${l.length === 1 ? "cancha libre" : "canchas libres"}` : "sin canchas libres"}`, onclick: () => { E.hora = h; telefono(`[data-h="${h}"]`); } }, el("b", {}, hh(h)), el("span", { class: "tl-luces" }, canchas.map((c) => el("i", { class: l.includes(c) ? "si" : null })))); })),
      E.hora ? el("div", { class: "tl-can", role: "group", "aria-label": `Canchas libres a las ${hh(E.hora)}` }, ...cuales(E.hora).map((c) => el("button", { type: "button", "data-c": c, onclick: () => { E.cancha = c; E.paso = "datos"; M?.enfocar(c); telefono("#tl-t"); } }, el("b", {}, `Cancha ${c + 1}`), el("span", {}, pesos(PRECIO))))) : el("p", { class: "tl-ay" }, "Elegí la hora y te mostramos las canchas libres."));
  } else if (E.paso === "datos") {
    const opcion = (k, a, b, c) => el("label", { class: "tl-op" }, el("input", { type: "radio", name: "pago", value: k, checked: E.pago === k, onchange: () => { E.pago = k; telefono(`[value="${k}"]`); } }), el("span", {}, el("b", {}, a), el("small", {}, c)), el("b", {}, b));
    cuerpo = el("div", { class: "tl-c tl-datos" }, el("button", { class: "tl-atras", type: "button", onclick: () => { E.paso = "elegir"; telefono(`[data-h="${E.hora}"]`); } }, "← Elegir otro turno"), el("h3", { id: "tl-t", tabindex: "-1" }, `Cancha ${E.cancha + 1}, ${hh(E.hora)}`), el("p", { class: "tl-d" }, `Hoy, ${HOY}. A nombre de Martín Sosa.`),
      el("fieldset", { class: "tl-pagos" }, el("legend", {}, "¿Cómo pagan?"), opcion("sena", "Pago yo la seña", pesos(SENA), `El resto (${pesos(PRECIO - SENA)}) en la cancha`), opcion("todo", "Pago todo ahora", pesos(PRECIO), "Llegan y juegan: no queda nada por pagar")),
      el("div", { class: "tl-pago" }, el("button", { class: "tl-bt", type: "button", onclick: pagar }, `Reservar · ${pesos(E.pago === "todo" ? PRECIO : SENA)}`), el("small", {}, "Es una prueba, no se cobra nada.")));
  } else if (E.paso === "pagando") cuerpo = el("div", { class: "tl-c tl-esp" }, el("i", { class: "gira", "aria-hidden": "true" }), el("p", { role: "status" }, "Confirmando el pago…"));
  else cuerpo = el("div", { class: "tl-c tl-ok" }, el("i", { class: "tilde", "aria-hidden": "true" }), el("h3", { tabindex: "-1", id: "tl-ok" }, "Turno confirmado"), el("dl", {}, ...[["Cancha", String(E.reserva.c + 1)], ["Hora", hh(E.reserva.h)], ["A nombre de", E.reserva.quien], E.reserva.todo ? ["Pagado", pesos(PRECIO)] : ["Seña pagada", pesos(SENA)], ...(E.reserva.todo ? [] : [[E.cobrado ? "Pagado en la cancha" : "Falta en la cancha", pesos(PRECIO - SENA)]]), ...(E.cobrado && delBar() ? [["Pagado en el bar", pesos(delBar())]] : [])].flatMap(([a, b]) => [el("dt", {}, a), el("dd", {}, b)])), el("button", { class: "tl-otra", type: "button", onclick: () => { otraNoche(); luces(); fin(); agenda(); telefono(".tl-h button:not(:disabled)"); } }, "Empezar de nuevo"));
  t.replaceChildren(cab, cuerpo); if (enfoque) $(enfoque, t)?.focus({ preventScroll: true });
}
let turnoPago = 0;
function pagar() {
  const c = E.cancha, h = E.hora, yo = ++turnoPago; if (!h || !libre(c, h)) return; E.paso = "pagando"; telefono();
  setTimeout(() => { if (yo !== turnoPago || E.paso !== "pagando") return; const todo = E.pago === "todo"; otraNoche(); E.hora = h; E.reserva = { c, h, quien: "Martín Sosa", todo }; E.paso = "listo"; luces(); telefono("#tl-ok"); fin(); agenda(true); }, quieto ? 200 : 1100);
}
function fin() { const si = E.paso === "listo"; $("#ju-fin").hidden = !si; $("#ju-baja").hidden = si; }

// ---------- la agenda del dueño ----------
// Misma grilla, mismos colores y mismos pasos que la agenda del panel.
const porCobrar = () => (E.cobrado ? 0 : PRECIO - anticipo() + delBar());
const CHIPS = [["", "Todo", () => true], ["libres", "Libres", (k) => k === "libre"], ["ocupados", "Reservados", (k) => k !== "libre"], ["cobrar", "Con saldo", (k) => k === "sena" || k === "fijo"]];
const estadoDe = (c, h) => { const R = E.reserva; return R && R.c === c && R.h === h ? (porCobrar() ? "sena" : "pagado") : OCUPA[c][h]?.[1] ?? "libre"; };
const cerrarTurno = () => { E.moviendo = E.abierto = false; E.destino = null; agenda(); $("[data-mia]")?.focus({ preventScroll: true }); };
function agenda(nueva) {
  const g = $("#agenda"), R = E.reserva; if (!R) { porVer = false; E.abierto = false; }
  const pasa = CHIPS.find(([k]) => k === E.filtro)[2];
  const celda = (c, h) => {
    const o = OCUPA[c][h], k = estadoDe(c, h), mia = R && R.c === c && R.h === h, fuera = !E.moviendo && !pasa(k) ? " fuera" : "", can = el("span", { class: "sr" }, `Cancha ${c + 1}, ${hh(h)}: `);
    if (mia) return el("button", { type: "button", class: `cel ${k} mia${nueva ? " entra" : ""}${E.abierto || E.moviendo ? " elegida" : ""}${fuera}`, "data-mia": true, "aria-expanded": String(E.abierto), onclick: () => { if (arrastro) return; if (E.moviendo) return cerrarTurno(); E.abierto = !E.abierto; agenda(); $(E.abierto ? "#rp-t" : "[data-mia]").focus({ preventScroll: true }); } }, can, el("b", {}, R.quien), el("span", {}, k === "pagado" ? "Pagado" : `Falta ${pesos(porCobrar())}`));
    if (o) return el("div", { class: `cel ${k}${fuera}` }, can, el("b", {}, o[0]), el("span", {}, { pagado: "Pagado", sena: `Falta ${pesos(PRECIO - SENA)}`, fijo: "Sin anotar" }[k]));
    const D = E.destino, ahi = D && D.c === c && D.h === h;
    return E.moviendo ? el("button", { type: "button", class: "cel libre va" + (ahi ? " elegida" : ""), "data-va": `${c}-${h}`, onclick: () => elegir(c, h) }, can, el("b", {}, "Libre"), el("span", {}, "Mover acá")) : el("div", { class: "cel libre" + fuera, "data-va": `${c}-${h}` }, can, el("b", {}, "Libre"), el("span", {}, pesos(PRECIO)));
  };
  // En el celular, de a tres canchas por fila: la noche entera entra en una pantalla.
  const todas = [...Array(E.n).keys()], tandas = celu.matches && E.n > 3 ? [todas.slice(0, 3), todas.slice(3)] : [todas];
  g.classList.toggle("moviendo", E.moviendo); g.classList.toggle("con-detalle", E.abierto || !!E.destino);
  const cuenta = (f) => todas.reduce((n, c) => n + HORAS.filter((h) => f(estadoDe(c, h))).length, 0);
  g.replaceChildren(...[el("div", { class: "ag-cab" }, el("div", {}, el("strong", {}, "Agenda"), el("span", {}, `Hoy, ${HOY}`)), el("small", {}, el("b", { "data-n": true }, llamado()), "Datos de ejemplo")),
    E.moviendo ? el("div", { class: "ag-mueve", role: "status" }, el("p", {}, el("b", {}, `Moviendo a ${R.quien}`), el("span", {}, `Cancha ${R.c + 1}, hoy ${hh(R.h)}. Elegí un horario libre.`)), el("button", { type: "button", class: "rp-bt", onclick: cerrarTurno }, "Cancelar"))
      : el("div", { class: "ag-chips", role: "group", "aria-label": "Filtrar por estado" }, CHIPS.map(([k, t, f]) => el("button", { type: "button", "data-f": k || "todo", "aria-pressed": String(E.filtro === k), onclick: () => { E.filtro = k; agenda(); $(`[data-f="${k || "todo"}"]`).focus({ preventScroll: true }); } }, t, el("b", {}, String(cuenta(f)))))),
    el("div", { class: "ag-cuerpo" }, el("div", { class: "ag-tandas" }, tandas.map((cs) => el("div", { class: "ag-g", style: `--n:${cs.length}` }, el("div", { class: "ag-f ag-t", "aria-hidden": "true" }, el("span"), ...cs.map((c) => el("span", {}, el("i", { class: "ag-mini" }), `Cancha ${c + 1}`))), ...HORAS.map((h) => el("div", { class: "ag-f", role: "group", "aria-label": hh(h) }, el("span", { class: "ag-h" + (h === 20 ? " ahora" : "") }, hh(h)), ...cs.map((c) => celda(c, h))))))),
      E.destino ? movida() : E.abierto && el("aside", { class: "rp-hoja", "aria-labelledby": "rp-t" }, ...cabeza(R, cerrarTurno), saldo(), !E.cobrado && porCobrar() > 0 && el("a", { class: "rp-bt lleno", href: "#bar" }, `Cobrar ${pesos(porCobrar())}`), !E.cobrado && el("button", { type: "button", class: "rp-bt", onclick: () => { E.abierto = false; E.moviendo = true; agenda(); $("[data-va]")?.focus({ preventScroll: true }); } }, ico("mover"), "Mover a otro horario"), cuentaDe(R)))].filter(Boolean));
  $("#pa-baja").replaceChildren(...(!R ? ["Las reservas de tu página caen acá solas. ", el("a", { href: "#jugador" }, "Reservá una y mirá.")] : [E.moviendo ? "Elegí un horario libre." : E.cobrado ? "Martín ya pagó todo." : R.movida ? `Movido: Cancha ${R.c + 1}, ${hh(R.h)}. Lo que pagó sigue ahí.` : `¿Llamó para cambiar? ${matchMedia("(pointer:fine)").matches ? "Arrastrá a Martín a otro horario, o tocalo." : "Tocá a Martín y movelo."}`]), R && !E.moviendo ? el("a", { href: "#bar", class: "sigue" }, "Seguir con la noche") : "");
  noche(); if (nueva) { porVer = true; if (seVe) requestAnimationFrame(revelar); }
}
// La ficha del turno, como se abre en el panel.
const cabeza = (T, cerrar) => [el("div", { class: "rp-cab" }, el("div", {}, el("p", {}, `Cancha ${T.c + 1} · Hoy, ${HOY} · ${hh(T.h)}`), el("h3", { id: cerrar ? "rp-t" : null, tabindex: "-1" }, T.quien)), cerrar && el("button", { type: "button", class: "rp-x", "aria-label": "Cerrar el detalle", onclick: cerrar }, ico("cerrar", 20))), el("p", { class: "rp-estado" + (porCobrar() ? "" : " ok") }, porCobrar() ? (E.reserva?.todo ? "Cancha pagada" : "Seña recibida") : "Pagado")];
const saldo = () => el("div", { class: "rp-saldo" + (porCobrar() ? "" : " ok") }, el("span", {}, "Falta cobrar"), el("b", {}, pesos(porCobrar())));
const cuentaDe = (T) => el("details", { class: "rp-ver" }, el("summary", {}, "Ver la cuenta"), el("dl", {}, ...[["Precio de la cancha", pesos(PRECIO)], [T.todo ? "Pagado online" : "Seña", pesos(T.todo ? PRECIO : SENA)], ...(E.cobrado ? [["Cobrado en la cancha", pesos(E.cobrado.monto)]] : []), ["Cómo entró", "Online"]].map(([a, b]) => el("div", {}, el("dt", {}, a), el("dd", {}, b)))));
// Último paso de mover: de dónde a dónde y qué pasa con la plata, igual que en el panel.
function movida() {
  const R = E.reserva, { c, h } = E.destino, no = () => { E.destino = null; agenda(); $("[data-va]")?.focus({ preventScroll: true }); };
  return el("aside", { class: "rp-hoja", "aria-labelledby": "rp-t" }, el("div", { class: "rp-cab" }, el("div", {}, el("p", {}, `Mover a ${R.quien}`), el("h3", { id: "rp-t", tabindex: "-1" }, `Cancha ${c + 1}, ${hh(h)}`)), el("button", { type: "button", class: "rp-x", "aria-label": "Elegir otro horario", onclick: no }, ico("cerrar", 20))), el("p", { class: "rp-antes" }, `Antes: Cancha ${R.c + 1}, hoy ${hh(R.h)}`),
    el("dl", {}, ...[["Precio", `${pesos(PRECIO)}, igual que antes`], ["Ya pagó", pesos(anticipo())]].map(([a, b]) => el("div", {}, el("dt", {}, a), el("dd", {}, b)))), el("div", { class: "rp-saldo" + (porCobrar() ? "" : " ok") }, el("span", {}, "Va a faltar cobrar"), el("b", {}, pesos(porCobrar()))),
    el("button", { type: "button", class: "rp-bt lleno", onclick: () => mover(c, h) }, "Mover el turno"), el("button", { type: "button", class: "rp-bt", onclick: no }, "Elegir otro horario"));
}
function elegir(c, h) { if (!E.reserva || !libre(c, h)) return cerrarTurno(); E.moviendo = true; E.abierto = false; E.destino = { c, h }; agenda(); $("#rp-t").focus({ preventScroll: true }); }
// El turno aparece recién cuando el dueño está mirando la agenda.
function revelar() { if (!porVer) return; porVer = false; $("[data-mia]")?.classList.add("ya"); }
new IntersectionObserver(([x]) => { seVe = x.isIntersecting; if (seVe) revelar(); }, { rootMargin: "0px 0px -35% 0px" }).observe($("#agenda"));
celu.addEventListener("change", () => agenda());
function mover(c, h) { if (!E.reserva || !libre(c, h)) return cerrarTurno(); E.reserva = { ...E.reserva, c, h, movida: true }; E.cancha = c; E.hora = h; M?.enfocar(c); telefono(); cerrarTurno(); }
let toma = null, arrastro = false;
$("#agenda").addEventListener("pointerdown", (e) => { const m = e.target.closest("[data-mia]"); if (m && !E.cobrado && e.button === 0 && e.pointerType !== "touch") toma = { m, x: e.clientX, y: e.clientY, id: e.pointerId }; });
addEventListener("pointermove", (e) => {
  if (!toma) return;
  if (!toma.f) { if (Math.hypot(e.clientX - toma.x, e.clientY - toma.y) < 7) return; const c = toma.m.getBoundingClientRect(); toma.dx = toma.x - c.left; toma.dy = toma.y - c.top; toma.f = toma.m.cloneNode(true); toma.f.className = toma.m.className + " fantasma"; toma.f.style.width = c.width + "px"; toma.f.setAttribute("aria-hidden", "true"); $(".panel").append(toma.f); toma.m.classList.add("ida"); $("#agenda").classList.add("moviendo"); document.body.classList.add("arrastra"); }
  toma.f.style.transform = `translate(${e.clientX - toma.dx}px,${e.clientY - toma.dy}px) rotate(-1.5deg)`; const s = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-va]"); if (s !== toma.s) { toma.s?.classList.remove("aca"); s?.classList.add("aca"); toma.s = s; }
});
const suelta = (va) => { if (!toma) return; const { f, s } = toma; toma = null; if (!f) return; f.remove(); document.body.classList.remove("arrastra"); arrastro = true; setTimeout(() => (arrastro = false)); va && s ? elegir(...s.dataset.va.split("-").map(Number)) : agenda(); };
addEventListener("pointerup", () => suelta(true)); addEventListener("pointercancel", () => suelta(false));
addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (toma) suelta(false); else if ((E.moviendo || E.abierto) && $("#agenda").contains(document.activeElement)) cerrarTurno(); });
document.addEventListener("dragstart", (e) => e.preventDefault());

// ---------- el bar: lo que piden va al turno y se cobra junto ----------
const BAR = [["Gaseosa 1,5 L", 4000, "grande"], ["Cerveza lata", 3000, "lata"], ["Agua 500 ml", 1500, "botella"]];
const turno = () => E.reserva ?? { c: 0, h: 21, quien: "Martín Sosa" }, dos = (h) => String(h % 24).padStart(2, "0");
const delBar = () => BAR.reduce((n, [, p], i) => n + p * E.bar[i], 0), falta = porCobrar;
// Otra noche empieza entera de cero: ni un cobro ni un resultado de la anterior.
function otraNoche() { vaConfirma++; turnoPago++; Object.assign(E, { reserva: null, paso: "elegir", hora: null, moviendo: false, bar: [0, 0, 0], pidio: false, cobrado: null, caja: {}, cerrada: false, reabierta: false, pago: "sena", filtro: "", abierto: false, destino: null, resultado: null, confirmado: false }); equipos(); }
// Quien llega al bar sin haber reservado cobra el turno de ejemplo: al cobrarlo entra también en la agenda, así las cuentas coinciden.
function cobrar(medio) { const monto = falta(); if (!E.reserva) { turnoPago++; const T = turno(); E.reserva = { ...T, ejemplo: true }; E.paso = "listo"; E.cancha = T.c; E.hora = T.h; M?.enfocar(T.c); fin(); } E.cobrado = { medio, monto }; E.moviendo = E.abierto = false; E.destino = null; tocoCaja(); $("#ba-ok").focus({ preventScroll: true }); }
function deshacer() { E.cobrado = null; if (E.reserva?.ejemplo) { E.reserva = null; E.paso = "elegir"; E.hora = null; fin(); } tocoCaja(); $("#ticket .rp-medios button")?.focus({ preventScroll: true }); }
function tocoCaja() { if (E.cerrada) E.reabierta = true; E.cerrada = false; luces(); agenda(); telefono(); }
let vaFalta = null;
// La agenda y la caja, que no están a la vista, se ponen al día cuando la persona deja de tocar.
let atraso = 0, sinBar = false; const alDia = () => { clearTimeout(atraso); atraso = setTimeout(() => { sinBar = true; agenda(); sinBar = false; }, 450); };
function bar(enfoque) {
  if (sinBar) return;
  const T = turno(), suma = (i, d) => { E.bar[i] += d; marcar(i); if (d < 0 && !E.bar[i]) $(`[data-mas="${i}"]`).focus({ preventScroll: true }); ticket(); alDia(); };
  $("#ba-hora").textContent = `${T.h}:50`; $("#eq-hora").textContent = `${dos(T.h + 1)}:00`;
  // A la izquierda, el mostrador; a la derecha, la ficha del turno con su cobro.
  // Al sumar cambian sólo la cantidad y el ticket, en el acto: el botón no se rehace, así ningún toque seguido se pierde.
  const cant = (i) => E.bar[i] > 0 && el("span", { class: "rp-cant" }, el("b", {}, `× ${E.bar[i]}`), !E.cobrado && el("button", { type: "button", "data-x": i, "aria-label": `Sacar ${BAR[i][0]}`, onclick: () => suma(i, -1) }, "−"));
  const marcar = (i) => { const p = $(`[data-mas="${i}"]`).parentNode, q = $(".rp-cant", p); $("[data-mas]", p).disabled = !!E.cobrado || E.bar[i] > 8; if (q && E.bar[i]) $("b", q).textContent = `× ${E.bar[i]}`; else { q?.remove(); const n = cant(i); if (n) p.append(n); } };
  $("#ba-cobro").replaceChildren(el("p", { class: "ba-f" }, E.cobrado ? "Lo que pidieron" : "Tocá lo que piden y queda anotado en el turno."), el("div", { class: "rp-mostrador" }, BAR.map(([n, p, d], i) => el("div", { class: "rp-prod" }, el("button", { type: "button", "data-mas": i, disabled: !!E.cobrado || E.bar[i] > 8, onclick: () => suma(i, 1) }, el("span", { class: "rp-dib" }, ico(d, 40)), el("b", {}, n), el("span", {}, pesos(p))), cant(i)))));
  ticket(enfoque);
}
function ticket(enfoque) {
  const T = turno(), f = falta(), cancha = E.cobrado ? 0 : PRECIO - anticipo(), num = saldo();
  $("#ticket").replaceChildren(...[E.cobrado && el("p", { class: "rp-ok", id: "ba-ok", tabindex: "-1", role: "status" }, ico("listo"), el("span", {}, el("b", {}, "Cobro anotado."), ` ${pesos(E.cobrado.monto)} en ${E.cobrado.medio.toLowerCase()}. El turno está pago.`)), ...cabeza(T), num,
    delBar() > 0 && !E.cobrado && el("dl", {}, el("div", {}, el("dt", {}, "Cancha"), el("dd", {}, pesos(cancha))), el("div", {}, el("dt", {}, "Productos"), el("dd", {}, pesos(delBar())))),
    f > 0 && el("div", { class: "rp-cobro" }, el("p", {}, "Cobrar todo ", el("b", {}, pesos(f))), el("div", { class: "rp-medios" }, ["Efectivo", "Transferencia", "Otro"].map((m, i) => el("button", { class: "rp-bt" + (i ? "" : " lleno"), type: "button", onclick: () => cobrar(m) }, m)))),
    !f && el("div", { class: "rp-medios dos" }, el("a", { class: "rp-bt lleno", href: "#equipos" }, "Ver quién ganó"), E.cobrado && el("button", { class: "rp-bt", type: "button", onclick: deshacer }, "Deshacer")), cuentaDe(T), el("small", { class: "rp-ej" }, "Cuenta de ejemplo")].filter(Boolean));
  if (enfoque) $(enfoque, $("#ticket"))?.focus({ preventScroll: true });
  if (E.cobrado && vaFalta !== null && vaFalta !== f) subir($("b", num), vaFalta, f, 500); vaFalta = f;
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
// Todo lo que entró en la noche, por cualquier medio: lo que muestra el panel al cerrar.
const entro = () => { let t = 0; for (let c = 0; c < E.n; c++) for (const h of HORAS) if (OCUPA[c][h]) t += PRECIO; return t + (E.reserva ? anticipo() + (E.cobrado?.monto ?? 0) : 0); };
const debe = () => { const T = turno(); return falta() ? el("p", { class: "cj-debe" }, `Queda un turno sin cobrar: ${T.quien}, ${pesos(falta())}. `, el("a", { href: "#bar" }, "Ir a cobrarlo")) : ""; };
let cajaDe = "";
function caja(enfoque) {
  const g = $("#cj"), cobros = efectivo(), base = { inicial: INICIAL, cobros, gastos: GASTOS, v: E.caja }; g.classList.toggle("cerrada", E.cerrada);
  // Si cambió lo que tendría que haber, el conteo empieza de nuevo.
  if (!E.cerrada) { const k = String(cobros); if (k !== cajaDe) { cajaDe = k; E.caja = base.v = {}; } }
  if (!E.cerrada) {
    g.replaceChildren(...cajaAbierta({ ...base, desde: `Sólo efectivo, desde hoy, ${HOY} a las 06:00.`, cerrar: () => { E.cerrada = true; E.reabierta = false; luces(); caja("#cj-t"); } }));
    $("#cj-baja").replaceChildren(el("p", { class: "baja" }, "Contás el efectivo y el sistema te dice si está justo. Probá cambiar el número."), E.reabierta ? el("p", { class: "cj-debe" }, "La caja se reabrió porque cambió un cobro. Volvé a contar el efectivo.") : "", debe());
  } else {
    const mejor = E.confirmado ? { A: UNO, B: OTRO }[E.resultado] : null;
    g.replaceChildren(...cajaCerrada({ ...base, nombre: llamado(), entro: entro(), quien: "Ana", mejor, anular: () => { E.cerrada = false; luces(); caja("#contado"); } }));
    $("#cj-baja").replaceChildren(el("p", { class: "baja" }, E.caja.contado !== INICIAL + cobros - GASTOS ? "Queda anotada la diferencia y quién cerró." : "Caja cerrada. Luces apagadas."), el("div", { class: "fila" }, el("a", { class: "bt lleno", href: "#empezar" }, "Al otro día")), debe());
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
