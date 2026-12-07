# Infraestructura — frontend

> Gestor de paquetes y auditoría de dependencias del proyecto `frontend/`. No es un
> documento obligatorio: `init` no lo exige (`docs/structure.md`).

## Gestor de paquetes

**Decisión pendiente:** el gestor de paquetes de `frontend/` (p. ej. npm, Yarn o
NuGet) depende de la tecnología del proyecto. Se define en el kick off y se
registra aquí.

Gestor: TBD

## Auditoría de dependencias

**Decisión pendiente:** el comando de auditoría sale del gestor de paquetes
elegido. Se define en el kick off y se declara en `harness.json` > `dev_commands` >
`frontend/` > `audit` (hoy `tbd`). Debe cumplir el contrato de auditoría de
`docs/verification.md`: código de salida 0 si no hay vulnerabilidades altas ni
críticas, y distinto de 0 si las hay o si la auditoría no se pudo completar. El
harness no lee la salida del comando.

Ejemplo que cumple el contrato: `npm audit --audit-level=high`.

**Atención:** no todo gestor cumple el contrato tal cual. Según la información
disponible al redactar este documento (verificarla en la versión que se adopte):

- `yarn audit` (Yarn clásico, 1.x): el código de salida refleja todas las
  severidades encontradas, también las menores; `--level` filtra lo que se
  imprime.
- `dotnet list package --vulnerable` (NuGet): informa de los paquetes vulnerables,
  pero termina con código 0 aunque los haya.

En esos casos se declara en `audit` una opción del gestor que aplique el umbral,
si la hay, o un script propio dentro de `frontend/` que lo aplique.

Comando: TBD
