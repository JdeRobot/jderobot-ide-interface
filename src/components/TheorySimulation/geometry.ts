import { Point, Polygon, World } from "Types";

// Geometry and planners on flat worlds with obstacles, all in world units

// The scene of the transparencies, a room with a V, a triangle and an L
export const ROOM: World = {
  w: 100,
  h: 54,
  obstacles: [
    [
      { x: 9, y: 19.7 },
      { x: 14.9, y: 13.3 },
      { x: 24.6, y: 27 },
      { x: 30.3, y: 21.9 },
      { x: 35, y: 26.7 },
      { x: 25.6, y: 36.4 },
    ],
    [
      { x: 39.8, y: 41.5 },
      { x: 46.1, y: 30.1 },
      { x: 52.5, y: 41.5 },
    ],
    [
      { x: 62.7, y: 12.5 },
      { x: 80.7, y: 12.5 },
      { x: 80.7, y: 34.2 },
      { x: 70.4, y: 34.2 },
      { x: 70.4, y: 26.2 },
      { x: 58.8, y: 26.2 },
    ],
  ],
};

export const ROOM_START: Point = { x: 27.4, y: 15 };
export const ROOM_GOAL: Point = { x: 91.5, y: 24.4 };

export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export const insidePoly = (p: Point, poly: Polygon) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (
      a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
    ) {
      inside = !inside;
    }
  }
  return inside;
};

export const segmentDist = (p: Point, a: Point, b: Point) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = dx * dx + dy * dy;
  const t = l
    ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l))
    : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
};

export const edges = (poly: Polygon) =>
  poly.map((p, i) => [p, poly[(i + 1) % poly.length]] as [Point, Point]);

export const inObstacle = (world: World, p: Point) =>
  p.x <= 0 ||
  p.y <= 0 ||
  p.x >= world.w ||
  p.y >= world.h ||
  world.obstacles.some((o) => insidePoly(p, o));

// Distance from a point to the closest obstacle or wall, 0 inside one
export const clearanceAt = (world: World, p: Point) => {
  if (inObstacle(world, p)) {
    return 0;
  }
  let best = Math.min(p.x, p.y, world.w - p.x, world.h - p.y);
  for (const o of world.obstacles) {
    for (const [a, b] of edges(o)) {
      best = Math.min(best, segmentDist(p, a, b));
    }
  }
  return best;
};

export interface Grid {
  cols: number;
  rows: number;
  res: number;
  // Distance of every cell centre to the closest obstacle
  clear: Float32Array;
  // Which obstacle is the closest one, the four walls count as four
  owner: Int16Array;
}

export const cellCenter = (g: Grid, i: number): Point => ({
  x: ((i % g.cols) + 0.5) * g.res,
  y: (Math.floor(i / g.cols) + 0.5) * g.res,
});

export const cellOf = (g: Grid, p: Point) =>
  Math.min(g.rows - 1, Math.max(0, Math.floor(p.y / g.res))) * g.cols +
  Math.min(g.cols - 1, Math.max(0, Math.floor(p.x / g.res)));

const gridCache = new Map<string, Grid>();

export const makeGrid = (world: World, res: number, key = ""): Grid => {
  const id = `${key}:${res}`;
  if (key && gridCache.has(id)) {
    return gridCache.get(id)!;
  }
  const cols = Math.round(world.w / res);
  const rows = Math.round(world.h / res);
  const clear = new Float32Array(cols * rows);
  const owner = new Int16Array(cols * rows);
  const g = { cols, rows, res, clear, owner };
  for (let i = 0; i < cols * rows; i++) {
    const p = cellCenter(g, i);
    if (world.obstacles.some((o) => insidePoly(p, o))) {
      clear[i] = 0;
      owner[i] = -1;
      continue;
    }
    const walls = [p.y, world.w - p.x, world.h - p.y, p.x];
    let best = Infinity;
    let who = 0;
    walls.forEach((d, k) => {
      if (d < best) {
        best = d;
        who = 100 + k;
      }
    });
    world.obstacles.forEach((o, k) => {
      for (const [a, b] of edges(o)) {
        const d = segmentDist(p, a, b);
        if (d < best) {
          best = d;
          who = k;
        }
      }
    });
    clear[i] = best;
    owner[i] = who;
  }
  if (key) {
    gridCache.set(id, g);
  }
  return g;
};

export const neighbours = (g: Grid, i: number, eight: boolean) => {
  const c = i % g.cols;
  const r = Math.floor(i / g.cols);
  const out: { j: number; w: number }[] = [];
  const steps = eight
    ? [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]
    : [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
  for (const [dc, dr] of steps) {
    const nc = c + dc;
    const nr = r + dr;
    if (nc >= 0 && nr >= 0 && nc < g.cols && nr < g.rows) {
      out.push({ j: nr * g.cols + nc, w: dc && dr ? Math.SQRT2 : 1 });
    }
  }
  return out;
};

// Binary heap keyed by a number, enough for the grid searches
export class Heap {
  private items: { k: number; v: number }[] = [];
  get size() {
    return this.items.length;
  }
  push(v: number, k: number) {
    const a = this.items;
    a.push({ k, v });
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].k <= a[i].k) {
        break;
      }
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.items;
    const top = a[0];
    const last = a.pop()!;
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l].k < a[m].k) {
          m = l;
        }
        if (r < a.length && a[r].k < a[m].k) {
          m = r;
        }
        if (m === i) {
          break;
        }
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}

// Wave from the goal. Each step costs more close to the obstacles, so the
// descent of the field keeps the robot away from them
export const waveField = (
  g: Grid,
  goal: number,
  free: (i: number) => boolean,
  safety: number,
  margin: number,
) => {
  const cost = new Float32Array(g.cols * g.rows).fill(Infinity);
  const order: number[] = [];
  const open = new Heap();
  cost[goal] = 0;
  open.push(goal, 0);
  const closed = new Uint8Array(g.cols * g.rows);
  while (open.size) {
    const { v: u } = open.pop();
    if (closed[u]) {
      continue;
    }
    closed[u] = 1;
    order.push(u);
    for (const { j, w } of neighbours(g, u, true)) {
      if (closed[j] || !free(j)) {
        continue;
      }
      const near = Math.max(0, 1 - g.clear[j] / margin);
      const c = cost[u] + w * g.res * (1 + safety * near * near * 6);
      if (c < cost[j]) {
        cost[j] = c;
        open.push(j, c);
      }
    }
  }
  return { cost, order };
};

// Follow the field downhill from a cell to the goal
export const descend = (g: Grid, cost: Float32Array, from: number) => {
  const path = [from];
  let u = from;
  for (let k = 0; k < g.cols * g.rows && cost[u] > 0; k++) {
    let best = u;
    for (const { j } of neighbours(g, u, true)) {
      if (cost[j] < cost[best]) {
        best = j;
      }
    }
    if (best === u) {
      break;
    }
    u = best;
    path.push(u);
  }
  return path.map((i) => cellCenter(g, i));
};

// Moving average that keeps both ends, for paths made of grid cells
export const smooth = (path: Point[], k: number) =>
  path.map((p, i) => {
    if (i === 0 || i === path.length - 1) {
      return p;
    }
    const a = Math.max(0, i - k);
    const b = Math.min(path.length - 1, i + k);
    let x = 0;
    let y = 0;
    for (let j = a; j <= b; j++) {
      x += path[j].x;
      y += path[j].y;
    }
    return { x: x / (b - a + 1), y: y / (b - a + 1) };
  });
