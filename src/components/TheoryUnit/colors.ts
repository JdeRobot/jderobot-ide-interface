import { contrastSelector, useTheme } from "Utils";
import { Theme } from "Types";

// Syntax colours close to the default VS Code themes
const CODE = {
  dark: {
    bg: "#1e1e1e",
    kw: "#569cd6",
    str: "#ce9178",
    num: "#b5cea8",
    com: "#6a9955",
    fn: "#dcdcaa",
  },
  light: {
    bg: "#ffffff",
    kw: "#0000ff",
    str: "#a31515",
    num: "#098658",
    com: "#008000",
    fn: "#795e26",
  },
};

// Colour mixed with transparency, for tinted backgrounds and borders
export const tint = (color: string, percent: number, base = "transparent") =>
  `color-mix(in srgb, ${color} ${percent}%, ${base})`;

export interface DeckColors {
  surface: string;
  surface2: string;
  line: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  accentInk: string;
  // Text over the accent colour
  onAccent: string;
  // Text over the ok and bad colours
  onStatus: string;
  ok: string;
  bad: string;
  roundness: number;
  code: typeof CODE.dark;
}

// The deck takes its colours from the theme of the IDE
export const deckColors = (theme: Theme): DeckColors => {
  const dark = theme.monacoTheme !== "light";
  const p = theme.palette;
  const text = contrastSelector(p.text, p.darkText, p.bg) ?? "#ededf2";
  const accent = p.primary ?? "#ffa726";
  const accent2 = p.secondary ?? "#ff8800";
  return {
    surface: p.bg,
    surface2: dark ? p.bgLight : p.bgDark,
    line: tint(text, 18, p.bg),
    text,
    muted: tint(text, 60, p.bg),
    accent,
    accent2,
    // The accent darkened so it reads over a light background
    accentInk: dark ? accent : tint(accent2, 70, text),
    onAccent: contrastSelector(p.text, p.darkText, accent) ?? "#000",
    onStatus: p.darkText ?? "#fff",
    ok: p.success ?? "#29ac29",
    bad: p.error ?? "#b91c1c",
    roundness: theme.roundness ?? 5,
    code: dark ? CODE.dark : CODE.light,
  };
};

export const useDeckColors = () => deckColors(useTheme());
