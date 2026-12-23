// Marca en el índice la parte que se está leyendo.
const partes = [...document.querySelectorAll(".lg-ind a")].map((a) => [a, document.querySelector(a.hash)]);
const marcar = () => { let q = partes[0][0]; for (const [a, s] of partes) if (s.getBoundingClientRect().top < innerHeight * .4) q = a; if (scrollY + innerHeight > document.documentElement.scrollHeight - 80) q = partes.at(-1)[0]; for (const [a] of partes) a === q ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); };
let pedido = 0; addEventListener("scroll", () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; marcar(); }); }, { passive: true }); addEventListener("resize", marcar); marcar();
// Abrir o cerrar todas las cláusulas de una parte. Al imprimir salen todas abiertas.
for (const b of document.querySelectorAll(".lg-todo")) {
  const d = [...b.closest("section").querySelectorAll("details")], ver = () => (b.textContent = d.every((x) => x.open) ? "Cerrar todo" : "Abrir todo");
  b.hidden = false; b.addEventListener("click", () => { const si = !d.every((x) => x.open); d.forEach((x) => (x.open = si)); ver(); }); d.forEach((x) => x.addEventListener("toggle", ver));
}
addEventListener("beforeprint", () => document.querySelectorAll("details").forEach((x) => (x.open = true)));
