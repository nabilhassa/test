// The complete Big Bites menu, copied from the printed menu.
// Prices are in cents: 890 = 8,90 €.
// Allergens use the letters from the menu legend (A–N), additives the numbers (1–7).

export type Cents = number;

export type CategoryId =
  | 'beef'
  | 'chicken'
  | 'wraps'
  | 'mac'
  | 'bowls'
  | 'sides'
  | 'dips'
  | 'shakes'
  | 'drinks'
  | 'desserts';

export interface Choice {
  id: string;
  label: string;
  /** Surcharge in cents */
  price?: Cents;
  info?: string;
  allergens?: string;
  additives?: string;
}

export interface OptionGroup {
  id: string;
  title: string;
  hint?: string;
  kind: 'choice' | 'extra' | 'menu';
  type: 'single' | 'multi';
  required?: boolean;
  max?: number;
  defaultChoice?: string;
  /** Only show (and charge) this group when another group has a certain choice */
  showIf?: { group: string; choice: string };
  choices: Choice[];
}

export interface Size {
  id: string;
  label: string;
  price: Cents;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  /** Base price in cents (the smallest size if there are sizes) */
  price: Cents;
  sizes?: Size[];
  /** Free text under the name (used when there is no ingredient list) */
  desc?: string;
  /** All ingredients in menu order */
  ingredients?: string[];
  /** Ingredients that cannot be removed (the main part of the dish) */
  core?: string[];
  allergens?: string;
  additives?: string;
  /** Extra label info, e.g. caffeine */
  note?: string;
  /** Special groups for this product (basis, flavour, dips …) */
  groups?: OptionGroup[];
  /** Offer the standard extras */
  extras?: boolean;
  /** Offer "Mach's zum Menü" */
  menuUpgrade?: boolean;
  highlight?: boolean;
  builder?: boolean;
}

export interface Category {
  id: CategoryId;
  /** Title parts; `true` = orange */
  title: [string, boolean][];
  short: string;
  note?: string;
  icon: string;
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const categories: Category[] = [
  { id: 'beef', title: [['Beef', false], ['Burger', true]], short: 'Beef Burger', note: 'Standard: 110-g-Beef-Patty; Double Smash: 2 × 110 g.', icon: 'burger' },
  { id: 'chicken', title: [['Chicken', false], ['Burger', true]], short: 'Chicken Burger', icon: 'chicken' },
  { id: 'wraps', title: [['Loaded', true], ['Wraps', false]], short: 'Wraps', note: 'Mit frisch zubereitetem, hausgemachtem Wrap-Brot.', icon: 'wrap' },
  { id: 'mac', title: [['Mac &', true], ['Cheese', false]], short: 'Mac & Cheese', note: 'Normal und Groß.', icon: 'mac' },
  { id: 'bowls', title: [['Loaded', true], ['Bowls', false]], short: 'Bowls', note: 'Basis Pommes oder Reis – du hast die Wahl.', icon: 'bowl' },
  { id: 'sides', title: [['Sides', false]], short: 'Sides', icon: 'fries' },
  { id: 'dips', title: [['Dips &', false], ['Saucen', true]], short: 'Dips & Saucen', icon: 'dip' },
  { id: 'shakes', title: [['Milk', false], ['Shakes', true]], short: 'Milkshakes', note: 'Normal oder Groß.', icon: 'shake' },
  { id: 'drinks', title: [['Getränke', false]], short: 'Getränke', icon: 'drink' },
  { id: 'desserts', title: [['Desserts', false]], short: 'Desserts', icon: 'dessert' },
];

// ---------------------------------------------------------------------------
// Shared choices
// ---------------------------------------------------------------------------

/** The 13 sauces you can choose for wraps and as "Extra Sauce" */
const SAUCES: Choice[] = [
  { id: 'blueberry-bbq', label: 'Blueberry Barbecue', allergens: 'J', additives: '5, 6, 7' },
  { id: 'chili-cheese', label: 'Chili Cheese', allergens: 'C, G' },
  { id: 'signature', label: 'Signature Sauce' },
  { id: 'ketchup', label: 'Ketchup' },
  { id: 'mayo', label: 'Mayo', allergens: 'C, J', additives: '3' },
  { id: 'garlic-parmesan', label: 'Garlic Parmesan Mayo', allergens: 'C, G, J', additives: '3, 5' },
  { id: 'hot-honey-ranch', label: 'Hot Honey Ranch', allergens: 'C, G, J', additives: '3, 5' },
  { id: 'curry-mango', label: 'Curry Mango', allergens: 'C, J', additives: '3, 5' },
  { id: 'remoulade', label: 'Remoulade', allergens: 'C, J', additives: '3' },
  { id: 'pickle-ranch', label: 'Pickle Ranch', allergens: 'C, J', additives: '3' },
  { id: 'jalapeno-cream', label: 'Jalapeño Cream', allergens: 'C, G, J', additives: '5' },
  { id: 'onion-crisp', label: 'Onion Crisp', allergens: 'C, J', additives: '3, 5' },
  { id: 'smoky-mayo', label: 'Smoky Mayo', allergens: 'C, J', additives: '3, 5, 6, 7' },
];

/** Homemade dips (for the Mix Box) */
const HOMEMADE_DIPS: Choice[] = SAUCES.filter((s) => !['signature', 'ketchup', 'mayo'].includes(s.id));

const STANDARD_TOPPINGS: string[] = [
  'Blattsalat',
  'Tomate',
  'Gewürzgurke',
  'Gurke',
  'Rucola',
  'Paprika',
  'Mais',
  'rote Zwiebel',
  'eingelegte Jalapeños',
  'rote Bohnen',
  'Oliven',
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// ---------------------------------------------------------------------------
// Drinks (needed early for the menu upgrade)
// ---------------------------------------------------------------------------

const drink = (name: string, size: string, price: Cents, additives?: string, note?: string): Product => ({
  id: slug(name),
  name,
  category: 'drinks',
  price,
  desc: size,
  additives,
  note,
});

const drinks: Product[] = [
  drink('Fritz-Kola', '0,33 l', 350, '1', 'erhöhter Koffeingehalt (25 mg/100 ml)'),
  drink('Fritz-Kola Zero', '0,33 l', 350, '1, 6, 7', 'erhöhter Koffeingehalt (25 mg/100 ml)'),
  drink('Fritz Honigmelone', '0,33 l', 350),
  drink('Fritz Zitrone', '0,33 l', 350, '3'),
  drink('Fritz Orange', '0,33 l', 350, '3'),
  drink('Fritz Apfel-Kirsch', '0,33 l', 350),
  drink('Fritz Mischmasch', '0,33 l', 350, '1', 'koffeinhaltig'),
  drink('Wasser still', '0,5 l', 250),
  drink('Wasser mit Kohlensäure', '0,5 l', 250),
  drink('Fuze Tea Zitrone', '0,5 l', 350),
  drink('Fuze Tea Pfirsich', '0,5 l', 350, '3'),
  drink('Apfelschorle', '0,5 l', 350),
  drink('Multivitaminsaft', '0,5 l', 300),
  drink('Uludağ Gazoz', '0,33 l', 300, '2'),
  drink('Red Bull', '0,25 l', 350, '1', 'erhöhter Koffeingehalt (32 mg/100 ml)'),
  drink('Red Bull Zero', '0,25 l', 350, '1, 6', 'erhöhter Koffeingehalt (32 mg/100 ml)'),
  drink('Monster Energy', '0,5 l', 350, undefined, 'erhöhter Koffeingehalt (Dosenetikett beachten)'),
  drink('Monster Ultra White', '0,5 l', 350, '6', 'erhöhter Koffeingehalt'),
];

// ---------------------------------------------------------------------------
// Option groups
// ---------------------------------------------------------------------------

const EXTRA_GROUPS: OptionGroup[] = [
  {
    id: 'extra-protein',
    title: 'Extra Fleisch & Protein',
    kind: 'extra',
    type: 'multi',
    choices: [
      { id: 'beef', label: 'Extra Beef', price: 250 },
      { id: 'crispy-chicken', label: 'Extra Crispy Chicken', price: 250, allergens: 'A, I', additives: '4' },
      { id: 'falafel', label: 'Extra Falafel', price: 150, allergens: 'A' },
      { id: 'thunfisch', label: 'Extra Thunfisch', price: 150, allergens: 'D' },
      { id: 'rinderbacon', label: 'Extra Rinderbacon', price: 150, additives: '2, 4' },
    ],
  },
  {
    id: 'extra-toppings',
    title: 'Extra Toppings',
    kind: 'extra',
    type: 'multi',
    choices: [
      { id: 'kaese', label: 'Extra Käse', price: 80, allergens: 'G' },
      { id: 'parmesan', label: 'Extra Parmesanflocken', price: 80, allergens: 'G' },
      { id: 'coleslaw', label: 'Extra Coleslaw', price: 80, allergens: 'C, G, J', additives: '3' },
      { id: 'purple-slaw', label: 'Extra Purple Slaw', price: 50 },
      { id: 'roestzwiebeln', label: 'Extra Röstzwiebeln', price: 50, allergens: 'A' },
      { id: 'nacho-crunch', label: 'Extra Nacho Crunch', price: 50, allergens: 'G' },
    ],
  },
  {
    id: 'extra-sauce',
    title: 'Extra Sauce',
    hint: 'je +0,80 €',
    kind: 'extra',
    type: 'multi',
    choices: SAUCES.map((s) => ({ ...s, price: 80 })),
  },
  {
    id: 'extra-veg',
    title: 'Extra Gemüse / Standard-Topping',
    hint: 'je +0,50 €',
    kind: 'extra',
    type: 'multi',
    choices: STANDARD_TOPPINGS.map((t) => ({ id: slug(t), label: t, price: 50 })),
  },
];

const MENU_GROUPS: OptionGroup[] = [
  {
    id: 'menu',
    title: "Mach's zum Menü",
    kind: 'menu',
    type: 'single',
    required: true,
    defaultChoice: 'nein',
    choices: [
      { id: 'nein', label: 'Nur das Gericht' },
      { id: 'ja', label: 'Als Menü', price: 490, info: 'Pommes oder Süßkartoffel-Pommes + 1 Getränk nach Wahl' },
    ],
  },
  {
    id: 'menu-side',
    title: 'Deine Menü-Beilage',
    hint: 'Beide Varianten zum gleichen Menü-Aufpreis',
    kind: 'menu',
    type: 'single',
    required: true,
    showIf: { group: 'menu', choice: 'ja' },
    choices: [
      { id: 'pommes', label: 'Pommes' },
      { id: 'suesskartoffel', label: 'Süßkartoffel-Pommes', additives: '1' },
    ],
  },
  {
    id: 'menu-drink',
    title: 'Dein Menü-Getränk',
    kind: 'menu',
    type: 'single',
    required: true,
    showIf: { group: 'menu', choice: 'ja' },
    choices: drinks.map((d) => ({ id: d.id, label: d.name, info: d.desc, additives: d.additives })),
  },
];

const BOWL_BASIS: OptionGroup = {
  id: 'basis',
  title: 'Deine Basis',
  kind: 'choice',
  type: 'single',
  required: true,
  choices: [
    { id: 'pommes', label: 'Pommes' },
    { id: 'reis', label: 'Reis' },
  ],
};

const FLAVOR: OptionGroup = {
  id: 'flavor',
  title: 'Flavor',
  kind: 'choice',
  type: 'single',
  required: true,
  choices: ['Classic', 'Nashville', 'Garlic Parmesan', 'Special'].map((f) => ({ id: slug(f), label: f })),
};

const dipGroup = (n: number): OptionGroup => ({
  id: `dip-${n}`,
  title: `Hausgemachter Dip ${n}`,
  kind: 'choice',
  type: 'single',
  required: true,
  choices: HOMEMADE_DIPS,
});

const WRAP_BUILDER_GROUPS: OptionGroup[] = [
  {
    id: 'wrap-basis',
    title: 'Basis',
    hint: 'inklusive',
    kind: 'choice',
    type: 'single',
    required: true,
    choices: [
      { id: 'crispy-chicken', label: 'Crispy Chicken', allergens: 'A, I', additives: '4' },
      { id: 'grilled-chicken', label: 'Grilled Chicken' },
      { id: 'beef', label: 'Beef' },
      { id: 'falafel', label: 'Falafel', allergens: 'A' },
      { id: 'thunfisch', label: 'Thunfisch', allergens: 'D' },
    ],
  },
  {
    id: 'wrap-sauce',
    title: 'Sauce',
    hint: '1 Sauce inklusive',
    kind: 'choice',
    type: 'single',
    required: true,
    choices: SAUCES,
  },
  {
    id: 'wrap-toppings',
    title: 'Standard-Toppings',
    hint: 'inklusive – wähle so viele du willst',
    kind: 'choice',
    type: 'multi',
    choices: STANDARD_TOPPINGS.map((t) => ({ id: slug(t), label: t })),
  },
  {
    id: 'wrap-premium',
    title: 'Premium-Extras',
    kind: 'extra',
    type: 'multi',
    choices: [
      { id: 'coleslaw', label: 'Coleslaw', price: 80, allergens: 'C, G, J', additives: '3' },
      { id: 'purple-slaw', label: 'Purple Slaw', price: 50 },
      { id: 'roestzwiebeln', label: 'Röstzwiebeln', price: 50, allergens: 'A' },
      { id: 'nacho-paprika', label: 'Nacho Crunch Paprika', price: 50 },
      { id: 'nacho-kaese', label: 'Nacho Crunch Käse', price: 50, allergens: 'G' },
      { id: 'parmesan', label: 'Parmesanflocken', price: 80, allergens: 'G' },
      { id: 'rinderbacon', label: 'Rinderbacon', price: 150, additives: '2, 4' },
    ],
  },
  {
    id: 'wrap-extra-protein',
    title: 'Extra Portion',
    kind: 'extra',
    type: 'multi',
    choices: [
      { id: 'fleisch', label: 'Extra Fleisch', price: 250, info: 'zusätzliche Fleischportion' },
      { id: 'falafel', label: 'Extra Falafel', price: 150, info: 'zusätzliche Falafelportion', allergens: 'A' },
      { id: 'thunfisch', label: 'Extra Thunfisch', price: 150, info: 'zusätzliche Thunfischportion', allergens: 'D' },
    ],
  },
  { ...EXTRA_GROUPS[2] },
  { ...EXTRA_GROUPS[3], title: 'Extra Standard-Topping', hint: 'doppelte Portion, je +0,50 €' },
];

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

interface DishOpts {
  core?: string;
  extras?: boolean;
  menuUpgrade?: boolean;
  groups?: OptionGroup[];
  highlight?: boolean;
  sizes?: Size[];
}

const dish =
  (category: CategoryId, defaults: DishOpts) =>
  (name: string, price: Cents, allergens: string, additives: string, ing: string, opts: DishOpts = {}): Product => {
    const ingredients = ing.split(', ').map((s) => s.trim());
    const o = { ...defaults, ...opts };
    return {
      id: slug(name),
      name,
      category,
      price,
      allergens: allergens || undefined,
      additives: additives || undefined,
      ingredients,
      core: [o.core ?? ingredients[0]],
      extras: o.extras,
      menuUpgrade: o.menuUpgrade,
      groups: o.groups,
      highlight: o.highlight,
      sizes: o.sizes,
    };
  };

const beef = dish('beef', { extras: true, menuUpgrade: true });
const chicken = dish('chicken', { extras: true, menuUpgrade: true });
const wrap = dish('wraps', { extras: true, menuUpgrade: true });
const macSizes = (normal: Cents, gross: Cents): Size[] => [
  { id: 'normal', label: 'Normal', price: normal },
  { id: 'gross', label: 'Groß', price: gross },
];
const mac = dish('mac', { extras: true, core: 'Mac & Cheese' });
const bowl = dish('bowls', { extras: true, groups: [BOWL_BASIS] });

const simple = (
  category: CategoryId,
  name: string,
  price: Cents,
  allergens?: string,
  additives?: string,
  desc?: string,
  more: Partial<Product> = {},
): Product => ({ id: slug(name), name, category, price, allergens, additives, desc, ...more });

const pieces = (counts: number[], prices: Cents[]): Size[] =>
  counts.map((c, i) => ({ id: `${c}`, label: `${c} Stück`, price: prices[i] }));

const normalGross = (normal: Cents, gross: Cents): Size[] => [
  { id: 'normal', label: 'Normal', price: normal },
  { id: 'gross', label: 'Groß', price: gross },
];

export const products: Product[] = [
  // --- Beef Burger -----------------------------------------------------------
  beef('Hamburger Smash', 850, 'A, G, J, K', '1, 2', '110 g Beef, Salat, Tomate, rote Zwiebel, Gewürzgurke, Senf, Ketchup'),
  beef('Cheeseburger Smash', 890, 'A, G, J, K', '1, 2', '110 g Beef, Käse, Salat, Tomate, rote Zwiebel, Gewürzgurke, Senf, Ketchup'),
  beef('Chili Cheese Smash', 950, 'A, C, G, K', '1, 2', '110 g Beef, Chili Cheese Sauce, Käse, Jalapeños'),
  beef('Parmesan Smash', 990, 'A, C, G, J, K', '1, 2, 3, 5', '110 g Beef, Garlic Parmesan Mayo, Rucola, Parmesanflocken, Tomate, Gewürzgurke'),
  beef('Bacon Smash', 990, 'A, C, F, G, J, K', '1, 2, 3, 4, 5, 6, 7', '110 g Beef, Rinderbacon, Käse, Smoky Mayo, Gewürzgurke, Röstzwiebeln'),
  beef('Big Yellow Smash', 990, 'A, G, K', '1, 2, 3, 5', '110 g Beef, Onion Crisp Sauce, Onion Rings, Käse, Röstzwiebeln, Salat, Gewürzgurke, rote Zwiebel'),
  beef('Avocado Smash', 990, 'A, C, G, J, K', '1, 2, 3, 5', '110 g Beef, Avocado Sauce, Parmesan, rote Zwiebel, Salat, Tomate, Jalapeño Cream'),
  beef('Big Bites Signature', 990, 'A, C, G, J, K', '1, 2, 3', '110 g Beef, Salat, Tomate, Gewürzgurke, Zwiebeln, Käse, Signature Sauce', { highlight: true }),
  beef('Blueberry Barbecue Smash', 1050, 'A, G, J, K', '1, 2, 4, 5, 6, 7', '110 g Beef, Blueberry Barbecue Sauce, Röstzwiebeln, Rinderbacon, Onion Rings, Salat, Tomate, Käse'),
  beef('Double Smash', 1290, 'A, C, G, J, K', '1, 2, 3', '2 × 110 g Beef, 2 × Käse, Salat, Tomate, Zwiebeln, Gewürzgurke, Signature Sauce', { highlight: true }),

  // --- Chicken Burger --------------------------------------------------------
  chicken('Classic Chicken', 890, 'A, C, G, I, J, K', '1, 2, 3, 4', 'Crispy Chicken, Mayo, Salat, Tomate'),
  chicken('Hot Honey Ranch Chicken', 990, 'A, C, G, I, J, K', '1, 2, 3, 4, 5', 'Crispy Chicken, Hot Honey Ranch, Tomate, Salat, Käse'),
  chicken('Nashville Chicken', 1050, 'A, C, G, I, J, K', '1, 2, 3, 4, 5, 6, 7', 'Nashville Chicken, Gewürzgurke, Smoky Mayo, Salat, Käse, Coleslaw', { highlight: true }),
  chicken('Garlic Parmesan Chicken', 1050, 'A, C, G, I, J, K', '1, 2, 3, 4, 5', 'Crispy Chicken, Garlic Parmesan Mayo, Parmesanflocken, Coleslaw, Tomate, Gewürzgurke, Salat'),
  chicken('Mango Crunch Chicken', 990, 'A, C, G, I, J, K', '1, 2, 3, 4, 5', 'Crispy Chicken, Curry Mango, Salat, Tomate, Nacho Crunch Paprika, Käse'),
  chicken('Holly Crunch Chicken', 1050, 'A, C, G, I, J, K', '1, 2, 3, 4, 5, 6, 7', 'Crispy Chicken, Hollandaise, Käse, Eisberg, Röstzwiebeln, Onion Rings, Smoky Mayo'),
  chicken('Holly Classic Chicken', 990, 'A, C, G, I, J, K', '1, 2, 3, 4', 'Crispy Chicken, Hollandaise, Käse, Tomate, Coleslaw, Eisberg'),

  // --- Loaded Wraps ----------------------------------------------------------
  wrap('Falafel Wrap', 1050, 'A, C, J', '1, 3, 5', 'Falafel, Curry Mango, Coleslaw, Purple Slaw, Mais, Tomate, Salat, Gurke, Paprika, rote Zwiebel, Paprika Crunch'),
  wrap('Chili Cheese Wrap', 1090, 'A, C, G, I', '4', 'Crispy Chicken, Jalapeños, Chili Cheese Sauce, Paprika, Nacho Crunch, Röstzwiebeln, Salat'),
  wrap('Hot Honey Crunch Wrap', 1090, 'A, C, G, I, J', '1, 3, 4, 5', 'Crispy Chicken, Hot Honey Ranch, Coleslaw, Tomate, Salat, Paprika Crunch, Gewürzgurke'),
  wrap('Holly Wrap', 1090, 'A, C, G, I', '3, 4', 'Crispy Chicken, Mais, Hollandaise, Salat, Tomate, Coleslaw, Nacho Crunch, Paprika'),
  wrap('Tuna Wrap', 1090, 'A, C, D, G, J', '3, 5', 'Thunfisch, Garlic Parmesan Mayo, Salat, Tomate, Röstzwiebeln, Gurke, Mais, Paprika, Nacho Crunch'),
  wrap('Nashville Wrap', 1150, 'A, C, G, I, J', '1, 3, 4, 5, 6, 7', 'Nashville Chicken, Smoky Mayo, Paprika Crunch, Coleslaw, Purple Slaw, Salat, Gewürzgurke, Röstzwiebeln'),
  wrap('Garlic Parmesan Wrap', 1150, 'A, C, G, I, J', '3, 4, 5', 'Crispy Chicken, Garlic Parmesan Mayo, Salat, Tomate, Coleslaw, Parmesan, Gurke, rote Zwiebel, Nacho Crunch Käse'),
  wrap('Mexican Wrap', 1150, 'A, C, G, J', '', 'Beef, Avocado Sauce, Sour Cream, Salat, Röstzwiebeln, rote Bohnen, Tomate, eingelegte Jalapeños, Mais, Nacho Crunch Käse'),
  wrap('Blueberry Barbecue Wrap', 1190, 'A, C, G, J', '1, 2, 3, 4, 5, 6, 7', 'Blueberry Barbecue Sauce, Beef, Rinderbacon, Röstzwiebeln, Tomate, Salat, Coleslaw, Purple Slaw, Nacho Crunch, Paprika', { core: 'Beef', highlight: true }),
  {
    id: 'bau-deinen-eigenen-wrap',
    name: 'Bau deinen eigenen Wrap',
    category: 'wraps',
    price: 890,
    desc: 'Mit frisch zubereitetem, hausgemachtem Wrap-Brot. Grundpreis inklusive 1 Basis + 1 Sauce + Standard-Toppings nach Wahl.',
    note: 'Allergene und Zusatzstoffe hängen von deiner Auswahl ab – sie stehen bei jeder Zutat.',
    groups: WRAP_BUILDER_GROUPS,
    menuUpgrade: true,
    builder: true,
    highlight: true,
  },

  // --- Mac & Cheese ----------------------------------------------------------
  mac('Base Mac & Cheese', 790, 'A, G', '1', 'Mac & Cheese, Parmesan, Röstzwiebeln', { sizes: macSizes(790, 1090) }),
  mac('Classic Mac & Cheese', 990, 'A, C, G, I, J', '1, 3, 4', 'Mac & Cheese, Crispy Chicken, Purple Slaw, Coleslaw, Röstzwiebeln', { sizes: macSizes(990, 1290) }),
  mac('Garlic Mac & Cheese', 990, 'A, C, G, I, J', '1, 3, 4, 5', 'Mac & Cheese, Garlic Parmesan Mayo, Crispy Chicken, Parmesanflocken, Coleslaw, Purple Slaw', { sizes: macSizes(990, 1290) }),
  mac('Nashville Mac & Cheese', 990, 'A, C, G, I, J', '1, 3, 4, 5, 6, 7', 'Mac & Cheese, Nashville Chicken, Smoky Mayo, Gewürzgurke, Jalapeños, Coleslaw, Röstzwiebeln', { sizes: macSizes(990, 1290), highlight: true }),
  mac('Barbecue Mac & Cheese', 990, 'A, C, G, J', '1, 2, 3, 4', 'Mac & Cheese, Rinderbacon, Crispy Chicken, Röstzwiebeln, Purple Slaw, Coleslaw', { sizes: macSizes(990, 1290) }),
  mac('Hollandaise Mac & Cheese', 990, 'A, C, G, I', '1, 3, 4', 'Mac & Cheese, Crispy Chicken, Hollandaise, Mais, Coleslaw, Röstzwiebeln, Nacho Crunch, Käse', { sizes: macSizes(990, 1290) }),
  mac('Hot Mac & Cheese', 990, 'A, C, G, I', '1, 3, 4, 5', 'Mac & Cheese, Jalapeños, Chili Cheese Sauce, Röstzwiebeln, Crispy Chicken, Jalapeño Cream, Nacho Crunch Paprika', { sizes: macSizes(990, 1290) }),
  mac('Triple Cheese Mac & Cheese', 990, 'A, G', '1', 'Mac & Cheese, Parmesan, Mozzarella, Cheddar, Röstzwiebeln, Nacho Crunch Käse', { sizes: macSizes(990, 1290) }),

  // --- Loaded Bowls ----------------------------------------------------------
  bowl('Parmesan Bowl', 1090, 'A, C, G, I, J, K', '3, 4, 5', 'Garlic Parmesan Mayo, Parmesanflocken, Crispy Chicken, Coleslaw, Hollandaise, Frühlingszwiebel', { core: 'Crispy Chicken' }),
  bowl('Hot Honey Nacho Bowl', 1090, 'A, C, G, I, J, K', '3, 4, 5', 'Crispy Chicken, Hot Honey Ranch, Nacho Crunch Käse, Röstzwiebeln, Gewürzgurke, Coleslaw'),
  bowl('Nashville Bowl', 1090, 'A, C, G, I, J, K', '3, 4, 5, 6, 7', 'Nashville Chicken, Gewürzgurke, Smoky Mayo, Coleslaw, Jalapeños, Röstzwiebeln'),
  bowl('Onion Crisp Bowl', 1090, 'A, C, G, I, J, K', '4, 5', 'Crispy Chicken, Onion Crisp Sauce, Nacho Crunch Käse, Gewürzgurke, Frühlingszwiebel, Purple Slaw, Röstzwiebeln'),
  bowl('Chili Cheese Bowl', 1090, 'A, C, G, I, K', '4', 'Chili Cheese Sauce, Jalapeños, Crispy Chicken, Mais, Hollandaise', { core: 'Crispy Chicken' }),
  bowl('Falafel Curry Mango Bowl', 1090, 'A, C, J, K', '1, 3, 5', 'Falafel, Curry Mango, Coleslaw, Tomate, Gurke, rote Zwiebel, Paprika, Paprika Crunch'),
  bowl('Mexican Bowl', 1090, 'C, G, J, K', '1', 'Beef, Avocado Sauce, Sour Cream, rote Bohnen, Mais, Tomate, Jalapeños, frische Paprika, Nacho Paprika Crunch'),
  bowl('Pickle Ranch Bowl', 1090, 'A, C, G, I, J, K', '3, 4, 5', 'Crispy Chicken, Frühlingszwiebel, Coleslaw, Gewürzgurke, rote Zwiebel, Mayo, Pickle Ranch'),
  bowl('Holly Bowl', 1090, 'A, C, G, I, J, K', '3, 4', 'Hollandaise, Crispy Chicken, Mais, Coleslaw, Röstzwiebeln, Nacho Crunch Käse', { core: 'Crispy Chicken' }),
  bowl('Tuna Garlic Bowl', 1090, 'C, D, G, J, K', '3, 5', 'Thunfisch, Garlic Parmesan Mayo, Parmesanflocken, Mais, Tomate, Zwiebel, Paprika, Frühlingszwiebel'),
  bowl('Jalapeño Parmesan Bowl', 1090, 'C, G, J, K', '3, 5', 'Grilled Chicken, Jalapeño Cream, Garlic Parmesan Mayo, Parmesanflocken, Rucola, Tomate, rote Zwiebel, Frühlingszwiebeln'),
  bowl('Hot Barbecue Bowl', 1190, 'C, G, J, K', '1, 2, 4, 5, 6, 7', 'Nacho Crunch Paprika, Beef, Blueberry Barbecue Sauce, Hollandaise, Rinderbacon, Jalapeños, Purple Slaw', { core: 'Beef' }),
  bowl('Smoky Bacon Bowl', 1190, 'C, G, J, K', '2, 3, 4, 5, 6, 7', 'Smoky Mayo, Beef, Blueberry Barbecue, Rinderbacon, Röstzwiebeln, Gewürzgurke, Purple Slaw', { core: 'Beef' }),

  // --- Sides -----------------------------------------------------------------
  simple('sides', 'Pommes', 450, undefined, undefined, 'Normal oder Groß', { sizes: normalGross(450, 590), note: 'Keines der 14 Hauptallergene.' }),
  simple('sides', 'Süßkartoffel-Pommes', 450, undefined, '1', 'Normal oder Groß', { sizes: normalGross(450, 590), note: 'Keines der 14 Hauptallergene.' }),
  simple('sides', 'Coleslaw', 390, 'C, G, J', '3', 'Portion Coleslaw'),
  simple('sides', 'Onion Rings', 550, 'A', undefined, '6 / 9 / 12 Stück', { sizes: pieces([6, 9, 12], [550, 750, 950]) }),
  simple('sides', 'Chili Cheese Bites', 550, 'A, G', '1', '4 / 8 / 12 Stück', { sizes: pieces([4, 8, 12], [550, 950, 1290]) }),
  simple('sides', 'Mozzarella Sticks', 550, 'A, G', undefined, '4 / 8 / 12 Stück', { sizes: pieces([4, 8, 12], [550, 950, 1290]) }),
  simple('sides', 'Chicken Wings', 590, 'A, C', undefined, '4 / 8 / 12 Stück · Flavor: Classic, Nashville, Garlic Parmesan oder Special', {
    sizes: pieces([4, 8, 12], [590, 1050, 1450]),
    groups: [FLAVOR],
  }),
  simple('sides', 'Crispy Chicken Filets', 650, 'A, I', '4', '4 / 8 / 12 Stück · Flavor: Classic, Nashville, Garlic Parmesan oder Special', {
    sizes: pieces([4, 8, 12], [650, 1150, 1590]),
    groups: [FLAVOR],
  }),
  simple('sides', 'Chicken Nuggets', 550, 'A (Weizen), G', undefined, '6 / 12 / 20 Stück', { sizes: pieces([6, 12, 20], [550, 950, 1390]) }),
  simple(
    'sides',
    'Big Bites Mix Box',
    1990,
    'A, C, G, I + Dips',
    '1',
    '2 Chicken Wings, 2 Crispy Chicken Filets, 4 Chicken Nuggets, 2 Mozzarella Sticks, 2 Chili Cheese Bites, 4 Onion Rings, Pommes, 2 hausgemachte Dips nach Wahl.',
    { groups: [dipGroup(1), dipGroup(2)], highlight: true },
  ),

  // --- Dips & Saucen ---------------------------------------------------------
  simple('dips', 'Ketchup', 80, undefined, undefined, 'Portionsbeutel', { id: 'dip-ketchup' }),
  simple('dips', 'Mayo', 80, 'C, J', '3', 'Portionsbeutel', { id: 'dip-mayo' }),
  simple('dips', 'Blueberry BBQ', 150, 'J', '5, 6, 7', 'hausgemachter Dip, ca. 100 ml', { id: 'dip-blueberry-bbq' }),
  simple('dips', 'Garlic Parmesan Mayo', 150, 'C, G, J', '3, 5', 'hausgemachter Dip, ca. 100 ml', { id: 'dip-garlic-parmesan' }),
  simple('dips', 'Hot Honey Ranch', 150, 'C, G, J', '3, 5', 'hausgemachter Dip, ca. 100 ml', { id: 'dip-hot-honey-ranch' }),
  simple('dips', 'Curry Mango', 150, 'C, J', '3, 5', 'hausgemachter Dip, ca. 100 ml', { id: 'dip-curry-mango' }),
  simple('dips', 'Remoulade', 150, 'C, J', '3', 'Dip, ca. 100 ml', { id: 'dip-remoulade' }),
  simple('dips', 'Pickle Ranch', 150, 'C, J', '3', 'hausgemachter Dip, ca. 100 ml', { id: 'dip-pickle-ranch' }),
  simple('dips', 'Jalapeño Cream', 150, 'C, G, J', '5', 'hausgemachter Dip, ca. 100 ml', { id: 'dip-jalapeno-cream' }),
  simple('dips', 'Onion Crisp', 150, 'C, J', '3, 5', 'hausgemachter Dip, ca. 100 ml', { id: 'dip-onion-crisp' }),
  simple('dips', 'Smoky Mayo', 150, 'C, J', '3, 5, 6, 7', 'hausgemachter Dip, ca. 100 ml', { id: 'dip-smoky-mayo' }),
  simple('dips', 'Chili Cheese', 150, 'C, G', undefined, 'Dip, ca. 100 ml', { id: 'dip-chili-cheese' }),

  // --- Milkshakes ------------------------------------------------------------
  simple('shakes', 'Classic Vanille', 490, 'G', undefined, 'Vanille Shake', { sizes: normalGross(490, 650) }),
  simple('shakes', 'Classic Erdbeere', 490, 'G', undefined, 'Erdbeer Shake', { sizes: normalGross(490, 650) }),
  simple('shakes', 'Classic Schokolade', 490, 'F, G', undefined, 'Schokoladen Shake', { sizes: normalGross(490, 650) }),
  simple('shakes', 'Spezial Lotus', 650, 'A, F, G', undefined, 'Vanille Shake, Lotus Creme, Lotus Kekse, Karamellschokolade', { sizes: normalGross(650, 790), highlight: true }),
  simple('shakes', 'Spezial Nutella Choc', 650, 'F, G, H', undefined, 'Schokoladen Shake mit Nutella und Schokoladenstücken', { sizes: normalGross(650, 790) }),
  simple('shakes', 'Spezial White Bueno', 650, 'A, F, G, H', undefined, 'Vanille Shake, weißer Bueno, weiße Schokolade', { sizes: normalGross(650, 790) }),
  simple('shakes', 'Spezial Oreo', 650, 'A, F, G', undefined, 'Vanille Shake mit Oreo Stücken', { sizes: normalGross(650, 790) }),
  simple('shakes', 'Spezial Strawberry White Choc', 650, 'F, G', undefined, 'Vanille Shake, Erdbeerstücke, Erdbeersoße, weiße Schokolade', { sizes: normalGross(650, 790) }),
  simple('shakes', 'Spezial Peanut Choc', 650, 'E, F, G', undefined, 'Schokoladen Shake, Erdnussbutter, Schokoladenstücke', { sizes: normalGross(650, 790) }),

  // --- Getränke --------------------------------------------------------------
  ...drinks,

  // --- Desserts --------------------------------------------------------------
  simple('desserts', 'Oreo Muffin', 390, 'A, C, F, G', undefined, 'Oreo Muffin'),
  simple('desserts', 'Lava Cake', 550, 'A, C, G', undefined, 'Lava Cake mit flüssigem Kern'),
  simple('desserts', 'Lotus Cheesecake', 590, 'A, F, G', undefined, 'Käsekuchen, Lotus-Creme, Lotus-Stücke'),
  simple('desserts', 'Chocolate Tiramisu', 590, 'A, C, F, G, H', '1, 2', 'Tiramisu, Nutella, Schokodrops'),
  simple('desserts', 'Kinder-Nutella Mini-Waffeln', 790, 'A, C, F, G, H', '1, 2', 'Mini-Waffeln, Erdbeeren, Nutella, Kinderriegel, Schokodrops'),
  simple('desserts', 'Apple-Lotus Mini-Waffeln', 790, 'A, C, F, G', '1, 2', 'Mini-Waffeln, frischer Apfel, Zucker & Zimt, weiße Schokodrops, Lotus-Creme, Lotus-Stücke'),
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const byId = new Map(products.map((p) => [p.id, p]));
export const getProduct = (id: string) => byId.get(id);

/** All option groups of a product, in the order they are shown */
export function getGroups(p: Product): OptionGroup[] {
  return [...(p.groups ?? []), ...(p.extras ? EXTRA_GROUPS : []), ...(p.menuUpgrade ? MENU_GROUPS : [])];
}

/** True when the product can be added without opening the configurator */
export function isQuickAdd(p: Product): boolean {
  return !p.sizes && getGroups(p).length === 0 && !(p.ingredients && p.ingredients.length > 1);
}

export const allergenLegend: [string, string][] = [
  ['A', 'Glutenhaltiges Getreide (produktbezogen z. B. Weizen/Gerste)'],
  ['B', 'Krebstiere'],
  ['C', 'Eier'],
  ['D', 'Fisch'],
  ['E', 'Erdnüsse'],
  ['F', 'Soja'],
  ['G', 'Milch einschließlich Laktose'],
  ['H', 'Schalenfrüchte (produktbezogene Art)'],
  ['I', 'Sellerie'],
  ['J', 'Senf'],
  ['K', 'Sesam'],
  ['L', 'Schwefeldioxid/Sulfite über 10 mg/kg bzw. 10 mg/l'],
  ['M', 'Lupinen'],
  ['N', 'Weichtiere'],
];

export const additiveLegend: [string, string][] = [
  ['1', 'mit Farbstoff'],
  ['2', 'mit Konservierungsstoff / konserviert'],
  ['3', 'mit Antioxidationsmittel'],
  ['4', 'mit Phosphat'],
  ['5', 'mit Geschmacksverstärker'],
  ['6', 'mit Süßungsmittel(n)'],
  ['7', 'enthält eine Phenylalaninquelle'],
  ['KOFF', 'erhöhter Koffeingehalt'],
];

export const allergenNote = 'Spurenhinweise des Herstellers werden nicht als regulär enthaltenes Allergen geführt.';
