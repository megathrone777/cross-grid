import type { TCrossGrid, TCrossItem } from "cross-grid";

const insertItemAt = (
  crossGrid: TCrossGrid,
  newCrossItem: TCrossItem,
  insertY: TCrossItem["order"]
): TCrossGrid => {
  const newCrossGrid: TCrossGrid = {};

  for (const crossItem of Object.values(crossGrid)) {
    if (crossItem.order >= insertY) {
      newCrossGrid[crossItem.i] = { ...crossItem, order: crossItem.order + 1 };
    } else {
      newCrossGrid[`${crossItem.i}`] = { ...crossItem };
    }
  }

  newCrossGrid[newCrossItem.i] = newCrossItem;

  return newCrossGrid;
};

export { insertItemAt };
