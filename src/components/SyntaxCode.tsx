import { lazy, memo, Suspense } from "react";
const HighlightedCode = lazy(() => import("./HighlightedCode"));
export const SyntaxCode = memo(function SyntaxCode({
  code,
  language = "text",
}: {
  code: string;
  language?: string;
}) {
  return (
    <Suspense fallback={<code className="syntaxCode">{code}</code>}>
      <HighlightedCode code={code} language={language} />
    </Suspense>
  );
});
