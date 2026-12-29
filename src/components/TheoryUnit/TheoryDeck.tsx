import React, { useEffect, useRef, useState } from "react";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { contrastSelector, textColor, useTheme } from "Utils";
import { Layout, LiveData, TheoryUnit, UnitSummary } from "Types";
import { MenuButton, MenuButtonStroke } from "../Button";
import { StyledButtonsContainer } from "../ButtonsContainer";
import {
  StyledEditorMenu,
  StyledSplashEditor,
} from "../FileEditor/FileEditor.styles";
import SlideView, { slideSteps } from "./SlideView";
import { UnitProgress, codesKey, loadStored, store } from "./progress";
import {
  StyledCounter,
  StyledDeck,
  StyledKicker,
  StyledNext,
  StyledNextBar,
  StyledNextText,
  StyledSlide,
  StyledStage,
  StyledStageWrap,
} from "./TheoryDeck.styles";

// Slides of a theory unit with their own menu bar. Challenges edit the code
// that Run executes, given by `code` and changed with `onCodeChange`.
const TheoryDeck = ({
  unit,
  progress,
  updateProgress,
  code,
  onCodeChange,
  onOpenCode,
  live,
  openExercise,
  layout = "both",
}: {
  unit: TheoryUnit;
  progress: UnitProgress;
  updateProgress: (change: Partial<UnitProgress>) => void;
  code: string;
  onCodeChange: (code: string) => void;
  // Shows the code in the standard editor
  onOpenCode: () => void;
  live: LiveData;
  // Opens the exercise offered at the end of the unit
  openExercise?: (id: string) => void;
  layout?: Layout;
}) => {
  const theme = useTheme();
  const iconColor = contrastSelector(
    theme.palette.text,
    theme.palette.darkText,
    theme.palette.primary,
  );
  const { slide, step, done, scores, seen } = progress;

  // Entering from the right or from the left depends on the last slide
  const lastSlide = useRef(slide);
  const back = slide < lastSlide.current;
  useEffect(() => {
    lastSlide.current = slide;
    if (!seen[slide]) {
      updateProgress({});
    }
  }, [slide]);

  // Each challenge keeps its own code. The code file holds the one of the
  // challenge opened last, maybe changed in the standard editor since then
  const [codes, setCodes] = useState<Record<number, string>>(() => {
    const stored = loadStored(codesKey(unit)) as Record<number, string>;
    const initial: Record<number, string> = {};
    unit.slides.forEach((s, i) => {
      if (s.type === "challenge") {
        initial[i] = stored[i] ?? s.template;
      }
    });
    if (progress.active >= 0 && code.trim()) {
      initial[progress.active] = code;
    }
    store(codesKey(unit), initial);
    return initial;
  });

  // Opening a challenge makes its code the one that Run executes
  useEffect(() => {
    if (unit.slides[slide].type === "challenge") {
      if (progress.active !== slide) {
        updateProgress({ active: slide });
      }
      if (codes[slide] !== code) {
        onCodeChange(codes[slide]);
      }
    }
  }, [slide]);

  const changeCode = (value: string) => {
    const next = { ...codes, [slide]: value };
    setCodes(next);
    store(codesKey(unit), next);
    onCodeChange(value);
  };

  const markDone = (index: number) => {
    if (!done[index]) {
      updateProgress({ done: { ...done, [index]: true } });
    }
  };

  const current = unit.slides[slide];
  const steps = slideSteps(current);
  const graded = current.type === "challenge" || current.type === "quiz";
  const atStart = slide === 0 && step === 0;
  const atEnd = slide === unit.slides.length - 1 && step === steps - 1;

  const next = () => {
    if (step < steps - 1) {
      updateProgress({ step: step + 1 });
    } else if (slide < unit.slides.length - 1) {
      updateProgress({
        slide: slide + 1,
        step: 0,
        done: graded || done[slide] ? done : { ...done, [slide]: true },
      });
    }
  };

  const previous = () => {
    if (step > 0) {
      updateProgress({ step: step - 1 });
    } else if (slide > 0) {
      updateProgress({
        slide: slide - 1,
        step: slideSteps(unit.slides[slide - 1]) - 1,
      });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      (e.target as HTMLElement).isContentEditable
    ) {
      return;
    }
    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      previous();
    }
  };

  const quizIndex = unit.slides.findIndex((s) => s.type === "quiz");
  const quiz = unit.slides[quizIndex];
  const summary: UnitSummary = {
    seen: Object.keys(seen).length,
    total: unit.slides.length,
    challenges: unit.slides.flatMap((s, i) =>
      s.type === "challenge" ? [{ title: s.title, passed: !!done[i] }] : [],
    ),
    quiz:
      quiz?.type === "quiz"
        ? { score: scores[quizIndex] ?? 0, total: quiz.questions.length }
        : null,
  };

  // Slides with a visual alternate its side
  const withVisual = unit.slides
    .slice(0, slide)
    .filter((s) => s.type === "points" && s.visual).length;

  const following = unit.slides[slide + 1];
  const nextLabel =
    step < steps - 1
      ? "Continue"
      : current.type === "title"
        ? "Start"
        : typeof following?.title === "string"
          ? following.title
          : "Next";

  return (
    <>
      <StyledEditorMenu
        bgColor={theme.palette.primary}
        style={{ gridArea: "header" }}
      >
        <StyledButtonsContainer color={theme.palette.secondary}>
          <MenuButtonStroke
            id="theory-previous-button"
            title="Previous"
            onClick={() => !atStart && previous()}
          >
            <ArrowBackRoundedIcon htmlColor={iconColor} />
          </MenuButtonStroke>
          <StyledCounter $color={iconColor}>
            {slide + 1} / {unit.slides.length}
          </StyledCounter>
          <MenuButton
            id="theory-next-button"
            title="Next"
            onClick={() => !atEnd && next()}
          >
            <ArrowForwardRoundedIcon htmlColor={iconColor} />
          </MenuButton>
        </StyledButtonsContainer>
      </StyledEditorMenu>
      <StyledSplashEditor
        bgColor={theme.palette.bg}
        roundness={theme.viewRoundness}
        layout={layout}
        style={{ gridArea: "content" }}
      >
        <StyledDeck
          bg={theme.palette.bg}
          color={textColor(theme)}
          tabIndex={0}
          onKeyDown={onKeyDown}
        >
          <StyledStageWrap>
            <StyledStage>
              <StyledSlide
                key={slide}
                accent={theme.palette.primary}
                altBg={theme.palette.bgLight}
                $back={back}
                $hero={current.type === "title"}
              >
                {current.kicker && current.type === "title" && (
                  <StyledKicker accent={theme.palette.primary}>
                    {current.kicker}
                  </StyledKicker>
                )}
                <SlideView
                  slide={current}
                  ctx={{ step, live }}
                  code={codes[slide] ?? null}
                  onCodeChange={changeCode}
                  onEdit={onOpenCode}
                  onPassed={() => markDone(slide)}
                  onScore={(score) =>
                    updateProgress({ scores: { ...scores, [slide]: score } })
                  }
                  summary={summary}
                  openExercise={openExercise}
                  flip={withVisual % 2 === 1}
                />
              </StyledSlide>
              {!atEnd && (
                <StyledNextBar key={`${slide}-${step}`}>
                  <StyledNext
                    accent={theme.palette.primary}
                    accentText={textColor(theme, theme.palette.primary)}
                    hover={theme.palette.secondary}
                    roundness={theme.roundness}
                    onClick={next}
                  >
                    <StyledNextText>
                      {step >= steps - 1 && current.type !== "title" && (
                        <small>Next</small>
                      )}
                      <span>{nextLabel}</span>
                    </StyledNextText>
                    <ArrowForwardRoundedIcon />
                  </StyledNext>
                </StyledNextBar>
              )}
            </StyledStage>
          </StyledStageWrap>
        </StyledDeck>
      </StyledSplashEditor>
    </>
  );
};

export default TheoryDeck;
