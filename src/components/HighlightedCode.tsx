import { useEffect, useState } from "react";
import { codeLanguage, highlightCode } from "./highlight";
export default function HighlightedCode({
  code,
  language,
}: {
  code: string;
  language: string;
}) {
  const [result, setResult] = useState<{
    code: string;
    language: string;
    html: string | null;
  } | null>(null);
  useEffect(() => {
    let active = true;
    void highlightCode(code, language).then((html) => {
      if (active) setResult({ code, language, html });
    });
    return () => {
      active = false;
    };
  }, [code, language]);
  const html =
    result?.code === code && result.language === language ? result.html : null;
  return html === null ? (
    <code className="syntaxCode" data-code-language={codeLanguage(language)}>
      {code}
    </code>
  ) : (
    // Only the grammar's escaped output reaches innerHTML; raw AI/user HTML never does.
    <code
      className="syntaxCode"
      data-code-language={codeLanguage(language)}
      data-highlighted="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
