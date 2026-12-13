const STORAGE_PREFIX = '2m_money_management_';

export const STORAGE_KEYS = {
  AUTH: `${STORAGE_PREFIX}auth_v2`,
  STATE: `${STORAGE_PREFIX}state_v2`,
  PREFS: `${STORAGE_PREFIX}prefs_v2`,
};

export function readStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed to read localStorage key "${key}":`, err);
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`Failed to write localStorage key "${key}":`, err);
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn(`Failed to remove localStorage key "${key}":`, err);
  }
}
