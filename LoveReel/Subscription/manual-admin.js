(function initManualAdmin() {
    'use strict';

    const ADMIN_KEY_STORAGE = 'loverel_admin_key_v1';
    const MAX_QR_FILE_BYTES = 680 * 1024;
    const PLAN_LABELS = { monthly: '1 month', semiannual: '6 months', yearly: '1 year', lifetime: 'Lifetime' };

    const el = {
        emailStatus: document.getElementById('adminEmailStatus'),
        topRefreshBtn: document.getElementById('adminRefreshBtn'),
        lockBtn: document.getElementById('adminLockBtn'),
        loginCard: document.getElementById('adminLoginCard'),
        loginForm: document.getElementById('adminLoginForm'),
        keyInput: document.getElementById('adminKeyInput'),
        unlockBtn: document.getElementById('adminUnlockBtn'),
        loginError: document.getElementById('adminLoginError'),
        dashboard: document.getElementById('adminDashboard'),
        toast: document.getElementById('adminToast'),
        walletState: document.getElementById('adminWalletState'),
        qrPreview: document.getElementById('adminQrPreview'),
        qrHint: document.getElementById('adminQrHint'),
        walletForm: document.getElementById('adminWalletForm'),
        accountName: document.getElementById('adminAccountName'),
        note: document.getElementById('adminNote'),
        enabled: document.getElementById('adminEnabled'),
        qrFile: document.getElementById('adminQrFile'),
        removeQrBtn: document.getElementById('adminRemoveQrBtn'),
        saveWalletBtn: document.getElementById('adminSaveWalletBtn'),
        walletError: document.getElementById('adminWalletError'),
        walletSaved: document.getElementById('adminWalletSaved'),
        pendingCount: document.getElementById('adminPendingCount'),
        pendingList: document.getElementById('adminPendingList'),
        ordersEmpty: document.getElementById('adminOrdersEmpty'),
        historyList: document.getElementById('adminHistoryList'),
        historyEmpty: document.getElementById('adminHistoryEmpty'),
        refreshBtn2: document.getElementById('adminRefreshBtn2'),
        giftForm: document.getElementById('adminGiftForm'),
        giftPlan: document.getElementById('adminGiftPlan'),
        giftNote: document.getElementById('adminGiftNote'),
        generateGiftBtn: document.getElementById('adminGenerateGiftBtn'),
        giftCreated: document.getElementById('adminGiftCreated'),
        giftCreatedCode: document.getElementById('adminGiftCreatedCode'),
        giftCreatedMeta: document.getElementById('adminGiftCreatedMeta'),
        giftCopyBtn: document.getElementById('adminGiftCopyBtn'),
        giftError: document.getElementById('adminGiftError'),
        giftEmpty: document.getElementById('adminGiftEmpty'),
        giftList: document.getElementById('adminGiftList'),
        giftCount: document.getElementById('adminGiftCount'),
        giftSummary: document.getElementById('adminGiftSummary'),
        subSummary: document.getElementById('adminSubSummary'),
        subError: document.getElementById('adminSubError'),
        subEmpty: document.getElementById('adminSubEmpty'),
        subTableWrap: document.getElementById('adminSubTableWrap'),
        subList: document.getElementById('adminSubList')
    };

    if (!el.loginForm) return;

    let adminKey = '';
    let orders = [];
    let wallet = null;
    let giftCodes = [];
    let subscriptions = [];
    let subPlans = [
        { id: 'semiannual', label: '6 months', days: 180, lifetime: false },
        { id: 'yearly', label: '1 year', days: 365, lifetime: false },
        { id: 'lifetime', label: 'Lifetime', days: 0, lifetime: true }
    ];
    let giftGenerated = null;
    let giftBusy = false;
    let subBusy = false;
    let actionBusy = false;
    let refreshingAll = false;
    let pendingQrDataUrl = '';
    let removeQrFlag = false;
    let toastTimer = null;
    let savedTimer = null;

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[ch]));
    }

    function formatPhp(cents) {
        const value = Number(cents);
        if (!Number.isFinite(value)) return '—';
        return `₱${(value / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
    }

    function formatDateTime(value) {
        if (!value) return '—';
        const d = new Date(value);
        if (!Number.isFinite(d.getTime())) return String(value);
        try {
            return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
        } catch {
            return d.toLocaleString();
        }
    }

    function formatPlan(order) {
        const label = PLAN_LABELS[order && order.plan] || String((order && order.plan) || 'Plan');
        if (order && (order.isLifetime || order.plan === 'lifetime')) return `${label} · never expires`;
        return `${label} · ${Number((order && order.days) || 0)} days`;
    }

    function getDefaultQrStaticUrl() {
        try { return new URL('assets/qrph-maya.jpg', window.location.href).href; } catch { return 'assets/qrph-maya.jpg'; }
    }

    function getWalletQrUrl(w) {
        if (!w) return '';
        if (w.hasQr && w.qrPath && getApiBase()) return `${getApiBase()}${w.qrPath}`;
        if (w.qrStatic) {
            try { return new URL(w.qrStatic, window.location.href).href; } catch { return ''; }
        }
        if (!w.hasQr) return getDefaultQrStaticUrl();
        return '';
    }

    function readStoredKey() {
        try { return sessionStorage.getItem(ADMIN_KEY_STORAGE) || ''; } catch { return ''; }
    }
    function storeKey(key) {
        try { sessionStorage.setItem(ADMIN_KEY_STORAGE, key); } catch {}
    }
    function clearStoredKey() {
        try { sessionStorage.removeItem(ADMIN_KEY_STORAGE); } catch {}
    }

    function describeAdminError(code, res) {
        switch (code) {
            case 'admin_not_configured':
                return 'ADMIN_KEY is not set on the Cloudflare Worker. Add it under Worker Settings → Variables, redeploy, then try again.';
            case 'unauthorized':
                return 'That admin key is incorrect. Check the ADMIN_KEY value in Cloudflare and try again.';
            case 'manual_tables_unavailable':
                return 'The QR Ph database tables are missing. Run migration_manual_qrph.sql in the Cloudflare D1 console, then try again.';
            case 'gift_tables_unavailable':
                return 'The gift code table is missing. Run migration_gift_codes.sql in the Cloudflare D1 console, then try again.';
            case 'invalid_gift_plan':
            case 'invalid_plan':
                return 'Choose a gift plan: 6 months, 1 year, or Lifetime.';
            case 'invalid_gift_code':
            case 'gift_code_required':
                return 'That gift code format is invalid. Refresh the list and try again.';
            case 'gift_not_found':
                return 'That gift code was not found. Refreshing the list…';
            case 'gift_already_used':
                return 'This gift code has already been redeemed, so it cannot be revoked. Use Remove instead to delete it and its access.';
            case 'keepsake_entitlements_unavailable':
                return 'Could not reach keepsake_entitlements. Run migration_keepsake_plans.sql in the Cloudflare D1 console, then try again.';
            case 'invalid_keepsake_id':
                return 'That keepsake ID is invalid. Refresh the list and try again.';
            case 'invalid_access_action':
            case 'invalid_access_plan':
                return 'Choose a plan: 6 months, 1 year, or Lifetime.';
            case 'subscription_not_found':
                return 'That subscription record was not found. Refreshing the list…';
            case 'subscription_owner_missing':
                return 'This subscription has no owner account, so access cannot be changed manually.';
            case 'keepsake_not_owned':
                return 'This keepsake belongs to a different account, so it cannot be approved from here.';
            case 'order_not_found':
                return 'That order was not found. Refreshing the list…';
            case 'order_already_approved':
                return 'This order was already approved — approved orders cannot be rejected.';
            case 'invalid_qr_image':
                return 'Choose a PNG, JPG, or WEBP image for the QR code.';
            case 'qr_too_large':
                return 'That QR image is too large. Use a PNG/JPG under 680 KB.';
            case 'invalid_json':
            case 'order_ref_required':
                return 'The request was incomplete. Refresh the list and try again.';
            default:
                if (res && res.network) return "Can't reach the server. Check your connection and try again.";
                if (res && res.status === 401) return 'That admin key is incorrect. Check the ADMIN_KEY value in Cloudflare and try again.';
                if (res && res.status === 404) return 'The admin endpoint was not found. Make sure the latest worker.js is deployed in Cloudflare.';
                if (res && res.data && typeof res.data.message === 'string' && res.data.message) return res.data.message;
                return 'Something went wrong. Please try again.';
        }
    }

    async function adminRequest(path, { method = 'GET', body } = {}) {
        const base = getApiBase();
        if (!base) return { ok: false, network: true, status: 0, data: null };
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 15000) : null;
        try {
            const res = await fetch(`${base}${path}`, {
                method,
                headers: {
                    'X-Admin-Key': adminKey,
                    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {})
                },
                body: body !== undefined ? JSON.stringify(body) : undefined,
                cache: 'no-store',
                ...(controller ? { signal: controller.signal } : {})
            });
            let data = null;
            try { data = await res.json(); } catch {}
            return { ok: res.ok, network: false, status: res.status, data };
        } catch {
            return { ok: false, network: true, status: 0, data: null };
        } finally {
            if (timer) clearTimeout(timer);
        }
    }

    function showLoginError(message) {
        el.loginError.textContent = message;
        el.loginError.classList.toggle('hidden', !message);
    }

    function showToast(message, tone = 'info') {
        if (!el.toast) return;
        if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
        el.toast.classList.remove('hidden', 'admin-alert--success', 'admin-alert--error', 'admin-alert--info');
        el.toast.classList.add(`admin-alert--${tone}`);
        el.toast.textContent = message;
        toastTimer = setTimeout(() => { el.toast.classList.add('hidden'); }, tone === 'error' ? 8000 : 5000);
    }

    function renderEmailStatus(configured) {
        if (!el.emailStatus) return;
        el.emailStatus.classList.remove('hidden', 'admin-pill--ok', 'admin-pill--bad', 'admin-pill--muted');
        if (configured === true) {
            el.emailStatus.classList.add('admin-pill--ok');
            el.emailStatus.textContent = 'Email alerts ON';
            el.emailStatus.title = 'New buyer submissions are emailed to NOTIFY_EMAIL_TO via Resend.';
        } else if (configured === false) {
            el.emailStatus.classList.add('admin-pill--bad');
            el.emailStatus.textContent = 'Email alerts OFF';
            el.emailStatus.title = 'Add RESEND_API_KEY and NOTIFY_EMAIL_TO in Cloudflare Worker variables, then redeploy.';
        } else {
            el.emailStatus.classList.add('admin-pill--muted');
            el.emailStatus.textContent = 'Email alerts: checking…';
        }
    }

    function renderOrderCard(order, actionable) {
        const ref = escapeHtml(order.orderRef || '');
        const status = String(order.status || 'pending');
        const statusLabel = status === 'approved' ? 'Approved' : status === 'rejected' ? 'Rejected' : 'Pending';
        const statusClass = status === 'approved' ? 'admin-pill--ok' : status === 'rejected' ? 'admin-pill--bad' : 'admin-pill--pending';
        const facts = [
            ['Buyer', `@${order.username || 'unknown'} · user ${order.userId}`],
            ['Keepsake', order.keepsakeId || '—'],
            ['Plan', formatPlan(order)],
            ['Sender name', order.senderName || '—'],
            ['Reference no.', order.walletRef || '—'],
            ['Submitted', formatDateTime(order.createdAt)]
        ];
        if (status === 'approved') facts.push(['Approved', formatDateTime(order.approvedAt || order.updatedAt)]);
        if (status === 'rejected') {
            facts.push(['Rejected', formatDateTime(order.updatedAt)]);
            if (order.adminNote) facts.push(['Note', order.adminNote]);
        }
        const factsHtml = facts
            .map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`)
            .join('');
        const actionsHtml = actionable
            ? `<div class="admin-order-actions">`
                + `<button type="button" class="admin-btn admin-btn--approve" data-approve-ref="${ref}">✓ Approve &amp; unlock</button>`
                + `<button type="button" class="admin-btn admin-btn--reject" data-reject-ref="${ref}">Reject</button>`
                + `</div>`
            : '';
        return `<article class="admin-order" data-order-ref="${ref}" data-order-status="${escapeHtml(status)}">`
            + `<div class="admin-order-head">`
            + `<div class="admin-order-title"><strong class="admin-order-ref">${ref}</strong><span class="admin-pill ${statusClass}">${statusLabel}</span></div>`
            + `<strong class="admin-order-amount">${escapeHtml(formatPhp(order.amount))}</strong>`
            + `</div>`
            + `<dl class="admin-order-facts">${factsHtml}</dl>`
            + actionsHtml
            + `</article>`;
    }

    function renderOrders() {
        const pending = orders.filter((o) => o && o.status === 'pending');
        const history = orders.filter((o) => o && o.status !== 'pending').slice(0, 40);
        if (el.pendingCount) el.pendingCount.textContent = String(pending.length);
        if (el.pendingList) el.pendingList.innerHTML = pending.map((o) => renderOrderCard(o, true)).join('');
        if (el.ordersEmpty) el.ordersEmpty.classList.toggle('hidden', pending.length > 0);
        if (el.pendingList) el.pendingList.classList.toggle('hidden', pending.length === 0);
        if (el.historyList) el.historyList.innerHTML = history.map((o) => renderOrderCard(o, false)).join('');
        if (el.historyEmpty) el.historyEmpty.classList.toggle('hidden', history.length > 0);
        if (el.historyList) el.historyList.classList.toggle('hidden', history.length === 0);
    }

    function giftPlanLabel(plan) {
        return PLAN_LABELS[plan] || String(plan || 'Gift');
    }

    function formatGiftPlan(code) {
        const label = (code && code.label) || giftPlanLabel(code && code.plan);
        const days = Number(code && code.days) || 0;
        return days > 0 ? `${label} · ${days} days` : label;
    }

    function showGiftError(message) {
        if (!el.giftError) return;
        el.giftError.textContent = message;
        el.giftError.classList.toggle('hidden', !message);
    }

    function hideGiftError() {
        if (!el.giftError) return;
        el.giftError.classList.add('hidden');
        el.giftError.textContent = '';
    }

    function setGiftGenerated(code) {
        giftGenerated = code && typeof code === 'object' && code.code ? code : null;
        if (!el.giftCreated) return;
        if (!giftGenerated) {
            el.giftCreated.classList.add('hidden');
            if (el.giftCreatedCode) el.giftCreatedCode.textContent = 'LRGIFT-XXXX-XXXX';
            if (el.giftCreatedMeta) el.giftCreatedMeta.textContent = '—';
            return;
        }
        if (el.giftCreatedCode) el.giftCreatedCode.textContent = giftGenerated.code;
        if (el.giftCreatedMeta) {
            el.giftCreatedMeta.textContent = formatGiftPlan(giftGenerated)
                + (giftGenerated.note ? ` · ${giftGenerated.note}` : '');
        }
        el.giftCreated.classList.remove('hidden');
    }

    function renderGiftCodeCard(g) {
        const code = escapeHtml(g.code || '');
        const status = String(g.status || 'unused');
        const statusLabel = status === 'used' ? 'Used' : status === 'revoked' ? 'Revoked' : 'Unused';
        const statusClass = status === 'used' ? 'admin-pill--ok' : status === 'revoked' ? 'admin-pill--bad' : 'admin-pill--pending';
        const facts = [
            ['Plan', formatGiftPlan(g)],
            ['Created', formatDateTime(g.createdAt)]
        ];
        if (g.note) facts.push(['Note', g.note]);
        if (status === 'used') {
            const uid = g.usedByUserId == null || g.usedByUserId === '' ? '—' : g.usedByUserId;
            facts.push(['Used by', `@${g.usedByUsername || 'unknown'} · user ${uid}`]);
            facts.push(['Keepsake', g.usedKeepsakeId || '—']);
            facts.push(['Redeemed', formatDateTime(g.usedAt)]);
            if (g.usedUntil) facts.push(['Access until', formatDateTime(g.usedUntil)]);
            else if (g.lifetime) facts.push(['Access', 'Lifetime — never expires']);
        }
        if (status === 'revoked') facts.push(['Revoked', formatDateTime(g.revokedAt || g.updatedAt)]);
        const factsHtml = facts
            .map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`)
            .join('');
        const removeBtn = `<button type="button" class="admin-btn admin-btn--reject" data-remove-gift="${code}" title="Delete this gift code row${status === 'used' ? ' and immediately remove its keepsake access' : ''}">Remove</button>`;
        const actionsHtml = `<div class="admin-order-actions">`
            + (status === 'unused' ? `<button type="button" class="admin-btn admin-btn--ghost" data-revoke-gift="${code}">Revoke code</button>` : '')
            + removeBtn
            + `</div>`;
        return `<article class="admin-order admin-gift-item" data-gift-code="${code}" data-gift-status="${escapeHtml(status)}">`
            + `<div class="admin-order-head">`
            + `<div class="admin-order-title"><strong class="admin-order-ref">${code}</strong><span class="admin-pill ${statusClass}">${statusLabel}</span></div>`
            + `<span class="admin-gift-duration">${escapeHtml(giftPlanLabel(g.plan))}</span>`
            + `</div>`
            + `<dl class="admin-order-facts">${factsHtml}</dl>`
            + actionsHtml
            + `</article>`;
    }

    function renderGiftCodes() {
        const unused = giftCodes.filter((g) => g && g.status === 'unused').length;
        const used = giftCodes.filter((g) => g && g.status === 'used').length;
        const revoked = giftCodes.filter((g) => g && g.status === 'revoked').length;
        if (el.giftCount) el.giftCount.textContent = String(giftCodes.length);
        if (el.giftSummary) {
            el.giftSummary.classList.remove('admin-pill--muted', 'admin-pill--pending', 'admin-pill--ok');
            if (!giftCodes.length) {
                el.giftSummary.classList.add('admin-pill--muted');
                el.giftSummary.textContent = 'No codes yet';
            } else {
                el.giftSummary.classList.add(unused > 0 ? 'admin-pill--pending' : 'admin-pill--muted');
                el.giftSummary.textContent = `${unused} unused · ${used} used${revoked ? ` · ${revoked} revoked` : ''}`;
            }
        }
        if (el.giftList) el.giftList.innerHTML = giftCodes.map(renderGiftCodeCard).join('');
        if (el.giftEmpty) el.giftEmpty.classList.toggle('hidden', giftCodes.length > 0);
        if (el.giftList) el.giftList.classList.toggle('hidden', giftCodes.length === 0);
    }

    async function loadGiftCodes({ silent = false } = {}) {
        if (!adminKey) return false;
        const res = await adminRequest('/admin/gift/codes');
        if (!res.ok || !res.data || !res.data.ok) {
            const code = res.data && res.data.error;
            if (!silent || code === 'gift_tables_unavailable') {
                showGiftError(describeAdminError(code, res));
            }
            return false;
        }
        hideGiftError();
        giftCodes = Array.isArray(res.data.codes) ? res.data.codes : [];
        renderGiftCodes();
        return true;
    }

    function showSubError(message) {
        if (!el.subError) return;
        el.subError.textContent = message || '';
        el.subError.classList.toggle('hidden', !message);
    }

    function hideSubError() {
        if (!el.subError) return;
        el.subError.classList.add('hidden');
        el.subError.textContent = '';
    }

    function formatSubPlan(sub) {
        if (!sub) return '—';
        if (String(sub.plan || '').toLowerCase() === 'removed') return 'Removed';
        if (sub.lifetime) return 'Lifetime · forever';
        const label = sub.planLabel || PLAN_LABELS[sub.plan] || String(sub.plan || 'Plan');
        const days = Number(sub.days || 0);
        return days > 0 ? `${label} · ${days} days` : label;
    }

    function renderSubscriptionRow(sub) {
        const id = escapeHtml(sub.keepsakeId || '');
        const rawId = String(sub.keepsakeId || '');
        const username = String(sub.username || '');
        const state = String(sub.state || (sub.active ? 'active' : sub.expired ? 'expired' : 'free'));
        const isRemoved = state === 'removed' || String(sub.plan || '').toLowerCase() === 'removed';
        const statusLabel = isRemoved ? 'Removed' : state === 'active' ? (sub.lifetime ? 'Lifetime' : 'Active') : state === 'expired' ? 'Expired' : 'Free';
        const statusClass = isRemoved || state === 'expired' ? 'admin-pill--bad' : state === 'active' ? 'admin-pill--ok' : 'admin-pill--muted';
        const userCell = username ? `@${escapeHtml(username)}<small>user ${escapeHtml(sub.userId == null ? '—' : sub.userId)}</small>` : `user ${escapeHtml(sub.userId == null ? '—' : sub.userId)}`;
        const titleLine = sub.title ? `<span class="admin-sub-title">${escapeHtml(sub.title)}</span>` : '';
        const keepsakeCell = `${titleLine}<code class="admin-sub-id">${id}</code>`;
        const planCell = `<span class="admin-sub-plan-label">${escapeHtml(formatSubPlan(sub))}</span><span class="admin-pill ${statusClass}">${statusLabel}</span>`;
        let untilText = '—';
        if (isRemoved) untilText = 'No access';
        else if (sub.lifetime) untilText = 'Never expires';
        else if (sub.until && Number(sub.until) > Date.now()) untilText = formatDateTime(sub.until);
        else if (sub.until) untilText = `Expired ${formatDateTime(sub.until)}`;
        const sourceText = [sub.provider ? String(sub.provider) : '', sub.ref ? String(sub.ref) : ''].filter(Boolean).join(' · ') || '—';
        const selectedPlan = ['semiannual', 'yearly', 'lifetime'].includes(String(sub.plan || '')) ? String(sub.plan) : 'yearly';
        const planOptions = subPlans.map((plan) => {
            const value = String(plan.id || '');
            const label = String(plan.label || PLAN_LABELS[value] || value);
            const suffix = plan.lifetime ? ' · forever' : (Number(plan.days) > 0 ? ` · ${Number(plan.days)} days` : '');
            return `<option value="${escapeHtml(value)}"${value === selectedPlan ? ' selected' : ''}>${escapeHtml(label + suffix)}</option>`;
        }).join('');
        const controls = `<div class="admin-sub-controls">`
            + `<select class="admin-sub-plan" data-sub-plan="${id}" aria-label="Manual plan for keepsake ${id}">${planOptions}</select>`
            + `<div class="admin-sub-buttons">`
            + `<button type="button" class="admin-btn admin-btn--approve" data-sub-give="${id}" title="Start the selected plan from today">Give access</button>`
            + `<button type="button" class="admin-btn admin-btn--primary" data-sub-renew="${id}" title="Extend the selected plan from the current expiry">Renew</button>`
            + `<button type="button" class="admin-btn admin-btn--reject" data-sub-remove="${id}" title="Immediately remove this keepsake's access"${isRemoved ? ' disabled' : ''}>Remove access</button>`
            + `</div></div>`;
        return `<tr class="admin-sub-row" data-sub-keepsake="${id}" data-sub-state="${escapeHtml(state)}" data-sub-username="${escapeHtml(username)}">`
            + `<td data-label="User">${userCell}</td>`
            + `<td data-label="Keepsake">${keepsakeCell}</td>`
            + `<td data-label="Plan &amp; status">${planCell}</td>`
            + `<td data-label="Access until">${escapeHtml(untilText)}</td>`
            + `<td data-label="Source" class="admin-sub-source">${escapeHtml(sourceText)}</td>`
            + `<td data-label="Updated">${escapeHtml(formatDateTime(sub.updatedAt))}</td>`
            + `<td data-label="Manual controls">${controls}</td>`
            + `</tr>`;
    }

    function renderSubscriptions() {
        const active = subscriptions.filter((s) => s && s.state === 'active').length;
        const expired = subscriptions.filter((s) => s && s.state === 'expired').length;
        const removed = subscriptions.filter((s) => s && s.state === 'removed').length;
        if (el.subSummary) {
            el.subSummary.classList.remove('admin-pill--muted', 'admin-pill--pending', 'admin-pill--ok');
            if (!subscriptions.length) {
                el.subSummary.classList.add('admin-pill--muted');
                el.subSummary.textContent = 'No records yet';
            } else {
                el.subSummary.classList.add(active > 0 ? 'admin-pill--ok' : 'admin-pill--muted');
                el.subSummary.textContent = `${active} active · ${expired} expired${removed ? ` · ${removed} removed` : ''}`;
            }
        }
        if (el.subList) el.subList.innerHTML = subscriptions.map(renderSubscriptionRow).join('');
        if (el.subEmpty) el.subEmpty.classList.toggle('hidden', subscriptions.length > 0);
        if (el.subTableWrap) el.subTableWrap.classList.toggle('hidden', subscriptions.length === 0);
    }

    async function loadSubscriptions({ silent = false } = {}) {
        if (!adminKey) return false;
        const res = await adminRequest('/admin/subscriptions');
        if (!res.ok || !res.data || !res.data.ok) {
            const code = res.data && res.data.error;
            if (!silent || code === 'keepsake_entitlements_unavailable' || res.status === 401) {
                showSubError(describeAdminError(code, res));
            }
            return false;
        }
        hideSubError();
        subscriptions = Array.isArray(res.data.subscriptions) ? res.data.subscriptions : [];
        if (Array.isArray(res.data.plans) && res.data.plans.length) {
            subPlans = res.data.plans.filter((p) => p && p.id).map((p) => ({
                id: String(p.id),
                label: String(p.label || PLAN_LABELS[p.id] || p.id),
                days: Number(p.days || 0),
                lifetime: Boolean(p.lifetime || p.id === 'lifetime')
            }));
        }
        renderSubscriptions();
        return true;
    }

    function setQrPreview(src) {
        if (!el.qrPreview) return;
        if (src) {
            el.qrPreview.src = src;
            el.qrPreview.classList.remove('hidden');
        } else {
            el.qrPreview.removeAttribute('src');
            el.qrPreview.classList.add('hidden');
        }
    }

    function hideWalletMessages() {
        if (savedTimer) { clearTimeout(savedTimer); savedTimer = null; }
        el.walletError.classList.add('hidden');
        el.walletError.textContent = '';
        el.walletSaved.classList.add('hidden');
        el.walletSaved.textContent = '';
    }

    function showWalletError(message) {
        el.walletSaved.classList.add('hidden');
        el.walletError.textContent = message;
        el.walletError.classList.remove('hidden');
    }

    function showWalletSaved(message) {
        if (savedTimer) { clearTimeout(savedTimer); savedTimer = null; }
        el.walletError.classList.add('hidden');
        el.walletSaved.textContent = message;
        el.walletSaved.classList.remove('hidden');
        savedTimer = setTimeout(() => { el.walletSaved.classList.add('hidden'); }, 6000);
    }

    function updateWalletBadge(w) {
        if (!el.walletState) return;
        el.walletState.classList.remove('admin-pill--ok', 'admin-pill--bad', 'admin-pill--muted', 'admin-pill--pending');
        if (!w) {
            el.walletState.classList.add('admin-pill--muted');
            el.walletState.textContent = 'Not loaded';
            return;
        }
        if (w.enabled === false) {
            el.walletState.classList.add('admin-pill--bad');
            el.walletState.textContent = 'Disabled';
        } else if (w.hasQr) {
            el.walletState.classList.add('admin-pill--ok');
            el.walletState.textContent = 'Custom QR active';
        } else {
            el.walletState.classList.add('admin-pill--ok');
            el.walletState.textContent = 'Default QR active';
        }
    }

    function applyWallet(nextWallet) {
        wallet = nextWallet && typeof nextWallet === 'object' ? nextWallet : null;
        pendingQrDataUrl = '';
        removeQrFlag = false;
        if (el.qrFile) el.qrFile.value = '';
        hideWalletMessages();
        if (!wallet) {
            updateWalletBadge(null);
            setQrPreview('');
            if (el.qrHint) el.qrHint.textContent = 'QR details unavailable.';
            return;
        }
        if (el.accountName) el.accountName.value = String(wallet.accountName || '');
        if (el.note) el.note.value = String(wallet.note || '');
        if (el.enabled) el.enabled.checked = wallet.enabled !== false;
        setQrPreview(getWalletQrUrl(wallet));
        if (el.qrHint) {
            el.qrHint.textContent = wallet.hasQr
                ? 'Custom QR uploaded and active buyers see this code.'
                : 'Using the built-in Maya QR code (ROGER MORALES · @rmorales03).';
        }
        updateWalletBadge(wallet);
    }

    function showDashboard() {
        el.loginCard.classList.add('hidden');
        el.dashboard.classList.remove('hidden');
        el.topRefreshBtn.classList.remove('hidden');
        el.lockBtn.classList.remove('hidden');
    }

    function lock() {
        adminKey = '';
        orders = [];
        wallet = null;
        giftCodes = [];
        subscriptions = [];
        subBusy = false;
        giftGenerated = null;
        giftBusy = false;
        pendingQrDataUrl = '';
        removeQrFlag = false;
        clearStoredKey();
        el.loginCard.classList.remove('hidden');
        el.dashboard.classList.add('hidden');
        el.topRefreshBtn.classList.add('hidden');
        el.lockBtn.classList.add('hidden');
        el.keyInput.value = '';
        if (el.giftPlan) el.giftPlan.value = 'yearly';
        if (el.giftNote) el.giftNote.value = '';
        showLoginError('');
        el.toast.classList.add('hidden');
        renderEmailStatus(null);
        renderOrders();
        applyWallet(null);
        setGiftGenerated(null);
        hideGiftError();
        renderGiftCodes();
        hideSubError();
        renderSubscriptions();
        try { el.keyInput.focus(); } catch {}
    }

    async function refreshOrders({ silent = false } = {}) {
        if (!adminKey) return false;
        const res = await adminRequest('/admin/manual/orders');
        if (!res.ok || !res.data || !res.data.ok) {
            if (!silent) showToast(describeAdminError(res.data && res.data.error, res), 'error');
            return false;
        }
        orders = Array.isArray(res.data.orders) ? res.data.orders : [];
        if (typeof res.data.emailConfigured === 'boolean') renderEmailStatus(res.data.emailConfigured);
        renderOrders();
        return true;
    }

    async function loadWallet() {
        const res = await adminRequest('/admin/manual/wallets');
        if (!res.ok || !res.data || !res.data.ok) {
            showWalletError(describeAdminError(res.data && res.data.error, res));
            return false;
        }
        if (typeof res.data.emailConfigured === 'boolean') renderEmailStatus(res.data.emailConfigured);
        applyWallet(res.data.wallet);
        return true;
    }

    async function refreshAll() {
        if (refreshingAll || !adminKey) return;
        refreshingAll = true;
        const btns = [el.topRefreshBtn, el.refreshBtn2].filter(Boolean);
        btns.forEach((btn) => { btn.disabled = true; });
        try {
            await refreshOrders({ silent: false });
            await loadWallet();
            await loadGiftCodes({ silent: false });
            await loadSubscriptions({ silent: false });
        } finally {
            refreshingAll = false;
            btns.forEach((btn) => { btn.disabled = false; });
        }
    }

    async function unlock(key, { auto = false } = {}) {
        const cleanKey = String(key || '').trim();
        if (!cleanKey) {
            showLoginError('Enter your admin key to continue.');
            return;
        }
        if (!getApiBase()) {
            showLoginError('The Cloudflare Worker endpoint is missing on this page. Check the meta tag or upload the updated page.');
            return;
        }
        showLoginError('');
        const btn = el.unlockBtn;
        const originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Checking…';
        adminKey = cleanKey;
        const ok = await refreshOrders({ silent: true });
        btn.disabled = false;
        btn.textContent = originalText;
        if (!ok) {
            const probe = await adminRequest('/admin/manual/orders');
            const message = describeAdminError(probe.data && probe.data.error, probe);
            adminKey = '';
            if (!auto) {
                clearStoredKey();
                showLoginError(message);
            } else {
                clearStoredKey();
                showLoginError(message);
            }
            return;
        }
        storeKey(cleanKey);
        showDashboard();
        await loadWallet();
        await loadGiftCodes({ silent: true });
        await loadSubscriptions({ silent: true });
    }

    async function approveOrder(orderRef, btn) {
        if (actionBusy || !orderRef) return;
        const order = orders.find((o) => o && o.orderRef === orderRef);
        const message = `Approve ${orderRef}?\n\nMark ${formatPhp(order && order.amount)} from ${order && order.senderName ? order.senderName : 'this buyer'} as received and unlock keepsake ${order && order.keepsakeId ? order.keepsakeId : ''}?`;
        if (!window.confirm(message)) return;
        actionBusy = true;
        const original = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Approving…';
        try {
            const res = await adminRequest('/admin/manual/approve', { method: 'POST', body: { orderRef } });
            if (res.ok && res.data && res.data.ok) {
                const updated = res.data.order && typeof res.data.order === 'object' ? res.data.order : {};
                const target = updated.keepsakeId || (order && order.keepsakeId) || 'keepsake';
                const buyer = updated.username || (order && order.username) || 'buyer';
                showToast(`Approved ${orderRef} — ${target} unlocked for @${buyer}.`, 'success');
                await refreshOrders({ silent: true });
            } else {
                btn.disabled = false;
                btn.textContent = original;
                showToast(describeAdminError(res.data && res.data.error, res), 'error');
                if (res.status === 404 || res.status === 409) await refreshOrders({ silent: true });
            }
        } finally {
            actionBusy = false;
        }
    }

    async function rejectOrder(orderRef, btn) {
        if (actionBusy || !orderRef) return;
        const order = orders.find((o) => o && o.orderRef === orderRef);
        const message = `Reject ${orderRef}?\n\n${order && order.senderName ? order.senderName + "'s" : 'The buyer\'s'} submission will be marked as not verified, and the keepsake stays locked. The buyer can submit another reference.`;
        if (!window.confirm(message)) return;
        actionBusy = true;
        const original = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Rejecting…';
        try {
            const res = await adminRequest('/admin/manual/reject', { method: 'POST', body: { orderRef } });
            if (res.ok && res.data && res.data.ok) {
                showToast(`Rejected ${orderRef}. The buyer can submit a new reference.`, 'info');
                await refreshOrders({ silent: true });
            } else {
                btn.disabled = false;
                btn.textContent = original;
                showToast(describeAdminError(res.data && res.data.error, res), 'error');
                if (res.status === 404 || res.status === 409) await refreshOrders({ silent: true });
            }
        } finally {
            actionBusy = false;
        }
    }

    async function generateGiftCode() {
        if (giftBusy || !adminKey) return;
        const plan = String(el.giftPlan?.value || 'yearly');
        const note = String(el.giftNote?.value || '').trim();
        hideGiftError();
        giftBusy = true;
        const btn = el.generateGiftBtn;
        const original = btn ? btn.textContent : '';
        if (btn) { btn.disabled = true; btn.textContent = 'Generating…'; }
        try {
            const res = await adminRequest('/admin/gift/codes', { method: 'POST', body: { plan, note } });
            if (res.ok && res.data && res.data.ok && res.data.code) {
                setGiftGenerated(res.data.code);
                if (el.giftNote) el.giftNote.value = '';
                showToast(`Gift code ${res.data.code.code} created for ${formatGiftPlan(res.data.code)}.`, 'success');
                await loadGiftCodes({ silent: true });
            } else {
                showGiftError(describeAdminError(res.data && res.data.error, res));
            }
        } finally {
            giftBusy = false;
            if (btn) { btn.disabled = false; btn.textContent = original; }
        }
    }

    async function revokeGiftCode(codeValue, btn) {
        if (giftBusy || !codeValue) return;
        const gift = giftCodes.find((g) => g && g.code === codeValue);
        const message = `Revoke ${codeValue}?\n\nThis unused gift code (${gift ? formatGiftPlan(gift) : 'gift'}) will stop working immediately. This cannot be undone.`;
        if (!window.confirm(message)) return;
        giftBusy = true;
        const original = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Revoking…';
        try {
            const res = await adminRequest('/admin/gift/revoke', { method: 'POST', body: { code: codeValue } });
            if (res.ok && res.data && res.data.ok) {
                if (giftGenerated && giftGenerated.code === codeValue) setGiftGenerated(null);
                showToast(`Revoked ${codeValue}. It can no longer be redeemed.`, 'info');
                await loadGiftCodes({ silent: true });
            } else {
                btn.disabled = false;
                btn.textContent = original;
                showGiftError(describeAdminError(res.data && res.data.error, res));
                showToast(describeAdminError(res.data && res.data.error, res), 'error');
                if (res.status === 404 || res.status === 409) await loadGiftCodes({ silent: true });
            }
        } finally {
            giftBusy = false;
        }
    }

    async function removeGiftCode(codeValue, btn) {
        if (giftBusy || !codeValue) return;
        const gift = giftCodes.find((g) => g && g.code === codeValue);
        const usedKeepsake = gift && gift.status === 'used' ? String(gift.usedKeepsakeId || '') : '';
        const message = usedKeepsake
            ? `Remove ${codeValue}?\n\nThis gift code was redeemed for keepsake ${usedKeepsake}. Removing it deletes the gift code row and immediately removes that keepsake's access (the watermark and QR/link lock come back). This cannot be undone.`
            : `Remove ${codeValue}?\n\nThis deletes the gift code row permanently.${gift && gift.status === 'used' ? ' Any keepsake access linked to it is removed immediately.' : ''} This cannot be undone.`;
        if (!window.confirm(message)) return;
        giftBusy = true;
        const original = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Removing…';
        try {
            const res = await adminRequest('/admin/gift/remove', { method: 'POST', body: { code: codeValue } });
            if (res.ok && res.data && res.data.ok) {
                const removed = res.data.removed || {};
                if (giftGenerated && giftGenerated.code === codeValue) setGiftGenerated(null);
                hideGiftError();
                const accessNote = removed.accessRemoved ? ` Access for keepsake ${removed.usedKeepsakeId} was removed.` : '';
                showToast(`Removed ${codeValue} — gift code row deleted.${accessNote}`, 'info');
                await loadGiftCodes({ silent: true });
                await loadSubscriptions({ silent: true });
            } else {
                btn.disabled = false;
                btn.textContent = original;
                showGiftError(describeAdminError(res.data && res.data.error, res));
                showToast(describeAdminError(res.data && res.data.error, res), 'error');
                if (res.status === 404) await loadGiftCodes({ silent: true });
            }
        } finally {
            giftBusy = false;
        }
    }

    async function performSubscriptionAction(action, keepsakeId, btn) {
        if (subBusy || !keepsakeId) return;
        const row = el.dashboard.querySelector(`[data-sub-keepsake="${keepsakeId}"]`);
        const select = row ? row.querySelector('[data-sub-plan]') : null;
        const sub = subscriptions.find((s) => s && s.keepsakeId === keepsakeId);
        const username = (sub && sub.username) || 'this user';
        const planId = select ? String(select.value || 'yearly') : 'yearly';
        const plan = subPlans.find((p) => p.id === planId) || { id: planId, label: PLAN_LABELS[planId] || planId, days: 0, lifetime: planId === 'lifetime' };
        const planLabel = plan.lifetime ? 'Lifetime' : plan.label;
        let message = '';
        if (action === 'give') {
            message = `Give ${planLabel} access to keepsake ${keepsakeId} for @${username}?\n\nThis starts ${planLabel} from today${plan.lifetime ? ' and never expires' : ''}.`;
        } else if (action === 'renew') {
            const alreadyLifetime = Boolean(sub && sub.lifetime);
            message = alreadyLifetime
                ? `Renew keepsake ${keepsakeId} for @${username}?\n\nThis keepsake is already Lifetime — it stays Lifetime forever.`
                : `Renew keepsake ${keepsakeId} for @${username}?\n\nThis extends ${planLabel} from ${sub && Number(sub.until) > Date.now() ? formatDateTime(sub.until) : 'today'}${plan.lifetime ? ' and makes it Lifetime forever' : ''}.`;
        } else {
            message = `Remove access for keepsake ${keepsakeId} (@${username})?\n\nThis clears the subscription immediately — the QR pass, link and watermark-free preview lock again. The record stays in this table so you can give access back later.`;
        }
        if (!window.confirm(message)) return;
        subBusy = true;
        const original = btn.textContent;
        btn.disabled = true;
        btn.textContent = action === 'give' ? 'Giving…' : action === 'renew' ? 'Renewing…' : 'Removing…';
        hideSubError();
        try {
            const res = await adminRequest('/admin/subscriptions/access', {
                method: 'POST',
                body: { keepsakeId, action, plan: planId }
            });
            if (res.ok && res.data && res.data.ok) {
                const updated = res.data.subscription || {};
                const nowLabel = updated.planLabel || planLabel;
                if (action === 'remove') {
                    showToast(`Access removed — keepsake ${keepsakeId} is locked again for @${username}.`, 'info');
                } else if (action === 'renew') {
                    showToast(`Renewed — keepsake ${keepsakeId} access extended (${nowLabel}) for @${username}.`, 'success');
                } else {
                    showToast(`Access given — keepsake ${keepsakeId} is now ${nowLabel} for @${username}.`, 'success');
                }
                await loadSubscriptions({ silent: true });
            } else {
                btn.disabled = false;
                btn.textContent = original;
                const errMsg = describeAdminError(res.data && res.data.error, res);
                showSubError(errMsg);
                showToast(errMsg, 'error');
                if (res.status === 404 || res.status === 409) await loadSubscriptions({ silent: true });
            }
        } finally {
            subBusy = false;
        }
    }

    async function copyGiftCode(btn) {
        if (!giftGenerated || !giftGenerated.code) return;
        const code = giftGenerated.code;
        const original = btn.textContent;
        let copied = false;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(code);
                copied = true;
            }
        } catch {}
        if (!copied) {
            try {
                const area = document.createElement('textarea');
                area.value = code;
                area.setAttribute('readonly', '');
                area.style.position = 'fixed';
                area.style.opacity = '0';
                document.body.appendChild(area);
                area.select();
                copied = document.execCommand('copy');
                document.body.removeChild(area);
            } catch {}
        }
        btn.textContent = copied ? 'Copied!' : 'Select & copy';
        showToast(copied ? `Copied ${code}.` : 'Could not copy automatically — select the code and copy it.', copied ? 'success' : 'info');
        setTimeout(() => { if (btn.textContent === 'Copied!' || btn.textContent === 'Select & copy') btn.textContent = original; }, 2000);
    }

    el.loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        unlock(el.keyInput.value);
    });

    el.lockBtn.addEventListener('click', lock);

    [el.topRefreshBtn, el.refreshBtn2].forEach((btn) => {
        btn?.addEventListener('click', refreshAll);
    });

    el.dashboard.addEventListener('click', (event) => {
        const approveBtn = event.target.closest('[data-approve-ref]');
        if (approveBtn) {
            approveOrder(approveBtn.getAttribute('data-approve-ref'), approveBtn);
            return;
        }
        const rejectBtn = event.target.closest('[data-reject-ref]');
        if (rejectBtn) {
            rejectOrder(rejectBtn.getAttribute('data-reject-ref'), rejectBtn);
            return;
        }
        const revokeGiftBtn = event.target.closest('[data-revoke-gift]');
        if (revokeGiftBtn) {
            revokeGiftCode(revokeGiftBtn.getAttribute('data-revoke-gift'), revokeGiftBtn);
            return;
        }
        const removeGiftBtn = event.target.closest('[data-remove-gift]');
        if (removeGiftBtn) {
            removeGiftCode(removeGiftBtn.getAttribute('data-remove-gift'), removeGiftBtn);
            return;
        }
        const subGiveBtn = event.target.closest('[data-sub-give]');
        if (subGiveBtn) {
            performSubscriptionAction('give', subGiveBtn.getAttribute('data-sub-give'), subGiveBtn);
            return;
        }
        const subRenewBtn = event.target.closest('[data-sub-renew]');
        if (subRenewBtn) {
            performSubscriptionAction('renew', subRenewBtn.getAttribute('data-sub-renew'), subRenewBtn);
            return;
        }
        const subRemoveBtn = event.target.closest('[data-sub-remove]');
        if (subRemoveBtn) {
            performSubscriptionAction('remove', subRemoveBtn.getAttribute('data-sub-remove'), subRemoveBtn);
        }
    });

    el.giftForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        generateGiftCode();
    });
    el.giftCopyBtn?.addEventListener('click', () => copyGiftCode(el.giftCopyBtn));
    el.giftPlan?.addEventListener('change', hideGiftError);
    el.giftNote?.addEventListener('input', hideGiftError);

    el.qrFile?.addEventListener('change', () => {
        const file = el.qrFile.files && el.qrFile.files[0];
        if (!file) return;
        hideWalletMessages();
        if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
            showWalletError('Choose a PNG, JPG, or WEBP image for the QR code.');
            el.qrFile.value = '';
            return;
        }
        if (file.size > MAX_QR_FILE_BYTES) {
            showWalletError('That image is too large. Use a PNG/JPG under 680 KB.');
            el.qrFile.value = '';
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const result = typeof reader.result === 'string' ? reader.result : '';
            if (!/^data:image\/(png|jpeg|webp);base64,/i.test(result)) {
                showWalletError('Could not read that image. Try another PNG/JPG file.');
                return;
            }
            pendingQrDataUrl = result;
            removeQrFlag = false;
            setQrPreview(result);
            if (el.qrHint) el.qrHint.textContent = 'New QR preview — click Save QR Ph settings to publish it to buyers.';
        };
        reader.onerror = () => showWalletError('Could not read that image. Try another PNG/JPG file.');
        reader.readAsDataURL(file);
    });

    el.removeQrBtn?.addEventListener('click', () => {
        hideWalletMessages();
        pendingQrDataUrl = '';
        removeQrFlag = true;
        if (el.qrFile) el.qrFile.value = '';
        setQrPreview(getDefaultQrStaticUrl());
        if (el.qrHint) el.qrHint.textContent = 'Default Maya QR will be used after you click Save QR Ph settings.';
    });

    el.walletForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        hideWalletMessages();
        const body = {
            accountName: String(el.accountName?.value || '').trim(),
            note: String(el.note?.value || '').trim(),
            enabled: Boolean(el.enabled?.checked)
        };
        if (pendingQrDataUrl) body.qrDataUrl = pendingQrDataUrl;
        if (removeQrFlag) body.removeQr = true;
        const btn = el.saveWalletBtn;
        const original = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Saving…';
        try {
            const res = await adminRequest('/admin/manual/wallets', { method: 'POST', body });
            if (res.ok && res.data && res.data.ok) {
                if (typeof res.data.emailConfigured === 'boolean') renderEmailStatus(res.data.emailConfigured);
                applyWallet(res.data.wallet);
                showWalletSaved(body.enabled
                    ? 'Saved — buyers now see these QR Ph details on the Subscription page.'
                    : 'Saved — QR Ph payments are now hidden from buyers.');
            } else {
                showWalletError(describeAdminError(res.data && res.data.error, res));
            }
        } finally {
            btn.disabled = false;
            btn.textContent = original;
        }
    });

    el.emailStatus?.classList.add('hidden');

    const storedKey = readStoredKey();
    if (storedKey) {
        el.keyInput.value = storedKey;
        renderEmailStatus(null);
        unlock(storedKey, { auto: true });
    }
})();
