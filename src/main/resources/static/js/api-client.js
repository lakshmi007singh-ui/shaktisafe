/**
 * Centralized API client — handles JSON, errors, and auth headers.
 */
const ApiClient = (() => {
    const TOKEN_KEY = 'shaktisafe_token';
    const USER_KEY = 'shaktisafe_user';

    function getToken() {
        return localStorage.getItem(TOKEN_KEY) || '';
    }

    function setSession(token, user) {
        if (token) localStorage.setItem(TOKEN_KEY, token);
        if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    function clearSession() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }

    function getUser() {
        try {
            return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
        } catch {
            return null;
        }
    }

    async function request(path, options = {}) {
        const headers = {
            'Accept': 'application/json',
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...options.headers
        };

        const token = getToken();
        if (token && options.auth !== false) {
            headers['Authorization'] = 'Bearer ' + token;
        }

        let response;
        try {
            response = await fetch(path, { ...options, headers });
        } catch {
            throw new Error('Cannot reach server. Start the app with: mvn spring-boot:run');
        }

        let body;
        const text = await response.text();
        try {
            body = text ? JSON.parse(text) : {};
        } catch {
            throw new Error('Invalid server response (HTTP ' + response.status + ')');
        }

        if (!response.ok || body.success === false) {
            throw new Error(body.message || ('Request failed (HTTP ' + response.status + ')'));
        }

        return body;
    }

    return {
        getToken,
        setSession,
        clearSession,
        getUser,
        get: (path) => request(path, { method: 'GET' }),
        post: (path, data, opts = {}) => request(path, {
            method: 'POST',
            body: data !== undefined ? JSON.stringify(data) : undefined,
            ...opts
        }),
        delete: (path) => request(path, { method: 'DELETE' }),
        patch: (path, data, opts = {}) => request(path, {
            method: 'PATCH',
            body: data !== undefined ? JSON.stringify(data) : undefined,
            ...opts
        }),
        put: (path, data, opts = {}) => request(path, {
            method: 'PUT',
            body: data !== undefined ? JSON.stringify(data) : undefined,
            ...opts
        })
    };
})();
