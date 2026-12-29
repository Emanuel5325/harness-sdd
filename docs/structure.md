# Estructura de un proyecto

> Fuente única de la estructura de un proyecto que usa el harness. `./init.sh`
> valida que existan los documentos obligatorios.

## Árbol

`<entrada de dev_dirs>` es cada elemento de `dev_dirs` en `harness.json`. En este
repositorio son `frontend/` y `backend/`.

```text
.
├── docs/                          # Documentos del harness y transversales
│   ├── architecture.md, conventions.md, specs.md, verification.md, enforcement.md
│   ├── index.md                   # Índice de referencias del harness
│   ├── protocol.md                # Protocolo de trabajo entre agentes
│   ├── structure.md               # Este documento
│   ├── installation.md            # Requisitos de instalación del harness
│   ├── user-stories.md            # Guía para cargar una user story como issue
│   └── knowledge/
│       ├── index.md               # Índice ÚNICO de la base de conocimiento
│       └── <modulo>.md            # Módulos transversales
└── <entrada de dev_dirs>/         # Un proyecto: frontend/ y backend/ en este repo
    ├── tests/                     # Tests del sistema (aparece con el primer test)
    └── docs/
        ├── architecture.md
        ├── conventions.md
        ├── configuration.md
        ├── installation.md
        ├── infrastructure.md      # Gestor de paquetes y auditoría (no obligatorio)
        ├── pending-vulnerabilities.md  # Vulnerabilidades pendientes de parche (no obligatorio)
        └── knowledge/
            └── <modulo>.md        # Módulos del proyecto (sin index.md)
```

Las carpetas de módulos aparecen con el primer módulo.

## Proyectos (dev_dirs)

Cada entrada de `dev_dirs` es un proyecto independiente con su propio código, su
manifiesto de dependencias, sus tests, su configuración y su carpeta `docs/`.

En la raíz no se usan los directorios `src/` ni `tests/`: el código y los tests
del sistema viven en las entradas de `dev_dirs`. Es una regla documental: `init`
no la comprueba.

## Tests

Los tests del sistema viven en `<entrada de dev_dirs>tests/` (en este repositorio,
`frontend/tests/` y `backend/tests/`).

El framework, los nombres de los archivos y el comando se definen en la primera
feature de desarrollo de la app y se registran en
`<entrada de dev_dirs>docs/conventions.md` > «Tests». Si la herramienta elegida
exige otra ubicación, esa feature la propone al humano como corrección de la
documentación (`docs/specs.md`, «Scope de una feature»).

`init` los ejecuta con el comando declarado en `harness.json` > `dev_commands`
(`docs/verification.md`).

## Documentos obligatorios

`./init.sh` falla si falta alguno. Un **documento TBD** es un documento con la
estructura ya creada y el contenido por definir: cada sección por definir lleva
la marca `TBD`.

| Ruta | Contenido | Estado en este repo |
|------|-----------|---------------------|
| `docs/architecture.md` | Arquitectura del proyecto y transversal | Completo |
| `docs/conventions.md` | Convenciones transversales | Completo |
| `docs/specs.md` | Proceso Spec Driven Development | Completo |
| `docs/verification.md` | Cómo verificar el trabajo | Completo |
| `docs/enforcement.md` | Bloqueo del vibe coding | Completo |
| `docs/protocol.md` | Protocolo de trabajo entre agentes | Completo |
| `docs/structure.md` | Estructura de un proyecto | Completo |
| `docs/installation.md` | Requisitos de instalación del harness | Completo |
| `docs/index.md` | Índice de referencias del harness | Completo |
| `docs/knowledge/index.md` | Índice de la base de conocimiento | Completo; módulos TBD |
| `<entrada de dev_dirs>docs/architecture.md` | Stack, componentes y dependencias | TBD |
| `<entrada de dev_dirs>docs/conventions.md` | Estilo, nombres, tests y errores | TBD |
| `<entrada de dev_dirs>docs/configuration.md` | Variables de entorno, `.env` y archivos de configuración | TBD |
| `<entrada de dev_dirs>docs/installation.md` | Requisitos de instalación del proyecto | TBD |

`<entrada de dev_dirs>docs/infrastructure.md` (gestor de paquetes y auditoría de
dependencias) no es obligatorio: `init` no lo exige. En este repo existe en
`frontend/` y `backend/`, con la decisión pendiente.

`<entrada de dev_dirs>docs/pending-vulnerabilities.md` (vulnerabilidades
pendientes de parche, `docs/verification.md`) tampoco es obligatorio: sin él no hay
excepciones. En este repo existe en `frontend/` y `backend/`, sin filas.

## Base de conocimiento

Está dividida: el conocimiento transversal (lo que afecta a más de un proyecto o
al conjunto: dominio, glosario, contratos entre `frontend/` y `backend/`) va en
`docs/knowledge/`; los módulos de un proyecto van en
`<entrada de dev_dirs>docs/knowledge/`.

`docs/knowledge/index.md` es el único índice de la base de conocimiento: ningún
`<entrada de dev_dirs>docs/knowledge/` tiene `index.md`.

### Organización

- Un archivo `<modulo>.md` (kebab-case) por módulo.
- En `docs/knowledge/` si es transversal; en
  `<entrada de dev_dirs>docs/knowledge/` si es de ese proyecto.
- Una fila por módulo en `docs/knowledge/index.md`.

### Plantilla de un módulo

```markdown
# <Módulo>

## Propósito

## Ubicación en el código

## Interfaces

## Decisiones

## Dudas frecuentes
```

### Quién la consulta y quién la escribe

- **La consultan** los agentes y los humanos, ante una duda, antes de inventar:
  primero el índice y después los archivos de módulo del asunto.
- **La escribe** el `implementer` (`docs/`, `frontend/` y `backend/` son rutas
  protegidas).
