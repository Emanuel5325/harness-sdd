# Design — 68-prohibir-volver-lint-o-format-a-tbd-para-evitar-su-fail

> En los comandos, `N=68-prohibir-volver-lint-o-format-a-tbd-para-evitar-su-fail`. Se
> ejecutan en Git Bash desde la raíz del repositorio.

## 1. Estado de partida

- Con `lint` o `format` en `tbd`, `init` solo imprime un `[WARN]`. Pasar de un comando a
  `tbd` quita el `[FAIL]` sin corregir nada, e `init` no lo detecta: no guarda estado.
- La regla equivalente existe para `audit` (`docs/verification.md`, «Las dos salidas del
  `[FAIL]`»; `reviewer.md`, «Salidas del `[FAIL]`») y para `coverage` (`implementer.md`,
  «Cobertura del 100%»). Para `lint` y `format` no hay ninguna.

## 2. Archivos

| Archivo | Cambio | Cómo | R<n> |
|---------|--------|------|------|
| `docs/verification.md` | Un párrafo nuevo en «Linter y formato» (§3.1) | `Edit` en su sitio (protegido, no de enforcement) | R1 |
| `.claude/agents/reviewer.md` | Paso 5 del protocolo y una sección nueva (§3.2) | Draft de enforcement: `specs/$N/draft/_claude/agents/reviewer.md.draft` | R2 |

Sin scripts, firmas ni excepciones nuevas. `docs/index.md` no cambia: no se añade ni se
retira ningún término.

## 3. Textos

### 3.1 `docs/verification.md`, «Linter y formato»

Tras el párrafo «**Quién corrige.**», que no cambia, y antes de «#### Auditoría: contrato
e informe»:

```markdown
**Prohibido volver a `tbd`.** Si `lint` o `format` ya tiene un comando, el
`implementer` no lo vuelve a `tbd` para evitar su `[FAIL]`: corrige la causa. `init`
no distingue ese cambio, porque con `tbd` solo avisa; el `reviewer` lo rechaza si
ningún `R<n>` del spec lo pide.
```

### 3.2 `.claude/agents/reviewer.md`

**Paso 5 del «Protocolo».** Actual:

```markdown
5. **Dependencias y cobertura:** aplica «Salidas del `[FAIL]`», «Remediación»,
   «Tests de cobertura» y «Forma de la cobertura» (abajo).
```

Nuevo:

```markdown
5. **Dependencias, cobertura, linter y formato:** aplica «Salidas del `[FAIL]`»,
   «Remediación», «Tests de cobertura», «Forma de la cobertura» y «Linter y
   formato» (abajo).
```

**Sección nueva**, entre «Forma de la cobertura» y «Formato del veredicto»:

```markdown
## Linter y formato

Emite `CHANGES_REQUESTED` si el diff de la feature (**incluido su draft**) cambia a
`tbd` el valor `lint` o `format` de una entrada de `dev_commands` y ningún `R<n>` del
spec lo pide (`docs/verification.md`, «Linter y formato»).
```

La plantilla del veredicto no cambia: el rechazo se anota en «Cambios requeridos».

## 4. Alternativas descartadas

| Alternativa | Por qué se descarta |
|-------------|---------------------|
| Que `init` o la CI detecten el cambio comparando con `origin/main` | El issue pide dos reglas escritas. Además, el script no sabe si un `R<n>` pide el cambio; la regla de `audit` tampoco se automatizó |
| Añadir `lint` y `format` a la viñeta de `audit` en «Salidas del `[FAIL]`» de `reviewer.md` | Esa sección trata solo de vulnerabilidades, y su viñeta rechaza a veces aunque un `R<n>` lo pida. Aquí basta con que un `R<n>` lo pida |

## 5. Verificación

Antes de la promoción, V2 se hace sobre la raíz de `draft_flow.mjs stage`.

| V | Comprobación | Resultado esperado | R<n> |
|---|--------------|--------------------|------|
| V1 | Lectura de `docs/verification.md`, «Linter y formato» | El párrafo de §3.1, tras «Quién corrige» | R1 |
| V2 | Lectura de `.claude/agents/reviewer.md`, «Protocolo» paso 5 y «Linter y formato» | Los textos nuevos de §3.2 | R2 |
| V3 | `diff .claude/agents/reviewer.md specs/$N/draft/_claude/agents/reviewer.md.draft` (antes de la promoción) | Solo los dos cambios de §3.2 | R2, R3 |
| V4 | `git diff --name-only --merge-base origin/main -- . ':!specs'` y `node scripts/draft_flow.mjs check $N` (antes de la promoción) | Solo `docs/verification.md`; `[PEND]  .claude/agents/reviewer.md (modificado)` como único destino, código 1 | R3 |

`./init.sh` termina con código 0 en la raíz de `stage` y en el repositorio.

**Tras la promoción** solo hacen falta `check` y `./init.sh` (`docs/verification.md`,
«Comprobación posterior a la promoción»). No aplica la prueba con agentes reales: no
cambian el guard, los permisos ni los hooks.
