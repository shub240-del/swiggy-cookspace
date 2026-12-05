/**
 * A sample week on the menu board of a fictional mess (Chaithanya Mess,
 * Nandipur). Meal rows are what the mess cooks for its own members; the idle
 * rows are the hours Cookspace rents. Bookings are illustrative and match the
 * names used in the guided scenario.
 */
export const BOARD_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export type BoardCell =
  | { kind: 'meal'; text: string }
  | { kind: 'free' }
  | { kind: 'booked'; who: string; dish: string }
  | { kind: 'closed' };

export interface BoardRow {
  time: string;
  label: string;
  idle: boolean;
  cells: BoardCell[];
}

const meal = (text: string): BoardCell => ({ kind: 'meal', text });
const free: BoardCell = { kind: 'free' };
const closed: BoardCell = { kind: 'closed' };
const booked = (who: string, dish: string): BoardCell => ({ kind: 'booked', who, dish });

export const BOARD: BoardRow[] = [
  {
    time: '7 – 9:30',
    label: 'Breakfast',
    idle: false,
    cells: [meal('Poha, chai'), meal('Idli, chutney'), meal('Upma'), meal('Aloo paratha'), meal('Poha, chai'), meal('Puri bhaji'), meal('Dosa')],
  },
  {
    time: '12 – 2:30',
    label: 'Lunch',
    idle: false,
    cells: [meal('Dal, rice, bhindi'), meal('Rajma chawal'), meal('Sambar rice'), meal('Dal, rice, aloo'), meal('Kadhi chawal'), meal('Veg biryani'), meal('Chole, rice')],
  },
  {
    time: '3 – 6',
    label: 'Kitchen idle',
    idle: true,
    cells: [free, booked('Arjun + 3', 'Chole & jeera rice'), booked('Shreya + 5', 'Chicken curry & rice'), free, booked('Meera + 7', 'Sambar & rice'), free, free],
  },
  {
    time: '7:30 – 10',
    label: 'Dinner',
    idle: false,
    cells: [meal('Chapati, paneer'), meal('Egg curry, rice'), meal('Chapati, dal'), meal('Chicken curry'), meal('Chapati, mix veg'), meal('Fried rice'), closed],
  },
  {
    time: '10 – 11:30',
    label: 'Kitchen idle',
    idle: true,
    cells: [free, free, free, booked('Tara + 4', 'Poha'), free, booked('Imran + 2', 'Dalma'), free],
  },
];

/** Hours a day the mess cooks for itself, and hours it could rent (Mon–Sat). */
export const BOARD_HOURS = { service: 7.5, idle: 4.5 };
