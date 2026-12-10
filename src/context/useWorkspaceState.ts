import { useCallback, useState } from 'react';
import type { BookmarkLink, TrashEntry, WorkspacePage } from '../types/app';
import { StorageService } from '../services/storage';
import { useNotify } from './NotificationContext';

export const DEFAULT_QUICK_DOCK: BookmarkLink[] = [
  { id: 'qd_1', title: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'qd_2', title: 'GitHub', url: 'https://www.github.com' },
  { id: 'qd_3', title: 'ChatGPT', url: 'https://chatgpt.com' },
  { id: 'qd_4', title: 'Notion', url: 'https://www.notion.so' },
  { id: 'qd_5', title: 'Figma', url: 'https://www.figma.com' }
];

export const DEFAULT_BOOKMARKS: BookmarkLink[] = [
  { id: '1', title: 'YouTube', url: 'https://www.youtube.com' },
  { id: '2', title: 'GitHub', url: 'https://www.github.com' },
  { id: '3', title: 'ChatGPT', url: 'https://chatgpt.com' },
  { id: '4', title: 'Management', url: 'https://management.kalolwala.com/users' }
];

export function createDefaultPages(seedLinks: BookmarkLink[]): WorkspacePage[] {
  return [
    {
      id: 'page_home',
      name: 'Home',
      boards: [
        { id: 'board_daily', title: 'Daily Essentials', links: seedLinks },
        {
          id: 'board_quick',
          title: 'Workspace & Tools',
          links: [
            { id: 'tool_1', title: 'Notion', url: 'https://www.notion.so' },
            { id: 'tool_2', title: 'Figma', url: 'https://www.figma.com' }
          ]
        }
      ]
    },
    {
      id: 'page_work',
      name: 'Work',
      boards: [
        {
          id: 'board_work_1',
          title: 'Projects & Docs',
          links: [
            { id: 'w_1', title: 'Linear', url: 'https://linear.app' },
            { id: 'w_2', title: 'Google Drive', url: 'https://drive.google.com' }
          ]
        }
      ]
    }
  ];
}

export function useWorkspaceState() {
  const { notify } = useNotify();
  const [pages, setPages] = useState<WorkspacePage[]>(() => createDefaultPages(DEFAULT_BOOKMARKS));
  const [quickDockLinks, setQuickDockLinks] = useState<BookmarkLink[]>(DEFAULT_QUICK_DOCK);
  const [activePageId, setActivePageIdState] = useState('page_home');
  const [trash, setTrash] = useState<TrashEntry[]>([]);
  const [privacyBlur, setPrivacyBlur] = useState(false);
  const [compactMode, setCompactMode] = useState(false);

  const persistWorkspace = useCallback(
    (nextPages: WorkspacePage[], nextActiveId: string, nextTrash: TrashEntry[]) => {
      StorageService.set({
        workspace_pages: nextPages,
        workspace_active_page: nextActiveId,
        workspace_trash: nextTrash.slice(0, 25)
      });
    },
    []
  );

  const hydrateWorkspace = useCallback(
    async (saved: {
      workspace_pages?: WorkspacePage[];
      workspace_active_page?: string;
      workspace_trash?: TrashEntry[];
      workspace_privacy_blur?: boolean;
      workspace_compact_mode?: boolean;
      quick_dock_links?: BookmarkLink[];
      shortcuts?: BookmarkLink[];
    }) => {
      if (Array.isArray(saved.quick_dock_links)) {
        setQuickDockLinks(saved.quick_dock_links);
      }
      if (
        Array.isArray(saved.workspace_pages) &&
        saved.workspace_pages.length > 0 &&
        Array.isArray(saved.workspace_pages[0]?.boards) &&
        saved.workspace_pages[0].boards.length > 0
      ) {
        setPages(saved.workspace_pages);
        const targetId = saved.workspace_active_page || saved.workspace_pages[0].id;
        setActivePageIdState(
          saved.workspace_pages.some((p) => p.id === targetId) ? targetId : saved.workspace_pages[0].id
        );
      } else {
        const legacy = Array.isArray(saved.shortcuts) && saved.shortcuts.length > 0 ? saved.shortcuts : DEFAULT_BOOKMARKS;
        const seeded = createDefaultPages(legacy);
        setPages(seeded);
        setActivePageIdState(seeded[0].id);
        await StorageService.set({ workspace_pages: seeded, workspace_active_page: seeded[0].id });
      }

      if (Array.isArray(saved.workspace_trash)) setTrash(saved.workspace_trash);
      setPrivacyBlur(!!saved.workspace_privacy_blur);
      setCompactMode(!!saved.workspace_compact_mode);
    },
    []
  );

  const setActivePageId = useCallback((id: string) => {
    setActivePageIdState(id);
    StorageService.set({ workspace_active_page: id });
  }, []);

  const addPage = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      const newPage: WorkspacePage = {
        id: 'page_' + Date.now(),
        name: clean,
        boards: [{ id: 'board_' + Date.now(), title: 'Bookmarks', links: [] }]
      };
      setPages((prev) => {
        const next = [...prev, newPage];
        persistWorkspace(next, newPage.id, trash);
        return next;
      });
      setActivePageIdState(newPage.id);
    },
    [persistWorkspace, trash]
  );

  const renamePage = useCallback(
    (id: string, name: string) => {
      const clean = name.trim();
      if (!clean) return;
      setPages((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, name: clean } : p));
        persistWorkspace(next, activePageId, trash);
        return next;
      });
    },
    [activePageId, persistWorkspace, trash]
  );

  const deletePage = useCallback(
    (id: string) => {
      setPages((prev) => {
        if (prev.length <= 1) return prev;
        const next = prev.filter((p) => p.id !== id);
        const nextActive = activePageId === id ? next[0].id : activePageId;
        setActivePageIdState(nextActive);
        persistWorkspace(next, nextActive, trash);
        return next;
      });
    },
    [activePageId, persistWorkspace, trash]
  );

  const addBoard = useCallback(
    (title: string) => {
      const clean = title.trim();
      if (!clean) return;
      setPages((prev) => {
        const next = prev.map((p) =>
          p.id === activePageId
            ? { ...p, boards: [...p.boards, { id: 'board_' + Date.now(), title: clean, links: [] }] }
            : p
        );
        persistWorkspace(next, activePageId, trash);
        return next;
      });
    },
    [activePageId, persistWorkspace, trash]
  );

  const renameBoard = useCallback(
    (boardId: string, title: string) => {
      const clean = title.trim();
      if (!clean) return;
      setPages((prev) => {
        const next = prev.map((p) =>
          p.id === activePageId
            ? { ...p, boards: p.boards.map((b) => (b.id === boardId ? { ...b, title: clean } : b)) }
            : p
        );
        persistWorkspace(next, activePageId, trash);
        return next;
      });
    },
    [activePageId, persistWorkspace, trash]
  );

  const deleteBoard = useCallback(
    (boardId: string) => {
      setPages((prev) => {
        const curPage = prev.find((p) => p.id === activePageId);
        if (!curPage || curPage.boards.length <= 1) return prev;
        const removed = curPage.boards.find((b) => b.id === boardId);
        const nextPages = prev.map((p) =>
          p.id === activePageId ? { ...p, boards: p.boards.filter((b) => b.id !== boardId) } : p
        );
        let nextTrash = trash;
        if (removed) {
          nextTrash = [{ kind: 'board', item: removed, pageId: activePageId, deletedAt: Date.now() }, ...trash];
          setTrash(nextTrash);
        }
        persistWorkspace(nextPages, activePageId, nextTrash);
        return nextPages;
      });
    },
    [activePageId, persistWorkspace, trash]
  );

  const addBookmark = useCallback(
    (boardId: string | null, title: string, rawUrl: string) => {
      let url = rawUrl.trim();
      if (!url) return;
      if (!url.startsWith('http://') && !url.startsWith('https://')) url = 'https://' + url;
      let host = url;
      try {
        host = new URL(url).hostname;
      } catch {
        notify({ title: 'Invalid URL', message: 'Enter a valid web address such as notion.so.', type: 'warning', recordHistory: false });
        return;
      }
      const newLink: BookmarkLink = { id: 'sc_' + Date.now(), title: title.trim() || host, url };
      setPages((prev) => {
        const next = prev.map((p) => {
          if (p.id !== activePageId) return p;
          const targetId = boardId || p.boards[0]?.id;
          return {
            ...p,
            boards: p.boards.map((b) => (b.id === targetId ? { ...b, links: [...b.links, newLink] } : b))
          };
        });
        persistWorkspace(next, activePageId, trash);
        return next;
      });
      notify({ title: 'Saved to Board', message: `${newLink.title} added.`, type: 'success', recordHistory: false, duration: 2800 });
    },
    [activePageId, notify, persistWorkspace, trash]
  );

  const removeBookmark = useCallback(
    (boardId: string, linkId: string) => {
      setPages((prev) => {
        let removedLink: BookmarkLink | undefined;
        let boardTitle = '';
        const nextPages = prev.map((p) => {
          if (p.id !== activePageId) return p;
          return {
            ...p,
            boards: p.boards.map((b) => {
              if (b.id !== boardId) return b;
              boardTitle = b.title;
              removedLink = b.links.find((l) => l.id === linkId);
              return { ...b, links: b.links.filter((l) => l.id !== linkId) };
            })
          };
        });
        let nextTrash = trash;
        if (removedLink) {
          nextTrash = [
            { kind: 'link', item: removedLink, pageId: activePageId, boardId, boardTitle, deletedAt: Date.now() },
            ...trash
          ];
          setTrash(nextTrash);
        }
        persistWorkspace(nextPages, activePageId, nextTrash);
        return nextPages;
      });
    },
    [activePageId, persistWorkspace, trash]
  );

  const moveBookmark = useCallback(
    (linkId: string, fromBoardId: string, toBoardId: string, beforeLinkId: string | null) => {
      setPages((prev) => {
        let moved: BookmarkLink | undefined;
        const stripped = prev.map((p) => {
          if (p.id !== activePageId) return p;
          return {
            ...p,
            boards: p.boards.map((b) => {
              if (b.id !== fromBoardId) return b;
              moved = b.links.find((l) => l.id === linkId);
              return { ...b, links: b.links.filter((l) => l.id !== linkId) };
            })
          };
        });
        if (!moved) return prev;
        const inserted = stripped.map((p) => {
          if (p.id !== activePageId) return p;
          return {
            ...p,
            boards: p.boards.map((b) => {
              if (b.id !== toBoardId) return b;
              const links = [...b.links];
              const idx = beforeLinkId ? links.findIndex((l) => l.id === beforeLinkId) : -1;
              if (idx !== -1) links.splice(idx, 0, moved!);
              else links.push(moved!);
              return { ...b, links };
            })
          };
        });
        persistWorkspace(inserted, activePageId, trash);
        return inserted;
      });
    },
    [activePageId, persistWorkspace, trash]
  );

  const restoreTrash = useCallback(
    (index: number) => {
      const entry = trash[index];
      if (!entry) return;
      const nextTrash = trash.filter((_, i) => i !== index);
      setTrash(nextTrash);
      setPages((prev) => {
        const nextPages = prev.map((p) => {
          if (p.id !== entry.pageId && p.id !== activePageId) return p;
          if (p.id !== entry.pageId && prev.some((x) => x.id === entry.pageId)) return p;
          if (entry.kind === 'board') {
            return { ...p, boards: [...p.boards, entry.item as WorkspacePage['boards'][number]] };
          }
          const targetBoardId = p.boards.some((b) => b.id === entry.boardId) ? entry.boardId : p.boards[0]?.id;
          return {
            ...p,
            boards: p.boards.map((b) =>
              b.id === targetBoardId ? { ...b, links: [...b.links, entry.item as BookmarkLink] } : b
            )
          };
        });
        persistWorkspace(nextPages, activePageId, nextTrash);
        return nextPages;
      });
    },
    [activePageId, persistWorkspace, trash]
  );

  const emptyTrash = useCallback(() => {
    setTrash([]);
    StorageService.set({ workspace_trash: [] });
  }, []);

  const togglePrivacyBlur = useCallback(() => {
    setPrivacyBlur((prev) => {
      const next = !prev;
      StorageService.set({ workspace_privacy_blur: next });
      return next;
    });
  }, []);

  const addQuickDockLink = useCallback(
    (title: string, rawUrl: string) => {
      let url = rawUrl.trim();
      if (!url) return;
      if (!url.startsWith('http://') && !url.startsWith('https://')) url = 'https://' + url;
      let host = url;
      try {
        host = new URL(url).hostname;
      } catch {
        notify({ title: 'Invalid URL', message: 'Enter a valid web address such as notion.so.', type: 'warning', recordHistory: false });
        return;
      }
      const nextItem: BookmarkLink = { id: 'qd_' + Date.now(), title: title.trim() || host, url };
      setQuickDockLinks((prev) => {
        const next = [...prev, nextItem];
        StorageService.set({ quick_dock_links: next });
        return next;
      });
    },
    [notify]
  );

  const removeQuickDockLink = useCallback((id: string) => {
    setQuickDockLinks((prev) => {
      const next = prev.filter((l) => l.id !== id);
      StorageService.set({ quick_dock_links: next });
      return next;
    });
  }, []);

  const reorderQuickDockLinks = useCallback((fromId: string, toId: string) => {
    if (!fromId || !toId || fromId === toId) return;
    setQuickDockLinks((prev) => {
      const fromIdx = prev.findIndex((l) => l.id === fromId);
      const toIdx = prev.findIndex((l) => l.id === toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [item] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, item);
      StorageService.set({ quick_dock_links: next });
      return next;
    });
  }, []);

  const toggleCompactMode = useCallback(() => {
    setCompactMode((prev) => {
      const next = !prev;
      StorageService.set({ workspace_compact_mode: next });
      return next;
    });
  }, []);

  return {
    pages,
    quickDockLinks,
    addQuickDockLink,
    removeQuickDockLink,
    reorderQuickDockLinks,
    activePageId,
    setActivePageId,
    addPage,
    renamePage,
    deletePage,
    addBoard,
    renameBoard,
    deleteBoard,
    addBookmark,
    removeBookmark,
    moveBookmark,
    trash,
    restoreTrash,
    emptyTrash,
    privacyBlur,
    togglePrivacyBlur,
    compactMode,
    toggleCompactMode,
    hydrateWorkspace
  };
}
