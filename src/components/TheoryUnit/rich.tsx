import React, { ReactNode } from "react";

const TOKEN = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;

// Plain strings in a unit may use **bold**, *italic* and `code`
export const rich = (content: ReactNode): ReactNode => {
  if (typeof content !== "string") {
    return content;
  }
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(content)) !== null) {
    if (m.index > last) {
      out.push(content.slice(last, m.index));
    }
    const [, bold, italic, code] = m;
    if (bold) {
      out.push(<strong key={m.index}>{bold}</strong>);
    } else if (italic) {
      out.push(<em key={m.index}>{italic}</em>);
    } else {
      out.push(<code key={m.index}>{code}</code>);
    }
    last = m.index + m[0].length;
  }
  if (last === 0) {
    return content;
  }
  out.push(content.slice(last));
  return out;
};
