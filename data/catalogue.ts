import type { CatalogueItem } from '@/lib/types';
import { rupees } from '@/lib/money';

/**
 * Demo grocery catalogue. Pack sizes are deliberately coarser than recipe
 * quantities so checkout reflects what the group actually buys, not what the
 * recipe needs. Prices are illustrative fixtures, not live Instamart prices.
 */
export const CATALOGUE: CatalogueItem[] = [
  // protein
  it('chicken-curry-cut', 'Chicken, curry cut', 'g', 500, 140, 'protein'),
  it('mutton-curry-cut', 'Mutton, curry cut', 'g', 500, 320, 'protein'),
  // staples
  it('rice-sona-masoori', 'Sona masoori rice', 'g', 1000, 70, 'staple'),
  it('poha-thick', 'Thick poha', 'g', 500, 45, 'staple'),
  it('toor-dal', 'Toor dal', 'g', 500, 85, 'staple'),
  it('kabuli-chana', 'Kabuli chana', 'g', 500, 75, 'staple'),
  it('peanuts-raw', 'Raw peanuts', 'g', 200, 60, 'staple'),
  it('sev-thin', 'Thin sev', 'g', 150, 25, 'other'),
  // produce
  it('onion', 'Onion', 'g', 500, 30, 'produce'),
  it('tomato', 'Tomato', 'g', 500, 35, 'produce'),
  it('potato', 'Potato', 'g', 1000, 40, 'produce'),
  it('green-chilli', 'Green chilli', 'g', 50, 15, 'produce'),
  it('ginger-garlic-paste', 'Ginger garlic paste', 'g', 100, 45, 'produce'),
  it('coriander-leaves', 'Coriander leaves', 'g', 100, 20, 'produce'),
  it('curry-leaves', 'Curry leaves', 'g', 50, 10, 'produce'),
  it('lemon', 'Lemon', 'piece', 1, 8, 'produce'),
  it('pumpkin', 'Pumpkin', 'g', 500, 30, 'produce'),
  it('raw-banana', 'Raw banana', 'piece', 1, 15, 'produce'),
  it('brinjal', 'Brinjal', 'g', 500, 40, 'produce'),
  it('drumstick', 'Drumstick', 'piece', 1, 12, 'produce'),
  it('tamarind', 'Tamarind', 'g', 100, 28, 'produce'),
  it('dry-coconut', 'Dry coconut, grated', 'g', 100, 55, 'produce'),
  // dairy + oil
  it('curd', 'Curd', 'g', 200, 30, 'dairy'),
  it('ghee', 'Ghee', 'ml', 200, 130, 'dairy'),
  it('oil-sunflower', 'Sunflower oil', 'ml', 500, 85, 'oil'),
  // spices
  it('salt', 'Salt', 'g', 1000, 25, 'spice'),
  it('turmeric', 'Turmeric powder', 'g', 100, 35, 'spice'),
  it('chilli-powder', 'Red chilli powder', 'g', 100, 55, 'spice'),
  it('coriander-powder', 'Coriander powder', 'g', 100, 45, 'spice'),
  it('garam-masala', 'Garam masala', 'g', 50, 60, 'spice'),
  it('kala-masala', 'Kala masala (black masala blend)', 'g', 100, 90, 'spice'),
  it('chole-masala', 'Chole masala', 'g', 100, 65, 'spice'),
  it('sambar-powder', 'Sambar powder', 'g', 100, 60, 'spice'),
  it('panch-phoron', 'Panch phoron', 'g', 100, 50, 'spice'),
  it('mustard-seeds', 'Mustard seeds', 'g', 100, 30, 'spice'),
  it('cumin-seeds', 'Cumin seeds', 'g', 100, 48, 'spice'),
  it('sugar', 'Sugar', 'g', 1000, 48, 'spice'),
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

const BY_ID = new Map(CATALOGUE.map((c) => [c.id, c]));

export function catalogueItem(id: string): CatalogueItem | undefined {
  return BY_ID.get(id);
}
