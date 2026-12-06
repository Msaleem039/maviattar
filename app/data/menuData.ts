export type MenuCategory = "new" | "dresses" | "tops" | "outerwear" | "accessories";

export interface DishVariant {
  id: string;
  group: string;
  name: string;
  priceDelta: number;
  available: boolean;
}

export interface DishExtra {
  id: string;
  name: string;
  price: number;
  available: boolean;
}

export interface Dish {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  rating?: number;
  image: string;
  description: string;
  slug?: string;
  available?: boolean;
  orderable?: boolean;
  stock?: number | null;
  allergens?: string;
  ingredients?: string;
  isCombo?: boolean;
  variants?: DishVariant[];
  extras?: DishExtra[];
  reviewAverage?: number | null;
  reviewCount?: number;
  relatedIds?: string[];
}

export const CATEGORIES: { slug: MenuCategory | "all"; label: string }[] = [
  { slug: "all", label: "All" },
  { slug: "new", label: "New in" },
  { slug: "dresses", label: "Dresses" },
  { slug: "tops", label: "Tops" },
  { slug: "outerwear", label: "Outerwear" },
  { slug: "accessories", label: "Accessories" },
];

const shot = (file: string) => `https://static.webx.pk/files/86988/Images/${file}`;

export const DISHES: Dish[] = [
  { id: "mc-1", name: "Maroon Gold Anarkali", category: "new", price: 18950, image: shot("anarkali-deep-maroon-gold-cream-geometric-86988-2453385-151025062312749.webp"), description: "A maroon anarkali with gold and cream geometry, cut for a full evening look." },
  { id: "mc-2", name: "Floral Banarsi Saree", category: "dresses", price: 20950, image: shot("floral-design-banarsi-saree-86988-2453429-161025124050434.webp"), description: "A Banarsi saree with a floral field and a deep border." },
  { id: "mc-3", name: "Royal Blue Anarkali", category: "dresses", price: 16500, image: shot("anarkali-royal-blue-gold-silver-floral-86988-2453385-151025062247051.webp"), description: "A royal blue anarkali with gold and silver floral work." },
  { id: "mc-4", name: "Lavender Silver Tunic", category: "tops", price: 8500, image: shot("flowing-tunic-lavender-silver-thread-86988-2453384-151025061641370.webp"), description: "A flowing lavender tunic with silver thread through the weave." },
  { id: "mc-5", name: "Mint Floral Tunic", category: "tops", price: 8900, image: shot("flowing-tunic-mint-green-silver-floral-86988-2453384-151025061615818.webp"), description: "A mint tunic with a silver floral print and a soft fall." },
  { id: "mc-6", name: "Motifs Printed Anarkali", category: "tops", price: 13000, image: shot("motifs-printed-anarkali-set-86988-2453428-151025071707096.webp"), description: "A printed anarkali suit with repeating motifs across the set." },
  { id: "mc-7", name: "Deep Red Paisley Outfit", category: "outerwear", price: 16900, image: shot("traditional-outfit-deep-red-gold-white-paisley-86988-2453382-161025124621788.webp"), description: "A deep red outfit with gold and white paisley across the cloth." },
  { id: "mc-8", name: "Teal Copper Outfit", category: "outerwear", price: 18500, image: shot("traditional-outfit-teal-copper-gold-abstract-86988-2453382-151025061302332.webp"), description: "A teal outfit with copper and gold abstract work." },
  { id: "mc-9", name: "Paisley Embroidery", category: "outerwear", price: 14500, image: shot("south-asian-clothing-paisley-embroidery-86988-2453366-151025060943701.webp"), description: "Paisley embroidery worked across a traditional set." },
  { id: "mc-10", name: "Abstract Floral Suit", category: "accessories", price: 13900, image: shot("south-asian-clothing-abstract-floral-embroidery-86988-2453366-151025060944217.webp"), description: "An abstract floral suit with embroidery across the panel." },
  { id: "mc-11", name: "Embroidered Dupatta", category: "accessories", price: 4500, image: shot("dpk01-86988-2453425-151025115148844.webp"), description: "An embroidered dupatta, long enough to drape over the shoulder." },
  { id: "mc-12", name: "Cotton Anarkali", category: "accessories", price: 12000, image: shot("cpa01-03-86988-2453417-151025084101203.webp"), description: "A cotton anarkali with a light hand and a printed field." },
];

export const MENU_ITEMS = DISHES;
export const ALL_MENU_DISHES = DISHES;

const CATEGORY_TEXT: Record<string, { en: string; fr: string }> = {
  all: { en: "All", fr: "Tout" },
  new: { en: "New in", fr: "Nouveautés" },
  dresses: { en: "Dresses", fr: "Robes" },
  tops: { en: "Tops", fr: "Hauts" },
  outerwear: { en: "Outerwear", fr: "Manteaux" },
  accessories: { en: "Accessories", fr: "Accessoires" },
};

export function categoryLabel(slug: string, lang: "en" | "fr" = "en") {
  return CATEGORY_TEXT[slug]?.[lang] ?? CATEGORIES.find((category) => category.slug === slug)?.label ?? slug.replace(/-/g, " ");
}

const DESCRIPTION_PAIRS: [string, string][] = [
  ["A maroon anarkali with gold and cream geometry, cut for a full evening look.", "Une anarkali bordeaux, géométrie or et crème, pour une tenue du soir."],
  ["A Banarsi saree with a floral field and a deep border.", "Un sari Banarsi au champ fleuri et à la bordure profonde."],
  ["A royal blue anarkali with gold and silver floral work.", "Une anarkali bleu roi, travail floral or et argent."],
  ["A flowing lavender tunic with silver thread through the weave.", "Une tunique lavande fluide, fil d'argent dans le tissage."],
  ["A mint tunic with a silver floral print and a soft fall.", "Une tunique menthe, imprimé floral argenté et tombé souple."],
  ["A printed anarkali suit with repeating motifs across the set.", "Un ensemble anarkali imprimé, motifs répétés sur toute la tenue."],
  ["A deep red outfit with gold and white paisley across the cloth.", "Une tenue rouge profond, cachemire or et blanc sur le tissu."],
  ["A teal outfit with copper and gold abstract work.", "Une tenue sarcelle, travail abstrait cuivre et or."],
  ["Paisley embroidery worked across a traditional set.", "Broderie cachemire sur un ensemble traditionnel."],
  ["An abstract floral suit with embroidery across the panel.", "Une tenue florale abstraite, broderie sur le panneau."],
  ["An embroidered dupatta, long enough to drape over the shoulder.", "Un dupatta brodé, assez long pour se draper sur l'épaule."],
  ["A cotton anarkali with a light hand and a printed field.", "Une anarkali en coton, main légère et champ imprimé."],
];

export function dishDescription(description: string, lang: "en" | "fr") {
  const pair = DESCRIPTION_PAIRS.find(([en, fr]) => description === en || description === fr);
  if (!pair) return description;
  return lang === "fr" ? pair[1] : pair[0];
}

const NAME_PAIRS: [string, string][] = [
  ["Maroon Gold Anarkali", "Anarkali bordeaux et or"],
  ["Floral Banarsi Saree", "Sari Banarsi fleuri"],
  ["Royal Blue Anarkali", "Anarkali bleu roi"],
  ["Lavender Silver Tunic", "Tunique lavande argentée"],
  ["Mint Floral Tunic", "Tunique menthe fleurie"],
  ["Motifs Printed Anarkali", "Anarkali à motifs"],
  ["Deep Red Paisley Outfit", "Tenue rouge cachemire"],
  ["Teal Copper Outfit", "Tenue sarcelle et cuivre"],
  ["Paisley Embroidery", "Broderie cachemire"],
  ["Abstract Floral Suit", "Tenue florale abstraite"],
  ["Embroidered Dupatta", "Dupatta brodé"],
  ["Cotton Anarkali", "Anarkali en coton"],
];

export function dishName(name: string, lang: "en" | "fr") {
  const pair = NAME_PAIRS.find(([en, fr]) => name === en || name === fr);
  if (!pair) return name;
  return lang === "fr" ? pair[1] : pair[0];
}

export function dishesByCategory(slug: string) {
  if (slug === "all") return DISHES;
  return DISHES.filter((dish) => dish.category === slug);
}

export function dishSlug(dish: { id: string; name: string; slug?: string }) {
  if (dish.slug) return dish.slug;
  const base = dish.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || dish.id;
}

export function dishPath(dish: { id: string; name: string; slug?: string }) {
  return `/plat/${dishSlug(dish)}`;
}
