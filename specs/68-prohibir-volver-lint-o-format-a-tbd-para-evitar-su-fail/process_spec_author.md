# Spec author — feature 68-prohibir-volver-lint-o-format-a-tbd-para-evitar-su-fail

**Resultado:** spec_ready

Pedido de cambio aplicado (Q1: sí): la prohibición va también en
`.claude/agents/implementer.md`, en una sección corta «Linter y formato».

El spec queda en tres cambios de texto: `docs/verification.md`,
`.claude/agents/reviewer.md` y `.claude/agents/implementer.md`. Los dos últimos son
archivos de enforcement: van por draft y el humano los promueve juntos, en una sola
promoción.

## Archivos escritos

- `requirements.md`: R4 nuevo (prohibición en `implementer.md`); R3 admite ese archivo en
  el alcance. R1 y R2 no cambian.
- `design.md`: archivo nuevo en §2, texto exacto en §3.3, una alternativa más en §4, V5
  nueva y V3 y V4 ajustadas en §5.
- `tasks.md`: T3 nueva (draft de `implementer.md`); la verificación pasa de T3 a T4. No
  había tasks marcadas.
- `history.md`: entrada de la Bitácora.
- `feature.json`: sin cambios (`status` sigue en `spec_ready`).

## Requisitos reemplazados

ninguno

## Preguntas abiertas para el humano

ninguna

## Motivo del bloqueo (si aplica)

No aplica.
