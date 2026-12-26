const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
const dayYear = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const time = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });
const monthYear = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });

/** "5 Dec", with the year when it is not this one. */
export function sayDay(value: string | number | Date) {
  const date = new Date(value);
  return (date.getFullYear() === new Date().getFullYear() ? day : dayYear).format(date);
}
export const sayTime = (value: string | number | Date) => time.format(new Date(value));
export const sayMonth = (value: string | number | Date) => monthYear.format(new Date(value));
