import type { ArtKey } from '../art/Produce';
import type { Crop } from './types';

type Entry = {
  art: ArtKey;
  /** The name in Hindi. */
  hi: string;
  /** Every name people use for it, in English letters. */
  names: string[];
  /** Months of the usual Indian harvest, 1 = January. Left out for things sold all year. */
  months?: number[];
};

export const BOOK: Entry[] = [
  { art: 'tomato', hi: 'टमाटर', names: ['tomato', 'tamatar', 'tameta'], months: [11, 12, 1, 2, 3] },
  { art: 'onion', hi: 'प्याज़', names: ['onion', 'pyaz', 'pyaaz', 'kanda', 'shallot'], months: [11, 12, 1, 3, 4, 5] },
  { art: 'potato', hi: 'आलू', names: ['potato', 'aloo', 'alu', 'batata'], months: [12, 1, 2, 3] },
  { art: 'brinjal', hi: 'बैंगन', names: ['brinjal', 'eggplant', 'aubergine', 'baingan', 'vangi'], months: [10, 11, 12, 1, 2] },
  { art: 'cauliflower', hi: 'फूलगोभी', names: ['cauliflower', 'gobi', 'gobhi', 'phool gobhi', 'flower'], months: [10, 11, 12, 1, 2] },
  { art: 'cabbage', hi: 'पत्तागोभी', names: ['cabbage', 'patta gobhi', 'kobi'], months: [11, 12, 1, 2, 3] },
  { art: 'beetroot', hi: 'चुकंदर', names: ['beetroot', 'beet', 'chukandar'], months: [10, 11, 12, 1, 2, 3] },
  { art: 'carrot', hi: 'गाजर', names: ['carrot', 'gajar'], months: [11, 12, 1, 2, 3] },
  { art: 'okra', hi: 'भिंडी', names: ['okra', 'bhindi', 'lady finger', 'ladyfinger', 'ladys finger'], months: [3, 4, 5, 6, 7, 8, 9] },
  { art: 'gourd', hi: 'लौकी', names: ['bottle gourd', 'lauki', 'dudhi', 'gourd'], months: [3, 4, 5, 6, 7, 8, 9] },
  { art: 'peas', hi: 'मटर', names: ['green peas', 'pea', 'matar', 'mutter'], months: [11, 12, 1, 2, 3] },
  { art: 'drumstick', hi: 'सहजन', names: ['drumstick', 'moringa', 'sahjan', 'shevga'], months: [2, 3, 4, 5] },
  { art: 'spinach', hi: 'पालक', names: ['spinach', 'palak'], months: [10, 11, 12, 1, 2, 3] },
  { art: 'methi', hi: 'मेथी', names: ['methi', 'fenugreek leaf', 'fenugreek', 'kasuri methi'], months: [11, 12, 1, 2, 3] },
  { art: 'coriander', hi: 'धनिया', names: ['coriander', 'coriander leaf', 'fresh coriander', 'dhaniya', 'dhania', 'cilantro', 'kothimbir'], months: [10, 11, 12, 1, 2, 3] },
  { art: 'curryleaf', hi: 'कड़ी पत्ता', names: ['curry leaf', 'kadi patta', 'kadipatta'] },
  { art: 'greenchilli', hi: 'हरी मिर्च', names: ['green chilli', 'green chili', 'hari mirch', 'chilli', 'chili'] },
  { art: 'garlic', hi: 'लहसुन', names: ['garlic', 'lahsun', 'lasun'], months: [2, 3, 4] },
  { art: 'ginger', hi: 'अदरक', names: ['ginger', 'adrak', 'ginger root'], months: [12, 1, 2] },
  { art: 'corn', hi: 'मक्का', names: ['corn', 'maize', 'makka', 'bhutta', 'sweet corn'], months: [7, 8, 9, 10] },
  { art: 'capsicum', hi: 'शिमला मिर्च', names: ['capsicum', 'bell pepper', 'shimla mirch'], months: [11, 12, 1, 2, 3] },
  { art: 'cucumber', hi: 'खीरा', names: ['cucumber', 'kheera', 'kakdi'], months: [3, 4, 5, 6] },
  { art: 'radish', hi: 'मूली', names: ['radish', 'mooli', 'muli'], months: [10, 11, 12, 1, 2] },
  { art: 'pumpkin', hi: 'कद्दू', names: ['pumpkin', 'kaddu', 'bhopla'], months: [9, 10, 11, 12] },
  { art: 'gourd', hi: 'करेला', names: ['bitter gourd', 'karela', 'bitter melon'], months: [4, 5, 6, 7, 8, 9] },
  { art: 'potato', hi: 'शकरकंद', names: ['sweet potato', 'shakarkand'], months: [11, 12, 1, 2] },
  { art: 'coconut', hi: 'नारियल', names: ['coconut', 'nariyal', 'grated coconut', 'coconut milk'] },
  { art: 'lemon', hi: 'नींबू', names: ['lemon', 'lime', 'nimbu', 'lemon juice'], months: [2, 3, 4, 5] },
  { art: 'mango', hi: 'आम', names: ['mango', 'aam'], months: [4, 5, 6, 7] },
  { art: 'banana', hi: 'केला', names: ['banana', 'kela'] },
  { art: 'apple', hi: 'सेब', names: ['apple', 'seb'], months: [8, 9, 10, 11] },
  { art: 'sugarcane', hi: 'गन्ना', names: ['sugarcane', 'sugar cane', 'ganna'], months: [11, 12, 1, 2, 3, 4] },
  { art: 'cotton', hi: 'कपास', names: ['cotton', 'kapas'], months: [10, 11, 12, 1] },

  { art: 'wheat', hi: 'गेहूँ', names: ['wheat', 'gehu', 'gehun'], months: [3, 4, 5] },
  { art: 'rice', hi: 'चावल', names: ['rice', 'chawal', 'basmati', 'basmati rice'], months: [10, 11, 12] },
  { art: 'barley', hi: 'जौ', names: ['barley', 'jau'], months: [3, 4] },
  { art: 'soybean', hi: 'सोयाबीन', names: ['soybean', 'soya bean', 'soya', 'soyabean'], months: [9, 10, 11] },
  { art: 'millet', hi: 'बाजरा', names: ['millet', 'bajra', 'pearl millet'], months: [9, 10, 11] },
  { art: 'jowar', hi: 'ज्वार', names: ['jowar', 'sorghum'], months: [10, 11, 2, 3] },
  { art: 'oats', hi: 'जई', names: ['oat'] },
  { art: 'lentils', hi: 'दाल', names: ['lentil', 'dal', 'daal', 'toor dal', 'tur dal', 'masoor dal', 'urad dal', 'chana dal', 'pigeon pea'] },
  { art: 'greengram', hi: 'मूंग', names: ['green gram', 'moong', 'mung', 'moong dal', 'mung bean'] },
  { art: 'chickpea', hi: 'चना', names: ['chickpea', 'chana', 'chole', 'kabuli chana', 'garbanzo'] },
  { art: 'kidneybean', hi: 'राजमा', names: ['kidney bean', 'rajma'] },
  { art: 'peanuts', hi: 'मूंगफली', names: ['peanuts', 'groundnut', 'moongphali', 'shengdana'], months: [10, 11, 12] },
  { art: 'flour', hi: 'आटा', names: ['flour', 'atta', 'wheat flour', 'maida'] },
  // Only here so that a recipe asking for them is not offered plain rice or wheat flour.
  { art: 'flour', hi: 'बेसन', names: ['gram flour', 'besan', 'chickpea flour'] },
  { art: 'flour', hi: 'चावल का आटा', names: ['rice flour'] },
  { art: 'rice', hi: 'पोहा', names: ['flattened rice', 'poha', 'beaten rice'] },
  { art: 'sugar', hi: 'चीनी', names: ['sugar', 'cheeni', 'jaggery', 'gud'] },
  { art: 'salt', hi: 'नमक', names: ['salt', 'namak'] },
  { art: 'coffee', hi: 'कॉफ़ी', names: ['coffee bean', 'coffee'] },
  { art: 'tealeaf', hi: 'चाय पत्ती', names: ['tea leaf', 'tea', 'chai', 'chai patti'] },
  { art: 'oil', hi: 'तेल', names: ['cooking oil', 'oil', 'tel', 'vegetable oil', 'mustard oil', 'sunflower oil', 'groundnut oil', 'peanut oil', 'coconut oil', 'olive oil'] },
  { art: 'honey', hi: 'शहद', names: ['honey', 'shahad'] },

  { art: 'milk', hi: 'दूध', names: ['milk', 'doodh', 'dudh'] },
  { art: 'curd', hi: 'दही', names: ['curd', 'yogurt', 'yoghurt', 'dahi'] },
  { art: 'paneer', hi: 'पनीर', names: ['paneer', 'cottage cheese'] },
  { art: 'butter', hi: 'मक्खन', names: ['butter', 'makhan'] },
  { art: 'cheese', hi: 'चीज़', names: ['cheese'] },
  { art: 'ghee', hi: 'घी', names: ['ghee', 'clarified butter'] },
  { art: 'eggs', hi: 'अंडे', names: ['egg', 'anda', 'ande'] },

  { art: 'turmeric', hi: 'हल्दी', names: ['turmeric powder', 'turmeric', 'haldi'] },
  { art: 'chillipowder', hi: 'लाल मिर्च पाउडर', names: ['red chilli powder', 'red chili powder', 'chilli powder', 'chili powder', 'lal mirch powder', 'kashmiri red chilli powder'] },
  { art: 'chilli', hi: 'सूखी लाल मिर्च', names: ['dry red chilli', 'dry red chili', 'dried red chilli', 'dried red chili', 'dry red chillies', 'dry red chilies', 'red chilli', 'red chili', 'lal mirch'] },
  { art: 'corianderpowder', hi: 'धनिया पाउडर', names: ['coriander powder', 'dhaniya powder', 'dhania powder', 'coriander seed'] },
  { art: 'gingerpowder', hi: 'सोंठ', names: ['dry ginger powder', 'ginger powder', 'sonth', 'saunth', 'dry ginger'] },
  { art: 'mustardpowder', hi: 'राई पाउडर', names: ['mustard powder', 'rai powder'] },
  { art: 'mustardseed', hi: 'राई', names: ['mustard seed', 'mustard', 'rai', 'sarson'] },
  { art: 'cumin', hi: 'जीरा', names: ['cumin seed', 'cumin', 'jeera', 'zeera', 'cumin powder'] },
  { art: 'pepper', hi: 'काली मिर्च', names: ['black pepper', 'black peppercorn', 'peppercorn', 'pepper', 'kali mirch'] },
  { art: 'cloves', hi: 'लौंग', names: ['clove', 'laung'] },
  { art: 'cardamom', hi: 'इलायची', names: ['cardamom', 'elaichi', 'green cardamom'] },
  { art: 'bayleaf', hi: 'तेज पत्ता', names: ['bay leaf', 'tej patta'] },
  { art: 'hing', hi: 'हींग', names: ['asafoetida', 'hing', 'asafetida'] },
  { art: 'tamarind', hi: 'इमली', names: ['tamarind', 'imli', 'tamarind paste'] },
  { art: 'masala', hi: 'गरम मसाला', names: ['garam masala', 'masala', 'sambar powder', 'pav bhaji masala', 'cinnamon', 'spice'] },
];

const IRREGULAR: Record<string, string> = { leaves: 'leaf', tomatoes: 'tomato', potatoes: 'potato', mangoes: 'mango', chillies: 'chilli', chilies: 'chili', radishes: 'radish' };
const KEEP_S = new Set(['asparagus', 'hummus', 'citrus', 'molasses']);
const singular = (word: string) =>
  IRREGULAR[word] ?? (word.length > 3 && word.endsWith('s') && !word.endsWith('ss') && !KEEP_S.has(word) ? word.slice(0, -1) : word);

/** Lower case, single spaces, no brackets, and no plurals: "Okra (Bhindi)" becomes "okra bhindi". */
export const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{M}\p{N} ]+/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(singular)
    .join(' ');

const LOOKUP = BOOK.flatMap((entry) => entry.names.map((name) => ({ name: plain(name), entry })))
  // Longest first, so "ginger powder" is not read as ginger.
  .sort((a, b) => b.name.length - a.name.length);

const remembered = new Map<string, Entry | null>();

/** Finds what a crop is from its name, however the farmer or a recipe spelled it. */
export function bookFor(name: string): Entry | null {
  const known = remembered.get(name);
  if (known !== undefined) return known;
  const text = ` ${plain(name)} `;
  const found = LOOKUP.find((item) => text.includes(` ${item.name} `))?.entry ?? null;
  remembered.set(name, found);
  return found;
}

const TYPE_ART: Record<string, ArtKey> = { dairy: 'milk', grocery: 'oil', spice: 'masala', vegetable: 'crate', fruit: 'crate', crop: 'wheat' };
export const artFor = (name: string, type = ''): ArtKey => bookFor(name)?.art ?? TYPE_ART[type] ?? 'crate';

export const isInSeason = (name: string, month = new Date().getMonth() + 1) => bookFor(name)?.months?.includes(month) ?? false;

/** Whether there is a photo to try. When it fails to load, the drawing is shown instead. */
export const hasPhoto = (url?: string) => !!url && /^https:/.test(url);

/** The types a crop can have, in the order the shop lists them. */
export const TYPES: Record<string, string> = {
  vegetable: 'Vegetables',
  fruit: 'Fruit',
  dairy: 'Dairy and eggs',
  crop: 'Grains and pulses',
  spice: 'Spices',
  grocery: 'Groceries',
};

export const typeRank = (type: string) => {
  const index = Object.keys(TYPES).indexOf(type);
  return index < 0 ? Object.keys(TYPES).length : index;
};

export const isSoldOut = (crop: Pick<Crop, 'stock'>) => crop.stock === 0;

/** Searches English, Hindi and everyday names, the type and the farmer. */
export function searchCrops<T extends Crop>(crops: T[], query: string): T[] {
  const words = plain(query);
  const raw = query.trim().normalize('NFKD');
  if (!words) return crops;
  return crops.filter((crop) => {
    const entry = bookFor(crop.name);
    return (
      plain(crop.name).includes(words) ||
      entry?.names.some((name) => plain(name).startsWith(words)) ||
      entry?.hi.normalize('NFKD').includes(raw) ||
      crop.type.startsWith(words) ||
      plain(crop.farmerName ?? '').includes(words)
    );
  });
}

export type Match = { ingredient: string; crop: Crop | null };

/** For each ingredient, the crop to buy: in stock first, then the cheapest. */
export function matchIngredients(ingredients: string[], crops: Crop[]): Match[] {
  const used = new Set<string>();
  const result: Match[] = [];
  for (const ingredient of ingredients) {
    const entry = bookFor(ingredient);
    const words = plain(ingredient);
    const options = crops
      .filter((crop) => (entry ? bookFor(crop.name) === entry : ` ${plain(crop.name)} `.includes(` ${words} `)))
      .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)) || a.price - b.price);
    const crop = options[0] ?? null;
    const key = crop?._id ?? words;
    if (used.has(key)) continue;
    used.add(key);
    result.push({ ingredient, crop: crop && !isSoldOut(crop) ? crop : null });
  }
  return result;
}
