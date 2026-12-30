import {
  Decoration,
  EditorView,
  MatchDecorator,
  ViewPlugin,
  ViewUpdate,
} from "@codemirror/view";

const BLANK = "___";

// Start offsets of every blank left in the code
const findBlanks = (code: string) =>
  [...code.matchAll(/___/g)].map((match) => match.index);

const selectBlank = (view: EditorView, start: number) =>
  view.dispatch({
    selection: { anchor: start, head: start + BLANK.length },
    scrollIntoView: true,
  });

const matcher = new MatchDecorator({
  regexp: /___/g,
  decoration: Decoration.mark({ class: "cm-blank" }),
});

export const showBlanks = ViewPlugin.define(
  (view) => ({
    decorations: matcher.createDeco(view),
    update(update: ViewUpdate) {
      this.decorations = matcher.updateDeco(update, this.decorations);
    },
  }),
  { decorations: (plugin) => plugin.decorations },
);

// Blanks are selected as a whole so typing replaces them
export const selectBlankOnClick = EditorView.domEventHandlers({
  click: (_, view) => {
    const { from, empty } = view.state.selection.main;
    const hit = findBlanks(view.state.doc.toString()).find(
      (start) => from >= start && from <= start + BLANK.length,
    );
    if (empty && hit !== undefined) {
      selectBlank(view, hit);
    }
  },
});

// Tab jumps to the next blank. Without blanks left it indents as always
export const nextBlank = (view: EditorView) => {
  const blanks = findBlanks(view.state.doc.toString());
  if (!blanks.length) {
    return false;
  }
  const { to } = view.state.selection.main;
  selectBlank(view, blanks.find((start) => start >= to) ?? blanks[0]);
  return true;
};
