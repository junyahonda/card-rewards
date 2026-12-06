import { categories, normalizeSpending } from './rewards.js';

export const STORAGE_KEY = 'cardwise.spending.v1';

export function loadSpending(storage) {
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY));
    if (!saved || !categories.every(key => Number.isInteger(saved[key]))) return null;
    return normalizeSpending(saved);
  } catch {
    return null;
  }
}

export function saveSpending(storage, values) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(normalizeSpending(values)));
    return true;
  } catch {
    return false;
  }
}
