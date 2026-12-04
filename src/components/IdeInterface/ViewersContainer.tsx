/* eslint-disable react/react-in-jsx-scope */
import { JSX, useEffect, useState } from "react";

import { Button, StyledButtonsContainer } from "Components";
import { Layout, ViewersEntry } from "Types";
import { subscribe, unsubscribe, useTheme } from "Utils";
import {
  RoundedPanel,
  StyledPanel,
  StyledSeparator,
  StyledSplashViewers,
  StyledViewerMenu,
  ToggleGroup,
} from "./IdeInterface.styles";

// Panel of the tools shared by the IDE layouts
const ViewersContainer = ({
  viewers,
  splashIcon,
  layout,
}: {
  viewers: ViewersEntry[];
  splashIcon: JSX.Element;
  layout: Layout;
}) => {
  const theme = useTheme();
  const [visibility, setVisibility] = useState<boolean[]>(
    viewers.map((viewer) => viewer.active),
  );

  useEffect(() => {
    subscribe("changeToolGroup", changeToolInGroup);

    return () => {
      unsubscribe("changeToolGroup", () => {});
    };
  }, []);

  useEffect(() => {
    setVisibility(viewers.map((viewer) => viewer.active));
    setTool(getDefaultToggle(viewers));
  }, [viewers]);

  const changeToolInGroup = (e: any) => {
    setTool(e.detail.tool);
  };

  const getDefaultToggle = (viewers: ViewersEntry[]) => {
    let toggleGroup: string | undefined = undefined;
    const groups: string[] = [];

    for (let index = 0; index < viewers.length; index++) {
      const element = viewers[index];
      if (element.group !== undefined) {
        if (groups.includes(element.group)) {
          toggleGroup = element.group;
        } else {
          groups.push(element.group);
        }
      }
    }

    if (toggleGroup === undefined) {
      return undefined;
    }

    for (let index = 0; index < viewers.length; index++) {
      const element = viewers[index];
      if (element.group === toggleGroup) {
        return element.name;
      }
    }
    return undefined;
  };

  const toggleVisibility = (index: number) => {
    viewers[index].activate(!visibility[index]);
    setVisibility(
      visibility.map((state, i) => {
        if (index === i) {
          return !state;
        } else {
          return state;
        }
      }),
    );
  };

  let toggleGroup: string | undefined = undefined;
  const groups: string[] = [];

  for (let index = 0; index < viewers.length; index++) {
    const element = viewers[index];
    if (element.group !== undefined) {
      if (groups.includes(element.group)) {
        toggleGroup = element.group;
      } else {
        groups.push(element.group);
      }
    }
  }

  const toggles = [];

  if (toggleGroup !== undefined) {
    for (let index = 0; index < viewers.length; index++) {
      const element = viewers[index];
      if (element.group === toggleGroup) {
        toggles.push(element.name);
      }
    }
  } else {
    toggles.push(undefined);
  }

  const [tool, setTool] = useState<string | undefined>(toggles[0]);

  useEffect(() => {
    let isVisible = false;
    let newIndex = 0;

    const vis = visibility;

    if (toggleGroup === undefined) {
      return;
    }

    for (let index = 0; index < viewers.length; index++) {
      const element = viewers[index];
      if (element.group === toggleGroup) {
        if (visibility[index]) {
          isVisible = true;
          vis[index] = false;
          viewers[index].activate(false);
        }
        if (element.name === tool) {
          newIndex = index;
        }
      }
    }
    if (isVisible) {
      vis[newIndex] = true;
      viewers[newIndex].activate(true);
      setVisibility(
        visibility.map((state, i) => {
          return vis[i];
        }),
      );
    }
  }, [tool]);

  const Separator = (
    <StyledSeparator
      bg={theme.palette?.primary}
      hover={theme.palette?.secondary}
      orientation="horizontal"
    />
  );

  if (layout === "only-editor") {
    return <></>;
  }

  return (
    <StyledPanel minSize="25%" id="viewers">
      <StyledViewerMenu
        bgColor={theme.palette?.primary}
        style={{ gridArea: "header" }}
      >
        <StyledButtonsContainer>
          {viewers.map((viewer, i) => {
            if (
              toggleGroup === undefined ||
              !(viewer.group === toggleGroup && viewer.name !== tool)
            ) {
              return (
                <Button
                  key={`viewer${i}`}
                  active={visibility[i]}
                  variant="tab"
                  isLabel={false}
                  title={`Toggle ${viewer.name}`}
                  id={`${viewer.name}-toggle`}
                  onClick={() => toggleVisibility(i)}
                >
                  {viewer.icon}
                </Button>
              );
            }
          })}
        </StyledButtonsContainer>
      </StyledViewerMenu>
      <ToggleGroup orientation="vertical" style={{ gridArea: "content" }}>
        {viewers.map((viewer, i) => {
          if (
            toggleGroup === undefined ||
            !(viewer.group === toggleGroup && viewer.name !== tool)
          ) {
            return (
              <>
                <RoundedPanel
                  id={visibility[i] ? viewer.name : `h-${viewer.name}`}
                >
                  {viewer.component}
                </RoundedPanel>
                {visibility[i] && (
                  <>{i !== viewers.length - 1 && <>{Separator}</>}</>
                )}
              </>
            );
          }
        })}
        {visibility.filter(Boolean).length === 0 && (
          <StyledSplashViewers
            bgColor={theme.palette.bg}
            roundness={theme.viewRoundness}
          >
            {splashIcon}
          </StyledSplashViewers>
        )}
      </ToggleGroup>
    </StyledPanel>
  );
};

export default ViewersContainer;
