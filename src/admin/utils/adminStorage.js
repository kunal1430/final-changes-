export const readAdminStorage = (storageKey, fallbackValue, normalizer) => {
  const normalizeValue = (value) => {
    if (!normalizer) {
      return value;
    }

    if (Array.isArray(value)) {
      return value.map((item) => normalizer(item));
    }

    return normalizer(value);
  };

  const fallbackNormalizedValue = normalizeValue(fallbackValue);

  const storedValue = localStorage.getItem(storageKey);

  if (!storedValue) {
    localStorage.setItem(storageKey, JSON.stringify(fallbackNormalizedValue));
    return fallbackNormalizedValue;
  }

  try {
    const parsedValue = JSON.parse(storedValue);

    if (Array.isArray(fallbackValue) && !Array.isArray(parsedValue)) {
      localStorage.setItem(storageKey, JSON.stringify(fallbackNormalizedValue));
      return fallbackNormalizedValue;
    }

    return normalizeValue(parsedValue);
  } catch {
    localStorage.setItem(storageKey, JSON.stringify(fallbackNormalizedValue));
    return fallbackNormalizedValue;
  }
};

export const writeAdminStorage = (storageKey, value) => {
  localStorage.setItem(storageKey, JSON.stringify(value));
};

export const removeAdminStorage = (storageKey) => {
  localStorage.removeItem(storageKey);
};