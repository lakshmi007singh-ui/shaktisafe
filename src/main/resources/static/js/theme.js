/** Dark / light theme — persists in localStorage */
const ThemeManager = (() => {
    const KEY = 'shaktisafe-theme';

    function get() {
        return localStorage.getItem(KEY) || 'dark';
    }

    function apply(theme) {
        const t = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', t);
        localStorage.setItem(KEY, t);
        document.querySelectorAll('.theme-toggle').forEach(btn => {
            const icon = btn.querySelector('i');
            if (icon) {
                icon.className = t === 'light' ? 'fas fa-moon' : 'fas fa-sun';
            }
            btn.setAttribute('aria-label', t === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
            btn.setAttribute('title', t === 'light' ? 'Dark mode' : 'Light mode');
        });
    }

    function toggle() {
        apply(get() === 'dark' ? 'light' : 'dark');
    }

    function init() {
        apply(get());
        document.querySelectorAll('.theme-toggle').forEach(btn => {
            btn.addEventListener('click', toggle);
        });
    }

    return { init, toggle, get, apply };
})();

/* Apply before paint to avoid flash */
ThemeManager.apply(ThemeManager.get());
