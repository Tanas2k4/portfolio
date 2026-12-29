import { useState, useRef, useEffect } from "react";
import { FiChevronDown, FiCheck } from "react-icons/fi";
import { useApp } from "../../context/AppContext";

const OPTIONS = [
  { code: "en", short: "EN", label: "English" },
  { code: "vi", short: "VI", label: "Tiếng Việt" },
  { code: "ja", short: "JA", label: "日本語" },
];

/**
 * Minimal borderless language switcher supporting EN / VI / JA.
 * `tone="banner"` renders white text over the banner image.
 * `tone="auto"` adapts to Light/Dark CSS variables (used in SubPageHeader).
 */
const LanguageMenu = ({ tone = "auto" }) => {
  const { language, setLanguage } = useApp();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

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

  const current = OPTIONS.find((o) => o.code === language) || OPTIONS[0];
  const isBanner = tone === "banner";

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
        className={`h-8 px-2.5 inline-flex items-center gap-1 rounded-none border-0 text-xs font-semibold font-mono cursor-pointer transition-all ${
          isBanner
            ? "bg-black/30 backdrop-blur-md text-white hover:bg-black/45"
            : "bg-transparent text-[var(--text-primary)] hover:opacity-75"
        }`}
      >
        <span>{current.short}</span>
        <FiChevronDown
          size={12}
          className={`opacity-80 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute right-0 mt-1.5 w-36 rounded-none py-1 z-50 shadow-xl ${
            isBanner
              ? "bg-[#1a1f2b]/95 backdrop-blur-md text-slate-100 border border-white/15"
              : "theme-card border border-[var(--border-primary)]"
          }`}
        >
          {OPTIONS.map((opt) => {
            const active = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLanguage(opt.code);
                  setOpen(false);
                }}
                className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between border-0 cursor-pointer transition-colors ${
                  isBanner
                    ? active
                      ? "bg-white/15 text-white font-semibold"
                      : "bg-transparent text-slate-300 hover:bg-white/10 hover:text-white"
                    : active
                      ? "bg-[var(--bg-secondary)] text-[var(--text-primary)] font-semibold"
                      : "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[10px] opacity-70">{opt.short}</span>
                  <span>{opt.label}</span>
                </span>
                {active && <FiCheck size={12} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LanguageMenu;
