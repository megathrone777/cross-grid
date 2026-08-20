import type { TCrossGrid, TCrossItem } from "cross-grid";

const getDroppedItems = (
  crossItems: TCrossItem[],
  crossGrid: TCrossGrid,
  targetParentId: TCrossItem["i"]
): Map<string, string[]> => {
  const droppedItemsSet = new Map<string, string[]>();

  for (const { i } of crossItems) {
    const originalParentId = crossGrid[i]?.parentId;

    if (originalParentId && originalParentId !== targetParentId) {
      if (!droppedItemsSet.has(originalParentId)) droppedItemsSet.set(originalParentId, []);
      droppedItemsSet.get(originalParentId)!.push(i);
    }
  }

  return droppedItemsSet;
};

export { getDroppedItems };
