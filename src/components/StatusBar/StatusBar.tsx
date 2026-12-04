/* eslint-disable react/react-in-jsx-scope */
import { CommsManager, states } from "jderobot-commsmanager";
import { useEffect, useState } from "react";
import { StatusBarComponents } from "Types";
import {
  contrastSelector,
  subscribe,
  unsubscribe,
  useIDE,
  useTheme
} from "Utils";
import {
  DummySpacer,
  StyledStatusBarContainer,
  StyledStatusBarEntry,
} from "./StatusBar.style";

const StatusBar = ({
  commsManager,
  extraComponents,
}: {
  commsManager: CommsManager | null;
  extraComponents: StatusBarComponents;
}) => {
  const theme = useTheme();
  const IDE = useIDE()
  const [dockerData, setDockerData] = useState<any>(
    commsManager?.getHostData(),
  );
  const [state, setState] = useState<string | undefined>(
    commsManager?.getState(),
  );

  const statusText = contrastSelector(
    theme.palette.text,
    theme.palette.darkText,
    theme.palette.primary,
  );

  const connectWithRetry = async () => {
    const data = commsManager?.getHostData();
    if (data) {
      setDockerData(data);
      return;
    }
    setTimeout(connectWithRetry, 1000);
  };

  if (dockerData === undefined) {
    connectWithRetry();
  }

  const updateState = (e: any) => {
    const T = CustomEvent<{ detail: unknown }>;
    if (e instanceof T) {
      setState(e.detail.state);
      if (e.detail.state == states.IDLE) {
        setDockerData(undefined);
        connectWithRetry();
      }
    }
  };

  useEffect(() => {
    subscribe("CommsManagerStateChange", updateState);

    return () => {
      unsubscribe("CommsManagerStateChange", () => { });
    };
  }, []);

  const toggleTools = IDE.toggleTools.list()

  return (
    <StyledStatusBarContainer
      bgColor={theme.palette.primary}
      style={{ gridArea: "statusbar" }}
    >
      {dockerData !== undefined ? (
        <>
          <StyledStatusBarEntry text={statusText} title="ROS 2 version">
            <label>{`ROS 2: ${dockerData.ros_version}`}</label>
          </StyledStatusBarEntry>
          <StyledStatusBarEntry text={statusText} title="GPU status">
            <label>{`GPU: ${dockerData.gpu_avaliable}`}</label>
          </StyledStatusBarEntry>
          <StyledStatusBarEntry
            text={statusText}
            title="Robotics Backend version"
          >
            <label>{`Robotics Backend: ${dockerData.robotics_backend_version}`}</label>
          </StyledStatusBarEntry>
        </>
      ) : (
        <DummySpacer />
      )}
      <StyledStatusBarEntry text={statusText} title="Robotics Backend state">
        <label id="robotics-backend-state">{state}</label>
      </StyledStatusBarEntry>
      <StyledStatusBarEntry
        id="world-active"
        title="Active world"
        text={statusText}
      >
        <label>
          {IDE.world.resource
            ? `World: ${IDE.world.resource}`
            : IDE.availableWorlds.length === 0
              ? `No worlds to select`
              : "No world selected"}
        </label>
      </StyledStatusBarEntry>
      <StyledStatusBarEntry
        id="tools-toggle-active"
        title="Active toggleable tool"
        text={statusText}
      >
        <label>
          {toggleTools.length > 1 ? `Tool: ${IDE.toggleTools.resource}` : `No tools to select`}
        </label>
      </StyledStatusBarEntry>
      <div style={{ marginLeft: "auto" }} />
      {extraComponents.extras.map((component: any) => {
        return component;
      })}
    </StyledStatusBarContainer>
  );
};

export default StatusBar;
