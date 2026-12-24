import React, { CSSProperties, ReactNode, useEffect, useRef } from "react";
import { DeckColors } from "Types";
import { useDeckColors } from "Utils";
import { useFitCode } from "./fitCode";
import {
  StyledCode,
  StyledCodeLine,
  StyledToken,
  TokenKind,
} from "./Code.styles";

const KEYWORDS = new Set([
  "import",
  "from",
  "while",
  "if",
  "elif",
  "else",
  "def",
  "global",
  "return",
  "True",
  "False",
  "None",
  "and",
  "or",
  "not",
]);

const TOKEN =
  /(#.*$)|("[^"]*"|'[^']*')|(\b\d+(?:\.\d+)?\b)|(___)|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)/g;

// Tiny Python highlighter for slides
export const highlight = (line: string, c: DeckColors): ReactNode[] => {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line)) !== null) {
    if (m.index > last) {
      out.push(line.slice(last, m.index));
    }
    const [text, com, str, num, blank, fn, word] = m;
    const kind: TokenKind | null = com
      ? "com"
      : str
        ? "str"
        : num
          ? "num"
          : blank
            ? "blank"
            : fn
              ? "fn"
              : word && KEYWORDS.has(word)
                ? "kw"
                : null;
    if (kind) {
      out.push(
        <StyledToken key={m.index} $c={c} $kind={kind}>
          {text}
        </StyledToken>,
      );
    } else {
      out.push(text);
    }
    last = m.index + text.length;
  }
  if (last < line.length) {
    out.push(line.slice(last));
  }
  return out;
};

const CodeBlock = ({
  code,
  highlightLines,
  style,
}: {
  code: string;
  highlightLines?: number[];
  style?: CSSProperties;
}) => {
  const c = useDeckColors();
  const ref = useRef<HTMLPreElement>(null);
  useFitCode(ref, code);

  // Bring the highlighted lines to the middle of the box
  const first = highlightLines?.length ? Math.min(...highlightLines) : 0;
  const last = highlightLines?.length ? Math.max(...highlightLines) : 0;
  useEffect(() => {
    const pre = ref.current;
    const a = pre?.children[first - 1] as HTMLElement | undefined;
    const b = pre?.children[last - 1] as HTMLElement | undefined;
    if (!pre || !a || !b) {
      return;
    }
    const middle = (a.offsetTop + b.offsetTop + b.offsetHeight) / 2;
    pre.scrollTo({ top: middle - pre.clientHeight / 2, behavior: "smooth" });
  }, [first, last]);
  const lines = code.replace(/\n$/, "").split("\n");

  return (
    <StyledCode ref={ref} $c={c} style={style}>
      {lines.map((l, i) => (
        <StyledCodeLine key={i} $c={c} $hl={highlightLines?.includes(i + 1)}>
          {l.length ? highlight(l, c) : " "}
        </StyledCodeLine>
      ))}
    </StyledCode>
  );
};

export default CodeBlock;
