import React, { CSSProperties, ReactNode } from "react";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import { useDeckColors } from "./colors";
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
  StyledMeter,
  StyledMuted,
  StyledRow,
  StyledSim,
  StyledSimBar,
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

export const TheoryAccent = ({ children }: Children) => (
  <StyledAccent $c={useDeckColors()}>{children}</StyledAccent>
);

export const TheoryMuted = ({
  size,
  children,
}: Children & { size?: number }) => (
  <StyledMuted $c={useDeckColors()} $size={size}>
    {children}
  </StyledMuted>
);

export const TheoryCard = ({ children }: Children) => (
  <StyledCard $c={useDeckColors()}>{children}</StyledCard>
);

export const TheoryButton = ({
  variant = "default",
  children,
  ...props
}: Children & {
  variant?: ButtonVariant;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <StyledButton $c={useDeckColors()} $variant={variant} {...props}>
    {children}
  </StyledButton>
);

// Box of an interactive simulation with its bar of controls below. Both take
// a className so units can extend them with styled()
export const TheorySim = React.forwardRef<
  HTMLDivElement,
  Children & { height?: CSSProperties["height"]; className?: string }
>(({ height, className, children }, ref) => (
  <StyledSim
    ref={ref}
    className={className}
    $c={useDeckColors()}
    style={{ height }}
  >
    {children}
  </StyledSim>
));
TheorySim.displayName = "TheorySim";

export const TheorySimBar = ({
  className,
  children,
}: Children & { className?: string }) => (
  <StyledSimBar className={className} $c={useDeckColors()}>
    {children}
  </StyledSimBar>
);

// Thin progress bar, value from 0 to 1
export const TheoryMeter = ({ value }: { value: number }) => (
  <StyledMeter $c={useDeckColors()} $value={value} />
);

// State of a check with the icon set of the IDE
export const Mark = ({ state }: { state: CheckState }) => (
  <StyledMark $c={useDeckColors()} $state={state}>
    {state === "ok" ? (
      <CheckRoundedIcon />
    ) : state === "bad" ? (
      <CloseRoundedIcon />
    ) : (
      <RadioButtonUncheckedRoundedIcon />
    )}
  </StyledMark>
);

export const checkState = (ok: boolean, failed?: boolean): CheckState =>
  ok ? "ok" : failed ? "bad" : "pending";
