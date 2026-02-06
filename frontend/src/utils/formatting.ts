import { format, parseISO } from 'date-fns';
import { uk } from 'date-fns/locale';

export const formatDateTime = (dateString: string | null | undefined): string => {
  if (!dateString) return '—';
  try {
    return format(parseISO(dateString), 'dd.MM.yyyy HH:mm', { locale: uk });
  } catch {
    return dateString;
  }
};

export const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '—';
  try {
    return format(parseISO(dateString), 'dd.MM.yyyy', { locale: uk });
  } catch {
    return dateString;
  }
};

export const formatNumber = (value: number | null | undefined, decimals: number = 0): string => {
  if (value === null || value === undefined) return '—';
  return value.toFixed(decimals);
};

export const formatDuration = (minutes: number | null | undefined): string => {
  if (!minutes) return '—';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}г ${mins}хв`;
  }
  return `${mins}хв`;
};

export const formatCoordinates = (lat: number, lon: number): string => {
  return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
};

export const formatPercentage = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `${value.toFixed(1)}%`;
};
