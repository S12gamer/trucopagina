/**
 * teclado.js
 * ─────────────────────────────────────────────────────────
* Atajos y navegación sin mouse: paleta de comandos (Ctrl/⌘+K), saltos entre secciones con Alt+tecla,
 * flechas y números en las rejillas de competencias e indicadores, y foco visible en todo el formulario.
 * Depende de window.GF (puente al final de app.js).
 * ─────────────────────────────────────────────────────────
 */
const GF = window.GF;
if (!GF) {
  console.error("[teclado.js] No se encontró window.GF: app.js no terminó de cargar. Revisa la pestaña Red/Consola; casi siempre es un archivo que falta o no se subió (index.html, app.js, pwa.js, equipos.js, imagenes.js, editor-visual.js).");
} else (function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const EV = () => window.EditorVisual || {};
  const veAbierto = () => !!EV().activo;
  const modalAbierto = () => !!document.querySelector(".modal-overlay.active");
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform || "");
  const ALT = MAC ? "⌥" : "Alt";

  /* ─── utilidades ─── */
  let tToast = null;
  function toast(msg) {
    const t = $("kb_toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(tToast); tToast = setTimeout(() => t.classList.remove("show"), 1800);
  }
  const visible = el => !!el && el.getClientRects().length > 0;
  function ir(el, nombre) {
    if (!visible(el)) { toast("No disponible ahora: " + nombre); return false; }
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.focus({ preventScroll: true });
    toast("→ " + nombre);
    return true;
  }
  const clic = (el, nombre) => { if (!el || el.disabled) { toast("No disponible ahora: " + nombre); return; } el.click(); };

  /* ─── comandos ─── */
  const A = code => ({ alt: true, code });
  const cmds = [
    { g: "Ir a…", k: ALT + "+1", keys: [A("Digit1")], t: "Datos del alumno", run: () => ir($("nombre"), "Datos del alumno") },
    { g: "Ir a…", k: ALT + "+F", keys: [A("KeyF")], t: "Fecha de entrega", run: () => ir($("fecha"), "Fecha") },
    { g: "Ir a…", k: ALT + "+2", keys: [A("Digit2")], t: "Asignatura (materia)", run: () => ir($("asignatura_select"), "Asignatura") },
    { g: "Ir a…", k: ALT + "+3", keys: [A("Digit3")], t: "Competencia", run: () => {
        const b = document.querySelector("#comp_grid .comp-btn.active") || document.querySelector("#comp_grid .comp-btn");
        if (visible(b)) ir(b, "Competencia"); else ir($("comp_manual_num"), "Competencia"); } },
    { g: "Ir a…", k: ALT + "+4", keys: [A("Digit4")], t: "Indicadores alcanzados", run: () => ir(document.querySelector("#ind_grid .ind-btn"), "Indicadores") },
    { g: "Ir a…", k: ALT + "+5", keys: [A("Digit5")], t: "Evidencia de aprendizaje", run: () => ir($("evidencia"), "Evidencia") },
    { g: "Ir a…", k: ALT + "+6", keys: [A("Digit6")], t: "Texto adicional (activa y escribe)", run: () => {
        const c = $("insertar_texto_adicional");
        if (!c.checked) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); }
        document.querySelectorAll(".ql-toolbar button, .ql-toolbar .ql-picker-label").forEach(b => { b.tabIndex = 0; });
        setTimeout(() => { try { GF.getQuill().focus(); toast("→ Texto adicional (Esc para salir)"); } catch (e) {} }, 60); } },
    { g: "Ir a…", k: ALT + "+B", keys: [A("KeyB")], t: "Barra de formato del texto adicional", run: () => {
        const c = $("insertar_texto_adicional");
        if (!c.checked) { toast("Activa primero el texto adicional (" + ALT + "+6)"); return; }
        document.querySelectorAll(".ql-toolbar button, .ql-toolbar .ql-picker-label").forEach(b => { b.tabIndex = 0; });
        ir(document.querySelector(".ql-toolbar button"), "Barra de formato"); } },
    { g: "Ir a…", k: ALT + "+7", keys: [A("Digit7")], t: "Imágenes (Enter para elegir archivos)", run: () => ir($("im_drop"), "Imágenes") },
    { g: "Ir a…", k: ALT + "+8", keys: [A("Digit8")], t: "Equipo (activa el modo equipo)", run: () => {
        if (!document.body.classList.contains("tm-on")) { const b = document.querySelector('[data-m="equipo"]'); if (b) b.click(); }
        setTimeout(() => ir($("tm_select"), "Equipo"), 50); } },
    { g: "Ir a…", k: ALT + "+Q", keys: [A("KeyQ")], t: "Cambiar modo Individual ⇄ Equipo", run: () => {
        const eq = document.body.classList.contains("tm-on");
        const b = document.querySelector('[data-m="' + (eq ? "individual" : "equipo") + '"]');
        if (b) { b.click(); toast("Modo " + (eq ? "individual" : "equipo")); } } },
    { g: "Acciones", k: ALT + "+G  /  Ctrl+Enter", keys: [A("KeyG"), { ctrl: true, code: "Enter" }], t: "Generar documento Word (.docx)", run: () => clic($("generar_btn"), "Generar") },
    { g: "Acciones", k: ALT + "+P", keys: [A("KeyP")], t: "Exportar a PDF", run: () => clic($("pdf_btn"), "PDF") },
    { g: "Acciones", k: ALT + "+V", keys: [A("KeyV")], t: "Mostrar / ocultar vista previa", run: () => { try { GF.toggleVistaPrvia(); } catch (e) {} } },
    { g: "Acciones", k: ALT + "+R", keys: [A("KeyR")], t: "Actualizar vista previa", run: () => clic($("dv_refreshBtn"), "Actualizar") },
    { g: "Acciones", k: ALT + "+W", keys: [A("KeyW")], t: "Enfocar la vista previa (↑↓ para desplazar)", run: () => {
        if (!visible($("dv_viewport"))) { try { GF.toggleVistaPrvia(); } catch (e) {} setTimeout(() => ir($("dv_viewport"), "Vista previa"), 300); } else ir($("dv_viewport"), "Vista previa"); } },
    { g: "Acciones", k: ALT + "+N", keys: [A("KeyN")], t: "Nueva materia personalizada", run: () => { try { openMateriaModal(); } catch (e) {} } },
    { g: "Editor visual", k: ALT + "+E", keys: [A("KeyE")], t: "Abrir / cerrar el editor visual", both: true, run: () => { const E = EV(); if (!E.abrir) return; E.activo ? E.cerrar() : E.abrir(); } },
    { g: "Editor visual", k: "] / [", ve: true, plain: true, t: "Elemento siguiente / anterior (textos e imágenes)", run: () => EV().nav(1) },
    { g: "Editor visual", k: "Enter", ve: true, plain: true, t: "Editar el texto marcado (Enter guarda · Esc cancela)", run: () => EV().editar() },
    { g: "Editor visual", k: "↑ ↓", ve: true, info: true, t: "Con una imagen elegida: moverla entre párrafos · sin selección: desplazar" },
    { g: "Editor visual", k: "Supr", ve: true, info: true, t: "Quitar la imagen elegida" },
    { g: "Editor visual", k: "+  −  0", ve: true, plain: true, t: "Acercar · alejar · ajustar al ancho", run: () => EV().ajustar() },
    { g: "Editor visual", k: "Ctrl+Z / Ctrl+Y", ve: true, info: true, t: "Deshacer / rehacer" },
    { g: "Editor visual", k: "Esc", ve: true, info: true, t: "Soltar selección · si no hay nada, cerrar el editor" },
    { g: "Navegación", k: "Tab / Shift+Tab", form: true, info: true, t: "Campo siguiente / anterior" },
    { g: "Navegación", k: "← → ↑ ↓", form: true, info: true, t: "Moverse entre competencias e indicadores" },
    { g: "Navegación", k: "0–9", form: true, info: true, t: "Con el foco en competencias: marcar o quitar ese número" },
    { g: "Navegación", k: "A – F", form: true, info: true, t: "Con el foco en indicadores: marcar / desmarcar la letra" },
    { g: "Navegación", k: "Esc", form: true, info: true, t: "Salir del texto adicional · cerrar ventanas" },
    { g: "Ayuda", k: ALT + "+H  /  Ctrl+K  /  ?", keys: [A("KeyH"), { ctrl: true, code: "KeyK" }], both: true, t: "Abrir esta lista de atajos (también sirve de buscador de comandos)", run: () => abrirAyuda() }
  ];
  const keyMatch = (e, k) => e.code === k.code && !!k.alt === e.altKey && !!k.ctrl === (e.ctrlKey || e.metaKey) && !e.shiftKey;

  /* ─── panel de ayuda / paleta ─── */
  const ov = document.createElement("div");
  ov.id = "kb_overlay"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Atajos de teclado");
  ov.innerHTML = '<div class="kb-box"><header><h2>⌨ Atajos de teclado</h2><input id="kb_filter" type="text" placeholder="Escribe para buscar un comando…" autocomplete="off" aria-label="Buscar comando"></header><ul id="kb_list" role="listbox"></ul><footer>↑↓ elegir · Enter ejecutar · Esc cerrar</footer></div>';
  document.body.appendChild(ov);
  const fab = document.createElement("button");
  fab.type = "button"; fab.id = "kb_fab"; fab.innerHTML = 'Atajos<kbd>' + ALT + '+H</kbd>';
  fab.addEventListener("click", () => abrirAyuda());
  document.body.appendChild(fab);
  const tt = document.createElement("div"); tt.id = "kb_toast"; tt.setAttribute("role", "status"); document.body.appendChild(tt);

  let prevFoco = null, visibles = [], idx = 0;
  const abierta = () => ov.classList.contains("open");
  function pintarLista() {
    const q = $("kb_filter").value.trim().toLowerCase(), ve = veAbierto();
    visibles = cmds.filter(c => (ve ? (c.ve || c.both) : !c.ve) && (!c.form || !ve) && (!q || (c.t + " " + c.k + " " + c.g).toLowerCase().includes(q)));
    let html = "", g = "";
    visibles.forEach((c, i) => {
      if (c.g !== g) { g = c.g; html += '<li class="grp" role="presentation">' + g + "</li>"; }
      html += '<li role="option" data-i="' + i + '" class="' + (c.info ? "info" : "") + '"><span>' + c.t + "</span><kbd>" + c.k + "</kbd></li>";
    });
    $("kb_list").innerHTML = html || '<li class="info">Sin resultados</li>';
    idx = Math.max(0, visibles.findIndex(c => !c.info));
    marcar();
  }
  function marcar() {
    $("kb_list").querySelectorAll("li.on").forEach(x => x.classList.remove("on"));
    const li = $("kb_list").querySelector('li[data-i="' + idx + '"]');
    if (li) { li.classList.add("on"); li.scrollIntoView({ block: "nearest" }); }
  }
  function mover(d) {
    if (!visibles.length) return;
    let i = idx, n = 0;
    do { i = (i + d + visibles.length) % visibles.length; n++; } while (visibles[i].info && n <= visibles.length);
    idx = i; marcar();
  }
  function abrirAyuda() {
    if (abierta()) return;
    prevFoco = document.activeElement;
    $("kb_filter").value = ""; pintarLista();
    ov.classList.add("open");
    setTimeout(() => $("kb_filter").focus(), 0);
  }
  function cerrarAyuda(restaurar) {
    ov.classList.remove("open");
    if (restaurar !== false && prevFoco && prevFoco.focus) try { prevFoco.focus(); } catch (e) {}
  }
  function ejecutar(c) {
    if (!c || c.info || !c.run) return;
    cerrarAyuda(false);
    setTimeout(c.run, 30);
  }
  $("kb_filter").addEventListener("input", pintarLista);
  $("kb_list").addEventListener("click", e => { const li = e.target.closest("li[data-i]"); if (li) ejecutar(visibles[+li.dataset.i]); });
  ov.addEventListener("mousedown", e => { if (e.target === ov) cerrarAyuda(); });

  /* ─── teclado global ─── */
  const esCampo = el => !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);

  document.addEventListener("keydown", e => {
    /* 1) panel de ayuda abierto */
    if (abierta()) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cerrarAyuda(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); mover(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); mover(-1); }
      else if (e.key === "Enter") { e.preventDefault(); ejecutar(visibles[idx]); }
      else if (e.key === "Tab") { e.preventDefault(); }
      else if (cmds[cmds.length - 1].keys.some(k => keyMatch(e, k))) { e.preventDefault(); cerrarAyuda(); }
      return;
    }

    const campo = esCampo(document.activeElement);
    const sinMod = !e.altKey && !e.ctrlKey && !e.metaKey;

    /* 2) ventanas modales de la app */
    if (modalAbierto()) {
      if (e.key === "Escape") {
        e.preventDefault();
        if ($("materia_modal").classList.contains("active")) { try { closeMateriaModal(); } catch (x) {} }
        else { const t = $("tm_modal"); if (t) t.classList.remove("active"); }
      }
      return;
    }

    /* 3) comandos con Alt / Ctrl */
    for (const c of cmds) {
      if (!c.keys || !c.keys.some(k => keyMatch(e, k))) continue;
      e.preventDefault();
      if (veAbierto() && !c.both && !c.ve) { toast("Cierra el editor visual primero (Esc)"); return; }
      c.run(); return;
    }
    if (e.key === "F1") { e.preventDefault(); abrirAyuda(); return; }
    if (e.key === "?" && !campo && !e.ctrlKey && !e.altKey) { e.preventDefault(); abrirAyuda(); return; }

    /* 4) editor visual */
    if (veAbierto()) {
      const E = EV(), ov2 = $("ve_overlay");
      if (e.key === "Tab") {                                   // el foco no se escapa a la página de atrás
        const f = [...ov2.querySelectorAll("button, input, select, textarea, [contenteditable=true], [tabindex='0']")].filter(x => !x.disabled && visible(x));
        if (f.length) {
          const first = f[0], last = f[f.length - 1];
          if (e.shiftKey && (document.activeElement === first || !ov2.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && (document.activeElement === last || !ov2.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
        }
        return;
      }
      if (campo) return;
      const st = E.estado ? E.estado() : {};
      const libre = document.activeElement === document.body || document.activeElement === $("ve_scroll") || $("ve_layer").contains(document.activeElement);
      if ((e.ctrlKey || e.metaKey) && !e.altKey && ["z", "y"].includes(e.key.toLowerCase())) { e.preventDefault(); e.key.toLowerCase() === "z" && !e.shiftKey ? E.deshacer() : E.rehacer(); return; }
      if (!sinMod) return;
      if (e.key === "Escape" && st.sel == null && !st.editing && st.salto == null) { e.preventDefault(); E.cerrar(); return; }
      if (e.key === "]") { e.preventDefault(); E.nav(1); }
      else if (e.key === "[") { e.preventDefault(); E.nav(-1); }
      else if (e.key === "Enter" && libre && !st.editing) { e.preventDefault(); E.editar(); }
      else if (e.key === "+" || e.key === "=") { e.preventDefault(); E.zoom(0.1); }
      else if (e.key === "-" || e.key === "_") { e.preventDefault(); E.zoom(-0.1); }
      else if (e.key === "0") { e.preventDefault(); E.ajustar(); }
      else if (libre && st.sel == null && !st.editing) {
        const s = $("ve_scroll");
        if (e.key === "ArrowDown") { e.preventDefault(); s.scrollBy({ top: 80 }); }
        else if (e.key === "ArrowUp") { e.preventDefault(); s.scrollBy({ top: -80 }); }
        else if (e.key === "PageDown") { e.preventDefault(); s.scrollBy({ top: s.clientHeight * .9 }); }
        else if (e.key === "PageUp") { e.preventDefault(); s.scrollBy({ top: -s.clientHeight * .9 }); }
        else if (e.key === "Home") { e.preventDefault(); s.scrollTo({ top: 0 }); }
        else if (e.key === "End") { e.preventDefault(); s.scrollTo({ top: s.scrollHeight }); }
      }
      return;
    }

    /* 5) texto adicional (Quill): Esc devuelve el foco al formulario */
    if (e.key === "Escape" && e.target.closest && e.target.closest(".ql-editor")) {
      e.preventDefault(); $("insertar_texto_adicional").focus(); toast("Saliste del editor de texto"); return;
    }

    /* 6) rejillas de competencias e indicadores */
    const b = e.target.closest && e.target.closest("#comp_grid .comp-btn, #ind_grid .ind-btn");
    if (b && sinMod) {
      const lista = [...b.parentNode.querySelectorAll("button")], i = lista.indexOf(b);
      const donde = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: lista.length - 1 }[e.key];
      if (donde !== undefined) { e.preventDefault(); const n = lista[Math.max(0, Math.min(lista.length - 1, donde))]; if (n) n.focus(); return; }
      if (b.classList.contains("ind-btn") && /^[a-zA-Z]$/.test(e.key)) {
        const t = lista.find(x => (x.dataset.letra || "").toUpperCase() === e.key.toUpperCase());
        if (t) { e.preventDefault(); t.focus(); t.click(); toast("Indicador " + t.dataset.letra + (t.classList.contains("active") ? " marcado" : " desmarcado")); }
      } else if (b.classList.contains("comp-btn") && /^\d$/.test(e.key)) {
        e.preventDefault();
        grid.buf = (grid.t && Date.now() - grid.t < 700 ? grid.buf : "") + e.key; grid.t = Date.now();
        const t = lista.find(x => x.dataset.num === String(+grid.buf)) || lista.find(x => x.dataset.num === e.key);
        if (t) { t.focus(); t.click(); toast("Competencia " + t.dataset.num + (t.classList.contains("active") ? " marcada" : " desmarcada")); }
      }
    }
  }, true);
  const grid = { buf: "", t: 0 };

  /* ─── vista previa accesible: el visor se puede enfocar para desplazarlo con flechas ─── */
  const vp = $("dv_viewport");
  if (vp) { vp.tabIndex = 0; vp.setAttribute("aria-label", "Vista previa del documento (usa las flechas para desplazar)"); }
})();
