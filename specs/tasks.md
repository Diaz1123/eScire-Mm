# Micro-tareas de Implementación — [ID] [Nombre de la Característica]

> **Instrucciones para el Líder:** Descomponer la implementación en tareas atómicas, ordenadas y secuenciales.
> Cada tarea debe poder completarse en 5-15 minutos y tener un resultado verificable.
> El Implementador las ejecuta en orden y marca cada una al completarla.
>
> **Instrucciones para el Implementador:** Ejecutar en el orden indicado.
> NO avanzar a la siguiente tarea hasta que la anterior esté verificada.
> Si una tarea bloquea, notificar al Líder antes de continuar.

---

## Estado de progreso

| Tarea | Descripción | Estado |
|---|---|---|
| T-01 | [descripción corta] | ⬜ Pendiente |
| T-02 | [descripción corta] | ⬜ Pendiente |
| T-03 | [descripción corta] | ⬜ Pendiente |

**Leyenda:** ⬜ Pendiente · 🔄 En progreso · ✅ Completada · ❌ Bloqueada

---

## Tareas detalladas

### T-01 — [Nombre de la micro-tarea]
**Archivo:** `[ruta/al/archivo.tsx]`
**Acción:** `crear` | `modificar` | `eliminar`

**Qué hacer exactamente:**
1. [Paso 1 concreto y verificable]
2. [Paso 2 concreto y verificable]

**Verificación:**
```bash
# Comando para verificar que esta tarea está completa
npx tsc --noEmit  # debe retornar 0
```

**Criterio de done:** [descripción binaria del resultado esperado]

---

### T-02 — [Nombre de la micro-tarea]
**Archivo:** `[ruta/al/archivo.ts]`
**Acción:** `modificar`
**Depende de:** T-01 (el tipo definido en T-01 debe existir)

**Qué hacer exactamente:**
1. [Paso 1]
2. [Paso 2]

**Verificación:**
```bash
npx tsc --noEmit
```

**Criterio de done:** [resultado esperado]

---

### T-03 — [Nombre de la micro-tarea]
**Archivo:** `[ruta/al/archivo.tsx]`
**Acción:** `modificar`
**Depende de:** T-01, T-02

**Qué hacer exactamente:**
1. [Paso 1]
2. [Paso 2]

**Verificación:**
```bash
# Verificación de TypeScript + ESLint
export PATH="$HOME/.nvm/versions/node/v20.20.2/bin:$PATH"
npx tsc --noEmit && npx eslint . --max-warnings 0
```

**Criterio de done:** [resultado esperado]

---

## Compuerta final (ejecutar al completar TODAS las tareas)

```bash
export PATH="$HOME/.nvm/versions/node/v20.20.2/bin:$PATH"
npx tsc --noEmit
npx eslint . --max-warnings 0
```

Si ambos retornan 0, el Implementador notifica al Líder:
> "Implementación completa. T-01 ✅ T-02 ✅ T-03 ✅. TypeScript OK. ESLint OK. Listo para revisión."
