import type { TCrossItem } from "cross-grid";

const getBottom = (crossItems: TCrossItem[]): number => {
  let max = 0;

  for (let i = 0, len = crossItems.length; i < len; i++) {
    max = Math.max(max, crossItems[i].order);
  }

  return max;
};

export { getBottom };
