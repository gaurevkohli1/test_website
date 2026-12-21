/**
 * Menu content. The entries below are a SPECIMEN: generic dish names used to
 * lay out and test search, filters and deep links. They are not Pashtun's menu.
 * Replace them with the approved menu and set `menuSource` to "approved".
 * Prices and dietary marks render only when supplied on an entry.
 */

export type MenuSource = "approved" | "specimen";

export type Dietary = "Vegetarian" | "Vegan" | "Contains nuts" | "Gluten-free";

export interface MenuItem {
  id: string;
  name: string;
  categoryId: string;
  description?: string;
  /** Price in rupees, only if supplied by the restaurant. */
  price?: number;
  dietary?: Dietary[];
}

export interface MenuCategory {
  id: string;
  name: string;
}

export const menuSource: MenuSource = "specimen";

export const categories: MenuCategory[] = [
  { id: "tandoor", name: "From the tandoor" },
  { id: "handi", name: "From the handi" },
  { id: "rice", name: "Rice" },
  { id: "breads", name: "Breads" },
  { id: "sweets", name: "Sweets" },
];

export const menuItems: MenuItem[] = [
  { id: "seekh-kebab", name: "Seekh kebab", categoryId: "tandoor", description: "Minced meat on the skewer, from the clay oven." },
  { id: "chicken-tikka", name: "Chicken tikka", categoryId: "tandoor", description: "Marinated pieces, charred at the mouth of the tandoor." },
  { id: "paneer-tikka", name: "Paneer tikka", categoryId: "tandoor", dietary: ["Vegetarian"] },
  { id: "tandoori-aloo", name: "Tandoori aloo", categoryId: "tandoor", dietary: ["Vegetarian"] },
  { id: "black-dal", name: "Black dal", categoryId: "handi", description: "Whole black lentils, finished in the handi.", dietary: ["Vegetarian"] },
  { id: "kadhai-paneer", name: "Kadhai paneer", categoryId: "handi", dietary: ["Vegetarian"] },
  { id: "chicken-korma", name: "Chicken korma", categoryId: "handi" },
  { id: "rogan-josh", name: "Rogan josh", categoryId: "handi" },
  { id: "kabuli-pulao", name: "Kabuli pulao", categoryId: "rice", description: "Rice layered with meat, carrot and raisin, served at the table." },
  { id: "steamed-rice", name: "Steamed rice", categoryId: "rice", dietary: ["Vegetarian"] },
  { id: "tandoori-roti", name: "Tandoori roti", categoryId: "breads", dietary: ["Vegetarian"] },
  { id: "butter-naan", name: "Butter naan", categoryId: "breads", dietary: ["Vegetarian"] },
  { id: "phirni", name: "Phirni", categoryId: "sweets", dietary: ["Vegetarian"] },
  { id: "gulab-jamun", name: "Gulab jamun", categoryId: "sweets", dietary: ["Vegetarian"] },
];

export function dishHref(id: string) {
  return `/menu#dish-${id}`;
}

export function getDish(id: string): MenuItem {
  const dish = menuItems.find((item) => item.id === id);
  if (!dish) throw new Error(`Featured dish "${id}" is not on the menu`);
  return dish;
}

export const dietaryOptions: Dietary[] = Array.from(
  new Set(menuItems.flatMap((item) => item.dietary ?? [])),
);

export const formatPrice = (rupees: number) => `₹${rupees.toLocaleString("en-IN")}`;
