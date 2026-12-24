import { inr } from '../data.js';

const OPTIONS = {
  london: ['ganache depth', 'caramel swirls', 'chocolate shards', 'gold leaf'],
  tiramisu: ['cocoa finish', 'mascarpone pipes', 'inscription'],
  mango: ['mango glaze', 'fruit load', 'inscription'],
  cherry: ['cherry glaze', 'litchi cream', 'inscription'],
  thandai: ['saffron soak', 'pistachio', 'rose'],
  fig: ['fig slices', 'almond crunch', 'loaf or round'],
  cookie: ['chip load', 'dome colour', 'inscription'],
  party: ['tier count', 'berry wreath', 'gold leaf'],
  kunafa: ['gift note', 'box count'],
  tin: ['gift note', 'tin size'],
  brownie: ['gift note', 'box count'],
  dip: ['gift note', 'dip warmth on delivery'],
};

export const WEIGHTS = [
  { id: '500g', label: '500g', mult: '1.0x', factor: 1 },
  { id: '1kg', label: '1kg', mult: '1.8x', factor: 1.8 },
  { id: '1.5kg', label: '1.5kg', mult: '2.6x', factor: 2.6 },
];

export const TIERS = [
  { id: 'single', label: 'Single Tier', extra: 0 },
  { id: 'two', label: 'Two-Tier', extra: 600, hint: '+₹600' },
  { id: 'tub', label: 'Dessert Tub', extra: 0 },
  { id: 'loaf', label: 'Tea Loaf', extra: 0 },
];

export const GLAZES = [
  { id: 'ganache', name: 'Ganache', color: '#2B120A' },
  { id: 'ivory', name: 'Ivory', color: '#F6E7D4' },
  { id: 'blush', name: 'Blush', color: '#E7A0B4' },
  { id: 'mango', name: 'Mango', color: '#F29A1F' },
  { id: 'cherry', name: 'Cherry', color: '#9E1428' },
  { id: 'pistachio', name: 'Pistachio', color: '#7FA04A' },
  { id: 'saffron', name: 'Saffron', color: '#E2B04A' },
  { id: 'cocoa', name: 'Cocoa', color: '#5C3317' },
];

const LOOKS = {
  london: { sponge: 'cocoa', filling: 'caramel', frosting: 'ganache', drip: true, base: '#5C3318', cream: '#F4E4D4', toppings: 'shards', glaze: '#2B120A' },
  tiramisu: { sponge: 'espresso', filling: 'mascarpone', frosting: 'mascarpone', base: '#C4A06A', cream: '#F7F0E6', toppings: 'none', glaze: '#4A2A1A' },
  mango: { filling: 'mango', frosting: 'mango', base: '#F6D48A', cream: '#FFF8EC', toppings: 'none', glaze: '#F29A1F' },
  cherry: { frosting: 'cherry', cherries: true, base: '#F0D0D4', cream: '#FFF6F7', toppings: 'berries', glaze: '#9E1428' },
  thandai: { frosting: 'mascarpone', pistachios: true, base: '#F3E2C4', cream: '#FFF9F0', toppings: 'pistachios', glaze: '#E2B04A' },
  fig: { frosting: 'fig', base: '#E4C09A', cream: '#F8E8D8', toppings: 'none', glaze: '#8A5A3C' },
  cookie: { frosting: 'vanilla', chips: true, base: '#E8C27A', cream: '#FFF3DE', toppings: 'none', glaze: '#D9A55C' },
  party: { frosting: 'cocoa', macarons: true, gold: true, base: '#F7D5C8', cream: '#FFF8F4', toppings: 'gold', glaze: '#2B120A' },
  kunafa: { sponge: 'cocoa', filling: 'caramel', frosting: 'ganache', drip: true, base: '#E7B15A', cream: '#F8E6C8', toppings: 'pistachios', glaze: '#3A2418' },
  tin: { frosting: 'vanilla', chips: true, base: '#E2B15C', cream: '#F8E6C8', toppings: 'none', glaze: '#C9843A' },
  brownie: { sponge: 'cocoa', filling: 'caramel', frosting: 'ganache', drip: true, base: '#4A2C1C', cream: '#6A4030', toppings: 'none', glaze: '#2B130B' },
  dip: { frosting: 'vanilla', chips: true, base: '#E6C07A', cream: '#F8E7CC', toppings: 'shards', glaze: '#3A2418' },
};

function layersOf(fixed) {
  return String(fixed || '').split('|').map((part) => part.trim()).filter(Boolean);
}

function finishItem(row) {
  const flag = row.customizable;
  const customizable = flag === true || flag === 'yes' || flag === 'true' || flag === '1';
  const layers = layersOf(row.fixed);
  return {
    id: row.id,
    shelf: Number(row.shelf) || 1,
    name: row.name,
    price: Number(row.price) || 0,
    weight: row.weight || '500g',
    style: row.style || 'party',
    desc: row.desc || '',
    layers,
    customizable,
    options: OPTIONS[row.style] || OPTIONS[row.id] || ['weight', 'inscription', 'glaze colour'],
    color: row.color || '#F4E7D4',
    accent: row.accent || '#4A2E21',
    type: row.type || 'cake',
  };
}

export const DEFAULT_MENU_ITEMS = [
  { id: 'london', shelf: 1, name: 'London Viral Cake', price: 750, weight: '500g', style: 'london', desc: 'Dark cocoa sponge, salted caramel and a ganache drip finished with caramel swirls and chocolate shards.', fixed: 'Eggless dark cocoa sponge|Salted caramel|Biscoff crunch|Dark chocolate ganache drip|Caramel rosettes and chocolate shards', customizable: true, color: '#6B3A24', accent: '#D08C3F', type: 'cake' },
  { id: 'tiramisu', shelf: 1, name: 'Classic Tiramisu', price: 850, weight: '500g', style: 'tiramisu', desc: 'Espresso-soaked eggless sponge layered with whipped mascarpone and a cocoa finish.', fixed: 'Espresso-soaked eggless sponge|Whipped mascarpone|Cocoa dust', customizable: true, color: '#C4A574', accent: '#4A2A1A', type: 'cake' },
  { id: 'mango', shelf: 1, name: 'Mango Misu', price: 900, weight: '500g', style: 'mango', desc: 'Alphonso mango cream and mascarpone pillows on an eggless sponge, under a fruit glaze.', fixed: 'Eggless vanilla sponge|Alphonso mango cream|Mascarpone pillows|Mango glaze and fresh cubes', customizable: true, color: '#F6C453', accent: '#F29A1F', type: 'cake' },
  { id: 'cherry', shelf: 1, name: 'Cherry & Litchi Misu', price: 900, weight: '500g', style: 'cherry', desc: 'Litchi mascarpone and a cherry glaze on eggless sponge, topped with glazed cherries.', fixed: 'Eggless sponge|Litchi mascarpone|Cherry glaze|Glazed cherries', customizable: true, color: '#E7A0AE', accent: '#9E1428', type: 'cake' },
  { id: 'thandai', shelf: 2, name: 'Thandai Tres Leches', price: 850, weight: '500g', style: 'thandai', desc: 'Milk sponge soaked in saffron, fennel and cardamom thandai, with pistachio and rose.', fixed: 'Eggless milk sponge|Saffron fennel thandai soak|Saffron cream rosettes|Pistachio slivers and rose petals', customizable: true, color: '#F0D7A4', accent: '#C9843A', type: 'cake' },
  { id: 'fig', shelf: 2, name: 'Fig & Almond Tea Cake', price: 700, weight: '500g', style: 'fig', desc: 'Brown-butter almond crumb with roasted fig, baked under a rustic dome.', fixed: 'Brown butter almond crumb|Roasted fig|Cinnamon crumb dome|Fig slices and roasted almonds', customizable: true, color: '#C9843A', accent: '#6B2145', type: 'cake' },
  { id: 'cookie', shelf: 2, name: 'Butter Choc-Chip Cake', price: 700, weight: '500g', style: 'cookie', desc: 'Brown-butter sponge under a golden cookie dome, studded with dark chocolate chunks.', fixed: 'Brown butter eggless sponge|Vanilla custard|Golden cookie dome|Dark chocolate chunks', customizable: true, color: '#E2B15A', accent: '#2E160D', type: 'cake' },
  { id: 'party', shelf: 2, name: 'Eggless Celebration Cake', price: 899, weight: '500g', style: 'party', desc: 'Vanilla celebration cake with a berry wreath, cream dollops and edible gold.', fixed: 'Eggless vanilla sponge|Whipped cream|Berry wreath|Cream dollops and gold leaf', customizable: true, color: '#F4D5C8', accent: '#B0122B', type: 'cake' },
  { id: 'kunafa', shelf: 3, name: 'Dubai Kunafa Chocolate', price: 400, weight: '9 pcs', style: 'kunafa', desc: 'Crispy kunafa, pistachio cream and milk chocolate. Box of 9 pieces.', fixed: 'Crispy kunafa|Pistachio cream|Milk chocolate|Box of 9 pieces', customizable: false, color: '#E7B15A', accent: '#3A2418', type: 'box' },
  { id: 'tin', shelf: 3, name: 'Half n Half Cookie Tin', price: 750, weight: '500g', style: 'tin', desc: 'A 500g tin split between brown-butter chocolate chip and cocoa cookies.', fixed: 'Brown butter chocolate chip cookies|Cocoa cookies|500g tin', customizable: false, color: '#E2B15C', accent: '#8C6249', type: 'box' },
  { id: 'brownie', shelf: 3, name: 'Fudgy Confetti Brownies', price: 400, weight: '9 pcs', style: 'brownie', desc: 'Eggless fudge brownies with confetti chocolate. Box of 9 pieces.', fixed: 'Eggless fudge brownie|Confetti chocolate|Box of 9 pieces', customizable: false, color: '#5C3317', accent: '#2B130B', type: 'box' },
  { id: 'dip', shelf: 3, name: 'Cookie + Choc Dip', price: 300, weight: 'Box', style: 'dip', desc: 'Eggless cookies packed with a warm chocolate dip.', fixed: 'Eggless cookies|Warm chocolate dip|Gift box', customizable: false, color: '#E6C07A', accent: '#4A2E21', type: 'box' },
].map(finishItem);

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const src = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') { cell += '"'; i += 1; }
        else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  const kept = rows.filter((r) => r.some((c) => String(c).trim()));
  if (!kept.length) return [];
  const header = kept[0].map((h) => h.trim());
  return kept.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));
}

export function cakeState(item) {
  const look = LOOKS[item?.style] || LOOKS.party;
  return {
    size: 'medium',
    sponge: look.sponge || 'vanilla',
    filling: look.filling || 'cream',
    frosting: look.frosting || 'vanilla',
    message: '',
    cherries: !!look.cherries,
    pistachios: !!look.pistachios,
    chips: !!look.chips,
    macarons: !!look.macarons,
    drip: !!look.drip,
    gold: !!look.gold,
  };
}

export function builderProps(item, glaze) {
  const look = LOOKS[item?.style] || LOOKS.party;
  return {
    baseColor: look.base,
    creamColor: look.cream,
    glazeColor: glaze || look.glaze,
    toppings: look.toppings,
  };
}

export function defaultGlaze(item) {
  return (LOOKS[item?.style] || LOOKS.party).glaze;
}

export function quoteTotal(item, { factor = 1, tierExtra = 0, sugarFree = false, addons = [] } = {}) {
  const add = addons.reduce((sum, addon) => sum + (Number(addon.price) || 0), 0);
  return Math.round((Number(item?.price) || 0) * factor + (tierExtra || 0) + (sugarFree ? 150 : 0) + add);
}

export function formatInr(n) {
  return inr(n);
}

export async function loadMenuCatalog() {
  try {
    const res = await fetch('/coco-essence-menu.csv', { cache: 'no-store' });
    if (!res.ok) throw new Error(`Menu CSV responded ${res.status}`);
    const text = await res.text();
    const rows = parseCsv(text).filter((row) => row.id && row.name);
    if (!rows.length) throw new Error('Menu CSV was empty');
    return rows.map(finishItem);
  } catch {
    return DEFAULT_MENU_ITEMS;
  }
}
