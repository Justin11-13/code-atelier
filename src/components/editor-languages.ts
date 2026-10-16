import { languages } from "monaco-editor";
/** Extend Monaco's bundled grammars so Python 3 built-ins and JS calls use the reading palette. */
export function installLearningTokenizers() {
  // Replace the lazy factory itself: an async onLanguage callback can lose a race
  // with Monaco's built-in provider and leave Python 2 keywords (print) installed.
  languages.registerTokensProviderFactory("python", {
    create: async () => {
      const { language } = await import(
        "monaco-editor/esm/vs/basic-languages/python/python"
      );
      const builtins =
        "abs all any bool bytes callable chr dict enumerate filter float format getattr hasattr hash help id input int isinstance issubclass iter len list map max min next object open ord pow print range repr reversed round set setattr slice sorted str sum super tuple type vars zip".split(
          " ",
        );
      return {
        ...language,
        builtins,
        keywords: (language.keywords as string[]).filter(
          (word) => !builtins.includes(word) && word !== "self",
        ),
        tokenizer: {
          ...language.tokenizer,
          root: [
            [/(def)(\s+)([A-Za-z_]\w*)/, ["keyword", "white", "function"]],
            [/\b(?:True|False|None)\b/, "number"],
            [
              /[A-Za-z_]\w*(?=\s*\()/,
              {
                cases: {
                  "@builtins": "predefined",
                  "@keywords": "keyword",
                  "@default": "function",
                },
              },
            ],
            ...language.tokenizer.root,
          ],
        },
      };
    },
  });
  languages.registerTokensProviderFactory("javascript", {
    create: async () => {
      const { language } = await import(
        "monaco-editor/esm/vs/basic-languages/javascript/javascript"
      );
      return {
        ...language,
        builtins: [
          "console",
          "document",
          "window",
          "Math",
          "JSON",
          "Promise",
          "Array",
          "Object",
          "String",
          "Number",
          "Boolean",
          "Map",
          "Set",
          "Error",
        ],
        tokenizer: {
          ...language.tokenizer,
          common: [
            [
              /[A-Za-z_$][\w$]*(?=\s*\()/,
              {
                cases: {
                  "@keywords": "keyword",
                  "@builtins": "predefined",
                  "@default": "function",
                },
              },
            ],
            [/(?<=\.)[A-Za-z_$][\w$]*/, "property"],
            [/(?:console|document|window|Math|JSON)\b/, "predefined"],
            ...language.tokenizer.common,
          ],
        },
      };
    },
  });
}
