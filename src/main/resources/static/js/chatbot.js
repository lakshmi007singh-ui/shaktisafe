/** Shakti AI chatbot — English UI; works offline with local answers */
const Chatbot = (() => {
    const $ = id => document.getElementById(id);
    let open = false;

    function normalize(t) {
        return String(t || '').trim().toLowerCase();
    }

    function localReply(text) {
        const m = normalize(text);
        if (!m) return 'Please type your question.';

        if (/hello|hi|hey|namaste/.test(m)) {
            return 'Hello! I\'m Shakti — ask about SOS, helplines, contacts, or rights.';
        }
        if (/sos|panic|emergency/.test(m)) {
            return 'To send SOS: sign in, then hold the SOS button for 3 seconds. GPS and SMS go to your contacts.';
        }
        if (/1091|helpline|women/.test(m)) {
            return 'Women helpline: 1091 | Police: 100 | Ambulance: 108 | National: 112';
        }
        if (/police|100/.test(m)) return 'Police emergency: 100';
        if (/108|ambulance/.test(m)) return 'Ambulance: 108';
        if (/contact|add/.test(m)) {
            return 'To add a contact: sign in → Contacts → enter name, 10-digit mobile, email → Add contact.';
        }
        if (/sms|message/.test(m)) {
            return 'On SOS, emergency contacts receive SMS alerts. Add their mobile numbers in Contacts first.';
        }
        if (/voice|hindi|microphone/.test(m)) {
            return 'Use Voice Assistant (Hindi or English) — tap the mic and speak commands like "SOS" or "helpline".';
        }
        if (/help/.test(m)) {
            return 'I can help with SOS, helplines (100, 1091, 108, 112), contacts, voice commands, and legal rights.';
        }
        if (/right|posh|legal/.test(m)) {
            return 'POSH Act 2013 protects women at the workplace. Free legal aid is available through state legal services.';
        }
        if (/thank/.test(m)) return 'Stay safe!';
        return null;
    }

    function appendMessage(text, role) {
        const box = $('chatMessages');
        if (!box) return;
        const el = document.createElement('div');
        el.className = 'chat-msg ' + role;
        el.style.whiteSpace = 'pre-wrap';
        el.textContent = text;
        box.appendChild(el);
        box.scrollTop = box.scrollHeight;
    }

    function showTyping() {
        const box = $('chatMessages');
        const el = document.createElement('div');
        el.className = 'chat-msg bot typing';
        el.id = 'chatTyping';
        el.innerHTML = '<span></span><span></span><span></span>';
        box.appendChild(el);
        box.scrollTop = box.scrollHeight;
    }

    function hideTyping() {
        $('chatTyping')?.remove();
    }

    async function fetchReply(message) {
        const local = localReply(message);
        try {
            const r = await ApiClient.post('/api/public/chat', { message }, { auth: false });
            if (r.success && r.data?.reply) return r.data.reply;
        } catch { /* use local */ }
        return local || 'I didn\'t understand. Ask about SOS or helplines. In danger, call 112.';
    }

    async function send(text) {
        const input = $('chatInput');
        const msg = (text || input?.value || '').trim();
        if (!msg) return;
        if (input) input.value = '';
        appendMessage(msg, 'user');
        showTyping();
        $('chatSend')?.setAttribute('disabled', 'true');
        const reply = await fetchReply(msg);
        hideTyping();
        appendMessage(reply, 'bot');
        $('chatSend')?.removeAttribute('disabled');
    }

    function toggle(openState) {
        open = openState !== undefined ? openState : !open;
        $('chatPanel')?.classList.toggle('hidden', !open);
        $('chatFab')?.classList.toggle('open', open);
        if (open) $('chatInput')?.focus();
    }

    function init() {
        const fab = $('chatFab');
        if (!fab) return;

        appendMessage(
            'Hi! I\'m Shakti — ask about SOS, helplines, contacts, or safety rights.',
            'bot'
        );

        fab.addEventListener('click', () => toggle());
        $('chatClose')?.addEventListener('click', () => toggle(false));
        $('chatSend')?.addEventListener('click', () => send());
        $('chatInput')?.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
        document.querySelectorAll('[data-chat-quick]').forEach(btn => {
            btn.addEventListener('click', () => send(btn.dataset.chatQuick));
        });
    }

    return { init, send, toggle };
})();
