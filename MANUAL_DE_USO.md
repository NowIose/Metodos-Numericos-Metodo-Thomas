# Manual de uso del software - Metodo de Thomas

## 1. Objetivo del software

Este software permite resolver sistemas de ecuaciones lineales tridiagonales mediante el metodo de Thomas. El metodo se usa cuando la matriz del sistema solo tiene valores en tres diagonales:

- Diagonal inferior: `a`
- Diagonal principal: `b`
- Diagonal superior: `c`

El sistema tiene la forma:

```text
A x = d
```

Donde `A` es una matriz tridiagonal, `x` es el vector de incognitas y `d` es el vector de terminos independientes.

## 2. Como abrir el software

1. Abre la carpeta del proyecto.
2. Abre el archivo `index.html` en un navegador web.
3. No se necesita instalar backend, base de datos ni servidor.

El proyecto funciona completamente en el frontend usando HTML, CSS y JavaScript.

## 3. Partes principales de la interfaz

La pantalla tiene las siguientes secciones:

- Panel informativo: muestra el nombre del metodo, su complejidad `O(n)` y las diagonales que usa.
- Numero de ecuaciones: permite elegir el tamano del sistema.
- Modo de entrada: permite elegir entre ingresar datos por matriz o por ecuaciones.
- Tabla de coeficientes: permite ingresar directamente los valores de `a`, `b`, `c` y `d`.
- Entrada por ecuaciones: permite escribir ecuaciones usando variables como `x1`, `x2`, `x3`.
- Botones de accion: permiten cargar un ejemplo, limpiar la tabla o resolver el sistema.
- Vector solucion: muestra los valores finales de `x`.
- Calculo paso a paso: muestra la eliminacion hacia adelante y la sustitucion hacia atras.
- Forma matricial: muestra la matriz aumentada original y las matrices modificadas durante el proceso.

## 4. Como ingresar los datos

Primero selecciona el orden del sistema con el campo `Orden del sistema`. Tambien puedes usar los botones `-` y `+`.

Despues elige el modo de entrada:

- `Matriz`: para ingresar directamente las diagonales `a`, `b`, `c` y el vector `d`.
- `Ecuaciones`: para escribir cada ecuacion del sistema.

### Entrada por matriz

Luego llena la tabla:

- `a_i`: coeficiente de la diagonal inferior.
- `b_i`: coeficiente de la diagonal principal.
- `c_i`: coeficiente de la diagonal superior.
- `d_i`: termino independiente.

La primera fila de `a` se bloquea automaticamente porque no existe elemento inferior en la primera ecuacion. Por eso `a_1 = 0`.

La ultima fila de `c` se bloquea automaticamente porque no existe elemento superior en la ultima ecuacion. Por eso `c_n = 0`.

### Entrada por ecuaciones

En este modo escribe una ecuacion por fila. Usa variables con subindice numerico escrito como texto:

```text
x1, x2, x3, ...
```

Ejemplos validos:

```text
2x1 - x2 = 1
-x1 + 2x2 - x3 = 0
-x2 + 2x3 - x4 = 0
```

El sistema debe seguir siendo tridiagonal. Eso significa que cada ecuacion solo puede relacionarse con la variable de la fila, la variable anterior y la variable siguiente.

## 5. Botones disponibles

### Cargar ejemplo

Carga un sistema tridiagonal de 4 ecuaciones ya preparado. Sirve para probar rapidamente el funcionamiento del programa.

### Limpiar

Borra los valores ingresados y reinicia las areas de resultado.

### Resolver

Lee los valores ingresados, aplica el metodo de Thomas y muestra:

- El vector solucion.
- Los coeficientes modificados `c'` y `d'`.
- El proceso de sustitucion hacia atras.
- La matriz aumentada original y las matrices equivalentes generadas en la eliminacion.

## 6. Ejemplo incluido

El ejemplo cargado por el software corresponde a:

```text
2x1 - x2       = 1
-x1 + 2x2 - x3 = 0
     -x2 + 2x3 - x4 = 0
          -x3 + 2x4 = 1
```

En forma de vectores:

```text
a = [0, -1, -1, -1]
b = [2, 2, 2, 2]
c = [-1, -1, -1, 0]
d = [1, 0, 0, 1]
```

La solucion esperada es:

```text
x1 = 1
x2 = 1
x3 = 1
x4 = 1
```

## 7. Errores que puede mostrar el software

El software valida algunos casos importantes:

- Si falta un numero en la tabla, muestra el campo donde falta el dato.
- Si el primer pivote `b1` es cero, no puede iniciar el metodo.
- Si un pivote modificado durante el proceso se vuelve cero, el sistema no puede resolverse con esta implementacion directa del metodo de Thomas.

## 8. Recomendaciones de uso

- Usa el metodo solamente para matrices tridiagonales.
- Verifica que la diagonal principal `b` tenga valores adecuados para evitar pivotes cero.
- Si el sistema no es tridiagonal, este software no es el metodo correcto para resolverlo.
- Para entregar el proyecto, puedes mostrar el ejemplo cargado y luego resolver un sistema ingresado manualmente.
