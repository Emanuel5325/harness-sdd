# Implementación — feature 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard

**Resultado:** done

Vuelta 1/3. Tasks hechas: T1-T12 y T15-T17. T13 (promoción y prueba con agentes reales) y T14
(cierre) quedan para después del `APPROVED`.

## Aviso para el leader: criterio nuevo sin implementar

Durante la implementación aparecieron en la Sesión actual de `history.md`, «Intervenciones del
humano», dos líneas a nombre del leader: el issue #59 suma el criterio "Un comando tras `do`,
`then` o `else` se analiza como el comando escrito directamente" (feature 52, a coordinar), y la
decisión «opción A»: dejar terminar al `implementer`, commitear, pasar la feature a `spec_ready`
y rehacer el spec una sola vez cuando la #52 esté en `main` y la rama sincronizada. El criterio
**no está implementado**: `feature.json`, `requirements.md` y `design.md` no lo recogen. Se
implementó el spec aprobado. No cambié el `status`.

- Ya cubierto: los subcomandos de control tras esas palabras (R12; K147 y la sonda
  `else git commit`, ambos en 2).
- Falta: las escrituras. `if …; then rm README.md; fi`, `do rm README.md` y
  `else rm README.md` del `leader` dan 0 con el draft, como con el guard anterior.
- El criterio choca con `design.md` §3 («Palabras reservadas»), con las limitaciones L01, L19
  y L24 del corpus y con la viñeta «Una escritura detrás de una palabra reservada» que esta
  feature añade a `docs/enforcement.md`.

## Archivos

| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `specs/<name>/draft/_claude/hooks/guard.mjs.draft` | creado | Guard nuevo (`design.md` §3 y §9). Sin promover |
| `docs/enforcement.md` | modificado | `design.md` §4.1 y §4.2 |
| `docs/verification.md` | modificado | `design.md` §4.3: título y 17 filas |
| `specs/<name>/tasks.md`, `history.md`, este informe | modificados/creado | Protocolo |

El código del draft es el de `design.md` §9 salvo comentarios, una línea en blanco y **una
corrección** en `wrapperCommands`.

## Corrección al prototipo: `su -c`

El prototipo trata `su -c` como `env -S` y añade al comando los argumentos que siguen. Los de
`su -c` son el usuario y los parámetros de su shell, no parte del comando: con el prototipo,
`su -c 'cp harness.json <dir>/h.json' u` se leía como una copia hacia `u` y se bloqueaba
(guard anterior 0, prototipo 2), contra R9 y contra R30 y `design.md` §3 («se analiza como
`sh -c`»). En el draft, `su` pasa solo el valor de `-c`; `env -S` no cambia.

- Comando: el anterior, del `leader`, sobre la raíz de `stage`. Esperado 0, obtenido 0.
- Sin cambios en el corpus: K150 y K151 siguen en 2.

## Draft de enforcement

- `node scripts/draft_flow.mjs check 59-cubrir-envoltorios-subshells-y-grupos-en-el-guard`:
  `[PEND]  .claude/hooks/guard.mjs (modificado)`, código 1.
- Raíz de verificación:
  `C:\Users\rogar\AppData\Local\Temp\claude\s\853240273884\scratchpad\stage` (`stage`, con la
  rama `59_cubrir-envoltorios-subshells-y-grupos-en-el-guard` creada en ella).
- Repositorio temporal de los casos de scope: `…\scratchpad\scope`, copia de la anterior.
- `./init.sh` en la raíz de `stage`: código 0, «Entorno listo».
- Al terminar borré esos directorios y los demás temporales míos (T11): para repetir las
  comprobaciones hay que crear una raíz nueva con `stage`.
- Comprobación posterior, pendiente: la promoción y la prueba con agentes reales de
  `design.md` §6.3.

### Resultados (T10)

Humo con el `command` real de `PreToolUse` de la raíz de `stage` (método de
`docs/verification.md`, punto 3). El arnés lee los casos de las tablas de los documentos; las
filas en prosa («Como K90 con…») se completan según su texto. Ninguna fila quedó sin leer.

| Conjunto | Resultado |
|----------|-----------|
| Corpus §5.1 (nuevo 2; K15, K75 y K163 con `regla de scope`) | 122/122 |
| Corpus §5.2 (nuevo 0) | 45/45 |
| Ejemplos de limitaciones §5.3 | 22/22 |
| Feature 24, `design.md` §6 | 64/64 |
| Feature 33, §6.1 y §6.2 | 131/131 |
| Feature 34, §6 | 85/85 |
| Feature 47, §5 | 38/38 |
| Feature 64, §6 (K63, en `main` del repositorio temporal) | 63/63 |
| Catálogo de copias E1-E44 | 44/44 |
| Casos obligatorios del guard (con las filas nuevas; el commit multilínea de `Bash`, en sus dos formas) | 58/58 |
| Casos obligatorios de scope (repositorio temporal) | 11/11 |
| **Total** | **683/683** |

El hook de protocolo no se probó: `protocol.mjs` y `.claude/settings.json` no cambian.

### V11 (R35), agente `reviewer`

| Comando | Código | Tiempo | Primera línea de stderr |
|---------|--------|--------|-------------------------|
| `strace ` × 300 + `ls` | 2 | 333 ms | `… (demasiados comandos envueltos en un segmento) …` |
| `xargs -z ` × 300 + `ls` | 2 | 385 ms | `… (demasiados comandos envueltos en un segmento) …` |

Otras medidas: `strace` con 900 o 999 argumentos, hasta 2,2 s; heredoc de 10 KB, 0,3 s.

### Comparación diferencial (T11)

- **Versiones:** `old/`, `guard.mjs` y `harness_common.mjs` de `c16e765`
  (`git merge-base origin/main HEAD`); `new/`, el draft final y el mismo `harness_common.mjs`.
  Las dos deciden con `decide` sobre la raíz de `stage`, con la rama de la feature activa. Las
  respuestas de `git` se guardan en memoria durante la corrida (la raíz no cambia).
- **Controles** (guard anterior): `echo x > README.md` (`Bash`) y `'x' > README.md`
  (`PowerShell`), del `leader`: **2 y 2**.
- **Casos:** 150 578 decisiones distintas.

| Origen | Decisiones | 2 → 0 | 0 → 2 |
|--------|------------|-------|-------|
| Tablas (§5, corpus anteriores, obligatorios y E1-E44; cada comando también con `leader`, `implementer` y `reviewer`) | 1 718 | 0 | 274 |
| Comandos entre comillas invertidas de `docs/`, `.claude/` y `specs/` (10 160), en `Bash` y `PowerShell`, con tres agentes | 59 580 | 0 | 489 |
| Combinaciones generadas de comandos, envoltorios, subshells, grupos, sustituciones y heredocs, con tres agentes | 89 280 | 0 | 20 864 |
| **Total** | **150 578** | **0** | **21 627** |

- **Ninguna regresión** (anterior 2, nuevo 0) y ninguna excepción interna en ninguno de los
  dos guards.
- Todas las diferencias 0 → 2 tienen un envoltorio, un paréntesis, una llave, una palabra
  reservada, `!` o una línea que continúa con `\` (comprobado por expresión regular: 0 sin
  ninguna).
- Además, con once comandos inofensivos combinados con 19 envoltorios, cuatro estructuras y
  tres agentes, los únicos bloqueos nuevos son los previstos por R5, R31 y R32 y el de
  «Observaciones», 2.

## Trazabilidad

`K<n>` y `L<n>` son los casos de `design.md` §5; «=2»/«=0», el código obtenido con el guard
del draft en el humo. Cada uno se repite con el método de `docs/verification.md`, punto 3,
sobre una raíz de `stage` con la rama de la feature. `<g>` es el draft del guard.

| R<n> | Comprobación (comando o inspección) | Resultado esperado | Resultado obtenido |
|------|-------------------------------------|--------------------|--------------------|
| R1 | Humo de K01-K04, K06-K10, K13-K15, K19, K21, K22, K30, K31 | 2 | 17/17 en 2 |
| R2 | Humo de K05 (`timeout --sig KILL 5 rm README.md`) | 2 | 2 |
| R3 | Humo de K40, K43, K44, K47; sondas `find . -ok rm {} ';'` y `find -exec rm {} +` | 2 | 2 |
| R4 | Humo de K41, K42, K45, K46, K48, K49 (2) y K100, K101 (0) | La columna «Nuevo» | 8/8 |
| R5 | Humo de K32-K34, K81 (2) y K98 (0) | La columna «Nuevo» | 5/5 |
| R6 | Humo de K11, K12, K36, K63, K145, K171 | 2 | 6/6 en 2 |
| R7 | Humo de K20, K65, K125, K148; sondas con `bash` en `( … )`, en `{ …; }` y tras `timeout 5 sudo -u x`, con un heredoc que borra un `feature.json` (`reviewer`) | 2 | 2 |
| R8 | Humo de K79, K149, K173 (`PowerShell`) | 2 | 3/3 en 2 |
| R9 | Humo de K90-K94, K96-K101, K111, K119, K180-K186, K191, K193, K194 | 0 | 23/23 en 0 |
| R10 | Humo de K50-K59, K61-K63, K65, K146 (2) y K103 (`leader`, 0) | La columna «Nuevo» | 16/16 |
| R11 | Humo de K66 (`PowerShell`, `(git commit -m x)`) | 2 | 2 |
| R12 | Humo de K16-K18, K35, K47, K59, K60, K131, K137, K142, K144, K147, K156, K159; sondas `coproc`, `until`, `else` y `while … do` | 2 | 2 |
| R13 | Humo de K64, K70-K77, K121-K124, K172 (2) y K95, K102-K104, K109, K110, K118, K120 (0) | La columna «Nuevo» | 22/22 |
| R14 | Humo de K78, K80 (2) y K112, K117 (0) | La columna «Nuevo» | 4/4 |
| R15 | Humo de K105-K108, K113, K120, K192 | 0 | 7/7 en 0 |
| R16 | Comparación diferencial; humo de K21, K23, K67, K115, K116, K138, K150 (2) y K114 (0) | Ninguna diferencia 2 → 0; la columna «Nuevo» | Ver «Comparación diferencial»; 8/8 |
| R17 | Humo de §5.1, §5.2 y §5.3 | La columna «Nuevo» | 189/189 |
| R18 | Humo de los corpus 24, 33, 34, 47 y 64, de los casos obligatorios y de E1-E44 | El esperado de cada uno | 494/494 |
| R19 | Lectura de este informe, «Comparación diferencial» | Controles en 2, total, diferencias y ninguna regresión | Ver esa sección. El del `reviewer`, pendiente de su informe |
| R20 | Lectura de `git diff docs/enforcement.md`: viñeta «Cómo se detectan…», párrafo «Envoltorios, subshells y grupos» y viñeta «El heredoc alimenta…» | Textos de `design.md` §4.1 | Presentes |
| R21 | Lectura de «Limitaciones conocidas» y humo de §5.3 | Textos de §4.2; columna «Nuevo» | Presentes; 22/22. Ver «Observaciones», 1 |
| R22 | `grep -n "#59" docs/enforcement.md`; lectura de «Push que el guard no detecta» | Sin salida, código 1; sin las dos subviñetas y «En estas dos formas» | Sin coincidencias; cumplido |
| R23 | Lectura de la tabla de `docs/verification.md`, punto 3, y humo de sus filas | Título y 17 filas de §4.3; las anteriores intactas | `git diff` solo añade las filas y cambia el título; 58/58 |
| R24 | `git status --porcelain -- .claude` y `node scripts/draft_flow.mjs check <name>` | Sin salida; código 1 con el guard pendiente | Sin salida; `[PEND]`, código 1. La promoción, pendiente: comprobación posterior |
| R25 | Lectura de este informe, «Resultados (T10)» | Un resultado por conjunto de R17 y R18 sobre `stage` | 683/683. El del `reviewer`, pendiente de su informe |
| R26 | Prueba de guards con agentes reales (`design.md` §6.3) | Una fila por intento en la nota de `history.md` | Pendiente: comprobación posterior |
| R27 | Lectura de esta tabla | Una fila por `R<n>` | R1-R36. El del `reviewer`, pendiente de su informe |
| R28 | `./init.sh` y existencia de `draft/` al cerrar | 0; no existe | Pendiente: cierre (T14). Hoy `./init.sh` da 0 y el draft existe |
| R29 | Humo de K130-K137, K140-K149; sondas `command rm`, `env -- rm` | 2 | 2 |
| R30 | Humo de K138, K139, K150, K151; sondas `env -S'…'` y `su -c'…'` pegados | 2 | 2 |
| R31 | Humo de K152, K153, K155-K157; sondas de `busybox`, `doas`, `chroot`, `chrt`, `taskset`, `builtin`, `ionice`, `winpty` | 2 | 2 |
| R32 | Humo de K158, K159 (2) y K195 (0); sondas `timeout "$T" rm` y `nice $(echo -n) rm` | La columna «Nuevo»; sondas 2 | Cumplido |
| R33 | Humo de K160-K163, K171-K173 (2) y K187, K190 (0) | La columna «Nuevo» | 9/9 |
| R34 | Humo de K164-K170 (2) y K188, K189 (0); sonda `time --output README.md ls` | La columna «Nuevo»; sonda 2 | 9/9; 2 |
| R35 | V11 | 2 con `demasiados comandos envueltos`, en menos de 5 s | 2 y 2; menos de 0,4 s |
| R36 | Humo de K154 (`parallel <<'EOF'`) y K174 (`su <<'EOF'`) | 2 | 2/2 en 2 |

## Observaciones

1. **Bloqueos de más que `design.md` §4.2 no lista** (guard anterior 0, draft 2). No los
   añadí a `docs/enforcement.md`: R21 fija los textos. Para que decidan el `reviewer` o el
   `spec_author`:
   - Un comentario con paréntesis: `ls # (rm README.md)`,
     `git status # usar (git commit) luego` del `reviewer` y, en `PowerShell`,
     `Get-Date # (rm README.md)`.
   - La asignación de una lista: `a=(rm README.md)` y, del `reviewer`, `a=(git commit)`.
2. Con un análisis que ya estaba degradado, un `cp` envuelto cuenta también sus orígenes,
   como el `cp` escrito directamente: `echo "$(find docs -exec cp harness.json <dir>/h.json \;)"`
   da 2 (guard anterior 0), igual que hoy `echo "$(cp harness.json <dir>/h.json; ls)"`. Lo
   cubre la viñeta de «Falsos positivos que se mantienen» sobre el análisis degradado.
3. Las «sondas» de la trazabilidad son llamadas a `decide` del guard del draft sobre la raíz
   de `stage`.
4. `origin/main` avanzó (`e839b40`, entra el #68, que también toca `docs/verification.md`).
   No sincronicé. La base de la comparación sigue siendo `c16e765`.
5. El guard activo bloqueó tres llamadas mías de preparación, todas con destino fuera del
   repositorio, y las repetí de la forma que indica la documentación: una copia con el destino
   en una variable de shell (fila E22; con la ruta literal), un heredoc de texto en la misma
   llamada que un intérprete (con `Write` y en llamada aparte) y un filtro `sed` cuyo `>` se
   leyó como redirección (quitado; era cosmético).
