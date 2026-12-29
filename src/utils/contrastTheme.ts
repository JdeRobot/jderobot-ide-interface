import { Theme } from "Types";

const rgbToLuminance = (r: number, g: number, b: number) => {
  /* calculates perceived lightness using the sRGB Luma method 
  Luma = (red * 0.2126 + green * 0.7152 + blue * 0.0722) / 255 */
  const luma = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255;
  return luma;
};

const hexToRgb = (hex: string) =>
  hex
    .replace(
      /^#?([a-f\d])([a-f\d])([a-f\d])$/i,
      (m, r, g, b) => "#" + r + r + g + g + b + b,
    )
    .substring(1)
    .match(/.{2}/g)!
    .map((x) => parseInt(x, 16));

export const contrastSelector = (
  light?: string,
  dark?: string,
  background?: string,
) => {
  if (background === undefined) return dark;
  if (light === undefined) light = "#fff";
  if (dark === undefined) dark = "#000";

  const bgRgb = hexToRgb(background);
  const bgLum = rgbToLuminance(bgRgb[0], bgRgb[1], bgRgb[2]);
  const lightRgb = hexToRgb(light);
  const lightLum = rgbToLuminance(lightRgb[0], lightRgb[1], lightRgb[2]);
  const darkRgb = hexToRgb(dark);
  const darkLum = rgbToLuminance(darkRgb[0], darkRgb[1], darkRgb[2]);

  const lightContrast = (bgLum - lightLum) * (bgLum - lightLum);
  const darkContrast = (bgLum - darkLum) * (bgLum - darkLum);

  return lightContrast > darkContrast ? light : dark;
};

// Colour mixed with transparency, for tinted backgrounds and borders
export const tint = (
  color: string | undefined,
  percent: number,
  base: string | undefined = "transparent",
) => `color-mix(in srgb, ${color} ${percent}%, ${base})`;

// Text over a background of the theme
export const textColor = (theme: Theme, background = theme.palette.bg) =>
  contrastSelector(theme.palette.text, theme.palette.darkText, background)!;

// Secondary text and thin lines, softer than the text over the background
export const mutedColor = (theme: Theme) =>
  tint(textColor(theme), 60, theme.palette.bg);

export const lineColor = (theme: Theme) =>
  tint(textColor(theme), 20, theme.palette.bg);
