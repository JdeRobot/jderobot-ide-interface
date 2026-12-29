import { python } from "@codemirror/lang-python";
import { indentUnit } from "@codemirror/language";
import { Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";
import React, { useRef } from "react";
import { codeTheme } from "../FileEditor/codeTheme";
import { lineColor, useTheme } from "Utils";
import { nextBlank, selectBlankOnClick, showBlanks } from "./blanks";
import { StyledEditor } from "./Code.styles";
import { useFitCode } from "./fitCode";

const EXTENSIONS = [
  python(),
  indentUnit.of("    "),
  showBlanks,
  selectBlankOnClick,
  Prec.high(keymap.of([{ key: "Tab", run: nextBlank }])),
];

const SETUP = {
  lineNumbers: false,
  foldGutter: false,
  highlightActiveLine: false,
  autocompletion: false,
};

// Small editor of a challenge, the full one is the standard editor of the IDE
const CodeEditor = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => {
  const theme = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  useFitCode(ref, value);

  return (
    <StyledEditor
      ref={ref}
      accent={theme.palette.primary}
      border={lineColor(theme)}
      roundness={theme.roundness}
    >
      <CodeMirror
        value={value}
        theme={codeTheme(theme)}
        extensions={EXTENSIONS}
        basicSetup={SETUP}
        onChange={onChange}
        aria-label="Code editor"
      />
    </StyledEditor>
  );
};

export default CodeEditor;
