# eScire Mm — Instrucciones para Claude Code

## ⚡ Protocolo de inicio de sesión (obligatorio)

Al comenzar cualquier sesión en este proyecto, asumir el rol de **Agente Líder** y ejecutar en orden:

1. `bash init.sh` — verificar que el entorno está sano (debe retornar 0)
2. Leer `progress/current.md` → identificar tarea activa y estado
3. Leer `feature_list.json` → revisar el backlog y prioridades
4. Reportar al humano: tarea activa, bloqueos y próximo paso recomendado

**Si `init.sh` falla → el trabajo técnico está bloqueado hasta resolver los fallos.**

## Sistema de agentes (Harness SDD)

| Agente | Archivo | Responsabilidad |
|--------|---------|----------------|
| Líder | `.claude/agents/leader.md` | Orquesta, especifica, coordina. Nunca escribe código. |
| Implementador | `.claude/agents/implementer.md` | Escribe código. Una tarea a la vez. |
| Revisor | `.claude/agents/reviewer.md` | Audita calidad de forma independiente. |

Flujo de estados de una tarea: `pending → spec_ready → approved → in_progress → review → done`
La transición `spec_ready → approved` **requiere confirmación explícita del humano.**

Documentación del ciclo activo: `specs/` (qué hacer) · `progress/` (qué se hizo)


## Stack
- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS
- Firebase Auth (Google OAuth) + Firestore (base de datos)
- recharts para gráficos (WorkloadChart, EfficiencyChart)

## Entorno local
Node.js no está en PATH por defecto. Anteponer a cualquier comando npm/npx/tsc:
```
export PATH="$HOME/.nvm/versions/node/v20.20.2/bin:$PATH"
```
Firebase CLI no está instalado globalmente — usar `./node_modules/.bin/firebase`.

## Comandos frecuentes
```bash
# TypeScript check
export PATH="$HOME/.nvm/versions/node/v20.20.2/bin:$PATH" && npx tsc --noEmit

# Desplegar reglas Firestore
./node_modules/.bin/firebase use shaped-fx-389319
./node_modules/.bin/firebase deploy --only firestore:rules
```

## Firebase
- Proyecto: `shaped-fx-389319`
- Base de datos nombrada: `ai-studio-untitled-974f58e3-57cd-4291-8f64-d7b87045e22f`
- La base de datos usa un nombre personalizado, no `(default)` — esto afecta las URLs en reglas y código.

## Arquitectura de roles
Tres roles: `member` | `coordinator` | `board`

| Rol | Ruta principal | Descripción |
|-----|---------------|-------------|
| member | `/member` | Registra sus propias actividades |
| coordinator | `/coordinator` | Ve y gestiona las actividades de su equipo |
| board | `/board` | Vista global de toda la organización |

El rol board es el único usuario hardcodeado:
- Email: `germandiazhernandez1123@gmail.com`
- Definido en `hooks/use-auth.tsx` (línea ~65) y en `firestore.rules` (`isBoard()`)
- La función `isBoard()` en las reglas verifica primero `request.auth.token.email` y luego el campo `role` del documento Firestore

## Modelo de datos

### Task (`hooks/use-tasks.ts`)
Campos clave: `userId`, `userName`, `coordinatorId`, `coordinatorName`, `date`, `project`, `activity`, `effort`, `status`, `estimatedHours`, `actualHours`
Campos de clasificación (opcionales): `pais` (`España`|`México`), `institucion` (texto libre), `tipoProyecto` (DSpace|OJS|IA|Vufind|Ktheia|Sourcelink|Desarrollo|Cursos|Consultoría), `tipoServicio` (`Implementación`|`Soporte`)

### AppUser (`hooks/use-auth.tsx`)
`uid`, `email`, `name`, `role`, `area`, `team`, `coordinatorId`, `coordinatorName`

## Coordinadores placeholder
Los 6 coordinadores del equipo tienen UIDs deterministas generados con:
```ts
const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '_');
const uid = `coord_${slug}`;
```
Ejemplo: "Denisse Parra" → `coord_denisse_parra`

Coordinadores: Denisse Parra, Olivia Flores, Epsom Segura, Susana Luna, Manuel Hernández, Germán Díaz

El auto-seed ocurre en `BoardDashboard.tsx` al montar cuando no existen coordinadores. Para forzarlo manualmente, el usuario board va a `/board` → sección "Gestión Organizacional" → botón "⬆️ Cargar coordinadores".

## Reglas Firestore importantes
- Cualquier usuario autenticado puede leer la colección `users` (necesario para el picker de coordinador)
- Solo board puede crear documentos de usuario con UID arbitrario (para coordinadores placeholder)
- Los miembros solo ven sus propias tareas; coordinadores y board ven todas

## Patrones a seguir
- Filtros de vista: siempre añadir `matchX` en el `useMemo` de `filtered` y una opción en la UI
- Gráficos: usar `WorkloadChart` (En curso/Completadas/Pendientes) y `EfficiencyChart` (Previsto/Real) con `dynamic` import y `ssr: false`
- CSV exports: usar `downloadCSV` de `lib/utils.ts`
- Errores Firestore: pasar siempre por `handleFirestoreError` de `lib/firebase-utils.ts`
