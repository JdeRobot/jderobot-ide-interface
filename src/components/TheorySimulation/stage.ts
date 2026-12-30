import { useEffect, useRef } from "react";
import { Point, StageFrame, StagePointer } from "Types";

// Canvas of a simulation in world units. It keeps the aspect of the world,
// fills its box and calls frame on every animation frame

export const useStage = (
  w: number,
  h: number,
  frame: (s: StageFrame) => void,
  pointer?: StagePointer,
) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(frame);
  const pointerRef = useRef(pointer);
  frameRef.current = frame;
  pointerRef.current = pointer;

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    // A stage the component does not show this time
    if (!box || !canvas) {
      return;
    }
    // The box takes the shape of the scene, so the controls stay close
    box.style.aspectRatio = `${w} / ${h}`;
    const ctx = canvas.getContext("2d")!;
    let scale = 1;
    let raf = 0;
    let last = performance.now();
    const t0 = last;
    const ptr = { x: 0, y: 0, inside: false, down: false };

    const fit = () => {
      const bw = box.clientWidth;
      const bh = box.clientHeight;
      if (!bw || !bh) {
        return;
      }
      scale = Math.min(bw / w, bh / h);
      const dpr = window.devicePixelRatio || 1;
      canvas.style.width = `${Math.floor(w * scale)}px`;
      canvas.style.height = `${Math.floor(h * scale)}px`;
      canvas.width = Math.floor(w * scale * dpr);
      canvas.height = Math.floor(h * scale * dpr);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    fit();

    const loop = (now: number) => {
      // The first frame time can be a little older than the start
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = Math.max(last, now);
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      frameRef.current({
        ctx,
        t: Math.max(0, now - t0) / 1000,
        dt,
        px: 1 / scale,
        pointer: ptr,
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const at = (e: PointerEvent): Point => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * w,
        y: ((e.clientY - r.top) / r.height) * h,
      };
    };
    const onDown = (e: PointerEvent) => {
      const p = at(e);
      Object.assign(ptr, p, { down: true, inside: true });
      canvas.setPointerCapture(e.pointerId);
      pointerRef.current?.down?.(p);
    };
    const onMove = (e: PointerEvent) => {
      const p = at(e);
      Object.assign(ptr, p, { inside: true });
      pointerRef.current?.move?.(p);
    };
    const onUp = (e: PointerEvent) => {
      ptr.down = false;
      pointerRef.current?.up?.(at(e));
    };
    const onLeave = () => {
      ptr.inside = false;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [w, h]);

  return { boxRef, canvasRef };
};

// Drag one of several handles, returns the index being dragged
export const dragger = (
  handles: () => Point[],
  set: (i: number, p: Point) => void,
  radius: number,
  clamp?: (p: Point) => Point,
) => {
  let active = -1;
  return {
    get active() {
      return active;
    },
    down: (p: Point) => {
      const hs = handles();
      let best = radius;
      active = -1;
      hs.forEach((h, i) => {
        const d = Math.hypot(h.x - p.x, h.y - p.y);
        if (d < best) {
          best = d;
          active = i;
        }
      });
    },
    move: (p: Point) => {
      if (active >= 0) {
        set(active, clamp ? clamp(p) : p);
      }
    },
    up: () => {
      active = -1;
    },
  };
};
