const FeedbackApp = (() => {
    const $ = id => document.getElementById(id);
    let selectedRating = 5;

    function renderStars(rating, max = 5) {
        const r = Math.round(Number(rating) || 0);
        let html = '';
        for (let i = 1; i <= max; i++) {
            html += '<i class="fas fa-star' + (i <= r ? ' filled' : '') + '"></i>';
        }
        return html;
    }

    function setRating(n) {
        selectedRating = n;
        $('feedbackRating').value = String(n);
        document.querySelectorAll('#starRating .star-btn').forEach(btn => {
            const star = parseInt(btn.dataset.star, 10);
            btn.classList.toggle('active', star <= n);
        });
    }

    function renderRecent(list) {
        const el = $('feedbackRecentList');
        if (!el) return;
        if (!list || !list.length) {
            el.innerHTML = '<p class="empty">No reviews yet — be the first!</p>';
            return;
        }
        el.innerHTML = list.map(r => {
            const name = esc(r.name || 'User');
            const msg = esc(r.message || '');
            const time = esc((r.time || '').replace('T', ' ').substring(0, 16));
            return '<article class="review-card">' +
                '<div class="review-head">' +
                '<strong>' + name + '</strong>' +
                '<span class="review-stars">' + renderStars(r.rating) + '</span>' +
                '</div>' +
                '<p>' + msg + '</p>' +
                '<small>' + time + '</small>' +
                '</article>';
        }).join('');
    }

    function esc(s) {
        return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    }

    function showSummary(data) {
        const avg = data.averageRating ?? 0;
        const total = data.totalReviews ?? 0;
        $('avgRating').textContent = total > 0 ? avg.toFixed(1) : '—';
        $('avgStars').innerHTML = total > 0 ? renderStars(avg) : renderStars(0);
        $('totalReviews').textContent = total === 1 ? '1 review' : total + ' reviews';
        renderRecent(data.recent || []);
    }

    async function load() {
        try {
            const res = await ApiClient.get('/api/public/feedback');
            showSummary(res.data || {});
        } catch {
            $('totalReviews').textContent = 'Could not load reviews';
        }
    }

    async function submit(e) {
        e.preventDefault();
        const msg = $('feedbackMessage').value.trim();
        if (msg.length < 10) {
            toast('Please write at least 10 characters.', 'error');
            return;
        }
        const btn = $('feedbackSubmitBtn');
        btn.disabled = true;
        try {
            await ApiClient.post('/api/public/feedback', {
                name: $('feedbackName').value.trim() || null,
                email: $('feedbackEmail').value.trim() || null,
                rating: selectedRating,
                message: msg
            }, { auth: false });
            $('feedbackMessage').value = '';
            toast('Thank you for your feedback!', 'success');
            await load();
        } catch (err) {
            toast(err.message || 'Could not submit feedback.', 'error');
        } finally {
            btn.disabled = false;
        }
    }

    function toast(msg, type) {
        const box = $('toasts');
        if (!box) return;
        const el = document.createElement('div');
        el.className = 'toast ' + type;
        el.textContent = msg;
        box.appendChild(el);
        setTimeout(() => el.remove(), 4000);
    }

    function init() {
        const form = $('feedbackForm');
        if (!form) return;
        document.querySelectorAll('#starRating .star-btn').forEach(btn => {
            btn.addEventListener('click', () => setRating(parseInt(btn.dataset.star, 10)));
            btn.addEventListener('mouseenter', () => setRating(parseInt(btn.dataset.star, 10)));
        });
        $('starRating')?.addEventListener('mouseleave', () => setRating(selectedRating));
        setRating(5);
        form.addEventListener('submit', submit);
        load();
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => FeedbackApp.init());
