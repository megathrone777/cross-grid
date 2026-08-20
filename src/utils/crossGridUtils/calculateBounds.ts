import type { TCrossGridElement } from "cross-grid";

const calculateBounds = (
  crossGrid: TCrossGridElement,
  validIds: string[]
): TCrossGridElement["collectItemBounds"] => {
  const original = crossGrid.collectItemBounds;

  const applyFilter = (): void => {
    for (const [itemId] of crossGrid.itemBounds.entries()) {
      if (!validIds.includes(itemId)) {
        crossGrid.itemBounds.delete(itemId);
      }
    }

    crossGrid.originalOrder = crossGrid.originalOrder.filter((id: string): boolean =>
      validIds.includes(id)
    );
  };

  crossGrid.collectItemBounds = (): void => {
    original();
    applyFilter();
  };

  applyFilter();

  return original;
};

export { calculateBounds };
