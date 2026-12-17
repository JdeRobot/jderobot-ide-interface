import React, { useState } from "react";
import { Question } from "Types";
import { rich } from "./rich";
import { useDeckColors } from "./colors";
import { TheoryButton } from "./Layout";
import {
  Answer,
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

const Quiz = ({
  questions,
  onFinish,
}: {
  questions: Question[];
  onFinish?: (score: number) => void;
}) => {
  const c = useDeckColors();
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

  return (
    <StyledQuiz>
      <StyledQuizHeader>
        <StyledScore>
          {questions.map((_, i) => (
            <StyledScoreDot
              key={i}
              $c={c}
              $answer={answerOf(i)}
              $current={i === current}
              onClick={() => setCurrent(i)}
            />
          ))}
        </StyledScore>
        <StyledTag $c={c}>
          Question {current + 1} / {questions.length}
        </StyledTag>
        {finished && (
          <StyledTag $c={c} $ok>
            Score {score} / {questions.length}
          </StyledTag>
        )}
      </StyledQuizHeader>

      <StyledQuestion>{rich(q.q)}</StyledQuestion>

      <StyledOptions>
        {q.options.map((o, i) => (
          <StyledOption
            key={i}
            $c={c}
            $answer={optionAnswer(i)}
            disabled={chosen !== null}
            onClick={() => choose(i)}
          >
            <StyledLetter $c={c} $answer={optionAnswer(i)}>
              {String.fromCharCode(65 + i)}
            </StyledLetter>
            <span>{rich(o)}</span>
          </StyledOption>
        ))}
      </StyledOptions>

      {chosen !== null && <StyledWhy $c={c}>{rich(q.why)}</StyledWhy>}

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
