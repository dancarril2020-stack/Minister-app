// Helpers for showing names and months.
import type { Partnership, Period } from '../services/apiClient';

/** "Familia Pérez Gómez" becomes "PG": the word "Familia" would give every family the same initial. */
export const getInitials = (name: string) =>
  name
    .replace(/^familia\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? '')
    .join('')
    .toUpperCase();

export const getPairName = ({ companions }: Pick<Partnership, 'companions'>) =>
  companions.map(({ name }) => name).join(' & ');

/** Lowercases and removes accents, so searching "perez" finds "Pérez". */
export const toSearchable = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** The current month where the user is, not in UTC. */
export function getCurrentPeriod(): Period {
  const today = new Date();
  return { month: today.getMonth() + 1, year: today.getFullYear() };
}
