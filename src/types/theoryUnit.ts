import { ReactNode } from "react";

// Data reported live by the user code through TheoryReporter

export interface Transition {
  seq: number;
  from: string | null;
  to: string;
  t: number;
  context: Record<string, unknown>;
}

export interface Sample {
  t: number;
  v: number;
}

export interface LiveData {
  state: string | null;
  transitions: Transition[];
  values: Record<string, unknown>;
  // Numeric values reported over time, for plots and checks
  history: Record<string, Sample[]>;
}

// State machine drawn by StateDiagram

export interface MachineState {
  name: string;
  x: number;
  y: number;
  action?: string;
}

export interface MachineEdge {
  from: string;
  to: string;
  label?: string;
}

export interface StateMachine {
  initial: string;
  states: MachineState[];
  edges: MachineEdge[];
}

// Challenge checks

export type CheckResult =
  boolean | { ok: boolean; failed?: boolean; detail?: string };

export interface Check {
  label: string;
  test: (live: LiveData) => CheckResult;
}

export interface Question {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

// Run and Reset of the application, driven from the slides

export interface Runner {
  // The code can be run, a world is loaded
  ready: boolean;
  running: boolean;
  run: () => void;
  reset: () => void;
}

// Slides

export interface SlideContext {
  step: number;
  live: LiveData;
}

export type Visual = ReactNode | ((ctx: SlideContext) => ReactNode);

interface SlideBase {
  kicker?: string;
  title: ReactNode;
  // World of the unit loaded with this slide and the ones after it. Opening
  // the slide switches to it, the time the world takes to start included.
  // Slides before the first world use the default world of the unit
  world?: string;
}

export interface TitleSlide extends SlideBase {
  type: "title";
  subtitle?: ReactNode;
  tags?: string[];
  visual?: Visual;
}

export interface PointsSlide extends SlideBase {
  type: "points";
  intro?: ReactNode;
  code?: string;
  points: { term?: string; text: ReactNode }[];
  reveal?: boolean;
  // Key idea shown below the points once they are all on screen
  takeaway?: ReactNode;
  // Steps of the slide when the visual has more steps than the points
  steps?: number;
  visual?: Visual;
}

export interface CodeSlide extends SlideBase {
  type: "code";
  code: string;
  steps: { lines: number[]; text: ReactNode; state?: string }[];
  machine?: StateMachine;
  visual?: Visual;
}

export interface ChallengeSlide extends SlideBase {
  type: "challenge";
  intro: ReactNode;
  template: string;
  hints?: string[];
  checks: Check[];
  machine?: StateMachine;
  visual?: Visual;
  success?: ReactNode;
}

export interface QuizSlide extends SlideBase {
  type: "quiz";
  questions: Question[];
  passScore?: number;
}

export interface CustomSlide extends SlideBase {
  type: "custom";
  steps?: number;
  render: (ctx: SlideContext) => ReactNode;
}

export interface FinishSlide extends SlideBase {
  type: "finish";
  text?: ReactNode;
  // YouTube id of a video of the full exercise
  video?: string;
  // Exercise to continue with, opened in the same academy
  exercise?: { id: string; name: string };
}

export type Slide =
  | FinishSlide
  | TitleSlide
  | PointsSlide
  | CodeSlide
  | ChallengeSlide
  | QuizSlide
  | CustomSlide;

// What the student did in the unit, for the finish slide
export interface UnitSummary {
  seen: number;
  total: number;
  challenges: { title: ReactNode; passed: boolean }[];
  quiz: { score: number; total: number } | null;
}

export interface TheoryUnit {
  id: string;
  slides: Slide[];
}
