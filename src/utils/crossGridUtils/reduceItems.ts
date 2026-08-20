import type { TCrossItem, TCrossGrid } from "cross-grid";

const reduceItems = (crossItems: TCrossItem[]): TCrossGrid =>
  crossItems.reduce<TCrossGrid>(
    (accumulator, crossItem) => ({
      ...accumulator,
      [crossItem.i]: crossItem,
    }),
    {}
  );

export { reduceItems };
