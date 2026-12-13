// Storage can be unavailable in private windows or embedded browsers.
export function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Keep the selected setting for this page only.
  }
}
