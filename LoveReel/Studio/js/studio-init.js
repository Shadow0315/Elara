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

        if (!hasAcceptedTerms(saved.username)) {
            window.location.replace('../Intro/');
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const fromIntro = params.has('fromIntro');
        if (fromIntro) {
            try { history.replaceState(null, '', window.location.pathname + window.location.hash); } catch {}
        }

        enterStudioForUser(saved.username, { fromIntro });
        const welcome = takeSessionNotice(WELCOME_NOTICE_KEY);
        if (welcome && !pendingStyleChoice && !needsModeChoice()) {
            showToast(welcome);
        }
    })();
}
