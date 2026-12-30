import { SlideContext, Visual } from "Types";

// A visual is either fixed content or a function of the current step and live data
export const renderVisual = (visual: Visual | undefined, ctx: SlideContext) =>
  typeof visual === "function" ? visual(ctx) : visual;
