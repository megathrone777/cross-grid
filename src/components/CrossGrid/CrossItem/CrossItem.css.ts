import { recipe, type RecipeVariants } from "@/theme";

export const crossItemClass = recipe(({ transitionTimingFunction }) => ({
  base: {
    transitionDuration: ".2s",
    transitionProperty: "transform, order, flex-grow, flex-shrink, flex-basis",
    transitionTimingFunction,
  },

  // defaultVariants: {
  //   size: "medium",
  //   template: "primary",
  // },

  variants: {
    isDragging: {
      true: {
        selectors: {
          "& > *": {
            pointerEvents: "none",
          },
        },
        transition: "none",
      },
    },
  },
}));

export type TCrossItemVariants = RecipeVariants<typeof crossItemClass>;
