/**
 * materias.js
 * ─────────────────────────────────────────────────────────
 * Materias «de fábrica» (las que traía la versión de un solo archivo): se agregan al selector
 * antes de «Mis materias». Es OPCIONAL: si no quieres esas materias, quita su <script> de index.html
 * y la app queda solo con el gestor de materias personalizadas.
 * Depende de window.GF (puente al final de app.js).
 * ─────────────────────────────────────────────────────────
 */
const GF = window.GF;
if (!GF) {
  console.error("[materias.js] No se encontró window.GF: app.js no terminó de cargar. Revisa la pestaña Red/Consola; casi siempre es un archivo que falta o no se subió (index.html, app.js, pwa.js, equipos.js, imagenes.js, editor-visual.js).");
} else (function () {
  "use strict";
  const $ = id => document.getElementById(id);

  const MATERIAS = [
    {
      
    }
  ];

  GF.registrarMaterias(MATERIAS);
})();
