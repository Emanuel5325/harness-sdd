# Implementación — feature 12-crear-un-indice-de-referencias-del-harness

**Resultado:** done

Vuelta 1/3. Ámbito: harness (sin tests; comprobaciones reproducibles).

T1-T8 completas y feature en `done`. El draft de `scripts/init.mjs` lo promovió el
humano (`6cdd67c`) y el reviewer dio `APPROVED` (`process_reviewer.md`). Las
secciones «Draft de enforcement», «Trazabilidad» y «Salida de las comprobaciones»
reflejan la ejecución de implementación, previa a la promoción; lo que quedaba
pendiente en ellas (R42, R51) se resuelve en «Cierre (T8)».

## Cierre (T8)

| Paso | Resultado |
|------|-----------|
| `node scripts/draft_flow.mjs check 12-crear-un-indice-de-referencias-del-harness` (antes de borrar) | código 0: `[OK]    draft de 12-crear-un-indice-de-referencias-del-harness: sin cambios pendientes` (R51) |
| Borrado de `specs/12-crear-un-indice-de-referencias-del-harness/draft/` | hecho; solo contenía `scripts/init.mjs.draft` |
| `./init.sh` en el repositorio | código 0; `[OK]    Existe docs/index.md`, `[OK]    docs/index.md: 118 enlaces locales apuntan a archivos existentes`, `[OK]    Entorno listo.` (R42); 4 `[WARN]` de `dev_commands` en `tbd` |
| `progress/human_actions/12-crear-un-indice-de-referencias-del-harness/` | no existe; nada que borrar |
| `feature.json` e `history.md` | `status` `done`; entrada en la Bitácora con las intervenciones del humano y «Sesión actual» en la plantilla |
| `./init.sh` tras marcar `done` | código 0 |

Archivos tocados en el cierre, todos en `specs/12-crear-un-indice-de-referencias-del-harness/`:
`tasks.md`, `feature.json`, `history.md`, `process_implementer.md` y `draft/` (borrado).

## Archivos

| Archivo | Creado/modificado | Motivo |
|---------|-------------------|--------|
| `docs/index.md` | creado | El índice: 8 tablas, 107 entradas (R1-R22) |
| `AGENTS.md` | modificado | Fila en «Mapa del repositorio» (R23) |
| `README.md` | modificado | Sección «Índice de referencias», «Adoptarlo» y árbol (R24-R26) |
| `docs/structure.md` | modificado | Árbol y «Documentos obligatorios» (R43, R44) |
| `docs/architecture.md` | modificado | Fila «Mapa y reglas» (R45) |
| `docs/conventions.md` | modificado | Sección «Índice de referencias» (R46) |
| `docs/verification.md` | modificado | Punto 1 de «Verificación del harness» (R47) |
| `docs/knowledge/index.md` | modificado | Frase que remite a `docs/index.md` (R48) |
| `specs/12-crear-un-indice-de-referencias-del-harness/draft/scripts/init.mjs.draft` | creado | Comprobación de enlaces (R27-R41) |
| `specs/12-crear-un-indice-de-referencias-del-harness/{tasks,history}.md` | modificado | Estado de la sesión |

## Draft de enforcement

`node scripts/draft_flow.mjs check 12-crear-un-indice-de-referencias-del-harness`
(código 1):

```text
[PEND]  scripts/init.mjs (modificado)
```

Raíz de verificación (`stage`, código 0, fuera del repositorio):
`C:\Users\rogar\AppData\Local\Temp\claude\s\845251534028\scratchpad\stage12`

| Comprobación (`docs/verification.md`) | Resultado en la raíz de `stage` |
|----------------------------------------|---------------------------------|
| `./init.sh` | código 0; `[OK]    Existe docs/index.md` y `[OK]    docs/index.md: 118 enlaces locales apuntan a archivos existentes` |
| `node scripts/init.mjs --summary` (humo del `Stop`) | `[harness] init OK`, código 0; con un enlace roto, `[harness] init FALLÓ`, código 1 |
| `node scripts/init.mjs --tests` | sin salida, código 0 |
| Casos de error de `design.md` §8 | 26/26 pasan (salida abajo) |
| Comparación diferencial y prueba de guards con agentes reales | no aplican (`design.md` §6: no cambian guard, `harness_common.mjs`, `harness.json` ni `settings.json`) |

En el repositorio, `./init.sh` (todavía con el `init` anterior) termina con
código 0 y `[OK]    Entorno listo.`

## Trazabilidad

Comprobaciones usadas:

- **[A]** script de solo lectura sobre `docs/index.md`
  (`C:\Users\rogar\AppData\Local\Temp\claude\s\845251534028\scratchpad\check_index.mjs <raíz>`):
  parte las tablas; comprueba cabecera, celdas, enlace local, texto del enlace
  frente al destino, existencia de cada título entre `«»` en el documento
  enlazado, términos únicos y cobertura por lista.
- **[B]** `scratchpad\cases.mjs <raíz de stage>` (misma carpeta): modifica la copia
  del índice, ejecuta `init` y la restaura.

| R | Comprobación | Obtenido |
|---|--------------|----------|
| R1 | [A], primera línea | `# Índice de referencias del harness` |
| R2 | Inspección del párrafo previo a la primera tabla | Dice que `docs/knowledge/index.md` es el índice de la base de conocimiento y enlaza `knowledge/index.md` |
| R3 | [A] | 8 tablas con la cabecera exacta |
| R4, R5 | [A] | 107 entradas, ninguna incumple |
| R6 | Inspección de cada fila contra su documento al redactar | Cumple |
| R7, R8 | [A] | Todos los títulos existen; texto = ruta desde la raíz |
| R9 | [A] | Sin términos repetidos |
| R10-R14 | [A] | 6/6, 5/5, 5/5, 7/7, 8/8 |
| R15-R19 | [A] | 14/14, 3/3, 19/19, 6/6, 12/12 |
| R20, R21 | Grep de las filas `T<n>` y `TBD` | Los dos usos numerados en cada una |
| R22 | [A] | 24/24 |
| R23 | Grep en `AGENTS.md` | Línea 40, en «Mapa del repositorio» |
| R24 | Grep en `README.md` | `## Índice de referencias` (línea 22) justo tras `## Pilares`, con el enlace |
| R25, R26 | Grep en `README.md` | Línea 49 («Adoptarlo») y línea 100 (árbol) |
| R27 | [B] índice renombrado y convertido en directorio | `[FAIL]  Falta archivo base: docs/index.md`, código 1 |
| R28, R29 | [B] sin cambios y con un enlace repetido | `[OK]    Existe docs/index.md`; 118 y 120 enlaces (118 coincide con el conteo de [A]) |
| R30 | [B] `noexiste.md`, dos rotos, con título, enlace que envuelve imagen, CRLF | Un `[FAIL]  docs/index.md:<línea>: enlace roto: <destino>` por enlace, código 1 |
| R31 | [B] `Protocol.md`, `../Docs/protocol.md` (Windows) | Enlace roto, código 1 |
| R32 | [B] `../../fuera.md` y su forma codificada | `enlace fuera del repositorio`, código 1 |
| R33 | [B] `/docs/specs.md`, `C:/x.md`, `\docs\specs.md` | `enlace absoluto (usa una ruta relativa)`, código 1 |
| R34 | [B] solo externos y fragmentos; índice vacío | `[FAIL]  docs/index.md: no contiene enlaces locales`, código 1 |
| R35 | [B] `https://.../noexiste` y `#noexiste` | No aparecen; sigue en 118 |
| R36 | [B] bloques ```` ``` ````, `~~~`, de cuatro comillas y spans | No aparecen; sigue en 118. Tras cerrar un bloque se vuelve a comprobar |
| R37 | [B] `protocol.md#...`, `specs.md?x=1`, `%74`, `%ZZ` | Válidos; `mal%ZZ.md` se usa tal cual (roto) |
| R38 | [B] `../.claude/agents/`, `knowledge` | Válidos |
| R39 | [B] `[ref]: noexiste.md` y `[ref]: protocol.md` | Roto; la válida cuenta (119) |
| R40 | [B] con R27 | Ninguna línea `[OK]`/`[FAIL]` que empiece por `docs/index.md:` |
| R41 | [B] `--summary` con enlace roto | `[harness] init FALLÓ`, código 1 |
| R42 | `./init.sh` en la raíz de `stage` | Código 0 con la línea de R29. **En el repositorio: pendiente de la promoción (T8)** |
| R43, R44 | Grep en `docs/structure.md` | Línea 15 (árbol) y línea 72 (fila «Completo») |
| R45 | Grep en `docs/architecture.md` | Línea 11 incluye `docs/index.md` |
| R46 | Grep en `docs/conventions.md` | Sección en la línea 29 |
| R47 | Grep en `docs/verification.md` | Línea 127, punto 1 |
| R48 | Grep en `docs/knowledge/index.md` | Línea 10, antes de `## Módulos` (línea 12) |
| R49 | `git status --porcelain` y `git diff --name-only origin/main` | Ningún archivo de enforcement cambiado; el draft solo contiene `scripts/init.mjs` |
| R50 | Misma salida | Ningún archivo de test |
| R51 | `draft_flow.mjs check` | Draft listo; **la promoción y su commit `Agente: humano` están pendientes** |

## Salida de las comprobaciones

[A]:

```text
R10: 6/6   R11: 5/5   R12: 5/5   R13: 7/7   R14: 8/8   R15: 14/14
R16: 3/3   R17: 19/19 R18: 6/6   R19: 12/12 R22: 24/24
R1: primera línea = "# Índice de referencias del harness"
R3: 8 tablas; R4/R5/R7/R8/R9 sobre 107 entradas
enlaces locales contados: 118
SIN PROBLEMAS
```

[B] (resumen, una línea por caso):

```text
PASA R28/R29 sin cambios (0)                    PASA R29 enlace repetido (0)
PASA R27/R40 índice renombrado (1)              PASA R27/R40 índice es directorio (1)
PASA R30 inexistente (1)                        PASA R30 dos rotos (1)
PASA R30 título y enlace con imagen (1)         PASA R30 CRLF (1)
PASA R31 Protocol.md (1)                        PASA R31 directorio intermedio (1)
PASA R32 fuera (1)                              PASA R32 fuera codificado (1)
PASA R33 absolutos (1)                          PASA R34 sin locales (1)
PASA R34 índice vacío (1)                       PASA R35 externos y fragmentos (0)
PASA R36 bloques y spans (0)                    PASA R36 tras cerrar bloque (1)
PASA R36 span ``` no abre bloque (1)            PASA R37 fragmento y consulta (0)
PASA R37 decodificación (1)                     PASA R38 directorios (0)
PASA R38 archivo con / final (1)                PASA R39 referencia rota (1)
PASA R39 referencia válida (0)                  PASA R41 --summary (1)
exports: classifyLink, main, markdownLinks
índice restaurado: true
todos los casos pasan
```

## Notas para el reviewer

- **Precisiones de implementación sobre `design.md` §4.3**, para cumplir el
  glosario de `requirements.md`: las imágenes se extraen antes que los enlaces (así
  se ve el enlace que envuelve a una imagen) y el texto del enlace admite un nivel
  de corchetes; un bloque cercado solo lo cierra su misma marca; una línea ` ``` `
  con comillas invertidas detrás no abre bloque; un destino con `/` final exige un
  directorio.
- **Filas del índice que afinan la guía de §3.2** (la guía pide confirmar contra el
  documento real): `agent_write_paths` y `@protected` apuntan a «Qué escribe cada
  agente (`agent_write_paths`)»; `modo merge`, a «Modo merge» de `implementer.md` y
  `reviewer.md`; `ronda`, a «Veredicto del reviewer» de `leader.md`. `vuelta` y
  `Harness-Vueltas` comparten entrada, igual que `ESCALATE` / `escalate`.
- Cuando la definición está en la introducción de un documento, el título entre
  `«»` es su encabezado `#`.
- Ningún término de la lista quedó sin documento que lo defina. El `C<n>` de los
  criterios de aceptación de los specs no se describe (ningún documento lo define).
- Con `--summary` solo se imprimen las últimas 20 líneas, así que el detalle de un
  enlace roto (sección 2) no se ve en el hook `Stop`; se ve con `./init.sh`. Es el
  comportamiento que ya tenían los fallos de esa sección.
- El guard bloqueó una orden `Bash` de solo lectura: leyó como redirección el `>`
  de `<n>` en un patrón de `grep` entre comillas simples. No había escritura; las
  filas se leyeron con la herramienta `Grep`.
