/* eslint-disable react/react-in-jsx-scope */
import { python } from "@codemirror/lang-python";
import { languageServerExtensions, LSPClient, Transport } from "@codemirror/lsp-client";
import { search, searchKeymap } from "@codemirror/search";
import { Compartment, EditorState } from "@codemirror/state";
import { customSearchKeymap } from '@rigstech/codemirror-vscodesearch';
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import CodeMirror, { keymap } from "@uiw/react-codemirror";
import { basicSetup } from "codemirror";
import { useEffect, useRef, useState } from "react";
import { StyledCodeContainer } from "./CodeMirror.styles";
import SearchPanel from "./CustomSearch";

function simpleWebSocketTransport(uri: string): Promise<Transport> {
  let handlers: ((value: string) => void)[] = []
  const sock = new WebSocket(uri)
  sock.onmessage = e => { for (const h of handlers) h(e.data.toString()) }
  return new Promise(resolve => {
    sock.onopen = () => resolve({
      send(message: string) { sock.send(message) },
      subscribe(handler: (value: string) => void) { handlers.push(handler) },
      unsubscribe(handler: (value: string) => void) { handlers = handlers.filter(h => h != handler) }
    })
  })
}

const FileEditor = ({
  fileContent,
  setFileContent,
  saveFile,
  lang,
  zoomLevel,
}: {
  fileContent: string;
  setFileContent: Function;
  saveFile: Function;
  lang: string;
  zoomLevel: number;
}) => {
  const [a, setA] = useState(false);
  const clientRef = useRef(null);
  const language = new Compartment(),
    tabSize = new Compartment();

  useEffect(() => {
    simpleWebSocketTransport("ws://localhost:7163/lsp/python").then((transport) => {
      clientRef.current = new LSPClient({ extensions: languageServerExtensions() }).connect(transport)
      setA(true)
    })
  }, [lang]);


  if (!a || clientRef === null) {
    return (
      <StyledCodeContainer>

        <CodeMirror
          value={fileContent}
          theme={vscodeDark}
          height="100%"
          width="100%"
          onChange={(newContent: any) => {
            setFileContent(newContent);
            // TODO: analytics
            // if (onCodeChange) {
            //   onCodeChange();
            // }
          }}
          extensions={[
            basicSetup,
            language.of(python()),
            tabSize.of(EditorState.tabSize.of(8)),
            search({ createPanel: (view) => new SearchPanel(view) }),
            keymap.of([
              searchKeymap as any,
              // Your other keymaps...
              ...customSearchKeymap
            ]),
          ]}
        />
      </StyledCodeContainer>
    );
  }

  return (
    <StyledCodeContainer>

      <CodeMirror
        height="100%"
        width="100%"
        value={fileContent}
        theme={vscodeDark}
        extensions={[
          basicSetup,
          language.of(python()),
          tabSize.of(EditorState.tabSize.of(8)),
          search({ createPanel: (view) => new SearchPanel(view) }),
          keymap.of([
            searchKeymap as any,
            // Your other keymaps...
            ...customSearchKeymap
          ]),
          clientRef.current.plugin("file:///some/file.ts", "python")
        ]}
      />
    </StyledCodeContainer>
  );
}
export default FileEditor;
