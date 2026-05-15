const App = (() => {
    let map, marker, contacts = 0;

    const $ = id => document.getElementById(id);

    function toast(msg, type = 'info') {
        const el = document.createElement('div');
        el.className = 'toast ' + type;
        el.textContent = msg;
        $('toasts').appendChild(el);
        setTimeout(() => el.remove(), 4500);
    }

    function esc(s) {
        return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    function formatAlertTime(t) {
        if (!t) return '';
        try {
            const d = new Date(t);
            if (!isNaN(d.getTime())) {
                return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
            }
        } catch { /* fall through */ }
        return String(t).replace('T', ' ').substring(0, 16);
    }

    function scrollToEl(id) {
        const el = typeof id === 'string' ? document.getElementById(id) : id;
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function highlightSection(id) {
        document.querySelectorAll('.nav-highlight').forEach(n => n.classList.remove('nav-highlight'));
        const el = document.getElementById(id);
        if (el) {
            el.classList.add('nav-highlight');
            setTimeout(() => el.classList.remove('nav-highlight'), 2800);
        }
    }

    function goToContacts() {
        if (!ApiClient.getToken()) {
            toast('Please sign in first, then add emergency contacts.', 'info');
            scrollToEl('authPanel');
            return;
        }
        scrollToEl('contactsSection');
        highlightSection('contactsSection');
        setTimeout(() => $('contactName')?.focus(), 400);
    }

    const INFO_CONTENT = {
        contacts: {
            title: 'Stay connected — add trusted contacts',
            html: '<p>Add people who should be alerted when you send SOS:</p><ol>' +
                '<li>Sign in to your account</li>' +
                '<li>Scroll to <strong>Add contact</strong></li>' +
                '<li>Enter name, 10-digit mobile, and email</li>' +
                '<li>Tap <strong>Add contact</strong></li></ol>' +
                '<p>On SOS, they receive SMS + email with your <strong>live GPS link</strong>.</p>',
            actionLabel: 'Go to Add contact',
            action: goToContacts
        },
        emergency: {
            title: 'Emergency helplines (India)',
            html: '<ul class="info-helplines">' +
                '<li><a href="tel:100"><strong>100</strong> — Police</a></li>' +
                '<li><a href="tel:1091"><strong>1091</strong> — Women helpline (24/7)</a></li>' +
                '<li><a href="tel:108"><strong>108</strong> — Ambulance</a></li>' +
                '<li><a href="tel:112"><strong>112</strong> — National emergency</a></li></ul>' +
                '<p>In danger, call first — then use <strong>SOS</strong> in this app to alert your contacts.</p>',
            actionLabel: 'Open SOS section',
            action: () => { scrollToEl('sosSection'); highlightSection('sosSection'); }
        },
        rights: {
            title: 'Know your rights',
            html: '<p><strong>POSH Act 2013</strong> — protection against workplace harassment.</p>' +
                '<p><strong>Free legal aid</strong> — available through state legal services for women.</p>' +
                '<p>Ask Shakti AI for more details in the chat.</p>',
            actionLabel: 'Ask Shakti AI',
            action: () => { Chatbot.toggle(true); Chatbot.send('women rights POSH legal aid'); }
        },
        sos: {
            title: 'How to send SOS',
            html: '<ol><li>Sign in and add at least one contact</li>' +
                '<li>Allow location when prompted</li>' +
                '<li>Hold <strong>PRESS FOR SOS</strong> for 3 seconds</li>' +
                '<li>Your GPS + alert goes to all contacts</li></ol>',
            actionLabel: 'Go to SOS button',
            action: () => { scrollToEl('sosSection'); highlightSection('sosSection'); }
        },
        chat: {
            title: 'Shakti AI — safety assistant',
            html: '<p>Ask about SOS, helplines, adding contacts, SMS alerts, or legal rights.</p>' +
                '<p>Works in English. Voice assistant supports Hindi + English.</p>',
            actionLabel: 'Open chat',
            action: () => Chatbot.toggle(true)
        },
        map: {
            title: 'Live location map',
            html: '<p>After you send SOS, your GPS position appears on the map below.</p>' +
                '<p>You can zoom, drag, and share the Google Maps link from alert history.</p>',
            actionLabel: 'View map',
            action: () => { scrollToEl('mapSection'); highlightSection('mapSection'); }
        }
    };

    function showInfoPanel(key) {
        const data = INFO_CONTENT[key];
        const panel = $('quickInfoPanel');
        if (!data || !panel) return;
        $('infoPanelTitle').innerHTML = '<i class="fas fa-circle-info"></i> ' + esc(data.title);
        $('infoPanelBody').innerHTML = data.html;
        const actions = $('infoPanelActions');
        actions.innerHTML = data.actionLabel
            ? '<button type="button" class="btn btn-primary info-action-btn">' + esc(data.actionLabel) + '</button>'
            : '';
        const btn = actions.querySelector('.info-action-btn');
        if (btn && data.action) btn.onclick = () => data.action();
        panel.classList.remove('hidden');
        scrollToEl('quickInfoPanel');
    }

    function setupQuickNav() {
        $('infoPanelClose')?.addEventListener('click', () => $('quickInfoPanel')?.classList.add('hidden'));

        document.querySelectorAll('[data-nav]').forEach(el => {
            el.addEventListener('click', () => {
                const nav = el.dataset.nav;
                const info = el.dataset.info;
                if (info) showInfoPanel(info);

                if (nav === 'chat') {
                    Chatbot.toggle(true);
                    return;
                }
                if (nav === 'voice') {
                    scrollToEl('assistSection');
                    return;
                }
                if (nav === 'hindi') {
                    if (typeof VoiceAssist !== 'undefined' && VoiceAssist.setLang) VoiceAssist.setLang('hi');
                    scrollToEl('assistSection');
                    return;
                }
                if (nav === 'sos') {
                    scrollToEl('sosSection');
                    highlightSection('sosSection');
                    return;
                }
                if (nav === 'contacts') {
                    goToContacts();
                    return;
                }
                if (nav === 'map') {
                    scrollToEl('mapSection');
                    highlightSection('mapSection');
                    return;
                }
                if (nav === 'history') {
                    scrollToEl('alertHistorySection');
                    return;
                }
                if (nav === 'auth') {
                    scrollToEl(ApiClient.getToken() ? 'sessionBar' : 'authPanel');
                    return;
                }
                if (nav === 'emergency') {
                    if (!info) {
                        Chatbot.toggle(true);
                        Chatbot.send('helpline numbers 1091 100 108');
                    }
                    scrollToEl('safetySection');
                    return;
                }
                if (nav === 'rights') {
                    if (!info) {
                        Chatbot.toggle(true);
                        Chatbot.send('women rights POSH legal aid');
                    }
                    scrollToEl('safetySection');
                    return;
                }
            });
        });
    }

    function statusBadge(status) {
        const s = String(status || 'SKIPPED').toUpperCase();
        const map = {
            SENT: { cls: 'ok', label: 'Sent ✓', hi: 'भेजा गया' },
            LOGGED: { cls: 'demo', label: 'Logged ✓', hi: 'लॉग हुआ (डेमो)' },
            SKIPPED: { cls: 'skip', label: 'Skipped', hi: 'नहीं भेजा' },
            FAILED: { cls: 'fail', label: 'Failed ✗', hi: 'फेल' },
            INVALID_PHONE: { cls: 'fail', label: 'Bad number', hi: 'गलत नंबर' }
        };
        const m = map[s] || { cls: 'skip', label: s, hi: s };
        return '<span class="delivery-badge ' + m.cls + '" title="' + m.hi + '">' + m.label + '</span>';
    }

    function renderDeliveryPanel(deliveries, smsSent, emailsSent) {
        const panel = $('deliveryPanel');
        if (!panel) return;
        if (!deliveries || !deliveries.length) {
            panel.classList.add('hidden');
            return;
        }
        panel.classList.remove('hidden');
        panel.innerHTML =
            '<h3 class="delivery-title"><i class="fas fa-paper-plane"></i> Message delivery status</h3>' +
            '<p class="delivery-summary">SMS sent: <strong>' + (smsSent || 0) + '</strong> · Email sent: <strong>' + (emailsSent || 0) + '</strong> — check each contact below. In demo mode, details also appear in the server console.</p>' +
            '<div class="delivery-table-wrap"><table class="delivery-table">' +
            '<thead><tr><th>Contact</th><th>SMS</th><th>Email</th></tr></thead><tbody>' +
            deliveries.map(d => '<tr><td><strong>' + esc(d.contactName) + '</strong><br><small>' + esc(d.phone || '') + ' ' + esc(d.email || '') + '</small></td>' +
            '<td>' + statusBadge(d.smsStatus) + '</td><td>' + statusBadge(d.emailStatus) + '</td></tr>').join('') +
            '</tbody></table></div>' +
            '<p class="delivery-note"><i class="fas fa-circle-info"></i> <strong>Who marks problem solved?</strong> You tap "I am safe — mark resolved" in Alert history. Admin can also set RESOLVED from the dashboard.</p>';
    }

    function alertStatusBadge(status) {
        const s = String(status || 'ACTIVE').toUpperCase();
        const cls = s === 'RESOLVED' ? 'resolved' : 'active';
        return '<span class="alert-status-pill ' + cls + '">' + s + '</span>';
    }

    async function resolveAlert(id) {
        const note = prompt('Optional note (e.g. "I reached home safely"):') || '';
        const path = '/api/emergency/alerts/' + id + '/resolve';
        const body = { note: note || 'Marked safe by user' };
        try {
            try {
                await ApiClient.post(path, body);
            } catch (e1) {
                await ApiClient.put(path, body);
            }
            toast('Marked as RESOLVED — stay safe!', 'success');
            await loadAlerts();
        } catch (e) {
            toast(e.message || 'Could not update alert. Restart server: mvn spring-boot:run', 'error');
        }
    }

    function showAuthUI(loggedIn) {
        $('authPanel').classList.toggle('hidden', loggedIn);
        $('sessionBar').classList.toggle('hidden', !loggedIn);
        document.querySelectorAll('[data-auth]').forEach(el => el.classList.toggle('hidden', !loggedIn));
        if (loggedIn) {
            if (!map) initMap();
            setTimeout(refreshMap, 400);
        }
    }

    function refreshMap() {
        if (!map) return;
        map.invalidateSize(true);
        const c = map.getCenter();
        map.setView(c, map.getZoom(), { animate: false });
    }

    function switchTab(tab) {
        document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
        $('loginPanel').classList.toggle('active', tab === 'login');
        $('registerPanel').classList.toggle('active', tab === 'register');
    }

    async function loadStats() {
        try {
            const r = await ApiClient.get('/api/public/stats');
            const d = r.data || {};
            $('statUsers').textContent = d.totalUsers ?? 0;
            $('statAlerts').textContent = d.totalAlerts ?? 0;
            $('statContacts').textContent = d.totalContacts ?? 0;
        } catch { /* ignore */ }
    }

    async function register() {
        const name = $('regName').value.trim();
        const email = $('regEmail').value.trim();
        const password = $('regPassword').value;
        const phone = $('regPhone').value.trim();

        if (!Validators.name(name)) return toast('Enter your full name.', 'error');
        if (!Validators.email(email)) return toast('Enter a valid email.', 'error');
        if (!Validators.password(password)) return toast('Password min 6 characters.', 'error');
        if (!Validators.phone(phone)) return toast('Enter valid 10-digit mobile (starts 6-9).', 'error');

        try {
            await ApiClient.post('/api/auth/register', { name, email, password, phone });
            toast('Account created! Please sign in.', 'success');
            switchTab('login');
            $('loginEmail').value = email;
            loadStats();
        } catch (e) { toast(e.message, 'error'); }
    }

    async function login() {
        const email = $('loginEmail').value.trim();
        const password = $('loginPassword').value;
        if (!Validators.email(email)) return toast('Enter valid email.', 'error');
        if (!password) return toast('Enter password.', 'error');
        try {
            const r = await ApiClient.post('/api/auth/login', { email, password }, { auth: false });
            const d = r.data;
            ApiClient.setSession(d.token, { name: d.name, email: d.email, phone: d.phone });
            $('sessionName').textContent = d.name || d.email;
            $('sessionEmail').textContent = d.email;
            showAuthUI(true);
            toast('Welcome, ' + (d.name || email) + '!', 'success');
            await loadContacts();
            await loadAlerts();
            loadStats();
        } catch (e) { toast(e.message, 'error'); }
    }

    function logout() {
        ApiClient.clearSession();
        showAuthUI(false);
        toast('Signed out.', 'info');
    }

    async function loadContacts() {
        const list = $('contactList');
        try {
            const r = await ApiClient.get('/api/contacts');
            const items = r.data || [];
            contacts = items.length;
            $('contactCountBadge').textContent = contacts;
            if (!items.length) {
                list.innerHTML = '<li class="empty">No contacts yet. Add one below.</li>';
                return;
            }
            list.innerHTML = items.map(c => `
                <li class="row">
                    <div><strong>${esc(c.name)}</strong><br><small>${esc(c.relationship)} · ${esc(c.phone)}</small></div>
                    <button type="button" class="del" onclick="App.delContact(${c.id})">Remove</button>
                </li>`).join('');
        } catch (e) {
            list.innerHTML = '<li class="empty">' + esc(e.message) + '</li>';
        }
    }

    async function addContact() {
        const body = {
            name: $('contactName').value.trim(),
            phone: $('contactPhone').value.trim(),
            email: $('contactEmail').value.trim(),
            relationship: $('contactRelation').value
        };
        if (!Validators.name(body.name)) return toast('Enter contact name.', 'error');
        if (!Validators.phone(body.phone)) return toast('Invalid phone number.', 'error');
        if (!Validators.email(body.email)) return toast('Invalid email.', 'error');
        try {
            await ApiClient.post('/api/contacts', body);
            toast('Contact added.', 'success');
            $('contactName').value = $('contactPhone').value = $('contactEmail').value = '';
            await loadContacts();
            loadStats();
        } catch (e) { toast(e.message, 'error'); }
    }

    async function delContact(id) {
        if (!confirm('Remove this contact?')) return;
        try {
            await ApiClient.delete('/api/contacts/' + id);
            toast('Removed.', 'info');
            await loadContacts();
            loadStats();
        } catch (e) { toast(e.message, 'error'); }
    }

    async function loadAlerts() {
        const box = $('alertHistory');
        try {
            const r = await ApiClient.get('/api/emergency/history');
            const items = r.data || [];
            if (!items.length) {
                box.innerHTML = '<p class="empty">No SOS alerts yet.</p>';
                return;
            }
            box.innerHTML = items.map(a => {
                const resolved = (a.status || '').toUpperCase() === 'RESOLVED';
                let resolvedHtml = '';
                if (resolved && a.resolvedBy) {
                    resolvedHtml = '<p class="resolved-info"><i class="fas fa-check-circle"></i> Resolved by <strong>' + esc(a.resolvedBy) + '</strong>' +
                        (a.resolvedAt ? ' · ' + esc(a.resolvedAt) : '') + '</p>' +
                        (a.resolutionNote ? '<p class="resolved-note">' + esc(a.resolutionNote) + '</p>' : '');
                }
                const resolveBtn = resolved ? '' :
                    '<button type="button" class="btn-resolve" onclick="App.resolveAlert(' + a.id + ')"><i class="fas fa-shield-heart"></i> I am safe — mark resolved</button>';
                return '<div class="alert-history-card ' + (resolved ? 'is-resolved' : '') + '">' +
                    '<div class="alert-card-head"><strong>SOS #' + a.id + '</strong> ' + alertStatusBadge(a.status) + '</div>' +
                    '<small>' + esc(formatAlertTime(a.time)) + '</small>' +
                    '<p class="alert-deliveries-mini">SMS ' + (a.smsSentCount || 0) + '/' + (a.totalContacts || 0) +
                    ' · Email ' + (a.emailSentCount || 0) + '/' + (a.totalContacts || 0) + '</p>' +
                    resolvedHtml +
                    '<a href="' + esc(a.mapLink) + '" target="_blank" rel="noopener">View on map</a>' +
                    resolveBtn + '</div>';
            }).join('');
        } catch (e) {
            box.innerHTML = '<p class="empty">' + esc(e.message) + '</p>';
        }
    }

    function initMap() {
        const el = document.getElementById('map');
        if (!el || map) return;

        map = L.map('map', {
            zoomControl: true,
            scrollWheelZoom: true
        }).setView([20.5937, 78.9629], 5);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);

        const pin = L.divIcon({
            className: 'sos-map-pin',
            html: '<div class="pin-3d"><i class="fas fa-location-dot"></i></div>',
            iconSize: [36, 36],
            iconAnchor: [18, 36]
        });

        map._sosPinIcon = pin;
        setTimeout(refreshMap, 200);
    }

    function triggerSos() {
        if (!ApiClient.getToken()) return toast('Sign in first.', 'error');
        if (!contacts) return toast('Add at least one emergency contact.', 'error');

        const btn = $('sosBtn');
        let n = 3;
        btn.disabled = true;
        btn.textContent = 'Hold... ' + n;
        const t = setInterval(() => {
            n--;
            if (n > 0) btn.textContent = 'Hold... ' + n;
            else {
                clearInterval(t);
                btn.textContent = 'Sending...';
                sendSos(btn);
            }
        }, 1000);
    }

    function sendSos(btn) {
        if (!map) initMap();
        navigator.geolocation.getCurrentPosition(async pos => {
            const lat = pos.coords.latitude, lon = pos.coords.longitude;
            map.setView([lat, lon], 16);
            if (marker) map.removeLayer(marker);
            marker = L.marker([lat, lon], { icon: map._sosPinIcon }).addTo(map);
            marker.bindPopup('<strong>Your SOS location</strong><br>' + lat.toFixed(5) + ', ' + lon.toFixed(5)).openPopup();
            setTimeout(refreshMap, 150);
            document.getElementById('mapSection')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

            try {
                const r = await ApiClient.post('/api/emergency/panic?latitude=' + lat + '&longitude=' + lon);
                const d = r.data || {};
                const deliveries = d.deliveries || [];
                const smsSent = d.smsSent ?? 0;
                const emailsSent = d.emailsSent ?? 0;
                const box = $('sosStatus');
                box.classList.add('show');
                box.innerHTML =
                    '<strong class="sos-ok-title">SOS sent successfully</strong>' +
                    '<p>' + esc(r.message) + '</p>';
                renderDeliveryPanel(deliveries, smsSent, emailsSent);
                toast(r.message || 'SOS sent to your contacts!', 'success');
                await loadAlerts();
                loadStats();
            } catch (e) { toast(e.message, 'error'); }
            btn.disabled = false;
            btn.textContent = 'PRESS FOR SOS';
        }, () => {
            toast('Allow location access for SOS.', 'error');
            btn.disabled = false;
            btn.textContent = 'PRESS FOR SOS';
        }, { enableHighAccuracy: true, timeout: 15000 });
    }

    async function init() {
        window.ShaktiApp = { triggerSos };
        UiUtils.initPasswordToggles();
        ThemeManager.init();
        Chatbot.init();
        VoiceAssist.init();
        setupQuickNav();

        document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
        $('loginBtn').addEventListener('click', login);
        $('registerBtn').addEventListener('click', register);
        $('logoutBtn').addEventListener('click', logout);
        $('addContactBtn').addEventListener('click', addContact);
        $('sosBtn').addEventListener('click', triggerSos);

        $('regPhone').addEventListener('input', function() {
            $('regPhoneError').textContent = this.value && !Validators.phone(this.value) ? '10-digit number starting 6-9' : '';
        });
        $('contactPhone').addEventListener('input', function() {
            $('contactPhoneError').textContent = this.value && !Validators.phone(this.value) ? '10-digit number starting 6-9' : '';
        });

        if (ApiClient.getToken()) {
            try {
                const r = await ApiClient.get('/api/auth/me');
                ApiClient.setSession(ApiClient.getToken(), r.data);
                $('sessionName').textContent = r.data.name || r.data.email;
                $('sessionEmail').textContent = r.data.email;
                showAuthUI(true);
                await loadContacts();
                await loadAlerts();
            } catch { ApiClient.clearSession(); showAuthUI(false); }
        } else {
            showAuthUI(false);
        }
        loadStats();
    }

    return { init, delContact, resolveAlert };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
