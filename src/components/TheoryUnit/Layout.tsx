import React, { CSSProperties, ReactNode } from "react";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import { lineColor, mutedColor, textColor, useTheme } from "Utils";
import {
  ButtonVariant,
  CheckState,
  StyledAccent,
  StyledButton,
  StyledCard,
  StyledColumn,
  StyledFill,
  StyledFragment,
  StyledMark,
  StyledMuted,
  StyledRow,
} from "./Layout.styles";

// Building blocks of a slide, for the units that draw their own content

interface Children {
  children?: ReactNode;
}

export const TheoryRow = ({
  flip,
  align,
  children,
}: Children & { flip?: boolean; align?: CSSProperties["alignItems"] }) => (
  <StyledRow $flip={flip} $align={align}>
    {children}
  </StyledRow>
);

export const TheoryColumn = ({
  flex,
  children,
}: Children & { flex?: number }) => (
  <StyledColumn $flex={flex}>{children}</StyledColumn>
);

export const TheoryFill = ({ children }: Children) => (
  <StyledFill>{children}</StyledFill>
);

// Content that appears when the slide reaches its step
export const TheoryFragment = ({
  on,
  children,
}: Children & { on: boolean }) => (
  <StyledFragment $on={on}>{children}</StyledFragment>
);

export const TheoryAccent = ({ children }: Children) => {
  const theme = useTheme();
  return <StyledAccent accent={theme.palette.primary}>{children}</StyledAccent>;
};

export const TheoryMuted = ({
  size,
  children,
}: Children & { size?: number }) => {
  const theme = useTheme();
  return (
    <StyledMuted soft={mutedColor(theme)} $size={size}>
      {children}
    </StyledMuted>
  );
};

export const TheoryCard = ({ children }: Children) => {
  const theme = useTheme();
  return <StyledCard accent={theme.palette.primary}>{children}</StyledCard>;
};

export const TheoryButton = ({
  variant = "default",
  children,
  ...props
}: Children & {
  variant?: ButtonVariant;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const theme = useTheme();
  return (
    <StyledButton
      accent={theme.palette.primary}
      accentText={textColor(theme, theme.palette.primary)}
      altBg={theme.palette.bgLight}
      border={lineColor(theme)}
      color={textColor(theme)}
      hover={theme.palette.secondary}
      roundness={theme.roundness}
      soft={mutedColor(theme)}
      $variant={variant}
      {...props}
    >
      {children}
    </StyledButton>
  );
};

// State of a check with the icon set of the IDE
export const Mark = ({ state }: { state: CheckState }) => {
  const theme = useTheme();
  return (
    <StyledMark
      active={theme.palette.success}
      err={theme.palette.error}
      soft={mutedColor(theme)}
      $state={state}
    >
      {state === "ok" ? (
        <CheckRoundedIcon />
      ) : state === "bad" ? (
        <CloseRoundedIcon />
      ) : (
        <RadioButtonUncheckedRoundedIcon />
      )}
    </StyledMark>
  );
};

export const checkState = (ok: boolean, failed?: boolean): CheckState =>
  ok ? "ok" : failed ? "bad" : "pending";
