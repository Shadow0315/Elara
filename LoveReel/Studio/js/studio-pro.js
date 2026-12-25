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
    if (!isStudioPro() || activeSharePanel !== 'link') return;
    populateShareLink();
}

function updateShareAccessUI() {
    const ent = getStudioEntitlement();
    const pro = ent.pro;
    const expired = !pro && ent.expired;
    const lifetime = pro && ent.lifetime;
    const planLabel = ent.label || 'Free';
    const expiryLabel = formatKeepsakeExpiryDate(ent.until);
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
        upgradeBtn.setAttribute('href', subscriptionUrl);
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
    if (lockedPanel) lockedPanel.classList.toggle('hidden', pro);
    if (proPanel) proPanel.classList.toggle('hidden', !pro);
    if (downloadBtn) downloadBtn.classList.toggle('hidden', !pro);

    if (proNote) {
        if (lifetime) {
            proNote.innerHTML = `This keepsake is unlocked <strong>forever</strong> — no watermark and no expiration on its QR code and link.`;
        } else if (pro) {
            proNote.innerHTML = `This keepsake is unlocked until <strong>${expiryLabel}</strong> (${planLabel} plan). After that it still opens with a watermark and a popup to renew at the same price.`;
        }
    }

    if (!pro) {
        activeSharePanel = '';
        if (keepsakeQrCodeEl) keepsakeQrCodeEl.innerHTML = '';
        if (shareLinkInput) shareLinkInput.value = '';
    }

    if (qrPanel) qrPanel.classList.toggle('hidden', activeSharePanel !== 'qr');
    if (linkPanel) linkPanel.classList.toggle('hidden', activeSharePanel !== 'link');
    if (qrToggle) qrToggle.setAttribute('aria-pressed', String(activeSharePanel === 'qr'));
    if (linkToggle) linkToggle.setAttribute('aria-pressed', String(activeSharePanel === 'link'));

    if (pro && activeSharePanel === 'link') populateShareLink();
    if (pro && activeSharePanel === 'qr' && keepsakeQrCodeEl && !keepsakeQrCodeEl.querySelector('canvas, img')) {
        renderQRPassCard();
    }
}

function setSharePanel(panel) {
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
        `Start a new keepsake?\n\n"${currentLabel}" stays saved with its own QR code, link and subscription.\n\nA new keepsake gets a new QR code and link and needs its own subscription (6 months, 1 year or Lifetime) to remove the watermark and unlock sharing.`
    );
    if (!confirmed) return;
    const btn = document.getElementById('newKeepsakeBtn');
    if (btn) btn.disabled = true;
    try {
        clearTimeout(autoPublishTimer);
        // Let any in-flight auto-save finish, then flush the current keepsake under its own id.
        for (let i = 0; i < 40 && autoPublishInFlight; i++) {
            await new Promise((resolve) => setTimeout(resolve, 50));
        }
        clearTimeout(autoPublishTimer);
        try { await autoPublishKeepsake(); } catch {}

        activeShareId = generateShareId();
        resetEditorStateForAccountSwitch(createDefaultState(mode));
        refreshInputsFromState();
        currentStep = 0;
        autoSaveUserData();
        renderStepView();
        syncAll(true);
        updateShareAccessUI();
        scheduleAutoPublish();
        showToast('New keepsake started — subscribe for this result when you reach Step 7.');
    } finally {
        if (btn) btn.disabled = false;
    }
}

document.getElementById('showQrToggleBtn')?.addEventListener('click', () => setSharePanel('qr'));
document.getElementById('showLinkToggleBtn')?.addEventListener('click', () => setSharePanel('link'));
document.getElementById('shareRefreshBtn')?.addEventListener('click', handleShareRefreshClick);
document.getElementById('newKeepsakeBtn')?.addEventListener('click', handleNewKeepsakeClick);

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
