import React, { JSX } from "react";
import {
  ClosedArrowIcon,
  OpenArrowIcon,
  ClosedFolderIcon,
  OpenFolderIcon,
  BaseFileIcon,
  ActionFileIcon,
} from "Assets";

function FileIcon({
  is_dir,
  is_collapsed,
  group,
  color,
  custom,
}: {
  is_dir: boolean;
  is_collapsed: boolean;
  group: string;
  color?: string;
  custom?: JSX.Element;
}) {
  // An explorer may choose its own icons, folders keep their arrow.
  // They take the text colour unless they bring one
  if (custom !== undefined) {
    custom = React.cloneElement(custom, {
      htmlColor: custom.props.htmlColor ?? color,
    });
    if (!is_dir) {
      return custom;
    }
    return (
      <>
        {is_collapsed ? (
          <ClosedArrowIcon htmlColor={color} />
        ) : (
          <OpenArrowIcon htmlColor={color} />
        )}
        {custom}
      </>
    );
  }

  let returnVal = (
    <>
      <BaseFileIcon htmlColor={color} />
    </>
  );

  if (is_dir) {
    if (is_collapsed) {
      return (
        <>
          <ClosedArrowIcon htmlColor={color} />
          <ClosedFolderIcon htmlColor={color} />
        </>
      );
    } else {
      return (
        <>
          <OpenArrowIcon htmlColor={color} />
          <OpenFolderIcon htmlColor={color} />
        </>
      );
    }
  }

  switch (group) {
    case "Action":
      returnVal = (
        <>
          <ActionFileIcon htmlColor={color} />
        </>
      );
      break;

    default:
      break;
  }
  return returnVal;
}

export default FileIcon;
