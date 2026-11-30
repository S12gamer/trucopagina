/**
 * ocultar.js
 * ─────────────────────────────────────────────────────────
 * Ocultar datos en el documento (se dejan en blanco para llenarlos a mano):
 *   · «Nombre y número de control»: la celda queda vacía y ya no se piden esos campos.
 *   · «Fecha de entrega»: se ocultan los números pero se conservan las diagonales  __ / __ / ____
 * Funciona con la vista previa, el PDF, el modo equipo y el nombre del archivo (que conserva el nombre escrito).
 * Depende de window.GF (puente al final de app.js).
 * ─────────────────────────────────────────────────────────
 */
const GF = window.GF;
if (!GF) {
  console.error("[ocultar.js] No se encontró window.GF: app.js no terminó de cargar. Revisa la pestaña Red/Consola; casi siempre es un archivo que falta o no se subió (index.html, app.js, pwa.js, equipos.js, imagenes.js, editor-visual.js).");
} else (function () {
  "use strict";
  const $ = id => document.getElementById(id);

  const NB = "\u00A0";                                             // espacio duro: Word no lo colapsa
  const FECHA_OCULTA = NB.repeat(8) + "/" + NB.repeat(8) + "/" + NB.repeat(8);

  /* ─── interfaz: una casilla bajo «Datos del alumno» y otra bajo «Fecha» ─── */
  function casilla(id, texto, estilo) {
    const l = document.createElement("label");
    l.className = "toggle-row"; l.htmlFor = id; if (estilo) l.style.cssText = estilo;
    l.innerHTML = `<input type="checkbox" id="${id}"> ${texto}`;
    return l;
  }
  const gNombre = $("nombre") && $("nombre").closest(".grid2");
  const gFecha = $("fecha") && $("fecha").closest(".grid2");
  if (gNombre) gNombre.insertAdjacentElement("afterend", casilla("ocultar_nombre", "Ocultar nombre y No. de control (queda en blanco en el documento)"));
  if (gFecha) gFecha.insertAdjacentElement("afterend", casilla("ocultar_fecha", "Ocultar fecha (se dejan solo las diagonales  __ / __ / ____ )", "margin-top:14px;margin-bottom:0"));

  const oculta = id => !!$(id) && $(id).checked;
  function atenuar() {
    if (gNombre) gNombre.classList.toggle("oculto-dim", oculta("ocultar_nombre"));
    const f = $("fecha") && $("fecha").closest(".field"); if (f) f.classList.toggle("oculto-dim", oculta("ocultar_fecha"));
  }
  ["ocultar_nombre", "ocultar_fecha"].forEach(id => { const c = $(id); if (c) c.addEventListener("change", () => { atenuar(); GF.updateStepper(); GF.scheduleDocxPreview(); }); });

  /* ─── enganches ─── */
  // Con el nombre oculto las validaciones y el stepper no deben exigir nombre ni control:
  // se rellenan un instante (igual que hace equipos.js con el primer integrante).
  function conRelleno(fn) {
    if (!oculta("ocultar_nombre")) return fn();
    const n = $("nombre"), c = $("control"), bak = [n.value, c.value];
    if (!n.value.trim()) n.value = "-";
    if (!c.value.trim()) c.value = "-";
    try { return fn(); } finally { n.value = bak[0]; c.value = bak[1]; }
  }
  GF.wrap("validar", _v => function () { return conRelleno(() => _v.apply(this, arguments)); });
  GF.wrap("updateStepper", _s => function () { return conRelleno(() => _s.apply(this, arguments)); });

  // Va después de equipos.js (index.html), así que ve lo que este módulo dejó en «opts».
  GF.wrap("recopilarDatosFormulario", _recopilar => function () {
    const o = _recopilar.apply(this, arguments);
    if (!o) return o;
    o.ocultarNombre = oculta("ocultar_nombre");
    o.ocultarFecha = oculta("ocultar_fecha");
    if (o.ocultarFecha) o.fecha = FECHA_OCULTA;
    if (o.ocultarNombre) {
      o.nombreArchivo = o.nombre;      // el nombre del archivo sigue usando lo escrito
      o.nombre = ""; o.control = "";   // en el documento la celda queda vacía
      delete o._equipo;                // en modo equipo tampoco se listan los integrantes
    }
    return o;
  });

  atenuar();
})();
