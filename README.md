# ejemplo-harness — Notes CLI

Proyecto de ejemplo que demuestra los principios de **Harness Engineering**
aplicados a un CLI minimalista de notas en Python.

- **Proyecto:** `notes-cli`
- **Descripción:** CLI minimalista de notas en Python. Sirve como ejemplo
  didáctico de Harness Engineering.

> El código de la aplicación es deliberadamente simple. Lo importante de
> este repo no es **qué** hace, sino **cómo** está estructurado para que un
> agente de IA pueda trabajar sobre él de forma autónoma y verificable.

## Cómo está organizado el arnés

| Pilar                                  | Manifestación en este repo                                                       |
|----------------------------------------|----------------------------------------------------------------------------------|
| **1. El repositorio ES el sistema**    | `AGENTS.md`, `init.sh`, `specs/<name>/` (una carpeta por feature), `docs/`       |
| **2. Orquestación multi-agente**       | `.claude/agents/leader.md`, `spec_author.md`, `implementer.md`, `reviewer.md`    |
| **3. Spec Driven Development**         | `docs/specs.md`, EARS notation, puerta de aprobación humana en `spec_ready`      |
| **4. Supervisión y mejora**            | `CHECKPOINTS.md`, hooks en `.claude/settings.json`, `tests/`                     |

## Para empezar

```bash
./init.sh
```

Si todo está verde, abre `AGENTS.md` y sigue desde ahí.

## Para usar la app (humanos)

```bash
python3 -m src.cli add "comprar pan" --body "y leche"
python3 -m src.cli list
```

## Probarlo tú mismo con Claude Code

Si te descargas el repo y abres Claude Code en la raíz, ya estás dentro del
arnés: `CLAUDE.md` fuerza al modelo a actuar como `leader` (orquesta, no
edita código) y `docs/specs.md` impone el flujo Spec Driven Development.

Receta rápida:

1. `./init.sh` — debe terminar verde.
2. Comprueba en la tabla de `./init.sh` que haya al menos una feature con
   `status: "pending"` y `"sdd": true` (por ejemplo `cli_count`, en
   `specs/cli_count/feature.json`).
3. Lanza Claude Code en la raíz del repo: `claude`.
4. Pídele: **«implementa la siguiente feature pendiente»**.

Lo que ocurre, en dos fases:

**Fase 1 — Spec.** El `leader` lanza un `spec_author` que escribe
`specs/<name>/{requirements.md, design.md, tasks.md}` y deja la feature
en `spec_ready`. Luego **para y te pide aprobación**.

Tú lees los tres archivos en tu editor:

- `requirements.md` — qué debe hacer la feature, en EARS estricto.
- `design.md` — decisiones técnicas antes de escribir código.
- `tasks.md` — checklist de pasos discretos a ejecutar.

Cuando estés conforme, dices al chat «aprobado» (o pides cambios).

**Fase 2 — Código.** El `leader` transiciona la feature a `in_progress` y
lanza `implementer` (sigue las tasks una a una marcándolas `[x]`) y
después `reviewer` (verifica trazabilidad `R<n>` ↔ test y todas las tasks
completas).

Dónde queda la traza de cada subagente:

| Archivo                                  | Quién lo escribe   | Qué contiene                                                  |
|------------------------------------------|--------------------|---------------------------------------------------------------|
| `specs/<name>/feature.json`              | leader/implementer | Definición + `pending` → `spec_ready` → `in_progress` → `done` |
| `specs/<name>/requirements.md`           | spec_author        | EARS requirements numeradas `R1`, `R2`, ...                  |
| `specs/<name>/design.md`                 | spec_author        | Decisiones técnicas + alternativa descartada                  |
| `specs/<name>/tasks.md`                  | spec_author        | Checklist; el implementer la va marcando `[x]`                |
| `specs/<name>/history.md`                | leader/implementer | Sesión actual (plan vivo) + bitácora append-only              |
| `specs/<name>/process_implementer.md`    | implementer        | Archivos tocados + mapa `R<n> → test` + output de los tests   |
| `specs/<name>/process_reviewer.md`       | reviewer           | Checklist contra `docs/`, `specs/<name>/` y `CHECKPOINTS.md`  |

Cada feature vive entera en su carpeta: dos ramas que trabajan features
distintas no tocan los mismos archivos del harness, así que no hay
conflictos de merge en el estado.

Abre `specs/<name>/` en tu editor mientras Claude trabaja: cada
informe aparece en cuanto el subagente termina. Esa es la regla
anti-teléfono-descompuesto en acción — el contenido no circula por chat,
vive en disco y queda versionado.

## Estructura

```
.
├── AGENTS.md              # Mapa para agentes (divulgación progresiva)
├── CHECKPOINTS.md         # Criterios de "estado final correcto"
├── init.sh                # Verificación + tabla de features
├── specs/<name>/          # Todo lo de una feature
│   ├── feature.json       # Definición y estado
│   ├── history.md         # Sesión actual + bitácora append-only
│   ├── requirements.md    # EARS notation          ┐
│   ├── design.md          # Decisiones técnicas    │ solo "sdd": true
│   ├── tasks.md           # Checklist              ┘
│   └── process_<agente>.md # Informes de subagentes
├── progress/
│   ├── explore/           # Exploraciones no ligadas a una feature
│   └── history/_bootstrap.md # Bitácora del propio harness
├── docs/
│   ├── architecture.md    # Qué significa "buen trabajo"
│   ├── conventions.md     # Estilo, nombres, errores
│   ├── specs.md           # Reglas fijas, estructura por feature, proceso SDD
│   └── verification.md    # Cómo demostrar que funciona
├── .claude/
│   ├── agents/            # leader, spec_author, implementer, reviewer
│   └── settings.json      # Hooks que automatizan la verificación
├── src/
│   ├── storage.py         # Persistencia atómica (JSON)
│   ├── notes.py           # Modelo de dominio
│   └── cli.py             # Interfaz argparse
└── tests/
    ├── test_storage.py
    ├── test_notes.py
    └── test_cli.py
```

## Aprendizajes que ilustra este proyecto

- **Divulgación progresiva** en `AGENTS.md`: el agente no recibe todas las
  reglas de golpe, recibe un mapa para buscarlas bajo demanda.
- **Una feature a la vez** por rama, validado por `init.sh` (rechaza más
  de un `in_progress` entre los `specs/*/feature.json`).
- **Sin archivos de estado compartidos**: cada feature tiene su carpeta con
  su estado, historia e informes, para que las ramas no choquen al mergear.
- **Spec Driven Development** estilo Kiro: requirements (EARS) → design →
  tasks → code, con una puerta de aprobación humana antes de tocar código.
- **Estado en disco**, no en chat: `specs/<name>/` (spec, estado e
  historia) sobrevive a reinicios y context windows reventadas.
- **Verificación ejecutable**: `init.sh` corre los tests reales y valida
  la presencia de specs para toda feature SDD.
- **Trazabilidad obligatoria**: cada `R<n>` se mapea a un test concreto;
  el reviewer rechaza si falta.
- **Patrón Leader-Spec-Implementer-Reviewer**: el leader no implementa,
  el spec_author no codifica, el implementer no se autoaprueba, el
  reviewer no edita código.
- **Anti teléfono-descompuesto**: los subagentes escriben sus resultados
  en archivos y solo devuelven una referencia ligera.
