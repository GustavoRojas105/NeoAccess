// Mi correo: el alumno, docente o personal agrega (o cambia) su correo institucional desde su portal.
// Se confirma con un código de 6 dígitos que llega a ese correo. Sirve para recuperar la contraseña.
(function () {
  const VISTAS = ["portal-teacher-view", "portal-student-view", "portal-cleaning-view"];

  function tarjeta(vista) {
    let t = vista.querySelector(".mi-correo-card");
    if (!t) {
      const cont = vista.querySelector(":scope > div");   // contenedor del contenido (después del header)
      if (!cont) return null;
      t = document.createElement("div");
      t.className = "mi-correo-card bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-sm";
      cont.prepend(t);
    }
    return t;
  }

  function pintar(t, datos, paso) {
    const correo = datos.correo;
    if (paso === "codigo") {
      t.innerHTML = `
        <p class="font-semibold text-slate-900 mb-1">Revisa tu correo</p>
        <p class="text-xs text-slate-500 mb-3">Te mandamos un código de 6 dígitos a <b>${esc(datos.pendiente)}</b> (revisa también spam).</p>
        <form class="flex flex-col sm:flex-row gap-2">
          <input name="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="\\d{6}" required
            placeholder="000000" class="flex-1 min-w-0 p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono tracking-widest text-center">
          <button class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg">Confirmar</button>
          <button type="button" data-cancelar class="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">Cancelar</button>
        </form>`;
      t.querySelector("[data-cancelar]").onclick = () => pintar(t, { correo }, "ver");
      t.querySelector("form").onsubmit = async (e) => {
        e.preventDefault();
        try {
          const r = await apiFetch("/api/perfil/correo/verificar", { method: "POST", body: { codigo: e.target.codigo.value.trim() } });
          showAlert(r.message, { type: "success" });
          pintar(t, { correo: r.correo }, "ver");
        } catch (err) { showAlert(err.message, { type: "error" }); }
      };
      t.querySelector("input").focus();
      return;
    }
    if (paso === "editar" || !correo) {
      t.innerHTML = `
        <p class="font-semibold text-slate-900 mb-1 flex items-center gap-2"><i data-lucide="mail" class="w-4 h-4"></i>${correo ? "Cambiar mi correo" : "Agrega tu correo institucional"}</p>
        <p class="text-xs text-slate-500 mb-3">${correo ? `Actual: <b>${esc(correo)}</b>.` : "Aún no tienes correo registrado."} Con él puedes recuperar tu contraseña si la olvidas.</p>
        <form class="flex flex-col sm:flex-row gap-2">
          <input name="correo" type="email" required maxlength="120" placeholder="nombre@itsoeh.edu.mx"
            pattern="[A-Za-z0-9._%+\\-]+@itsoeh\\.edu\\.mx" title="Debe terminar en @itsoeh.edu.mx"
            class="flex-1 min-w-0 p-2 bg-slate-50 border border-slate-300 rounded-lg lowercase">
          <button class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg whitespace-nowrap">Enviar código</button>
          ${correo ? '<button type="button" data-cancelar class="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">Cancelar</button>' : ""}
        </form>`;
      const c = t.querySelector("[data-cancelar]");
      if (c) c.onclick = () => pintar(t, { correo }, "ver");
      t.querySelector("form").onsubmit = async (e) => {
        e.preventDefault();
        const boton = e.target.querySelector("button");
        boton.disabled = true;
        try {
          const r = await apiFetch("/api/perfil/correo", { method: "POST", body: { correo: e.target.correo.value.trim().toLowerCase() } });
          pintar(t, { correo, pendiente: r.correo }, "codigo");
          if (/SMTP/.test(r.message || "")) showAlert(r.message, { type: "warning" });   // modo pruebas (sin correo)
        } catch (err) {
          showAlert(err.message, { type: "error" });
          boton.disabled = false;
        }
      };
    } else {
      t.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="flex items-center gap-2 text-slate-700 min-w-0"><i data-lucide="mail-check" class="w-4 h-4 text-emerald-600 shrink-0"></i>
            <span class="truncate">Mi correo: <b class="text-slate-900">${esc(correo)}</b></span></p>
          <button data-cambiar class="text-xs font-semibold text-slate-600 hover:text-slate-900 underline">Cambiar</button>
        </div>`;
      t.querySelector("[data-cambiar]").onclick = () => pintar(t, { correo }, "editar");
    }
    if (window.lucide) lucide.createIcons();
  }

  async function cargar(vista) {
    const t = tarjeta(vista);
    if (!t) return;
    try {
      const datos = await apiFetch("/api/perfil/correo");
      pintar(t, datos, datos.pendiente ? "codigo" : "ver");
    } catch (err) {
      t.remove();
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    VISTAS.forEach(id => {
      const vista = document.getElementById(id);
      if (!vista) return;
      let cargada = false;
      const revisar = () => {
        if (!cargada && !vista.classList.contains("hidden")) { cargada = true; cargar(vista); }
      };
      new MutationObserver(revisar).observe(vista, { attributes: true, attributeFilter: ["class"] });
      revisar();
    });
  });
})();
