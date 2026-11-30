/**
 * competencias.js
 * ─────────────────────────────────────────────────────────
 * Selección de VARIAS competencias en un mismo documento.
 *   · Los botones de competencia se marcan / desmarcan (antes solo se podía una).
 *   · «Competencia No.» se escribe como en los formatos de ejemplo: «4», «4 y 5», «1,2,3,4,5».
 *   · En «Descripción» se dejan solo las competencias marcadas, de arriba hacia abajo
 *     siguiendo el número de competencia (sin importar en qué orden se marcaron).
 * Depende de window.GF (puente al final de app.js).
 * ─────────────────────────────────────────────────────────
 */
const GF = window.GF;
if (!GF) {
  console.error("[competencias.js] No se encontró window.GF: app.js no terminó de cargar. Revisa la pestaña Red/Consola; casi siempre es un archivo que falta o no se subió (index.html, app.js, pwa.js, equipos.js, imagenes.js, editor-visual.js).");
} else (function () {
  "use strict";
  const $ = id => document.getElementById(id);

  /* ─── estado: el propio DOM manda (si la rejilla se vuelve a pintar, la selección se reinicia sola) ─── */
  const marcadas = () => [...document.querySelectorAll("#comp_grid .comp-btn.active")]
    .map(b => +b.dataset.num).filter(Number.isFinite).sort((a, b) => a - b);

  // "4" · "4 y 5" · "1,2,3,4,5"
  const formatear = nums => nums.length <= 1 ? nums.join("") : nums.length === 2 ? nums[0] + " y " + nums[1] : nums.join(",");

  /* ─── interfaz: título, ayuda y vista previa de las descripciones ─── */
  const card = $("card_competencia");
  if (card) {
    const t = card.querySelector(".card-title");
    if (t) {
      t.textContent = "③ Competencia(s) No.";
      const ayuda = document.createElement("p");
      ayuda.className = "comp-hint";
      ayuda.textContent = "Puedes marcar una o varias. Se insertan de arriba hacia abajo siguiendo el número de competencia.";
      t.insertAdjacentElement("afterend", ayuda);
    }
  }

  function pintarDescripciones() {
    const prev = $("desc_preview"); if (!prev) return;
    prev.innerHTML = "";
    const data = GF.getAsignaturasData()[$("asignatura_select").value];
    const nums = marcadas();
    if (!data || !nums.length) { prev.className = "desc-preview"; return; }
    nums.forEach(n => {
      const txt = data.competencias[n - 1]; if (!txt) return;
      const d = document.createElement("div"); d.className = "desc-item";
      const b = document.createElement("strong"); b.textContent = n + ". ";
      d.appendChild(b); d.appendChild(document.createTextNode(txt));
      prev.appendChild(d);
    });
    prev.className = "desc-preview show";
  }

  /* ─── enganches ─── */
  // Clic en un botón de competencia: alterna (en lugar de elegir solo una)
  GF.wrap("selectComp", () => function (num, btn) {
    btn.classList.toggle("active");
    const nums = marcadas();
    GF.setSelectedComp(nums.length ? nums[0] : null);   // así el stepper y la validación existentes siguen funcionando
    pintarDescripciones();
    GF.updateStepper();
    GF.scheduleDocxPreview();
  });

  // Al cambiar de materia la rejilla se vuelve a pintar: se limpia la vista previa de descripciones
  $("asignatura_select").addEventListener("change", pintarDescripciones);

  // Datos del documento: número(s) y descripciones de todas las marcadas
  GF.wrap("recopilarDatosFormulario", _recopilar => function () {
    const o = _recopilar.apply(this, arguments);
    if (!o) return o;
    if (o.materia_sel === "__vacio__") {
      o.compNums = [];
      o.compFile = String(o.compNum || "").replace(/[\\/:*?"<>|\s]+/g, "_");
      return o;
    }
    const nums = marcadas();
    const data = GF.getAsignaturasData()[o.materia_sel];
    o.compNums = nums;
    o.compNum = formatear(nums);
    o.compFile = nums.join("-");                          // para el nombre del archivo: C4-5
    if (data) o.compDesc = nums.map(n => data.competencias[n - 1] || "").filter(Boolean).join(" ");
    return o;
  });

  /* ─── XML: deja en «Descripción» solo las competencias marcadas, en orden ascendente ─── */
  const X = GF.xml;
  function limpiarDescripciones(celda, nums, todas) {
    const norm = s => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
    const descs = todas.map(norm), K = 25;
    // ¿a qué competencia pertenece este párrafo? (texto completo o inicio del texto)
    const idxDe = txt => {
      let i = descs.findIndex(d => d && d === txt);
      if (i >= 0) return i;
      if (txt.length < 12) return -1;
      return descs.findIndex(d => d && (txt.startsWith(d.slice(0, K)) || d.startsWith(txt.slice(0, K))));
    };
    // agrupa los párrafos de la plantilla por competencia (un párrafo sin firma propia = continuación de la anterior)
    const grupos = {}; let actual = -1;
    X.extraerParrafos(celda).forEach(p => {
      const t = norm(X.extraerTexto(p)); if (!t) return;
      const i = idxDe(t); if (i >= 0) actual = i;
      if (actual >= 0) (grupos[actual] = grupos[actual] || []).push(p);
    });
    const salida = [];
    nums.slice().sort((a, b) => a - b).forEach(n => {
      const i = n - 1;
      if (grupos[i]) salida.push(...grupos[i]);
      else if (todas[i]) salida.push(X.crearParrafoTexto(celda, todas[i]));
    });
    return salida.length ? X.reconstruirCelda(celda, salida) : celda;
  }

  GF.wrap("filtrarCompetencias", () => function (xml, opts) {
    const data = GF.getAsignaturasData()[opts.materia_sel];
    if (!data) return xml;
    const nums = (opts.compNums && opts.compNums.length) ? opts.compNums : (parseInt(opts.compNum) ? [parseInt(opts.compNum)] : []);
    if (!nums.length) return xml;
    // El número ya lo escribe procesarFilasDeTabla con opts.compNum; aquí solo se filtran las descripciones.
    return xml.replace(/(<w:tr\b[\s\S]*?<\/w:tr>)/g, fila => {
      const celdas = X.extraerCeldas(fila);
      if (celdas.length < 2) return fila;
      let out = fila;
      for (let i = 0; i < celdas.length - 1; i++) {
        if (/descripci[oó]n/i.test(X.extraerTexto(celdas[i]).toLowerCase().trim())) {
          const nueva = limpiarDescripciones(celdas[i + 1], nums, data.competencias);
          out = out.replace(celdas[i + 1], () => nueva);
        }
      }
      return out;
    });
  });
})();
