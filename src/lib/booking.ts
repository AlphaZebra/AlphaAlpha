// Call slots offered by the BookingForm, from src/data/booking.json: every listed day at every
// listed time, in the given time zone. Used both to draw the form and, in the `booking` Action,
// to check that a requested slot is real and still in the future.
import raw from '../data/booking.json' with { type: 'json' };

export interface Slot {
  id: string;        // start time as an ISO string in UTC; the form's value
  start: Date;
  day: string;       // "Mon, Dec 7"
  time: string;      // "9 AM EST"
  label: string;     // "Mon, Dec 7 at 9 AM EST"
}

const { timeZone, noticeHours } = raw;
// Sorted and de-duplicated, so the order days and times are entered in (in Keystatic's Booking
// times screen or by hand) doesn't matter. Days past are hidden by the form, not removed here.
const days = [...new Set(raw.days)].sort();
const times = [...new Set(raw.times)].sort();

// The UTC instant when the clock in `timeZone` shows this date and time. Correct across
// daylight-saving changes: the zone's offset is read for that moment, not assumed.
function zonedToUtc(date: string, time: string): Date {
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  const offsetAt = (ms: number) => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
        .formatToParts(ms)
        .map((p) => [p.type, p.value]),
    );
    return Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute) - ms;
  };
  const guess = wall - offsetAt(wall);
  return new Date(wall - offsetAt(guess));
}

const dayFormat = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', month: 'short', day: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: 'numeric', timeZoneName: 'short' });
const formatTime = (d: Date) => timeFormat.format(d).replace(':00', '');

export const slots: Slot[] = days.flatMap((date) =>
  times.map((time) => {
    const start = zonedToUtc(date, time);
    const day = dayFormat.format(start);
    const t = formatTime(start);
    return { id: start.toISOString(), start, day, time: t, label: `${day} at ${t}` };
  }),
);

export const noticeMs = noticeHours * 60 * 60 * 1000;

/** The slot with this id, if it's offered and far enough in the future to book. */
export function bookableSlot(id: string, now = Date.now()): Slot | undefined {
  const slot = slots.find((s) => s.id === id);
  return slot && slot.start.getTime() - now >= noticeMs ? slot : undefined;
}

/** Slots grouped by week (Monday's date), then by day, for laying out the form. */
export function slotsByWeek(): { week: string; days: { day: string; slots: Slot[] }[] }[] {
  const weeks = new Map<string, Map<string, Slot[]>>();
  for (const slot of slots) {
    const d = new Date(slot.start);
    const monday = new Date(d);
    monday.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const week = new Intl.DateTimeFormat('en-US', { timeZone, month: 'long', day: 'numeric' }).format(monday);
    if (!weeks.has(week)) weeks.set(week, new Map());
    const byDay = weeks.get(week)!;
    if (!byDay.has(slot.day)) byDay.set(slot.day, []);
    byDay.get(slot.day)!.push(slot);
  }
  return [...weeks].map(([week, byDay]) => ({ week, days: [...byDay].map(([day, s]) => ({ day, slots: s })) }));
}
