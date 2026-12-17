// Reminder logic: compares a medicine's date/time with the current time.
// A medicine is "Due Now" from its time until GRACE_MINUTES later, then it becomes "Missed".
export const GRACE_MINUTES = 30;

export const pad = (n) => String(n).padStart(2, '0');
export const localDateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dateOnly = (iso) => String(iso).slice(0, 10);

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function format12(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
}

export function formatDate(iso) {
  const [y, m, d] = dateOnly(iso).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

export function getLabel(med, now = new Date()) {
  if (med.status === 'Taken') return 'Taken';
  const day = dateOnly(med.date);
  const today = localDateStr(now);
  if (day < today) return 'Missed';
  if (day > today) return 'Upcoming';
  const diff = now.getHours() * 60 + now.getMinutes() - toMinutes(med.time);
  if (diff < 0) return 'Upcoming';
  if (diff <= GRACE_MINUTES) return 'Due Now';
  return 'Missed';
}

export function timeUntil(med, now = new Date()) {
  const mins = toMinutes(med.time) - (now.getHours() * 60 + now.getMinutes());
  if (mins <= 0) return 'now';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h ? `in ${h}h ${m}m` : `in ${m}m`;
}

export const LABEL_CLASS = { 'Due Now': 'due', Upcoming: 'upcoming', Missed: 'missed', Taken: 'taken' };
