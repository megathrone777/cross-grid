import type { TCrossItem } from "cross-grid";

const cloneItem = ({
  flexGrow,
  flexShrink,
  i,
  isDraggable,
  isHidden,
  maxHeight,
  maxWidth,
  minHeight,
  minWidth,
  order,
}: TCrossItem): TCrossItem => ({
  flexGrow,
  flexShrink,
  i,
  isDraggable,
  isHidden,
  maxHeight,
  maxWidth,
  minHeight,
  minWidth,
  order,
});

export { cloneItem };
