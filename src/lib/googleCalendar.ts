import { SportEvent } from './data';

export function googleCalendarUrl(event: SportEvent): string {
  const fmt = (d: string) => d.replace(/-/g, '');
  // Pure UTC arithmetic: setDate()/getDate() use the runtime timezone and can land on the wrong day around DST.
  const endExclusive = new Date(Date.parse(`${event.endDate}T00:00:00Z`) + 86400000)
    .toISOString().slice(0, 10).replace(/-/g, '');
  // Country comes from the data ("Jepang", "TBD", ...). Never hardcode it.
  const place = [event.venue, event.city, event.country === 'TBD' ? '' : event.country].filter(Boolean).join(', ');

  return (
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent(event.title)}` +
    `&dates=${fmt(event.startDate)}/${endExclusive}` +
    `&details=${encodeURIComponent(event.description)}` +
    `&location=${encodeURIComponent(place)}`
  );
}
