import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { createLowlight } from "lowlight";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import go from "highlight.js/lib/languages/go";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";

// Only these ship to the browser, and auto-detection only picks from them.
const lowlight = createLowlight({
  bash,
  css,
  go,
  java,
  javascript,
  json,
  python,
  sql,
  typescript,
  xml, // also covers HTML
  yaml,
});

// highlight.js often guesses short JSON and SQL snippets wrong (e.g. as CSS),
// so check for those two first and leave the rest to auto-detection.
const guess = lowlight.highlightAuto;
lowlight.highlightAuto = (code, options) => {
  const text = code.trim();
  if (/^(\{\s*("|\})|\[\s*[{\["\d\]])/.test(text))
    return lowlight.highlight("json", code);
  if (
    /^(select\s[\s\S]+?\sfrom|insert\s+into|update\s+\S+\s+set|delete\s+from|create\s+table)\s/i.test(
      text,
    )
  )
    return lowlight.highlight("sql", code);
  return guess(code, options);
};

export const CodeBlock = CodeBlockLowlight.configure({
  lowlight,
  // no red spelling underlines inside code
  HTMLAttributes: { spellcheck: "false" },
});
