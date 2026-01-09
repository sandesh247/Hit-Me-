/**
 * Hit Me! - Simple Hash Router
 * 
 * Handles navigation between screens using hash-based routing.
 * Supports browser back/forward and swipe-back gestures.
 */

const Router = {
    _screens: {},
    _currentScreen: null,
    _history: [],
    _onNavigate: null,

    /**
     * Initialize the router
     */
    init(options = {}) {
        this._onNavigate = options.onNavigate;

        // Register all screens
        document.querySelectorAll('.screen').forEach(screen => {
            this._screens[screen.id] = screen;
        });

        // Handle hash changes
        window.addEventListener('hashchange', () => this._handleHashChange());

        // Handle browser back
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.screen) {
                this.navigateTo(e.state.screen, e.state.data, false);
            }
        });

        // Initial route
        this._handleHashChange();
    },

    /**
     * Navigate to a screen
     */
    navigateTo(screenId, data = {}, pushState = true) {
        const screen = this._screens[screenId];
        if (!screen) {
            console.error('Screen not found:', screenId);
            return;
        }

        // Hide current screen
        if (this._currentScreen) {
            this._currentScreen.classList.remove('active');
        }

        // Show new screen
        screen.classList.add('active');
        this._currentScreen = screen;

        // Update history
        if (pushState) {
            this._history.push({ screen: screenId, data });
            window.history.pushState({ screen: screenId, data }, '', `#${screenId}`);
        }

        // Callback
        if (this._onNavigate) {
            this._onNavigate(screenId, data);
        }
    },

    /**
     * Go back to previous screen
     */
    back() {
        if (this._history.length > 1) {
            this._history.pop();
            const prev = this._history[this._history.length - 1];
            this.navigateTo(prev.screen, prev.data, false);
            window.history.back();
        }
    },

    /**
     * Get current screen ID
     */
    getCurrentScreen() {
        return this._currentScreen ? this._currentScreen.id : null;
    },

    /**
     * Handle hash change
     */
    _handleHashChange() {
        const hash = window.location.hash.slice(1) || 'home-screen';

        // Parse hash for screen and data
        let screenId = hash;
        let data = {};

        if (hash.includes('?')) {
            const [screen, query] = hash.split('?');
            screenId = screen;
            data = Object.fromEntries(new URLSearchParams(query));
        }

        // Check if screen exists
        if (!this._screens[screenId]) {
            screenId = 'home-screen';
        }

        this.navigateTo(screenId, data, false);
    },

    /**
     * Get URL with screen and data
     */
    getUrl(screenId, data = {}) {
        const params = new URLSearchParams(data).toString();
        return params ? `#${screenId}?${params}` : `#${screenId}`;
    }
};

export default Router;
