import { GroceryList } from '../types/grocery';

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export interface ListStats {
  total: number;
  purchased: number;
  remaining: number;
  percentage: number;
}

export function getListStats(list: GroceryList): ListStats {
  const total = list.items.length;
  const purchased = list.items.filter((item) => item.checked).length;
  const remaining = total - purchased;
  const percentage = total === 0 ? 0 : Math.round((purchased / total) * 100);
  return { total, purchased, remaining, percentage };
}
