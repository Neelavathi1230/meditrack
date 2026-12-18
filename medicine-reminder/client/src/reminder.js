const pad = (n) => String(n).padStart(2, '0');
export const today = (now) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

// Due Now lasts 60 minutes from the set time, after that the dose is Missed
export function getLabel(medicine, now) {
  if (medicine.status === 'Taken') return 'Taken';
  const due = new Date(`${medicine.date.slice(0, 10)}T${medicine.time}`);
  const minutesLate = (now - due) / 60000;
  if (minutesLate < 0) return 'Upcoming';
  if (minutesLate <= 60 && medicine.date.slice(0, 10) === today(now)) return 'Due Now';
  return 'Missed';
}
