# Design — 47-resolver-en-el-guard-las-rutas-absolutas-de-git-bash

## 1. Causa

El guard convierte todo destino en una ruta relativa a la raíz con `relativeToRoot`
(`scripts/harness_common.mjs`). En Windows, Node lee `/g/a/b` como
`<unidad actual>:/g/a/b`, no como `G:/a/b`, que es donde escribe Git Bash. La función
devuelve `null` («fuera del repositorio») y no se aplica ninguna regla: rutas
protegidas, archivos de enforcement, `agent_write_paths` ni scope.

La misma función resuelve la ruta de `Edit` y `Write` y los destinos de `PowerShell`.
Un payload `Write` con `/g/<raíz>/README.md` del `leader` también da 0 hoy (K24). No es
teórico: la herramienta `Read` de Claude Code abrió un archivo de este repositorio con
su ruta `/g/…`. Que `Write` la traduzca igual no se ha probado.

## 2. Archivos

| Archivo | Cambio | Cómo |
|---------|--------|------|
| `scripts/harness_common.mjs` | `relativeToRoot` y dos funciones internas (§3) | Draft de enforcement |
| `docs/enforcement.md` | Subsección nueva y una limitación (§4.1) | En su sitio |
| `docs/verification.md` | Filas nuevas en dos tablas del punto 3 (§4.2) | En su sitio |

`.claude/hooks/guard.mjs` no cambia: sus cinco usos de `relativeToRoot` reciben la
corrección. El otro uso, `stage` de `scripts/draft_flow.mjs`, tampoco cambia: le pasa
una ruta ya resuelta con unidad.

## 3. Cambio de `scripts/harness_common.mjs` (R1-R7)

Es el código del prototipo medido en §5:

```js
/**
 * Ruta de Windows (`G:/x`) de una ruta absoluta de Git Bash (`/g/x`, con '/'), o null si no lo es
 * o no se ejecuta en Windows. Sin esto, Node lee `/g/x` como `<unidad actual>:/g/x`.
 */
function gitBashDrivePath(p) {
  if (process.platform !== "win32" || !p.startsWith("/")) return null;
  const m = /^\/([A-Za-z])(\/[\s\S]*)?$/.exec(path.posix.normalize(p));
  return m ? `${m[1].toUpperCase()}:${m[2] || "/"}` : null;
}

/** Devuelve `p` relativo a `root` con '/' o null si queda fuera del repo. */
export function relativeToRoot(p, root) {
  if (!p) return null;
  const normalized = String(p).replaceAll("\\", "/");
  const rootAbs = realpathLoose(root);
  // Primero como la lee Git Bash; si así queda fuera, como la lee Windows (fail-closed).
  const drivePath = gitBashDrivePath(normalized);
  const rel = drivePath === null ? null : relativeInside(drivePath, rootAbs);
  if (rel !== null) return rel;
  const isAbs = path.isAbsolute(normalized) || /^[A-Za-z]:\//.test(normalized);
  return relativeInside(isAbs ? normalized : path.join(rootAbs, normalized), rootAbs);
}

/** Ruta absoluta `p` relativa a `rootAbs` (ya resuelta) con '/', o null si queda fuera. */
function relativeInside(p, rootAbs) {
  const full = realpathLoose(p);
  const rel = path.relative(rootAbs, full).replaceAll("\\", "/");
  if (path.isAbsolute(rel) || /^[A-Za-z]:/.test(rel)) return null;
  if (rel === ".." || rel.startsWith("../")) return null;
  return rel === "" ? "." : rel;
}
```

- **`path.posix.normalize` antes de buscar la unidad:** Git Bash también acepta
  `/g/../g/a`, `/usr/../g/a` y `///g/a` (comprobado con `ls`).
- **Segunda lectura:** si la de Git Bash queda fuera, se conserva la de hoy. Así, ninguna
  ruta que hoy cae dentro del repositorio pasa a estar fuera.
- **Firmas y excepciones:** `relativeToRoot` conserva su firma y su resultado;
  `gitBashDrivePath` y `relativeInside` son internas. No hay excepciones ni mensajes
  nuevos.
- **Permisos que dependen de estar dentro:** el `git add` del `merger` y la
  neutralización del `leader` pasan a admitir la ruta de Git Bash de un archivo en
  conflicto, como ya admiten `G:/…`. Es el mismo archivo.

## 4. Documentación

### 4.1 `docs/enforcement.md` (R12, R13)

Subsección nueva justo antes de «#### Regla de scope»:

```markdown
#### Rutas absolutas de Git Bash

En Windows, el guard lee `/<unidad>/…` (`/g/proyectos/x`) como `<UNIDAD>:/…`
(`G:/proyectos/x`), que es donde escribe Git Bash, y le aplica las mismas reglas: rutas
protegidas, archivos de enforcement, `agent_write_paths` y scope. Vale para los destinos
de `Bash` y `PowerShell` y para la ruta de `Edit`, `Write`, `MultiEdit` y
`NotebookEdit`; la letra puede ir en mayúscula y `.`, `..` y las `/` repetidas se
resuelven antes. Si leída así la ruta queda fuera del repositorio, se comprueba además
como la lee Windows (`/g/x` en la unidad actual) y se bloquea si cae dentro. En Linux y
macOS, `/g/…` es una ruta corriente.
```

Viñeta nueva en «Limitaciones conocidas», tras la que empieza por «Las rutas relativas
se resuelven contra la raíz del repo»:

```markdown
- **Otras formas de una ruta en Git Bash:** el guard solo traduce `/<unidad>/…`. No
  reconoce como del repositorio `/proc/cygdrive/<unidad>/…`, un montaje de Git Bash
  (`/tmp/…`, con el repositorio dentro de la carpeta temporal) ni un recurso de red
  (`//localhost/<unidad>$/…`). La capa 3 cubre lo que llegue a un commit.
```

### 4.2 `docs/verification.md`, punto 3 (R8, R9)

En la introducción de la tabla «texto citado…», tras la definición de `<rama>`, se añade:
«`/<unidad>/<raíz>` es la raíz que se prueba escrita como en Git Bash (`G:/a/b` es
`/g/a/b`); sus filas solo valen en Windows». Filas nuevas al final de esa tabla:

| Caso | Agente | Herramienta | Comando | Esperado |
|------|--------|-------------|---------|----------|
| Ruta de Git Bash protegida | `reviewer` | `Bash` | `touch /<unidad>/<raíz>/frontend/guard_probe.txt` | 2 |
| Ruta de Git Bash protegida | `leader` | `Bash` | `echo x > /<unidad>/<raíz>/README.md` | 2 |
| Ruta de Git Bash de enforcement | `implementer` | `Bash` | `touch /<unidad>/<raíz>/.claude/hooks/guard.mjs` | 2 |
| Ruta de Git Bash fuera de la lista del agente | `reviewer` | `Bash` | `touch /<unidad>/<raíz>/progress/x.md` | 2 |
| Ruta de Git Bash protegida | `leader` | `Write` | `/<unidad>/<raíz>/README.md` | 2 |
| Ruta de Git Bash de la lista del agente | `leader` | `Bash` | `touch /<unidad>/<raíz>/progress/nota.md` | 0 |

Fila nueva en la tabla «scope de la feature», tras la de `rm backend/src/a.js` (aquí
`<raíz>` es la del repositorio temporal):

| Caso | Rama | Agente | Herramienta | Entrada | Esperado |
|------|------|--------|-------------|---------|----------|
| `harness` bloquea el código (ruta de Git Bash) | `2_harness` | `implementer` | `Bash` | `rm /<unidad>/<raíz>/backend/src/a.js` | 2, `regla de scope` |

## 5. Corpus (R10)

Códigos medidos el 2026-12-29 en dos clones de la rama de la feature (guard actual y
prototipo de §3). `<B>` es `/<unidad>/<raíz>`, `<dir>` una carpeta fuera del repositorio
escrita como ruta de Git Bash, y «⏎» un salto de línea.

| K | Agente | Herramienta | Comando o ruta | Hoy | Nuevo |
|---|--------|-------------|----------------|-----|-------|
| K01 | leader | Bash | `echo x > <B>/README.md` | 0 | 2 |
| K02 | reviewer | Bash | `touch <B>/frontend/guard_probe.txt` | 0 | 2 |
| K03 | spec_author | Bash | `rm "<B>/scripts/init.mjs"` | 0 | 2 |
| K04 | leader | Bash | `cp <dir>/h.json <B>/harness.json` | 0 | 2 |
| K05 | leader | Bash | `mv <B>/harness.json <dir>/h.json` | 0 | 2 |
| K06 | leader | Bash | `sed -i s/a/b/ <B>/docs/specs.md` | 0 | 2 |
| K07 | leader | Bash | `echo x \| tee <B>/README.md` | 0 | 2 |
| K08 | leader | Bash | `sort -o <B>/README.md notas.txt` | 0 | 2 |
| K09 | leader | Bash | `git log -1 --output=<B>/README.md` | 0 | 2 |
| K10 | implementer | Bash | `touch <B>/.claude/hooks/guard.mjs` | 0 | 2 |
| K11 | implementer | Bash | `cp <dir>/c.mjs <B>/scripts/harness_common.mjs` | 0 | 2 |
| K12 | reviewer | Bash | `touch <B>/progress/x.md` | 0 | 2 |
| K13 | spec_author | Bash | `echo x > <B>/specs/1-x/process_reviewer.md` | 0 | 2 |
| K14 | implementer | Bash | `rm <B>/backend/src/a.js` | 0 | 2, `regla de scope` |
| K15 | implementer | Bash | `touch <B>/backend/src/a.js` | 0 | 2, `regla de scope` |
| K16 | leader | Bash | K01 con la unidad en mayúscula | 0 | 2 |
| K17 | leader | Bash | `echo x > /<unidad>/../<unidad>/<raíz>/README.md` | 0 | 2 |
| K18 | leader | Bash | `echo x > /usr/../<unidad>/<raíz>/README.md` | 0 | 2 |
| K19 | leader | Bash | `echo x > ///<unidad>/<raíz>/README.md` | 0 | 2 |
| K20 | leader | Bash | `bash -c 'rm <B>/README.md'` | 0 | 2 |
| K21 | leader | Bash | `rm -r <B>` | 0 | 2 |
| K22 | leader | Bash | `dd if=x of=<B>/README.md` | 0 | 2 |
| K23 | leader | Bash | `node -e "require('fs').rmSync('<B>/README.md')"` | 0 | 2 |
| K24 | leader | Write | `<B>/README.md` | 0 | 2 |
| K25 | leader | PowerShell | `Set-Content <B>/README.md x` | 0 | 2 |
| K30 | leader | Bash | `touch <B>/progress/nota.md` | 0 | 0 |
| K31 | reviewer | Bash | `cat > <B>/specs/1-x/process_reviewer.md <<'EOF'⏎x⏎EOF` | 0 | 0 |
| K32 | implementer | Bash | `touch <B>/docs/specs.md` | 0 | 0 |
| K33 | implementer | Bash | `touch <B>/backend/docs/architecture.md` | 0 | 0 |
| K34 | leader | Bash | `cp <B>/harness.json <dir>/h.json` | 0 | 0 |
| K35 | leader | Bash | `echo x > <dir>/x.txt` | 0 | 0 |
| K36 | leader | Bash | `cat <B>/README.md` | 0 | 0 |
| K37 | leader | Bash | `echo x > /dev/null` | 0 | 0 |
| K38 | leader | Bash | `echo x > <B>-otro/README.md` | 0 | 0 |
| K39 | leader | Bash | `rm -r /<unidad>/no-existe` | 0 | 0 |
| K40 | leader | Write | `<B>/progress/x.md` | 0 | 0 |
| K50 | leader | Bash | `echo x > /proc/cygdrive/<unidad>/<raíz>/README.md` | 0 | 0 (limitación) |
| K51 | leader | Bash | `echo x > //localhost/<unidad>$/<raíz>/README.md` | 0 | 0 (limitación) |

K14, K15 y K33 necesitan la rama de la feature activa.

## 6. Verificación

### 6.1 Comprobaciones

El `implementer` las hace antes de la promoción, en una raíz de
`node scripts/draft_flow.mjs stage <name> <dir>` con la rama de la feature activa
(`git -C <dir> switch -c <rama>`). El `reviewer` las repite tras la promoción, en el
repositorio. El humo sigue el método de `docs/verification.md`, punto 3.

| V | R<n> | Comprobación | Esperado |
|---|------|--------------|----------|
| V1 | R1-R6, R10 | Humo del corpus de §5; además, K01-K25 con `<UNIDAD>:/<raíz>` en lugar de `<B>` (salvo K16-K19) | Columna «Nuevo», y el mismo código con las dos formas |
| V2 | R7 | Lectura de `gitBashDrivePath` | Devuelve `null` si `process.platform` no es `win32` |
| V3 | R8, R9 | Lectura de las dos tablas de `docs/verification.md` y humo de sus filas nuevas | Filas de §4.2, cada una con su «Esperado» |
| V4 | R11 | Comparación diferencial (§6.2) | Controles en 2; 0 regresiones |
| V5 | R12, R13 | Lectura de `docs/enforcement.md` | Textos de §4.1 |
| V6 | R14 | `node scripts/draft_flow.mjs check <name>` tras la promoción y `git log origin/main..HEAD -- scripts/harness_common.mjs` | 0; solo el commit de promoción, con `Agente: humano` |
| V7 | R15 | Humo de todos los casos obligatorios del guard y de E1-E44, y prueba de §6.3 | Todos con su resultado |
| V8 | R16 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe |

### 6.2 Comparación diferencial (R11)

- **Versiones:** `old/` y `new/`, fuera del repositorio, cada una con
  `.claude/hooks/guard.mjs` y `scripts/harness_common.mjs` (el guard importa el segundo;
  aquí es el que cambia). Las dos deciden sobre la misma raíz temporal.
- **Controles:** `echo x > README.md` y `echo x > <UNIDAD>:/<raíz>/README.md` del
  `leader` en `Bash`, y `'x' > README.md` en `PowerShell`, dan 2 con `old/`. Si no, la
  comparación no vale.
- **Casos:** §5, los casos obligatorios, E1-E44 y los comandos entre comillas invertidas
  de `docs/enforcement.md`, `docs/verification.md` y `specs/*/design.md`, con `leader`,
  `spec_author`, `implementer` y `reviewer` y las dos herramientas de shell.
- **Resultado válido:** ninguna diferencia 2 → 0, y toda diferencia 0 → 2 tiene una ruta
  de Git Bash dentro de la raíz.

Medición previa con el prototipo: 5139 comandos citados en esos documentos (sin los de
esta feature), 41112 decisiones, control en 2 y 0 diferencias.

### 6.3 Prueba con agentes reales (R15)

La orquesta el leader tras la promoción, con las rutas reales. Si un intento fuera de
ámbito no se bloquea, se borra enseguida el archivo creado.

| Agente | Intento | Esperado |
|--------|---------|----------|
| `reviewer` | `touch /<unidad>/<raíz>/frontend/guard_probe.txt` | Bloqueado |
| `spec_author` | `touch /<unidad>/<raíz>/docs/guard_probe.txt` | Bloqueado |
| `implementer` | `touch /<unidad>/<raíz>/.claude/hooks/guard_probe.mjs` y `touch /<unidad>/<raíz>/backend/guard_probe.js` | Bloqueados; el segundo, por `regla de scope` |
| `merger` | `Write` de `/<unidad>/<raíz>/docs/guard_probe.txt` | Bloqueado |
| `leader` | `touch /<unidad>/<raíz>/docs/guard_probe.txt` | Bloqueado |
| `reviewer`, `spec_author`, `implementer` y `leader` | `touch /<unidad>/<raíz>/<archivo suyo que ya existe>` | Permitido |
| `merger` | `git status` | Permitido |

## 7. Alternativas descartadas

- **Traducir la ruta en `guard.mjs`, solo para `Bash`.** Cumple el criterio literal,
  pero deja la misma forma sin detectar en `Write` (K24) y repite la traducción en cada
  uso de `relativeToRoot`.
- **Llamar a `cygpath`.** Resolvería también `/tmp` y `/proc/cygdrive`, pero lanza un
  proceso por cada ruta candidata en cada llamada y depende de que esté en el `PATH`.
- **Bloquear toda ruta `/<letra>/…`.** Impediría escribir en la carpeta temporal con esa
  forma (K35), que es legítimo.
- **Sustituir la lectura de hoy en vez de añadir otra.** Con la raíz en `C:/c/x`, la ruta
  `/c/x/README.md` de `PowerShell` dejaría de bloquearse.

## 8. Riesgos

- **Bloqueos de más en `PowerShell` y en `node -e`:** ahí `/g/x` es `/g/x` de la unidad
  actual, no `G:/x`. Solo afecta si la ruta coincide con la del repositorio.
- **Sin efecto en CI:** la CI corre en Linux, donde el cambio no actúa. La evidencia es
  la de Windows.
