import React from "react";
import HighlightedSection from "../Theory/HighlightedSection";
import { Slide, SlideContext, UnitSummary } from "Types";
import Challenge from "./Challenge";
import CodeBlock from "./CodeBlock";
import Finish from "./Finish";
import Quiz from "./Quiz";
import StateDiagram from "./StateDiagram";
import { rich } from "./rich";
import { renderVisual } from "./renderVisual";
import { mutedColor, textColor, useTheme } from "Utils";
import { TheoryColumn, TheoryRow } from "./Layout";
import {
  StyledCard,
  StyledFill,
  StyledFragment,
  StyledMuted,
  StyledVisual,
} from "./Layout.styles";
import {
  StyledHeroText,
  StyledHeroVisual,
  StyledPoint,
  StyledPointNumber,
  StyledPoints,
  StyledPointsRow,
  StyledTakeaway,
} from "./TheoryDeck.styles";

export const slideSteps = (slide: Slide) => {
  switch (slide.type) {
    case "points":
      return slide.steps ?? (slide.reveal ? slide.points.length : 1);
    case "code":
      return slide.steps.length;
    case "custom":
      return slide.steps ?? 1;
    default:
      return 1;
  }
};

const SlideView = ({
  slide,
  ctx,
  code,
  onCodeChange,
  onEdit,
  onPassed,
  onScore,
  summary,
  openExercise,
  flip,
}: {
  slide: Slide;
  ctx: SlideContext;
  code: string | null;
  onCodeChange: (code: string) => void;
  onEdit: () => void;
  onPassed: () => void;
  onScore: (score: number) => void;
  summary: UnitSummary;
  openExercise?: (id: string) => void;
  // Put the visual on the left so consecutive slides do not look the same
  flip: boolean;
}) => {
  const theme = useTheme();

  switch (slide.type) {
    case "title":
      return (
        <>
          <StyledHeroText>
            <h1>{rich(slide.title)}</h1>
            {slide.subtitle && (
              <StyledMuted soft={mutedColor(theme)} $size={1.1}>
                {rich(slide.subtitle)}
              </StyledMuted>
            )}
            {slide.tags && (
              <StyledMuted soft={mutedColor(theme)}>
                {slide.tags.join(" · ")}
              </StyledMuted>
            )}
          </StyledHeroText>
          {slide.visual && (
            <StyledHeroVisual>
              {renderVisual(slide.visual, ctx)}
            </StyledHeroVisual>
          )}
        </>
      );

    case "points": {
      const shown = slide.reveal ? ctx.step : slide.points.length - 1;
      const all = shown >= slide.points.length - 1;
      const reveal = !!slide.reveal;
      return (
        <>
          <h2>{rich(slide.title)}</h2>
          <StyledPointsRow $flip={flip && !!slide.visual}>
            <TheoryColumn>
              {slide.intro && <p>{rich(slide.intro)}</p>}
              {slide.code && <CodeBlock code={slide.code} />}
              <StyledPoints>
                {slide.points.map((p, i) => {
                  const now = reveal && i === shown;
                  return (
                    <StyledPoint
                      key={i}
                      accent={theme.palette.primary}
                      color={textColor(theme)}
                      roundness={theme.roundness}
                      $on={i <= shown}
                      $now={now}
                      $reveal={reveal}
                      $delay={i * 0.08}
                    >
                      <StyledPointNumber
                        accent={theme.palette.primary}
                        accentText={textColor(theme, theme.palette.primary)}
                        altBg={theme.palette.bgLight}
                        roundness={theme.roundness}
                        soft={mutedColor(theme)}
                        $lit={now || !reveal}
                      >
                        {i + 1}
                      </StyledPointNumber>
                      <div>
                        {p.term && <b>{p.term}</b>}
                        <span>{rich(p.text)}</span>
                      </div>
                    </StyledPoint>
                  );
                })}
              </StyledPoints>
              {slide.takeaway && (
                <StyledTakeaway $on={all}>
                  <HighlightedSection>
                    {rich(slide.takeaway)}
                  </HighlightedSection>
                </StyledTakeaway>
              )}
            </TheoryColumn>
            {slide.visual && (
              <StyledVisual>{renderVisual(slide.visual, ctx)}</StyledVisual>
            )}
          </StyledPointsRow>
        </>
      );
    }

    case "code": {
      const step = slide.steps[Math.min(ctx.step, slide.steps.length - 1)];
      return (
        <>
          <h2>{rich(slide.title)}</h2>
          <TheoryRow>
            <TheoryColumn flex={1.8}>
              <CodeBlock
                code={slide.code}
                highlightLines={step.lines}
                style={{ flex: 1 }}
              />
            </TheoryColumn>
            <TheoryColumn flex={0.8}>
              {slide.machine && (
                <StyledFill>
                  <StateDiagram machine={slide.machine} active={step.state} />
                </StyledFill>
              )}
              {slide.visual && (
                <StyledFill>{renderVisual(slide.visual, ctx)}</StyledFill>
              )}
              <StyledCard accent={theme.palette.primary} key={ctx.step}>
                <StyledFragment as="p" $on>
                  {rich(step.text)}
                </StyledFragment>
              </StyledCard>
            </TheoryColumn>
          </TheoryRow>
        </>
      );
    }

    case "challenge":
      return (
        <>
          <h2>{rich(slide.title)}</h2>
          <Challenge
            slide={slide}
            live={ctx.live}
            code={code}
            onCodeChange={onCodeChange}
            onEdit={onEdit}
            onPass={onPassed}
          />
        </>
      );

    case "quiz":
      return (
        <>
          <h2>{rich(slide.title)}</h2>
          <Quiz
            questions={slide.questions}
            onFinish={(score) => {
              onScore(score);
              const needed =
                slide.passScore ?? Math.ceil(slide.questions.length * 0.75);
              if (score >= needed) {
                onPassed();
              }
            }}
          />
        </>
      );

    case "finish":
      return (
        <>
          <h2>{rich(slide.title)}</h2>
          <Finish slide={slide} summary={summary} openExercise={openExercise} />
        </>
      );

    case "custom":
      return (
        <>
          <h2>{rich(slide.title)}</h2>
          {slide.render(ctx)}
        </>
      );
  }
};

export default SlideView;
