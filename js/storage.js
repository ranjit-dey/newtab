/**
 * Aura Tab - Unified Storage Service
 * Automatically bridges between chrome.storage.local and browser localStorage
 * with safe error handling and quota protection.
 */
const StorageService = {
  isExtension: typeof chrome !== 'undefined' && !!(chrome.storage && chrome.storage.local),

  async get(keys, defaults = {}) {
    if (this.isExtension) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.get(keys, (items) => {
            if (chrome.runtime && chrome.runtime.lastError) {
              console.warn('Storage get warning:', chrome.runtime.lastError.message);
              resolve({ ...defaults });
              return;
            }
            resolve({ ...defaults, ...(items || {}) });
          });
        } catch (e) {
          console.warn('Storage get exception:', e);
          resolve({ ...defaults });
        }
      });
    }

    const result = { ...defaults };
    const keyList = Array.isArray(keys) ? keys : [keys];
    for (const k of keyList) {
      try {
        const val = localStorage.getItem(`aura_${k}`);
        if (val !== null) {
          result[k] = JSON.parse(val);
        }
      } catch (e) {
        console.warn('Storage parsing error for', k, e);
      }
    }
    return result;
  },

  async set(items) {
    if (this.isExtension) {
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
        } catch (e) {
          console.warn('Storage set exception:', e);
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
        console.warn('Storage set error for', key, e);
      }
    }
    return ok;
  },

  async remove(keys) {
    if (this.isExtension) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.remove(keys, () => {
            if (chrome.runtime && chrome.runtime.lastError) {
              console.warn('Storage remove warning:', chrome.runtime.lastError.message);
            }
            resolve();
          });
        } catch (e) {
          console.warn('Storage remove exception:', e);
          resolve();
        }
      });
    }

    const keyList = Array.isArray(keys) ? keys : [keys];
    for (const k of keyList) {
      try {
        localStorage.removeItem(`aura_${k}`);
      } catch (e) {
        console.warn('Storage remove error for', k, e);
      }
    }
    return Promise.resolve();
  }
};

window.StorageService = StorageService;
