# Explicacion del codigo - Metodo de Thomas

## 1. Estructura general del proyecto

El proyecto esta compuesto por tres archivos principales:

- `index.html`: define la estructura visual de la pagina.
- `styles.css`: contiene el diseno, colores, distribucion responsive y estilos de la interfaz.
- `app.js`: contiene la logica de interaccion y la implementacion manual del metodo de Thomas.

No existe backend ni base de datos. Todo se ejecuta directamente en el navegador.

## 2. Archivo `index.html`

Este archivo crea la interfaz del software. Sus partes principales son:

- Un panel lateral con el titulo `Metodo de Thomas`.
- Un control para seleccionar el orden del sistema.
- Un selector de modo para ingresar por matriz o por ecuaciones.
- Una tabla donde se ingresan los coeficientes `a`, `b`, `c` y `d`.
- Una lista de entradas para escribir ecuaciones.
- Botones para cargar ejemplo, limpiar y resolver.
- Una seccion para mostrar el vector solucion.
- Una seccion para mostrar el procedimiento paso a paso.
- Una seccion para mostrar el proceso en forma de matriz aumentada.

## 3. Archivo `styles.css`

Este archivo se encarga de la apariencia del programa. Define los colores, paneles, tabla de coeficientes, selector de modo, entradas de ecuaciones, botones, mensajes, resultados y matrices aumentadas.

## 4. Archivo `app.js`

Este archivo contiene toda la funcionalidad del programa. Las variables y funciones principales estan escritas en espanol para que el codigo sea mas entendible.

Ejemplos de referencias a elementos HTML:

```javascript
const contenedorFilas = document.querySelector("#coefficientRows");
const entradaOrden = document.querySelector("#size");
const botonResolver = document.querySelector("#solve");
```

Aunque algunos `id` del HTML siguen en ingles, las variables internas del JavaScript estan en espanol.

## 5. Control del orden del sistema

La constante `ORDEN_MINIMO` define el minimo de ecuaciones permitido:

```javascript
const ORDEN_MINIMO = 2;
```

La constante `ORDEN_MAXIMO` define el maximo:

```javascript
const ORDEN_MAXIMO = 10;
```

La funcion `limitarOrden(valor)` convierte el valor ingresado a numero entero y se asegura de que este dentro del rango permitido.

La funcion `cambiarOrden(orden)` actualiza el orden del sistema, vuelve a dibujar las filas de entrada y limpia los resultados anteriores.

## 6. Modos de entrada

El programa maneja dos modos:

- `matriz`: entrada directa por diagonales.
- `ecuacion`: entrada por ecuaciones escritas.

La variable `modoEntrada` guarda el modo activo. La funcion `cambiarModoEntrada(modo)` cambia visualmente entre ambos paneles.

## 7. Generacion dinamica de filas

La funcion `dibujarFilas(orden)` crea:

- Las filas de la tabla para ingresar `a`, `b`, `c` y `d`.
- Las filas para escribir ecuaciones como `2x1 - x2 = 1`.

Tambien bloquea automaticamente `a1` y `cn`, porque esos valores no existen en una matriz tridiagonal.

La funcion `crearTextoGuiaEcuacion(indice, orden)` genera el texto de ayuda que aparece dentro de cada campo de ecuacion.

## 8. Lectura de datos

La funcion `leerSistema()` decide desde donde leer los datos:

```javascript
return modoEntrada === "matriz" ? leerSistemaDesdeMatriz() : leerSistemaDesdeEcuaciones();
```

Cuando se usa matriz, `leerSistemaDesdeMatriz()` recorre la tabla y construye los vectores `a`, `b`, `c` y `d`.

Cuando se usan ecuaciones, `leerSistemaDesdeEcuaciones()` llama a `interpretarEcuacion()` para extraer los coeficientes de cada variable.

La funcion `interpretarCoeficiente(valor)` permite leer coeficientes implicitos. Por ejemplo:

- `x1` se interpreta como `1x1`.
- `-x2` se interpreta como `-1x2`.

## 9. Validacion tridiagonal

En el modo ecuaciones, el programa valida que cada fila solo use:

- La variable anterior.
- La variable de la fila.
- La variable siguiente.

Si aparece una variable fuera de esas posiciones, se muestra un error porque el sistema no cumple la forma tridiagonal.

## 10. Implementacion del metodo de Thomas

La funcion principal del algoritmo es:

```javascript
function resolverThomas(a, b, c, d)
```

Recibe:

- `a`: diagonal inferior.
- `b`: diagonal principal.
- `c`: diagonal superior.
- `d`: terminos independientes.

Internamente crea:

```javascript
const cModificado = new Array(n).fill(0);
const dModificado = new Array(n).fill(0);
const solucion = new Array(n).fill(0);
```

Donde:

- `cModificado` representa los coeficientes `c'`.
- `dModificado` representa los terminos `d'`.
- `solucion` representa el vector final `x`.

## 11. Eliminacion hacia adelante

Primero se normaliza la primera fila:

```javascript
cModificado[0] = c[0] / b[0];
dModificado[0] = d[0] / b[0];
```

Luego se procesan las filas siguientes:

```javascript
const denominador = b[i] - a[i] * cModificado[i - 1];
cModificado[i] = i === n - 1 ? 0 : c[i] / denominador;
dModificado[i] = (d[i] - a[i] * dModificado[i - 1]) / denominador;
```

Los datos de esta etapa se guardan en `pasosAdelante`.

## 12. Sustitucion hacia atras

Primero se obtiene la ultima incognita:

```javascript
solucion[n - 1] = dModificado[n - 1];
```

Luego se calcula desde abajo hacia arriba:

```javascript
solucion[i] = dModificado[i] - cModificado[i] * solucion[i + 1];
```

Los datos de esta etapa se guardan en `pasosAtras`.

## 13. Calculo en forma matricial

La funcion `construirMatrizAumentada(a, b, c, d)` crea la matriz original `[A|d]`.

La funcion `construirMatrizModificada(...)` crea las matrices equivalentes durante la eliminacion hacia adelante.

Todas las matrices del procedimiento se guardan en `matricesProceso` y se muestran con `mostrarMatrices(matrices)`.

## 14. Mostrar resultados

Las funciones de salida son:

- `mostrarSolucion(valores)`: muestra el vector solucion.
- `mostrarPasos(resultado)`: muestra los calculos con `c'`, `d'` y sustitucion.
- `mostrarMatrices(matrices)`: muestra el proceso como matrices aumentadas.
- `mostrarMensaje(texto, tipo)`: muestra mensajes de exito o error.

La funcion `formatearNumero(valor)` mejora la presentacion de los numeros.

## 15. Flujo completo del programa

El flujo al presionar `Resolver` es:

1. `resolverSistema()` se ejecuta.
2. `leerSistema()` obtiene los vectores `a`, `b`, `c` y `d`.
3. `resolverThomas(a, b, c, d)` aplica el metodo.
4. `mostrarSolucion(resultado.solucion)` muestra el vector solucion.
5. `mostrarPasos(resultado)` muestra el procedimiento numerico.
6. `mostrarMatrices(resultado.matricesProceso)` muestra las matrices del proceso.
7. `mostrarMensaje()` indica si el sistema se resolvio correctamente.

Si ocurre un error, se llama a `limpiarResultados()` y se muestra el mensaje correspondiente.

## 16. Eventos de la interfaz

Al final del archivo se conectan los botones con sus funciones:

```javascript
botonDisminuirOrden.addEventListener("click", () => cambiarOrden(limitarOrden(entradaOrden.value) - 1));
botonAumentarOrden.addEventListener("click", () => cambiarOrden(limitarOrden(entradaOrden.value) + 1));
entradaOrden.addEventListener("change", () => cambiarOrden(entradaOrden.value));
botonResolver.addEventListener("click", resolverSistema);
botonCargarEjemplo.addEventListener("click", cargarEjemplo);
botonLimpiar.addEventListener("click", limpiarValores);
botonModoMatriz.addEventListener("click", () => cambiarModoEntrada("matriz"));
botonModoEcuacion.addEventListener("click", () => cambiarModoEntrada("ecuacion"));
```

## 17. Inicializacion

El programa inicia con:

```javascript
cambiarOrden(entradaOrden.value);
cargarEjemplo();
```

Esto crea la tabla inicial y carga automaticamente un ejemplo para probar el metodo.
