import type { TCrossGrid } from "cross-grid";

const filterByIds = (crossGrid: TCrossGrid, removeIds: string[]): TCrossGrid =>
  Object.fromEntries(Object.entries(crossGrid).filter(([id]): boolean => !removeIds.includes(id)));

export { filterByIds };
