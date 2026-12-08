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
`docs/verification.md`: escribir en la ruta de la variable de entorno
`HARNESS_AUDIT_REPORT` el informe JSON con todas las vulnerabilidades conocidas y
terminar con código 0 si la auditoría se completó (haya o no vulnerabilidades), o
distinto de 0 si no se pudo completar. El umbral (altas y críticas) lo aplica
`init`.

El comando del gestor de paquetes **por sí solo no cumple el contrato**: se declara
en `audit` un script propio dentro de `frontend/` que ejecuta la auditoría del
gestor y traduce su salida al informe (p. ej. `node scripts/audit-report.mjs`).

**Atención al escribir ese script.** Según la información disponible al redactar
este documento (verificarla en la versión que se adopte), el código de salida del
gestor no sirve como resultado:

- `yarn audit` (Yarn clásico, 1.x): termina distinto de 0 cuando encuentra
  vulnerabilidades de cualquier severidad. El script lee su salida y termina con
  0 si la auditoría se completó.
- `dotnet list package --vulnerable` (NuGet): termina con código 0 aunque haya
  paquetes vulnerables. El script lee su salida para listarlos.

Las vulnerabilidades altas o críticas sin versión parcheada que el humano autoriza
a dejar pendientes se anotan en `frontend/docs/pending-vulnerabilities.md`.

Comando: TBD
