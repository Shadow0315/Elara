// Per-keepsake subscription gating for the studio: each keepsake (result) has its own
// Lifetime / 1 year / 6 months entitlement. Unsubscribed or expired keepsakes keep the
// watermark and lock QR + link sharing; the public link still shows the keepsake so the
// viewer can offer a same-price renewal.
let studioSubscription = null;
let studioSubscriptionRequest = null;
let activeSharePanel = '';

function getStudioEntitlement() {
    return getKeepsakeEntitlement(studioSubscription, activeShareId);
}

function isStudioPro() {
    return getStudioEntitlement().pro;
}

function hasStudioTermsConsent() {
    if (typeof isGuestQrView !== 'undefined' && isGuestQrView) return true;
    if (!currentUser) return false;
    return hasAcceptedTerms(currentUser);
}

function openShareTermsModal() {
    const modal = document.getElementById('shareTermsModal');
    if (!modal) return;
    if (modal.parentElement !== document.body) document.body.appendChild(modal);
    const err = document.getElementById('shareTermsError');
    if (err) {
        err.textContent = '';
        err.classList.add('hidden');
    }
    modal.classList.remove('hidden');
    const body = document.getElementById('shareTermsBody');
    if (body) body.scrollTop = 0;
    const agreeBtn = document.getElementById('shareTermsAgreeBtn');
    if (agreeBtn) {
        try { agreeBtn.focus({ preventScroll: true }); } catch {}
    }
}

function closeShareTermsModal() {
    const modal = document.getElementById('shareTermsModal');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    const opener = document.getElementById('shareTermsOpenLink');
    const gate = document.getElementById('shareTermsGate');
    if (opener && gate && !gate.classList.contains('hidden')) {
        try { opener.focus({ preventScroll: true }); } catch {}
    }
}

function acceptShareTerms() {
    const username = currentUser;
    const err = document.getElementById('shareTermsError');
    if (!username) {
        if (err) {
            err.textContent = 'Please sign in again to accept the Terms of Use.';
            err.classList.remove('hidden');
        }
        return;
    }
    saveTermsConsent(username);
    if (!hasAcceptedTerms(username)) {
        if (err) {
            err.textContent = 'Could not save your agreement. Allow site storage in your browser and try again.';
            err.classList.remove('hidden');
        }
        return;
    }
    closeShareTermsModal();
    updateShareAccessUI();
    if (typeof renderQRPassCard === 'function' && isStudioPro() && activeSharePanel === 'qr') renderQRPassCard();
    showToast('Terms of Use accepted — you can now share this keepsake.');
}

function formatKeepsakeExpiryDate(ms) {
    const value = Number(ms || 0);
    if (!value) return '';
    try {
        return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
        return '';
    }
}

function buildStudioSubscriptionUrl() {
    const ent = getStudioEntitlement();
    const params = new URLSearchParams();
    if (isValidShareId(activeShareId)) {
        params.set('keepsake', activeShareId);
        if (ent.expired) {
            if (ent.plan) params.set('plan', ent.plan);
            params.set('renew', '1');
        }
    }
    const query = params.toString();
    return `../Subscription/${query ? `?${query}` : ''}`;
}

function applyStudioSubscription(next) {
    const wasPro = isStudioPro();
    studioSubscription = next || null;
    const nowPro = isStudioPro();
    if (wasPro === nowPro) return;
    updateShareAccessUI();
    if (typeof currentStep !== 'undefined' && currentStep === TOTAL_STEPS - 1) {
        if (typeof syncPlayableIframe === 'function') syncPlayableIframe(true);
        if (nowPro && typeof renderQRPassCard === 'function' && activeSharePanel === 'qr') renderQRPassCard();
        // Re-publish so the stored keepsake picks up the new watermark flag (wm: 0 paid / 1 free or expired).
        if (typeof scheduleAutoPublish === 'function' && currentUser && !isGuestQrView) scheduleAutoPublish(0);
    }
}

async function refreshStudioSubscription(force = false) {
    const username = currentUser;
    if (!username) {
        applyStudioSubscription(null);
        updateShareAccessUI();
        return null;
    }

    if (!force) {
        const cached = readSubscriptionCache(username);
        if (cached) {
            applyStudioSubscription(cached);
            updateShareAccessUI();
            if (!studioSubscriptionRequest && getApiBase() && getRemoteSession(username)) {
                refreshStudioSubscription(true).catch(() => {});
            }
            return studioSubscription;
        }
    }

    const remote = getRemoteSession(username);
    if (!getApiBase() || !remote) {
        const cached = readSubscriptionCache(username);
        applyStudioSubscription(cached);
        updateShareAccessUI();
        return studioSubscription;
    }

    if (studioSubscriptionRequest) return studioSubscriptionRequest;

    studioSubscriptionRequest = (async () => {
        try {
            const res = await fetchSubscriptionStatus(username, { force: true });
            if (currentUser !== username) return studioSubscription;
            if (res && res.ok && res.data) {
                applyStudioSubscription(res.data);
            }
            updateShareAccessUI();
            return studioSubscription;
        } catch {
            return studioSubscription;
        } finally {
            studioSubscriptionRequest = null;
        }
    })();

    return studioSubscriptionRequest;
}

function getShareLinkUrl() {
    const id = String(activeShareId || '').trim();
    if (!isValidShareId(id)) return '';
    const target = new URL('../rewind.html', window.location.href);
    return `${target.origin}${target.pathname}?qr=1&id=${encodeURIComponent(id)}`;
}

function populateShareLink() {
    const input = document.getElementById('shareLinkInput');
    if (!input) return;
    input.value = getShareLinkUrl();
}

function refreshShareLinkIfOpen() {
    if (!isStudioPro() || !hasStudioTermsConsent() || activeSharePanel !== 'link') return;
    populateShareLink();
}

function updateShareAccessUI() {
    const ent = getStudioEntitlement();
    const pro = ent.pro;
    const termsOk = hasStudioTermsConsent();
    const canShare = pro && termsOk;
    const expired = !pro && ent.expired;
    const lifetime = pro && ent.lifetime;
    const planLabel = ent.label || 'Free';
    const expiryLabel = formatKeepsakeExpiryDate(ent.until);
    const termsGate = document.getElementById('shareTermsGate');
    const lockedPanel = document.getElementById('shareLockedPanel');
    const proPanel = document.getElementById('shareProPanel');
    const badge = document.getElementById('sharePlanBadge');
    const downloadBtn = document.getElementById('downloadQrBtn');
    const qrPanel = document.getElementById('shareQrPanel');
    const linkPanel = document.getElementById('shareLinkPanel');
    const qrToggle = document.getElementById('showQrToggleBtn');
    const linkToggle = document.getElementById('showLinkToggleBtn');
    const shareLinkInput = document.getElementById('shareLinkInput');
    const subLabel = document.getElementById('subscriptionLinkLabel');
    const subIcon = document.getElementById('subscriptionLinkIcon');
    const subLink = document.getElementById('subscriptionLinkBtn');
    const upgradeBtn = document.getElementById('shareUpgradeBtn');
    const lockedTitle = document.getElementById('shareLockedTitle');
    const lockedText = document.getElementById('shareLockedText');
    const lockedText2 = document.getElementById('shareLockedText2');
    const proNote = document.getElementById('shareProNote');
    const actionTitle = document.getElementById('keepsakeActionTitle');
    const actionText = document.getElementById('keepsakeActionText');
    const actionText2 = document.getElementById('keepsakeActionText2');
    const actionBtn = document.getElementById('subscriptionActionBtn');
    const actionHint = document.getElementById('keepsakeActionHint');
    const paidQrBtn = document.getElementById('paidQrListBtn');

    if (badge) {
        let badgeText = 'Free result · Watermark on';
        if (lifetime) badgeText = 'Lifetime · Watermark off';
        else if (pro) badgeText = `${planLabel} plan · Ends ${expiryLabel}`;
        else if (expired) badgeText = `Expired ${expiryLabel} · Watermark on`;
        badge.textContent = badgeText;
        badge.classList.toggle('share-plan-badge--pro', pro);
        badge.classList.toggle('share-plan-badge--free', !pro);
    }
    if (subLabel) subLabel.textContent = lifetime ? 'Lifetime' : (pro ? planLabel : (expired ? 'Renew' : 'Upgrade'));
    if (subIcon) subIcon.textContent = pro ? '★' : '✦';
    const subscriptionUrl = buildStudioSubscriptionUrl();
    if (subLink) subLink.setAttribute('href', subscriptionUrl);
    if (upgradeBtn) {
        upgradeBtn.setAttribute('data-subscription-url', subscriptionUrl);
        if (upgradeBtn.tagName === 'A') upgradeBtn.setAttribute('href', subscriptionUrl);
        upgradeBtn.textContent = expired ? '↻ Renew this keepsake' : '✦ Unlock this keepsake';
    }
    if (lockedTitle) {
        lockedTitle.textContent = expired ? 'Your QR Code & Link plan has expired' : 'QR Code & Link are locked';
    }
    if (lockedText) {
        lockedText.innerHTML = expired
            ? `This keepsake's <strong>${planLabel}</strong> plan ended on <strong>${expiryLabel}</strong>. The preview and shared result carry the LoveReel watermark again, and the QR code and link stay locked here until you renew.`
            : `This keepsake is on the <strong>Free result</strong> plan: the preview and shared result carry a LoveReel watermark, and the QR code and share link stay locked.`;
    }
    if (lockedText2) {
        lockedText2.innerHTML = expired
            ? `Renew <strong>${planLabel}</strong> at the same price — or switch to <strong>Lifetime</strong> — for this keepsake only. Its content and link stay saved, and anyone who opens the link still sees it with a renew option.`
            : `Every keepsake has its own subscription. Unlock this result with <strong>6 months</strong>, <strong>1 year</strong> or <strong>Lifetime</strong> — you only pay for the keepsake you want to share.`;
    }
    if (actionTitle) {
        actionTitle.textContent = pro
            ? 'Your QR pass is ready'
            : (expired ? 'Renew to unlock this keepsake again' : "Get this keepsake's QR pass");
    }
    if (actionText) {
        actionText.innerHTML = pro
            ? (lifetime
                ? `This keepsake is unlocked <strong>forever</strong> — no watermark, and its QR pass and link never expire.`
                : `This keepsake is unlocked until <strong>${expiryLabel}</strong> (${planLabel} plan) — no watermark while it is active.`)
            : (expired
                ? `This keepsake's <strong>${planLabel}</strong> plan ended on <strong>${expiryLabel}</strong>. The preview carries the LoveReel watermark again and the QR pass stays locked until you renew.`
                : `This keepsake is on the <strong>Free result</strong> plan: the preview and shared result carry a LoveReel watermark, and the QR pass stays locked.`);
    }
    if (actionText2) {
        actionText2.innerHTML = pro
            ? `Tap below to open your downloadable QR pass popup — you can also view every paid pass anytime in <strong>My QR passes</strong> at the top.`
            : (expired
                ? `Renew <strong>${planLabel}</strong> at the same price — or switch to <strong>Lifetime</strong> — for this keepsake only.`
                : `Every keepsake has its own subscription. Unlock this result with <strong>6 months</strong>, <strong>1 year</strong> or <strong>Lifetime</strong> — you only pay for the keepsake you want to share.`);
    }
    if (actionBtn) {
        actionBtn.textContent = pro
            ? '⬇ Open downloadable QR pass'
            : (expired ? '↻ Renew subscription' : '✦ Subscribe to unlock');
        actionBtn.setAttribute('aria-haspopup', 'dialog');
    }
    if (actionHint) {
        actionHint.textContent = pro
            ? 'Opens your downloadable QR pass. Downloading or closing it automatically starts a fresh keepsake — this pass stays saved in My QR passes.'
            : 'Opens the subscription form — you only pay for this keepsake result, not the whole account.';
    }
    if (paidQrBtn) paidQrBtn.classList.toggle('hidden', Boolean(typeof isGuestQrView !== 'undefined' && isGuestQrView));
    if (termsGate) termsGate.classList.toggle('hidden', termsOk);
    if (lockedPanel) lockedPanel.classList.toggle('hidden', !termsOk || canShare);
    if (proPanel) proPanel.classList.toggle('hidden', !canShare);
    if (downloadBtn) downloadBtn.classList.toggle('hidden', !canShare);

    if (proNote) {
        if (lifetime) {
            proNote.innerHTML = `This keepsake is unlocked <strong>forever</strong> — no watermark and no expiration on its QR code and link.`;
        } else if (pro) {
            proNote.innerHTML = `This keepsake is unlocked until <strong>${expiryLabel}</strong> (${planLabel} plan). After that it still opens with a watermark and a popup to renew at the same price.`;
        }
    }

    if (!canShare) {
        activeSharePanel = '';
        if (keepsakeQrCodeEl) keepsakeQrCodeEl.innerHTML = '';
        if (shareLinkInput) shareLinkInput.value = '';
    }

    if (qrPanel) qrPanel.classList.toggle('hidden', activeSharePanel !== 'qr');
    if (linkPanel) linkPanel.classList.toggle('hidden', activeSharePanel !== 'link');
    if (qrToggle) qrToggle.setAttribute('aria-pressed', String(activeSharePanel === 'qr'));
    if (linkToggle) linkToggle.setAttribute('aria-pressed', String(activeSharePanel === 'link'));

    if (canShare && activeSharePanel === 'link') populateShareLink();
    if (canShare && activeSharePanel === 'qr' && keepsakeQrCodeEl && !keepsakeQrCodeEl.querySelector('canvas, img')) {
        renderQRPassCard();
    }
    syncPendingUnlockWatch();
}

function setSharePanel(panel) {
    if (!hasStudioTermsConsent()) {
        activeSharePanel = '';
        updateShareAccessUI();
        openShareTermsModal();
        return;
    }
    if (!isStudioPro()) {
        activeSharePanel = '';
        updateShareAccessUI();
        return;
    }
    const target = (panel === 'qr' || panel === 'link') ? panel : '';
    activeSharePanel = (target && activeSharePanel === target) ? '' : target;
    updateShareAccessUI();
}

async function handleShareRefreshClick() {
    const btn = document.getElementById('shareRefreshBtn');
    if (btn) {
        btn.disabled = true;
        btn.textContent = '↻ Checking…';
    }
    try {
        await refreshStudioSubscription(true);
        const ent = getStudioEntitlement();
        if (ent.pro) {
            if (ent.lifetime) {
                showToast('Lifetime unlock is active — watermark removed and QR & link unlocked for this keepsake forever!');
            } else {
                showToast(`${ent.label} plan is active until ${formatKeepsakeExpiryDate(ent.until)} — watermark removed and QR & link unlocked for this keepsake!`);
            }
        } else if (ent.expired) {
            showToast(`This keepsake's ${ent.label} plan expired on ${formatKeepsakeExpiryDate(ent.until)}. Renew to unlock QR & link again.`, true);
        } else {
            showToast('No subscription found for this keepsake yet. If you just paid, wait a moment and try again.', true);
        }
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = '↻ I already paid — refresh';
        }
    }
}

async function handleNewKeepsakeClick() {
    if (!currentUser || isGuestQrView || typeof state === 'undefined') return;
    if (typeof isTransitioningStep !== 'undefined' && isTransitioningStep) return;
    const mode = getKeepsakeMode();
    const currentLabel = String(state.coupleNames || state.groupName || 'This keepsake').trim() || 'This keepsake';
    const confirmed = window.confirm(
        `Start a new keepsake?\n\n"${currentLabel}" stays saved with its own QR code, link and subscription — paid passes stay in My QR passes.\n\nA new keepsake gets a new QR code and link and needs its own subscription (6 months, 1 year or Lifetime) to remove the watermark and unlock sharing.`
    );
    if (!confirmed) return;
    const btn = document.getElementById('newKeepsakeBtn');
    if (btn) btn.disabled = true;
    try {
        await resetToNewKeepsake();
    } finally {
        if (btn) btn.disabled = false;
    }
}

async function resetToNewKeepsake(toastMessage) {
    if (!currentUser || isGuestQrView || typeof state === 'undefined') return;
    const mode = getKeepsakeMode();
    clearTimeout(autoPublishTimer);
    // Let any in-flight auto-save finish, then flush the current keepsake under its own id.
    for (let i = 0; i < 40 && autoPublishInFlight; i++) {
        await new Promise((resolve) => setTimeout(resolve, 50));
    }
    clearTimeout(autoPublishTimer);
    try { await autoPublishKeepsake(); } catch {}

    closeCheckoutModal();
    hidePaidPassModal();
    if (typeof closePaidQrModal === 'function') closePaidQrModal();
    activeShareId = generateShareId();
    resetEditorStateForAccountSwitch(createDefaultState(mode));
    refreshInputsFromState();
    currentStep = 0;
    autoSaveUserData();
    renderStepView();
    syncAll(true);
    updateShareAccessUI();
    scheduleAutoPublish();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
    showToast(toastMessage || 'New keepsake started — subscribe for this result when you reach Step 7.');
}

async function handleFinishKeepsakeClick() {
    if (!currentUser || isGuestQrView || typeof state === 'undefined') return;
    if (typeof isTransitioningStep !== 'undefined' && isTransitioningStep) return;
    const currentLabel = String(state.coupleNames || state.groupName || 'this keepsake').trim() || 'this keepsake';
    const confirmed = window.confirm(
        `Done sharing "${currentLabel}"?\n\nIts QR code and link stay saved in My QR passes and keep working for the plan you paid. The studio resets to a brand-new keepsake with a new QR code and link, and the LoveReel watermark is back on until you unlock the new one.`
    );
    if (!confirmed) return;
    const btn = document.getElementById('finishKeepsakeBtn');
    if (btn) btn.disabled = true;
    try {
        await resetToNewKeepsake('New keepsake started — your paid QR pass is saved in My QR passes. Unlock this new keepsake when you reach Step 7.');
    } finally {
        if (btn) btn.disabled = false;
    }
}

let pendingUnlockTimer = null;

function buildCheckoutModalUrl() {
    const url = buildStudioSubscriptionUrl();
    const withEmbed = `${url}${url.includes('?') ? '&' : '?'}embed=1`;
    try { return new URL(withEmbed, window.location.href).href; } catch { return withEmbed; }
}

function openCheckoutModal() {
    if (!currentUser || isGuestQrView) return;
    if (typeof ensureShareId === 'function') ensureShareId();
    const modal = document.getElementById('checkoutModal');
    const frame = document.getElementById('checkoutFrame');
    const loading = document.getElementById('checkoutFrameLoading');
    if (!modal || !frame) return;
    if (modal.parentElement !== document.body) document.body.appendChild(modal);
    modal.classList.remove('hidden');
    try { sessionStorage.setItem(CHECKOUT_ORIGIN_KEY, activeShareId); } catch {}
    if (loading) loading.classList.remove('hidden');
    frame.onload = () => { if (loading) loading.classList.add('hidden'); };
    frame.src = buildCheckoutModalUrl();
    try { scheduleAutoPublish(0); } catch {}
    const closeBtn = document.getElementById('checkoutModalCloseBtn');
    if (closeBtn) {
        try { closeBtn.focus({ preventScroll: true }); } catch {}
    }
}

function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    try { sessionStorage.removeItem(CHECKOUT_ORIGIN_KEY); } catch {}
    const frame = document.getElementById('checkoutFrame');
    if (frame) frame.src = 'about:blank';
    const loading = document.getElementById('checkoutFrameLoading');
    if (loading) loading.classList.remove('hidden');
}

let paidPassResetBusy = false;

function openPaidPassModal({ announce = false } = {}) {
    if (!currentUser || isGuestQrView) return false;
    if (!isStudioPro()) return false;
    if (!hasStudioTermsConsent()) {
        updateShareAccessUI();
        openShareTermsModal();
        return false;
    }
    const modal = document.getElementById('paidPassModal');
    if (!modal) return false;
    if (modal.parentElement !== document.body) document.body.appendChild(modal);
    const ent = getStudioEntitlement();
    const planNote = document.getElementById('paidPassPlanNote');
    if (planNote) {
        planNote.textContent = ent.lifetime
            ? 'Lifetime plan — this QR pass never expires and is saved in My QR passes.'
            : `${ent.label || 'Active'} plan — active until ${formatKeepsakeExpiryDate(ent.until)} and saved in My QR passes.`;
    }
    const linkInput = document.getElementById('paidPassLinkInput');
    if (linkInput) linkInput.value = getShareLinkUrl();
    modal.classList.remove('hidden');
    if (typeof renderQRPassCard === 'function') renderQRPassCard();
    if (announce) showToast('QR pass opened — saved in My QR passes anytime.');
    const dlBtn = document.getElementById('paidPassDownloadBtn');
    if (dlBtn) {
        try { dlBtn.focus({ preventScroll: true }); } catch {}
    }
    return true;
}

function hidePaidPassModal() {
    const modal = document.getElementById('paidPassModal');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
}

async function closePaidPassModalAndReset(reason = 'close') {
    if (paidPassResetBusy) return;
    const modal = document.getElementById('paidPassModal');
    if (!modal || modal.classList.contains('hidden')) return;
    if (!currentUser || isGuestQrView || typeof state === 'undefined') {
        hidePaidPassModal();
        return;
    }
    paidPassResetBusy = true;
    try {
        hidePaidPassModal();
        const toast = reason === 'download'
            ? 'QR pass downloaded and saved in My QR passes — started a fresh keepsake.'
            : 'QR pass saved in My QR passes — started a fresh keepsake.';
        await resetToNewKeepsake(toast);
    } finally {
        paidPassResetBusy = false;
    }
}

function revealUnlockedShare(message) {
    if (currentStep !== TOTAL_STEPS - 1) return;
    if (!isStudioPro()) return;
    if (!hasStudioTermsConsent()) {
        updateShareAccessUI();
        openShareTermsModal();
        return;
    }
    activeSharePanel = 'qr';
    updateShareAccessUI();
    if (typeof renderQRPassCard === 'function') renderQRPassCard();
    showToast(message || 'Payment confirmed — your QR pass and link are ready to download or share.');
    openPaidPassModal({ announce: false });
    const panel = document.getElementById('shareProPanel');
    if (panel && typeof panel.scrollIntoView === 'function') {
        try { panel.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch {}
    }
}

async function handleCheckoutUnlocked(keepsakeId, message) {
    if (!currentUser || isGuestQrView) return;
    const paidId = String(keepsakeId || '').trim();
    closeCheckoutModal();
    if (paidId && isValidShareId(paidId) && paidId !== activeShareId) {
        await refreshStudioSubscription(true);
        updateShareAccessUI();
        const paidModal = document.getElementById('paidQrModal');
        if (paidModal && !paidModal.classList.contains('hidden') && typeof renderPaidQrList === 'function') renderPaidQrList();
        showToast('Payment confirmed — that keepsake is saved in My QR passes.');
        return;
    }
    await refreshStudioSubscription(true);
    updateShareAccessUI();
    if (isStudioPro()) {
        revealUnlockedShare(message);
        return;
    }
    // The entitlement can lag a beat behind the payment confirmation — retry once.
    setTimeout(async () => {
        await refreshStudioSubscription(true);
        updateShareAccessUI();
        if (isStudioPro()) revealUnlockedShare(message);
        else showToast('Payment received, but this keepsake is not unlocked yet. Tap “I already paid — refresh” in a moment.', true);
    }, 1500);
}

// If the buyer closes the QR Ph popup while an order is pending, keep checking in the
// background so the QR/link pop open automatically the moment the seller approves it.
function syncPendingUnlockWatch() {
    const orders = studioSubscription && studioSubscription.manualOrders && typeof studioSubscription.manualOrders === 'object'
        ? studioSubscription.manualOrders
        : null;
    const order = orders && activeShareId ? orders[activeShareId] : null;
    const pending = Boolean(order && order.status === 'pending');
    if (!pending || isStudioPro() || !currentUser || isGuestQrView) {
        if (pendingUnlockTimer) {
            clearInterval(pendingUnlockTimer);
            pendingUnlockTimer = null;
        }
        return;
    }
    if (pendingUnlockTimer) return;
    pendingUnlockTimer = setInterval(async () => {
        if (!currentUser || isGuestQrView) return;
        const wasPro = isStudioPro();
        await refreshStudioSubscription(true);
        if (!wasPro && isStudioPro()) {
            clearInterval(pendingUnlockTimer);
            pendingUnlockTimer = null;
            revealUnlockedShare('Payment verified — your QR pass and link are unlocked! Download the QR or share it now.');
        }
    }, 6000);
}

window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return;
    const data = event.data;
    if (!data || typeof data !== 'object' || data.type !== 'loverel-checkout-unlocked') return;
    handleCheckoutUnlocked(data.keepsakeId, data.message).catch(() => {});
});

document.getElementById('showQrToggleBtn')?.addEventListener('click', () => setSharePanel('qr'));
document.getElementById('showLinkToggleBtn')?.addEventListener('click', () => setSharePanel('link'));
document.getElementById('shareRefreshBtn')?.addEventListener('click', handleShareRefreshClick);
document.getElementById('newKeepsakeBtn')?.addEventListener('click', handleNewKeepsakeClick);
document.getElementById('finishKeepsakeBtn')?.addEventListener('click', handleFinishKeepsakeClick);
document.getElementById('shareUpgradeBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    openCheckoutModal();
});
document.getElementById('subscriptionLinkBtn')?.addEventListener('click', (e) => {
    if (!currentUser || isGuestQrView) return;
    e.preventDefault();
    openCheckoutModal();
});
document.getElementById('subscriptionActionBtn')?.addEventListener('click', () => {
    if (!currentUser || isGuestQrView) return;
    if (isStudioPro()) {
        if (!hasStudioTermsConsent()) {
            openShareTermsModal();
            return;
        }
        openPaidPassModal({ announce: true });
        return;
    }
    openCheckoutModal();
});
document.getElementById('paidPassCloseBtn')?.addEventListener('click', () => {
    closePaidPassModalAndReset('close').catch(() => {});
});
document.querySelectorAll('[data-paid-pass-close]').forEach((el) => {
    el.addEventListener('click', () => {
        closePaidPassModalAndReset('close').catch(() => {});
    });
});
document.getElementById('paidPassCopyBtn')?.addEventListener('click', async () => {
    const input = document.getElementById('paidPassLinkInput');
    const url = (input?.value || '').trim();
    if (!url) return;
    const ok = typeof copyTextToClipboard === 'function' ? await copyTextToClipboard(url) : false;
    showToast(ok ? 'Keepsake link copied!' : 'Could not copy automatically — select the link and copy it.', !ok);
});
document.getElementById('paidPassLinkInput')?.addEventListener('focus', (e) => {
    e.target.select();
});
document.getElementById('checkoutModalCloseBtn')?.addEventListener('click', closeCheckoutModal);
document.querySelectorAll('[data-checkout-close]').forEach((el) => {
    el.addEventListener('click', closeCheckoutModal);
});

document.getElementById('shareTermsOpenLink')?.addEventListener('click', openShareTermsModal);
document.getElementById('shareTermsCloseBtn')?.addEventListener('click', closeShareTermsModal);
document.getElementById('shareTermsCancelBtn')?.addEventListener('click', closeShareTermsModal);
document.querySelectorAll('[data-share-terms-close]').forEach((el) => {
    el.addEventListener('click', closeShareTermsModal);
});
document.getElementById('shareTermsAgreeBtn')?.addEventListener('click', acceptShareTerms);
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const checkout = document.getElementById('checkoutModal');
    if (checkout && !checkout.classList.contains('hidden')) {
        e.preventDefault();
        closeCheckoutModal();
        return;
    }
    const modal = document.getElementById('shareTermsModal');
    if (modal && !modal.classList.contains('hidden')) {
        e.preventDefault();
        closeShareTermsModal();
    }
});

document.getElementById('copyShareLinkBtn')?.addEventListener('click', async () => {
    const input = document.getElementById('shareLinkInput');
    const url = (input?.value || '').trim();
    if (!url) return;
    const ok = typeof copyTextToClipboard === 'function' ? await copyTextToClipboard(url) : false;
    showToast(ok ? 'Keepsake link copied!' : 'Could not copy automatically — select the link and copy it.', !ok);
});

document.getElementById('openShareLinkBtn')?.addEventListener('click', () => {
    const input = document.getElementById('shareLinkInput');
    const url = (input?.value || '').trim();
    if (!url) return;
    window.open(url, '_blank', 'noopener');
});

document.getElementById('shareLinkInput')?.addEventListener('focus', (e) => {
    e.target.select();
});

window.addEventListener('pageshow', (e) => {
    if (!e.persisted || !currentUser) return;
    refreshStudioSubscription(true).then(() => {
        if (typeof syncAll === 'function') syncAll(true);
        updateShareAccessUI();
    }).catch(() => {});
});
