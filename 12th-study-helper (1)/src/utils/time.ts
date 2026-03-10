import { format } from 'date-fns';

export const formatTime12hr = (time24?: string) => {
  if (!time24) return '';
  const [h, m] = time24.split(':');
  const date = new Date();
  date.setHours(parseInt(h, 10), parseInt(m, 10));
  return format(date, 'h:mm a');
};
