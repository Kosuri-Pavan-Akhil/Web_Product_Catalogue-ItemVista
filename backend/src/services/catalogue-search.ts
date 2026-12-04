import type { Product } from '../integrations/fake-store.client.js';

// These aliases belong to Fake Store. A replacement provider should own its search metadata.
const productAliases: Record<number, string> = {
  1: 'fjällräven backpack, foldsack, laptop backpack, rucksack',
  2: "men's t-shirt, mens tshirt, men's tee, slim fit tee",
  3: "mens jacket, men's cotton jacket, cotton jacket",
  4: "mens slim fit, men's casual slim fit",
  5: 'dragon bracelet, chain bracelet, john hardy bracelet',
  6: 'micro pavé, micro pave, petite micropave',
  7: 'engagement ring, promise ring, solitaire ring',
  8: 'tunnel earrings, ear plugs, double flare plugs',
  9: 'wd elements, 2tb hdd, portable hard drive, external hdd',
  10: 'sandisk ssd, 1 tb ssd, 1tb solid state drive',
  11: 'silicon power a55, 256 gb ssd, 256gb solid state drive',
  12: 'ps4 hard drive, playstation 4 drive, 4 tb external hdd',
  13: 'acer monitor, sb220q, 21.5 inch monitor, 1080p ips monitor',
  14: 'samsung ultrawide, chg90, 49 inch curved monitor, 144hz qled monitor',
  15: "women's snowboard jacket, 3 in 1 jacket, women's winter coat",
  16: "women's biker jacket, moto jacket, faux leather jacket",
  17: "women's windbreaker, striped raincoat, women's rain jacket",
  18: "women's boat neck top, boatneck top, mbj short sleeve top",
  19: "moisture wicking shirt, women's performance tee, opna v neck",
  20: "women's cotton tee, womens tshirt, graphic v neck tee",
};

// Keys are full, normalized queries. A standalone 'men' or 'women' stays a text search.
const categoryAliases = new Map([
  ['men clothing', "men's clothing"],
  ['menswear', "men's clothing"],
  ['men apparel', "men's clothing"],
  ['women clothing', "women's clothing"],
  ['womenswear', "women's clothing"],
  ['women apparel', "women's clothing"],
  ['jewellery', 'jewelery'],
  ['electronics', 'electronics'],
  ['electronic products', 'electronics'],
  ['electronic devices', 'electronics'],
]);

function searchWords(text: string): string[] {
  // Normalize spelling variants before comparing complete words.
  const normalized = text
    .normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/\b(women|men)(?:['\u2019]?s)?\b/g, '$1')
    .replace(/\b(?:t[\s-]*shirts?|tees?)\b/g, 'tshirt')
    .replace(/\bsolid[\s-]+state[\s-]+drives?\b/g, 'ssd')
    .replace(/\b(?:hard[\s-]+disk[\s-]+drives?|hard[\s-]+drives?)\b/g, 'hdd')
    .replace(/\bplay[\s-]*station[\s-]*4\b/g, 'ps4')
    .replace(/\bjewel(?:l?ery|ry)\b/g, 'jewellery')
    .replace(/\b(\d+(?:\.\d+)?)[\s-]*(tb|gb|hz|inch)(?:es\b|\b)/g, '$1$2');
  return normalized.match(/[\p{L}\p{N}]+(?:\.[0-9]+[\p{L}]*)?/gu) ?? [];
}

export function matchCatalogueProducts(products: Product[], term: string): Product[] {
  const words = searchWords(term);
  if (words.length === 0) return [];

  const category = categoryAliases.get(words.join(' '));
  if (category) return products.filter(product => product.category === category);

  return products.filter(product => {
    const searchableWords = new Set(searchWords([
      product.title, product.description, productAliases[product.id] ?? '',
    ].join(' ')));
    return words.every(word => searchableWords.has(word));
  });
}
