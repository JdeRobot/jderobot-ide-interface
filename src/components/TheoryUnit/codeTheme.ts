import { vscodeDark, vscodeLight } from "@uiw/codemirror-theme-vscode";
import { Theme } from "Types";

// CodeMirror theme that goes with the theme in use
export const codeTheme = (theme: Theme) =>
  theme.monacoTheme === "dark" ? vscodeDark : vscodeLight;
