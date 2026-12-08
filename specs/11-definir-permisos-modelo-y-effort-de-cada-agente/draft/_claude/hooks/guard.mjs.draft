// Hook PreToolUse: impide editar rutas protegidas fuera del implementer y
// archivos de enforcement también a él, restringe commits/push/merge al leader, limita al merger a los archivos en
// conflicto y aplica la lista de escritura de cada agente (agent_write_paths).
// Ver docs/enforcement.md.
//
// Sale con código 2 (bloqueo) y explica el motivo por stderr.
//
// Bootstrap: solo se importan de forma estática módulos `node:*` (válidos desde
// Node 14.8, con top-level await); los módulos del harness se cargan con import()
// dinámico después de comprobar la versión, para poder avisar con un mensaje claro
// si es vieja (en vez de fallar con un error de sintaxis que Claude Code dejaría pasar).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const nodeMajor = parseInt(String(process.versions.node).split(".")[0], 10);
if (!(nodeMajor >= 20)) {
  process.stderr.write(
    "[harness] Bloqueado: se requiere Node.js >= 20 (detectado " + process.versions.node + "). " +
      "Instala Node.js >= 20 y vuelve a intentarlo (ver README.md).\n"
  );
  process.exit(2);
}

const common = await import(new URL("../../scripts/harness_common.mjs", import.meta.url).href);
const {
  CODE_WRITERS, COMMITTERS, CONFLICT_WRITERS, ENFORCEMENT_PATHS, agentAllows, agentPatterns, bypassEnabled,
  conflictAllows, conflictedFiles, isEnforcement, isProtected, loadAgentWritePaths,
  loadProtectedPaths, relativeToRoot,
} = common;

const FILE_TOOLS = {
  Edit: "file_path",
  Write: "file_path",
  MultiEdit: "file_path",
  NotebookEdit: "notebook_path",
};
const WRITE_COMMANDS = new Set([
  "rm", "mv", "cp", "touch", "mkdir", "rmdir", "tee", "truncate", "ln",
  "chmod", "install", "dd", "patch", "unlink", "rsync",
]);
const GIT_WRITE_SUBCOMMANDS = new Set(["checkout", "restore", "rm", "mv", "apply", "am"]);
const INLINE_INTERPRETERS = new Set(["python", "python3", "py", "node", "perl", "ruby"]);
// Comandos que pueden ejecutar el texto que reciben (R55): el cuerpo de un heredoc
// dirigido a ellos se sigue analizando como comandos.
const EXEC_CONSUMERS = new Set([
  "sh", "bash", "zsh", "dash", "ksh", "fish", "node", "python", "python3", "py",
  "perl", "ruby", "eval", "source", ".", "xargs",
]);
const SEGMENT_SPLIT = /&&|\|\||;|\||\n/;
// Redirección a archivo: `>`, `>>`, `N>`, `N>>`, `&>`, `&>>`, `>|` y `>&archivo`. La
// duplicación de descriptores (`>&N`, `N>&M`, `>&-`) se excluye con el lookahead; en
// cualquier otro caso `>&palabra` redirige stdout y stderr a un archivo.
const REDIRECT = />{1,2}\|?(?:&(?!\s*(?:\d+-?|-)(?=[\s;&|<>)]|$))\s*)?\s*([^\s;&|<>]+)/g;
// Comandos que no ejecutan sus argumentos: solo en ellos un literal entre comillas es
// texto inerte (R52). Cualquier otro comando es fail-closed: sus literales se analizan.
const INERT_COMMANDS = new Set([
  "echo", "printf", "cat", "grep", "egrep", "fgrep", "rg", "wc", "head", "tail", "ls", "test",
  "[", "[[", "git", "git.exe", "pwd", "true", "false", "sort", "uniq", "diff", "cut", "tr", "less",
  "more", "stat", "file", "which", "type", "basename", "dirname", "realpath", "readlink", "date",
  "sleep", "cd", "du", "df", "nl", "tac", "rev", "cmp", "md5sum", "sha1sum", "sha256sum", "cksum",
]);
// Subcomandos de git que ejecutan texto de sus argumentos (`rebase`/`difftool` con `-x` se
// comprueban aparte); un `git` con alguno de ellos no es inerte (regla estructural (i)).
const GIT_EXEC_SUBCOMMANDS = new Set(["submodule", "filter-branch", "bisect"]);
// Shells que ejecutan el texto de `-c` (R55, R59).
const SHELLS = new Set(["sh", "bash", "zsh", "dash", "ksh", "fish"]);
const ENV_ASSIGN = /^[A-Za-z_][A-Za-z0-9_]*=/;
const EXEC_PS = /\b(invoke-expression|iex|powershell|pwsh)\b|&\s*[$(@]/i;
// Evaluadores de texto de PowerShell/cmd (sin `.exe`, en minúsculas).
const PS_EVALUATORS = new Set(["powershell", "pwsh", "cmd"]);

// Cmdlets y alias de PowerShell que escriben, mueven o borran (en minúsculas).
const PS_WRITE_COMMANDS = new Set([
  "set-content", "add-content", "out-file", "clear-content", "new-item", "remove-item",
  "move-item", "copy-item", "rename-item", "tee-object", "set-item", "export-csv",
  "export-clixml", "set-itemproperty", "clear-item", "write-output-file",
  "sc", "ac", "ni", "ri", "rm", "del", "mv", "cp", "ren", "rni", "mi", "ci", "cpi",
  "erase", "rd", "rmdir", "move", "copy", "mkdir", "md", "clc", "tee", "si",
]);
const PS_REMOVE_LIKE = new Set(["remove-item", "ri", "rm", "del", "erase", "rd", "rmdir", "new-item", "ni", "mkdir", "md"]);
const PS_COPY = new Set(["copy-item", "cp", "copy", "cpi", "ci"]);
const PS_MOVE = new Set(["move-item", "mv", "move", "mi"]);
const PS_PATH_PARAMS = new Set(["path", "filepath", "literalpath", "destination", "pspath", "lp"]);
const PS_VALUE_PARAMS = new Set([
  "value", "encoding", "itemtype", "filter", "include", "exclude", "stream", "width", "delimiter",
  "inputobject", "name", "newname", "type", "credential", "variable",
]);
const PS_DOTNET_WRITE =
  /\[(System\.)?IO\.(File|Directory)\]::(Write\w*|Append\w*|Delete|Copy|Move|Create\w*)/i;
const PS_DOTNET_ARGS =
  /\[(?:System\.)?IO\.(?:File|Directory)\]::(\w+)\s*\(\s*([^,)]*)(?:,\s*([^,)]*))?/i;

// Separadores de Bash: además de los anteriores, el `&` simple de segundo plano (R55): el que
// no forma parte de `&&`, `>&`, `<&`, `&>`, `|&` ni `N>&M`.
const SEGMENT_SPLIT_BG = /&&|\|\||;|\||\n|(?<![<>&|\\])&(?![>&])/;

/** Parte un comando en segmentos. `background` añade el `&` simple (solo Bash). */
export function splitSegments(cmd, background = false) {
  return String(cmd).split(background ? SEGMENT_SPLIT_BG : SEGMENT_SPLIT);
}

/** Como `splitSegments`, pero devuelve los rangos [inicio, fin) sobre el texto. */
function segmentRanges(text, background = false, splitter = background ? SEGMENT_SPLIT_BG : SEGMENT_SPLIT) {
  const ranges = [];
  let last = 0;
  for (const m of text.matchAll(new RegExp(splitter.source, "g"))) {
    ranges.push([last, m.index]);
    last = m.index + m[0].length;
  }
  ranges.push([last, text.length]);
  return ranges;
}

/** Tokeniza un segmento respetando comillas. `escape` es "\\" (Bash) o "`" (PowerShell). */
export function tokenize(segment, escape = "\\") {
  const tokens = [];
  let cur = "";
  let started = false;
  let quote = null;
  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else if (ch === escape && quote === '"' && i + 1 < segment.length) {
        cur += segment[++i];
      } else {
        cur += ch;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      started = true;
    } else if (ch === escape && i + 1 < segment.length) {
      cur += segment[++i];
      started = true;
    } else if (/\s/.test(ch)) {
      if (started || cur) tokens.push(cur);
      cur = "";
      started = false;
    } else {
      cur += ch;
      started = true;
    }
  }
  if (quote) {
    // Comillas sin cerrar: igual que el `except ValueError` del hook anterior.
    return segment.split(/\s+/).filter(Boolean);
  }
  if (started || cur) tokens.push(cur);
  return tokens;
}

function stripPrefix(tokens) {
  let i = 0;
  while (i < tokens.length && (ENV_ASSIGN.test(tokens[i]) || ["sudo", "env", "command", "&"].includes(tokens[i]))) {
    i++;
  }
  return tokens.slice(i);
}

function baseName(token) {
  return token.replace(/\\/g, "/").split("/").pop();
}

export function gitSubcommand(tokens) {
  if (!tokens.length || !["git", "git.exe"].includes(baseName(tokens[0]).toLowerCase())) return null;
  let i = 1;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (["-C", "-c", "--git-dir", "--work-tree"].includes(tok)) {
      i += 2;
      continue;
    }
    if (tok.startsWith("-")) {
      i += 1;
      continue;
    }
    return tok;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Texto inerte (R51-R58): heredocs, literales entre comillas y here-strings.
// ---------------------------------------------------------------------------

/**
 * Heredocs de un comando Bash: `{ word, quoted, bodyStart, bodyEnd }` por cada uno
 * (el cuerpo es `[bodyStart, bodyEnd)`, el terminador queda fuera). Devuelve `null`
 * si algún heredoc no tiene terminador (R57).
 */
export function findHeredocs(command) {
  const s = String(command);
  const found = [];
  let pending = [];
  let quote = null;
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (quote) {
      if (ch === "\\" && quote === '"') {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i++;
      continue;
    }
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      i++;
      continue;
    }
    if (ch === "<" && s[i + 1] === "<") {
      if (s[i + 2] === "<") {
        i += 3;
        continue;
      }
      let j = i + 2;
      const strip = s[j] === "-";
      if (strip) j++;
      while (s[j] === " " || s[j] === "\t") j++;
      let word = "";
      let quoted = false;
      if (s[j] === "'" || s[j] === '"') {
        const close = s.indexOf(s[j], j + 1);
        if (close === -1) {
          i = j;
          continue;
        }
        word = s.slice(j + 1, close);
        quoted = true;
        j = close + 1;
      } else {
        if (s[j] === "\\") {
          quoted = true;
          j++;
        }
        const start = j;
        while (j < s.length && !/[\s;&|<>()]/.test(s[j])) j++;
        word = s.slice(start, j);
      }
      if (word) pending.push({ word, quoted, strip, opIndex: i });
      i = j;
      continue;
    }
    if (ch === "\n" && pending.length) {
      let pos = i + 1;
      for (const hd of pending) {
        let lineStart = pos;
        let ok = false;
        for (;;) {
          let lineEnd = s.indexOf("\n", lineStart);
          if (lineEnd === -1) lineEnd = s.length;
          let line = s.slice(lineStart, lineEnd).replace(/\r$/, "");
          if (hd.strip) line = line.replace(/^\t+/, "");
          if (line === hd.word) {
            found.push({
              word: hd.word, quoted: hd.quoted, bodyStart: pos, bodyEnd: lineStart,
              termEnd: lineEnd, opIndex: hd.opIndex,
            });
            pos = lineEnd + 1;
            ok = true;
            break;
          }
          if (lineEnd >= s.length) break;
          lineStart = lineEnd + 1;
        }
        if (!ok) return null;
      }
      pending = [];
      i = Math.max(pos - 1, i + 1);
      continue;
    }
    i++;
  }
  if (pending.length) return null;
  return found;
}

function maskBlanks(text) {
  return text.replace(/[^\n]/g, "_");
}

/** Índice del cierre de una cadena entre comillas dobles (con escapes) o simples; -1 si no cierra. */
function closingQuote(s, open) {
  const q = s[open];
  for (let i = open + 1; i < s.length; i++) {
    if (q === '"' && s[i] === "\\") {
      i++;
      continue;
    }
    if (s[i] === q) return i;
  }
  return -1;
}

/** Enmascara todo (también los saltos de línea): contenido de literales entre comillas (R52, a1). */
function maskAll(text) {
  return text.replace(/[\s\S]/g, "_");
}

/**
 * Recorre el comando y devuelve `{ out, part }` (o `null` si hay comillas sin cerrar):
 * `out` con los literales entre comillas enmascarados si `maskLits` (los dobles con `$(`/acento
 * grave no), `part` con los literales intactos. Los cuerpos de `bodies` (Map bodyStart ->
 * { end, termEnd, keep }) se conservan si `keep`, y se enmascaran (con sus `\n`) si no; con
 * `maskTerm` también se enmascara la línea del terminador.
 */
function renderBash(s, bodies, maskLits, maskTerm) {
  const pending = new Map(bodies);
  let out = "";
  let part = "";
  let i = 0;
  while (i < s.length) {
    const body = pending.get(i);
    if (body) {
      pending.delete(i);
      const chunk = s.slice(i, body.end);
      const rendered = body.keep ? chunk : maskBlanks(chunk);
      out += rendered;
      part += rendered;
      i = body.end;
      if (maskTerm) {
        const term = maskBlanks(s.slice(i, body.termEnd));
        out += term;
        part += term;
        i = body.termEnd;
      }
      continue;
    }
    const ch = s[i];
    if (ch === "\\") {
      out += s.slice(i, i + 2);
      part += s.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"') {
      const close = closingQuote(s, i);
      if (close === -1) return null;
      const content = s.slice(i + 1, close);
      const inert = maskLits && (ch === "'" || !/\$\(|`/.test(content));
      out += ch + (inert ? maskAll(content) : content) + ch;
      part += s.slice(i, close + 1);
      i = close + 1;
      continue;
    }
    out += ch;
    part += ch;
    i++;
  }
  return { out, part };
}

// Consumidores de solo texto: el cuerpo de un heredoc dirigido a ellos es texto inerte (R51).
const R51_TEXT_CONSUMERS = new Set(["cat", "tee", "echo", "printf", "grep", "wc", "head", "tail"]);

/**
 * Vistas del comando Bash: `text` (estructural: literales y cuerpos de heredoc enmascarados,
 * con el terminador), `source` (mismos índices, literales intactos), `cb`/`cbl` (entrada de
 * `legacyProtectedTargets`: solo cuerpos de R51 enmascarados, sin y con literales enmascarados).
 */
function neutralizeBash(s) {
  const degraded = { text: s, source: s, degraded: true, execBodies: [], cb: s, cbl: s };
  const hds = findHeredocs(s);
  if (hds === null) return degraded;
  let withoutBodies = s;
  for (const hd of [...hds].reverse()) {
    withoutBodies = withoutBodies.slice(0, hd.bodyStart) + withoutBodies.slice(hd.bodyEnd);
  }
  const execConsumer = splitSegments(withoutBodies).some((seg) => {
    const toks = stripPrefix(tokenize(seg.trim()));
    return toks.length > 0 && EXEC_CONSUMERS.has(baseName(toks[0]));
  });
  const execBodies = [];
  const main = new Map();
  const analyzeOf = new Map();
  for (const hd of hds) {
    const body = s.slice(hd.bodyStart, hd.bodyEnd);
    const analyze = execConsumer || (!hd.quoted && /\$\(|`/.test(body));
    analyzeOf.set(hd.bodyStart, analyze);
    main.set(hd.bodyStart, { end: hd.bodyEnd, termEnd: hd.termEnd, keep: analyze });
    if (analyze && execConsumer) execBodies.push(body);
  }
  const view = renderBash(s, main, true, true);
  if (view === null) return degraded;
  // Entrada de legacyProtectedTargets: solo se enmascaran los cuerpos que R51 declara inertes
  // (consumidor de solo texto, sin R55); el resto se analiza sin enmascarar, como `guard.py`.
  const ranges = segmentRanges(view.out, true);
  const legacy = new Map();
  for (const hd of hds) {
    const range = ranges.find(([a, b]) => hd.opIndex >= a && hd.opIndex <= b) || [0, s.length];
    const toks = stripPrefix(tokenize(view.part.slice(range[0], range[1]).trim()));
    const textOnly = toks.length > 0 && R51_TEXT_CONSUMERS.has(baseName(toks[0]));
    legacy.set(hd.bodyStart, {
      end: hd.bodyEnd, termEnd: hd.termEnd, keep: !(textOnly && !analyzeOf.get(hd.bodyStart)),
    });
  }
  const cb = renderBash(s, legacy, false, false);
  const cbl = renderBash(s, legacy, true, false);
  if (cb === null || cbl === null) return degraded;
  return { text: view.out, source: view.part, degraded: false, execBodies, cb: cb.part, cbl: cbl.out };
}

function neutralizePowerShell(s) {
  const exec = EXEC_PS.test(s);
  const re = /@(['"])[ \t]*\r?\n/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = re.exec(s))) {
    const q = m[1];
    const bodyStart = m.index + m[0].length;
    let closeAt;
    if (s.startsWith(q + "@", bodyStart)) {
      closeAt = bodyStart;
    } else {
      const idx = s.indexOf("\n" + q + "@", bodyStart);
      if (idx === -1) return { text: s, source: s, degraded: true, execBodies: [] };
      closeAt = idx + 1;
    }
    out += s.slice(last, bodyStart);
    const chunk = s.slice(bodyStart, closeAt);
    out += exec ? chunk : maskBlanks(chunk);
    last = closeAt;
    re.lastIndex = closeAt;
  }
  out += s.slice(last);
  return { text: out, source: out, degraded: false, execBodies: [] };
}

/**
 * Enmascara el texto inerte (cuerpos de heredoc, literales entre comillas,
 * here-strings de PowerShell) con `_` conservando longitud y saltos de línea, de
 * modo que los índices coinciden con el comando original. Si no se puede analizar
 * (comillas sin cerrar, heredoc sin terminador) devuelve el original con
 * `degraded: true` (R57).
 */
export function neutralizeInertText(command, shell = "bash") {
  const s = String(command);
  return shell === "powershell" ? neutralizePowerShell(s) : neutralizeBash(s);
}

/** Contenidos de `$(...)` y de acentos graves en un texto ya enmascarado (rangos [ini, fin)). */
function substitutionRanges(text) {
  const ranges = [];
  let i = 0;
  while (i < text.length) {
    if (text[i] === "\\") {
      i += 2;
      continue;
    }
    if (text[i] === "$" && text[i + 1] === "(") {
      let depth = 1;
      let j = i + 2;
      while (j < text.length && depth > 0) {
        if (text[j] === "(") depth++;
        else if (text[j] === ")") depth--;
        j++;
      }
      ranges.push([i + 2, depth === 0 ? j - 1 : text.length]);
      i = j;
      continue;
    }
    if (text[i] === "`") {
      let k = i + 1;
      while (k < text.length && text[k] !== "`") k += text[k] === "\\" ? 2 : 1;
      ranges.push([i + 1, Math.min(k, text.length)]);
      i = k + 1;
      continue;
    }
    i++;
  }
  return ranges;
}

/** Destinos de redirección (sin comillas) de un texto enmascarado; los lee del original. */
function redirectTargets(text, original, escape) {
  const out = [];
  for (const m of text.matchAll(REDIRECT)) {
    const end = m.index + m[0].length;
    const raw = original.slice(end - m[1].length, end);
    out.push(tokenize(raw, escape)[0] ?? raw);
  }
  return out;
}

/** Análisis Bash: destinos de redirección, segmentos tokenizados y cuerpos que se ejecutan. */
function bashAnalysis(original, depth = 0) {
  // En `depth >= 4` se degrada (a6, R57): análisis sin enmascarar y sin recursión adicional.
  const neutral =
    depth >= 4
      ? { text: original, source: original, degraded: true, execBodies: [] }
      : neutralizeInertText(original, "bash");
  const text = neutral.text;
  // `original` pasa a ser el texto con los cuerpos de heredoc enmascarados pero con
  // los literales intactos (mismos índices que `text`): de ahí se leen los destinos.
  original = neutral.source;
  const result = {
    redirects: redirectTargets(text, original, "\\"),
    segments: [],
    execBodies: [...neutral.execBodies],
    psScripts: [],
  };
  const raws = [];
  const rawPre = [];
  for (const [a, b] of segmentRanges(text, true)) {
    const raw = original.slice(a, b).trim();
    if (/^_+$/.test(raw)) continue; // línea de cuerpo de heredoc o terminador enmascarados
    const pre = tokenize(raw);
    const toks = stripPrefix(pre);
    rawPre.push(pre);
    if (toks.length) {
      result.segments.push(toks);
      raws.push(raw);
    }
  }
  if (depth < 4) {
    const inners = substitutionRanges(text).map(([a, b]) => original.slice(a, b));
    // Regla estructural (R52, R55, R59): un literal entre comillas solo es inerte si TODO el
    // comando es inerte (`isInertCommand`). Si no lo es, el contenido de los literales de todos
    // los segmentos, incluidos los valores `VAR=`, se analiza de forma recursiva.
    const inert = !neutral.degraded && isInertNeutral(neutral);
    const segments = [...result.segments];
    segments.forEach((toks, n) => {
      inners.push(...shellScripts(toks));
      if (inert) return;
      for (const tok of toks.slice(1)) {
        if (/[\s<>;&|`]|\$\(/.test(tok)) inners.push(tok);
      }
      // cmd / powershell / pwsh / iex en cualquier posición: su texto es de PowerShell/cmd.
      const psToks = stripPrefix(tokenize(raws[n], "`"));
      const at = psToks.findIndex((t) => isPsEvaluator(t));
      if (at >= 0) result.psScripts.push(...evalScripts(psToks.slice(at)));
    });
    if (!inert) {
      for (const pre of rawPre) {
        for (const tok of pre) {
          // `VAR=valor`: el valor se ejecuta como comando en `X='...'; eval "$X"`, `GIT_PAGER=...`.
          if (!ENV_ASSIGN.test(tok)) continue;
          const value = tok.slice(tok.indexOf("=") + 1);
          if (/[\s<>;&|`]|\$\(/.test(value)) inners.push(value);
        }
      }
    }
    for (const script of inners) {
      const inner = bashAnalysis(script, depth + 1);
      result.redirects.push(...inner.redirects);
      result.segments.push(...inner.segments);
      result.execBodies.push(...inner.execBodies);
      result.psScripts.push(...inner.psScripts);
    }
  }
  return result;
}

function normalizedName(token) {
  return baseName(token).toLowerCase().replace(/\.exe$/, "");
}

function isPsEvaluator(token) {
  const name = normalizedName(token);
  return PS_EVALUATORS.has(name) || name === "iex" || name === "invoke-expression";
}

/** Un segmento es inerte (sus literales son texto) si su comando solo emite o lee texto. */
function isInertSegment(toks) {
  const name = baseName(toks[0]).toLowerCase();
  if (!INERT_COMMANDS.has(name)) return false;
  if (name === "git" || name === "git.exe") {
    // `git -c alias.x='!cmd' x` ejecuta el texto del alias; `--config-env` también.
    if (toks.slice(1).some((t) => /^-c|^--config/.test(t))) return false;
    const sub = gitSubcommand(toks);
    const rest = sub ? toks.slice(toks.indexOf(sub, 1) + 1) : [];
    if (sub === "rebase") return !rest.some((t) => /^-x|^--exec/.test(t));
    if (sub === "difftool" || sub === "mergetool") return !rest.some((t) => /^-x|^--extcmd/.test(t));
    return !GIT_EXEC_SUBCOMMANDS.has(sub);
  }
  return true;
}

/** Regla estructural (i), sobre las vistas de `neutralizeBash` (que no está degradada). */
function isInertNeutral(neutral) {
  for (const [a, b] of segmentRanges(neutral.text, true)) {
    const raw = neutral.source.slice(a, b).trim();
    if (!raw || /^_+$/.test(raw)) continue; // vacío, cuerpo de heredoc o terminador
    const pre = tokenize(raw);
    let i = 0;
    while (i < pre.length && (ENV_ASSIGN.test(pre[i]) || ["sudo", "env", "command", "&"].includes(pre[i]))) {
      // `VAR='a b' cmd` o `VAR='a>b' cmd`: el programa puede ejecutar el valor.
      if (ENV_ASSIGN.test(pre[i]) && /[\s<>;&|]/.test(pre[i].slice(pre[i].indexOf("=") + 1))) return false;
      i++;
    }
    const toks = pre.slice(i);
    if (!toks.length) return false; // segmento formado solo por asignaciones
    if (!isInertSegment(toks)) return false;
  }
  return true;
}

/**
 * Regla estructural (i): un literal entre comillas solo es inerte (R52) si TODO el comando
 * lo es: cada segmento empieza por un comando de `INERT_COMMANDS`, sin segmentos de solo
 * asignaciones ni prefijos `VAR=` con literales con espacios o `<>;&|`, `git` sin `-c` ni
 * subcomandos que ejecuten texto, y el `&` de segundo plano separa segmentos.
 */
export function isInertCommand(command) {
  const neutral = neutralizeBash(String(command));
  return !neutral.degraded && isInertNeutral(neutral);
}

/** Textos que evalúa `iex`/`Invoke-Expression`/`powershell`/`pwsh`/`cmd` (toks[0] es el evaluador). */
function evalScripts(toks) {
  const name = normalizedName(toks[0]);
  let tail;
  if (name === "iex" || name === "invoke-expression") {
    tail = toks.slice(1);
  } else {
    const idx = toks.findIndex((t, i) => i > 0 && /^(?:--?|\/{1,2})(?:c|command|k)$/i.test(t));
    tail = idx > 0 ? toks.slice(idx + 1) : toks.slice(1);
  }
  return tail.length ? [tail.join(" "), ...tail] : [];
}

/** Scripts que ejecuta un segmento: argumento de `-c` de un shell, o argumentos de `eval`. */
function shellScripts(toks) {
  const name = baseName(toks[0]);
  if (name === "eval") return toks.length > 1 ? [toks.slice(1).join(" ")] : [];
  if (!SHELLS.has(name)) return [];
  const idx = toks.findIndex((t, i) => i > 0 && /^-[A-Za-z]*c[A-Za-z]*$/.test(t));
  if (idx < 1) return [];
  let at = idx + 1;
  while (at < toks.length && toks[at] === "--") at++;
  return at < toks.length ? [toks[at]] : [];
}

function inlineCandidates(arg) {
  return arg.match(/[\w./\\-]+/g) || [];
}

function protectedRel(cand, protectedPaths, root) {
  const rel = relativeToRoot(cand, root);
  return rel && isProtected(rel, protectedPaths) ? rel : null;
}

// Regla estructural (ii): port literal de `bash_protected_targets` de `guard.py` (f103d8b).
const LEGACY_REDIRECT = /(?<![0-9&])>{1,2}\s*([^\s;&|<>]+)/g;
const LEGACY_SEGMENT_SPLIT = /&&|\|\||;|\||\n/;

/** `strip_prefix` de `guard.py`: solo `VAR=`, `sudo`, `env` y `command` (sin `&`). */
function legacyStripPrefix(tokens) {
  let i = 0;
  while (i < tokens.length && (ENV_ASSIGN.test(tokens[i]) || ["sudo", "env", "command"].includes(tokens[i]))) i++;
  return tokens.slice(i);
}

/**
 * Rutas protegidas que encontraría el algoritmo de `guard.py` en `text`; los tokens y los
 * destinos se leen de `source` (mismos índices que `text`). Se une siempre al análisis actual.
 */
export function legacyProtectedTargets(text, source, protectedPaths, root) {
  const hits = [];
  for (const m of text.matchAll(LEGACY_REDIRECT)) {
    const end = m.index + m[0].length;
    const raw = source.slice(end - m[1].length, end);
    const rel = protectedRel(tokenize(raw)[0] ?? raw, protectedPaths, root);
    if (rel) hits.push(rel);
  }
  for (const [a, b] of segmentRanges(text, false, LEGACY_SEGMENT_SPLIT)) {
    const toks = legacyStripPrefix(tokenize(source.slice(a, b).trim()));
    if (!toks.length) continue;
    const name = baseName(toks[0]);
    const args = toks.slice(1);
    const writes =
      WRITE_COMMANDS.has(name) ||
      (name === "sed" && args.some((x) => x.startsWith("-i") || x === "--in-place")) ||
      GIT_WRITE_SUBCOMMANDS.has(gitSubcommand(toks)) ||
      (INLINE_INTERPRETERS.has(name) && args.some((x) => x === "-c" || x === "-e"));
    if (!writes) continue;
    for (const arg of args) {
      const candidates = INLINE_INTERPRETERS.has(name) ? inlineCandidates(arg) : [arg];
      for (const cand of candidates) {
        const rel = protectedRel(cand, protectedPaths, root);
        if (rel) hits.push(rel);
      }
    }
  }
  return hits;
}

export function bashProtectedTargets(command, protectedPaths, root) {
  const analysis = bashAnalysis(String(command));
  const hits = [];
  // (ii) Algoritmo de `guard.py` sobre el texto sin enmascarar, salvo los cuerpos de heredoc
  // que R51 declara inertes; sin enmascarar nada si el comando está degradado (R57).
  const neutral = neutralizeBash(String(command));
  const legacyInert = !neutral.degraded && isInertNeutral(neutral);
  hits.push(
    ...legacyProtectedTargets(legacyInert ? neutral.cbl : neutral.cb, neutral.cb, protectedPaths, root)
  );
  for (const target of analysis.redirects) {
    const rel = protectedRel(target, protectedPaths, root);
    if (rel) hits.push(rel);
  }
  for (const toks of analysis.segments) {
    const name = baseName(toks[0]);
    const args = toks.slice(1);
    const writes =
      WRITE_COMMANDS.has(name) ||
      (name === "sed" && args.some((a) => a.startsWith("-i") || a === "--in-place")) ||
      GIT_WRITE_SUBCOMMANDS.has(gitSubcommand(toks)) ||
      (INLINE_INTERPRETERS.has(name) && args.some((a) => a === "-c" || a === "-e"));
    if (!writes) continue;
    for (const arg of args) {
      const candidates = INLINE_INTERPRETERS.has(name) ? inlineCandidates(arg) : [arg];
      for (const cand of candidates) {
        const rel = protectedRel(cand, protectedPaths, root);
        if (rel) hits.push(rel);
      }
    }
  }
  // Heredoc dirigido a un intérprete: su cuerpo aporta candidatos de ruta (R55).
  for (const body of analysis.execBodies) {
    for (const cand of inlineCandidates(body)) {
      const rel = protectedRel(cand, protectedPaths, root);
      if (rel) hits.push(rel);
    }
  }
  // Texto que evalúan cmd / powershell / pwsh: se analiza como PowerShell.
  for (const script of analysis.psScripts) hits.push(...powershellProtectedTargets(script, protectedPaths, root));
  return hits;
}

function psArgCandidates(arg) {
  const out = [];
  let value = arg;
  const named = /^-[A-Za-z]+:(.+)$/.exec(arg);
  if (named) value = named[1];
  else if (arg.startsWith("-")) return out;
  for (const part of value.split(",")) if (part) out.push(part);
  return out;
}

/** Análisis PowerShell: texto enmascarado (here-strings), redirecciones y segmentos. */
function powershellAnalysis(command, depth = 0) {
  // En `depth >= 4` se degrada (R57, R58): se analiza sin enmascarar y sin recursión adicional.
  const text = depth >= 4 ? command : neutralizeInertText(command, "powershell").text;
  const segments = [];
  for (const segment of splitSegments(text)) {
    const trimmed = segment.trim();
    if (!trimmed) continue;
    segments.push({ text: trimmed, toks: stripPrefix(tokenize(trimmed, "`")) });
  }
  const result = { text, redirects: redirectTargets(text, text, "`"), segments };
  if (depth < 4) {
    // Texto evaluado (`iex`, `Invoke-Expression`, `powershell -c`, `pwsh -Command`) y
    // bloques `{...}` (`& { }`, `. { }`, `ForEach-Object { }`): se analizan de forma recursiva.
    const inners = braceBlocks(text);
    for (const { toks } of [...segments]) {
      const at = toks.findIndex((t) => isPsEvaluator(t));
      if (at >= 0) inners.push(...evalScripts(toks.slice(at)));
    }
    for (const script of inners) {
      const inner = powershellAnalysis(script, depth + 1);
      result.redirects.push(...inner.redirects);
      result.segments.push(...inner.segments);
    }
  }
  return result;
}

/** Contenido de los bloques `{...}` más externos de un texto. */
function braceBlocks(text) {
  const blocks = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (text[i] === "}" && depth > 0) {
      depth--;
      if (depth === 0) blocks.push(text.slice(start, i));
    }
  }
  if (depth > 0) blocks.push(text.slice(start));
  return blocks;
}

export function powershellProtectedTargets(command, protectedPaths, root) {
  const analysis = powershellAnalysis(String(command));
  const hits = [];
  for (const target of analysis.redirects) {
    const rel = protectedRel(target, protectedPaths, root);
    if (rel) hits.push(rel);
  }
  for (const { text, toks } of analysis.segments) {
    if (PS_DOTNET_WRITE.test(text)) {
      for (const word of text.match(/[^\s'"`(),;=]+/g) || []) {
        const rel = protectedRel(word, protectedPaths, root);
        if (rel) hits.push(rel);
      }
    }
    if (!toks.length) continue;
    const name = baseName(toks[0]).toLowerCase().replace(/\.exe$/, "");
    const args = toks.slice(1);
    const writes =
      PS_WRITE_COMMANDS.has(name) ||
      WRITE_COMMANDS.has(name) ||
      (name === "sed" && args.some((a) => a.startsWith("-i") || a === "--in-place")) ||
      GIT_WRITE_SUBCOMMANDS.has(gitSubcommand(toks)) ||
      (INLINE_INTERPRETERS.has(name) && args.some((a) => a === "-c" || a === "-e"));
    if (!writes) continue;
    for (const arg of args) {
      const candidates = INLINE_INTERPRETERS.has(name) ? inlineCandidates(arg) : psArgCandidates(arg);
      for (const cand of candidates) {
        const rel = protectedRel(cand, protectedPaths, root);
        if (rel) hits.push(rel);
      }
    }
  }
  return hits;
}

// ---------------------------------------------------------------------------
// Destino real de escritura (R67): qué rutas del repo modifica un comando.
// ---------------------------------------------------------------------------

// Opciones que consumen el valor siguiente, por comando.
const OPTION_VALUES = {
  truncate: ["-s", "-r", "--size", "--reference"],
  mkdir: ["-m", "--mode"],
  install: ["-m", "-o", "-g", "-S", "--mode", "--owner", "--group", "--suffix"],
  cp: ["-S", "--suffix"],
  mv: ["-S", "--suffix"],
  ln: ["-S", "--suffix"],
  rsync: ["-e", "--rsh", "--exclude", "--include", "--filter", "-f"],
  touch: ["-d", "-t", "-r", "--date", "--reference"],
  sed: ["-e", "-f", "-l", "--expression", "--file", "--line-length"],
  patch: ["-i", "-p", "-d", "-o", "-r", "-F"],
  chmod: ["--reference"],
  dd: [],
};
const TARGET_DIR_COMMANDS = new Set(["cp", "mv", "install", "ln"]);

/** Quita redirecciones (`>`, `2>`, `<`, `<<EOF`) de los tokens de un segmento. */
function dropRedirections(toks) {
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (/^(?:\d*|&)(?:>>?\|?|<<?<?)&?$/.test(t)) {
      i++;
      continue;
    }
    if (/^(?:\d*|&)(?:>>?\|?|<<?<?)/.test(t)) continue;
    out.push(t);
  }
  return out;
}

function splitOptions(name, args) {
  const valued = new Set(OPTION_VALUES[name] || []);
  const positional = [];
  const options = [];
  let targetDir = null;
  let afterDashes = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (afterDashes) {
      positional.push(a);
      continue;
    }
    if (a === "--") {
      afterDashes = true;
      continue;
    }
    if (a.length > 1 && a.startsWith("-")) {
      options.push(a);
      const eq = a.indexOf("=");
      const key = eq > 0 ? a.slice(0, eq) : a;
      if (TARGET_DIR_COMMANDS.has(name) && (key === "-t" || key === "--target-directory")) {
        targetDir = eq > 0 ? a.slice(eq + 1) : args[++i];
        continue;
      }
      if (eq < 0 && valued.has(a) && i + 1 < args.length) i++;
      continue;
    }
    positional.push(a);
  }
  return { positional, options, targetDir, afterDashes };
}

/** Rutas que escribe un comando estilo Unix (o git), tras `stripPrefix`. */
function unixCommandTargets(toksRaw) {
  const toks = dropRedirections(toksRaw);
  if (!toks.length) return [];
  const sub = gitSubcommand(toks);
  if (sub) {
    const rest = toks.slice(toks.indexOf(sub, 1) + 1);
    if (sub === "rm" || sub === "mv") return splitOptions("git", rest).positional;
    if (sub === "checkout" || sub === "restore") {
      const dashes = rest.indexOf("--");
      if (dashes >= 0) return rest.slice(dashes + 1);
      if (sub === "restore") {
        const out = [];
        for (let i = 0; i < rest.length; i++) {
          const a = rest[i];
          if (a === "-s" || a === "--source") i++;
          else if (!a.startsWith("-")) out.push(a);
        }
        return out;
      }
    }
    return [];
  }
  const name = baseName(toks[0]);
  const args = toks.slice(1);
  if (name === "sed") {
    const inPlace = args.some((a) => a === "--in-place" || a.startsWith("--in-place=") || /^-[A-Za-z]*i/.test(a));
    if (!inPlace) return [];
    const { positional, options } = splitOptions("sed", args);
    const hasScript = options.some((o) => o === "-e" || o === "-f" || o.startsWith("--expression") || o.startsWith("--file"));
    return hasScript ? positional : positional.slice(1);
  }
  if (!WRITE_COMMANDS.has(name)) return [];
  if (name === "dd") return args.filter((a) => a.startsWith("of=")).map((a) => a.slice(3));
  const { positional, options, targetDir } = splitOptions(name, args);
  if (["tee", "rm", "rmdir", "touch", "mkdir", "truncate", "unlink", "patch"].includes(name)) return positional;
  if (name === "chmod") return options.some((o) => o.startsWith("--reference")) ? positional : positional.slice(1);
  if (name === "mv") return targetDir ? [targetDir, ...positional] : positional;
  if (name === "install" && options.includes("-d")) return positional;
  if (targetDir) return [targetDir];
  return positional.length ? [positional[positional.length - 1]] : [];
}

function relativeTargets(candidates, root) {
  const out = [];
  for (const cand of candidates) {
    if (!cand) continue;
    const rel = relativeToRoot(cand, root);
    if (rel) out.push(rel);
  }
  return out;
}

/** Destinos reales de escritura de un comando Bash dentro del repo (rel con '/'). */
export function bashWriteTargets(command, root) {
  const analysis = bashAnalysis(String(command));
  const raw = [...analysis.redirects];
  for (const toks of analysis.segments) raw.push(...unixCommandTargets(toks));
  const out = relativeTargets(raw, root);
  for (const script of analysis.psScripts) out.push(...powershellWriteTargets(script, root));
  return out;
}

/** Une los tokens de un array de rutas separado por `, ` (`a,` `b` -> `a,b`). */
function joinCommaTokens(args) {
  const out = [];
  for (const a of args) {
    if (out.length && (out[out.length - 1].endsWith(",") || a.startsWith(","))) out[out.length - 1] += a;
    else out.push(a);
  }
  return out;
}

function psCommandTargets(name, rawArgs) {
  const args = joinCommaTokens(rawArgs);
  const named = [];
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const m = /^-([A-Za-z]+)(?::(.*))?$/.exec(a);
    if (!m) {
      positional.push(a);
      continue;
    }
    const key = m[1].toLowerCase();
    let value = m[2];
    if (value === undefined && (PS_PATH_PARAMS.has(key) || PS_VALUE_PARAMS.has(key)) && i + 1 < args.length) {
      value = args[++i];
    }
    if (PS_PATH_PARAMS.has(key) && value) named.push(...value.split(",").filter(Boolean));
  }
  const split = (list) => list.flatMap((p) => p.split(",").filter(Boolean));
  if (PS_REMOVE_LIKE.has(name)) return [...named, ...split(positional)];
  if (PS_MOVE.has(name)) return [...named, ...split(positional)];
  if (PS_COPY.has(name)) {
    const hasDestination = args.some((a) => /^-destination\b/i.test(a));
    return hasDestination ? named : [...named, ...split(positional.slice(1, 2))];
  }
  return named.length ? named : split(positional.slice(0, 1));
}

/** Destinos reales de escritura de un comando PowerShell dentro del repo. */
export function powershellWriteTargets(command, root) {
  const analysis = powershellAnalysis(String(command));
  const raw = analysis.redirects.filter((t) => !t.startsWith("$"));
  for (const { text, toks } of analysis.segments) {
    const dotnet = PS_DOTNET_ARGS.exec(text);
    if (dotnet && PS_DOTNET_WRITE.test(text)) {
      const strip = (v) => (v === undefined ? null : tokenize(v.trim(), "`")[0] ?? null);
      raw.push(strip(dotnet[2]));
      if (/^(Copy|Move)$/i.test(dotnet[1])) raw.push(strip(dotnet[3]));
    }
    if (!toks.length) continue;
    const name = baseName(toks[0]).toLowerCase().replace(/\.exe$/, "");
    if (PS_WRITE_COMMANDS.has(name)) raw.push(...psCommandTargets(name, toks.slice(1)));
    else raw.push(...unixCommandTargets(toks));
  }
  return relativeTargets(raw, root);
}

function blockMessage(message) {
  return (
    "[harness] Bloqueado: " + message + "\n" +
    "Ver docs/enforcement.md. Todo cambio de código pasa por el " +
    "flujo SDD (spec_author → aprobación humana → implementer → reviewer).\n"
  );
}

function allowlistMessage(agent, rel, map) {
  const allowed = agentPatterns(agent, map).join(", ") || "(ninguna)";
  return blockMessage(
    "`" + rel + "` no está en agent_write_paths de `" + (agent || "leader") + "` (harness.json; permitido: " +
      allowed + "). Cada agente solo escribe sus propios archivos."
  );
}

/** Bloqueo del implementer sobre archivos de enforcement: solo se proponen en el draft. */
function enforcementMessage(rels) {
  const paths = [...new Set(rels)].sort();
  const adds = paths.map((rel) => "node scripts/draft_flow.mjs add <name> " + rel).join("; ");
  return blockMessage(
    paths.map((rel) => "`" + rel + "`").join(", ") +
      " es un archivo de enforcement: ningún agente lo modifica en su sitio. Escribe su versión en el draft " +
      "de la feature (" + adds + ") y el humano la promueve (docs/enforcement.md, «Draft de enforcement»)."
  );
}

// El merger usa lista de permitidos en Bash (no de prohibidos).
const MERGER_META = /[;&|<>`$()\r\n]/;
// Expansión de llaves de Bash (`{--output=x,HEAD}` produce otros argumentos); solo se admiten
// las llaves de la sintaxis de revisiones de git (`@{...}`, `^{...}`).
const MERGER_BRACE = /(?<![@^])\{/;
const MERGER_READ_SUBCOMMANDS = new Set(["status", "diff", "log", "show"]);

/** Decisión para el merger en Bash/PowerShell. No tiene efectos secundarios. */
function mergerBashDecision(tool, command, root, conflicted) {
  const deny = {
    block: true,
    message: blockMessage(
      "el merger solo puede ejecutar en Bash: git status, git diff, git log, git show (sin --output), " +
        "git add <archivos en conflicto> y ./init.sh, de uno en uno y sin redirecciones; " +
        "`git fetch`, `git merge` y `git commit` los ejecuta el leader."
    ),
  };
  if (tool !== "Bash") return deny;
  const cmd = String(command).trim();
  if (MERGER_META.test(cmd) || MERGER_BRACE.test(cmd)) return deny;
  if (cmd === "./init.sh") return { block: false };
  const tokens = tokenize(cmd);
  if (tokens[0] !== "git") return deny;
  if (MERGER_READ_SUBCOMMANDS.has(tokens[1])) {
    return tokens.slice(2).some((t) => t.startsWith("--ou")) ? deny : { block: false };
  }
  if (tokens[1] !== "add") return deny;
  const rest = tokens.slice(2);
  const dashes = rest.indexOf("--");
  const before = dashes >= 0 ? rest.slice(0, dashes) : rest;
  if (before.some((t) => t.startsWith("-"))) return deny;
  const paths = dashes >= 0 ? [...before, ...rest.slice(dashes + 1)] : rest;
  const allowed = (p) => {
    if (/[*?[]/.test(p) || p.startsWith(":")) return false;
    const rel = relativeToRoot(p, root);
    return rel !== null && conflicted.includes(rel) && !isEnforcement(rel);
  };
  return paths.length && paths.every(allowed) ? { block: false } : deny;
}

/** Decide si se bloquea una llamada. No tiene efectos secundarios. */
export function decide(data, root) {
  const tool = data.tool_name || "";
  const toolInput = data.tool_input || {};
  const agent = data.agent_type || "";
  const isShell = tool === "Bash" || tool === "PowerShell";
  // Salida de un merge con harness.json en conflicto: va antes de leerlo (con marcadores
  // de conflicto no es JSON y el hook bloquearía todo). Solo el comando exacto.
  if (isShell && COMMITTERS.has(agent) && String(toolInput.command || "").trim() === "git merge --abort") {
    return { block: false };
  }
  const protectedPaths = loadProtectedPaths(root);
  const map = loadAgentWritePaths(root);
  const who = agent || "principal";
  const conflicted = CONFLICT_WRITERS.has(agent) ? conflictedFiles(root) : [];

  if (CONFLICT_WRITERS.has(agent) && isShell) {
    return mergerBashDecision(tool, toolInput.command || "", root, conflicted);
  }

  if (Object.prototype.hasOwnProperty.call(FILE_TOOLS, tool)) {
    const rel = relativeToRoot(toolInput[FILE_TOOLS[tool]] || "", root);
    if (CONFLICT_WRITERS.has(agent) && isEnforcement(rel)) {
      return {
        block: true,
        message: blockMessage(
          "`" + rel + "` es un archivo de enforcement: el merger no puede modificarlo aunque esté en " +
            "conflicto; el leader debe abortar el merge (git merge --abort) y consultar al humano."
        ),
      };
    }
    if (CODE_WRITERS.has(agent) && isEnforcement(rel)) {
      return { block: true, message: enforcementMessage([rel]) };
    }
    if (isProtected(rel, protectedPaths) && !CODE_WRITERS.has(agent) && !conflictAllows(agent, rel, conflicted)) {
      return {
        block: true,
        message: blockMessage(
          "`" + rel + "` es una ruta protegida (harness.json) y solo la puede " +
            "modificar el subagente implementer (agente actual: `" + who + "`)."
        ),
      };
    }
    if (map && rel !== null && !agentAllows(agent, rel, map, protectedPaths, conflicted)) {
      return { block: true, message: allowlistMessage(agent, rel, map) };
    }
    return { block: false };
  }

  if (isShell) {
    const command = toolInput.command || "";
    const gitTokens = (segment) => gitSubcommand(stripPrefix(tokenize(segment.trim(), tool === "PowerShell" ? "`" : "\\")));
    for (const segment of splitSegments(command, tool === "Bash")) {
      const sub = gitTokens(segment);
      if ((sub === "merge" || sub === "pull") && !COMMITTERS.has(agent)) {
        return {
          block: true,
          message: blockMessage("solo el leader puede ejecutar git merge o git pull (agente actual: `" + agent + "`)."),
        };
      }
      if (sub === "commit" && !COMMITTERS.has(agent)) {
        return { block: true, message: blockMessage("solo el leader puede hacer commits (agente actual: `" + agent + "`).") };
      }
      if (sub === "push" && !COMMITTERS.has(agent)) {
        return {
          block: true,
          message: blockMessage(
            "solo el leader puede hacer push, y solo si el humano lo pide o " +
              "lo confirma (agente actual: `" + agent + "`)."
          ),
        };
      }
    }
    const protectedTargets = tool === "Bash" ? bashProtectedTargets : powershellProtectedTargets;
    if (CODE_WRITERS.has(agent)) {
      const hits = protectedTargets(command, ENFORCEMENT_PATHS, root);
      if (hits.length) return { block: true, message: enforcementMessage(hits) };
    } else {
      const hits = protectedTargets(command, protectedPaths, root);
      if (hits.length) {
        return {
          block: true,
          message: blockMessage(
            "el comando modifica rutas protegidas (" + [...new Set(hits)].sort().join(", ") + ") " +
              "y solo el implementer puede hacerlo (agente actual: `" + who + "`)."
          ),
        };
      }
    }
    if (map) {
      const targets = tool === "Bash" ? bashWriteTargets(command, root) : powershellWriteTargets(command, root);
      const denied = targets.find((rel) => !agentAllows(agent, rel, map, protectedPaths));
      if (denied) return { block: true, message: allowlistMessage(agent, denied, map) };
    }
  }
  return { block: false };
}

function logBypass(data, root) {
  const session = String(data.session_id || "sin-sesion").replace(/[^A-Za-z0-9_-]/g, "_");
  const folder = path.join(root, "progress", "bypass");
  fs.mkdirSync(folder, { recursive: true });
  const now = new Date().toISOString().replace(/\.\d+Z$/, "+00:00");
  const detail = JSON.stringify(data.tool_input || {}).slice(0, 500);
  fs.appendFileSync(
    path.join(folder, session + ".md"),
    "- " + now + " · agente `" + (data.agent_type || "principal") + "` · `" + data.tool_name + "` · " + detail + "\n",
    "utf8"
  );
}

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

export function main() {
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  let data;
  try {
    data = JSON.parse(readStdin());
  } catch {
    return 0;
  }
  if (data === null || typeof data !== "object") return 0;
  try {
    if (bypassEnabled()) {
      logBypass(data, root);
      return 0;
    }
    const result = decide(data, root);
    if (result.block) {
      process.stderr.write(result.message);
      return 2;
    }
    return 0;
  } catch (err) {
    process.stderr.write(
      "[harness] Bloqueado: error inesperado en el hook guard (" + (err && err.message ? err.message : err) +
        "). Se bloquea por seguridad (fail-closed).\n"
    );
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(main());
}
