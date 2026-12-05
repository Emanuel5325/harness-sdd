# Ejemplo: notes-cli

CLI minimalista de notas en Python que muestra el harness aplicado a un
proyecto concreto. Es una foto: sus `specs/`, `docs/` y `progress/` reflejan
cómo se ve el estado de un proyecto real con el harness.

En un proyecto así, `harness.json` protegería al menos `src/` y `tests/`.

```bash
cd examples/notes-cli
python3 -m unittest discover -s tests -v
python3 -m src.cli add "comprar pan" --body "y leche"
python3 -m src.cli list
```

- `specs/` — 11 features (7 `done`, 4 `pending`), una carpeta por feature.
- `docs/architecture.md`, `docs/conventions.md`, `docs/verification.md` —
  documentos específicos de este proyecto.
