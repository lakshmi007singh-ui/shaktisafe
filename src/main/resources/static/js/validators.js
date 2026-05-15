const Validators = {
    email(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
    },
    phone(value) {
        return /^[6-9]\d{9}$/.test(String(value || '').trim());
    },
    password(value) {
        return String(value || '').length >= 6;
    },
    name(value) {
        return String(value || '').trim().length >= 2;
    }
};
