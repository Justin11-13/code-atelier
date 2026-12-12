import type { Lesson } from "./content/types";
import { lessonMessages } from "./locales/lessonMessages";
import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import messages from "./locales/interface.json";

type Mode = "zh" | "en" | "dual";
type Dictionary = Record<string, string>;
const storageKey = "atelier-language";
const labels: Dictionary = messages;

function preferredMode(): Mode {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "en" || saved === "dual") return saved;
  } catch { /* Storage can be disabled. */ }
  return "zh";
}

function translators(mode: Mode, content: Dictionary) {
  const english = mode === "en";
  // Keep control labels compact in parallel reading mode.
  function tr(text: string, ...values: (string | number)[]) {
    const label = english && Object.hasOwn(labels, text) ? labels[text] : text;
    return values.length ? label.replace(/\{(\d+)\}/g, (_, i) => String(values[i])) : label;
  }

  function read(text: string) {
    if (mode === "zh" || !Object.hasOwn(content, text)) return text;
    return english ? content[text] : text + "\n" + content[text];
  }

  function lessonReader(lesson: Lesson, next: Lesson) {
    if (mode === "zh") return read;
    const messages = lessonMessages(lesson, next, text => content[text] ?? text);
    return (text: string) => {
      const translation = messages.get(text);
      if (!translation) return read(text);
      return english ? translation : text + "\n" + translation;
    };
  }

  return { mode, tr, read, lessonReader, locale: english ? "en" : "zh-CN" };
}

type Language = ReturnType<typeof translators> & { changeMode: (mode: Mode) => void };
const Context = createContext<Language | null>(null);
const fallback = { ...translators("zh", {}), changeMode: undefined };
export function useLanguage() {
  return useContext(Context) ?? fallback;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState(preferredMode);
  const [content, setContent] = useState<Dictionary>({});
  const [error, setError] = useState(false);
  const language = useMemo(() => ({ ...translators(mode, content), changeMode: setMode }), [mode, content]);

  useLayoutEffect(() => {
    document.documentElement.lang = language.locale;
    document.documentElement.dataset.language = mode;
    try { localStorage.setItem(storageKey, mode); } catch { /* Session only. */ }
    if (mode === "zh") return;
    let active = true;
    import("./locales/lessons.json").then(module => {
      if (active) { setContent(module.default); setError(false); }
    }).catch(() => {
      if (active) { setError(true); setMode("zh"); }
    });
    return () => { active = false; };
  }, [mode, language.locale]);

  return <Context.Provider value={language}>
    {error && <div role="alert">译文未能载入，请刷新重试。 Unable to load translations. Refresh and try again.</div>}
    {children}
  </Context.Provider>;
}
