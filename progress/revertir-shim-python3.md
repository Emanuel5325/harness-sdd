# Pendiente: revertir el shim de python3

Para que `./init.sh` funcione en este equipo (Windows + Git Bash) se hicieron
dos cambios **fuera del repo**, porque no existía `python3` pero sí `python`:

1. Wrapper `~/bin/python3` (`/c/Users/rogar/bin/python3`) con `exec python "$@"`.
2. Línea `export PATH="$HOME/bin:$PATH"` en `~/.bashrc` (línea 6).

## Cuándo revertir

Cuando ya no sea necesario, es decir cuando haya un `python3` real en el PATH
(instalación de Python con `python3` disponible) o `init.sh` acepte `python`.

## Cómo revertir

```bash
rm ~/bin/python3
rmdir ~/bin 2>/dev/null   # solo si quedó vacío
# quitar de ~/.bashrc la línea: export PATH="$HOME/bin:$PATH"
```

Comprobar con `command -v python3` en una shell nueva.
