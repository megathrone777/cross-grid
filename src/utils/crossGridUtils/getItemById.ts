import type { TCrossItem } from "cross-grid";

const getItemById = (crossItems: TCrossItem[], id: string): TCrossItem | null => {
  for (let i = 0, len = crossItems.length; i < len; i++) {
    if (crossItems[i].i === id) return crossItems[i];
  }

  return null;
};

export { getItemById };
