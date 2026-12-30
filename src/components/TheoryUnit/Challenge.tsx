import React, { useEffect, useState } from "react";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import PauseRoundedIcon from "@mui/icons-material/PauseRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import RestorePageRoundedIcon from "@mui/icons-material/RestorePageRounded";
import LightbulbRoundedIcon from "@mui/icons-material/LightbulbRounded";
import { ChallengeSlide, LiveData } from "Types";
import { useRunner } from "./execution";
import CodeEditor from "./CodeEditor";
import StateDiagram from "./StateDiagram";
import { renderVisual } from "./renderVisual";
import { rich } from "./rich";
import { isAllowed, runCheck } from "./checks";
import { lineColor, mutedColor, textColor, useTheme } from "Utils";
import {
  Mark,
  TheoryButton,
  TheoryColumn,
  TheoryRow,
  checkState,
} from "./Layout";
import {
  StyledCard,
  StyledCheck,
  StyledChecks,
  StyledFill,
  StyledMuted,
} from "./Layout.styles";
import { StyledEditor } from "./Code.styles";
import {
  StyledBanner,
  StyledToolbar,
  StyledToolbarEnd,
} from "./Challenge.styles";

const Challenge = ({
  slide,
  live,
  code,
  onCodeChange,
  onEdit,
  onPass,
}: {
  slide: ChallengeSlide;
  live: LiveData;
  code: string | null;
  onCodeChange: (code: string) => void;
  // Opens the code in the standard editor
  onEdit: () => void;
  onPass: () => void;
}) => {
  const theme = useTheme();
  const [hints, setHints] = useState(0);
  const runner = useRunner();
  const { ready, running } = runner;
  const allHints = slide.hints ?? [];

  const results = slide.checks.map((check) => ({
    label: check.label,
    ...runCheck(check, live),
  }));
  const passed = results.length > 0 && results.every((r) => r.ok);

  useEffect(() => {
    if (passed) {
      onPass();
    }
  }, [passed]);

  const last = live.transitions[live.transitions.length - 1];
  const machine = slide.machine;
  const illegal = machine
    ? [...live.transitions].reverse().find((t) => !isAllowed(machine, t))
    : undefined;

  return (
    <TheoryRow>
      <TheoryColumn flex={1.45}>
        <StyledToolbar>
          <TheoryButton
            variant="primary"
            disabled={!ready}
            title={ready ? "" : "Connect and load a world first"}
            onClick={runner.run}
          >
            {running ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
            {running ? "Pause" : "Run"}
          </TheoryButton>
          <TheoryButton
            disabled={!ready}
            title="Stop the code and reset the robot"
            onClick={runner.reset}
          >
            <ReplayRoundedIcon />
            Reset
          </TheoryButton>
          {/* Secondary actions are icons with a tooltip, as in the IDE menus */}
          <StyledToolbarEnd>
            <TheoryButton
              variant="icon"
              title="Open academy.py in the standard editor"
              aria-label="Open in editor"
              onClick={onEdit}
            >
              <EditRoundedIcon />
            </TheoryButton>
            <TheoryButton
              variant="icon"
              title="Restore the template"
              aria-label="Restore template"
              onClick={() => onCodeChange(slide.template)}
            >
              <RestorePageRoundedIcon />
            </TheoryButton>
            {allHints.length > 0 && (
              <TheoryButton
                variant="icon"
                title={`Show hint ${Math.min(hints + 1, allHints.length)} of ${allHints.length}`}
                aria-label="Hint"
                disabled={hints >= allHints.length}
                onClick={() => setHints(hints + 1)}
              >
                <LightbulbRoundedIcon />
                <small>
                  {hints}/{allHints.length}
                </small>
              </TheoryButton>
            )}
          </StyledToolbarEnd>
        </StyledToolbar>
        {code === null ? (
          <StyledEditor
            accent={theme.palette.primary}
            border={lineColor(theme)}
            roundness={theme.roundness}
          />
        ) : (
          <CodeEditor value={code} onChange={onCodeChange} />
        )}
        <StyledMuted soft={mutedColor(theme)}>
          Click a ___ or press Tab to fill the next one · saved as academy.py
        </StyledMuted>
        {hints > 0 && (
          <StyledCard accent={theme.palette.primary}>
            <StyledMuted as="div" soft={mutedColor(theme)}>
              {allHints.slice(0, hints).map((h) => (
                <div key={h}>{rich(h)}</div>
              ))}
            </StyledMuted>
          </StyledCard>
        )}
      </TheoryColumn>

      <TheoryColumn flex={0.8}>
        <StyledMuted soft={mutedColor(theme)}>{rich(slide.intro)}</StyledMuted>
        {machine && (
          <StyledFill>
            <StateDiagram
              machine={machine}
              active={live.state}
              hotEdge={last ? `${last.from}>${last.to}` : null}
              badEdge={illegal}
            />
          </StyledFill>
        )}
        {slide.visual && (
          <StyledFill>
            {renderVisual(slide.visual, { step: 0, live })}
          </StyledFill>
        )}
        <StyledChecks>
          {results.map((r) => (
            <StyledCheck
              key={r.label}
              color={textColor(theme)}
              soft={mutedColor(theme)}
              $state={checkState(r.ok, r.failed)}
            >
              <Mark state={checkState(r.ok, r.failed)} />
              <span>
                {r.label}
                {r.detail ? ` (${r.detail})` : ""}
              </span>
            </StyledCheck>
          ))}
        </StyledChecks>
        {passed && (
          <StyledBanner active={theme.palette.success}>
            {rich(slide.success ?? "Challenge completed.")}
          </StyledBanner>
        )}
      </TheoryColumn>
    </TheoryRow>
  );
};

export default Challenge;
