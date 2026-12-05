import type { CatalogueItem } from '@/lib/types';
import { rupees } from '@/lib/money';

/**
 * Grocery catalogue.
 *
 * Staples covered by the Department of Consumer Affairs Price Monitoring
 * Division carry a `govRef`: the pack price is the all-India average retail
 * price on {@link PRICE_AS_OF}, scaled to the pack size and rounded to the
 * nearest rupee. Everything else is an estimate and is labelled as one in the
 * UI. None of these are live Instamart prices.
 *
 * Source: https://fcainfoweb.nic.in/Default.aspx (All India Average Retail
 * Price, as on 05/12/2026).
 */
export const PRICE_AS_OF = '5 Dec 2026';
export const PRICE_SOURCE_LABEL = 'Dept. of Consumer Affairs, Price Monitoring Division';
export const PRICE_SOURCE_URL = 'https://fcainfoweb.nic.in/Default.aspx';

export const CATALOGUE: CatalogueItem[] = [
  // protein (no government series — estimates)
  it('chicken-curry-cut', 'Chicken, curry cut', 'g', 500, 140, 'protein'),
  it('mutton-curry-cut', 'Mutton, curry cut', 'g', 500, 400, 'protein'),
  // staples
  gov('rice-sona-masoori', 'Rice (everyday, loose)', 'g', 1000, 'staple', 'Rice', 47.96, 'kg'),
  it('poha-thick', 'Thick poha', 'g', 500, 45, 'staple'),
  gov('toor-dal', 'Toor dal', 'g', 500, 'staple', 'Tur/Arhar Dal', 137.3, 'kg'),
  it('kabuli-chana', 'Kabuli chana', 'g', 500, 85, 'staple'),
  it('peanuts-raw', 'Raw peanuts', 'g', 200, 50, 'staple'),
  it('sev-thin', 'Thin sev', 'g', 150, 30, 'other'),
  // produce
  gov('onion', 'Onion', 'g', 500, 'produce', 'Onion', 50.39, 'kg'),
  gov('tomato', 'Tomato', 'g', 500, 'produce', 'Tomato', 36.17, 'kg'),
  gov('potato', 'Potato', 'g', 1000, 'produce', 'Potato', 23.13, 'kg'),
  it('green-chilli', 'Green chilli', 'g', 50, 10, 'produce'),
  it('ginger-garlic-paste', 'Ginger garlic paste', 'g', 100, 40, 'produce'),
  it('coriander-leaves', 'Coriander leaves', 'g', 100, 15, 'produce'),
  it('curry-leaves', 'Curry leaves', 'g', 50, 10, 'produce'),
  it('lemon', 'Lemon', 'piece', 1, 6, 'produce'),
  it('pumpkin', 'Pumpkin', 'g', 500, 25, 'produce'),
  it('raw-banana', 'Raw banana', 'piece', 1, 10, 'produce'),
  gov('brinjal', 'Brinjal', 'g', 500, 'produce', 'Brinjal', 42.5, 'kg'),
  it('drumstick', 'Drumstick', 'piece', 1, 12, 'produce'),
  it('tamarind', 'Tamarind', 'g', 100, 25, 'produce'),
  it('dry-coconut', 'Dry coconut, grated', 'g', 100, 55, 'produce'),
  // dairy + oil
  it('curd', 'Curd', 'g', 200, 30, 'dairy'),
  it('ghee', 'Ghee', 'ml', 200, 150, 'dairy'),
  // DoCA quotes packed oil per kg; sunflower oil is ~0.92 kg per litre, so
  // 500 ml ≈ 0.46 kg.
  {
    ...gov('oil-sunflower', 'Sunflower oil', 'ml', 500, 'oil', 'Sunflower Oil (packed)', 190.85, 'kg'),
    packPricePaise: rupees(Math.round(190.85 * 0.46)),
  },
  // spices
  gov('salt', 'Salt, iodised', 'g', 1000, 'spice', 'Salt (pack, iodised)', 22.36, 'kg'),
  it('turmeric', 'Turmeric powder', 'g', 100, 35, 'spice'),
  it('chilli-powder', 'Red chilli powder', 'g', 100, 55, 'spice'),
  it('coriander-powder', 'Coriander powder', 'g', 100, 40, 'spice'),
  it('garam-masala', 'Garam masala', 'g', 50, 60, 'spice'),
  it('kala-masala', 'Kala masala (black masala blend)', 'g', 100, 90, 'spice'),
  it('chole-masala', 'Chole masala', 'g', 100, 65, 'spice'),
  it('sambar-powder', 'Sambar powder', 'g', 100, 60, 'spice'),
  it('panch-phoron', 'Panch phoron', 'g', 100, 50, 'spice'),
  it('mustard-seeds', 'Mustard seeds', 'g', 100, 25, 'spice'),
  it('cumin-seeds', 'Cumin seeds', 'g', 100, 60, 'spice'),
  gov('sugar', 'Sugar', 'g', 1000, 'spice', 'Sugar', 60.95, 'kg'),
  // one deliberately unpriced item so the UI has to handle it honestly
  {
    id: 'kokum',
    name: 'Kokum (dried)',
    unit: 'g',
    packSize: 50,
    packPricePaise: 0,
    category: 'spice',
    priced: false,
    source: 'demo-catalogue',
  },
];

function it(
  id: string,
  name: string,
  unit: CatalogueItem['unit'],
  packSize: number,
  priceRupees: number,
  category: CatalogueItem['category'],
): CatalogueItem {
  return {
    id,
    name,
    unit,
    packSize,
    packPricePaise: rupees(priceRupees),
    category,
    priced: true,
    source: 'demo-catalogue',
  };
}

/** A pack priced from the government all-India average for its commodity. */
function gov(
  id: string,
  name: string,
  unit: CatalogueItem['unit'],
  packSize: number,
  category: CatalogueItem['category'],
  commodity: string,
  perUnitRupees: number,
  per: 'kg' | 'litre',
): CatalogueItem {
  // packSize is in g or ml; the government series is per kg or litre.
  const price = Math.max(1, Math.round((perUnitRupees * packSize) / 1000));
  return {
    ...it(id, name, unit, packSize, price, category),
    govRef: { perUnitRupees, per, commodity, asOf: PRICE_AS_OF },
  };
}

const BY_ID = new Map(CATALOGUE.map((c) => [c.id, c]));

export function catalogueItem(id: string): CatalogueItem | undefined {
  return BY_ID.get(id);
}

/** How many catalogue items carry a cited government price. */
export const GOV_PRICED_COUNT = CATALOGUE.filter((c) => c.govRef).length;
