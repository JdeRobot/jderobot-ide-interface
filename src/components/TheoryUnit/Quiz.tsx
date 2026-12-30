import React, { useState } from "react";
import { Question } from "Types";
import { rich } from "./rich";
import { lineColor, mutedColor, textColor, tint, useTheme } from "Utils";
import { TheoryButton } from "./Layout";
import {
  StyledLetter,
  StyledOption,
  StyledOptions,
  StyledQuestion,
  StyledQuiz,
  StyledQuizHeader,
  StyledScore,
  StyledScoreDot,
  StyledTag,
  StyledWhy,
} from "./Quiz.styles";

type Answer = "right" | "wrong" | null;

const Quiz = ({
  questions,
  onFinish,
}: {
  questions: Question[];
  onFinish?: (score: number) => void;
}) => {
  const theme = useTheme();
  const [current, setCurrent] = useState(0);
  const [picked, setPicked] = useState<(number | null)[]>(
    questions.map(() => null),
  );

  const q = questions[current];
  const chosen = picked[current];
  const answered = picked.filter((p) => p !== null).length;
  const score = picked.filter((p, i) => p === questions[i].answer).length;
  const finished = answered === questions.length;

  const choose = (i: number) => {
    if (chosen !== null) {
      return;
    }
    const next = [...picked];
    next[current] = i;
    setPicked(next);
    if (next.every((p) => p !== null)) {
      onFinish?.(next.filter((p, k) => p === questions[k].answer).length);
    }
  };

  const answerOf = (i: number): Answer =>
    picked[i] === null
      ? null
      : picked[i] === questions[i].answer
        ? "right"
        : "wrong";

  const optionAnswer = (i: number): Answer =>
    chosen !== null && i === q.answer ? "right" : chosen === i ? "wrong" : null;

  const answerColor = (answer: Answer) =>
    answer === "right"
      ? theme.palette.success
      : answer === "wrong"
        ? theme.palette.error
        : undefined;

  return (
    <StyledQuiz>
      <StyledQuizHeader>
        <StyledScore>
          {questions.map((_, i) => (
            <StyledScoreDot
              key={i}
              accent={theme.palette.primary}
              border={lineColor(theme)}
              color={answerColor(answerOf(i))}
              $current={i === current}
              onClick={() => setCurrent(i)}
            />
          ))}
        </StyledScore>
        <StyledTag active={theme.palette.success} soft={mutedColor(theme)}>
          Question {current + 1} / {questions.length}
        </StyledTag>
        {finished && (
          <StyledTag
            active={theme.palette.success}
            soft={mutedColor(theme)}
            $ok
          >
            Score {score} / {questions.length}
          </StyledTag>
        )}
      </StyledQuizHeader>

      <StyledQuestion>{rich(q.q)}</StyledQuestion>

      <StyledOptions>
        {q.options.map((o, i) => {
          const result = answerColor(optionAnswer(i));
          const letter = result ?? theme.palette.secondary;
          return (
            <StyledOption
              key={i}
              accent={theme.palette.primary}
              bg={
                result
                  ? tint(result, 12, theme.palette.bgLight)
                  : theme.palette.bgLight
              }
              border={result ?? lineColor(theme)}
              color={textColor(theme)}
              roundness={theme.roundness}
              disabled={chosen !== null}
              onClick={() => choose(i)}
            >
              <StyledLetter
                bg={letter}
                color={textColor(theme, letter)}
                roundness={theme.roundness}
              >
                {String.fromCharCode(65 + i)}
              </StyledLetter>
              <span>{rich(o)}</span>
            </StyledOption>
          );
        })}
      </StyledOptions>

      {chosen !== null && (
        <StyledWhy accent={theme.palette.primary} soft={mutedColor(theme)}>
          {rich(q.why)}
        </StyledWhy>
      )}

      {chosen !== null && current < questions.length - 1 && (
        <div>
          <TheoryButton
            variant="primary"
            onClick={() => setCurrent(current + 1)}
          >
            Next question
          </TheoryButton>
        </div>
      )}
    </StyledQuiz>
  );
};

export default Quiz;
