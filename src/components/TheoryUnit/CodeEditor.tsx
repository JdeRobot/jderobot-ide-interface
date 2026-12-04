import React, { useRef } from "react";
import { highlight } from "./CodeBlock";
import { useDeckColors } from "./colors";
import { useFitCode } from "./fitCode";
import {
  StyledEditor,
  StyledEditorCode,
  StyledEditorInput,
  StyledEditorLine,
} from "./Code.styles";

const INDENT = "    ";
const BLANK = "___";

// Start offsets of every blank left in the code
const blanks = (code: string) => {
  const found: number[] = [];
  let i = code.indexOf(BLANK);
  while (i !== -1) {
    found.push(i);
    i = code.indexOf(BLANK, i + BLANK.length);
  }
  return found;
};

// Transparent textarea over the highlighted code so both scroll together.
// Blanks are selected as a whole so typing replaces them.
const CodeEditor = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => {
  const c = useDeckColors();
  const boxRef = useRef<HTMLDivElement>(null);
  useFitCode(boxRef, value);
  const preRef = useRef<HTMLPreElement>(null);

  const select = (area: HTMLTextAreaElement, start: number) => {
    area.setSelectionRange(start, start + BLANK.length);
  };

  const onClick = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    const area = e.currentTarget;
    if (area.selectionStart !== area.selectionEnd) {
      return;
    }
    const pos = area.selectionStart;
    const hit = blanks(value).find((b) => pos >= b && pos <= b + BLANK.length);
    if (hit !== undefined) {
      select(area, hit);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab") {
      return;
    }
    e.preventDefault();
    const area = e.currentTarget;
    const start = area.selectionStart;
    const end = area.selectionEnd;

    // Tab jumps to the next blank while there are blanks left
    const all = blanks(value);
    if (all.length > 0) {
      const next = all.find((b) => b >= end) ?? all[0];
      select(area, next);
      return;
    }

    onChange(value.slice(0, start) + INDENT + value.slice(end));
    requestAnimationFrame(() => {
      area.selectionStart = area.selectionEnd = start + INDENT.length;
    });
  };

  const onScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (preRef.current) {
      preRef.current.scrollTop = e.currentTarget.scrollTop;
      preRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  return (
    <StyledEditor $c={c} ref={boxRef}>
      <StyledEditorCode $c={c} ref={preRef} aria-hidden="true">
        {value.split("\n").map((line, i) => (
          <StyledEditorLine key={i}>
            {line.length ? highlight(line, c) : " "}
          </StyledEditorLine>
        ))}
      </StyledEditorCode>
      <StyledEditorInput
        $c={c}
        value={value}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onScroll={onScroll}
        aria-label="Code editor"
      />
    </StyledEditor>
  );
};

export default CodeEditor;
