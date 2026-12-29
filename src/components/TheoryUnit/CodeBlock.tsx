import { python } from "@codemirror/lang-python";
import { Decoration, EditorView } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";
import React, { CSSProperties, useEffect, useMemo, useRef } from "react";
import { codeTheme } from "../FileEditor/codeTheme";
import { lineColor, useTheme } from "Utils";
import { showBlanks } from "./blanks";
import { StyledCode } from "./Code.styles";
import { useFitCode } from "./fitCode";

const markLines = (lines: number[]) =>
  EditorView.decorations.compute(["doc"], ({ doc }) =>
    Decoration.set(
      lines
        .filter((line) => line >= 1 && line <= doc.lines)
        .sort((a, b) => a - b)
        .map((line) =>
          Decoration.line({ class: "cm-marked" }).range(doc.line(line).from),
        ),
    ),
  );

const CodeBlock = ({
  code,
  highlightLines = [],
  style,
}: {
  code: string;
  highlightLines?: number[];
  style?: CSSProperties;
}) => {
  const theme = useTheme();
  const text = code.replace(/\n$/, "");
  const ref = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  useFitCode(ref, text);

  const marked = highlightLines.join();
  const extensions = useMemo(
    () => [python(), showBlanks, markLines(highlightLines)],
    [marked],
  );

  // Bring the highlighted lines to the middle of the box
  const centerMarked = () => {
    const box = ref.current;
    const view = viewRef.current;
    if (!box || !view || !highlightLines.length) {
      return;
    }
    const block = (line: number) =>
      view.lineBlockAt(
        view.state.doc.line(Math.min(line, view.state.doc.lines)).from,
      );
    const middle =
      (block(Math.min(...highlightLines)).top +
        block(Math.max(...highlightLines)).bottom) /
      2;
    box.scrollTo({ top: middle - box.clientHeight / 2, behavior: "smooth" });
  };
  useEffect(centerMarked, [marked]);

  return (
    <StyledCode
      ref={ref}
      accent={theme.palette.primary}
      border={lineColor(theme)}
      roundness={theme.roundness}
      style={style}
    >
      <CodeMirror
        value={text}
        theme={codeTheme(theme)}
        extensions={extensions}
        basicSetup={false}
        editable={false}
        onCreateEditor={(view) => {
          viewRef.current = view;
          centerMarked();
        }}
      />
    </StyledCode>
  );
};

export default CodeBlock;
