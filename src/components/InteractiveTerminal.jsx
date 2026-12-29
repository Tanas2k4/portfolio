import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { SiFedora } from "react-icons/si";
import { FiChevronDown, FiCheck } from "react-icons/fi";
import { useApp } from "../context/AppContext";
import { musicBoxPlayer } from "../utils/musicBox";
import {
  HOME_DIR,
  createInitialFs,
  resolvePath,
  formatPromptPath,
  getNode,
  splitParent,
  cloneFs,
  ensureDir,
  buildTreeLines,
  findInFs,
} from "../utils/virtualFs";

const COMMAND_LIST = [
  "help",
  "man",
  "ls",
  "cd",
  "pwd",
  "tree",
  "cat",
  "nano",
  "vim",
  "vi",
  "head",
  "tail",
  "mkdir",
  "touch",
  "echo",
  "mv",
  "cp",
  "rm",
  "grep",
  "find",
  "wc",
  "history",
  "date",
  "uname",
  "hostname",
  "id",
  "whoami",
  "neofetch",
  "career",
  "projects",
  "awards",
  "stack",
  "contact",
  "omp",
  "theme",
  "snow",
  "santa",
  "music",
  "lang",
  "clear",
  "exit",
];

// Oh My Posh themes — "none" is the default plain Fedora prompt!
const OMP_THEMES = {
  none: {
    name: "none",
    label: "Default (plain)",
    bg: "#1e1e1e",
    fg: "#f6f5f4",
    caret: "#ffffff",
  },
  fedora: {
    name: "fedora",
    label: "fedora",
    userBg: "#3c6eb4",
    userText: "#ffffff",
    dirBg: "#51a2da",
    dirText: "#0f172a",
    gitBg: "#34d399",
    gitText: "#0f172a",
    arrowColor: "#60a5fa",
    bg: "#1b1d22",
    fg: "#f6f5f4",
    caret: "#60a5fa",
  },
  jandedobbeleer: {
    name: "jandedobbeleer",
    label: "jandedobbeleer",
    userBg: "#c386f1",
    userText: "#ffffff",
    dirBg: "#ff479c",
    dirText: "#ffffff",
    gitBg: "#fffb38",
    gitText: "#193549",
    arrowColor: "#61afef",
    bg: "#181a20",
    fg: "#e5e9f0",
    caret: "#61afef",
  },
  tokyonight: {
    name: "tokyonight",
    label: "tokyonight",
    userBg: "#7aa2f7",
    userText: "#1a1b26",
    dirBg: "#bb9af7",
    dirText: "#1a1b26",
    gitBg: "#9ece6a",
    gitText: "#1a1b26",
    arrowColor: "#7dcfff",
    bg: "#1a1b26",
    fg: "#c0caf5",
    caret: "#7dcfff",
  },
  dracula: {
    name: "dracula",
    label: "dracula",
    userBg: "#bd93f9",
    userText: "#282a36",
    dirBg: "#ff79c6",
    dirText: "#282a36",
    gitBg: "#50fa7b",
    gitText: "#282a36",
    arrowColor: "#f1fa8c",
    bg: "#21222c",
    fg: "#f8f8f2",
    caret: "#f1fa8c",
  },
  catppuccin: {
    name: "catppuccin",
    label: "catppuccin",
    userBg: "#cba6f7",
    userText: "#1e1e2e",
    dirBg: "#89b4fa",
    dirText: "#1e1e2e",
    gitBg: "#a6e3a1",
    gitText: "#1e1e2e",
    arrowColor: "#f9e2af",
    bg: "#1e1e2e",
    fg: "#cdd6f4",
    caret: "#f9e2af",
  },
  gruvbox: {
    name: "gruvbox",
    label: "gruvbox",
    userBg: "#d65d0e",
    userText: "#fbf1c7",
    dirBg: "#458588",
    dirText: "#fbf1c7",
    gitBg: "#98971a",
    gitText: "#fbf1c7",
    arrowColor: "#fabd2f",
    bg: "#282828",
    fg: "#ebdbb2",
    caret: "#fabd2f",
  },
};

const OMP_NAMES = Object.keys(OMP_THEMES);

const MAN_PAGES = {
  ls: "ls [-a] [-l] [-la] [dir] — List directory contents. Directories are shown in blue.",
  cd: "cd [dir] — Change working directory. Supports ~, .., -, /, relative and absolute paths.",
  pwd: "pwd — Print the full pathname of the current working directory.",
  cat: "cat <file> — Display file contents. Try `cat GUIDE.md` or `cat README.md`.",
  nano: "nano <file> — Edit user-created files (Ctrl+S save, Ctrl+X exit). Seeded default files open in read-only mode.",
  vim: "vim <file> (or vi) — Modal editor: i (insert), Esc (normal), :w (save), :wq (save & quit), :q! (quit). Seeded files are read-only.",
  vi: "vi <file> — Alias for vim.",
  mkdir: "mkdir [-p] <dir...> — Create one or more directories (-p creates parent directories).",
  touch: "touch <file...> — Create empty files or update timestamps of existing files.",
  echo: "echo <text> [> file | >> file] — Print text or redirect/append output into a file.",
  rm: "rm [-r|-rf] <target...> — Remove files or directories (use -r for non-empty directories).",
  mv: "mv <src> <dst> — Move or rename a file or directory.",
  cp: "cp <src> <dst> — Copy a file to a destination path.",
  tree: "tree [dir] — Display a recursive directory tree.",
  grep: "grep <pattern> <file> — Case-insensitive line search inside a file.",
  head: "head [-n N] <file> — Output the first N lines of a file (default 10).",
  tail: "tail [-n N] <file> — Output the last N lines of a file (default 10).",
  find: "find [keyword] — Recursively find files and directories matching keyword.",
  wc: "wc <file> — Print newline, word, and character counts for a file.",
  omp: "omp [theme|off] — View or activate an Oh My Posh prompt theme.",
  theme: "theme [dark|light] — Switch portfolio light/dark mode.",
  snow: "snow [on|off] — Toggle full-screen snowfall effect.",
  santa: "santa — Summon Santa Claus on the banner.",
  music: "music — Toggle the Christmas music box melody.",
  lang: "lang [en|vi|ja] — Switch portfolio language.",
};

/**
 * Tokenize shell input respecting single/double quotes and redirection operators (> / >>).
 */
function tokenize(input) {
  const tokens = [];
  let cur = "";
  let quote = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur) {
        tokens.push(cur);
        cur = "";
      }
    } else if (ch === ">" && !cur) {
      if (input[i + 1] === ">") {
        tokens.push(">>");
        i++;
      } else {
        tokens.push(">");
      }
    } else {
      cur += ch;
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
}

/**
 * Render prompt: default classic Fedora `[tanas2k4@fedora ~]$` or active Oh My Posh theme.
 */
const TerminalPrompt = ({ ompKey, cwd }) => {
  const shortDir = formatPromptPath(cwd);
  const displayDir = shortDir === "~" ? "~" : shortDir.split("/").pop();

  if (!ompKey || ompKey === "none" || !OMP_THEMES[ompKey]) {
    return (
      <span className="inline-flex items-center mr-2 select-none shrink-0 text-[#f6f5f4]">
        <span>[</span>
        <span className="text-[#51a2da]">tanas2k4@fedora</span>
        <span className="mx-1 text-slate-300">{displayDir}</span>
        <span>]$</span>
      </span>
    );
  }

  const p = OMP_THEMES[ompKey];
  return (
    <span className="inline-flex items-center mr-2 select-none shrink-0 align-middle">
      <span
        className="px-2 py-0.5 text-[11px] font-bold leading-none rounded-l-md"
        style={{ backgroundColor: p.userBg, color: p.userText }}
      >
        tanas2k4@fedora
      </span>
      <span
        className="px-2 py-0.5 text-[11px] font-semibold leading-none"
        style={{ backgroundColor: p.dirBg, color: p.dirText }}
      >
        {shortDir}
      </span>
      <span
        className="px-2 py-0.5 text-[11px] font-semibold leading-none rounded-r-md"
        style={{ backgroundColor: p.gitBg, color: p.gitText }}
      >
        main
      </span>
      <span
        className="ml-1.5 font-bold text-xs leading-none"
        style={{ color: p.arrowColor }}
      >
        ❯
      </span>
    </span>
  );
};

/**
 * Custom Adwaita-styled Oh My Posh dropdown (replaces native <select>).
 */
const OmpDropdown = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const active = OMP_THEMES[value] || OMP_THEMES.none;

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#38383b] hover:bg-[#444448] text-slate-200 text-[11px] border border-white/10 cursor-pointer transition-colors"
      >
        <span className="inline-flex items-center gap-0.5">
          {value === "none" ? (
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500 border border-slate-300/60" />
          ) : (
            <>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: active.userBg }} />
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: active.dirBg }} />
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: active.gitBg }} />
            </>
          )}
        </span>
        <span className="max-w-[110px] truncate">{value === "none" ? "prompt: default" : `omp: ${active.label}`}</span>
        <FiChevronDown className={`w-3.5 h-3.5 opacity-75 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 mt-1.5 w-48 rounded-xl bg-[#2a2a2e] border border-white/15 shadow-2xl p-1.5 z-50"
        >
          <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-slate-400">
            Oh My Posh Theme
          </div>
          {OMP_NAMES.map((key) => {
            const item = OMP_THEMES[key];
            const selected = key === value;
            return (
              <button
                key={key}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-[11.5px] border-0 cursor-pointer transition-colors ${
                  selected
                    ? "bg-white/12 text-white font-semibold"
                    : "bg-transparent text-slate-300 hover:bg-white/8 hover:text-white"
                }`}
              >
                <span className="inline-flex items-center gap-2 truncate">
                  {key === "none" ? (
                    <span className="w-3 h-3 rounded-full bg-slate-500 border border-slate-300/60 shrink-0" />
                  ) : (
                    <span className="inline-flex items-center -space-x-1 shrink-0">
                      <span className="w-2.5 h-2.5 rounded-full ring-1 ring-[#2a2a2e]" style={{ backgroundColor: item.userBg }} />
                      <span className="w-2.5 h-2.5 rounded-full ring-1 ring-[#2a2a2e]" style={{ backgroundColor: item.dirBg }} />
                      <span className="w-2.5 h-2.5 rounded-full ring-1 ring-[#2a2a2e]" style={{ backgroundColor: item.gitBg }} />
                    </span>
                  )}
                  <span className="truncate">{item.label}</span>
                </span>
                {selected && <FiCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

/**
 * Large rounded Fedora Linux (GNOME Terminal / Ptyxis) modal terminal:
 * - Fira Code Nerd Font stack
 * - Default classic Fedora prompt (Oh My Posh disabled by default, toggleable via custom dropdown or `omp <theme>`)
 * - Full in-memory virtual filesystem with seeded `GUIDE.md`, `README.md`, `career/`, `projects/`
 * - Supports ls, cd, pwd, cat, head, tail, tree, mkdir, touch, echo > / >>, mv, cp, rm, grep, find, wc, man, history...
 */
const InteractiveTerminal = ({ isOpen, onClose, onSummonSanta }) => {
  const { language, setLanguage, toggleLanguage, theme, toggleTheme, snowEnabled, toggleSnow } = useApp();
  const [ompName, setOmpName] = useState(() => {
    if (typeof window === "undefined") return "none";
    const saved = localStorage.getItem("ompTheme");
    return saved && OMP_THEMES[saved] ? saved : "none";
  });
  const [maximized, setMaximized] = useState(false);
  const [fsRoot, setFsRoot] = useState(() => createInitialFs());
  const [cwd, setCwd] = useState(HOME_DIR);
  const [prevDir, setPrevDir] = useState(HOME_DIR);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  // Embedded nano / vim editor state
  // { tool: 'nano'|'vim', path, displayName, content, readonly, dirty, vimMode: 'NORMAL'|'INSERT'|'REPLACE'|'COMMAND', vimCmd: '', message: '', cursor: 0, showLineNums: true }
  const [editor, setEditor] = useState(null);
  const [editorScrollTop, setEditorScrollTop] = useState(0);
  const editorTextareaRef = useRef(null);
  const vimCmdInputRef = useRef(null);
  const prevEditorOpenRef = useRef(false);
  const [lines, setLines] = useState(() => [
    {
      id: "boot-1",
      type: "system",
      content: "Fedora Linux 41 (Workstation Edition) · Type `cat GUIDE.md` or `help` to get started.",
    },
  ]);

  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const palette = OMP_THEMES[ompName] || OMP_THEMES.none;

  const setPromptTheme = useCallback((name) => {
    setOmpName(name);
    localStorage.setItem("ompTheme", name);
  }, []);

  const pushLines = useCallback((newEntries) => {
    setLines((prev) => [
      ...prev.slice(-140),
      ...newEntries.map((entry, idx) => ({
        id: `${Date.now()}-${Math.random()}-${idx}`,
        ...entry,
      })),
    ]);
  }, []);

  const runCommand = useCallback(
    (rawCmd) => {
      const trimmed = rawCmd.trim();
      const cmdEntry = { type: "cmd", content: trimmed, ompKey: ompName, cwd };

      if (!trimmed) {
        pushLines([cmdEntry]);
        return;
      }

      // Support simple chained commands with `&&`
      if (trimmed.includes("&&")) {
        const parts = trimmed.split("&&").map((p) => p.trim()).filter(Boolean);
        pushLines([cmdEntry]);
        for (const p of parts) {
          runCommand(p);
        }
        return;
      }

      const tokens = tokenize(trimmed);
      const base = tokens[0]?.toLowerCase();
      const args = tokens.slice(1);
      const output = [cmdEntry];

      if (base === "clear") {
        setLines([]);
        return;
      }
      if (base === "exit" || base === "quit") {
        onClose?.();
        return;
      }

      if (base === "help") {
        output.push({
          type: "text",
          content: (
            <div className="space-y-2 text-[12px]">
              <div className="text-sky-400 font-semibold">Core Linux commands (full guide: `cat GUIDE.md`)</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-slate-300">
                {["ls [-la]", "cd [dir]", "pwd", "tree", "cat <file>", "nano <file>", "vim <file>", "head <file>", "tail <file>", "mkdir [-p]", "touch <file>", "echo > / >>", "mv <a b>", "cp <a b>", "rm [-r]", "grep", "find", "wc", "man <cmd>", "history"].map((c) => (
                  <span key={c} className="text-slate-200">{c}</span>
                ))}
              </div>
              <div className="text-amber-300 font-semibold pt-1">Portfolio &amp; Controls</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-slate-300">
                {["whoami", "neofetch", "career", "projects", "awards", "stack", "contact", "omp [theme]", "theme", "snow", "santa", "music", "lang [en|vi|ja]", "clear", "exit"].map((c) => (
                  <span key={c} className="text-slate-200">{c}</span>
                ))}
              </div>
            </div>
          ),
        });
      } else if (base === "man") {
        const target = args[0]?.toLowerCase();
        if (!target) {
          output.push({ type: "error", content: "What manual page do you want? Try `man ls` or `cat GUIDE.md`." });
        } else if (MAN_PAGES[target]) {
          output.push({ type: "text", content: MAN_PAGES[target] });
        } else {
          output.push({ type: "error", content: `No manual entry for ${target}` });
        }
      } else if (base === "pwd") {
        output.push({ type: "text", content: cwd });
      } else if (base === "ls") {
        const flags = args.filter((a) => a.startsWith("-")).join("");
        const showLong = flags.includes("l");
        const showAll = flags.includes("a");
        const targetArg = args.find((a) => !a.startsWith("-"));
        const targetPath = targetArg ? resolvePath(cwd, targetArg, prevDir) : cwd;
        const node = getNode(fsRoot, targetPath);

        if (!node) {
          output.push({ type: "error", content: `ls: cannot access '${targetArg}': No such file or directory` });
        } else if (node.type === "file") {
          output.push({ type: "text", content: targetArg || targetPath.split("/").pop() });
        } else {
          const names = Object.keys(node.children).sort((a, b) => {
            const ad = node.children[a].type === "dir" ? 0 : 1;
            const bd = node.children[b].type === "dir" ? 0 : 1;
            return ad !== bd ? ad - bd : a.localeCompare(b);
          });
          const list = showAll ? [".", "..", ...names] : names;
          if (showLong) {
            output.push({
              type: "text",
              content: (
                <div className="space-y-0.5">
                  {list.map((n) => {
                    const isPseudo = n === "." || n === "..";
                    const child = isPseudo ? { type: "dir" } : node.children[n];
                    const perm = child.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--";
                    const size = child.type === "dir" ? "4096" : String((child.content || "").length).padStart(4, " ");
                    return (
                      <div key={n} className="flex gap-3">
                        <span className="text-slate-400">{perm}</span>
                        <span className="text-slate-400 w-10 text-right">{size}</span>
                        <span className={child.type === "dir" ? "text-[#51a2da] font-semibold" : n.endsWith(".md") ? "text-emerald-300" : "text-slate-100"}>
                          {n}{child.type === "dir" && !isPseudo ? "/" : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ),
            });
          } else {
            output.push({
              type: "text",
              content: (
                <div className="flex flex-wrap gap-x-5 gap-y-1">
                  {list.length === 0 ? (
                    <span className="opacity-45">(empty)</span>
                  ) : (
                    list.map((n) => {
                      const isPseudo = n === "." || n === "..";
                      const child = isPseudo ? { type: "dir" } : node.children[n];
                      return (
                        <span
                          key={n}
                          className={
                            child.type === "dir"
                              ? "text-[#51a2da] font-semibold"
                              : n.endsWith(".md")
                                ? "text-emerald-300"
                                : "text-slate-100"
                          }
                        >
                          {n}{child.type === "dir" && !isPseudo ? "/" : ""}
                        </span>
                      );
                    })
                  )}
                </div>
              ),
            });
          }
        }
      } else if (base === "cd") {
        const targetArg = args[0] || "~";
        const targetPath = resolvePath(cwd, targetArg, prevDir);
        const node = getNode(fsRoot, targetPath);
        if (!node) {
          output.push({ type: "error", content: `cd: no such file or directory: ${targetArg}` });
        } else if (node.type !== "dir") {
          output.push({ type: "error", content: `cd: not a directory: ${targetArg}` });
        } else {
          setPrevDir(cwd);
          setCwd(targetPath);
        }
      } else if (base === "tree") {
        const targetPath = args[0] ? resolvePath(cwd, args[0], prevDir) : cwd;
        const node = getNode(fsRoot, targetPath);
        if (!node || node.type !== "dir") {
          output.push({ type: "error", content: `tree: ${args[0] || "."}: No such directory` });
        } else {
          const rows = buildTreeLines(node);
          output.push({
            type: "text",
            content: (
              <div className="whitespace-pre leading-snug">
                <div className="text-[#51a2da] font-semibold">{formatPromptPath(targetPath)}</div>
                {rows.map((r, i) => (
                  <div key={i} className={r.isDir ? "text-[#51a2da]" : "text-slate-200"}>
                    {r.text}
                  </div>
                ))}
              </div>
            ),
          });
        }
      } else if (base === "nano" || base === "vim" || base === "vi") {
        const tool = base === "nano" ? "nano" : "vim";
        const targetArg = args[0];
        if (!targetArg) {
          output.push({ type: "error", content: `${base}: missing file name. Example: \`${base} notes.txt\`` });
        } else {
          const absPath = resolvePath(cwd, targetArg, prevDir);
          const existing = getNode(fsRoot, absPath);
          if (existing && existing.type === "dir") {
            output.push({ type: "error", content: `${base}: ${targetArg}: Is a directory` });
          } else if (existing && existing.readonly) {
            // Seeded default files are strictly read-only!
            setEditor({
              tool,
              path: absPath,
              displayName: formatPromptPath(absPath),
              content: existing.content || "",
              readonly: true,
              dirty: false,
              vimMode: "NORMAL",
              vimCmd: "",
              cursor: 0,
              showLineNums: true,
              message: "READ-ONLY: default portfolio file cannot be edited",
            });
            pushLines(output);
            return;
          } else {
            const { parentPath } = splitParent(absPath);
            const parent = getNode(fsRoot, parentPath);
            if (!parent || parent.type !== "dir") {
              output.push({ type: "error", content: `${base}: ${targetArg}: No such directory` });
            } else if (parent.readonly && !existing) {
              output.push({ type: "error", content: `${base}: ${targetArg}: Permission denied (read-only directory)` });
            } else {
              setEditor({
                tool,
                path: absPath,
                displayName: formatPromptPath(absPath),
                content: existing ? existing.content || "" : "",
                readonly: false,
                dirty: false,
                vimMode: tool === "vim" ? "NORMAL" : "INSERT",
                vimCmd: "",
                cursor: 0,
                showLineNums: true,
                message: existing ? "" : "[New File]",
              });
              pushLines(output);
              return;
            }
          }
        }
      } else if (base === "cat") {
        if (!args[0]) {
          output.push({ type: "error", content: "cat: missing file operand. Try `cat GUIDE.md`." });
        } else {
          const p = resolvePath(cwd, args[0], prevDir);
          const node = getNode(fsRoot, p);
          if (!node) {
            output.push({ type: "error", content: `cat: ${args[0]}: No such file or directory` });
          } else if (node.type === "dir") {
            output.push({ type: "error", content: `cat: ${args[0]}: Is a directory` });
          } else {
            output.push({
              type: "text",
              content: (
                <pre className="whitespace-pre-wrap break-words font-[inherit] text-[12px] leading-relaxed text-slate-200">
                  {node.content || "(empty file)"}
                </pre>
              ),
            });
          }
        }
      } else if (base === "head" || base === "tail") {
        let count = 10;
        let fileArg = args[0];
        if (args[0] === "-n" && args[1]) {
          count = Math.max(1, parseInt(args[1], 10) || 10);
          fileArg = args[2];
        }
        const node = fileArg ? getNode(fsRoot, resolvePath(cwd, fileArg, prevDir)) : null;
        if (!fileArg || !node || node.type !== "file") {
          output.push({ type: "error", content: `${base}: cannot open '${fileArg || ""}': No such file` });
        } else {
          const all = (node.content || "").split("\n");
          const slice = base === "head" ? all.slice(0, count) : all.slice(-count);
          output.push({ type: "text", content: <pre className="whitespace-pre-wrap font-[inherit]">{slice.join("\n")}</pre> });
        }
      } else if (base === "mkdir") {
        const isP = args.includes("-p");
        const targets = args.filter((a) => !a.startsWith("-"));
        if (targets.length === 0) {
          output.push({ type: "error", content: "mkdir: missing operand" });
        } else {
          const nextFs = cloneFs(fsRoot);
          for (const t of targets) {
            const p = resolvePath(cwd, t, prevDir);
            if (getNode(nextFs, p)) {
              if (!isP) output.push({ type: "error", content: `mkdir: cannot create directory '${t}': File exists` });
            } else if (isP) {
              if (!ensureDir(nextFs, p)) {
                output.push({ type: "error", content: `mkdir: cannot create directory '${t}': Permission denied (read-only)` });
              }
            } else {
              const { parentPath, name } = splitParent(p);
              const parent = getNode(nextFs, parentPath);
              if (!parent || parent.type !== "dir") {
                output.push({ type: "error", content: `mkdir: cannot create directory '${t}': No such file or directory` });
              } else if (parent.readonly) {
                output.push({ type: "error", content: `mkdir: cannot create directory '${t}': Permission denied (read-only)` });
              } else {
                parent.children[name] = { type: "dir", children: {}, readonly: false };
              }
            }
          }
          setFsRoot(nextFs);
        }
      } else if (base === "touch") {
        if (args.length === 0) {
          output.push({ type: "error", content: "touch: missing file operand" });
        } else {
          const nextFs = cloneFs(fsRoot);
          for (const t of args) {
            const p = resolvePath(cwd, t, prevDir);
            const existing = getNode(nextFs, p);
            if (existing) {
              if (existing.readonly) {
                output.push({ type: "error", content: `touch: cannot touch '${t}': Permission denied (read-only)` });
              } else if (existing.type === "file") {
                existing.mtime = new Date().toISOString();
              }
            } else {
              const { parentPath, name } = splitParent(p);
              const parent = getNode(nextFs, parentPath);
              if (!parent || parent.type !== "dir") {
                output.push({ type: "error", content: `touch: cannot touch '${t}': No such file or directory` });
              } else if (parent.readonly) {
                output.push({ type: "error", content: `touch: cannot touch '${t}': Permission denied (read-only)` });
              } else {
                parent.children[name] = { type: "file", content: "", readonly: false, mtime: new Date().toISOString() };
              }
            }
          }
          setFsRoot(nextFs);
        }
      } else if (base === "echo") {
        const gtIdx = args.findIndex((a) => a === ">" || a === ">>");
        if (gtIdx === -1) {
          output.push({ type: "text", content: args.join(" ") });
        } else {
          const text = args.slice(0, gtIdx).join(" ");
          const op = args[gtIdx];
          const fileArg = args[gtIdx + 1];
          if (!fileArg) {
            output.push({ type: "error", content: "syntax error near unexpected token `newline'" });
          } else {
            const nextFs = cloneFs(fsRoot);
            const p = resolvePath(cwd, fileArg, prevDir);
            const { parentPath, name } = splitParent(p);
            const parent = getNode(nextFs, parentPath);
            if (!parent || parent.type !== "dir") {
              output.push({ type: "error", content: `echo: ${fileArg}: No such file or directory` });
            } else {
              const existing = parent.children[name];
              if (existing && existing.type === "dir") {
                output.push({ type: "error", content: `echo: ${fileArg}: Is a directory` });
              } else if ((existing && existing.readonly) || (!existing && parent.readonly)) {
                output.push({ type: "error", content: `echo: ${fileArg}: Permission denied (read-only)` });
              } else {
                const nextContent =
                  op === ">>" && existing?.content
                    ? `${existing.content}\n${text}`
                    : text;
                parent.children[name] = { type: "file", content: nextContent, readonly: false, mtime: new Date().toISOString() };
                setFsRoot(nextFs);
              }
            }
          }
        }
      } else if (base === "rm") {
        const recursive = args.some((a) => a.startsWith("-") && a.includes("r"));
        const force = args.some((a) => a.startsWith("-") && a.includes("f"));
        const targets = args.filter((a) => !a.startsWith("-"));
        if (targets.length === 0) {
          output.push({ type: "error", content: "rm: missing operand" });
        } else {
          const nextFs = cloneFs(fsRoot);
          for (const t of targets) {
            const p = resolvePath(cwd, t, prevDir);
            if (p === "/" || p === HOME_DIR) {
              output.push({ type: "error", content: `rm: refusing to remove '${p}'` });
              continue;
            }
            const { parentPath, name } = splitParent(p);
            const parent = getNode(nextFs, parentPath);
            const node = parent?.children?.[name];
            if (!node) {
              if (!force) output.push({ type: "error", content: `rm: cannot remove '${t}': No such file or directory` });
            } else if (node.readonly) {
              output.push({ type: "error", content: `rm: cannot remove '${t}': Permission denied (read-only)` });
            } else if (node.type === "dir" && !recursive) {
              output.push({ type: "error", content: `rm: cannot remove '${t}': Is a directory (use -r)` });
            } else {
              delete parent.children[name];
            }
          }
          setFsRoot(nextFs);
        }
      } else if (base === "mv" || base === "cp") {
        const srcArg = args[0];
        const dstArg = args[1];
        if (!srcArg || !dstArg) {
          output.push({ type: "error", content: `${base}: missing file operand` });
        } else {
          const nextFs = cloneFs(fsRoot);
          const srcPath = resolvePath(cwd, srcArg, prevDir);
          const srcSplit = splitParent(srcPath);
          const srcParent = getNode(nextFs, srcSplit.parentPath);
          const srcNode = srcParent?.children?.[srcSplit.name];
          if (!srcNode) {
            output.push({ type: "error", content: `${base}: cannot stat '${srcArg}': No such file or directory` });
          } else {
            let dstPath = resolvePath(cwd, dstArg, prevDir);
            const dstNode = getNode(nextFs, dstPath);
            if (dstNode && dstNode.type === "dir") {
              dstPath = `${dstPath}/${srcSplit.name}`;
            }
            const dstSplit = splitParent(dstPath);
            const dstParent = getNode(nextFs, dstSplit.parentPath);
            if (!dstParent || dstParent.type !== "dir") {
              output.push({ type: "error", content: `${base}: cannot move/copy to '${dstArg}': No such directory` });
            } else if (dstParent.readonly || (dstParent.children[dstSplit.name]?.readonly)) {
              output.push({ type: "error", content: `${base}: cannot write '${dstArg}': Permission denied (read-only)` });
            } else if (base === "mv" && srcNode.readonly) {
              output.push({ type: "error", content: `mv: cannot move '${srcArg}': Permission denied (read-only)` });
            } else {
              const copied = cloneFs(srcNode);
              copied.readonly = false; // User copy is editable!
              dstParent.children[dstSplit.name] = copied;
              if (base === "mv") delete srcParent.children[srcSplit.name];
              setFsRoot(nextFs);
            }
          }
        }
      } else if (base === "grep") {
        const pattern = args[0];
        const fileArg = args[1];
        const node = fileArg ? getNode(fsRoot, resolvePath(cwd, fileArg, prevDir)) : null;
        if (!pattern || !fileArg || !node || node.type !== "file") {
          output.push({ type: "error", content: "usage: grep <pattern> <file>" });
        } else {
          const hits = (node.content || "")
            .split("\n")
            .filter((l) => l.toLowerCase().includes(pattern.toLowerCase()));
          output.push({
            type: "text",
            content: hits.length ? hits.join("\n") : "(no matches)",
          });
        }
      } else if (base === "find") {
        const results = findInFs(getNode(fsRoot, cwd), cwd, args[0] || "");
        output.push({
          type: "text",
          content: (
            <div className="space-y-0.5">
              {results.length === 0 ? (
                <span className="opacity-50">(no matches)</span>
              ) : (
                results.map((r) => (
                  <div key={r.path} className={r.isDir ? "text-[#51a2da]" : "text-slate-200"}>
                    {formatPromptPath(r.path)}
                  </div>
                ))
              )}
            </div>
          ),
        });
      } else if (base === "wc") {
        const fileArg = args.find((a) => !a.startsWith("-"));
        const node = fileArg ? getNode(fsRoot, resolvePath(cwd, fileArg, prevDir)) : null;
        if (!node || node.type !== "file") {
          output.push({ type: "error", content: `wc: ${fileArg || ""}: No such file` });
        } else {
          const text = node.content || "";
          const lineCount = text ? text.split("\n").length : 0;
          const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
          output.push({ type: "text", content: `  ${lineCount}  ${wordCount}  ${text.length} ${fileArg}` });
        }
      } else if (base === "history") {
        const items = [...history].reverse();
        output.push({
          type: "text",
          content: (
            <div className="space-y-0.5">
              {items.length === 0 ? "(empty)" : items.map((h, i) => <div key={i}>{String(i + 1).padStart(3, " ")}  {h}</div>)}
            </div>
          ),
        });
      } else if (base === "date") {
        output.push({ type: "text", content: new Date().toString() });
      } else if (base === "uname") {
        output.push({ type: "text", content: "Linux fedora 6.12.6-200.fc41.x86_64 #1 SMP x86_64 GNU/Linux" });
      } else if (base === "hostname") {
        output.push({ type: "text", content: "fedora" });
      } else if (base === "id") {
        output.push({ type: "text", content: "uid=1000(tanas2k4) gid=1000(tanas2k4) groups=1000(tanas2k4),10(wheel)" });
      } else if (base === "omp") {
        const req = args[0]?.toLowerCase();
        if (req === "off" || req === "none" || req === "default") {
          setPromptTheme("none");
          output.push({ type: "text", content: "Oh My Posh disabled — restored plain Fedora prompt." });
        } else if (req && OMP_THEMES[req]) {
          setPromptTheme(req);
          output.push({ type: "text", content: `Oh My Posh theme set to "${req}".` });
        } else {
          output.push({
            type: "text",
            content: (
              <div className="space-y-1.5">
                <div>Oh My Posh themes (default is off / plain Fedora prompt):</div>
                <div className="flex flex-wrap gap-1.5">
                  {OMP_NAMES.map((name) => {
                    const p = OMP_THEMES[name];
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => {
                          setPromptTheme(name);
                          pushLines([{ type: "text", content: `Prompt theme -> "${name}"` }]);
                        }}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer border-0 ${
                          ompName === name ? "ring-2 ring-white" : ""
                        }`}
                        style={{
                          backgroundColor: name === "none" ? "#3f3f46" : p.userBg,
                          color: name === "none" ? "#f4f4f5" : p.userText,
                        }}
                      >
                        {name === "none" ? "off (default)" : name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ),
          });
        }
      } else if (base === "whoami") {
        output.push({
          type: "text",
          content: (
            <div className="space-y-1">
              <p>
                Trần Trọng Tấn (<span className="text-[#51a2da]">tanas2k4</span>) — Recent Software Engineering graduate @ HUTECH (2022–2026)
              </p>
              <p className="opacity-75">
                Creator of <a href="https://askly.forum/" target="_blank" rel="noreferrer" className="text-pink-400 underline">askly</a> &amp; co-creator of <a href="https://warmdrobe.rookwork.asia/" target="_blank" rel="noreferrer" className="text-pink-400 underline">Rookwork</a>. Quite into Linux.
              </p>
            </div>
          ),
        });
      } else if (base === "neofetch") {
        output.push({
          type: "text",
          content: (
            <div className="flex flex-col sm:flex-row gap-5 text-[11.5px] leading-relaxed">
              <pre className="text-[#51a2da] select-none leading-tight font-bold">{`        ,'''''.
       |   ,.  |
       |  |  '_'
  ,....|  |..
.'  ,_;|   ..'
|  |   |  |
|  ',_,'  |
 '.     ,'
   '''''`}</pre>
              <div className="space-y-0.5">
                <div className="font-bold text-[#51a2da]">tanas2k4@fedora</div>
                <div className="opacity-40">────────────────</div>
                <div><span className="text-[#51a2da] font-semibold">OS:</span> Fedora Linux 41</div>
                <div><span className="text-[#51a2da] font-semibold">Prompt:</span> {ompName === "none" ? "bash (default)" : `oh-my-posh (${ompName})`}</div>
                <div><span className="text-[#51a2da] font-semibold">Role:</span> Software Engineering</div>
                <div><span className="text-[#51a2da] font-semibold">Stack:</span> .NET, Spring Boot 4, PostgreSQL, SQL Server</div>
                <div><span className="text-[#51a2da] font-semibold">Theme:</span> {theme} · Snow: {snowEnabled ? "on" : "off"} · Lang: {language.toUpperCase()}</div>
              </div>
            </div>
          ),
        });
      } else if (base === "career") {
        output.push({
          type: "text",
          content: (
            <div className="space-y-1">
              <div><span className="text-amber-300 font-bold">[2022]</span> HUTECH University — B.Eng. Software Engineering</div>
              <div><span className="text-amber-300 font-bold">[2024]</span> Zein Team Planner &amp; 3 awards (DB Design Champion, HDBank Hackathon, Olympic 09/2024)</div>
              <div><span className="text-amber-300 font-bold">[2025]</span> AWS · Software Engineer Intern · Zein IDE → HUTECH IDE</div>
              <div><span className="text-amber-300 font-bold">[2026]</span> MebiSoft · QC/Tester Intern · Rookwork · askly (askly.forum)</div>
              <div className="opacity-65 pt-0.5">Tip: `cd career && ls` for individual notes.</div>
            </div>
          ),
        });
      } else if (base === "projects") {
        output.push({
          type: "text",
          content: (
            <div className="space-y-1">
              <div>• <Link to="/home/rookwork" onClick={onClose} className="text-[#51a2da] hover:underline font-semibold">Rookwork</Link> — Web / Desktop team workspace</div>
              <div>• <a href="https://tanas2k4.github.io/picsocial-api-docs/" target="_blank" rel="noreferrer" className="text-[#51a2da] hover:underline font-semibold">PicSocial API</a> — ASP.NET Core REST API</div>
              <div>• <Link to="/home/zein-teamplanner" onClick={onClose} className="text-[#51a2da] hover:underline font-semibold">Zein Team Planner</Link> — First complete web app</div>
              <div>• <Link to="/home/zein-ide" onClick={onClose} className="text-[#51a2da] hover:underline font-semibold">Zein IDE</Link> — Eclipse Theia / Electron IDE</div>
              <div>• <Link to="/home/hutech-ide" onClick={onClose} className="text-[#51a2da] hover:underline font-semibold">HUTECH IDE</Link> — IDE for HUTECH students</div>
              <div className="opacity-65 pt-0.5">Tip: `cd projects && ls` for details.</div>
            </div>
          ),
        });
      } else if (base === "awards") {
        output.push({
          type: "text",
          content: (
            <div className="space-y-1">
              <div>• Database Design Champion (2024)</div>
              <div>• HDBank Hackathon (2024)</div>
              <div>• HUTECH Individual Programming Contest (09/2024)</div>
            </div>
          ),
        });
      } else if (base === "stack") {
        output.push({
          type: "text",
          content: (
            <div className="space-y-1">
              <div><span className="text-[#51a2da] font-semibold">Backend:</span> .NET / ASP.NET Core, Spring Boot 4, EF Core, Flyway, WebSocket, SignalR</div>
              <div><span className="text-[#51a2da] font-semibold">Database:</span> PostgreSQL, SQL Server</div>
              <div><span className="text-[#51a2da] font-semibold">Cloud/Sec:</span> AWS S3/SES, JWT, Bucket4j, Jsoup</div>
              <div><span className="text-[#51a2da] font-semibold">Frontend:</span> React 19, TypeScript, TailwindCSS v4, Electron 28, Eclipse Theia</div>
            </div>
          ),
        });
      } else if (base === "contact") {
        output.push({
          type: "text",
          content: (
            <div className="space-y-1">
              <div>Email: <a href="mailto:tt.tan25204@gmail.com" className="text-[#51a2da] hover:underline">tt.tan25204@gmail.com</a></div>
              <div>Phone: <a href="tel:+84363337511" className="text-[#51a2da] hover:underline">+84 363 337 511</a></div>
              <div>GitHub: <a href="https://github.com/Tanas2k4" target="_blank" rel="noreferrer" className="text-[#51a2da] hover:underline">github.com/Tanas2k4</a></div>
            </div>
          ),
        });
      } else if (base === "theme") {
        const req = args[0]?.toLowerCase();
        if ((req === "dark" && theme !== "dark") || (req === "light" && theme !== "light") || !req) {
          toggleTheme();
          output.push({ type: "text", content: `Site theme -> ${req || (theme === "dark" ? "light" : "dark")}` });
        } else {
          output.push({ type: "text", content: `Already in ${theme} mode.` });
        }
      } else if (base === "snow") {
        const req = args[0]?.toLowerCase();
        if ((req === "on" && !snowEnabled) || (req === "off" && snowEnabled) || !req) {
          toggleSnow();
          output.push({ type: "text", content: `Snowfall -> ${req || (!snowEnabled ? "on" : "off")}` });
        } else {
          output.push({ type: "text", content: `Snowfall is already ${snowEnabled ? "on" : "off"}.` });
        }
      } else if (base === "santa") {
        onSummonSanta?.();
        output.push({ type: "text", content: "Ho ho ho! Summoning Santa Claus on the banner..." });
      } else if (base === "music") {
        const playing = musicBoxPlayer.toggle();
        output.push({ type: "text", content: playing ? "Music box playing ♪♫" : "Music box paused." });
      } else if (base === "lang") {
        const req = args[0]?.toLowerCase();
        if (req === "en" || req === "vi" || req === "ja") {
          setLanguage(req);
          output.push({ type: "text", content: `Language -> ${req.toUpperCase()}` });
        } else if (!req) {
          toggleLanguage();
          output.push({ type: "text", content: "Switched language (en -> vi -> ja)." });
        } else {
          output.push({ type: "error", content: `lang: unknown language '${req}'. Use: en, vi, ja` });
        }
      } else {
        output.push({ type: "error", content: `bash: ${base}: command not found. Try \`help\` or \`cat GUIDE.md\`.` });
      }

      pushLines(output);
    },
    [
      cwd,
      fsRoot,
      history,
      language,
      setLanguage,
      ompName,
      onClose,
      onSummonSanta,
      prevDir,
      pushLines,
      setPromptTheme,
      snowEnabled,
      theme,
      toggleLanguage,
      toggleSnow,
      toggleTheme,
    ]
  );

  useEffect(() => {
    if (isOpen && !editor) {
      prevEditorOpenRef.current = false;
      setTimeout(() => inputRef.current?.focus(), 60);
    }
    if (isOpen && editor && !prevEditorOpenRef.current) {
      prevEditorOpenRef.current = true;
      setEditorScrollTop(0);
      setTimeout(() => editorTextareaRef.current?.focus(), 40);
    }
  }, [isOpen, editor]);

  // Focus vim `:` command input ONLY when entering COMMAND mode
  const editorVimMode = editor?.vimMode;
  useEffect(() => {
    if (editorVimMode === "COMMAND") {
      setTimeout(() => vimCmdInputRef.current?.focus(), 10);
    }
  }, [editorVimMode]);

  useEffect(() => {
    if (scrollRef.current && !editor) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, input, editor]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      // Let embedded editor handle Esc instead of closing the whole terminal modal!
      if (e.key === "Escape" && !editor) onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose, editor]);

  const saveEditorFile = useCallback(
    (contentToSave, targetPath) => {
      const nextFs = cloneFs(fsRoot);
      const { parentPath, name } = splitParent(targetPath);
      const parent = getNode(nextFs, parentPath);
      if (!parent || parent.type !== "dir") return false;
      parent.children[name] = {
        type: "file",
        content: contentToSave,
        readonly: false,
        mtime: new Date().toISOString(),
      };
      setFsRoot(nextFs);
      return true;
    },
    [fsRoot]
  );

  const closeEditor = useCallback((note) => {
    prevEditorOpenRef.current = false;
    setEditor(null);
    if (note) pushLines([{ type: "text", content: note }]);
    setTimeout(() => inputRef.current?.focus(), 40);
  }, [pushLines]);

  const syncCursor = (el) => {
    if (!el) return;
    setEditor((prev) => (prev ? { ...prev, cursor: el.selectionStart || 0 } : prev));
  };

  const setTextareaCaret = (pos, contentOverride) => {
    const clamped = Math.max(0, pos);
    setEditor((prev) => (prev ? { ...prev, cursor: clamped } : prev));
    requestAnimationFrame(() => {
      const el = editorTextareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(clamped, clamped);

      // Keep cursor line inside viewport even when textarea is readOnly (Vim NORMAL / REPLACE)
      const sourceText = contentOverride !== undefined ? contentOverride : el.value || "";
      const row = sourceText.slice(0, clamped).split("\n").length - 1;
      const styles = window.getComputedStyle(el);
      const lineH = parseFloat(styles.lineHeight) || 20.3125;
      const padTop = parseFloat(styles.paddingTop) || 12;
      const padBottom = parseFloat(styles.paddingBottom) || 12;

      const cursorTop = padTop + row * lineH;
      const cursorBottom = cursorTop + lineH;
      let nextScroll = el.scrollTop;

      if (cursorTop < el.scrollTop + padTop) {
        nextScroll = Math.max(0, cursorTop - padTop);
      } else if (cursorBottom > el.scrollTop + el.clientHeight - padBottom) {
        nextScroll = Math.max(0, cursorBottom - el.clientHeight + padBottom);
      }

      if (nextScroll !== el.scrollTop) {
        el.scrollTop = nextScroll;
        setEditorScrollTop(nextScroll);
      }
    });
  };

  const handleEditorKeyDown = (e) => {
    if (!editor) return;

    // Ctrl+S / Ctrl+O save (in nano or vim)
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "s" || (editor.tool === "nano" && e.key.toLowerCase() === "o"))) {
      e.preventDefault();
      if (editor.readonly) {
        setEditor((prev) => ({ ...prev, message: "E45: 'readonly' option is set (default file cannot be modified)" }));
        return;
      }
      if (saveEditorFile(editor.content, editor.path)) {
        setEditor((prev) => ({ ...prev, dirty: false, message: `"${prev.displayName}" saved.` }));
      }
      return;
    }

    // nano exit: Ctrl+X
    if (editor.tool === "nano" && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "x") {
      e.preventDefault();
      closeEditor(editor.dirty && !editor.readonly ? `Closed ${editor.displayName} (unsaved changes discarded).` : null);
      return;
    }

    // vim modal key handling
    if (editor.tool === "vim") {
      if (e.key === "Escape") {
        e.preventDefault();
        setEditor((prev) => ({ ...prev, vimMode: "NORMAL", vimCmd: "", message: "" }));
        return;
      }

      if (editor.vimMode === "NORMAL") {
        const text = editor.content || "";
        const pos = editorTextareaRef.current?.selectionStart ?? editor.cursor ?? 0;
        const linesArr = text.split("\n");
        const before = text.slice(0, pos).split("\n");
        const row = before.length - 1;
        const col = before[row].length;
        const lineStart = pos - col;
        const lineLen = linesArr[row].length;

        const posOfRowCol = (r, c) => {
          let offset = 0;
          for (let i = 0; i < r; i++) offset += linesArr[i].length + 1;
          return offset + Math.min(c, linesArr[r].length);
        };

        if (e.key === "i") {
          e.preventDefault();
          if (editor.readonly) {
            setEditor((prev) => ({ ...prev, message: "W10: Warning: Read-only default file (view only)" }));
          } else {
            setEditor((prev) => ({ ...prev, vimMode: "INSERT", message: "" }));
          }
        } else if (e.key === "a") {
          e.preventDefault();
          if (editor.readonly) {
            setEditor((prev) => ({ ...prev, message: "W10: Warning: Read-only default file (view only)" }));
          } else {
            setEditor((prev) => ({ ...prev, vimMode: "INSERT", message: "" }));
            setTextareaCaret(Math.min(lineStart + lineLen, pos + 1));
          }
        } else if (e.key === "R") {
          e.preventDefault();
          if (editor.readonly) {
            setEditor((prev) => ({ ...prev, message: "W10: Warning: Read-only default file (view only)" }));
          } else {
            setEditor((prev) => ({ ...prev, vimMode: "REPLACE", message: "" }));
          }
        } else if (e.key === "o") {
          e.preventDefault();
          if (editor.readonly) {
            setEditor((prev) => ({ ...prev, message: "W10: Warning: Read-only default file (view only)" }));
          } else {
            const insertAt = lineStart + lineLen;
            const nextContent = `${text.slice(0, insertAt)}\n${text.slice(insertAt)}`;
            setEditor((prev) => ({ ...prev, content: nextContent, dirty: true, vimMode: "INSERT", message: "" }));
            setTextareaCaret(insertAt + 1, nextContent);
          }
        } else if (e.key === "x" && !editor.readonly) {
          e.preventDefault();
          if (pos < text.length && text[pos] !== "\n") {
            const nextContent = text.slice(0, pos) + text.slice(pos + 1);
            setEditor((prev) => ({ ...prev, content: nextContent, dirty: true }));
            setTextareaCaret(pos);
          }
        } else if (e.key === "h" || e.key === "ArrowLeft") {
          e.preventDefault();
          setTextareaCaret(Math.max(0, pos - 1));
        } else if (e.key === "l" || e.key === "ArrowRight") {
          e.preventDefault();
          setTextareaCaret(Math.min(text.length, pos + 1));
        } else if (e.key === "j" || e.key === "ArrowDown") {
          e.preventDefault();
          if (row < linesArr.length - 1) setTextareaCaret(posOfRowCol(row + 1, col));
        } else if (e.key === "k" || e.key === "ArrowUp") {
          e.preventDefault();
          if (row > 0) setTextareaCaret(posOfRowCol(row - 1, col));
        } else if (e.key === "0" || e.key === "Home") {
          e.preventDefault();
          setTextareaCaret(lineStart);
        } else if (e.key === "$" || e.key === "End") {
          e.preventDefault();
          setTextareaCaret(lineStart + Math.max(0, lineLen - 1));
        } else if (e.key === "G") {
          e.preventDefault();
          setTextareaCaret(posOfRowCol(linesArr.length - 1, 0));
        } else if (e.key === ":") {
          e.preventDefault();
          setEditor((prev) => ({ ...prev, vimMode: "COMMAND", vimCmd: "", message: "" }));
        } else if (e.key === "q" && editor.readonly) {
          e.preventDefault();
          closeEditor();
        } else if (!["PageUp", "PageDown"].includes(e.key)) {
          e.preventDefault();
        }
        return;
      }

      // Authentic REPLACE mode overstrike!
      if (editor.vimMode === "REPLACE" && !editor.readonly) {
        if (e.key === "Backspace") {
          e.preventDefault();
          const pos = editorTextareaRef.current?.selectionStart ?? editor.cursor ?? 0;
          setTextareaCaret(Math.max(0, pos - 1));
          return;
        }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          const text = editor.content || "";
          const pos = editorTextareaRef.current?.selectionStart ?? editor.cursor ?? 0;
          const nextContent =
            pos < text.length && text[pos] !== "\n"
              ? text.slice(0, pos) + e.key + text.slice(pos + 1)
              : text.slice(0, pos) + e.key + text.slice(pos);
          setEditor((prev) => ({ ...prev, content: nextContent, dirty: true }));
          setTextareaCaret(pos + 1);
          return;
        }
      }
    }
  };

  const handleVimCmdSubmit = (e) => {
    e.preventDefault();
    if (!editor) return;
    const cmd = editor.vimCmd.trim();
    if (cmd === "q" || cmd === "q!") {
      if (cmd === "q" && editor.dirty && !editor.readonly) {
        setEditor((prev) => ({
          ...prev,
          vimMode: "NORMAL",
          vimCmd: "",
          message: "E37: No write since last change (use :q! to override or :wq)",
        }));
      } else {
        closeEditor();
        return;
      }
    } else if (cmd === "w") {
      if (editor.readonly) {
        setEditor((prev) => ({
          ...prev,
          vimMode: "NORMAL",
          vimCmd: "",
          message: "E45: 'readonly' option is set (default file cannot be modified)",
        }));
      } else {
        saveEditorFile(editor.content, editor.path);
        setEditor((prev) => ({
          ...prev,
          dirty: false,
          vimMode: "NORMAL",
          vimCmd: "",
          message: `"${prev.displayName}" written.`,
        }));
      }
    } else if (cmd === "wq" || cmd === "x" || cmd === "wq!") {
      if (editor.readonly) {
        closeEditor();
        return;
      } else {
        saveEditorFile(editor.content, editor.path);
        closeEditor(`"${editor.displayName}" saved.`);
        return;
      }
    } else if (cmd === "set nu" || cmd === "set number") {
      setEditor((prev) => ({ ...prev, vimMode: "NORMAL", vimCmd: "", showLineNums: true, message: "" }));
    } else if (cmd === "set nonu" || cmd === "set nonumber") {
      setEditor((prev) => ({ ...prev, vimMode: "NORMAL", vimCmd: "", showLineNums: false, message: "" }));
    } else {
      setEditor((prev) => ({
        ...prev,
        vimMode: "NORMAL",
        vimCmd: "",
        message: `E492: Not an editor command: ${cmd}`,
      }));
    }
    setTimeout(() => editorTextareaRef.current?.focus(), 20);
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cmd = input;
    setInput("");
    if (cmd.trim()) {
      setHistory((prev) => [cmd.trim(), ...prev.slice(0, 49)]);
    }
    setHistoryIdx(-1);
    runCommand(cmd);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.split(" ");
      if (parts.length === 1) {
        const val = parts[0].toLowerCase();
        if (!val) return;
        const match = COMMAND_LIST.find((c) => c.startsWith(val));
        if (match) setInput(match);
      } else if (parts[0].toLowerCase() === "omp") {
        const rest = parts[1]?.toLowerCase() || "";
        const match = OMP_NAMES.find((n) => n.startsWith(rest));
        if (match) setInput(`omp ${match}`);
      } else {
        // Autocomplete file/dir names in current directory
        const partial = parts[parts.length - 1];
        const curNode = getNode(fsRoot, cwd);
        if (curNode?.type === "dir") {
          const match = Object.keys(curNode.children).find((n) =>
            n.toLowerCase().startsWith(partial.toLowerCase())
          );
          if (match) {
            parts[parts.length - 1] = match + (curNode.children[match].type === "dir" ? "/" : "");
            setInput(parts.join(" "));
          }
        }
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Fedora Terminal"
    >
      {/* Large rounded Fedora GNOME Terminal / Ptyxis modal */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`terminal-font w-full rounded-2xl overflow-hidden border border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.65)] flex flex-col transition-all duration-200 ${
          maximized ? "max-w-5xl h-[84vh]" : "max-w-3xl h-[490px] sm:h-[540px]"
        }`}
        style={{ backgroundColor: palette.bg, color: palette.fg }}
      >
        {/* Fedora GNOME Adwaita Header Bar */}
        <div className="h-11 px-4 bg-[#2c2c2e] border-b border-white/10 flex items-center justify-between select-none shrink-0">
          {/* Left: Fedora Logo + Custom Oh My Posh Dropdown */}
          <div className="flex items-center gap-2.5">
            <SiFedora className="w-4 h-4 text-[#51a2da] shrink-0" />
            <OmpDropdown
              value={ompName}
              onChange={(name) => {
                setPromptTheme(name);
                pushLines([
                  {
                    type: "text",
                    content:
                      name === "none"
                        ? "Prompt restored to default Fedora style."
                        : `Oh My Posh theme -> "${name}"`,
                  },
                ]);
                inputRef.current?.focus();
              }}
            />
          </div>

          {/* Center Title */}
          <span className="text-[11.5px] font-medium text-slate-200 tracking-wide truncate mx-2 hidden sm:inline">
            tanas2k4@fedora: {formatPromptPath(cwd)}
          </span>

          {/* Right: Fedora Adwaita Circular Window Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMaximized((m) => !m)}
              title={maximized ? "Restore" : "Maximize"}
              aria-label="Toggle maximize"
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center text-[11px] cursor-pointer border-0"
            >
              {maximized ? "❐" : "□"}
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Close (Esc)"
              aria-label="Close terminal"
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-rose-500 text-slate-200 hover:text-white flex items-center justify-center text-sm leading-none cursor-pointer border-0 transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        {/* Embedded Nano / Vim Editor OR Normal Shell View */}
        {editor ? (() => {
          const text = editor.content || "";
          const allLines = text.split("\n");
          const curPos = Math.min(editor.cursor ?? 0, text.length);
          const beforeSplit = text.slice(0, curPos).split("\n");
          const curRow = beforeSplit.length - 1;
          const curCol = beforeSplit[curRow].length;
          const isVim = editor.tool === "vim";
          const useCustomCaret = isVim && (editor.vimMode === "NORMAL" || editor.vimMode === "REPLACE" || editor.vimMode === "COMMAND");
          const charUnder = text[curPos] && text[curPos] !== "\n" ? text[curPos] : " ";

          return (
            <div
              className="flex-1 flex flex-col overflow-hidden"
              style={{ backgroundColor: palette.bg, color: palette.fg }}
            >
              {/* Top Bar for nano */}
              {!isVim && (
                <div className="px-4 py-1 bg-[#e5e7eb] text-[#111827] text-[11.5px] font-semibold flex items-center justify-between shrink-0">
                  <span>GNU nano 8.1</span>
                  <span className="truncate mx-3">{editor.displayName}</span>
                  <span>
                    {editor.readonly ? "Read-Only" : editor.dirty ? "Modified" : ""}
                  </span>
                </div>
              )}

              {/* Main Editor Area: Unified seamless background (no gutter border or mismatched shade) */}
              <div className="flex-1 flex overflow-hidden relative">
                {/* Line Numbers Gutter for Vim */}
                {isVim && editor.showLineNums !== false && (
                  <div
                    className="w-10 shrink-0 py-3 pr-2 text-right select-none overflow-hidden text-[12.5px] leading-[1.625] bg-transparent border-0"
                    aria-hidden="true"
                  >
                    <div style={{ transform: `translateY(-${editorScrollTop}px)` }}>
                      {allLines.map((_, idx) => (
                        <div
                          key={idx}
                          className={
                            idx === curRow
                              ? "text-amber-300 font-semibold"
                              : "text-slate-600"
                          }
                        >
                          {idx + 1}
                        </div>
                      ))}
                      {/* Classic Vim tilde filler lines */}
                      {Array.from({ length: 18 }).map((_, i) => (
                        <div key={`t-${i}`} className="text-sky-500/35">
                          ~
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Relative wrapper for textarea + synchronized thick block/replace cursor overlay */}
                <div className="relative flex-1 overflow-hidden">
                  {useCustomCaret && (
                    <pre
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 m-0 px-4 py-3 text-[12.5px] leading-[1.625] whitespace-pre-wrap break-words text-transparent overflow-hidden"
                      style={{ transform: `translateY(-${editorScrollTop}px)` }}
                    >
                      {text.slice(0, curPos)}
                      {editor.vimMode === "REPLACE" ? (
                        <span className="relative text-slate-100 border-b-[2.5px] border-rose-400">
                          {charUnder}
                        </span>
                      ) : (
                        <span className="bg-slate-200/85 text-[#111827] animate-pulse">
                          {charUnder}
                        </span>
                      )}
                      {text[curPos] === "\n" ? "\n" : ""}
                      {text.slice(curPos + 1)}
                    </pre>
                  )}

                  <textarea
                    ref={editorTextareaRef}
                    value={editor.content}
                    readOnly={editor.readonly || (isVim && editor.vimMode !== "INSERT")}
                    onChange={(e) => {
                      if (editor.readonly) return;
                      setEditor((prev) => ({
                        ...prev,
                        content: e.target.value,
                        dirty: true,
                        cursor: e.target.selectionStart || 0,
                        message: "",
                      }));
                    }}
                    onKeyDown={handleEditorKeyDown}
                    onClick={(e) => syncCursor(e.target)}
                    onKeyUp={(e) => syncCursor(e.target)}
                    onSelect={(e) => syncCursor(e.target)}
                    onScroll={(e) => setEditorScrollTop(e.target.scrollTop)}
                    spellCheck={false}
                    aria-label={`${editor.tool} editor`}
                    className={`relative z-10 w-full h-full bg-transparent border-0 outline-none resize-none px-4 py-3 text-[12.5px] leading-[1.625] text-slate-100 overflow-auto ${
                      useCustomCaret ? "caret-transparent" : ""
                    }`}
                    style={
                      !useCustomCaret
                        ? { caretColor: editor.readonly ? "transparent" : palette.caret }
                        : undefined
                    }
                  />
                </div>
              </div>

              {/* Status Message Line */}
              {editor.message && (
                <div className="px-4 py-0.5 text-[11px] text-amber-300 bg-transparent border-0 shrink-0">
                  {editor.message}
                </div>
              )}

              {/* Footer Controls: nano vs vim */}
              {!isVim ? (
                <div className="px-4 py-1.5 bg-transparent border-0 flex flex-wrap items-center gap-3 text-[11px] shrink-0">
                  {!editor.readonly && (
                    <button
                      type="button"
                      onClick={() => {
                        if (saveEditorFile(editor.content, editor.path)) {
                          setEditor((prev) => ({ ...prev, dirty: false, message: `"${prev.displayName}" saved.` }));
                        }
                        editorTextareaRef.current?.focus();
                      }}
                      className="inline-flex items-center gap-1.5 bg-transparent border-0 text-slate-200 hover:text-white cursor-pointer"
                    >
                      <span className="px-1 bg-slate-200 text-slate-900 font-bold">^S</span>
                      <span>Save</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => closeEditor()}
                    className="inline-flex items-center gap-1.5 bg-transparent border-0 text-slate-200 hover:text-white cursor-pointer"
                  >
                    <span className="px-1 bg-slate-200 text-slate-900 font-bold">^X</span>
                    <span>Exit</span>
                  </button>
                  {editor.readonly && (
                    <span className="ml-auto text-amber-300/90">[view only]</span>
                  )}
                </div>
              ) : (
                <div className="px-4 py-1.5 bg-transparent border-0 flex items-center justify-between gap-3 text-[11px] shrink-0">
                  {editor.vimMode === "COMMAND" ? (
                    <form onSubmit={handleVimCmdSubmit} className="flex items-center gap-1 flex-1">
                      <span className="text-white font-bold">:</span>
                      <input
                        ref={vimCmdInputRef}
                        type="text"
                        value={editor.vimCmd}
                        onChange={(e) => setEditor((prev) => ({ ...prev, vimCmd: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            e.preventDefault();
                            setEditor((prev) => ({ ...prev, vimMode: "NORMAL", vimCmd: "" }));
                            setTimeout(() => editorTextareaRef.current?.focus(), 10);
                          }
                        }}
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="w | q | wq | q! | set nonu"
                        className="flex-1 bg-transparent border-0 outline-none text-slate-100 placeholder:text-slate-500 text-[11.5px]"
                      />
                    </form>
                  ) : (
                    <div className="flex items-center gap-3 flex-wrap min-w-0">
                      <span
                        className={`font-bold ${
                          editor.readonly
                            ? "text-amber-300"
                            : editor.vimMode === "INSERT"
                              ? "text-emerald-400"
                              : editor.vimMode === "REPLACE"
                                ? "text-rose-400"
                                : "text-sky-400"
                        }`}
                      >
                        {editor.readonly ? "-- READ-ONLY --" : `-- ${editor.vimMode} --`}
                      </span>
                      <span className="text-slate-400 truncate">{editor.displayName}</span>
                      {!editor.readonly && (
                        <span className="text-slate-500 hidden md:inline">
                          i Insert · R Replace · :w/:wq/:q!
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-slate-400 text-[10.5px] hidden sm:inline">
                      {curRow + 1},{curCol + 1}
                    </span>
                    {!editor.readonly && (
                      <button
                        type="button"
                        onClick={() => {
                          saveEditorFile(editor.content, editor.path);
                          closeEditor(`"${editor.displayName}" saved.`);
                        }}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 border-0 cursor-pointer"
                      >
                        :wq
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => closeEditor()}
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 border-0 cursor-pointer"
                    >
                      :q!
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })() : (
        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className="flex-1 overflow-y-auto px-5 py-4 text-[12.5px] leading-relaxed space-y-2 cursor-text"
        >
          {lines.map((line) => {
            if (line.type === "system") {
              return (
                <div key={line.id} className="text-slate-400 text-[12px]">
                  {line.content}
                </div>
              );
            }
            if (line.type === "cmd") {
              return (
                <div key={line.id} className="flex flex-wrap items-center gap-y-1">
                  <TerminalPrompt ompKey={line.ompKey} cwd={line.cwd || HOME_DIR} />
                  <span className="whitespace-pre-wrap break-all">{line.content}</span>
                </div>
              );
            }
            if (line.type === "error") {
              return (
                <div key={line.id} className="text-rose-400">
                  {line.content}
                </div>
              );
            }
            return (
              <div key={line.id} className="pl-0.5">
                {line.content}
              </div>
            );
          })}

          {/* Live inline prompt line */}
          <form onSubmit={handleSubmit} className="flex items-center flex-wrap gap-y-1 pt-0.5">
            <TerminalPrompt ompKey={ompName} cwd={cwd} />
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              spellCheck={false}
              aria-label="Terminal command input"
              className="flex-1 min-w-[140px] bg-transparent border-0 outline-none text-[12.5px] p-0 m-0"
              style={{
                color: palette.fg,
                caretColor: palette.caret,
              }}
            />
          </form>
        </div>
        )}
      </div>
    </div>
  );
};

export default InteractiveTerminal;
