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
        giftSummary: document.getElementById('adminGiftSummary')
    };

    if (!el.loginForm) return;

    let adminKey = '';
    let orders = [];
    let wallet = null;
    let giftCodes = [];
    let giftGenerated = null;
    let giftBusy = false;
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
                return 'This gift code has already been redeemed, so it cannot be revoked.';
            case 'keepsake_entitlements_unavailable':
                return 'Could not unlock the keepsake because keepsake_entitlements is missing. Run migration_keepsake_plans.sql first.';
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
        const actionsHtml = status === 'unused'
            ? `<div class="admin-order-actions"><button type="button" class="admin-btn admin-btn--reject" data-revoke-gift="${code}">Revoke code</button></div>`
            : '';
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
