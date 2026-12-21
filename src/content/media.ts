/**
 * Media manifest. Every entry names an approved file in /public, or is
 * `null` when nothing approved exists. Rendering picks the brief's fallback
 * from what is present here; it never substitutes an unrelated image.
 */

export interface ResponsiveImage {
  alt: string;
  /** Intrinsic size of the largest source, used to reserve layout space. */
  width: number;
  height: number;
  /** Per-breakpoint sources. Only the chosen one loads eagerly. */
  sources: { media: string; srcSet: string; width: number; height: number }[];
  fallbackSrc: string;
}

export interface FeaturedDish {
  dishId: string;
  stage: "fire" | "finish" | "table";
  /** Short line for the stage. */
  caption: string;
  /** Approved photograph of THIS dish. null = none. */
  still: ResponsiveImage | null;
  /** Approved real footage of this dish. null = none. */
  footage: { src: string; poster: string } | null;
  /** Original engraved drawing used when no photography is approved. */
  drawing: "skewers" | "handi" | "table";
}

export const heroImage: ResponsiveImage | null = null;

export const featuredDishes: FeaturedDish[] = [
  {
    dishId: "seekh-kebab",
    stage: "fire",
    caption: "Fire. Skewers at the mouth of the tandoor.",
    still: null,
    footage: null,
    drawing: "skewers",
  },
  {
    dishId: "black-dal",
    stage: "finish",
    caption: "Finish. Brought to the pass in the copper handi.",
    still: null,
    footage: null,
    drawing: "handi",
  },
  {
    dishId: "kabuli-pulao",
    stage: "table",
    caption: "Table. Served on linen, shared from the middle.",
    still: null,
    footage: null,
    drawing: "table",
  },
];

/**
 * Which edition of the featured sequence the brief calls for:
 * footage → camera travel, stills → editorial spreads, none → type-led drawings.
 */
export type FeatureEdition = "footage" | "stills" | "type-led";

export const featureEdition: FeatureEdition = featuredDishes.every((d) => d.footage)
  ? "footage"
  : featuredDishes.every((d) => d.still)
    ? "stills"
    : "type-led";
