import React, { JSX } from "react";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import ArticleRoundedIcon from "@mui/icons-material/ArticleRounded";
import DataObjectRoundedIcon from "@mui/icons-material/DataObjectRounded";
import TerminalRoundedIcon from "@mui/icons-material/TerminalRounded";
import QuizRoundedIcon from "@mui/icons-material/QuizRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import SlideshowRoundedIcon from "@mui/icons-material/SlideshowRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import { textColor, useTheme } from "Utils";
import { Slide, TheoryUnit } from "Types";
import {
  StyledIndexDivider,
  StyledIndexItem,
  StyledIndexTitle,
  StyledIndexSection,
} from "./TheoryIndex.styles";
import {
  StyledSidebarContainer,
  StyledSidebarEntry,
  StyledSidebarEntryMenu,
} from "../Explorer/Explorer.styles";
import { StyledSidebarEntryContainer } from "../Explorer/file_explorer/FileExplorer.styles";

const ICONS: Record<Slide["type"], JSX.Element> = {
  title: <AutoStoriesRoundedIcon />,
  points: <ArticleRoundedIcon />,
  code: <DataObjectRoundedIcon />,
  challenge: <TerminalRoundedIcon />,
  quiz: <QuizRoundedIcon />,
  finish: <EmojiEventsRoundedIcon />,
  custom: <SlideshowRoundedIcon />,
};

const plainTitle = (slide: Slide, index: number) =>
  typeof slide.title === "string"
    ? slide.title.replace(/\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g, "$1$2$3")
    : (slide.kicker ?? `Slide ${index + 1}`);

// Consecutive slides with the same kicker make a section, a section of a
// single slide is listed as the slide alone
const sections = (unit: TheoryUnit) => {
  const groups: { kicker: string; slides: number[] }[] = [];
  unit.slides.forEach((slide, i) => {
    const kicker = slide.kicker ?? "";
    const last = groups[groups.length - 1];
    if (kicker && last?.kicker === kicker) {
      last.slides.push(i);
    } else {
      groups.push({ kicker, slides: [i] });
    }
  });
  return groups;
};

// Index of a theory unit: its sections and slides, what is done, and the
// code file that Run executes. It shares the frame of the file explorer.
const TheoryIndex = ({
  unit,
  slide,
  done,
  codeName,
  codeOpen,
  onSlide,
  onCode,
}: {
  unit: TheoryUnit;
  // Open slide, none while the code is open
  slide: number;
  done: Record<number, boolean>;
  codeName: string;
  codeOpen: boolean;
  onSlide: (index: number) => void;
  onCode: () => void;
}) => {
  const theme = useTheme();
  const text = textColor(theme);
  const item = {
    $color: text,
    $activeColor: theme.palette.bgLight,
    $accent: theme.palette.primary,
    $roundness: theme.roundness,
  };

  const slideItem = (index: number, depth: number) => (
    <StyledIndexItem
      key={index}
      {...item}
      $depth={depth}
      $active={!codeOpen && index === slide}
      onClick={() => onSlide(index)}
      title={plainTitle(unit.slides[index], index)}
    >
      {done[index] ? (
        <CheckCircleRoundedIcon htmlColor={theme.palette.success} />
      ) : (
        ICONS[unit.slides[index].type]
      )}
      <label>{plainTitle(unit.slides[index], index)}</label>
    </StyledIndexItem>
  );

  return (
    <StyledSidebarContainer>
      <StyledSidebarEntry bgColor={theme.palette.primary}>
        <StyledSidebarEntryMenu bgColor={theme.palette.primary}>
          <StyledIndexTitle color={textColor(theme, theme.palette.primary)}>
            <MenuBookRoundedIcon />
            Index
          </StyledIndexTitle>
        </StyledSidebarEntryMenu>
        <StyledSidebarEntryContainer bgColor={theme.palette.bg}>
          <StyledIndexItem
            {...item}
            $depth={0}
            $active={codeOpen}
            onClick={onCode}
            title={`Open ${codeName} in the editor`}
          >
            <CodeRoundedIcon />
            <label>{codeName}</label>
          </StyledIndexItem>
          <StyledIndexDivider bgColor={theme.palette.bgLight} />
          {sections(unit).map((group) =>
            group.slides.length === 1 ? (
              slideItem(group.slides[0], 0)
            ) : (
              <React.Fragment key={`section-${group.slides[0]}`}>
                <StyledIndexSection color={text}>
                  {group.slides.every((i) => done[i]) && (
                    <CheckCircleRoundedIcon htmlColor={theme.palette.success} />
                  )}
                  {group.kicker}
                </StyledIndexSection>
                {group.slides.map((i) => slideItem(i, 1))}
              </React.Fragment>
            ),
          )}
        </StyledSidebarEntryContainer>
      </StyledSidebarEntry>
    </StyledSidebarContainer>
  );
};

export default TheoryIndex;
