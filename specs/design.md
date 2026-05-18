# Diseño Técnico — [ID] [Nombre de la Característica]

> **Instrucciones para el Líder:** Completar este documento DESPUÉS de que los requisitos estén aprobados
> y ANTES de activar al Implementador. La calidad de este documento determina la calidad de la implementación.
> El Implementador no tomará decisiones de diseño; solo ejecutará lo que está aquí.

---

## 1. Resumen del impacto arquitectónico

**Tipo de cambio:** `nuevo componente` | `modificación de existente` | `nuevo hook` | `cambio de modelo` | `reglas Firestore`
**Riesgo:** `bajo` | `medio` | `alto`
**Reversibilidad:** `fácil` | `requiere migración de datos` | `irreversible`

---

## 2. Archivos a modificar o crear

<!-- Lista exhaustiva. El Implementador NO debe tocar archivos fuera de esta lista.
     Si durante la implementación se detecta que falta un archivo, debe notificar al Líder antes de continuar. -->

| Archivo | Acción | Motivo |
|---|---|---|
| `components/dashboard/XxxPanel.tsx` | `crear` | Panel principal de la característica |
| `hooks/use-xxx.ts` | `modificar` | Añadir campo `xxx` al tipo `Task` |
| `firestore.rules` | `modificar` | Nueva regla de acceso para `xxx` |

---

## 3. Cambios en el modelo de datos

### Firestore — Colección `tasks`
```typescript
// Campos nuevos a añadir al tipo Task en hooks/use-tasks.ts
xxx?: string;          // Descripción del campo y valores válidos
yyy?: 'A' | 'B' | 'C'; // Enum con valores permitidos
```

### Firestore — Reglas (`firestore.rules`)
```javascript
// Nueva regla o modificación:
allow xxx: if [condición];
```

---

## 4. Diseño de componentes

### Componente nuevo: `XxxComponent`
**Ubicación:** `components/[carpeta]/XxxComponent.tsx`
**Tipo:** `"use client"` | Server Component

**Props:**
```typescript
interface XxxComponentProps {
  // Definir cada prop con su tipo y descripción
  items: Task[];
  onUpdate: (id: string, updates: Partial<Task>) => Promise<void>;
}
```

**Estado interno:**
```typescript
const [xxxFilter, setXxxFilter] = useState<string>('all');
// Explicar cada pieza de estado y por qué vive aquí
```

**Lógica clave:**
```typescript
// Describir el useMemo principal o la lógica de filtrado
const filtered = useMemo(() => {
  return items.filter(t => {
    const matchXxx = xxxFilter === 'all' || t.xxx === xxxFilter;
    return matchXxx;
  });
}, [items, xxxFilter]);
```

---

## 5. Cambios en componentes existentes

### `components/dashboard/BoardDashboard.tsx`
- **Línea ~XX:** Añadir estado `xxxFilter`
- **Línea ~XX:** Añadir `matchXxx` en el `useMemo` de `filtered`
- **Línea ~XX:** Añadir selector de filtro en la sección de filtros avanzados
- **`clearFilters`:** Añadir `setXxxFilter('all')`
- **`activeFilterCount`:** Incluir `xxxFilter` en el array de verificación

---

## 6. Decisiones técnicas

<!-- Documentar las alternativas consideradas y por qué se eligió esta implementación.
     Esto evita que el Implementador tome decisiones de diseño implícitas. -->

| Decisión | Alternativas descartadas | Razón de la elección |
|---|---|---|
| Usar `useMemo` para el filtrado | Filtrar en el servidor | El filtrado es inmediato y no requiere round-trip |
| Estado en el componente padre | Context API | Solo afecta a un árbol de componentes |

---

## 7. Impacto en otros componentes (lectura únicamente)

<!-- Componentes que LEEN los datos modificados pero NO deben ser cambiados en esta tarea.
     El Implementador debe verificar que no se rompen. -->

- `components/tasks/TaskCard.tsx` — Muestra los campos de Task; verificar que los nuevos campos opcionales no rompen el render
- `lib/utils.ts` → `downloadCSV` — Verificar que los nuevos campos se incluyen en el export CSV si aplica

---

## 8. Checklist de diseño (Líder verifica antes de activar al Implementador)

- [ ] Todos los archivos afectados están listados en la sección 2
- [ ] El modelo de datos está definido con tipos TypeScript completos
- [ ] Las decisiones de diseño están documentadas
- [ ] No hay dependencias circulares entre los componentes nuevos y existentes
- [ ] El impacto en otros componentes está identificado
