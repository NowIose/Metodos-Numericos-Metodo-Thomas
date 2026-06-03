const contenedorFilas = document.querySelector("#coefficientRows");
const contenedorEcuaciones = document.querySelector("#equationRows");
const entradaOrden = document.querySelector("#size");
const botonDisminuirOrden = document.querySelector("#decreaseSize");
const botonAumentarOrden = document.querySelector("#increaseSize");
const botonResolver = document.querySelector("#solve");
const botonCargarEjemplo = document.querySelector("#loadExample");
const botonLimpiar = document.querySelector("#clearValues");
const botonModoMatriz = document.querySelector("#matrixMode");
const botonModoEcuacion = document.querySelector("#equationMode");
const panelEntradaMatriz = document.querySelector("#matrixInput");
const panelEntradaEcuaciones = document.querySelector("#equationInput");
const contenedorSolucion = document.querySelector("#solution");
const contenedorPasos = document.querySelector("#steps");
const contenedorMatrices = document.querySelector("#matrixSteps");
const cajaMensaje = document.querySelector("#message");

const ORDEN_MINIMO = 2;
const ORDEN_MAXIMO = 10;

const ejemplo = {
  a: [0, -1, -1, -1],
  b: [2, 2, 2, 2],
  c: [-1, -1, -1, 0],
  d: [1, 0, 0, 1],
  ecuaciones: ["2x1 - x2 = 1", "-x1 + 2x2 - x3 = 0", "-x2 + 2x3 - x4 = 0", "-x3 + 2x4 = 1"],
};

let modoEntrada = "matriz";

function limitarOrden(valor) {
  const numero = Number.parseInt(valor, 10);
  if (Number.isNaN(numero)) return 4;
  return Math.min(ORDEN_MAXIMO, Math.max(ORDEN_MINIMO, numero));
}

function dibujarFilas(orden) {
  contenedorFilas.innerHTML = "";
  contenedorEcuaciones.innerHTML = "";

  for (let indice = 0; indice < orden; indice += 1) {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${indice + 1}</td>
      <td><input data-vector="a" data-index="${indice}" type="number" step="any" ${indice === 0 ? "disabled" : ""} value="${indice === 0 ? 0 : ""}" /></td>
      <td><input data-vector="b" data-index="${indice}" type="number" step="any" /></td>
      <td><input data-vector="c" data-index="${indice}" type="number" step="any" ${indice === orden - 1 ? "disabled" : ""} value="${indice === orden - 1 ? 0 : ""}" /></td>
      <td><input data-vector="d" data-index="${indice}" type="number" step="any" /></td>
    `;
    contenedorFilas.appendChild(fila);

    const filaEcuacion = document.createElement("div");
    filaEcuacion.className = "equation-row";
    filaEcuacion.innerHTML = `
      <span>E${indice + 1}</span>
      <input data-equation-index="${indice}" type="text" placeholder="${crearTextoGuiaEcuacion(indice, orden)}" />
    `;
    contenedorEcuaciones.appendChild(filaEcuacion);
  }
}

function crearTextoGuiaEcuacion(indice, orden) {
  const terminos = [];
  if (indice > 0) terminos.push(`a${indice + 1}x${indice}`);
  terminos.push(`b${indice + 1}x${indice + 1}`);
  if (indice < orden - 1) terminos.push(`c${indice + 1}x${indice + 2}`);
  return `${terminos.join(" + ")} = d${indice + 1}`;
}

function cambiarOrden(orden) {
  const nuevoOrden = limitarOrden(orden);
  entradaOrden.value = nuevoOrden;
  dibujarFilas(nuevoOrden);
  limpiarResultados();
}

function cambiarModoEntrada(modo) {
  modoEntrada = modo;
  botonModoMatriz.classList.toggle("active", modo === "matriz");
  botonModoEcuacion.classList.toggle("active", modo === "ecuacion");
  panelEntradaMatriz.classList.toggle("active", modo === "matriz");
  panelEntradaEcuaciones.classList.toggle("active", modo === "ecuacion");
  limpiarResultados();
}

function obtenerCampoVector(vector, indice) {
  return document.querySelector(`input[data-vector="${vector}"][data-index="${indice}"]`);
}

function obtenerCampoEcuacion(indice) {
  return document.querySelector(`input[data-equation-index="${indice}"]`);
}

function asignarValorVector(vector, indice, valor) {
  const campo = obtenerCampoVector(vector, indice);
  if (campo) campo.value = valor;
}

function asignarValorEcuacion(indice, valor) {
  const campo = obtenerCampoEcuacion(indice);
  if (campo) campo.value = valor;
}

function cargarEjemplo() {
  cambiarOrden(4);
  for (let indice = 0; indice < 4; indice += 1) {
    asignarValorVector("a", indice, ejemplo.a[indice]);
    asignarValorVector("b", indice, ejemplo.b[indice]);
    asignarValorVector("c", indice, ejemplo.c[indice]);
    asignarValorVector("d", indice, ejemplo.d[indice]);
    asignarValorEcuacion(indice, ejemplo.ecuaciones[indice]);
  }
}

function limpiarValores() {
  const orden = limitarOrden(entradaOrden.value);
  dibujarFilas(orden);
  limpiarResultados();
}

function leerSistemaDesdeMatriz() {
  const orden = limitarOrden(entradaOrden.value);
  const vectores = { a: [], b: [], c: [], d: [] };

  for (let indice = 0; indice < orden; indice += 1) {
    for (const vector of ["a", "b", "c", "d"]) {
      const campo = obtenerCampoVector(vector, indice);
      const valor = Number.parseFloat(campo.value);

      if (Number.isNaN(valor)) {
        throw new Error(`Falta un valor numerico en ${vector}${indice + 1}.`);
      }

      vectores[vector].push(valor);
    }
  }

  vectores.a[0] = 0;
  vectores.c[orden - 1] = 0;
  return vectores;
}

function leerSistemaDesdeEcuaciones() {
  const orden = limitarOrden(entradaOrden.value);
  const a = new Array(orden).fill(0);
  const b = new Array(orden).fill(0);
  const c = new Array(orden).fill(0);
  const d = new Array(orden).fill(0);

  for (let fila = 0; fila < orden; fila += 1) {
    const campo = obtenerCampoEcuacion(fila);
    const ecuacion = interpretarEcuacion(campo.value, orden, fila);

    d[fila] = ecuacion.d;
    b[fila] = ecuacion.coeficientes[fila];

    if (fila > 0) a[fila] = ecuacion.coeficientes[fila - 1];
    if (fila < orden - 1) c[fila] = ecuacion.coeficientes[fila + 1];

    ecuacion.coeficientes.forEach((coeficiente, columna) => {
      const perteneceTridiagonal = columna === fila || columna === fila - 1 || columna === fila + 1;
      if (!perteneceTridiagonal && Math.abs(coeficiente) > 1e-12) {
        throw new Error(`La ecuacion ${fila + 1} no respeta la forma tridiagonal.`);
      }
    });
  }

  return { a, b, c, d };
}

function interpretarEcuacion(textoEcuacion, orden, fila) {
  const ecuacionLimpia = textoEcuacion.replace(/\s+/g, "").replace(/−/g, "-");

  if (!ecuacionLimpia) {
    throw new Error(`Falta escribir la ecuacion ${fila + 1}.`);
  }

  const partes = ecuacionLimpia.split("=");
  if (partes.length !== 2) {
    throw new Error(`La ecuacion ${fila + 1} debe tener exactamente un signo igual.`);
  }

  const terminoIndependiente = Number.parseFloat(partes[1]);
  if (Number.isNaN(terminoIndependiente)) {
    throw new Error(`El termino independiente de la ecuacion ${fila + 1} no es numerico.`);
  }

  const coeficientes = new Array(orden).fill(0);
  const terminos = partes[0].match(/[+-]?[^+-]+/g) || [];

  for (const termino of terminos) {
    const coincidencia = termino.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+)?)x(\d+)$/i);
    if (!coincidencia) {
      throw new Error(`No se pudo leer el termino "${termino}" en la ecuacion ${fila + 1}.`);
    }

    const indiceVariable = Number.parseInt(coincidencia[2], 10) - 1;
    if (indiceVariable < 0 || indiceVariable >= orden) {
      throw new Error(`La variable x${indiceVariable + 1} no existe para un sistema de orden ${orden}.`);
    }

    coeficientes[indiceVariable] += interpretarCoeficiente(coincidencia[1]);
  }

  return { coeficientes, d: terminoIndependiente };
}

function interpretarCoeficiente(valor) {
  if (valor === "" || valor === "+") return 1;
  if (valor === "-") return -1;
  return Number.parseFloat(valor);
}

function leerSistema() {
  return modoEntrada === "matriz" ? leerSistemaDesdeMatriz() : leerSistemaDesdeEcuaciones();
}

function construirMatrizAumentada(a, b, c, d) {
  return d.map((terminoIndependiente, fila) => {
    const filaMatriz = new Array(d.length).fill(0);
    filaMatriz[fila] = b[fila];
    if (fila > 0) filaMatriz[fila - 1] = a[fila];
    if (fila < d.length - 1) filaMatriz[fila + 1] = c[fila];
    return [...filaMatriz, terminoIndependiente];
  });
}

function resolverThomas(a, b, c, d) {
  const n = d.length;
  const cModificado = new Array(n).fill(0);
  const dModificado = new Array(n).fill(0);
  const solucion = new Array(n).fill(0);
  const pasosAdelante = [];
  const pasosAtras = [];
  const matricesProceso = [
    {
      titulo: "Matriz aumentada original [A|d]",
      matriz: construirMatrizAumentada(a, b, c, d),
    },
  ];

  if (Math.abs(b[0]) < Number.EPSILON) {
    throw new Error("El primer pivote b1 no puede ser cero.");
  }

  cModificado[0] = c[0] / b[0];
  dModificado[0] = d[0] / b[0];
  pasosAdelante.push({
    indice: 1,
    denominador: b[0],
    cPrima: cModificado[0],
    dPrima: dModificado[0],
  });
  matricesProceso.push({
    titulo: "Fila 1 normalizada",
    matriz: construirMatrizModificada(a, b, c, d, cModificado, dModificado, 0),
  });

  for (let i = 1; i < n; i += 1) {
    const denominador = b[i] - a[i] * cModificado[i - 1];

    if (Math.abs(denominador) < Number.EPSILON) {
      throw new Error(`El pivote modificado en la fila ${i + 1} es cero.`);
    }

    cModificado[i] = i === n - 1 ? 0 : c[i] / denominador;
    dModificado[i] = (d[i] - a[i] * dModificado[i - 1]) / denominador;
    pasosAdelante.push({
      indice: i + 1,
      denominador,
      cPrima: cModificado[i],
      dPrima: dModificado[i],
    });
    matricesProceso.push({
      titulo: `Eliminacion hacia adelante hasta fila ${i + 1}`,
      matriz: construirMatrizModificada(a, b, c, d, cModificado, dModificado, i),
    });
  }

  solucion[n - 1] = dModificado[n - 1];
  pasosAtras.push({
    indice: n,
    valor: solucion[n - 1],
    expresion: `x${n} = d'${n}`,
  });

  for (let i = n - 2; i >= 0; i -= 1) {
    solucion[i] = dModificado[i] - cModificado[i] * solucion[i + 1];
    pasosAtras.push({
      indice: i + 1,
      valor: solucion[i],
      expresion: `x${i + 1} = d'${i + 1} - c'${i + 1} * x${i + 2}`,
    });
  }

  matricesProceso.push({
    titulo: "Matriz triangular superior equivalente",
    matriz: construirMatrizModificada(a, b, c, d, cModificado, dModificado, n - 1),
  });

  return { cModificado, dModificado, solucion, pasosAdelante, pasosAtras, matricesProceso };
}

function construirMatrizModificada(a, b, c, d, cModificado, dModificado, ultimaFilaProcesada) {
  const n = dModificado.length;

  return d.map((terminoIndependiente, fila) => {
    const filaMatriz = new Array(n).fill(0);

    if (fila <= ultimaFilaProcesada) {
      filaMatriz[fila] = 1;
      if (fila < n - 1) filaMatriz[fila + 1] = cModificado[fila];
      return [...filaMatriz, dModificado[fila]];
    }

    filaMatriz[fila] = b[fila];
    if (fila > 0) filaMatriz[fila - 1] = a[fila];
    if (fila < n - 1) filaMatriz[fila + 1] = c[fila];
    return [...filaMatriz, terminoIndependiente];
  });
}

function formatearNumero(valor) {
  const redondeado = Math.abs(valor) < 1e-12 ? 0 : valor;
  return new Intl.NumberFormat("es-BO", {
    maximumFractionDigits: 8,
  }).format(redondeado);
}

function mostrarSolucion(valores) {
  contenedorSolucion.className = "solution-list";
  contenedorSolucion.innerHTML = valores
    .map(
      (valor, indice) => `
        <div class="solution-item">
          <span>x<sub>${indice + 1}</sub></span>
          <strong>${formatearNumero(valor)}</strong>
        </div>
      `
    )
    .join("");
}

function mostrarPasos(resultado) {
  const avance = resultado.pasosAdelante
    .map(
      (paso) => `
        <article class="step-card">
          <span class="step-title">Fila ${paso.indice}</span>
          <code>denominador = ${formatearNumero(paso.denominador)}
c'${paso.indice} = ${formatearNumero(paso.cPrima)}
d'${paso.indice} = ${formatearNumero(paso.dPrima)}</code>
        </article>
      `
    )
    .join("");

  const retroceso = resultado.pasosAtras
    .map(
      (paso) => `
        <article class="step-card gold">
          <span class="step-title">Sustitucion: x${paso.indice}</span>
          <code>${paso.expresion}
x${paso.indice} = ${formatearNumero(paso.valor)}</code>
        </article>
      `
    )
    .join("");

  contenedorPasos.className = "steps";
  contenedorPasos.innerHTML = avance + retroceso;
}

function mostrarMatrices(matrices) {
  contenedorMatrices.className = "matrix-steps";
  contenedorMatrices.innerHTML = matrices
    .map(
      (pasoMatriz) => `
        <article class="matrix-card">
          <span class="matrix-title">${pasoMatriz.titulo}</span>
          <div class="matrix-table-wrap">
            <table class="matrix-table">
              <tbody>
                ${pasoMatriz.matriz
                  .map(
                    (fila) => `
                      <tr>
                        ${fila
                          .map(
                            (valor, indice) =>
                              `<td class="${indice === fila.length - 1 ? "divider" : ""}">${formatearNumero(valor)}</td>`
                          )
                          .join("")}
                      </tr>
                    `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </article>
      `
    )
    .join("");
}

function mostrarMensaje(texto, tipo) {
  cajaMensaje.textContent = texto;
  cajaMensaje.className = `message show ${tipo}`;
}

function limpiarResultados() {
  cajaMensaje.className = "message";
  cajaMensaje.textContent = "";
  contenedorSolucion.className = "solution-list empty-state";
  contenedorSolucion.textContent = "Ingresa los datos y presiona Resolver.";
  contenedorPasos.className = "steps empty-state";
  contenedorPasos.textContent = "Aqui apareceran los coeficientes modificados y la sustitucion.";
  contenedorMatrices.className = "matrix-steps empty-state";
  contenedorMatrices.textContent = "Aqui se mostrara la matriz original y las matrices modificadas.";
}

function resolverSistema() {
  try {
    const { a, b, c, d } = leerSistema();
    const resultado = resolverThomas(a, b, c, d);
    mostrarSolucion(resultado.solucion);
    mostrarPasos(resultado);
    mostrarMatrices(resultado.matricesProceso);
    mostrarMensaje("Sistema resuelto correctamente.", "success");
  } catch (error) {
    limpiarResultados();
    mostrarMensaje(error.message, "error");
  }
}

botonDisminuirOrden.addEventListener("click", () => cambiarOrden(limitarOrden(entradaOrden.value) - 1));
botonAumentarOrden.addEventListener("click", () => cambiarOrden(limitarOrden(entradaOrden.value) + 1));
entradaOrden.addEventListener("change", () => cambiarOrden(entradaOrden.value));
botonResolver.addEventListener("click", resolverSistema);
botonCargarEjemplo.addEventListener("click", cargarEjemplo);
botonLimpiar.addEventListener("click", limpiarValores);
botonModoMatriz.addEventListener("click", () => cambiarModoEntrada("matriz"));
botonModoEcuacion.addEventListener("click", () => cambiarModoEntrada("ecuacion"));

cambiarOrden(entradaOrden.value);
cargarEjemplo();
