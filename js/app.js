/**
 * Hit Me! - Main Application Controller
 * 
 * Initializes the app and handles all user interactions.
 */

import Data from './data.js';
import Router from './router.js';
import Effects from './effects/index.js';
import TouchEffects from './effects/touch.js';

const App = {
    // Current state
    _currentList: null,
    _hasRolled: false,
    _editingList: null,
    _itemType: 'text',

    // DOM elements (cached on init)
    _elements: {},

    /**
     * Initialize the application
     */
    async init() {
        // Cache DOM elements
        this._cacheElements();

        // Initialize data layer
        await Data.init();

        // Initialize effects
        Effects.backgrounds.init(document.getElementById('background-effects'));
        Effects.celebrations.init(document.getElementById('celebration-container'));

        // Initialize router
        Router.init({
            onNavigate: (screen, data) => this._onNavigate(screen, data)
        });

        // Set up event listeners
        this._setupEventListeners();

        // Render initial state
        this._renderLists();

        // Apply theme from localStorage or system preference
        this._initTheme();

        // App initialized
    },

    /**
     * Cache DOM element references
     */
    _cacheElements() {
        this._elements = {
            // Home screen
            listsGrid: document.getElementById('lists-grid'),
            addListBtn: document.getElementById('add-list-btn'),
            themeToggle: document.getElementById('theme-toggle'),
            importBtn: document.getElementById('import-btn'),
            exportBtn: document.getElementById('export-btn'),
            importFile: document.getElementById('import-file'),

            // Editor screen
            editorScreen: document.getElementById('editor-screen'),
            editorTitle: document.getElementById('editor-title'),
            editorForm: document.getElementById('editor-form'),
            editorClose: document.getElementById('editor-close'),
            listName: document.getElementById('list-name'),
            itemsList: document.getElementById('items-list'),
            addItemBtn: document.getElementById('add-item-btn'),
            deleteListBtn: document.getElementById('delete-list-btn'),
            cancelBtn: document.getElementById('cancel-btn'),
            toggleBtns: document.querySelectorAll('.toggle-btn'),

            // Roller screen
            rollerScreen: document.getElementById('roller-screen'),
            rollerResult: document.getElementById('roller-result'),
            rollerHint: document.getElementById('roller-hint'),
            celebrationContainer: document.getElementById('celebration-container')
        };
    },

    /**
     * Set up all event listeners
     */
    _setupEventListeners() {
        const {
            addListBtn, themeToggle, importBtn, exportBtn, importFile,
            editorForm, editorClose, addItemBtn, deleteListBtn, cancelBtn,
            toggleBtns, rollerScreen
        } = this._elements;

        // Home screen
        addListBtn.addEventListener('click', () => this._openEditor());
        themeToggle.addEventListener('click', () => this._toggleTheme());
        importBtn.addEventListener('click', () => importFile.click());
        exportBtn.addEventListener('click', () => Data.export());
        importFile.addEventListener('change', (e) => this._handleImport(e));

        // List grid (delegated)
        this._elements.listsGrid.addEventListener('click', (e) => this._handleListClick(e));

        // Editor screen
        editorForm.addEventListener('submit', (e) => this._handleEditorSubmit(e));
        editorClose.addEventListener('click', () => this._closeEditor());
        cancelBtn.addEventListener('click', () => this._closeEditor());
        addItemBtn.addEventListener('click', () => this._addItem());
        deleteListBtn.addEventListener('click', () => this._deleteCurrentList());

        // Type toggle
        toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => this._setItemType(btn.dataset.type));
        });

        // Roller screen - tap anywhere
        rollerScreen.addEventListener('click', (e) => this._handleRoll(e));
        rollerScreen.addEventListener('touchstart', (e) => {
            // Prevent double-triggering on touch devices
            e.preventDefault();
        }, { passive: false });
        rollerScreen.addEventListener('touchend', (e) => {
            e.preventDefault();
            const touch = e.changedTouches[0];
            this._handleRoll({ clientX: touch.clientX, clientY: touch.clientY });
        }, { passive: false });

        // Keyboard navigation (Escape to go back)
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const current = Router.getCurrentScreen();
                if (current === 'roller-screen') {
                    Router.navigateTo('home-screen');
                } else if (current === 'editor-screen') {
                    this._closeEditor();
                }
            }
        });

        // Swipe back gesture for roller screen
        this._setupSwipeGesture();
    },

    /**
     * Set up swipe-back gesture for roller screen
     */
    _setupSwipeGesture() {
        let startX = 0;
        let startY = 0;

        this._elements.rollerScreen.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });

        this._elements.rollerScreen.addEventListener('touchmove', (e) => {
            // Only handle horizontal swipes from the left edge
            if (startX > 50) return;

            const deltaX = e.touches[0].clientX - startX;
            const deltaY = e.touches[0].clientY - startY;

            // If horizontal swipe is stronger than vertical
            if (Math.abs(deltaX) > Math.abs(deltaY) && deltaX > 100) {
                Router.navigateTo('home-screen');
            }
        }, { passive: true });
    },

    /**
     * Handle navigation events
     */
    _onNavigate(screen, data) {
        // Reset roller state when entering
        if (screen === 'roller-screen' && data?.id) {
            const list = Data.getList(data.id);
            if (!list) {
                Router.navigateTo('home-screen');
                return;
            }
            this._currentList = list;
            this._hasRolled = false;

            const resultEl = this._elements.rollerResult;
            resultEl.innerHTML = '<span class="result-text">Tap anywhere!</span>';
            this._elements.rollerHint.classList.remove('hidden');
        }

        // Refresh lists when returning home
        if (screen === 'home-screen') {
            this._renderLists();
        }
    },

    /**
     * Render the lists grid
     */
    _renderLists() {
        const lists = Data.getLists();
        const grid = this._elements.listsGrid;

        grid.innerHTML = lists.map(list => `
      <div class="list-card floating" data-id="${list.id}">
        <button class="list-card-edit" data-edit="${list.id}" aria-label="Edit list">✏️</button>
        <div class="list-card-name">${this._escapeHtml(list.name)}</div>
        <div class="list-card-count">${list.items.length} item${list.items.length !== 1 ? 's' : ''}</div>
        <div class="list-card-preview">
          ${list.items.slice(0, 3).map(item =>
            `<span class="preview-item">${this._escapeHtml(item)}</span>`
        ).join('')}
          ${list.items.length > 3 ? `<span class="preview-item">+${list.items.length - 3} more</span>` : ''}
        </div>
      </div>
    `).join('');

        // Re-apply floating animation
        setTimeout(() => {
            grid.querySelectorAll('.list-card').forEach((card, i) => {
                Effects.floating.apply(card, {
                    delay: i * 0.1,
                    duration: 3 + Math.random() * 2
                });
                card.style.animationDelay = `${i * 0.1}s`;
            });
        }, 50);
    },

    /**
     * Handle list card clicks
     */
    _handleListClick(e) {
        // Check if edit button was clicked
        const editBtn = e.target.closest('[data-edit]');
        if (editBtn) {
            e.stopPropagation();
            const listId = editBtn.dataset.edit;
            this._openEditor(listId);
            return;
        }

        // Check if card was clicked
        const card = e.target.closest('.list-card');
        if (card) {
            const listId = card.dataset.id;
            Router.navigateTo('roller-screen', { id: listId });
        }
    },

    /**
     * Handle dice roll
     */
    _handleRoll(e) {
        if (!this._currentList) return;

        const x = e.clientX ?? window.innerWidth / 2;
        const y = e.clientY ?? window.innerHeight / 2;

        // Roll the dice
        const result = Data.rollList(this._currentList.id);
        if (!result) return;

        // Trigger celebration effect at touch point
        Effects.celebrations.trigger(x, y);

        // Create ripple at touch point
        TouchEffects.ripple(x, y, this._elements.celebrationContainer);

        // Animate the centered result
        const resultEl = this._elements.rollerResult;
        TouchEffects.jelly(resultEl);

        // Update result display
        if (result.type === 'image') {
            resultEl.innerHTML = `<img class="result-image pop" src="${this._escapeHtml(result.value)}" alt="Result">`;
        } else {
            // Determine text size class based on length
            const text = result.value;
            let sizeClass = '';
            if (text.length > 20) {
                sizeClass = 'text-small';
            } else if (text.length > 8) {
                sizeClass = 'text-medium';
            }
            resultEl.innerHTML = `<span class="result-text pop ${sizeClass}">${this._formatResultText(text)}</span>`;
        }

        // Hide hint after first roll
        if (!this._hasRolled) {
            this._hasRolled = true;
            this._elements.rollerHint.classList.add('hidden');
        }
    },

    /**
     * Open list editor
     */
    _openEditor(listId = null) {
        this._editingList = listId ? Data.getList(listId) : null;

        // Update title
        this._elements.editorTitle.textContent = this._editingList ? 'Edit List' : 'New List';

        // Populate form
        if (this._editingList) {
            this._elements.listName.value = this._editingList.name;
            this._setItemType(this._editingList.type);
            this._renderItems(this._editingList.items);
            this._elements.deleteListBtn.style.display = 'block';
        } else {
            this._elements.listName.value = '';
            this._setItemType('text');
            this._renderItems(['']);
            this._elements.deleteListBtn.style.display = 'none';
        }

        Router.navigateTo('editor-screen');
    },

    /**
     * Close list editor
     */
    _closeEditor() {
        this._editingList = null;
        Router.navigateTo('home-screen');
    },

    /**
     * Set item type (text/image)
     */
    _setItemType(type) {
        this._itemType = type;
        this._elements.toggleBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === type);
        });
    },

    /**
     * Render item inputs
     */
    _renderItems(items = []) {
        const list = this._elements.itemsList;
        list.innerHTML = items.map((item, i) => `
      <div class="item-row">
        <input type="text" value="${this._escapeHtml(item)}" placeholder="${this._itemType === 'image' ? 'Image URL' : 'Item text'}">
        <button type="button" class="item-remove" aria-label="Remove item">×</button>
      </div>
    `).join('');

        // Set up remove handlers
        list.querySelectorAll('.item-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const row = e.target.closest('.item-row');
                if (list.children.length > 1) {
                    row.remove();
                }
            });
        });
    },

    /**
     * Add a new item input
     */
    _addItem() {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
      <input type="text" placeholder="${this._itemType === 'image' ? 'Image URL' : 'Item text'}">
      <button type="button" class="item-remove" aria-label="Remove item">×</button>
    `;

        row.querySelector('.item-remove').addEventListener('click', () => {
            if (this._elements.itemsList.children.length > 1) {
                row.remove();
            }
        });

        this._elements.itemsList.appendChild(row);
        row.querySelector('input').focus();
    },

    /**
     * Handle editor form submission
     */
    _handleEditorSubmit(e) {
        e.preventDefault();

        const name = this._elements.listName.value.trim();
        const items = Array.from(this._elements.itemsList.querySelectorAll('input'))
            .map(input => input.value.trim())
            .filter(item => item.length > 0);

        if (!name) {
            TouchEffects.shake(this._elements.listName);
            return;
        }

        if (items.length === 0) {
            TouchEffects.shake(this._elements.itemsList);
            return;
        }

        const data = {
            name,
            type: this._itemType,
            items
        };

        if (this._editingList) {
            Data.updateList(this._editingList.id, data);
        } else {
            Data.createList(data);
        }

        this._closeEditor();
    },

    /**
     * Delete the current list being edited
     */
    _deleteCurrentList() {
        if (!this._editingList) return;

        if (confirm(`Delete "${this._editingList.name}"?`)) {
            Data.deleteList(this._editingList.id);
            this._closeEditor();
        }
    },

    /**
     * Handle file import
     */
    async _handleImport(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const result = await Data.import(file);
            alert(`Successfully imported ${result.imported} list(s)!`);
            this._renderLists();
        } catch (err) {
            alert('Import failed: ' + err.message);
        }

        // Reset file input
        e.target.value = '';
    },

    /**
     * Initialize theme
     */
    _initTheme() {
        const saved = localStorage.getItem('hitme_theme');
        if (saved) {
            document.documentElement.dataset.theme = saved;
        } else {
            // Use system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.dataset.theme = prefersDark ? 'dark' : 'light';
        }
    },

    /**
     * Toggle between light and dark theme
     */
    _toggleTheme() {
        const current = document.documentElement.dataset.theme;
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        localStorage.setItem('hitme_theme', next);

        // Add a little animation to the toggle
        TouchEffects.bounce(this._elements.themeToggle);
    },

    /**
     * Escape HTML to prevent XSS
     */
    _escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Format result text, separating emojis to render natively
     * Emojis get wrapped in a span with native rendering, text gets gradient
     */
    _formatResultText(text) {
        // Regex to match emoji characters (covers most common emojis)
        const emojiRegex = /(\p{Emoji_Presentation}|\p{Emoji}\uFE0F|[\u{1F3FB}-\u{1F3FF}])/gu;

        // Split text into emoji and non-emoji segments
        const parts = text.split(emojiRegex).filter(part => part.length > 0);

        return parts.map(part => {
            if (emojiRegex.test(part)) {
                // Reset regex lastIndex after test
                emojiRegex.lastIndex = 0;
                return `<span class="result-emoji">${part}</span>`;
            } else {
                return `<span class="result-gradient">${this._escapeHtml(part)}</span>`;
            }
        }).join('');
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => App.init());

export default App;
