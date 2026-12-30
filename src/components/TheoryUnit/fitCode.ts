import { RefObject, useLayoutEffect } from "react";

// Padding of the code boxes plus room for a scrollbar
const PAD_X = 44;
const MIN_PX = 14;

let charRatio = 0;

const measureRatio = (font: string) => {
  if (!charRatio) {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) {
      return 0.6;
    }
    ctx.font = `100px ${font}`;
    charRatio = ctx.measureText("M").width / 100;
  }
  return charRatio;
};

/**
 * Pick the largest font size that shows the longest line without cutting it.
 * Long code scrolls vertically and below MIN_PX it also scrolls sideways.
 */
export const useFitCode = (
  ref: RefObject<HTMLElement | null>,
  code: string,
) => {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const lines = code.replace(/\n$/, "").split("\n");
    const cols = Math.max(
      20,
      ...lines.map((l) => l.replace(/\t/g, "    ").length),
    );

    const fit = () => {
      const ratio = measureRatio(getComputedStyle(el).fontFamily);
      // Never larger than the text of the slide around the code
      const base = parseFloat(
        getComputedStyle(el.parentElement ?? el).fontSize,
      );
      const maxPx = base * 0.95;
      const byWidth = (el.clientWidth - PAD_X) / (cols * ratio);
      const size = Math.max(MIN_PX, Math.min(maxPx, byWidth));
      el.style.fontSize = `${Math.floor(size * 10) / 10}px`;
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, code]);
};
