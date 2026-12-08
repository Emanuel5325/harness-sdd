# Convenciones — frontend

> Convenciones del proyecto `frontend/`. Las del harness están en `docs/conventions.md`.

## Estilo

TBD

## Nombres

TBD

## Tests

Los tests de `frontend/` viven dentro de `frontend/`, nunca en un `tests/` de la raíz.

**Decisión pendiente:** su ubicación exacta dentro de `frontend/` (y lo que dependa de
ella) se decide al generar la primera feature de desarrollo de la app, y se
registra aquí.

Framework y comando: TBD

Comandos de tests y de auditoría: `harness.json` > `dev_commands` > `frontend/`
(hoy `tbd`); gestor de paquetes y comando de auditoría:
`frontend/docs/infrastructure.md`.

**Cobertura:** la exigida es del 100% en cada métrica que mide la herramienta. La
forma de medirla se declara en `harness.json` > `dev_commands` > `frontend/` >
`coverage` (hoy `tbd`): un comando propio, o `test` si el comando de tests ya falla
por debajo del 100% (`docs/verification.md`, «Cobertura»). No se excluye código de
la medición.

## Errores

TBD
