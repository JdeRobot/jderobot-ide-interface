import { Point, Polygon, World } from "Types";

// Colours of the scenes, the same in the light and the dark theme, as the
// maps of the exercises

export const FLOOR = "#d5d8de";
export const WALL = "#454b57";
export const ROBOT = "#1a1a1a";
export const BLUE = "#3b82f6";
export const RED = "#e5534b";
export const VIOLET = "#8b5cf6";
export const GRID = "rgba(69, 75, 87, 0.18)";

export const poly = (ctx: CanvasRenderingContext2D, pts: Polygon) => {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
};

// A world with its obstacles, seen from above
export const world = (
  ctx: CanvasRenderingContext2D,
  scene: World,
  px: number,
  floor = FLOOR,
) => {
  ctx.fillStyle = floor;
  ctx.fillRect(0, 0, scene.w, scene.h);
  ctx.fillStyle = WALL;
  scene.obstacles.forEach((o) => {
    poly(ctx, o);
    ctx.fill();
  });
  ctx.strokeStyle = WALL;
  ctx.lineWidth = 3 * px;
  ctx.strokeRect(0, 0, scene.w, scene.h);
};

export const line = (
  ctx: CanvasRenderingContext2D,
  pts: Point[],
  color: string,
  width: number,
  dash: number[] = [],
) => {
  if (pts.length < 2) {
    return;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.setLineDash(dash);
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
};

// The part of a path already travelled, f from 0 to 1
export const partial = (pts: Point[], f: number) => {
  const lens = [0];
  for (let i = 1; i < pts.length; i++) {
    lens.push(
      lens[i - 1] +
        Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y),
    );
  }
  const target = lens[lens.length - 1] * Math.max(0, Math.min(1, f));
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (lens[i] <= target) {
      out.push(pts[i]);
      continue;
    }
    const k = (target - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
    out.push({
      x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k,
      y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k,
    });
    break;
  }
  return out;
};

export const headingAt = (pts: Point[]) => {
  const n = pts.length;
  if (n < 2) {
    return 0;
  }
  return Math.atan2(pts[n - 1].y - pts[n - 2].y, pts[n - 1].x - pts[n - 2].x);
};

export const dot = (
  ctx: CanvasRenderingContext2D,
  p: Point,
  r: number,
  color: string,
) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, 2 * Math.PI);
  ctx.fill();
};

export const ring = (
  ctx: CanvasRenderingContext2D,
  p: Point,
  r: number,
  color: string,
  width: number,
) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, 2 * Math.PI);
  ctx.stroke();
};

// Round robot seen from above, the notch marks the front
export const robot = (
  ctx: CanvasRenderingContext2D,
  p: Point,
  a: number,
  r: number,
  color = ROBOT,
) => {
  dot(ctx, p, r, color);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = r * 0.28;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x + Math.cos(a) * r * 0.75, p.y + Math.sin(a) * r * 0.75);
  ctx.stroke();
};

// Goal drawn as a target
export const goal = (
  ctx: CanvasRenderingContext2D,
  p: Point,
  r: number,
  t = 0,
) => {
  const pulse = 1 + 0.12 * Math.sin(t * 4);
  ring(ctx, p, r * pulse, RED, r * 0.22);
  dot(ctx, p, r * 0.35, RED);
};

export const arrow = (
  ctx: CanvasRenderingContext2D,
  from: Point,
  v: Point,
  color: string,
  width: number,
  head?: number,
) => {
  const len = Math.hypot(v.x, v.y);
  if (len < 1e-6) {
    return;
  }
  const hd = Math.min(head ?? width * 4, len * 0.6);
  const to = { x: from.x + v.x, y: from.y + v.y };
  const a = Math.atan2(v.y, v.x);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x - Math.cos(a) * hd * 0.6, to.y - Math.sin(a) * hd * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - Math.cos(a - 0.45) * hd, to.y - Math.sin(a - 0.45) * hd);
  ctx.lineTo(to.x - Math.cos(a + 0.45) * hd, to.y - Math.sin(a + 0.45) * hd);
  ctx.closePath();
  ctx.fill();
};

// Text with a light halo so it reads over any part of the scene
export const label = (
  ctx: CanvasRenderingContext2D,
  text: string,
  p: Point,
  px: number,
  color = ROBOT,
  size = 12,
  align: CanvasTextAlign = "center",
) => {
  ctx.font = `600 ${size * px}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.lineWidth = 3 * px;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineJoin = "round";
  ctx.strokeText(text, p.x, p.y);
  ctx.fillStyle = color;
  ctx.fillText(text, p.x, p.y);
};

// Colour ramp from cold to warm, for costs and clearances, v from 0 to 1
export const ramp = (v: number) => {
  const stops = [
    [49, 54, 149],
    [69, 117, 180],
    [116, 173, 209],
    [254, 224, 144],
    [253, 174, 97],
    [244, 109, 67],
  ];
  const x = Math.max(0, Math.min(0.9999, v)) * (stops.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const c = stops[i].map((s, k) => Math.round(s + (stops[i + 1][k] - s) * f));
  return c as [number, number, number];
};

// Plain text, for titles outside the scene where no halo is needed
export const text = (
  ctx: CanvasRenderingContext2D,
  s: string,
  p: Point,
  px: number,
  color: string,
  size = 12,
  align: CanvasTextAlign = "center",
  weight = 600,
) => {
  ctx.font = `${weight} ${size * px}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(s, p.x, p.y);
};
