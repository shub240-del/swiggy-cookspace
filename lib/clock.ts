/**
 * Demo clock. Slots are stored as (dayOffset, startMin) against a base day so a
 * seeded scenario is still bookable whenever an evaluator opens the prototype.
 *
 * Formatting is done with explicit arithmetic in IST rather than Intl so the
 * server and the client always render the same string.
 */

const IST_OFFSET_MIN = 330;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Placeholder base day used for the statically rendered HTML and the first
 * client render, so both match exactly. The real "today" is swapped in when the
 * plan store hydrates in the browser.
 */
export const STATIC_BASE_DAY_MS = Date.UTC(2026, 0, 1) - IST_OFFSET_MIN * 60_000;

/** Midnight IST of the day containing `nowMs`, as epoch ms. */
export function demoBaseDay(nowMs: number): number {
  const istMs = nowMs + IST_OFFSET_MIN * 60_000;
  const dayStartIst = Math.floor(istMs / 86_400_000) * 86_400_000;
  return dayStartIst - IST_OFFSET_MIN * 60_000;
}

export function slotStartMs(baseDayMs: number, dayOffset: number, startMin: number): number {
  return baseDayMs + dayOffset * 86_400_000 + startMin * 60_000;
}

function istParts(ms: number) {
  const d = new Date(ms + IST_OFFSET_MIN * 60_000);
  return {
    weekday: DAYS[d.getUTCDay()],
    day: d.getUTCDate(),
    month: MONTHS[d.getUTCMonth()],
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

export function formatTime(ms: number): string {
  const { hour, minute } = istParts(ms);
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const ampm = hour < 12 ? 'am' : 'pm';
  return minute === 0 ? `${h12} ${ampm}` : `${h12}:${String(minute).padStart(2, '0')} ${ampm}`;
}

export function formatDay(ms: number, baseDayMs: number): string {
  // Floor, not round: an 8 pm slot today is 0.83 days from midnight and must
  // still read "Today".
  const offset = Math.floor((ms - baseDayMs) / 86_400_000);
  if (offset === 0) return 'Today';
  if (offset === 1) return 'Tomorrow';
  const { weekday, day, month } = istParts(ms);
  return `${weekday} ${day} ${month}`;
}

export function formatSlotRange(startMs: number, durationMin: number, baseDayMs: number): string {
  const end = startMs + durationMin * 60_000;
  return `${formatDay(startMs, baseDayMs)}, ${formatTime(startMs)} – ${formatTime(end)}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}
