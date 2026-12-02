const STORAGE_KEY = "shopus.codCheckoutAttempt";

export const getOrCreateCODAttemptKey = (storage, createKey, attempt) => {
  if (attempt?.current) return attempt.current;

  try {
    const storedKey = storage?.getItem(STORAGE_KEY);
    if (storedKey) {
      if (attempt) attempt.current = storedKey;
      return storedKey;
    }
  } catch (_error) {
    const key = createKey();
    if (attempt) attempt.current = key;
    return key;
  }

  const key = createKey();
  if (attempt) attempt.current = key;
  try {
    storage?.setItem(STORAGE_KEY, key);
  } catch (_error) {
    return key;
  }
  return key;
};

export const clearStoredCODAttemptKey = (storage, attempt) => {
  if (attempt) attempt.current = null;
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch (_error) {
    return;
  }
};
