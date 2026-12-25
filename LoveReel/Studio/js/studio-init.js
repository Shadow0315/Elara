function initStudioApp() {
    (async function initApp() {
        const shared = await decodeSharedHashParams();
        if (shared && shared.isQr) {
            stopIdleLogoutWatch();
            isGuestQrView = true;
            currentUser = '';
            activeShareId = shared.shareId || '';
            applySharedPayloadToState(shared.payload);
            mainAppWorkspace?.classList.remove('hidden');
            if (shared.ok === false) {
                showGuestLoadErrorBanner(activeShareId, shared.reason || 'unavailable');
            }
            currentStep = TOTAL_STEPS - 1;
            refreshInputsFromState();
            renderStepView();
            updateShareAccessUI();
            return;
        }

        const saved = getStoredSession();
        if (!saved || saved.expiredRemote) {
            if (saved && saved.expiredRemote) {
                try { localStorage.removeItem(SESSION_KEY); } catch {}
                updateRegistryRemoteSession(saved.username, null);
            }
            stopIdleLogoutWatch();
            window.location.replace('../Login/');
            return;
        }

        if (!hasCompletedOnboarding(saved.username)) {
            window.location.replace('../Intro/');
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const fromIntro = params.has('fromIntro');
        const fromCheckout = params.has('fromCheckout');
        const wantsPreview = fromCheckout || params.has('preview') || params.get('step') === '7';
        if (fromIntro || wantsPreview) {
            try { history.replaceState(null, '', window.location.pathname + window.location.hash); } catch {}
        }

        enterStudioForUser(saved.username, { fromIntro });
        if (wantsPreview) {
            currentStep = TOTAL_STEPS - 1;
            renderStepView();
            updateShareAccessUI();
            refreshStudioSubscription(true).then(() => {
                updateShareAccessUI();
                if (isStudioPro() && hasStudioTermsConsent()) {
                    activeSharePanel = 'qr';
                    updateShareAccessUI();
                    if (typeof renderQRPassCard === 'function') renderQRPassCard();
                    if (fromCheckout && typeof openPaidPassModal === 'function') openPaidPassModal({ announce: false });
                }
                if (fromCheckout) {
                    showToast('Payment confirmed — download your QR or share the link. Tap “Done sharing” to start a fresh keepsake.');
                }
            }).catch(() => {});
        }
        const welcome = takeSessionNotice(WELCOME_NOTICE_KEY);
        if (welcome && !pendingStyleChoice && !needsModeChoice()) {
            showToast(welcome);
        }
    })();
}
