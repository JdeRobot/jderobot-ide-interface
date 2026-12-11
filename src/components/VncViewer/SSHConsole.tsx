/* eslint-disable react/react-in-jsx-scope */
import { Activity, useEffect } from "react";
import { Terminal as StyledTerminal } from "./SSHConsole.styles";

import { AttachAddon } from "@xterm/addon-attach";
import { ClipboardAddon } from "@xterm/addon-clipboard";
import { FitAddon } from "@xterm/addon-fit";
import { SearchAddon } from "@xterm/addon-search";
import { WebLinksAddon } from "@xterm/addon-web-links";
import { WebglAddon } from "@xterm/addon-webgl";
import { useXTerm } from "react-xtermjs";
import { contrastSelector, useIDE, useTheme } from "Utils";

const enabled = (state?: string): boolean => {
    if (state === "tools_ready" || state === "application_running" || state === "paused") {
        return true;
    }

    return false;
};

const Console = ({ ip }: { ip?: string }) => {
    const th = useTheme();
    const IDE = useIDE();
    const { instance, ref } = useXTerm();

    const text = contrastSelector(th.palette.text, th.palette.darkText, th.palette.bg);

    useEffect(() => {
        if (!enabled(IDE.ram_state)) return;
        if (instance === null) return;
        if (ref.current === null) return;

        console.warn(instance, ref.current);
        const cols = instance.cols;
        const rows = instance.rows;

        const ws = new WebSocket(`ws://${ip ? ip : "127.0.0.1"}:7163/console`);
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
        webglAddon.onContextLoss(e => {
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

        const resizeObserver = new ResizeObserver(handleResize);

        resizeObserver.observe(ref.current);
        ref.current.focus();
    }, [ref, instance, IDE.ram_state]);

    return (
        <Activity mode={IDE.toolState.get("console") ? "visible" : "hidden"}>
            <StyledTerminal
                ref={ref}
                bg={th.palette.bg}
                color={text}
                scroll={th.palette.primary}
                roundness={th.roundness}
            />
        </Activity>
    );
};

export default Console;
