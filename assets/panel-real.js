// Las piezas del panel, iguales a las del sistema: la usan la portada y la página de cierre de caja.
export const el = (t, p = {}, ...h) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) k === "class" ? (e.className = v) : k.startsWith("on") ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); e.append(...h.flat().filter((x) => x != null && x !== false && x !== "")); return e; };
export const pesos = (n) => "$" + n.toLocaleString("es-AR"), conSigno = (n) => (n < 0 ? "−" : "") + pesos(Math.abs(n));
const _d = new Date(), _dia = new Intl.DateTimeFormat("es-AR", { weekday: "long" }).format(_d);
export const HOY = `${_dia} ${_d.getDate()}/${_d.getMonth() + 1}`;
const D = {
  mover: ['24', '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>'], cerrar: ['24', '<path d="M6 6l12 12M18 6 6 18"/>'], listo: ['24', '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'], alerta: ['24', '<path d="M12 4 3 20h18zM12 10v4M12 17v.1"/>'], compartir: ['24', '<path d="M12 15V4M8 7l4-4 4 4M5 12v8h14v-8"/>'],
  grande: ['48', '<path class="t" d="M14 23h20v12H14z"/><path d="M20.5 4h7v5c0 4 6.500 5.500 6.500 12v18a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V21c0-6.500 6.500-8 6.500-12zM20.5 8.500h7M14 23h20M14 35h20"/>'], lata: ['48', '<path class="t" d="M14 17h20v16H14z"/><path d="M17 6h14l3 5v26l-3 5H17l-3-5V11zM14 11h20M14 37h20M14 17h20M14 33h20M22 6c0-1.500 4-1.500 4 0"/>'], botella: ['48', '<path class="t" d="M16.500 25h15v15a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3z"/><path d="M20.500 5h7v5.500c0 3.500 4 5 4 10V40a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V20.500c0-5 4-6.500 4-10zM20.500 10h7M16.500 25h15M16.500 33h15"/>'] };
export const ico = (n, t = 18) => { const s = el("span", { class: "rp-i", "aria-hidden": "true" }), [v, d] = D[n]; s.innerHTML = `<svg viewBox="0 0 ${v} ${v}" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">${d}</svg>`; return s; };
const TOPE = 1e9, dato = (a, b) => el("div", {}, el("dt", {}, a), el("dd", {}, b));
export const diferencia = (d) => (d === 0 ? "Justo" : d < 0 ? `Faltan ${pesos(-d)}` : `Sobran ${pesos(d)}`);

/** Caja abierta: lo que tendría que haber y lo que se contó. `v` guarda { contado, dejado, nota } mientras se escribe. */
export function cajaAbierta({ inicial, cobros, gastos, v, desde, cerrar }) {
  const debe = inicial + cobros - gastos; v.contado ??= debe; v.nota ??= "";
  const mal = () => (Number.isNaN(v.contado) ? "Escribí cuánto contaste. Puede ser $0." : v.contado > TOPE ? "Ese número es demasiado grande." : v.dejado != null && v.dejado > v.contado ? "No podés dejar más de lo que contaste." : "");
  const dif = el("p", { class: "rp-dif", role: "status" }), decir = () => { const m = mal(); dif.textContent = m || diferencia(v.contado - debe); dif.classList.toggle("mal", !!m || v.contado !== debe); };
  const plata = (clave, attrs) => { const i = el("input", { type: "text", inputmode: "numeric", autocomplete: "off", maxlength: "16", ...attrs, value: v[clave] == null || Number.isNaN(v[clave]) ? "" : v[clave].toLocaleString("es-AR"), onfocus: () => i.select(), oninput: () => { const resta = i.value.length - i.selectionEnd, n = i.value.replace(/,.*$/, "").replace(/\D/g, ""); v[clave] = n ? +n : clave === "contado" ? NaN : null; i.value = n ? v[clave].toLocaleString("es-AR") : ""; const x = Math.max(0, i.value.length - resta); i.setSelectionRange(x, x); decir(); } }); return i; };
  const contado = plata("contado", { id: "contado" }); decir();
  return [el("section", { class: "rp-debe" }, el("p", {}, "Tendría que haber"), el("b", { class: "rp-n" }, conSigno(debe)), el("dl", {}, dato("Había al arrancar", pesos(inicial)), dato("Cobros en efectivo", "+" + pesos(cobros)), dato("Gastos en efectivo", "−" + pesos(gastos))), el("p", { class: "rp-pie" }, desde)),
    el("form", { class: "rp-cuenta", autocomplete: "off", onsubmit: (e) => { e.preventDefault(); if (mal()) return contado.focus(); cerrar(); } },
      el("label", {}, "Cuánto efectivo contaste", el("span", { class: "rp-campo" }, el("span", { "aria-hidden": "true" }, "$"), contado)), dif,
      el("details", { open: v.dejado != null || !!v.nota }, el("summary", {}, "Retiro o nota"), el("label", {}, "Cuánto dejás para la próxima", plata("dejado", { placeholder: "Vacío: queda todo" })), el("label", {}, "Nota", el("input", { maxlength: "120", autocomplete: "off", value: v.nota, oninput: (e) => (v.nota = e.target.value) }))),
      el("button", { class: "rp-bt lleno", type: "submit" }, "Cerrar la caja"), el("small", {}, "Caja de ejemplo"))];
}
/** El resumen que queda después de cerrar. */
export function cajaCerrada({ nombre, inicial, cobros, gastos, entro, v, quien, mejor, anular }) {
  const d = v.contado - (inicial + cobros - gastos), queda = v.dejado ?? v.contado, nota = v.nota.trim();
  const texto = `${nombre} · Caja del ${HOY}\nEntró en caja: ${conSigno(entro)}\nGastos: ${pesos(gastos)}\nQueda: ${conSigno(entro - gastos)}\nEfectivo contado: ${pesos(v.contado)} (${diferencia(d).toLowerCase()})${nota ? `\nNota: ${nota}` : ""}`;
  return [el("section", { class: "rp-debe rp-placa" }, el("h3", { id: "cj-t", tabindex: "-1" }, `Caja del ${HOY}`), el("p", {}, "Entró en caja"), el("b", { class: "rp-n" }, conSigno(entro)),
    el("dl", {}, dato("Gastos", pesos(gastos)), dato("Queda", conSigno(entro - gastos)), el("div", { class: d ? "mal" : "ok" }, el("dt", {}, "Efectivo contado"), el("dd", {}, pesos(v.contado), el("small", {}, ico(d ? "alerta" : "listo", 16), diferencia(d))))),
    el("p", { class: "rp-pie" }, `Cerró ${quien} a las 01:00. Quedaron ${pesos(queda)} para la próxima caja.${nota ? ` Nota: ${nota}` : ""}`)),
  mejor && el("p", { class: "rp-mejor" }, "Equipo del día", el("b", {}, mejor)),
  el("div", { class: "rp-acc" }, el("a", { class: "rp-bt", href: "https://wa.me/?text=" + encodeURIComponent(texto), target: "_blank", rel: "noopener" }, ico("compartir"), "Mandar como texto", el("span", { class: "sr" }, " por WhatsApp (se abre en otra pestaña)")), el("button", { class: "rp-anular", type: "button", onclick: anular }, "Me equivoqué: anular este cierre"))].filter(Boolean);
}
