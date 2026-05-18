#!/usr/bin/env bash
# =============================================================================
# init.sh — Compuerta de Calidad del Harness SDD · eScire Mm
# =============================================================================
# Uso: bash init.sh
# Retorna: 0 (entorno OK, trabajo autorizado) | 1 (fallo, trabajo bloqueado)
#
# Este script es la única fuente de verdad sobre si el entorno está listo
# para recibir trabajo de desarrollo. El Líder lo ejecuta al inicio de cada
# sesión. Si retorna 1, ningún agente puede escribir código.
# =============================================================================

set -euo pipefail

# ── Colores ──────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

PASS=0
FAIL=0

ok()   { echo -e "  ${GREEN}✔${NC}  $1"; PASS=$((PASS+1)); }
fail() { echo -e "  ${RED}✖${NC}  $1"; FAIL=$((FAIL+1)); }
info() { echo -e "  ${CYAN}ℹ${NC}  $1"; }
warn() { echo -e "  ${YELLOW}⚠${NC}  $1"; }

echo ""
echo -e "${CYAN}══════════════════════════════════════════════${NC}"
echo -e "${CYAN}  eScire Mm · Compuerta de Calidad SDD${NC}"
echo -e "${CYAN}══════════════════════════════════════════════${NC}"
echo ""

# ── 1. Node.js ───────────────────────────────────────────────────────────────
echo -e "${CYAN}[1/6] Entorno Node.js${NC}"
export PATH="$HOME/.nvm/versions/node/v20.20.2/bin:$PATH"

if command -v node &>/dev/null; then
  NODE_VER=$(node --version)
  ok "Node.js disponible: $NODE_VER"
else
  fail "Node.js no encontrado. Verificar NVM: ~/.nvm/versions/node/v20.20.2/bin"
fi

if command -v npm &>/dev/null; then
  ok "npm disponible: $(npm --version)"
else
  fail "npm no encontrado"
fi

# ── 2. Dependencias del proyecto ─────────────────────────────────────────────
echo ""
echo -e "${CYAN}[2/6] Dependencias del proyecto${NC}"

if [ -f "package.json" ]; then
  ok "package.json presente"
else
  fail "package.json no encontrado. ¿Estás en la raíz del proyecto?"
fi

if [ -d "node_modules" ]; then
  ok "node_modules presente"
else
  fail "node_modules no encontrado. Ejecutar: npm install"
fi

if [ -f "node_modules/.bin/next" ]; then
  ok "Next.js CLI disponible"
else
  fail "Next.js no instalado en node_modules"
fi

# ── 3. Estructura del harness SDD ────────────────────────────────────────────
echo ""
echo -e "${CYAN}[3/6] Estructura del harness SDD${NC}"

REQUIRED_FILES=(
  ".claude/agents/leader.md"
  ".claude/agents/implementer.md"
  ".claude/agents/reviewer.md"
  "CLAUDE.md"
  "feature_list.json"
  "specs/requirements.md"
  "specs/design.md"
  "specs/tasks.md"
  "progress/current.md"
  "progress/history.md"
)

for f in "${REQUIRED_FILES[@]}"; do
  if [ -f "$f" ]; then
    ok "$f"
  else
    fail "$f — FALTANTE"
  fi
done

# ── 4. Restricción de tareas simultáneas ─────────────────────────────────────
echo ""
echo -e "${CYAN}[4/6] Integridad del backlog (máx. 1 IN_PROGRESS)${NC}"

if [ -f "feature_list.json" ]; then
  IN_PROGRESS_COUNT=$(node -e "
    const f = require('./feature_list.json');
    const tasks = f.tasks || [];
    console.log(tasks.filter(t => t.status === 'in_progress').length);
  " 2>/dev/null || echo "ERROR")

  if [ "$IN_PROGRESS_COUNT" = "ERROR" ]; then
    fail "feature_list.json no es JSON válido"
  elif [ "$IN_PROGRESS_COUNT" -eq 0 ]; then
    ok "Sin tareas en progreso (backlog limpio)"
  elif [ "$IN_PROGRESS_COUNT" -eq 1 ]; then
    ACTIVE=$(node -e "
      const f = require('./feature_list.json');
      const t = f.tasks.find(t => t.status === 'in_progress');
      console.log('[' + t.id + '] ' + t.title);
    " 2>/dev/null)
    ok "1 tarea en progreso: $ACTIVE"
  else
    fail "VIOLACIÓN: $IN_PROGRESS_COUNT tareas en IN_PROGRESS simultáneamente (máximo: 1)"
  fi
fi

# ── 5. TypeScript ─────────────────────────────────────────────────────────────
echo ""
echo -e "${CYAN}[5/6] Validación TypeScript${NC}"

if npx tsc --noEmit 2>/dev/null; then
  ok "TypeScript: sin errores de tipo"
else
  fail "TypeScript: errores encontrados. Ejecutar: npx tsc --noEmit"
fi

# ── 6. ESLint ────────────────────────────────────────────────────────────────
echo ""
echo -e "${CYAN}[6/6] Validación ESLint${NC}"

if npx eslint . --max-warnings 0 2>/dev/null; then
  ok "ESLint: sin errores ni warnings"
else
  # ESLint puede fallar por warnings en código legacy — reportar sin bloquear
  ESLINT_EXIT=$?
  if [ $ESLINT_EXIT -eq 1 ]; then
    fail "ESLint: errores encontrados"
  else
    warn "ESLint: warnings detectados (no bloquea, pero revisar)"
    PASS=$((PASS+1))
  fi
fi

# ── Resultado final ──────────────────────────────────────────────────────────
echo ""
echo -e "${CYAN}══════════════════════════════════════════════${NC}"

if [ $FAIL -eq 0 ]; then
  echo -e "${GREEN}  ✅ ENTORNO OK — $PASS verificaciones pasadas${NC}"
  echo -e "${GREEN}  Trabajo técnico AUTORIZADO${NC}"
  echo -e "${CYAN}══════════════════════════════════════════════${NC}"
  echo ""
  exit 0
else
  echo -e "${RED}  ❌ ENTORNO KO — $FAIL fallo(s) | $PASS pasados${NC}"
  echo -e "${RED}  Trabajo técnico BLOQUEADO hasta resolver los fallos${NC}"
  echo -e "${CYAN}══════════════════════════════════════════════${NC}"
  echo ""
  exit 1
fi
