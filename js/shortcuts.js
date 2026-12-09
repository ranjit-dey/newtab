/**
 * LumiList-Style Visual Workspace: Pages, Drag-and-Drop Boards, Privacy Blur, Compact Mode & Trash
 * 100% Local-First (Zero Login Required). Automatically migrates legacy flat shortcuts.
 */
const DEFAULT_SHORTCUTS = [
  { id: '1', title: 'YouTube', url: 'https://www.youtube.com' },
  { id: '2', title: 'GitHub', url: 'https://www.github.com' },
  { id: '3', title: 'ChatGPT', url: 'https://chatgpt.com' },
  { id: '4', title: 'Management', url: 'https://management.kalolwala.com/users' }
];

const LUMI_ICONS = {
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
  close: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
  edit: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
  trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
  restore: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>`,
  grip: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="18" r="1"/></svg>`
};

class ShortcutManager {
  constructor() {
    this.container = document.getElementById('shortcuts-grid');
    this.pagesBar = document.getElementById('workspace-pages-bar');
    this.privacyBtn = document.getElementById('privacy-blur-btn');
    this.compactBtn = document.getElementById('compact-mode-btn');
    this.trashBtn = document.getElementById('trash-toggle-btn');
    this.trashBadge = document.getElementById('trash-count-badge');
    this.trashPopover = document.getElementById('trash-popover');
    this.trashListEl = document.getElementById('trash-items-list');

    this.pages = [];
    this.activePageId = null;
    this.targetBoardId = null;
    this.trash = [];
    this.privacyBlur = false;
    this.compactMode = false;
    this.dragState = null; // { linkId, fromBoardId }
  }

  // Backward-compatible getter for CommandPalette
  get shortcuts() {
    const all = [];
    this.pages.forEach(p => {
      (p.boards || []).forEach(b => {
        (b.links || []).forEach(l => all.push(l));
      });
    });
    return all;
  }

  async init() {
    const data = await window.StorageService.get([
      'workspace_pages',
      'workspace_active_page',
      'workspace_trash',
      'workspace_privacy_blur',
      'workspace_compact_mode',
      'shortcuts'
    ]);

    if (Array.isArray(data.workspace_pages) && data.workspace_pages.length > 0) {
      this.pages = data.workspace_pages;
      this.activePageId = data.workspace_active_page || this.pages[0].id;
    } else {
      // Seed initial LumiList workspace from legacy shortcuts
      const legacy = Array.isArray(data.shortcuts) && data.shortcuts.length > 0
        ? data.shortcuts
        : DEFAULT_SHORTCUTS;

      this.pages = [
        {
          id: 'page_home',
          name: 'Home',
          boards: [
            {
              id: 'board_daily',
              title: 'Daily Essentials',
              links: legacy
            },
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
      this.activePageId = 'page_home';
      await this.saveWorkspace();
    }

    if (!this.pages.some(p => p.id === this.activePageId)) {
      this.activePageId = this.pages[0]?.id;
    }

    this.trash = Array.isArray(data.workspace_trash) ? data.workspace_trash : [];
    this.privacyBlur = !!data.workspace_privacy_blur;
    this.compactMode = !!data.workspace_compact_mode;

    this.applyViewModes();
    this.bindControls();
    this.render();
  }

  getActivePage() {
    return this.pages.find(p => p.id === this.activePageId) || this.pages[0];
  }

  async saveWorkspace() {
    await window.StorageService.set({
      workspace_pages: this.pages,
      workspace_active_page: this.activePageId,
      workspace_trash: this.trash.slice(0, 25),
      workspace_privacy_blur: this.privacyBlur,
      workspace_compact_mode: this.compactMode
    });
  }

  applyViewModes() {
    document.body.classList.toggle('privacy-blur-active', this.privacyBlur);
    document.body.classList.toggle('boards-compact-mode', this.compactMode);
    if (this.privacyBtn) this.privacyBtn.classList.toggle('active', this.privacyBlur);
    if (this.compactBtn) this.compactBtn.classList.toggle('active', this.compactMode);
  }

  bindControls() {
    if (this.privacyBtn) {
      this.privacyBtn.addEventListener('click', async () => {
        this.privacyBlur = !this.privacyBlur;
        this.applyViewModes();
        await this.saveWorkspace();
      });
    }

    if (this.compactBtn) {
      this.compactBtn.addEventListener('click', async () => {
        this.compactMode = !this.compactMode;
        this.applyViewModes();
        await this.saveWorkspace();
      });
    }

    if (this.trashBtn && this.trashPopover) {
      this.trashBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.trashPopover.classList.toggle('open');
        this.renderTrash();
      });
      document.addEventListener('click', (e) => {
        if (!this.trashPopover.contains(e.target) && !this.trashBtn.contains(e.target)) {
          this.trashPopover.classList.remove('open');
        }
      });
    }

    const emptyTrashBtn = document.getElementById('trash-empty-btn');
    if (emptyTrashBtn) {
      emptyTrashBtn.addEventListener('click', async () => {
        this.trash = [];
        await this.saveWorkspace();
        this.renderTrash();
        this.updateTrashBadge();
      });
    }

    const newBoardBtn = document.getElementById('btn-add-board');
    if (newBoardBtn) {
      newBoardBtn.addEventListener('click', () => this.promptNewBoard());
    }
  }

  getFaviconCandidates(url) {
    const candidates = [];
    try {
      const parsed = new URL(url);
      // 1. Chrome MV3 built-in _favicon cache (best for visited UAT/intranet/auth sites)
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL) {
        candidates.push(chrome.runtime.getURL(`_favicon/?pageUrl=${encodeURIComponent(url)}&size=64`));
      }
      // 2. Direct origin /favicon.ico (reaches internal/UAT servers directly)
      candidates.push(`${parsed.origin}/favicon.ico`);
      // 3. Google & DuckDuckGo public favicon services
      candidates.push(`https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=128`);
      candidates.push(`https://icons.duckduckgo.com/ip3/${parsed.hostname}.ico`);
    } catch (e) {
      // Invalid URL
    }
    return candidates;
  }

  getFaviconUrl(url) {
    const list = this.getFaviconCandidates(url);
    return list[0] || '';
  }

  getDomainLabel(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch (e) {
      return url;
    }
  }

  getDomainInitial(url, title) {
    if (title && title.length > 0) return title[0].toUpperCase();
    try {
      return new URL(url).hostname[0].toUpperCase();
    } catch (e) {
      return '•';
    }
  }

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  render() {
    this.renderPagesBar();
    this.renderBoards();
    this.updateTrashBadge();
  }

  renderPagesBar() {
    if (!this.pagesBar) return;
    this.pagesBar.innerHTML = '';

    this.pages.forEach(page => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `workspace-page-tab ${page.id === this.activePageId ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="workspace-page-name">${this.escapeHtml(page.name)}</span>
        ${this.pages.length > 1 ? `<span class="workspace-page-del" title="Delete page">${LUMI_ICONS.close}</span>` : ''}
      `;

      btn.addEventListener('click', async (e) => {
        if (e.target.closest('.workspace-page-del')) {
          e.stopPropagation();
          this.deletePage(page.id);
          return;
        }
        this.activePageId = page.id;
        await this.saveWorkspace();
        this.render();
      });

      btn.addEventListener('dblclick', () => {
        this.promptRenamePage(page.id);
      });

      this.pagesBar.appendChild(btn);
    });

    const addPageBtn = document.createElement('button');
    addPageBtn.type = 'button';
    addPageBtn.className = 'workspace-page-add-btn';
    addPageBtn.title = 'Create New Page';
    addPageBtn.innerHTML = `${LUMI_ICONS.plus}<span>Page</span>`;
    addPageBtn.addEventListener('click', () => this.promptNewPage());
    this.pagesBar.appendChild(addPageBtn);
  }

  renderBoards() {
    if (!this.container) return;
    this.container.innerHTML = '';

    const page = this.getActivePage();
    if (!page) return;

    const openNewTab = window.SettingsManager?.settings?.openLinksNewTab !== false;

    (page.boards || []).forEach(board => {
      const boardEl = document.createElement('div');
      boardEl.className = 'lumi-board';
      boardEl.dataset.boardId = board.id;

      boardEl.innerHTML = `
        <div class="lumi-board-header">
          <div class="lumi-board-title-group">
            <span class="lumi-board-title">${this.escapeHtml(board.title)}</span>
            <span class="lumi-board-count">${(board.links || []).length}</span>
          </div>
          <div class="lumi-board-actions">
            <button type="button" class="lumi-board-btn btn-board-add-link" title="Add Link to ${this.escapeHtml(board.title)}">${LUMI_ICONS.plus}</button>
            <button type="button" class="lumi-board-btn btn-board-rename" title="Rename Board">${LUMI_ICONS.edit}</button>
            ${(page.boards.length > 1) ? `<button type="button" class="lumi-board-btn btn-board-delete" title="Delete Board">${LUMI_ICONS.trash}</button>` : ''}
          </div>
        </div>
        <div class="board-links-grid"></div>
      `;

      const linksGrid = boardEl.querySelector('.board-links-grid');

      // Drag-and-drop dropzone on board
      boardEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        boardEl.classList.add('drag-over');
      });
      boardEl.addEventListener('dragleave', () => {
        boardEl.classList.remove('drag-over');
      });
      boardEl.addEventListener('drop', async (e) => {
        e.preventDefault();
        boardEl.classList.remove('drag-over');
        if (this.dragState) {
          await this.moveLinkToBoard(this.dragState.linkId, this.dragState.fromBoardId, board.id, null);
          this.dragState = null;
        }
      });

      (board.links || []).forEach(sc => {
        const card = document.createElement('a');
        card.href = sc.url;
        card.className = 'lumi-link-card';
        card.draggable = true;
        card.title = `${sc.title} (${sc.url})`;
        if (openNewTab) {
          card.target = '_blank';
          card.rel = 'noopener noreferrer';
        }

        const candidates = this.getFaviconCandidates(sc.url);
        const faviconUrl = candidates[0] || '';
        const initial = this.escapeHtml(this.getDomainInitial(sc.url, sc.title));
        const safeTitle = this.escapeHtml(sc.title);
        const safeDomain = this.escapeHtml(this.getDomainLabel(sc.url));

        card.innerHTML = `
          <div class="lumi-link-icon-wrap">
            <img src="${faviconUrl}" alt="${safeTitle}" class="lumi-link-favicon" />
            <div class="lumi-link-fallback" style="display:none;">${initial}</div>
          </div>
          <div class="lumi-link-meta">
            <span class="lumi-link-title">${safeTitle}</span>
            <span class="lumi-link-domain">${safeDomain}</span>
          </div>
          <button type="button" class="lumi-link-remove-btn" title="Move to Trash">${LUMI_ICONS.close}</button>
        `;

        const img = card.querySelector('.lumi-link-favicon');
        const fallback = card.querySelector('.lumi-link-fallback');
        if (img && fallback) {
          let attempt = 0;
          const tryNext = () => {
            attempt++;
            if (attempt < candidates.length) {
              img.src = candidates[attempt];
            } else {
              img.style.display = 'none';
              fallback.style.display = 'flex';
            }
          };
          img.addEventListener('error', tryNext);
          img.addEventListener('load', () => {
            // Treat 0x0 or 1x1 placeholder images as failed
            if (img.naturalWidth <= 1 || img.naturalHeight <= 1) {
              tryNext();
            }
          });
        }

        card.addEventListener('dragstart', (e) => {
          this.dragState = { linkId: sc.id, fromBoardId: board.id };
          card.classList.add('is-dragging');
          if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
        });
        card.addEventListener('dragend', () => {
          card.classList.remove('is-dragging');
          this.dragState = null;
        });
        card.addEventListener('dragover', (e) => {
          e.preventDefault();
          e.stopPropagation();
        });
        card.addEventListener('drop', async (e) => {
          e.preventDefault();
          e.stopPropagation();
          boardEl.classList.remove('drag-over');
          if (this.dragState && this.dragState.linkId !== sc.id) {
            await this.moveLinkToBoard(this.dragState.linkId, this.dragState.fromBoardId, board.id, sc.id);
            this.dragState = null;
          }
        });

        const removeBtn = card.querySelector('.lumi-link-remove-btn');
        removeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.removeShortcut(sc.id, board.id);
        });

        linksGrid.appendChild(card);
      });

      boardEl.querySelector('.btn-board-add-link')?.addEventListener('click', () => {
        this.targetBoardId = board.id;
        (window.MainApp || window.AuraApp)?.openAddShortcutModal();
      });

      boardEl.querySelector('.btn-board-rename')?.addEventListener('click', () => {
        this.promptRenameBoard(board.id);
      });

      boardEl.querySelector('.btn-board-delete')?.addEventListener('click', () => {
        this.deleteBoard(board.id);
      });

      this.container.appendChild(boardEl);
    });
  }

  async moveLinkToBoard(linkId, fromBoardId, toBoardId, beforeLinkId) {
    const page = this.getActivePage();
    if (!page) return;
    const fromBoard = page.boards.find(b => b.id === fromBoardId);
    const toBoard = page.boards.find(b => b.id === toBoardId);
    if (!fromBoard || !toBoard) return;

    const idx = fromBoard.links.findIndex(l => l.id === linkId);
    if (idx === -1) return;
    const [item] = fromBoard.links.splice(idx, 1);

    if (beforeLinkId) {
      const targetIdx = toBoard.links.findIndex(l => l.id === beforeLinkId);
      if (targetIdx !== -1) toBoard.links.splice(targetIdx, 0, item);
      else toBoard.links.push(item);
    } else {
      toBoard.links.push(item);
    }

    await this.saveWorkspace();
    this.renderBoards();
  }

  async addShortcut(title, rawUrl) {
    let url = (rawUrl || '').trim();
    if (!url) return;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    let parsedHostname = url;
    try {
      parsedHostname = new URL(url).hostname;
    } catch (e) {
      window.Notify?.show({
        title: 'Invalid URL',
        message: 'Please enter a valid web address such as notion.so or https://example.com.',
        type: 'warning',
        recordHistory: false
      });
      return;
    }

    const page = this.getActivePage();
    if (!page || !page.boards || page.boards.length === 0) return;

    const board = page.boards.find(b => b.id === this.targetBoardId) || page.boards[0];
    const newSc = {
      id: 'sc_' + Date.now(),
      title: (title || '').trim() || parsedHostname,
      url: url
    };
    board.links.push(newSc);
    this.targetBoardId = null;

    await this.saveWorkspace();
    this.renderBoards();
    window.Notify?.show({
      title: 'Saved to Board',
      message: `${newSc.title} added to "${board.title}".`,
      type: 'success',
      recordHistory: false,
      duration: 2800
    });
  }

  async removeShortcut(id, boardId) {
    const page = this.getActivePage();
    if (!page) return;
    const board = boardId
      ? page.boards.find(b => b.id === boardId)
      : page.boards.find(b => b.links.some(l => l.id === id));
    if (!board) return;

    const idx = board.links.findIndex(sc => sc.id === id);
    if (idx === -1) return;
    const [removed] = board.links.splice(idx, 1);

    this.trash.unshift({
      kind: 'link',
      item: removed,
      pageId: page.id,
      boardId: board.id,
      boardTitle: board.title,
      deletedAt: Date.now()
    });

    await this.saveWorkspace();
    this.renderBoards();
    this.updateTrashBadge();
    window.Notify?.show({
      title: 'Moved to Trash',
      message: `${removed.title} can be restored from Trash anytime.`,
      type: 'info',
      recordHistory: false,
      duration: 3000
    });
  }

  promptNewPage() {
    window.showCustomPrompt?.('New Workspace Page', 'Enter a name for this page (e.g. Study, Design, Personal):', '', async (name) => {
      if (!name || !name.trim()) return;
      const newPage = {
        id: 'page_' + Date.now(),
        name: name.trim(),
        boards: [{ id: 'board_' + Date.now(), title: 'Bookmarks', links: [] }]
      };
      this.pages.push(newPage);
      this.activePageId = newPage.id;
      await this.saveWorkspace();
      this.render();
    });
  }

  promptRenamePage(pageId) {
    const page = this.pages.find(p => p.id === pageId);
    if (!page) return;
    window.showCustomPrompt?.('Rename Page', 'Update workspace page name:', page.name, async (name) => {
      if (!name || !name.trim()) return;
      page.name = name.trim();
      await this.saveWorkspace();
      this.renderPagesBar();
    });
  }

  async deletePage(pageId) {
    if (this.pages.length <= 1) return;
    const idx = this.pages.findIndex(p => p.id === pageId);
    if (idx === -1) return;
    const page = this.pages[idx];
    window.showCustomConfirm?.('Delete Page', `Remove page "${page.name}" and its boards?`, async () => {
      this.pages.splice(idx, 1);
      if (this.activePageId === pageId) {
        this.activePageId = this.pages[0].id;
      }
      await this.saveWorkspace();
      this.render();
    }, true);
  }

  promptNewBoard() {
    window.showCustomPrompt?.('New Visual Board', 'Enter board title (e.g. Reading List, AI Tools):', '', async (title) => {
      if (!title || !title.trim()) return;
      const page = this.getActivePage();
      if (!page) return;
      page.boards.push({
        id: 'board_' + Date.now(),
        title: title.trim(),
        links: []
      });
      await this.saveWorkspace();
      this.renderBoards();
    });
  }

  promptRenameBoard(boardId) {
    const page = this.getActivePage();
    const board = page?.boards.find(b => b.id === boardId);
    if (!board) return;
    window.showCustomPrompt?.('Rename Board', 'Update board title:', board.title, async (title) => {
      if (!title || !title.trim()) return;
      board.title = title.trim();
      await this.saveWorkspace();
      this.renderBoards();
    });
  }

  async deleteBoard(boardId) {
    const page = this.getActivePage();
    if (!page || page.boards.length <= 1) return;
    const idx = page.boards.findIndex(b => b.id === boardId);
    if (idx === -1) return;
    const [removed] = page.boards.splice(idx, 1);
    this.trash.unshift({
      kind: 'board',
      item: removed,
      pageId: page.id,
      deletedAt: Date.now()
    });
    await this.saveWorkspace();
    this.renderBoards();
    this.updateTrashBadge();
  }

  updateTrashBadge() {
    if (!this.trashBadge) return;
    if (this.trash.length > 0) {
      this.trashBadge.textContent = this.trash.length > 9 ? '9+' : String(this.trash.length);
      this.trashBadge.style.display = 'inline-flex';
    } else {
      this.trashBadge.style.display = 'none';
    }
  }

  renderTrash() {
    if (!this.trashListEl) return;
    if (this.trash.length === 0) {
      this.trashListEl.innerHTML = `<div class="trash-empty">Trash is empty</div>`;
      return;
    }

    this.trashListEl.innerHTML = '';
    this.trash.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = 'trash-item';
      const title = entry.kind === 'board' ? `Board: ${entry.item.title}` : entry.item.title;
      const sub = entry.kind === 'board' ? `${(entry.item.links || []).length} links` : this.getDomainLabel(entry.item.url);

      row.innerHTML = `
        <div class="trash-item-info">
          <span class="trash-item-title">${this.escapeHtml(title)}</span>
          <span class="trash-item-sub">${this.escapeHtml(sub)}</span>
        </div>
        <button type="button" class="trash-restore-btn" title="Restore">${LUMI_ICONS.restore}<span>Restore</span></button>
      `;

      row.querySelector('.trash-restore-btn').addEventListener('click', () => this.restoreTrashItem(index));
      this.trashListEl.appendChild(row);
    });
  }

  async restoreTrashItem(index) {
    const entry = this.trash.splice(index, 1)[0];
    if (!entry) return;

    const targetPage = this.pages.find(p => p.id === entry.pageId) || this.getActivePage();
    if (entry.kind === 'board') {
      targetPage.boards.push(entry.item);
    } else {
      const targetBoard = targetPage.boards.find(b => b.id === entry.boardId) || targetPage.boards[0];
      targetBoard.links.push(entry.item);
    }

    await this.saveWorkspace();
    this.render();
    this.renderTrash();
  }
}

window.ShortcutManager = new ShortcutManager();
