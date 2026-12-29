import React from "react";
import { MachineEdge, StateMachine } from "Types";
import { mutedColor, textColor, useTheme } from "Utils";
import {
  EdgeKind,
  StyledAction,
  StyledArrow,
  StyledDiagram,
  StyledEdge,
  StyledEdgeLabel,
  StyledNode,
  StyledReveal,
} from "./StateDiagram.styles";

const ARROWS: EdgeKind[] = ["idle", "hot", "bad"];

const R = 58;
const CURVE = 0.22;

type Pt = { x: number; y: number };

const add = (a: Pt, b: Pt, k = 1): Pt => ({
  x: a.x + b.x * k,
  y: a.y + b.y * k,
});
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const len = (a: Pt) => Math.hypot(a.x, a.y) || 1;
const unit = (a: Pt): Pt => ({ x: a.x / len(a), y: a.y / len(a) });

interface Geometry {
  d: string;
  at: Pt;
  anchor: "start" | "middle" | "end";
  extent: Pt[];
}

// Curves bend to the left of the travel direction so A to B and B to A never overlap
const edgeGeometry = (a: Pt, b: Pt, center: Pt, loop: boolean): Geometry => {
  if (loop) {
    let dir = unit(sub(a, center));
    if (len(sub(a, center)) < 1) {
      dir = { x: -1, y: 0 };
    }
    const side = { x: -dir.y, y: dir.x };
    const s = add(add(a, dir, R * 0.8), side, R * 0.6);
    const e = add(add(a, dir, R * 0.8), side, -R * 0.6);
    const c1 = add(add(a, dir, R * 2.4), side, R * 1.1);
    const c2 = add(add(a, dir, R * 2.4), side, -R * 1.1);
    const at = add(a, dir, R * 2.4 + 14);
    at.y += 4;
    return {
      d: `M ${s.x} ${s.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${e.x} ${e.y}`,
      at,
      anchor: anchorFor(dir),
      extent: [c1, c2, at],
    };
  }
  const v = sub(b, a);
  const n = unit({ x: v.y, y: -v.x });
  const ctrl = add(add(a, v, 0.5), n, CURVE * len(v));
  const s = add(a, unit(sub(ctrl, a)), R);
  const e = add(b, unit(sub(ctrl, b)), R + 3);
  const mid = {
    x: 0.25 * s.x + 0.5 * ctrl.x + 0.25 * e.x,
    y: 0.25 * s.y + 0.5 * ctrl.y + 0.25 * e.y,
  };
  // Text above a curve sits on its baseline and text below hangs from it
  const at = add(mid, n, 10);
  at.y += n.y < -0.5 ? 0 : n.y > 0.5 ? 10 : 4;
  return {
    d: `M ${s.x} ${s.y} Q ${ctrl.x} ${ctrl.y}, ${e.x} ${e.y}`,
    at,
    anchor: anchorFor(n),
    extent: [at],
  };
};

// Labels grow away from the curve they belong to
const anchorFor = (n: Pt) => {
  if (n.x > 0.5) {
    return "start";
  }
  if (n.x < -0.5) {
    return "end";
  }
  return "middle";
};

const edgeId = (e: { from: string | null; to: string }) => `${e.from}>${e.to}`;

export interface DiagramShow {
  transitions?: boolean;
  events?: boolean;
  actions?: boolean;
}

const StateDiagram = ({
  machine,
  active,
  hotEdge,
  badEdge,
  show = {},
}: {
  machine: StateMachine;
  active?: string | null;
  hotEdge?: string | null;
  badEdge?: { from: string | null; to: string } | null;
  show?: DiagramShow;
}) => {
  const theme = useTheme();
  const edgeColor = (kind: EdgeKind) =>
    kind === "hot"
      ? theme.palette.primary
      : kind === "bad"
        ? theme.palette.error
        : mutedColor(theme);
  const { transitions = true, events = true, actions = true } = show;
  const nodes = new Map(machine.states.map((s) => [s.name, s]));
  const center = {
    x: machine.states.reduce((acc, s) => acc + s.x, 0) / machine.states.length,
    y: machine.states.reduce((acc, s) => acc + s.y, 0) / machine.states.length,
  };

  const edges: (MachineEdge & Geometry & { id: string })[] = [];
  for (const e of machine.edges) {
    const a = nodes.get(e.from);
    const b = nodes.get(e.to);
    if (a && b) {
      edges.push({
        ...e,
        id: edgeId(e),
        ...edgeGeometry(a, b, center, a === b),
      });
    }
  }

  // Illegal transitions are drawn straight in red so the student sees them
  let bad: Geometry | null = null;
  const badFrom = badEdge?.from ? nodes.get(badEdge.from) : undefined;
  const badTo = badEdge ? nodes.get(badEdge.to) : undefined;
  if (badFrom && badTo && badFrom !== badTo) {
    const dir = unit(sub(badTo, badFrom));
    const s = add(badFrom, dir, R);
    const e = add(badTo, dir, -R - 3);
    bad = {
      d: `M ${s.x} ${s.y} L ${e.x} ${e.y}`,
      at: s,
      anchor: "middle",
      extent: [],
    };
  }

  const pts: Pt[] = machine.states.flatMap((s) => [
    { x: s.x - R, y: s.y - R },
    { x: s.x + R, y: s.y + R },
  ]);
  edges.forEach((e) =>
    e.extent.forEach((p) => {
      pts.push({ x: p.x - 50, y: p.y - 14 }, { x: p.x + 50, y: p.y + 14 });
    }),
  );
  const pad = 12;
  const minX = Math.min(...pts.map((p) => p.x)) - pad;
  const minY = Math.min(...pts.map((p) => p.y)) - pad;
  const maxX = Math.max(...pts.map((p) => p.x)) + pad;
  const maxY = Math.max(...pts.map((p) => p.y)) + pad;

  return (
    <StyledDiagram
      viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="State machine diagram"
    >
      <defs>
        {ARROWS.map((k) => (
          <marker
            key={k}
            id={`th-arrow-${k}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <StyledArrow color={edgeColor(k)} d="M 0 0 L 10 5 L 0 10 z" />
          </marker>
        ))}
      </defs>

      <StyledReveal $on={transitions}>
        {edges.map((e) => {
          const hot = hotEdge === e.id;
          return (
            <StyledEdge
              key={e.id}
              color={edgeColor(hot ? "hot" : "idle")}
              $kind={hot ? "hot" : "idle"}
            >
              <path
                d={e.d}
                markerEnd={`url(#th-arrow-${hot ? "hot" : "idle"})`}
              />
              {e.label && (
                <StyledEdgeLabel
                  color={textColor(theme)}
                  soft={mutedColor(theme)}
                  $hot={hot}
                  $on={events}
                  x={e.at.x}
                  y={e.at.y}
                  textAnchor={e.anchor}
                >
                  {e.label}
                </StyledEdgeLabel>
              )}
            </StyledEdge>
          );
        })}
        {bad && (
          <StyledEdge color={edgeColor("bad")} $kind="bad">
            <path d={bad.d} markerEnd="url(#th-arrow-bad)" />
          </StyledEdge>
        )}
      </StyledReveal>

      {machine.states.map((s) => (
        <StyledNode
          key={s.name}
          accent={theme.palette.primary}
          bg={theme.palette.bg}
          color={textColor(theme)}
          soft={mutedColor(theme)}
          $active={active === s.name}
        >
          <circle cx={s.x} cy={s.y} r={R} />
          <text x={s.x} y={s.action && actions ? s.y - 4 : s.y + 6}>
            {s.name}
          </text>
          {s.action && (
            <StyledAction
              soft={mutedColor(theme)}
              $on={actions}
              x={s.x}
              y={s.y + 20}
            >
              {s.action}
            </StyledAction>
          )}
        </StyledNode>
      ))}
    </StyledDiagram>
  );
};

export default StateDiagram;
