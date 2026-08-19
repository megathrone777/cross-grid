import { createContext } from "react";

import { TDragDropContext } from "./DragDropContext.types";

const DragDropContext = createContext<null | TDragDropContext>(null);

export { DragDropContext };
