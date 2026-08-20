import { reduceItems } from "./reduceItems";
import { sortItemsByOrder } from "./sortItemsByOrder";

import type { TCrossGrid } from "cross-grid";

const sortByOrder = (crossGrid: TCrossGrid): TCrossGrid =>
  reduceItems(sortItemsByOrder(Object.values(crossGrid)));

export { sortByOrder };
