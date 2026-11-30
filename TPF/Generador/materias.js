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
      "clave": "Cultura Empresarial",
      "etiqueta": "Cultura Empresarial",
      "datos": {
        "docente": "M. en TI Edith Flores Hernández",
        "total_comp": 5,
        "competencias": [
          "Analiza los conceptos fundamentales del contexto de la empresa para identificar áreas de oportunidad proponiendo planes de negocio.",
          "Realiza el análisis de mercado para determinar la factibilidad del plan de negocio aplicando las metodologías pertinentes.",
          "Realiza el estudio técnico para determinar la viabilidad del plan de negocio considerando el proceso productivo, tecnología del producto o servicio, los proveedores y la normatividad vigente.",
          "Diseña la estructura organizacional para el funcionamiento eficiente de la empresa considerando el perfil del capital humano.",
          "Realiza la evaluación económica para proyectar la rentabilidad de la empresa mediante las metodologías pertinentes."
        ],
        "indicadores": [
          "A. Se adapta a situaciones y contextos complejos.",
          "B. Hace aportaciones a las actividades académicas desarrolladas.",
          "C. Propone y/o explica soluciones o procedimientos no vistos en clase.",
          "D. Introduce recursos y experiencias que promueven un pensamiento crítico.",
          "E. Incorpora conocimientos y actividades interdisciplinarias en su aprendizaje.",
          "F. Realiza su trabajo de manera autónoma y autorregulada."
        ]
      }
    },
    {
      "clave": "Sistemas Operativos",
      "etiqueta": "Sistemas Operativos",
      "datos": {
        "docente": "M. en S.T.R Oscar Olivares López",
        "total_comp": 6,
        "competencias": [
          "Identificar los componentes de los sistemas operativos, la funcíon y las características de diferentes sistemas operativos",
          "Aplicar las técnicas de administración de procesos",
          "Analizar y aplicar las técnicas de administración de memoria y sus Implicaciones en el desempeño de los sistemas operativos.",
          "Configurar los dispositivos de entrada y salida de un sistema de cómputo",
          "Utilizar la estructura general de un sistema de archivos e identificar los mecanismos de acceso y recuperación de archivos.",
          "Identificar y analizar los objetivos, las funciones y las técnicas para validar la protección y seguridad de los archivos en una red utilizando diferentes sistemas operativos"
        ],
        "indicadores": [
          "A. Se adapta a situaciones y contextos complejos.",
          "B. Hace aportaciones a las actividades académicas desarrolladas.",
          "C. Propone y/o explica soluciones o procedimientos no vistos en clase.",
          "D. Introduce recursos y experiencias que promueven un pensamiento crítico.",
          "E. Incorpora conocimientos y actividades interdisciplinarias en su aprendizaje.",
          "F. Realiza su trabajo de manera autónoma y autorregulada."
        ]
      }
    },
    {
      "clave": "Investigación de Operaciones",
      "etiqueta": "Investigacion de Operaciones",
      "datos": {
        "docente": "José Juan Santana Ortiz",
        "total_comp": 6,
        "competencias": [
          "Resuelve problemas de programación lineal para generar la solución óptima aplicando el uso de conceptos, técnicas y algoritmos del método simplex",
          "Aplica los métodos de solución de problemas de redes que permitan tomar la mejor decisión para la solución del problema aplicando los modelos principales de transporte y asignación",
          "Aplica los métodos de solución de problemas de administración de proyectos que permitan una correcta planeación, administración y control aplicando las técnicas de revisión y evaluación de proyectos y el camino crítico",
          "Resuelve problemas propuestos para encontrar máximos y mínimos de los problemas no lineales restringidos",
          "Resolver problemas de manejo de inventarios con el objeto de equilibrar los costos de conservación, preparación y déficit empleando los modelos determinísticos",
          "Utiliza los modelos de líneas de espera para identificar, representar y analizar tipos de modelos de líneas de espera y los costos asociados"
        ],
        "indicadores": [
          "A. Se adapta a situaciones y contextos complejos.",
          "B. Hace aportaciones a las actividades académicas desarrolladas.",
          "C. Propone y/o explica soluciones o procedimientos no vistos en clase.",
          "D. Introduce recursos y experiencias que promueven un pensamiento crítico.",
          "E. Incorpora conocimientos y actividades interdisciplinarias en su aprendizaje.",
          "F. Realiza su trabajo de manera autónoma y autorregulada."
        ]
      }
    },
    {
      "clave": "Estructura de Datos",
      "etiqueta": "Estructura de Datos",
      "datos": {
        "docente": "Luis Antonio Sánchez Reynoso",
        "total_comp": 6,
        "competencias": [
          "Conoce y comprende las diferentes estructuras de datos, su clasificación y forma de manipularlas para buscar la manera más eficiente de resolver problemas",
          "Aplica la recursividad en la solución de problemas valorando su pertinencia en el uso eficaz de los recursos",
          "Comprende y aplica estructuras de datos lineales para solución de problemas",
          "Comprende y aplica estructuras no lineales para la solución de problemas",
          "Conoce, comprende y aplica los algoritmos de ordenamiento para el uso adecuado en el desarrollo de aplicaciones que permita solucionar problemas del entorno",
          "Conoce, comprende y aplica los algoritmos de búsqueda para el uso adecuado en el desarrollo de aplicaciones que permita solucionar problemas del entorno"
        ],
        "indicadores": [
          "A. Se adapta a situaciones y contextos complejos.",
          "B. Hace aportaciones a las actividades académicas desarrolladas.",
          "C. Propone y/o explica soluciones o procedimientos no vistos en clase.",
          "D. Introduce recursos y experiencias que promueven un pensamiento crítico.",
          "E. Incorpora conocimientos y actividades interdisciplinarias en su aprendizaje.",
          "F. Realiza su trabajo de manera autónoma y autorregulada."
        ]
      }
    },
    {
      "clave": "Principios Electricos y aplicaciones digitales",
      "etiqueta": "Principios Electricos y aplicaciones digitales",
      "datos": {
        "docente": "M. en TI Christhoper Aaron Rico Fonseca",
        "total_comp": 7,
        "competencias": [
          "Soluciona problemas que engloben escenarios de circuitos electricos para calcular parametros en base leyes y teoremas",
          "maneja instrumentos y equipos de medicion eléctricos",
          "Identifica las características de los dispositivos electrónicos utilizando hoja de especificaciones",
          "Simula circuitos analógicos para su comprensión, demostrando los conceptos vistos en clase",
          "Aplica técnicas de simplificación para construir circuitos con el minimo costo",
          "Diseña, arma y prueba circuitos combinacional y secuencial SSI y MSI para entender el funcionamiento del hardware de la computadora",
          "Comprende la acción de conversión de A/D y D/A y el impacto en el funcionamiento de una computadora"
        ],
        "indicadores": [
          "A. Se adapta a situaciones y contextos complejos.",
          "B. Hace aportaciones a las actividades académicas desarrolladas.",
          "C. Propone y/o explica soluciones o procedimientos no vistos en clase.",
          "D. Introduce recursos y experiencias que promueven un pensamiento crítico.",
          "E. Incorpora conocimientos y actividades interdisciplinarias en su aprendizaje.",
          "F. Realiza su trabajo de manera autónoma y autorregulada."
        ]
      }
    },
    {
      "clave": "Calculo Vectorial",
      "etiqueta": "Calculo Vectorial",
      "datos": {
        "docente": " M. en TI. Fernando René Barbosa Morales",
        "total_comp": 7,
        "competencias": [
          "Conoce y desarrolla las propiedades de las operaciones con vectores** para resolver problemas de aplicación en las diferentes áreas de ingeniería",
          "Determina ecuaciones de rectas y planos del entorno** para desarrollar la capacidad de modelado matemático",
          "Establece ecuaciones de curvas planas**, en coordenadas rectangulares, polares, o en forma paramétrica, para brindarle herramientas necesarias para el estudio de curvas más sofisticadas",
          "Establece ecuaciones de curvas en el espacio en forma paramétrica**, para analizar el movimiento curvilíneo de un objeto, así como contribuir al diseño de elementos que involucren curvas en el espacio",
          "Aplica los principios del cálculo de funciones de varias variables** para resolver y optimizar problemas de ingeniería del entorno, así como para mejorar su capacidad de análisis e interpretación de leyes físicas",
          "Formula y resuelve integrales múltiples** a partir de una situación propuesta, eligiendo el sistema de coordenadas más adecuado para desarrollar su capacidad para resolver problemas",
          "Interpreta y determina las características de los campos vectoriales** para su aplicación en el estudio de fenómenos físicos"
        ],
        "indicadores": [
          "A. Se adapta a situaciones y contextos complejos.",
          "B. Hace aportaciones a las actividades académicas desarrolladas.",
          "C. Propone y/o explica soluciones o procedimientos no vistos en clase.(creatividad)",
          "D. Introduce recursos y experiencias que promueven un pensamiento crítico.",
          "E. Incorpora conocimientos y actividades interdisciplinarias en su aprendizaje.",
          "F. Realiza su trabajo de manera autónoma y autorregulada."
        ]
      }
    }
  ];

  GF.registrarMaterias(MATERIAS);
})();
