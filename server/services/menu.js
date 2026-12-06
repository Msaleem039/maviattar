const shot = (file) => `https://static.webx.pk/files/86988/Images/${file}`;

export const DISHES = [
  ["mc-1", "Maroon Gold Anarkali", "new", 18950, "anarkali-deep-maroon-gold-cream-geometric-86988-2453385-151025062312749.webp", "A maroon anarkali with gold and cream geometry, cut for a full evening look."],
  ["mc-2", "Floral Banarsi Saree", "dresses", 20950, "floral-design-banarsi-saree-86988-2453429-161025124050434.webp", "A Banarsi saree with a floral field and a deep border."],
  ["mc-3", "Royal Blue Anarkali", "dresses", 16500, "anarkali-royal-blue-gold-silver-floral-86988-2453385-151025062247051.webp", "A royal blue anarkali with gold and silver floral work."],
  ["mc-4", "Lavender Silver Tunic", "tops", 8500, "flowing-tunic-lavender-silver-thread-86988-2453384-151025061641370.webp", "A flowing lavender tunic with silver thread through the weave."],
  ["mc-5", "Mint Floral Tunic", "tops", 8900, "flowing-tunic-mint-green-silver-floral-86988-2453384-151025061615818.webp", "A mint tunic with a silver floral print and a soft fall."],
  ["mc-6", "Motifs Printed Anarkali", "tops", 13000, "motifs-printed-anarkali-set-86988-2453428-151025071707096.webp", "A printed anarkali suit with repeating motifs across the set."],
  ["mc-7", "Deep Red Paisley Outfit", "outerwear", 16900, "traditional-outfit-deep-red-gold-white-paisley-86988-2453382-161025124621788.webp", "A deep red outfit with gold and white paisley across the cloth."],
  ["mc-8", "Teal Copper Outfit", "outerwear", 18500, "traditional-outfit-teal-copper-gold-abstract-86988-2453382-151025061302332.webp", "A teal outfit with copper and gold abstract work."],
  ["mc-9", "Paisley Embroidery", "outerwear", 14500, "south-asian-clothing-paisley-embroidery-86988-2453366-151025060943701.webp", "Paisley embroidery worked across a traditional set."],
  ["mc-10", "Abstract Floral Suit", "accessories", 13900, "south-asian-clothing-abstract-floral-embroidery-86988-2453366-151025060944217.webp", "An abstract floral suit with embroidery across the panel."],
  ["mc-11", "Embroidered Dupatta", "accessories", 4500, "dpk01-86988-2453425-151025115148844.webp", "An embroidered dupatta, long enough to drape over the shoulder."],
  ["mc-12", "Cotton Anarkali", "accessories", 12000, "cpa01-03-86988-2453417-151025084101203.webp", "A cotton anarkali with a light hand and a printed field."],
].map(([code, name, category, price, photo, description]) => ({
  code,
  name,
  category,
  price,
  image: shot(photo),
  description,
  isCombo: false,
}));

export const EXTRA_SEED = [
  { code: "ex-hem", name: "Hem adjustment", priceCents: 150000, categories: ["dresses", "tops", "outerwear"] },
  { code: "ex-gift", name: "Gift wrap", priceCents: 50000, categories: ["new", "dresses", "tops", "outerwear", "accessories"] },
];

export const COMPLEMENTS = [
  ["new", "accessories"],
  ["dresses", "accessories"],
  ["tops", "outerwear"],
  ["outerwear", "accessories"],
  ["accessories", "tops"],
].map(([category, complement]) => ({ category, complement }));

export const CATEGORIES = new Set(["new", "dresses", "tops", "outerwear", "accessories"]);

export const RESTAURANT_CATEGORIES = ["specialites", "biryanis", "naans", "pizzas", "entrees", "formules", "boissons", "poulet", "vegetariens"];
