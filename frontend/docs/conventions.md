# Convenciones — frontend

> Convenciones del proyecto `frontend/`. Las del harness están en `docs/conventions.md`.

## Estilo

El estilo lo imponen el linter y el formatter de `frontend/`. Sus comandos se
declaran en `harness.json` > `dev_commands` > `frontend/` > `lint` y `format` (hoy
`tbd`). `init` falla si el linter encuentra errores o si hay archivos sin
formatear; solo comprueba, no corrige (`docs/verification.md`, «Linter y
formato»).

Las herramientas y su configuración se definen en la primera feature de desarrollo
de la app y se registran aquí.

- Linter: TBD
- Formatter: TBD
- Comando para corregir (lo ejecuta el `implementer`): TBD

## Nombres

TBD

## Tests

Los tests de `frontend/` viven en `frontend/tests/`, nunca en un `tests/` de la raíz.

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

## Vulnerabilidades pendientes

Una vulnerabilidad alta o crítica de una dependencia hace fallar `init`. Se
resuelve subiendo a una versión que no la tenga. Solo si no hay ninguna versión
parcheada, y con la autorización del humano, se registra en
`frontend/docs/pending-vulnerabilities.md` hasta que salga el parche
(`docs/verification.md`, «Listado de vulnerabilidades pendientes»).
