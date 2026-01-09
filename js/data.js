/**
 * Hit Me! - Data Management
 * 
 * Handles list storage, persistence, and import/export.
 * Uses localStorage for persistence.
 */

const Data = {
    STORAGE_KEY: 'hitme_lists',
    DEFAULTS_LOADED_KEY: 'hitme_defaults_loaded',

    // Current lists in memory
    _lists: [],

    // Default lists (pre-seeded content)
    _defaults: [
        {
            id: 'default-dice',
            name: 'Classic Dice',
            type: 'text',
            items: ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'],
            isDefault: true,
            createdAt: Date.now()
        },
        {
            id: 'default-yesno',
            name: 'Yes / No',
            type: 'text',
            items: ['Yes', 'No'],
            isDefault: true,
            createdAt: Date.now()
        },
        {
            id: 'default-8ball',
            name: 'Magic 8-Ball',
            type: 'text',
            items: [
                'It is certain',
                'Without a doubt',
                'Yes definitely',
                'You may rely on it',
                'As I see it, yes',
                'Most likely',
                'Outlook good',
                'Yes',
                'Signs point to yes',
                'Reply hazy, try again',
                'Ask again later',
                'Better not tell you now',
                'Cannot predict now',
                'Concentrate and ask again',
                'Don\'t count on it',
                'My reply is no',
                'My sources say no',
                'Outlook not so good',
                'Very doubtful'
            ],
            isDefault: true,
            createdAt: Date.now()
        },
        {
            id: 'default-colors',
            name: 'Rainbow Colors',
            type: 'text',
            items: ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Indigo', 'Violet'],
            isDefault: true,
            createdAt: Date.now()
        },
        {
            id: 'default-weekdays',
            name: 'Weekdays',
            type: 'text',
            items: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            isDefault: true,
            createdAt: Date.now()
        },
        {
            id: 'default-coin',
            name: 'Coin Flip',
            type: 'text',
            items: ['Heads', 'Tails'],
            isDefault: true,
            createdAt: Date.now()
        },
        {
            id: 'default-rps',
            name: 'Rock Paper Scissors',
            type: 'text',
            items: ['🪨 Rock', '📄 Paper', '✂️ Scissors'],
            isDefault: true,
            createdAt: Date.now()
        },
        {
            id: 'default-emotions',
            name: 'Mood Picker',
            type: 'text',
            items: ['😀 Happy', '😢 Sad', '😠 Angry', '😱 Scared', '😍 Loving', '😴 Sleepy', '🤔 Thoughtful'],
            isDefault: true,
            createdAt: Date.now()
        }
    ],

    /**
     * Initialize data layer - load from storage or seed defaults
     */
    async init() {
        const stored = localStorage.getItem(this.STORAGE_KEY);

        if (stored) {
            try {
                this._lists = JSON.parse(stored);
            } catch (e) {
                console.error('Failed to parse stored lists:', e);
                this._lists = [];
            }
        }

        // Load defaults if first run
        const defaultsLoaded = localStorage.getItem(this.DEFAULTS_LOADED_KEY);
        if (!defaultsLoaded) {
            this._lists = [...this._defaults, ...this._lists];
            this._save();
            localStorage.setItem(this.DEFAULTS_LOADED_KEY, 'true');
        }

        return this._lists;
    },

    /**
     * Get all lists
     */
    getLists() {
        return [...this._lists];
    },

    /**
     * Get a single list by ID
     */
    getList(id) {
        return this._lists.find(list => list.id === id);
    },

    /**
     * Create a new list
     */
    createList(data) {
        const list = {
            id: this._generateId(),
            name: data.name || 'Untitled List',
            type: data.type || 'text',
            items: data.items || [],
            isDefault: false,
            createdAt: Date.now()
        };

        this._lists.unshift(list);
        this._save();
        return list;
    },

    /**
     * Update an existing list
     */
    updateList(id, data) {
        const index = this._lists.findIndex(list => list.id === id);
        if (index === -1) return null;

        this._lists[index] = {
            ...this._lists[index],
            ...data,
            id, // Preserve ID
            updatedAt: Date.now()
        };

        this._save();
        return this._lists[index];
    },

    /**
     * Delete a list
     */
    deleteList(id) {
        const index = this._lists.findIndex(list => list.id === id);
        if (index === -1) return false;

        this._lists.splice(index, 1);
        this._save();
        return true;
    },

    /**
     * Roll a random item from a list
     */
    rollList(id) {
        const list = this.getList(id);
        if (!list || list.items.length === 0) return null;

        const index = Math.floor(Math.random() * list.items.length);
        return {
            value: list.items[index],
            index,
            type: list.type
        };
    },

    /**
     * Export all lists as JSON
     */
    export() {
        const data = {
            version: 1,
            exportedAt: new Date().toISOString(),
            lists: this._lists
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `hitme-lists-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
    },

    /**
     * Import lists from JSON file
     */
    async import(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);

                    if (!data.lists || !Array.isArray(data.lists)) {
                        throw new Error('Invalid file format');
                    }

                    // Merge imported lists (avoid duplicates by ID)
                    const existingIds = new Set(this._lists.map(l => l.id));
                    const newLists = data.lists.filter(l => !existingIds.has(l.id));

                    // Add imported lists with new IDs if they already exist
                    data.lists.forEach(list => {
                        if (existingIds.has(list.id)) {
                            list.id = this._generateId();
                            newLists.push(list);
                        }
                    });

                    this._lists = [...newLists, ...this._lists];
                    this._save();

                    resolve({ imported: newLists.length, total: this._lists.length });
                } catch (e) {
                    reject(new Error('Failed to parse import file: ' + e.message));
                }
            };

            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    },

    /**
     * Reset to defaults (clear all custom lists)
     */
    resetToDefaults() {
        this._lists = [...this._defaults];
        this._save();
        return this._lists;
    },

    /**
     * Save to localStorage
     */
    _save() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this._lists));
        } catch (e) {
            console.error('Failed to save lists:', e);
            // Handle quota exceeded or other errors
            if (e.name === 'QuotaExceededError' || e.code === 22) {
                alert('Storage full! Unable to save changes.');
            }
        }
    },

    /**
     * Generate a unique ID
     */
    _generateId() {
        return `list-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
    }
};

export default Data;
