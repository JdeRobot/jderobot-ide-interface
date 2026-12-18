import React from "react";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import YoutubeVideo from "../Theory/YoutubeVideo";
import { FinishSlide, UnitSummary } from "Types";
import { rich } from "./rich";
import { DeckColors, useDeckColors } from "./colors";
import { Mark, TheoryButton, TheoryColumn, checkState } from "./Layout";
import { StyledCheck, StyledChecks, StyledMuted } from "./Layout.styles";
import {
  StyledFinish,
  StyledRing,
  StyledRingFill,
  StyledRingLabel,
  StyledRingTrack,
  StyledScoreRow,
  StyledVideo,
} from "./Finish.styles";

// Ring that fills with the share of the unit completed
const Ring = ({
  value,
  label,
  c,
}: {
  value: number;
  label: string;
  c: DeckColors;
}) => {
  const r = 42;
  const length = 2 * Math.PI * r;
  return (
    <StyledRing viewBox="0 0 100 100">
      <StyledRingTrack $c={c} cx="50" cy="50" r={r} />
      <StyledRingFill
        $c={c}
        cx="50"
        cy="50"
        r={r}
        strokeDasharray={length}
        strokeDashoffset={length * (1 - value)}
      />
      <StyledRingLabel $c={c} x="50" y="56">
        {label}
      </StyledRingLabel>
    </StyledRing>
  );
};

const Finish = ({
  slide,
  summary,
  openExercise,
}: {
  slide: FinishSlide;
  summary: UnitSummary;
  openExercise?: (id: string) => void;
}) => {
  const c = useDeckColors();
  const passed = summary.challenges.filter((ch) => ch.passed).length;
  const parts = [
    summary.seen / summary.total,
    summary.challenges.length ? passed / summary.challenges.length : 1,
    summary.quiz ? summary.quiz.score / summary.quiz.total : 0,
  ];
  const overall = parts.reduce((a, b) => a + b, 0) / parts.length;
  const allSeen = summary.seen === summary.total;
  const quizOk =
    !!summary.quiz && summary.quiz.score >= summary.quiz.total * 0.75;

  return (
    <StyledFinish>
      <TheoryColumn>
        {slide.text && (
          <StyledMuted $c={c} $size={1.1}>
            {rich(slide.text)}
          </StyledMuted>
        )}
        <StyledScoreRow>
          <Ring value={overall} label={`${Math.round(overall * 100)}%`} c={c} />
          <StyledChecks $size={0.95}>
            <StyledCheck $c={c} $state={checkState(allSeen)}>
              <Mark state={checkState(allSeen)} />
              Slides seen {summary.seen} / {summary.total}
            </StyledCheck>
            {summary.challenges.map((ch, i) => (
              <StyledCheck key={i} $c={c} $state={checkState(ch.passed)}>
                <Mark state={checkState(ch.passed)} />
                <span>
                  Challenge <b>{rich(ch.title)}</b>
                </span>
              </StyledCheck>
            ))}
            {summary.quiz && (
              <StyledCheck $c={c} $state={checkState(quizOk)}>
                <Mark state={checkState(quizOk)} />
                Quiz {summary.quiz.score} / {summary.quiz.total}
              </StyledCheck>
            )}
          </StyledChecks>
        </StyledScoreRow>
        {slide.exercise && openExercise && (
          <div>
            <TheoryButton
              variant="cta"
              onClick={() => openExercise(slide.exercise!.id)}
            >
              Open {slide.exercise.name}
              <ArrowForwardRoundedIcon />
            </TheoryButton>
          </div>
        )}
      </TheoryColumn>
      {slide.video && (
        <StyledVideo $c={c}>
          <YoutubeVideo id={slide.video} title="" />
        </StyledVideo>
      )}
    </StyledFinish>
  );
};

export default Finish;
