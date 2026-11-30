/**
 * pdf.js  (EXPERIMENTAL)
 * ─────────────────────────────────────────────────────────
* Exportar a PDF: usa el mismo motor de la vista previa, así que el PDF sale idéntico al
 * documento (con texto seleccionable). Genera el .docx real, lo dibuja página por página
 * y escribe el PDF con un escritor mínimo, sin librerías externas.
 * Depende de window.GF (puente al final de app.js).
 * ─────────────────────────────────────────────────────────
 */
const GF = window.GF;
if (!GF) {
  console.error("[pdf.js] No se encontró window.GF: app.js no terminó de cargar. Revisa la pestaña Red/Consola; casi siempre es un archivo que falta o no se subió (index.html, app.js, pwa.js, equipos.js, imagenes.js, editor-visual.js).");
} else (function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const PX_A_PT = 0.75;                 // 1 px de layout (96 ppp) = 0.75 pt
  const CALIDAD_JPEG = 0.92;

  /* ═══════════════ Escritor de PDF mínimo ═══════════════ */
  const enc = new TextEncoder();
  const ascii = s => enc.encode(s);
  const num = n => (Math.round(n * 100) / 100).toString();

  // Texto «WinAnsi» (la codificación de la fuente estándar Helvetica) con escapes de PDF
  const CP1252 = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F };
  function cadenaPdf(texto) {
    const bytes = [];
    for (const ch of String(texto).normalize("NFC")) {
      const cp = ch.codePointAt(0);
      let b;
      if (cp === 0xA0) b = 0x20;
      else if (cp < 0x20) b = 0x20;
      else if (cp < 0x80 || (cp >= 0xA1 && cp <= 0xFF)) b = cp;
      else b = CP1252[cp] || 0x3F;
      if (b === 0x28 || b === 0x29 || b === 0x5C) bytes.push(0x5C);   // ( ) \
      bytes.push(b);
    }
    return Uint8Array.from(bytes);
  }
  // Cadena UTF-16BE en hexadecimal (para el título del documento, con acentos)
  function hexUtf16(texto) {
    let h = "FEFF";
    for (let i = 0; i < texto.length; i++) h += texto.charCodeAt(i).toString(16).padStart(4, "0");
    return "<" + h.toUpperCase() + ">";
  }

  // Mide con Arial (mismas métricas que Helvetica) para ajustar el ancho del texto invisible
  const medidor = document.createElement("canvas").getContext("2d");
  function anchoNatural(t) {
    medidor.font = `${t.bold ? "bold " : ""}${t.size}px Arial, Helvetica, "Liberation Sans", sans-serif`;
    return medidor.measureText(t.text).width;
  }

  function capaTexto(textos, hPt) {
    const partes = [];
    for (const t of textos) {
      if (!t.text || !t.text.trim()) continue;
      const natural = anchoNatural(t);
      let tz = natural > 0 && t.w > 0 ? (t.w / natural) * 100 : 100;
      tz = Math.max(20, Math.min(400, tz));
      const x = t.x * PX_A_PT, y = hPt - (t.y + t.size * 0.8) * PX_A_PT, size = Math.max(1, t.size * PX_A_PT);
      partes.push(ascii(`BT\n3 Tr\n/${t.bold ? "F2" : "F1"} ${num(size)} Tf\n${num(tz)} Tz\n1 0 0 1 ${num(x)} ${num(y)} Tm\n(`));
      partes.push(cadenaPdf(t.text));
      partes.push(ascii(") Tj\nET\n"));
    }
    return partes;
  }

  function unir(partes) {
    let n = 0; partes.forEach(p => { n += p.length; });
    const out = new Uint8Array(n); let o = 0;
    partes.forEach(p => { out.set(p, o); o += p.length; });
    return out;
  }

  /* páginas: [{ jpeg:Uint8Array, wPx, hPx, wPt, hPt, texts:[] }]  →  Uint8Array con el PDF */
  function construirPdf(paginas, titulo) {
    const chunks = [], offs = [];
    let largo = 0;
    const push = b => { chunks.push(b); largo += b.length; };
    const obj = (n, partes) => { offs[n] = largo; push(ascii(`${n} 0 obj\n`)); partes.forEach(push); push(ascii("\nendobj\n")); };

    push(ascii("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"));
    const total = 5 + paginas.length * 3;
    const kids = paginas.map((_, i) => `${6 + i * 3} 0 R`).join(" ");
    const ahora = new Date(), p2 = n => String(n).padStart(2, "0");
    const fecha = `D:${ahora.getFullYear()}${p2(ahora.getMonth() + 1)}${p2(ahora.getDate())}${p2(ahora.getHours())}${p2(ahora.getMinutes())}${p2(ahora.getSeconds())}`;

    obj(1, [ascii("<< /Type /Catalog /Pages 2 0 R >>")]);
    obj(2, [ascii(`<< /Type /Pages /Kids [${kids}] /Count ${paginas.length} >>`)]);
    obj(3, [ascii("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")]);
    obj(4, [ascii("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")]);
    obj(5, [ascii(`<< /Title ${hexUtf16(titulo)} /Producer (Generador de Formatos) /CreationDate (${fecha}) >>`)]);

    paginas.forEach((p, i) => {
      const nPag = 6 + i * 3, nCont = nPag + 1, nImg = nPag + 2;
      obj(nPag, [ascii(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(p.wPt)} ${num(p.hPt)}] /Resources << /XObject << /Im0 ${nImg} 0 R >> /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${nCont} 0 R >>`)]);
      const contenido = unir([ascii(`q\n${num(p.wPt)} 0 0 ${num(p.hPt)} 0 0 cm\n/Im0 Do\nQ\n`), ...capaTexto(p.texts, p.hPt)]);
      obj(nCont, [ascii(`<< /Length ${contenido.length} >>\nstream\n`), contenido, ascii("\nendstream")]);
      obj(nImg, [ascii(`<< /Type /XObject /Subtype /Image /Width ${p.wPx} /Height ${p.hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`), p.jpeg, ascii("\nendstream")]);
    });

    const xref = largo;
    let tabla = `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
    for (let n = 1; n <= total; n++) tabla += String(offs[n]).padStart(10, "0") + " 00000 n \n";
    push(ascii(tabla + `trailer\n<< /Size ${total + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
    return unir(chunks);
  }

  const canvasAJpeg = cv => new Promise((ok, fail) => cv.toBlob(async b => {
    if (!b) return fail(new Error("el navegador no pudo codificar la página (¿demasiado grande?)"));
    ok(new Uint8Array(await b.arrayBuffer()));
  }, "image/jpeg", CALIDAD_JPEG));

  // Mismo documento que genera el botón «Generar Documento» (con equipo, imágenes, etc.)
  async function prepararDocumentoPDF() {
    const opts = GF.recopilarDatosFormulario();
    if (!opts) throw new Error("Completa el formulario antes de exportar.");
    const blob = await GF.procesarDesdeGithub(opts);
    const filename = `${opts.evidencia.replace(/\s+/g, "_")}_${(opts.nombreArchivo ?? opts.nombre).replace(/\s+/g, "_")}__${opts.materia.replace(/\s+/g, "_")}_C${opts.compFile || opts.compNum}.docx`;
    return { blob, filename };
  }

  /* ═══════════════ Interfaz ═══════════════ */
  const caja = document.createElement("div");
  caja.className = "pdf-box";
  caja.id = "pdf_box";
  caja.innerHTML = `
    <button type="button" class="pdf-btn" id="pdf_btn"><span aria-hidden="true">📄</span> Exportar a PDF <em>experimental</em></button>
    <div class="pdf-opts">
      <label>Calidad
        <select id="pdf_dpi">
          <option value="150">Normal · 150 ppp</option>
          <option value="200" selected>Alta · 200 ppp</option>
          <option value="300">Máxima · 300 ppp</option>
        </select>
      </label>
      <label class="pdf-chk"><input type="checkbox" id="pdf_text" checked> Texto seleccionable y buscable</label>
    </div>
    <p class="pdf-note">Usa el mismo motor de la vista previa: el PDF se ve como ella. Si la plantilla usa una fuente que tu equipo no tiene, se sustituye igual que en la vista previa.</p>`;
  const generar = $("generar_btn");
  generar.insertAdjacentElement("afterend", caja);

  const btn = $("pdf_btn");
  let trabajando = false;
  async function exportar() {
    if (trabajando) return;
    if (!GF.validar()) return;
    trabajando = true; btn.disabled = true; generar.disabled = true;
    try {
      GF.showLoading("PDF: preparando el documento…");
      const { blob, filename } = await prepararDocumentoPDF();

      GF.showLoading("PDF: maquetando las páginas…");
      await DocxViewerEngine.loadBlob(blob, "exportacion_pdf.docx");
      if (!DocxViewerEngine.getLayout().pages.length) throw new Error("el motor de renderizado no pudo maquetar el documento (revisa la vista previa).");

      const scale = (parseInt($("pdf_dpi").value, 10) || 200) / 96;
      const conTexto = $("pdf_text").checked;
      const paginas = [];
      await DocxViewerEngine.exportPages(scale, async (cv, meta, i, total) => {
        GF.showLoading(`PDF: generando página ${i + 1} de ${total}…`);
        const jpeg = await canvasAJpeg(cv);
        paginas.push({ jpeg, wPx: cv.width, hPx: cv.height, wPt: meta.w * PX_A_PT, hPt: meta.h * PX_A_PT, texts: conTexto ? meta.texts : [] });
        cv.width = cv.height = 0;                // libera memoria
        await new Promise(r => setTimeout(r, 0)); // deja respirar a la interfaz
      });

      const titulo = filename.replace(/\.docx$/i, "").replace(/_/g, " ");
      const pdf = construirPdf(paginas, titulo);
      const nombre = filename.replace(/\.docx$/i, ".pdf");
      saveAs(new Blob([pdf], { type: "application/pdf" }), nombre);
      const mb = (pdf.length / 1048576).toFixed(1);
      GF.showSuccess(`✓ PDF generado (${paginas.length} página${paginas.length === 1 ? "" : "s"}, ${mb} MB): ${nombre}`);
    } catch (e) {
      console.error(e);
      GF.showError("No se pudo exportar el PDF: " + e.message);
    } finally {
      trabajando = false; btn.disabled = false; generar.disabled = false;
    }
  }
  btn.addEventListener("click", exportar);

  window.PdfExport = { exportar, construirPdf };   // también sirve para depuración
})();
