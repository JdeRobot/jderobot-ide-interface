// Colours of the theory units
export interface TheoryPalette {
  surface: string;
  surface2: string;
  line: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  // Accent used as text, readable over the surface
  accentInk: string;
  // Text over the accent colour
  onAccent: string;
  // Text over the ok and bad colours
  onStatus: string;
  ok: string;
  bad: string;
  // Lines of the live plots
  series: string[];
  code: {
    bg: string;
    kw: string;
    str: string;
    num: string;
    com: string;
    fn: string;
  };
}

// What the styled components of a unit receive
export interface DeckColors extends TheoryPalette {
  roundness: number;
}

export interface Theme {
  palette: {
    text?: string;
    darkText?: string;
    placeholderText?: string;
    success?: string;
    warning?: string;
    error?: string;
    bgDark: string;
    bg: string;
    bgLight: string;
    primary?: string;
    secondary?: string;
    scrollbar?: string;
    border: {
      warning: string;
      error: string;
      info: string;
    };
    progressBar: {
      background: string;
      color: string;
    };
    button: {
      error: string;
      success: string;
      warning: string;
      info: string;
      hoverError: string;
      hoverSuccess: string;
      hoverWarning: string;
      hoverInfo: string;
    };
    selectedGradient: string;
    theory?: TheoryPalette;
  };
  roundness?: number;
  viewRoundness?: number;
  transitionSpeed?: number;
  monacoTheme?: string;
}
