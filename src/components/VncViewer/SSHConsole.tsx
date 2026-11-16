import { Activity, useEffect } from "react";
import { Terminal as StyledTerminal } from "./VncViewer.styles";

import { AttachAddon } from "@xterm/addon-attach";
import { ClipboardAddon } from "@xterm/addon-clipboard";
import { FitAddon } from "@xterm/addon-fit";
import { SearchAddon } from "@xterm/addon-search";
import { WebLinksAddon } from "@xterm/addon-web-links";
import { WebglAddon } from "@xterm/addon-webgl";
import { useXTerm } from "react-xtermjs";
import { useTheme } from "Utils";

const Console = ({ visible }: { visible: boolean }) => {
  const th = useTheme();
  const { instance, ref } = useXTerm();

  useEffect(() => {
    if (instance === null) return;
    console.warn(instance);
    const cols = instance.cols;
    const rows = instance.rows;

    const ws = new WebSocket(`ws://localhost:7163/console`);
    ws.binaryType = "arraybuffer";
    ws.onopen = () => {
      instance.focus();
    };

    // Load the addons
    const attachAddon = new AttachAddon(ws);
    const fitAddon = new FitAddon();
    const webglAddon = new WebglAddon();
    const clipboardAddon = new ClipboardAddon();
    const searchAddon = new SearchAddon();
    const webLinksAddon = new WebLinksAddon();
    webglAddon.onContextLoss((e) => {
      webglAddon.dispose();
    });

    instance?.loadAddon(fitAddon);
    instance?.loadAddon(attachAddon);
    // instance?.loadAddon(webglAddon); // This breaks the style
    instance?.loadAddon(clipboardAddon);
    instance?.loadAddon(searchAddon);
    instance?.loadAddon(webLinksAddon);
    fitAddon.fit();

    const handleResize = () => fitAddon.fit();

    instance.onResize(({ cols, rows }) => {
      const resizeMsg = JSON.stringify({ resize: { cols, rows } });
      const binaryMsg = new TextEncoder().encode(resizeMsg);
      ws.send(binaryMsg);
    });

    // Handle resize event
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [ref, instance]);

  return (
    <Activity mode={visible ? "visible" : "hidden"}>
      <StyledTerminal
        ref={ref}
        bg={th.palette.bg}
        color={th.palette.text}
        roundness={th.roundness}
      />
    </Activity>
  );
};

export default Console;
