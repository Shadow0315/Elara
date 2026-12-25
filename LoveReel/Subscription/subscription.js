(async function initSubscriptionPage() {
    const PENDING_CHECKOUT_KEY = 'loverel_pending_checkout_v1';
    const POLL_ATTEMPTS = 8;
    const POLL_DELAY_MS = 2500;
    const PLAN_ORDER = ['semiannual', 'yearly', 'lifetime'];
    const DEFAULT_PLANS = PLAN_ORDER.map((id) => {
        const meta = getKeepsakePlanMeta(id);
        return {
            id,
            duration: id,
            days: meta ? meta.days : 0,
            lifetime: Boolean(meta && meta.lifetime),
            label: meta ? meta.label : id,
            paypal: null,
            paymongo: null,
            manual: null
        };
    });

    const saved = getStoredSession();
    if (!saved || saved.expiredRemote) {
        if (saved && saved.expiredRemote) {
            try { localStorage.removeItem(SESSION_KEY); } catch {}
            updateRegistryRemoteSession(saved.username, null);
        }
        setPostAuthRedirect(window.location.pathname + window.location.search);
        window.location.replace('../Login/');
        return;
    }
    const username = saved.username;
    if (!hasCompletedOnboarding(username)) {
        setPostAuthRedirect(window.location.pathname + window.location.search);
        window.location.replace('../Intro/');
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const embedded = params.get('embed') === '1';
    if (embedded) document.body.classList.add('sub-embedded');
    let selectedKeepsakeId = String(params.get('keepsake') || params.get('keepsakeId') || params.get('id') || '').trim();
    if (!/^[A-Za-z0-9_-]{4,40}$/.test(selectedKeepsakeId)) selectedKeepsakeId = '';
    let selectedDuration = normalizeKeepsakePlanId(params.get('plan') || params.get('duration') || '') || '';
    let autoPickedPlan = Boolean(selectedDuration);
    if (!selectedDuration) selectedDuration = 'yearly';

    const el = {
        notice: document.getElementById('subNotice'),
        badge: document.getElementById('subStatusBadge'),
        title: document.getElementById('subStatusTitle'),
        meta: document.getElementById('subStatusMeta'),
        scopeStatus: document.getElementById('subScopeStatus'),
        refreshBtn: document.getElementById('subRefreshBtn'),
        durationBtns: Array.from(document.querySelectorAll('[data-plan-duration]')),
        selectedTitle: document.getElementById('subSelectedPlanTitle'),
        selectedNote: document.getElementById('subSelectedPlanNote'),
        paypalBtn: document.getElementById('paypalCheckoutBtn'),
        paypalPrice: document.getElementById('paypalPriceLabel'),
        paymongoBtn: document.getElementById('paymongoCheckoutBtn'),
        paymongoPrice: document.getElementById('paymongoPriceLabel'),
        manualBtn: document.getElementById('manualCheckoutBtn'),
        manualPrice: document.getElementById('manualPriceLabel'),
        manualPanel: document.getElementById('manualCheckoutPanel'),
        manualPanelAmount: document.getElementById('manualPanelAmount'),
        manualCancelBtn: document.getElementById('manualCancelBtn'),
        manualQrImg: document.getElementById('manualQrImg'),
        manualQrMissing: document.getElementById('manualQrMissing'),
        manualQrOpenLink: document.getElementById('manualQrOpenLink'),
        manualAccountName: document.getElementById('manualAccountName'),
        manualAccountHandle: document.getElementById('manualAccountHandle'),
        manualPanelNote: document.getElementById('manualPanelNote'),
        manualFormBox: document.getElementById('manualFormBox'),
        manualPendingBox: document.getElementById('manualPendingBox'),
        manualFormPlan: document.getElementById('manualFormPlan'),
        manualFormAmount: document.getElementById('manualFormAmount'),
        manualSenderName: document.getElementById('manualSenderName'),
        manualWalletRef: document.getElementById('manualWalletRef'),
        manualFieldError: document.getElementById('manualFieldError'),
        manualSubmitBtn: document.getElementById('manualSubmitBtn'),
        manualPendingRef: document.getElementById('manualPendingRef'),
        manualPendingAmount: document.getElementById('manualPendingAmount'),
        hint: document.getElementById('subCheckoutHint'),
        giftForm: document.getElementById('subGiftForm'),
        giftInput: document.getElementById('subGiftInput'),
        giftSubmitBtn: document.getElementById('subGiftSubmitBtn'),
        giftError: document.getElementById('subGiftError'),
        giftHint: document.getElementById('subGiftHint'),
        giftKeepsake: document.getElementById('subGiftKeepsake')
    };

    let subscription = readSubscriptionCache(username);
    let statusLoaded = Boolean(subscription);
    let busy = false;
    let refreshing = false;
    let verifying = false;
    let pendingInitialKeepsakeLookup = false;
    let manualPanelOpen = false;
    let manualAutoOpenedRef = '';
    let manualFormBusy = false;
    let manualError = '';
    let manualDismissedPendingRef = '';
    let manualPollTimer = null;
    let giftBusy = false;
    let giftError = '';
    const MANUAL_POLL_MS = 3500;
    const GIFT_ALPHABET_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/;

    function readPending() {
        try {
            const raw = sessionStorage.getItem(PENDING_CHECKOUT_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || !parsed.provider) return null;
            return parsed;
        } catch {
            return null;
        }
    }
    function writePending(pending) {
        try { sessionStorage.setItem(PENDING_CHECKOUT_KEY, JSON.stringify(pending)); } catch {}
    }
    function clearPending() {
        try { sessionStorage.removeItem(PENDING_CHECKOUT_KEY); } catch {}
    }
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    function escapeText(value) {
        return String(value).replace(/[&<>"']/g, (ch) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[ch]));
    }

    function showNotice(message, tone = 'info') {
        if (!el.notice) return;
        el.notice.classList.remove('hidden', 'sub-notice--success', 'sub-notice--error', 'sub-notice--info', 'sub-notice--pending');
        el.notice.classList.add(`sub-notice--${tone}`);
        el.notice.textContent = message;
    }

    // PayPal/PayMongo refuse to load inside an iframe, so embedded checkout navigates the top window.
    function navigateTop(url) {
        let target = null;
        try {
            if (window.top && window.top !== window.self) target = window.top;
        } catch {}
        try {
            (target || window).location.href = url;
        } catch {
            window.location.href = url;
        }
    }

    function notifyParentUnlocked(keepsakeId, message) {
        if (!embedded) return false;
        try {
            if (window.parent && window.parent !== window.self) {
                window.parent.postMessage({
                    type: 'loverel-checkout-unlocked',
                    keepsakeId: String(keepsakeId || selectedKeepsakeId || ''),
                    message: String(message || '')
                }, window.location.origin);
                return true;
            }
        } catch {}
        return false;
    }

    function readCheckoutOrigin() {
        try {
            return String(sessionStorage.getItem(CHECKOUT_ORIGIN_KEY) || '').trim();
        } catch {
            return '';
        }
    }

    function clearCheckoutOrigin() {
        try { sessionStorage.removeItem(CHECKOUT_ORIGIN_KEY); } catch {}
    }

    function hasCheckoutOrigin(keepsakeId) {
        const originId = readCheckoutOrigin();
        if (!originId) return false;
        return !keepsakeId || originId === String(keepsakeId).trim();
    }

    // After an unlock: hand control back to the Studio popup (embedded) or return to the
    // Studio Step 7 preview when checkout was opened from it so the buyer can download the QR
    // and share the link right away. Direct visits (e.g. viewer renewal) stay on this page.
    function goToStudioPreview(keepsakeId, message, delayMs = 1500) {
        const id = String(keepsakeId || selectedKeepsakeId || '').trim();
        if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return false;
        if (embedded) {
            clearCheckoutOrigin();
            return notifyParentUnlocked(id, message);
        }
        if (!hasCheckoutOrigin(id)) return false;
        clearCheckoutOrigin();
        setTimeout(() => {
            window.location.href = `../Studio/?preview=1&fromCheckout=1&keepsake=${encodeURIComponent(id)}`;
        }, delayMs);
        return true;
    }

    function formatDate(ts) {
        const d = new Date(Number(ts));
        if (!Number.isFinite(d.getTime())) return '';
        try {
            return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
        } catch {
            return d.toDateString();
        }
    }

    function formatDateTime(ts) {
        const d = new Date(Number(ts));
        if (!Number.isFinite(d.getTime())) return '';
        try {
            return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
        } catch {
            return d.toDateString();
        }
    }

    function formatPhp(cents) {
        const value = Number(cents);
        if (!Number.isFinite(value)) return '—';
        return `₱${(value / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
    }

    function formatPrice(provider, price) {
        if (!price) return '—';
        const currency = String(price.currency || '').toUpperCase();
        if (provider === 'paymongo' || provider === 'manual') {
            const cents = price.amountCents !== undefined ? Number(price.amountCents) : Number(price.amount);
            if (!Number.isFinite(cents)) return '—';
            return `${formatPhp(cents)} ${currency || 'PHP'}`.trim();
        }
        const amount = Number(price.amount);
        if (!Number.isFinite(amount)) return '—';
        const prefix = currency === 'USD' ? '$' : '';
        return `${prefix}${amount.toFixed(2)} ${currency}`.trim();
    }

    function getProviders() {
        const p = subscription && subscription.providers;
        return {
            paypal: Boolean(p && p.paypal),
            paymongo: Boolean(p && p.paymongo),
            manual: Boolean(p && p.manual)
        };
    }

    function getManualWallet() {
        const manual = subscription && subscription.manual;
        const wallets = manual && Array.isArray(manual.wallets) ? manual.wallets : [];
        return wallets.find((w) => w && w.id === 'qrph') || wallets[0] || null;
    }

    function resolveManualQrUrl(wallet) {
        if (!wallet) return '';
        if (wallet.qrPath && getApiBase()) return `${getApiBase()}${wallet.qrPath}`;
        if (wallet.qrStatic) {
            try { return new URL(wallet.qrStatic, window.location.href).href; } catch { return ''; }
        }
        return '';
    }

    function getManualOrder() {
        if (!selectedKeepsakeId || !subscription) return null;
        const map = subscription.manualOrders && typeof subscription.manualOrders === 'object' ? subscription.manualOrders : {};
        const order = map[selectedKeepsakeId];
        return order && typeof order === 'object' ? order : null;
    }

    function isManualPending() {
        const order = getManualOrder();
        return Boolean(order && order.status === 'pending');
    }

    function manualOrderSignature() {
        const order = getManualOrder();
        return order ? `${order.orderRef || ''}:${order.status || ''}` : '';
    }

    function setManualError(message) {
        manualError = String(message || '');
    }

    function normalizeGiftCodeInput(raw) {
        let compact = String(raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (compact.startsWith('LRGIFT')) compact = compact.slice(6);
        else if (compact.startsWith('GIFT')) compact = compact.slice(4);
        if (!GIFT_ALPHABET_PATTERN.test(compact)) return '';
        return `LRGIFT-${compact.slice(0, 4)}-${compact.slice(4)}`;
    }

    function setGiftError(message) {
        giftError = String(message || '');
    }

    function getLocalShareId() {
        try {
            const raw = localStorage.getItem(`loverel_user_data_v1_${username.toLowerCase()}`);
            if (!raw) return '';
            const parsed = JSON.parse(raw);
            const id = String((parsed && parsed.shareId) || '').trim();
            return /^[A-Za-z0-9_-]{4,40}$/.test(id) ? id : '';
        } catch {
            return '';
        }
    }

    async function fetchAccountShareId() {
        const remote = getRemoteSession(username);
        if (!getApiBase() || !remote) return '';
        const res = await apiRequest('/keepsakes/me', { token: remote.token });
        if (res.ok && res.data && typeof res.data === 'object') {
            const id = String(res.data.shareId || '').trim();
            if (/^[A-Za-z0-9_-]{4,40}$/.test(id)) return id;
        }
        return '';
    }

    async function ensureSelectedKeepsake() {
        if (selectedKeepsakeId) return selectedKeepsakeId;
        const localId = getLocalShareId();
        if (localId) {
            selectedKeepsakeId = localId;
            return selectedKeepsakeId;
        }
        if (pendingInitialKeepsakeLookup) return '';
        pendingInitialKeepsakeLookup = true;
        try {
            const remoteId = await fetchAccountShareId();
            if (remoteId && !selectedKeepsakeId) selectedKeepsakeId = remoteId;
        } catch {
        } finally {
            pendingInitialKeepsakeLookup = false;
        }
        return selectedKeepsakeId;
    }

    function getSelectedEntitlement() {
        return getKeepsakeEntitlement(subscription, selectedKeepsakeId);
    }

    function getPlanCatalog() {
        const serverPlans = subscription && Array.isArray(subscription.plans) ? subscription.plans : [];
        const serverById = {};
        serverPlans.forEach((plan) => {
            if (!plan || typeof plan !== 'object') return;
            const pid = normalizeKeepsakePlanId(plan.id || plan.duration);
            if (pid) serverById[pid] = plan;
        });
        const legacyPrices = (subscription && subscription.prices) || {};
        return DEFAULT_PLANS.map((fallback) => {
            const server = serverById[fallback.id] || null;
            const pricePaypal = (server && server.paypal)
                || (legacyPrices.paypal && legacyPrices.paypal[fallback.id])
                || null;
            const rawPaymongo = (server && server.paymongo)
                || (legacyPrices.paymongo && legacyPrices.paymongo[fallback.id])
                || null;
            const paymongo = rawPaymongo
                ? (rawPaymongo.amountCents !== undefined
                    ? rawPaymongo
                    : { amountCents: rawPaymongo.amount, currency: rawPaymongo.currency })
                : null;
            const rawManual = (server && server.manual) || null;
            const manual = rawManual
                ? (rawManual.amountCents !== undefined
                    ? rawManual
                    : { amountCents: rawManual.amount, currency: rawManual.currency || 'PHP' })
                : null;
            const serverDays = server ? Number(server.days) : 0;
            return {
                id: fallback.id,
                duration: fallback.id,
                days: fallback.lifetime ? 0 : (serverDays > 0 ? serverDays : fallback.days),
                lifetime: fallback.lifetime,
                label: String((server && server.label) || fallback.label),
                paypal: pricePaypal,
                paymongo,
                manual
            };
        });
    }

    function getSelectedPlan(catalog) {
        const list = catalog || getPlanCatalog();
        return list.find((plan) => plan.id === selectedDuration) || list[1] || list[0];
    }

    function describeCheckoutError(code, res) {
        switch (code) {
            case 'provider_not_configured':
                return 'That payment method is not set up on the server yet. Add the provider keys in Cloudflare and redeploy the worker.';
            case 'provider_unavailable':
                return 'The payment provider could not be reached right now. Please try again in a moment.';
            case 'invalid_provider':
                return 'That payment method is not supported.';
            case 'invalid_plan':
                return 'That plan is no longer available. Please pick a plan again and retry.';
            case 'keepsake_required':
                return 'Choose the keepsake you want to unlock first — open it in Studio and tap Unlock or Renew.';
            case 'keepsake_not_owned':
                return 'That keepsake belongs to another account. Open your own keepsake in Studio and subscribe from there.';
            case 'keepsake_already_lifetime':
                return 'This keepsake is already unlocked for life — no renewal is needed.';
            case 'keepsake_entitlements_unavailable':
                return 'The database is not ready for per-keepsake plans yet. Run migration_keepsake_plans.sql on the Cloudflare database, then try again.';
            case 'manual_not_configured':
                return 'QR Ph payment is not set up on the server yet. Add ADMIN_KEY and run migration_manual_qrph.sql in Cloudflare, or pick another payment method.';
            case 'invalid_sender_name':
                return 'Enter the name shown on your GCash / Maya / bank account.';
            case 'invalid_wallet_ref':
                return 'Enter the payment reference number from your receipt (4–40 letters, numbers, or dashes).';
            case 'too_many_requests':
                return 'Too many payment submissions in a short time. Please wait a bit or contact the seller.';
            case 'manual_tables_unavailable':
                return 'Manual QR Ph payments are not ready on the server yet. Run migration_manual_qrph.sql on the Cloudflare database, then try again.';
            case 'invalid_gift_code':
            case 'gift_code_required':
                return 'Enter a valid gift code like LRGIFT-XXXX-XXXX.';
            case 'gift_not_found':
                return "That gift code wasn't found. Check the code and try again.";
            case 'gift_already_used':
                return 'That gift code has already been redeemed. Each gift code is single-use.';
            case 'gift_revoked':
                return 'That gift code was cancelled by the seller and can no longer be redeemed.';
            case 'invalid_gift_plan':
                return 'That gift code has an unsupported gift plan. Contact the seller.';
            case 'gift_tables_unavailable':
                return 'Gift codes are not ready on the server yet. Run migration_gift_codes.sql on the Cloudflare database, then try again.';
            case 'invalid_session':
            case 'invalid_token':
            case 'unauthorized':
                return 'Your cloud session expired — please log back in and try again.';
            default:
                if (res && res.status === 401) return 'Your cloud session expired — please log back in and try again.';
                if (res && res.network) return "Can't reach the payment server. Check your connection and try again.";
                if (res && res.data && typeof res.data.message === 'string' && res.data.message) return res.data.message;
                return 'Could not complete that request. Please try again.';
        }
    }

    function describeKeepsakeRow(entry) {
        if (entry.lifetime) {
            return { cls: 'is-pro', state: 'Lifetime · viewable forever' };
        }
        if (entry.active) {
            return { cls: 'is-pro', state: `${entry.label} · active until ${formatDate(entry.until)}` };
        }
        if (entry.expired) {
            return { cls: 'is-expired', state: `${entry.label} · expired ${formatDate(entry.until)} — renew available` };
        }
        return { cls: 'is-free', state: 'Free · watermark on · not subscribed' };
    }

    function renderKeepsakeRows() {
        if (!selectedKeepsakeId) {
            return '<div class="sub-scope-row is-loading"><span class="sub-scope-name">No keepsake selected yet — open one in Studio first.</span></div>';
        }
        const rows = [];
        const selectedEnt = getSelectedEntitlement();
        const selectedRow = describeKeepsakeRow(selectedEnt);
        rows.push(
            `<div class="sub-scope-row ${selectedRow.cls}" data-keepsake-row="selected">`
            + `<span class="sub-scope-name"><span aria-hidden="true">♥</span> This keepsake · ${escapeText(selectedKeepsakeId)}</span>`
            + `<span class="sub-scope-state">${escapeText(selectedRow.state)}</span>`
            + '</div>'
        );
        const map = subscription && subscription.keepsakes && typeof subscription.keepsakes === 'object'
            ? subscription.keepsakes
            : {};
        Object.keys(map).forEach((id) => {
            if (!id || id === selectedKeepsakeId) return;
            const ent = getKeepsakeEntitlement(subscription, id);
            const row = describeKeepsakeRow(ent);
            rows.push(
                `<div class="sub-scope-row ${row.cls}" data-keepsake-row="${escapeText(id)}">`
                + `<span class="sub-scope-name"><span aria-hidden="true">✦</span> Other keepsake · ${escapeText(id)}</span>`
                + `<span class="sub-scope-state">${escapeText(row.state)}</span>`
                + '</div>'
            );
        });
        return rows.join('');
    }

    function render() {
        const catalog = getPlanCatalog();
        const selectedPlan = getSelectedPlan(catalog);
        selectedDuration = selectedPlan.id;
        const ent = getSelectedEntitlement();
        const providers = getProviders();
        const remoteReady = Boolean(getApiBase() && getRemoteSession(username));
        const locked = busy || verifying || refreshing || giftBusy;
        const hasKeepsake = Boolean(selectedKeepsakeId);
        if (document.body) {
            document.body.dataset.subState = verifying ? 'verifying' : (locked ? 'busy' : (statusLoaded ? 'ready' : 'loading'));
        }

        if (el.badge) {
            el.badge.classList.remove('sub-status-badge--free', 'sub-status-badge--pro', 'sub-status-badge--loading', 'sub-status-badge--expired');
            if (verifying) {
                el.badge.classList.add('sub-status-badge--loading');
                el.badge.textContent = 'Verifying payment';
            } else if (!statusLoaded) {
                el.badge.classList.add('sub-status-badge--loading');
                el.badge.textContent = 'Checking plan';
            } else if (!hasKeepsake) {
                el.badge.classList.add('sub-status-badge--free');
                el.badge.textContent = 'Choose a keepsake';
            } else if (ent.lifetime) {
                el.badge.classList.add('sub-status-badge--pro');
                el.badge.textContent = 'Lifetime active';
            } else if (ent.active) {
                el.badge.classList.add('sub-status-badge--pro');
                el.badge.textContent = `${ent.label} active`;
            } else if (ent.expired) {
                el.badge.classList.add('sub-status-badge--expired');
                el.badge.textContent = 'Expired · renew';
            } else {
                el.badge.classList.add('sub-status-badge--free');
                el.badge.textContent = 'Free result';
            }
        }

        if (el.title) {
            if (verifying) el.title.textContent = 'Verifying your payment…';
            else if (!statusLoaded) el.title.textContent = 'Checking your keepsake plan…';
            else if (!hasKeepsake) el.title.textContent = 'No keepsake selected yet.';
            else if (ent.lifetime) el.title.textContent = 'This keepsake is unlocked forever.';
            else if (ent.active) el.title.textContent = `This keepsake's ${ent.label} plan is active.`;
            else if (ent.expired) el.title.textContent = `This keepsake's ${ent.label} plan has expired.`;
            else el.title.textContent = 'This keepsake has no plan yet.';
        }

        if (el.meta) {
            if (!hasKeepsake && statusLoaded) {
                el.meta.textContent = `Signed in as ${username} · Open a keepsake in Studio, then come back here to subscribe this result.`;
            } else if (ent.lifetime) {
                el.meta.textContent = `Signed in as ${username} · Keepsake ${selectedKeepsakeId} · No watermark · QR & link never expire`;
            } else if (ent.active) {
                el.meta.textContent = `Signed in as ${username} · Keepsake ${selectedKeepsakeId} · Watermark off until ${formatDate(ent.until)} · Renew anytime to extend it`;
            } else if (ent.expired) {
                el.meta.textContent = `Signed in as ${username} · Keepsake ${selectedKeepsakeId} · Expired ${formatDate(ent.until)} · Viewers still see it with a watermark + renew popup`;
            } else if (hasKeepsake) {
                el.meta.textContent = `Signed in as ${username} · Keepsake ${selectedKeepsakeId} · Watermark on · QR & link locked until subscribed`;
            } else {
                el.meta.textContent = `Signed in as ${username}`;
            }
        }

        if (el.scopeStatus) {
            el.scopeStatus.innerHTML = verifying
                ? '<div class="sub-scope-row is-loading"><span class="sub-scope-name">Checking this keepsake\'s access…</span></div>'
                : renderKeepsakeRows();
        }

        el.durationBtns.forEach((btn) => {
            const on = btn.dataset.planDuration === selectedDuration;
            btn.classList.toggle('is-selected', on);
            btn.setAttribute('aria-pressed', String(on));
            btn.disabled = locked;
        });

        if (el.selectedTitle) {
            el.selectedTitle.textContent = selectedPlan.lifetime
                ? 'Lifetime · viewable forever'
                : `${selectedPlan.label} · ${selectedPlan.days} days access`;
        }
        if (el.selectedNote) {
            if (!hasKeepsake) {
                el.selectedNote.textContent = 'No keepsake selected yet. Open the keepsake you want to unlock in Studio first.';
            } else if (selectedPlan.lifetime) {
                if (ent.lifetime) el.selectedNote.textContent = 'This keepsake is already unlocked for life — no need to pay again.';
                else if (ent.active) el.selectedNote.textContent = `Lifetime replaces this keepsake's ${ent.label} plan and removes its expiry date forever.`;
                else if (ent.expired) el.selectedNote.textContent = 'Pay once to reactivate this keepsake forever — no watermark and no expiry on its QR code & link.';
                else el.selectedNote.textContent = 'Pay once — this keepsake stays viewable forever, with no watermark and no QR/link expiry.';
            } else if (ent.lifetime) {
                el.selectedNote.textContent = 'This keepsake already has Lifetime access — no renewal is needed.';
            } else if (ent.active) {
                el.selectedNote.textContent = `This keepsake's ${ent.label} plan is active until ${formatDate(ent.until)}. Paying extends it by ${selectedPlan.days} days from that date at the same price.`;
            } else if (ent.expired) {
                el.selectedNote.textContent = `Renew at the same price — this keepsake's new ${selectedPlan.label} plan starts now and lasts ${selectedPlan.days} days.`;
            } else {
                el.selectedNote.textContent = `Unlocks watermark-free viewing for this keepsake for ${selectedPlan.days} days. When it ends, viewers can still open it with a renew popup.`;
            }
        }

        const manualWallet = getManualWallet();
        const manualAvailable = providers.manual && Boolean(manualWallet);
        const manualOrder = getManualOrder();
        const manualPending = Boolean(manualOrder && manualOrder.status === 'pending');
        const manualRejected = Boolean(manualOrder && manualOrder.status === 'rejected');
        const pendingRef = manualPending ? String(manualOrder.orderRef || '') : '';
        if (manualPending && manualAvailable && hasKeepsake && !ent.lifetime && pendingRef !== manualDismissedPendingRef) {
            if (!manualPanelOpen) manualAutoOpenedRef = pendingRef;
            manualPanelOpen = true;
        } else if (manualPanelOpen && manualAutoOpenedRef && (!manualPending || pendingRef !== manualAutoOpenedRef)) {
            manualPanelOpen = false;
            manualAutoOpenedRef = '';
        }
        if (!manualAvailable || ent.lifetime || !hasKeepsake) {
            manualPanelOpen = false;
            manualAutoOpenedRef = '';
        }

        const payDisabled = locked || !remoteReady || !hasKeepsake || ent.lifetime;
        if (el.paypalBtn) el.paypalBtn.disabled = payDisabled || !providers.paypal;
        if (el.paymongoBtn) el.paymongoBtn.disabled = payDisabled || !providers.paymongo;
        if (el.manualBtn) el.manualBtn.disabled = payDisabled || !manualAvailable;
        if (el.paypalPrice) el.paypalPrice.textContent = providers.paypal ? formatPrice('paypal', selectedPlan.paypal) : 'Unavailable';
        if (el.paymongoPrice) el.paymongoPrice.textContent = providers.paymongo ? formatPrice('paymongo', selectedPlan.paymongo) : 'Unavailable';
        if (el.manualPrice) el.manualPrice.textContent = manualAvailable ? formatPrice('manual', selectedPlan.manual) : 'Unavailable';

        if (el.manualPanel) el.manualPanel.classList.toggle('hidden', !manualPanelOpen);
        if (el.manualFormBox) el.manualFormBox.classList.toggle('hidden', manualPending);
        if (el.manualPendingBox) el.manualPendingBox.classList.toggle('hidden', !manualPending);
        if (manualPanelOpen && manualAvailable && !ent.lifetime) {
            const manualAmountText = formatPhp(selectedPlan.manual && selectedPlan.manual.amountCents);
            const qrUrl = resolveManualQrUrl(manualWallet);
            if (el.manualPanelAmount) el.manualPanelAmount.textContent = manualAmountText;
            if (el.manualFormAmount) el.manualFormAmount.textContent = manualAmountText;
            if (el.manualPendingAmount) el.manualPendingAmount.textContent = formatPhp(manualOrder && manualOrder.amount);
            if (el.manualPendingRef) el.manualPendingRef.textContent = String((manualOrder && manualOrder.orderRef) || '—');
            if (el.manualFormPlan) {
                el.manualFormPlan.textContent = selectedPlan.lifetime
                    ? `Lifetime · keepsake ${selectedKeepsakeId}`
                    : `${selectedPlan.label} · ${selectedPlan.days} days · keepsake ${selectedKeepsakeId}`;
            }
            if (el.manualQrImg) {
                if (qrUrl) {
                    if (el.manualQrImg.getAttribute('src') !== qrUrl) el.manualQrImg.setAttribute('src', qrUrl);
                    el.manualQrImg.classList.remove('hidden');
                } else {
                    el.manualQrImg.removeAttribute('src');
                    el.manualQrImg.classList.add('hidden');
                }
            }
            if (el.manualQrMissing) el.manualQrMissing.classList.toggle('hidden', Boolean(qrUrl));
            if (el.manualQrOpenLink) {
                el.manualQrOpenLink.classList.toggle('hidden', !qrUrl);
                if (qrUrl) el.manualQrOpenLink.setAttribute('href', qrUrl);
            }
            if (el.manualAccountName) el.manualAccountName.textContent = String(manualWallet.accountName || manualWallet.label || 'QR Ph');
            if (el.manualAccountHandle) el.manualAccountHandle.textContent = String(manualWallet.accountHandle || '');
            if (el.manualPanelNote) el.manualPanelNote.textContent = String(manualWallet.note || '');

            const formLocked = locked || manualFormBusy || !remoteReady || manualPending;
            if (el.manualSenderName) el.manualSenderName.disabled = formLocked;
            if (el.manualWalletRef) el.manualWalletRef.disabled = formLocked;
            if (el.manualSubmitBtn) {
                el.manualSubmitBtn.disabled = formLocked;
                el.manualSubmitBtn.textContent = manualFormBusy ? 'Submitting…' : "I've sent the payment — notify seller";
            }
            let errorText = manualPending ? '' : manualError;
            if (!errorText && manualRejected) {
                const ref = String(manualOrder.orderRef || '');
                const note = manualOrder.adminNote ? ` (${manualOrder.adminNote})` : '';
                errorText = `Order ${ref} could not be verified${note}. Check your reference number and submit again, or contact the seller.`;
            }
            if (el.manualFieldError) {
                el.manualFieldError.textContent = errorText;
                el.manualFieldError.classList.toggle('hidden', !errorText);
            }
        }
        syncManualPolling();

        if (el.giftKeepsake) {
            el.giftKeepsake.textContent = hasKeepsake
                ? `this keepsake (${selectedKeepsakeId})`
                : 'this keepsake';
        }
        const giftDisabled = giftBusy || locked || !remoteReady || !hasKeepsake || ent.lifetime;
        if (el.giftInput) el.giftInput.disabled = giftDisabled;
        if (el.giftSubmitBtn) {
            el.giftSubmitBtn.disabled = giftDisabled;
            el.giftSubmitBtn.textContent = giftBusy ? 'Redeeming…' : 'Redeem gift code';
        }
        if (el.giftError) {
            el.giftError.textContent = giftError;
            el.giftError.classList.toggle('hidden', !giftError);
        }
        if (el.giftHint) {
            if (giftBusy) {
                el.giftHint.textContent = 'Redeeming your gift code — this keepsake will unlock automatically.';
            } else if (!remoteReady) {
                el.giftHint.textContent = 'Cloud sign-in is required to redeem a gift code. Log back in and refresh this page.';
            } else if (!hasKeepsake) {
                el.giftHint.textContent = 'Open the keepsake you want to unlock in Studio first, then come back here to redeem your gift code.';
            } else if (ent.lifetime) {
                el.giftHint.textContent = 'This keepsake already has Lifetime access — gift codes are not needed for it.';
            } else if (!statusLoaded) {
                el.giftHint.textContent = 'Checking this keepsake before gift codes can be redeemed…';
            } else {
                el.giftHint.textContent = 'Gift codes are single-use and apply only to the keepsake selected on this page. They can add 6 months, 1 year, or Lifetime.';
            }
        }

        if (el.hint) {
            if (verifying) {
                el.hint.textContent = 'Waiting for the payment provider to confirm. This page updates automatically.';
            } else if (!remoteReady) {
                el.hint.textContent = 'Cloud sign-in is required to purchase a keepsake plan. Log out and log back in with an internet connection.';
            } else if (!statusLoaded) {
                el.hint.textContent = 'Checking which payment methods are available…';
            } else if (!hasKeepsake) {
                el.hint.textContent = 'Open the keepsake you want to unlock in Studio (Step 7 → Unlock this keepsake), or use the Renew button from its expired page.';
            } else if (!providers.paypal && !providers.paymongo && !providers.manual) {
                el.hint.textContent = 'Payments are not set up on the server yet. Add the PayPal/PayMongo keys or the QR Ph admin key in Cloudflare, redeploy the worker, then refresh this page.';
            } else if (ent.lifetime) {
                el.hint.textContent = 'This keepsake already has Lifetime access. Start a new keepsake in Studio if you want to subscribe another result.';
            } else if (manualPending) {
                el.hint.textContent = `Order ${manualOrder.orderRef} is waiting for the seller to verify your QR Ph payment. This page updates automatically once approved.`;
            } else if (ent.active && selectedPlan.lifetime) {
                el.hint.textContent = 'Lifetime replaces this keepsake\'s current plan and removes its expiry date forever.';
            } else if (ent.active) {
                el.hint.textContent = `This keepsake is active until ${formatDate(ent.until)}. Paying extends it by ${selectedPlan.days} days from its current end date — same price.`;
            } else if (ent.expired) {
                el.hint.textContent = `Renewing charges the same price for ${selectedPlan.label} and reactivates this keepsake's QR & link from now.`;
            } else {
                el.hint.textContent = `You're subscribing this keepsake only. ${selectedPlan.lifetime ? 'Lifetime never expires — pay once and it stays viewable forever.' : `Access lasts ${selectedPlan.days} days, then you can renew at the same price.`}`;
            }
        }
    }

    function stopManualPolling() {
        if (manualPollTimer) {
            clearInterval(manualPollTimer);
            manualPollTimer = null;
        }
    }

    function handleManualOrderUpdate(beforeOrder, afterOrder) {
        if (!afterOrder) return;
        const ref = String(afterOrder.orderRef || '');
        if (beforeOrder && beforeOrder.status === 'pending' && afterOrder.status === 'approved') {
            manualPanelOpen = false;
            manualAutoOpenedRef = '';
            setManualError('');
            const ent = getSelectedEntitlement();
            let approvedNotice = '';
            if (ent.lifetime) {
                approvedNotice = `Payment verified — order ${ref} approved! Lifetime is active for this keepsake: watermark removed and QR & link unlocked forever.`;
            } else if (ent.active) {
                approvedNotice = `Payment verified — order ${ref} approved! ${ent.label} is active until ${formatDate(ent.until)} for this keepsake.`;
            } else {
                approvedNotice = `Payment verified — order ${ref} approved! This keepsake is unlocked.`;
            }
            showNotice(approvedNotice, 'success');
            goToStudioPreview(selectedKeepsakeId, approvedNotice);
        } else if (beforeOrder && beforeOrder.status === 'pending' && afterOrder.status === 'rejected') {
            const note = afterOrder.adminNote ? ` (${afterOrder.adminNote})` : '';
            showNotice(`Payment submission ${ref} was rejected${note}. Check your reference number and submit again, or contact the seller.`, 'error');
        }
    }

    function syncManualPolling() {
        if (!isManualPending()) {
            stopManualPolling();
            return;
        }
        if (manualPollTimer) return;
        manualPollTimer = setInterval(async () => {
            if (!isManualPending()) {
                stopManualPolling();
                return;
            }
            if (busy || verifying || refreshing || manualFormBusy || giftBusy) return;
            const beforeOrder = getManualOrder();
            const beforeSig = manualOrderSignature();
            await loadStatus({ force: true, silent: true });
            const afterOrder = getManualOrder();
            if (manualOrderSignature() !== beforeSig) {
                handleManualOrderUpdate(beforeOrder, afterOrder);
                render();
            }
        }, MANUAL_POLL_MS);
    }

    async function submitManualOrder() {
        if (manualFormBusy || giftBusy || busy || verifying || refreshing) return;
        const remote = getRemoteSession(username);
        if (!getApiBase() || !remote) {
            showNotice('Cloud sign-in is required to purchase a keepsake plan. Please log back in with an internet connection and try again.', 'error');
            return;
        }
        const plan = getSelectedPlan();
        if (!plan) return;
        if (!selectedKeepsakeId) {
            showNotice('Choose the keepsake you want to unlock first — open it in Studio and tap Unlock or Renew.', 'error');
            return;
        }
        const ent = getSelectedEntitlement();
        if (ent.lifetime) {
            showNotice('This keepsake is already unlocked for life — no renewal is needed.', 'info');
            return;
        }
        const wallet = getManualWallet();
        if (!getProviders().manual || !wallet) {
            setManualError(describeCheckoutError('manual_not_configured'));
            render();
            return;
        }
        if (isManualPending()) return;
        const senderName = String(el.manualSenderName?.value || '').trim().replace(/\s+/g, ' ');
        const walletRef = String(el.manualWalletRef?.value || '').trim();
        if (senderName.length < 2) {
            setManualError('Enter the name shown on your GCash / Maya / bank account.');
            render();
            el.manualSenderName?.focus();
            return;
        }
        if (!/^[A-Za-z0-9-]{4,40}$/.test(walletRef)) {
            setManualError('Enter the payment reference number from your receipt (4–40 letters, numbers, or dashes).');
            render();
            el.manualWalletRef?.focus();
            return;
        }
        setManualError('');
        manualFormBusy = true;
        render();
        try {
            const siteBase = new URL('../', window.location.href).href;
            const res = await apiRequest('/subscription/manual/order', {
                method: 'POST',
                token: remote.token,
                body: { plan: plan.id, keepsakeId: selectedKeepsakeId, senderName, walletRef, siteBase }
            });
            if (!res.ok || !res.data || !res.data.ok) {
                setManualError(describeCheckoutError(res.data && res.data.error, res));
                return;
            }
            const order = res.data.order && typeof res.data.order === 'object' ? res.data.order : null;
            if (order) {
                const nextOrders = { ...((subscription && subscription.manualOrders) || {}), [selectedKeepsakeId]: order };
                subscription = { ...(subscription || {}), manualOrders: nextOrders };
                writeSubscriptionCache(username, subscription);
                manualDismissedPendingRef = '';
                manualPanelOpen = true;
                if (el.manualSenderName) el.manualSenderName.value = '';
                if (el.manualWalletRef) el.manualWalletRef.value = '';
                showNotice(`Payment submitted — order ${order.orderRef} is waiting for the seller to verify${res.data.duplicate ? '' : ' (email alert sent)'}. Keep this page open; it unlocks automatically once approved.`, 'pending');
            }
        } catch {
            setManualError("Can't reach the payment server. Check your connection and try again.");
        } finally {
            manualFormBusy = false;
            render();
        }
        if (getManualOrder() && getManualOrder().status === 'pending') {
            await loadStatus({ force: true, silent: true });
            render();
        }
    }

    async function submitGiftCode() {
        if (giftBusy || busy || verifying || refreshing) return;
        const remote = getRemoteSession(username);
        if (!getApiBase() || !remote) {
            showNotice('Cloud sign-in is required to redeem a gift code. Please log back in with an internet connection and try again.', 'error');
            return;
        }
        if (!selectedKeepsakeId) {
            showNotice('Choose the keepsake you want to unlock first — open it in Studio and tap Unlock or Renew.', 'error');
            return;
        }
        const ent = getSelectedEntitlement();
        if (ent.lifetime) {
            showNotice('This keepsake is already unlocked for life — no gift code is needed.', 'info');
            return;
        }
        const code = normalizeGiftCodeInput(el.giftInput && el.giftInput.value);
        if (!code) {
            setGiftError('Enter a valid gift code like LRGIFT-XXXX-XXXX.');
            render();
            try { el.giftInput?.focus(); } catch {}
            return;
        }
        setGiftError('');
        giftBusy = true;
        render();
        let succeeded = false;
        let redeemedNotice = '';
        try {
            const res = await apiRequest('/subscription/gift/redeem', {
                method: 'POST',
                token: remote.token,
                body: { code, keepsakeId: selectedKeepsakeId }
            });
            if (!res.ok || !res.data || !res.data.ok) {
                const errCode = res.data && res.data.error;
                setGiftError(describeCheckoutError(errCode, res));
                if (errCode === 'gift_tables_unavailable' || res.network) {
                    showNotice(describeCheckoutError(errCode, res), 'error');
                }
                return;
            }
            const payload = res.data.subscription && typeof res.data.subscription === 'object' ? res.data.subscription : null;
            if (payload) {
                subscription = { ...(subscription || {}), ...payload };
                writeSubscriptionCache(username, subscription);
                statusLoaded = true;
            }
            const gift = res.data.gift && typeof res.data.gift === 'object' ? res.data.gift : {};
            if (el.giftInput) el.giftInput.value = '';
            setGiftError('');
            succeeded = true;
            const updated = getSelectedEntitlement();
            const label = gift.label || updated.label || 'Gift';
            if (updated.lifetime || gift.lifetime) {
                redeemedNotice = `Gift code redeemed — Lifetime is active forever for this keepsake! Watermark removed and QR & link unlocked.`;
            } else if (updated.active) {
                redeemedNotice = `Gift code redeemed — ${label} is active until ${formatDate(updated.until)} for this keepsake! Watermark removed and QR & link unlocked.`;
            } else {
                redeemedNotice = `Gift code redeemed — ${label} is now active for this keepsake! Watermark removed and QR & link unlocked.`;
            }
            showNotice(redeemedNotice, 'success');
        } catch {
            setGiftError("Can't reach the payment server. Check your connection and try again.");
        } finally {
            giftBusy = false;
            render();
        }
        if (succeeded) {
            await loadStatus({ force: true, silent: true });
            render();
            goToStudioPreview(selectedKeepsakeId, redeemedNotice);
        }
    }

    function applyPlanFromEntitlement(ent) {
        if (autoPickedPlan || !ent) return;
        const normalized = normalizeKeepsakePlanId(ent.plan || ent.duration || '');
        if (normalized) {
            selectedDuration = normalized;
            autoPickedPlan = true;
        }
    }

    async function loadStatus({ force = true, silent = false } = {}) {
        if (!getApiBase() || !getRemoteSession(username)) {
            statusLoaded = true;
            if (!subscription && !silent) {
                showNotice('Cloud sync is unavailable right now, so your keepsake plan status could not be checked. Check your connection and refresh the page.', 'error');
            }
            render();
            return subscription;
        }
        refreshing = true;
        render();
        try {
            const res = await fetchSubscriptionStatus(username, { force });
            if (res && res.ok && res.data) {
                subscription = res.data;
                statusLoaded = true;
                await ensureSelectedKeepsake();
                applyPlanFromEntitlement(getSelectedEntitlement());
            } else {
                statusLoaded = true;
                if (!silent) {
                    if (res && res.status === 401) {
                        showNotice('Your cloud session expired — please log back in to manage your keepsake plans.', 'error');
                    } else if (res && res.network) {
                        if (!subscription) showNotice("Can't reach the payment server. Check your connection and refresh the page.", 'error');
                    } else {
                        showNotice('Could not check your keepsake plan status. Please try again.', 'error');
                    }
                }
            }
            return subscription;
        } finally {
            refreshing = false;
            render();
        }
    }

    async function startCheckout(provider) {
        if (busy || verifying || giftBusy) return;
        const remote = getRemoteSession(username);
        if (!getApiBase() || !remote) {
            showNotice('Cloud sign-in is required to purchase a keepsake plan. Please log back in with an internet connection and try again.', 'error');
            return;
        }
        const plan = getSelectedPlan();
        if (!plan) return;
        if (!selectedKeepsakeId) {
            showNotice('Choose the keepsake you want to unlock first — open it in Studio and tap Unlock or Renew.', 'error');
            return;
        }
        const ent = getSelectedEntitlement();
        if (ent.lifetime) {
            showNotice('This keepsake is already unlocked for life — no renewal is needed.', 'info');
            return;
        }
        busy = true;
        render();
        try {
            const siteBase = new URL('../', window.location.href).href;
            const res = await apiRequest('/subscription/checkout', {
                method: 'POST',
                token: remote.token,
                body: { provider, plan: plan.id, keepsakeId: selectedKeepsakeId, siteBase }
            });
            if (!res.ok || !res.data || !res.data.ok) {
                showNotice(describeCheckoutError(res.data && res.data.error, res), 'error');
                return;
            }
            const data = res.data;
            const redirectUrl = String(data.approveUrl || data.checkoutUrl || '');
            if (!/^https?:\/\//i.test(redirectUrl)) {
                showNotice('The payment server did not return a valid checkout link. Please try again.', 'error');
                return;
            }
            writePending({
                provider,
                ref: String(data.ref || data.id || ''),
                plan: normalizeKeepsakePlanId(data.plan || plan.id) || plan.id,
                duration: normalizeKeepsakePlanId(data.duration || plan.duration) || plan.id,
                keepsakeId: String(data.keepsakeId || selectedKeepsakeId),
                lifetime: Boolean(data.lifetime || plan.lifetime),
                createdAt: Date.now()
            });
            showNotice(`Opening ${provider === 'paypal' ? 'PayPal' : 'PayMongo'} checkout for this keepsake (${plan.label})…`, 'info');
            navigateTop(redirectUrl);
        } catch {
            showNotice("Can't reach the payment server. Check your connection and try again.", 'error');
        } finally {
            busy = false;
            render();
        }
    }

    function stripQuery() {
        try { history.replaceState(null, '', window.location.pathname + window.location.hash); } catch {}
    }

    function pendingKeepsakeNotice() {
        const ent = getSelectedEntitlement();
        if (ent.lifetime) {
            return 'This keepsake is already unlocked for life. If you were charged for a renewal, it will appear once the provider confirms.';
        }
        if (ent.active) {
            return `This keepsake's ${ent.label} plan is already active until ${formatDate(ent.until)}. If you were charged for a renewal, it will appear once the provider confirms.`;
        }
        if (ent.expired) {
            return `This keepsake's ${ent.label} plan expired on ${formatDate(ent.until)}. If you were just charged for a renewal, wait a moment and tap Refresh status.`;
        }
        return 'No completed payment was found yet. If you were charged, wait a minute and tap Refresh status.';
    }

    async function verifyReturn(provider) {
        const pending = readPending();
        if (pending) {
            const pendingPlan = normalizeKeepsakePlanId(pending.plan || pending.duration || '');
            if (pendingPlan) {
                selectedDuration = pendingPlan;
                autoPickedPlan = true;
            }
            const pendingKeepsake = String(pending.keepsakeId || '').trim();
            if (/^[A-Za-z0-9_-]{4,40}$/.test(pendingKeepsake)) selectedKeepsakeId = pendingKeepsake;
        }
        if (!pending || pending.provider !== provider || !pending.ref) {
            showNotice('We could not find the checkout details on this device. Checking your keepsake plan status instead…', 'pending');
            await loadStatus({ force: true, silent: true });
            await ensureSelectedKeepsake();
            showNotice(pendingKeepsakeNotice(), 'pending');
            stripQuery();
            render();
            return;
        }

        const remote = getRemoteSession(username);
        if (!getApiBase() || !remote) {
            showNotice('Your cloud session expired before the payment could be verified. Log back in and tap Refresh status — your payment is not lost.', 'error');
            stripQuery();
            render();
            return;
        }

        verifying = true;
        render();
        let confirmed = false;
        let paidData = null;
        let failureMessage = '';
        try {
            for (let attempt = 0; attempt < POLL_ATTEMPTS; attempt++) {
                if (attempt > 0) await sleep(POLL_DELAY_MS);
                const res = await apiRequest('/subscription/verify', {
                    method: 'POST',
                    token: remote.token,
                    body: { provider, ref: pending.ref }
                });
                if (res.status === 401) {
                    failureMessage = 'Your cloud session expired — log back in and tap Refresh status to see if the payment went through.';
                    break;
                }
                if (!res.ok || !res.data || !res.data.ok) {
                    const code = res.data && res.data.error;
                    if (res.network || code === 'provider_unavailable') continue;
                    failureMessage = describeCheckoutError(code, res);
                    break;
                }
                const data = res.data;
                if (data.paid === true) {
                    confirmed = true;
                    paidData = data;
                    break;
                }
                const st = String(data.status || '').toLowerCase();
                if (st === 'failed' || st === 'cancelled' || st === 'canceled' || st === 'expired' || st === 'refunded') {
                    failureMessage = 'The payment was not completed, so this keepsake was not unlocked. You can try again whenever you are ready.';
                    break;
                }
            }
        } finally {
            verifying = false;
        }

        clearPending();
        stripQuery();

        if (confirmed) {
            subscription = paidData ? { ...(subscription || {}), ...paidData } : subscription;
            if (subscription) writeSubscriptionCache(username, subscription);
            statusLoaded = true;
            const paidPlanId = normalizeKeepsakePlanId((paidData && paidData.plan) || pending.plan || pending.duration || '');
            if (paidPlanId) {
                selectedDuration = paidPlanId;
                autoPickedPlan = true;
            }
            const paidKeepsake = String((paidData && paidData.keepsakeId) || pending.keepsakeId || selectedKeepsakeId || '').trim();
            if (/^[A-Za-z0-9_-]{4,40}$/.test(paidKeepsake)) selectedKeepsakeId = paidKeepsake;
            const ent = getSelectedEntitlement();
            const paidLifetime = Boolean((paidData && paidData.lifetime) || ent.lifetime || paidPlanId === 'lifetime');
            const planMeta = getKeepsakePlanMeta(paidPlanId);
            const planLabel = planMeta ? planMeta.label : (ent.label || 'plan');
            let confirmedNotice = '';
            if (paidLifetime) {
                confirmedNotice = 'Payment confirmed — Lifetime is active for this keepsake! It stays viewable forever, watermark removed and QR & link unlocked.';
            } else if (ent.active) {
                confirmedNotice = `Payment confirmed — ${planLabel} is active until ${formatDate(ent.until)} for this keepsake! Watermark removed and QR & link unlocked. You can renew at the same price when it ends.`;
            } else {
                confirmedNotice = 'Payment confirmed — this keepsake is unlocked! Watermark removed and QR & link ready to share.';
            }
            const willReturn = embedded || hasCheckoutOrigin(paidKeepsake);
            showNotice(willReturn ? `${confirmedNotice} Returning you to the preview…` : confirmedNotice, 'success');
            render();
            goToStudioPreview(paidKeepsake, confirmedNotice, 1600);
            return;
        }

        await loadStatus({ force: true, silent: true });
        if (failureMessage) {
            showNotice(failureMessage, 'error');
        } else {
            showNotice("We haven't received confirmation from the payment provider yet. If you already paid, wait a minute and tap Refresh status.", 'pending');
        }
        render();
    }

    async function handleCancel(provider) {
        const pending = readPending();
        if (pending && pending.provider === provider) clearPending();
        stripQuery();
        showNotice('Checkout canceled — no charge was made. Pick a plan for this keepsake whenever you are ready.', 'info');
        render();
    }

    async function handleRefreshClick() {
        if (refreshing || busy || verifying || giftBusy) return;
        const beforeManual = getManualOrder();
        const beforeManualSig = manualOrderSignature();
        refreshing = true;
        if (el.refreshBtn) {
            el.refreshBtn.disabled = true;
            el.refreshBtn.textContent = '↻ Refreshing…';
        }
        render();
        try {
            const res = getApiBase() && getRemoteSession(username)
                ? await fetchSubscriptionStatus(username, { force: true })
                : null;
            if (!res) {
                showNotice('Cloud sync is unavailable right now. Log back in with an internet connection and try again.', 'error');
            } else if (res.ok && res.data) {
                subscription = res.data;
                statusLoaded = true;
                await ensureSelectedKeepsake();
                applyPlanFromEntitlement(getSelectedEntitlement());
                if (beforeManualSig && manualOrderSignature() !== beforeManualSig) {
                    handleManualOrderUpdate(beforeManual, getManualOrder());
                } else {
                    const ent = getSelectedEntitlement();
                    const pendingOrder = getManualOrder();
                    if (!selectedKeepsakeId) {
                        showNotice('No keepsake selected yet — open a keepsake in Studio, then return here to subscribe it.', 'info');
                    } else if (ent.lifetime) {
                        showNotice('Lifetime is active for this keepsake — viewable forever, watermark removed & QR + link unlocked!', 'success');
                    } else if (pendingOrder && pendingOrder.status === 'pending') {
                        showNotice(`Order ${pendingOrder.orderRef} is still waiting for the seller to verify your QR Ph payment. This page checks automatically.`, 'pending');
                    } else if (ent.active) {
                        showNotice(`${ent.label} plan is active until ${formatDate(ent.until)} for this keepsake — watermark removed & QR + link unlocked.`, 'success');
                    } else if (ent.expired) {
                        showNotice(`This keepsake's ${ent.label} plan expired on ${formatDate(ent.until)}. Renew below to unlock its QR & link again at the same price.`, 'info');
                    } else {
                        showNotice('No plan found for this keepsake yet. If you just paid, wait a moment and try again.', 'info');
                    }
                }
            } else if (res.status === 401) {
                showNotice('Your cloud session expired — please log back in to manage your keepsake plans.', 'error');
            } else if (res.network) {
                showNotice("Can't reach the payment server. Check your connection and try again.", 'error');
            } else {
                showNotice('Could not refresh your keepsake plan status. Please try again.', 'error');
            }
        } finally {
            refreshing = false;
            if (el.refreshBtn) {
                el.refreshBtn.disabled = false;
                el.refreshBtn.textContent = '↻ Refresh status';
            }
            render();
        }
    }

    el.durationBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            if (busy || verifying || refreshing || giftBusy) return;
            const next = normalizeKeepsakePlanId(btn.dataset.planDuration || '');
            if (!next || next === selectedDuration) return;
            selectedDuration = next;
            setManualError('');
            render();
        });
    });
    el.paypalBtn?.addEventListener('click', () => startCheckout('paypal'));
    el.paymongoBtn?.addEventListener('click', () => startCheckout('paymongo'));
    el.manualBtn?.addEventListener('click', () => {
        if (busy || verifying || refreshing || giftBusy) return;
        if (!getProviders().manual || !getManualWallet()) {
            showNotice(describeCheckoutError('manual_not_configured'), 'error');
            return;
        }
        if (getSelectedEntitlement().lifetime) return;
        manualPanelOpen = true;
        manualAutoOpenedRef = '';
        if (isManualPending()) manualDismissedPendingRef = '';
        else setManualError('');
        render();
        try { el.manualPanel?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch {}
    });
    el.manualCancelBtn?.addEventListener('click', () => {
        manualPanelOpen = false;
        manualAutoOpenedRef = '';
        const current = getManualOrder();
        if (current && current.status === 'pending') manualDismissedPendingRef = String(current.orderRef || '');
        setManualError('');
        render();
    });
    el.manualSubmitBtn?.addEventListener('click', () => { submitManualOrder(); });
    [el.manualSenderName, el.manualWalletRef].forEach((input) => {
        input?.addEventListener('input', () => {
            if (manualError) {
                setManualError('');
                render();
            }
        });
        input?.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                submitManualOrder();
            }
        });
    });
    el.giftForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        submitGiftCode();
    });
    el.giftInput?.addEventListener('input', () => {
        if (giftError) {
            setGiftError('');
            render();
        }
    });
    el.refreshBtn?.addEventListener('click', handleRefreshClick);
    window.addEventListener('pagehide', stopManualPolling);

    render();
    const paypalParam = params.get('paypal');
    const paymongoParam = params.get('paymongo');
    const returnProvider = paypalParam === 'return' ? 'paypal' : (paymongoParam === 'return' ? 'paymongo' : '');
    const cancelProvider = paypalParam === 'cancel' ? 'paypal' : (paymongoParam === 'cancel' ? 'paymongo' : '');

    if (returnProvider) {
        await verifyReturn(returnProvider);
        return;
    }
    if (cancelProvider) {
        await loadStatus({ force: true, silent: true });
        await handleCancel(cancelProvider);
        return;
    }
    await loadStatus({ force: true });
})();
