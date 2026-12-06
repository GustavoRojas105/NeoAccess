// Modo oscuro: se guarda en este navegador. Si nunca se ha elegido, sigue el modo del sistema (celular/PC).
// Se carga en <head> para aplicar el tema antes de pintar la página (sin parpadeo blanco).
(function () {
  const CLAVE = "neoaccess_tema";
  const sistemaOscuro = () => window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  const elegido = () => localStorage.getItem(CLAVE);
  const esOscuro = () => (elegido() ? elegido() === "oscuro" : sistemaOscuro());

  function aplicar() {
    const oscuro = esOscuro();
    document.documentElement.classList.toggle("dark", oscuro);
    document.documentElement.style.colorScheme = oscuro ? "dark" : "light";
    document.querySelectorAll(".btn-tema").forEach(b => {
      b.title = oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
      b.setAttribute("aria-label", b.title);
      b.innerHTML = oscuro ? ICONO_SOL : ICONO_LUNA;
    });
    if (window.Chart) {
      Chart.defaults.color = oscuro ? "#94a3b8" : "#64748b";
      Chart.defaults.borderColor = oscuro ? "rgba(148,163,184,0.15)" : "rgba(0,0,0,0.1)";
      Object.values(Chart.instances || {}).forEach(g => { try { g.update(); } catch (e) {} });
    }
  }

  const ICONO_LUNA = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  const ICONO_SOL = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';

  window.cambiarTema = function () {
    localStorage.setItem(CLAVE, esOscuro() ? "claro" : "oscuro");
    aplicar();
  };

  aplicar();
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (!elegido()) aplicar(); });

  // Botón junto a cada "Cerrar sesión" de los encabezados (no en la barra lateral) y, en el login, arriba a la derecha
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("header .btn-logout-action").forEach(salir => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn-tema p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition shrink-0";
      b.onclick = window.cambiarTema;
      salir.before(b);
    });
    if (document.body.dataset.tema === "login") {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn-tema fixed top-3 right-3 p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 transition";
      b.onclick = window.cambiarTema;
      document.body.appendChild(b);
    }
    aplicar();
  });
})();
