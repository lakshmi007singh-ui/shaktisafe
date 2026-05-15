const AdminApp = (() => {
    const $ = id => document.getElementById(id);

    function toast(msg, type = 'info') {
        const el = document.createElement('div');
        el.className = 'admin-toast ' + type;
        el.textContent = msg;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 4500);
    }

    function formatTime(t) {
        if (!t) return '—';
        try {
            const d = new Date(t);
            if (!isNaN(d.getTime())) {
                return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
            }
        } catch { /* fall through */ }
        return String(t).replace('T', ' ').substring(0, 16);
    }

    function deliveryCell(sent, total) {
        const s = sent ?? 0;
        const tot = total ?? 0;
        const cls = s > 0 ? 'delivery-ok' : 'delivery-zero';
        return '<span class="' + cls + '">' + s + '/' + tot + '</span>';
    }

    async function resolveAlert(id, btn) {
        if (!confirm('Mark this alert as RESOLVED?')) return;
        const path = '/api/admin/alerts/' + id + '/resolve';
        const body = { note: 'Resolved by admin' };
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Updating…';
        }
        try {
            try {
                await ApiClient.post(path, body);
            } catch (e1) {
                await ApiClient.put(path, body);
            }
            toast('Alert marked RESOLVED.', 'success');
            await refresh();
        } catch (e) {
            toast(e.message || 'Failed to update. Restart server: mvn spring-boot:run', 'error');
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Mark RESOLVED';
            }
        }
    }

    async function checkHealth() {
        const el = $('adminServerStatus');
        if (!el) return;
        try {
            await ApiClient.get('/api/health');
            el.className = 'status-pill online';
            el.textContent = 'Server online';
        } catch {
            el.className = 'status-pill offline';
            el.textContent = 'Server offline';
        }
    }

    async function login() {
        const user = $('adminUser').value.trim();
        const pass = $('adminPass').value;
        $('loginError').textContent = '';
        if (!user || !pass) { $('loginError').textContent = 'Enter username and password.'; return; }
        try {
            await ApiClient.post('/api/admin/login', { username: user, password: pass }, { auth: false });
            $('loginScreen').classList.add('hidden');
            $('dashboard').classList.remove('hidden');
            await refresh();
        } catch (e) {
            $('loginError').textContent = e.message;
        }
    }

    function logout() {
        $('dashboard').classList.add('hidden');
        $('loginScreen').classList.remove('hidden');
        $('adminUser').value = $('adminPass').value = '';
    }

    function table(tbodySel, html, cols, empty) {
        const tbody = document.querySelector(tbodySel + ' tbody');
        tbody.innerHTML = html || '<tr><td colspan="' + cols + '" class="empty">' + empty + '</td></tr>';
    }

    function statusBadge(status) {
        const s = String(status || '').toUpperCase();
        const cls = s === 'ACTIVE' ? 'badge-active' : 'badge-resolved';
        return '<span class="badge ' + cls + '">' + esc(s || '—') + '</span>';
    }

    async function refresh() {
        const [st, us, co, al, fb] = await Promise.all([
            ApiClient.get('/api/admin/stats'),
            ApiClient.get('/api/admin/users'),
            ApiClient.get('/api/admin/contacts'),
            ApiClient.get('/api/admin/alerts'),
            ApiClient.get('/api/admin/feedback')
        ]);
        const s = st.data || {};
        const userCount = s.totalUsers ?? 0;
        const contactCount = s.totalContacts ?? 0;
        const alertCount = s.totalAlerts ?? 0;
        const feedbackCount = s.totalFeedback ?? 0;
        const avgRating = s.averageRating ?? 0;

        $('statUsers').textContent = userCount;
        $('statContacts').textContent = contactCount;
        $('statAlerts').textContent = alertCount;
        $('statFeedback').textContent = feedbackCount;
        $('statAvgRating').textContent = feedbackCount > 0 ? Number(avgRating).toFixed(1) : '—';
        $('usersCount').textContent = userCount;
        $('contactsCount').textContent = contactCount;
        $('alertsCount').textContent = alertCount;
        $('feedbackCount').textContent = feedbackCount;

        const users = us.data || [];
        table('#usersTable', users.map(u =>
            '<tr><td><strong>' + esc(u.name) + '</strong></td><td>' + esc(u.email) + '</td><td>' + esc(u.phone) + '</td></tr>'
        ).join(''), 3, 'No users registered yet');

        const contacts = co.data || [];
        table('#contactsTable', contacts.map(c =>
            '<tr><td>' + esc(c.owner) + '</td><td>' + esc(c.name) + '</td><td>' + esc(c.phone) + '</td><td>' + esc(c.email) + '</td></tr>'
        ).join(''), 4, 'No emergency contacts yet');

        const alerts = al.data || [];
        table('#alertsTable', alerts.map(a => {
            const resolved = (a.status || '').toUpperCase() === 'RESOLVED';
            const action = resolved ? '—' :
                '<button type="button" class="btn-admin-resolve" data-id="' + a.id + '">Mark RESOLVED</button>';
            return '<tr><td>' + esc(a.user) + '</td><td>' + esc(formatTime(a.time)) +
                '</td><td>' + deliveryCell(a.smsSent, a.totalContacts) +
                '</td><td>' + deliveryCell(a.emailsSent, a.totalContacts) +
                '</td><td>' + statusBadge(a.status) + '</td><td>' + esc(a.resolvedBy || '—') +
                '</td><td>' + action + '</td></tr>';
        }).join(''), 7, 'No SOS alerts yet');

        document.querySelectorAll('.btn-admin-resolve').forEach(btn => {
            btn.onclick = () => resolveAlert(btn.dataset.id, btn);
        });

        const feedback = fb.data || [];
        table('#feedbackTable', feedback.map(f =>
            '<tr><td>' + starHtml(f.rating) + '</td><td><strong>' + esc(f.name) + '</strong></td>' +
            '<td>' + esc(f.email || '—') + '</td><td class="msg-cell">' + esc(f.message) + '</td>' +
            '<td>' + esc(formatTime(f.time)) + '</td></tr>'
        ).join(''), 5, 'No feedback yet');
    }

    function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

    function starHtml(rating) {
        const r = Math.round(Number(rating) || 0);
        let html = '<span class="admin-stars">';
        for (let i = 1; i <= 5; i++) {
            html += '<i class="fas fa-star' + (i <= r ? ' on' : '') + '"></i>';
        }
        return html + '</span>';
    }

    async function clearAll() {
        if (!confirm('Delete ALL users, contacts, and alerts? This cannot be undone.')) return;
        await ApiClient.delete('/api/admin/clear');
        await refresh();
        alert('All data cleared.');
    }

    function init() {
        ThemeManager.init();
        UiUtils.initPasswordToggles();
        checkHealth();
        $('loginBtn').onclick = login;
        $('refreshBtn').onclick = refresh;
        $('clearBtn').onclick = clearAll;
        $('logoutBtn').onclick = logout;
        $('adminPass').onkeydown = e => { if (e.key === 'Enter') login(); };
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => AdminApp.init());
