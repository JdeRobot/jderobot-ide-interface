import React, { createContext, ReactNode, useContext } from "react";
import { DeckColors, Theme, TheoryPalette } from "Types";

interface ThemeProviderProps {
  theme: Theme;
  children: ReactNode;
}

const defaultTheme: Theme & { palette: { theory: TheoryPalette } } = {
  palette: {
    darkText: "#ededf2",
    text: "#000000ff",
    placeholderText: "#a6a6bf",
    success: "#29ac29",
    warning: "#b87a09",
    error: "#b91c1cff",
    bgDark: "#0d0d0dff",
    bg: "#1a1a1aff",
    bgLight: "#262626ff",
    primary: "#ffa726",
    secondary: "#ff8800",
    scrollbar: "#6f6f90",
    border: {
      warning: "#af5500",
      error: "#772222",
      info: "#134f53",
    },
    progressBar: {
      background: "#134f53",
      color: "#1d777c",
    },
    button: {
      error: "#9e2e2e",
      success: "#29ac29",
      warning: "#af5500",
      info: "#134f53",
      hoverError: "#c63939",
      hoverSuccess: "#29ac29",
      hoverWarning: "#e05a00",
      hoverInfo: "#1d777c",
    },
    selectedGradient:
      "linear-gradient( -45deg, #12494c 0%, #584f42 50%, #909c7b 100%)",
    theory: {
      surface: "#1a1a1a",
      surface2: "#262626",
      line: "#404041",
      text: "#ededf2",
      muted: "#99999c",
      accent: "#ffa726",
      accent2: "#ff8800",
      accentInk: "#ffa726",
      onAccent: "#000000",
      onStatus: "#ededf2",
      ok: "#29ac29",
      bad: "#b91c1c",
      series: ["#ffa726", "#5aa9ff", "#3fbf6a", "#e5534b", "#c792ea"],
      code: {
        bg: "#1e1e1e",
        kw: "#569cd6",
        str: "#ce9178",
        num: "#b5cea8",
        com: "#6a9955",
        fn: "#dcdcaa",
      },
    },
  },
  roundness: 5,
  viewRoundness: 20,
  transitionSpeed: 200,
  monacoTheme: "dark",
};

// const defaultTheme: Theme = {
//   palette: {
//     text: "#ededf2",
//     darkText: "#000000",
//     placeholderText: "#a6a6bf",
//     success: "#29ac29",
//     warning: "#f9e86d",
//     error: "#802626",
//     bgDark: "#e6e6e6",
//     bg: "#f2f2f2",
//     bgLight: "#ffffff",
//     primary: "#ffa726",
//     secondary: "#ff8800",
//     scrollbar: "#6f6f90",
//     border: {
//       warning: "#ffe100",
//       error: "#772222",
//       info: "#134f53",
//     },
//     progressBar: {
//       background: "#134f53",
//       color: "#1d777c",
//     },
//     button: {
//       error: "#9e2e2e",
//       success: "#29ac29",
//       warning: "#ffe100",
//       info: "#b3e5e6ff",
//       hoverError: "#c63939",
//       hoverSuccess: "#29ac29",
//       hoverWarning: "#ccb400",
//       hoverInfo: "#1d777c",
//     },
//     selectedGradient:
//       "linear-gradient( -45deg, #12494c 0%, #584f42 50%, #909c7b 100%)",
//     theory: {
//       surface: "#f2f2f2",
//       surface2: "#e6e6e6",
//       line: "#c6c6c6",
//       text: "#000000",
//       muted: "#616161",
//       accent: "#ffa726",
//       accent2: "#ff8800",
//       accentInk: "#b35f00",
//       onAccent: "#000000",
//       onStatus: "#ededf2",
//       ok: "#29ac29",
//       bad: "#802626",
//       series: ["#ffa726", "#5aa9ff", "#3fbf6a", "#e5534b", "#c792ea"],
//       code: {
//         bg: "#ffffff",
//         kw: "#0000ff",
//         str: "#a31515",
//         num: "#098658",
//         com: "#008000",
//         fn: "#795e26",
//       },
//     },
//   },
//   roundness: 5,
//   viewRoundness: 20,
//   transitionSpeed: 200,
//   monacoTheme: "light",
// };

const ThemeContext = createContext<Theme>(defaultTheme);
export const useTheme = () => useContext(ThemeContext) ?? defaultTheme;

// Theory unit colours of the theme in use
export const useDeckColors = (): DeckColors => {
  const { palette, roundness } = useTheme();
  return {
    ...(palette.theory ?? defaultTheme.palette.theory),
    roundness: roundness ?? 5,
  };
};

export const ThemeProvider = ({ theme, children }: ThemeProviderProps) => {
  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
};
