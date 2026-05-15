/** Password show/hide eye icon */
const UiUtils = {
    initPasswordToggles() {
        document.querySelectorAll('[data-toggle-password]').forEach(wrap => {
            const input = wrap.querySelector('input');
            const btn = wrap.querySelector('.eye-btn');
            if (!input || !btn) return;
            btn.addEventListener('click', () => {
                const show = input.type === 'password';
                input.type = show ? 'text' : 'password';
                btn.querySelector('i').className = show ? 'fas fa-eye-slash' : 'fas fa-eye';
                btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
            });
        });
    }
};
