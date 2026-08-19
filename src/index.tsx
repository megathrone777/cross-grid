import { createRoot } from "react-dom/client";

import { App } from "@/components";
import "@/theme/global.css";

import "./grid.css";

const root = createRoot(document.getElementById("root")!);

root.render(<App />);
