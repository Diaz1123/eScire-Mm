# Especificación de Requisitos — [ID] [Nombre de la Característica]

> **Instrucciones para el Líder:** Rellenar este documento antes de presentar la spec al humano para aprobación.
> Usar exclusivamente la notación EARS para los requisitos funcionales.
> Borrar estas instrucciones al completar el documento.

---

## 1. Contexto y motivación

<!-- ¿Por qué se necesita esta característica? ¿Qué problema del usuario resuelve?
     Ser concreto: mencionar el rol afectado (member / coordinator / board) y el flujo actual vs. el esperado. -->

**Rol(es) afectado(s):** `member` | `coordinator` | `board`
**Problema actual:** [descripción del estado actual]
**Resultado esperado:** [descripción del estado deseado]

---

## 2. Historia de usuario

```
Como [rol],
quiero [acción],
para [beneficio concreto].
```

---

## 3. Requisitos funcionales (notación EARS)

### Sintaxis de referencia EARS
| Patrón | Cuándo usar |
|---|---|
| `WHEN [evento] THEN [respuesta]` | Comportamiento reactivo a una acción del usuario |
| `IF [condición] THEN [respuesta]` | Comportamiento condicional |
| `WHILE [estado] THE SYSTEM SHALL [acción]` | Comportamiento continuo |
| `WHERE [característica existe] THE SYSTEM SHALL [acción]` | Característica opcional |
| `THE SYSTEM SHALL [acción]` | Comportamiento incondicional |

### Requisitos

**RF-01:** WHEN [condición de disparo]
THEN THE SYSTEM SHALL [comportamiento exacto, medible]

**RF-02:** IF [condición previa no satisfecha]
THEN THE SYSTEM SHALL [comportamiento de error o alternativo]

**RF-03:** WHILE [contexto activo]
THE SYSTEM SHALL [comportamiento continuo]

<!-- Añadir tantos RF-XX como sean necesarios. Cada requisito debe ser verificable de forma independiente. -->

---

## 4. Criterios de aceptación

Lista de comprobación binaria (sí/no) que el Revisor usará durante la auditoría:

- [ ] RF-01: [descripción del criterio verificable]
- [ ] RF-02: [descripción del criterio verificable]
- [ ] RF-03: [descripción del criterio verificable]

---

## 5. Requisitos no funcionales

- **Rendimiento:** [ej. "El filtro debe responder en < 100ms (useMemo, sin llamadas a Firebase)"]
- **Seguridad Firestore:** [ej. "Solo usuarios con rol board pueden crear coordinadores placeholder"]
- **Responsividad:** [ej. "El componente debe ser usable en viewport de 375px"]
- **Accesibilidad:** [ej. "N/A para esta característica"]

---

## 6. Requisitos excluidos (out of scope)

<!-- Ser explícito sobre qué NO debe implementarse para evitar scope creep -->
- [Característica relacionada pero excluida] — Motivo: [razón]

---

## 7. Dependencias y precondiciones

- [ ] [Característica o tarea previa que debe estar completa]
- [ ] [Dato que debe existir en Firestore]
- [ ] [Hook o componente que debe existir]
