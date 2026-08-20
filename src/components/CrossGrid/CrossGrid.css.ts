import { globalStyle, recipe, type RecipeVariants } from "@/theme";

import { crossItemClass } from "./CrossItem/CrossItem.css";

export const crossGridClass = recipe(({ transitionTimingFunction }) => ({
  base: {
    position: "relative",
    transition: `height 200ms ${transitionTimingFunction}`,
  },

  variants: {
    disableTransitions: {
      true: {},
    },
  },
}));

export type TCrossGridVariants = RecipeVariants<typeof crossGridClass>;

globalStyle(
  `${crossGridClass.classNames.variants.disableTransitions.true} ${crossItemClass.classNames.base}:not(${crossItemClass.classNames.variants.isAnimating.true})`,
  { transition: "none !important" }
);
