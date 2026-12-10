export interface BrowserEntryResult {
  id: string;
  title: string;
  url: string;
  source: 'bookmark' | 'tab' | 'closed';
  tabId?: number;
  windowId?: number;
  sessionId?: string;
}

export async function searchChromeBookmarks(query: string, limit = 5): Promise<BrowserEntryResult[]> {
  if (typeof chrome === 'undefined' || !chrome.bookmarks?.search || !query.trim()) return [];
  return new Promise((resolve) => {
    try {
      chrome.bookmarks.search(query.trim(), (results) => {
        if (chrome.runtime?.lastError || !Array.isArray(results)) {
          resolve([]);
          return;
        }
        resolve(
          results
            .filter((b) => Boolean(b.url))
            .slice(0, limit)
            .map((b) => ({
              id: `bm_${b.id}`,
              title: b.title || b.url!,
              url: b.url!,
              source: 'bookmark'
            }))
        );
      });
    } catch {
      resolve([]);
    }
  });
}

export async function getOpenChromeTabs(query = '', limit = 8): Promise<BrowserEntryResult[]> {
  if (typeof chrome === 'undefined' || !chrome.tabs?.query) return [];
  return new Promise((resolve) => {
    try {
      chrome.tabs.query({}, (tabs) => {
        if (chrome.runtime?.lastError || !Array.isArray(tabs)) {
          resolve([]);
          return;
        }
        const q = query.trim().toLowerCase();
        const filtered = tabs
          .filter((t) => Boolean(t.url && t.title) && !t.url!.startsWith('chrome://newtab'))
          .filter((t) => !q || t.title!.toLowerCase().includes(q) || t.url!.toLowerCase().includes(q))
          .slice(0, limit)
          .map((t) => ({
            id: `tab_${t.id}`,
            title: t.title!,
            url: t.url!,
            source: 'tab' as const,
            tabId: t.id,
            windowId: t.windowId
          }));
        resolve(filtered);
      });
    } catch {
      resolve([]);
    }
  });
}

export async function getRecentlyClosedTabs(query = '', limit = 5): Promise<BrowserEntryResult[]> {
  if (typeof chrome === 'undefined' || !chrome.sessions?.getRecentlyClosed) return [];
  return new Promise((resolve) => {
    try {
      chrome.sessions.getRecentlyClosed({ maxResults: 12 }, (sessions) => {
        if (chrome.runtime?.lastError || !Array.isArray(sessions)) {
          resolve([]);
          return;
        }
        const q = query.trim().toLowerCase();
        const items: BrowserEntryResult[] = [];
        for (const s of sessions) {
          const t = s.tab;
          if (t?.url && t?.title) {
            if (!q || t.title.toLowerCase().includes(q) || t.url.toLowerCase().includes(q)) {
              items.push({
                id: `closed_${t.sessionId || items.length}`,
                title: t.title,
                url: t.url,
                source: 'closed',
                sessionId: t.sessionId
              });
            }
          }
          if (items.length >= limit) break;
        }
        resolve(items);
      });
    } catch {
      resolve([]);
    }
  });
}

export async function getChromeBookmarksList(limit = 40): Promise<BrowserEntryResult[]> {
  if (typeof chrome === 'undefined' || !chrome.bookmarks?.getRecent) return [];
  return new Promise((resolve) => {
    try {
      chrome.bookmarks.getRecent(limit, (results) => {
        if (chrome.runtime?.lastError || !Array.isArray(results)) {
          resolve([]);
          return;
        }
        resolve(
          results
            .filter((b) => Boolean(b.url))
            .map((b) => ({
              id: `bm_${b.id}`,
              title: b.title || b.url!,
              url: b.url!,
              source: 'bookmark'
            }))
        );
      });
    } catch {
      resolve([]);
    }
  });
}

export function focusOrOpenBrowserResult(item: BrowserEntryResult): void {
  if (item.source === 'tab' && item.tabId && typeof chrome !== 'undefined' && chrome.tabs?.update) {
    chrome.tabs.update(item.tabId, { active: true }, () => {
      if (item.windowId && chrome.windows?.update) {
        chrome.windows.update(item.windowId, { focused: true });
      }
    });
    return;
  }
  if (item.source === 'closed' && item.sessionId && typeof chrome !== 'undefined' && chrome.sessions?.restore) {
    chrome.sessions.restore(item.sessionId);
    return;
  }
  window.location.href = item.url;
}
