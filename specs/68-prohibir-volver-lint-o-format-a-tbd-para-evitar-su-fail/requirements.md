# Requirements — 68-prohibir-volver-lint-o-format-a-tbd-para-evitar-su-fail

> **Ámbito: harness** (`scope` de `feature.json`). La evidencia de cada `R<n>` es una
> comprobación reproducible (`design.md` §5), no un test.
>
> `lint` y `format` son las claves de cada entrada de `dev_commands` de `harness.json`;
> `tbd`, el valor «por definir» (`docs/verification.md`, «Comandos de cada proyecto desde
> `init`»).

## Cobertura de los criterios de aceptación

| C | Criterio (`acceptance`, resumido) | Requirements |
|---|-----------------------------------|--------------|
| C1 | `docs/verification.md` prohíbe al `implementer` volver `lint` o `format` a `tbd` para evitar su `[FAIL]` | R1 |
| C2 | `reviewer.md` indica rechazar ese cambio si ningún `R<n>` lo pide | R2 |
| — | Pedido de cambio del humano (`history.md`): la prohibición figura también en `implementer.md` | R4 |
| — | Alcance | R3 |

## R1
`docs/verification.md`, en «Linter y formato», DEBE prohibir al `implementer` volver a
`tbd` un comando `lint` o `format` para evitar su `[FAIL]`.

## R2
SI el diff de la feature, incluido su draft, cambia a `tbd` el valor `lint` o `format` de
una entrada de `dev_commands` y ningún `R<n>` del spec lo pide ENTONCES el protocolo de
`.claude/agents/reviewer.md` DEBE ordenar emitir `CHANGES_REQUESTED`.

## R3
La feature NO DEBE modificar, fuera de `specs/`, archivos distintos de
`docs/verification.md`, `.claude/agents/reviewer.md` y `.claude/agents/implementer.md`.

## R4
`.claude/agents/implementer.md` DEBE prohibir al `implementer` volver a `tbd` un comando
`lint` o `format` para evitar su `[FAIL]`.

## Requisitos reemplazados

Esta feature no reemplaza requisitos de features anteriores.
