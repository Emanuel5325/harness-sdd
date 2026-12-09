# Vulnerabilidades pendientes de parche — frontend

> Vulnerabilidades altas o críticas de las dependencias de `frontend/` que no se
> pueden resolver por ahora (no hay versión parcheada) y que la auditoría de `init`
> no cuenta mientras esperan el parche. Una vulnerabilidad alta o crítica hace
> fallar `init` desde que se descubre y solo deja de hacerlo de dos maneras:
> subiendo a una versión que no la tenga o, si no hay ninguna, anotándola aquí.
> Ciclo de vida: una fila se añade solo con la autorización del humano,
> registrada en el `history.md` de la feature que la añade; `init` revisa cada
> fila en cada ejecución y avisa cuando sale la versión parcheada o cuando la fila
> ya no coincide con ninguna vulnerabilidad; entonces una remediación sube a esa
> versión y quita la fila. Solo el `implementer` añade o quita filas.
> Formato y reglas: `docs/verification.md`.

## Vulnerabilidades pendientes

| Paquete | Versión | CVE o advisory | Severidad | Motivo | Aprobada por | Fecha | Revisión |
|---------|---------|----------------|-----------|--------|--------------|-------|----------|
