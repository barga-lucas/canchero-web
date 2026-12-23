// Una parte por vez: términos, privacidad o tus datos. Sin JavaScript se leen las tres seguidas.
const caja = document.querySelector(".lg-cuerpo"), enlaces = [...document.querySelectorAll(".lg-ind a")], partes = enlaces.map((a) => document.querySelector(a.hash));
const ver = (id, bajar) => { const n = Math.max(0, partes.findIndex((p) => p.id === id)); partes.forEach((p, i) => (p.hidden = i !== n)); enlaces.forEach((a, i) => (i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); if (bajar) caja.scrollIntoView({ block: "start", behavior: "instant" }); };
caja.classList.add("una"); enlaces.forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); history.replaceState(null, "", a.hash); ver(a.hash.slice(1), caja.getBoundingClientRect().top < 0); }));
addEventListener("hashchange", () => ver(location.hash.slice(1), true)); ver(location.hash.slice(1), partes.some((p) => "#" + p.id === location.hash));
// Abrir o cerrar todas las cláusulas de una parte. Al imprimir salen todas abiertas.
for (const b of document.querySelectorAll(".lg-todo")) {
  const d = [...b.closest("section").querySelectorAll("details")], ver = () => (b.textContent = d.every((x) => x.open) ? "Cerrar todo" : "Abrir todo");
  b.hidden = false; b.addEventListener("click", () => { const si = !d.every((x) => x.open); d.forEach((x) => (x.open = si)); ver(); }); d.forEach((x) => x.addEventListener("toggle", ver));
}
addEventListener("beforeprint", () => document.querySelectorAll("details").forEach((x) => (x.open = true)));
