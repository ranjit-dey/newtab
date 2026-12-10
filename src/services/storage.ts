const isExtension = typeof chrome !== 'undefined' && !!(chrome.storage && chrome.storage.local);

export const StorageService = {
  async get<T extends Record<string, unknown>>(
    keys: string | string[],
    defaults: Partial<T> = {}
  ): Promise<Partial<T>> {
    if (isExtension) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.get(keys, (items) => {
            if (chrome.runtime && chrome.runtime.lastError) {
              console.warn('Storage get warning:', chrome.runtime.lastError.message);
              resolve({ ...defaults });
              return;
            }
            resolve({ ...defaults, ...(items || {}) } as Partial<T>);
          });
        } catch (err) {
          console.warn('Storage get exception:', err);
          resolve({ ...defaults });
        }
      });
    }

    const result: Record<string, unknown> = { ...defaults };
    const keyList = Array.isArray(keys) ? keys : [keys];
    for (const k of keyList) {
      try {
        const val = localStorage.getItem(`aura_${k}`);
        if (val !== null) {
          result[k] = JSON.parse(val);
        }
      } catch (e) {
        console.warn('Storage parse error:', k, e);
      }
    }
    return result as Partial<T>;
  },

  async set(items: Record<string, unknown>): Promise<boolean> {
    if (isExtension) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.set(items, () => {
            if (chrome.runtime && chrome.runtime.lastError) {
              console.warn('Storage set warning:', chrome.runtime.lastError.message);
              resolve(false);
              return;
            }
            resolve(true);
          });
        } catch (err) {
          console.warn('Storage set exception:', err);
          resolve(false);
        }
      });
    }

    let ok = true;
    for (const [key, val] of Object.entries(items)) {
      try {
        localStorage.setItem(`aura_${key}`, JSON.stringify(val));
      } catch (e) {
        ok = false;
        console.warn('Storage set error:', key, e);
      }
    }
    return ok;
  },

  async remove(keys: string | string[]): Promise<void> {
    if (isExtension) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.remove(keys, () => {
            if (chrome.runtime && chrome.runtime.lastError) {
              console.warn('Storage remove warning:', chrome.runtime.lastError.message);
            }
            resolve();
          });
        } catch {
          resolve();
        }
      });
    }

    const keyList = Array.isArray(keys) ? keys : [keys];
    for (const k of keyList) {
      try {
        localStorage.removeItem(`aura_${k}`);
      } catch {
        // ignore
      }
    }
  }
};
