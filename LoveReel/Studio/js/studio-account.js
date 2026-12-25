    function stopIdleLogoutWatch() {
        if (idleLogoutInterval !== null) {
            clearInterval(idleLogoutInterval);
            idleLogoutInterval = null;
        }
    }

    function checkIdleLogout() {
        if (!currentUser || isGuestQrView) {
            stopIdleLogoutWatch();
            return;
        }
        if (Date.now() - lastIdleActivityAt >= IDLE_LOGOUT_MS) {
            logoutCurrentUser('inactivity');
        }
    }

    function startIdleLogoutWatch() {
        stopIdleLogoutWatch();
        if (!currentUser || isGuestQrView) return;
        lastIdleActivityAt = Date.now();
        idleLogoutInterval = setInterval(checkIdleLogout, 1000);
    }

    function noteIdleActivity() {
        if (!currentUser || isGuestQrView) return;
        lastIdleActivityAt = Date.now();
    }


    function logoutCurrentUser(reason = 'manual') {
        const wasGuest = isGuestQrView;
        stopIdleLogoutWatch();
        autoSaveUserData();
        flushRemoteOnLogout(wasGuest);
        clearTimeout(autoPublishTimer);
        autoPublishQueued = false;
        setAutoSaveStatus('idle', 'Auto-save is on');
        stopAllIframeMedia(true);
        closeCenteredWholeModal();
        modeChooserMandatory = false;
        pendingStyleChoice = false;
        closeModeChooser(true);
        resetEditorStateForAccountSwitch(null);
        applyModeUI();
        activeShareId = '';
        isGuestQrView = false;
        currentUser = '';
        try { localStorage.removeItem(SESSION_KEY); } catch {}
        if (wasGuest) {
            showToast('Exited keepsake view.');
        } else if (reason === 'expired') {
            setSessionNotice(LOGOUT_NOTICE_KEY, 'Your session expired — please log in again.');
        } else if (reason !== 'inactivity') {
            setSessionNotice(LOGOUT_NOTICE_KEY, 'Saved & logged out.');
        }
        window.location.replace('../Login/');
    }

    function enterStudioForUser(username, { fromIntro = false } = {}) {
        pendingStyleChoice = Boolean(fromIntro);
        stopAllIframeMedia(true);
        closeCenteredWholeModal();
        isGuestQrView = false;
        currentUser = username;
        try { localStorage.setItem(SESSION_KEY, currentUser); } catch {}

        loadUserDataOrDefault(currentUser);
        if (!isValidShareId(activeShareId)) {
            activeShareId = generateShareId();
        }
        autoSaveUserData();

        mainAppWorkspace?.classList.remove('hidden');

        currentStep = 0;
        refreshInputsFromState();
        syncAll(true);
        renderStepView();

        if (pendingStyleChoice || needsModeChoice()) {
            openModeChooser({ mandatory: true });
        }
        startIdleLogoutWatch();
        startAccountHydrate(currentUser);
        refreshStudioSubscription(true);
        updateShareAccessUI();
    }

    logoutBtn.addEventListener('click', () => logoutCurrentUser('manual'));

    IDLE_ACTIVITY_EVENTS.forEach((evt) => {
        window.addEventListener(evt, noteIdleActivity, { passive: true, capture: true });
    });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkIdleLogout();
    });
    window.addEventListener('focus', checkIdleLogout);

    function applySharedPayloadToState(payload) {
        if (!payload || typeof payload !== 'object') {
            resetEditorStateForAccountSwitch(null);
            applyModeUI();
            return;
        }

        const src = payload.state && typeof payload.state === 'object' ? payload.state : payload;
        const requestedMode = normalizeKeepsakeMode(src.md ?? src.keepsakeMode) || 'couple';
        const base = createDefaultState(requestedMode);
        const quotesSrc = Array.isArray(src.sq) ? src.sq : src.slideshowQuotes;
        const cupidSrc = Array.isArray(src.cqs) ? src.cqs : src.cupidPairs;
        const wfSrc = Array.isArray(src.wf) ? src.wf : src.wordFinderWords;
        const memSrc = Array.isArray(src.m) ? src.m : src.memories;

        const merged = {
            ...base,
            keepsakeMode: requestedMode,
            theme: src.t || src.theme || base.theme,
            enableKenBurns: src.k !== undefined ? src.k !== 0 : (src.enableKenBurns !== false),
            coupleNames: requestedMode === 'group' ? '' : (src.n || src.coupleNames || base.coupleNames),
            groupName: String(src.gn ?? src.groupName ?? base.groupName ?? '').trim(),
            introQuote: src.q || src.introQuote || base.introQuote,
            slideshowQuotes: Array.isArray(quotesSrc) && quotesSrc.length
                ? quotesSrc.map((item, i) => ({
                    id: `q-qr-${i}`,
                    date: item.dt ?? item.date ?? '',
                    quote: item.qt ?? item.quote ?? ''
                }))
                : base.slideshowQuotes,
            startDate: src.d || src.startDate || base.startDate,
            showZodiac: src.z !== undefined ? src.z !== 0 : (src.showZodiac !== false),
            zodiacSign: 'auto',
            songTitle: src.s || src.songTitle || base.songTitle,
            artistName: src.a || src.artistName || base.artistName,
            youtubeUrl: (src.yt || src.youtubeId)
                ? `https://www.youtube.com/watch?v=${src.yt || src.youtubeId}`
                : (src.youtubeUrl || ''),
            videoSrc: /^https?:\/\//i.test((src.vs || src.videoSrc || '').trim())
                ? (src.vs || src.videoSrc).trim()
                : '',
            cupidPairs: Array.isArray(cupidSrc) && cupidSrc.length
                ? cupidSrc.slice(0, MAX_CUPID_PAIRS).map((p, i) => ({
                    id: `cp-qr-${i}`,
                    question: p.q ?? p.question ?? '',
                    answer: p.a ?? p.answer ?? ''
                }))
                : base.cupidPairs,
            wordFinderWords: Array.isArray(wfSrc) && wfSrc.length
                ? [0, 1, 2].map((i) => cleanWfWord(wfSrc[i], ''))
                : base.wordFinderWords,
            loveNote: src.l || src.loveNote || base.loveNote,
            memories: Array.isArray(memSrc) && memSrc.length
                ? memSrc.slice(0, MAX_MEMORIES).map((m, i) => ({
                    id: `mem-qr-${i}`,
                    dateLabel: normalizeMemoryImageTitle(m.dl ?? m.dateLabel ?? '') || base.memories[i % base.memories.length].dateLabel,
                    title: m.ti ?? m.title ?? `Memory #${i + 1}`,
                    caption: m.ca ?? m.caption ?? base.memories[i % base.memories.length].caption,
                    preset: m.pr || m.preset || 'c1',
                    image: /^https?:\/\//i.test((m.im ?? m.image ?? '').trim())
                        ? (m.im ?? m.image).trim()
                        : '',
                    adjust: normalizeMemoryAdjust(m?.ad ?? m?.adjust)
                }))
                : base.memories
        };
        resetEditorStateForAccountSwitch(merged);
    }

    function handleRemoteUnauthorized(username) {
        if (!currentUser || isGuestQrView) return;
        if (String(username || '').trim().toLowerCase() !== currentUser.trim().toLowerCase()) return;
        updateRegistryRemoteSession(username, null);
        logoutCurrentUser('expired');
    }

    async function pushCurrentAccountRecord(username = currentUser, { force = false } = {}) {
        if (!username || isGuestQrView) return true;
        const apiBase = getApiBase();
        const session = getRemoteSession(username);
        if (!apiBase || !session) return true;
        if (accountHydratePending && !force) return true;
        const record = {
            v: 1,
            savedAt: new Date().toISOString(),
            shareId: activeShareId || '',
            state
        };
        const res = await apiRequest('/keepsakes/me', { method: 'PUT', body: record, token: session.token });
        if (res.status === 401) {
            handleRemoteUnauthorized(username);
            return false;
        }
        return res.ok;
    }

    function flushRemoteOnLogout(wasGuest = false) {
        if (wasGuest || !currentUser) return;
        const username = currentUser;
        const session = getRemoteSession(username);
        const apiBase = getApiBase();
        updateRegistryRemoteSession(username, null);
        if (!session || !apiBase) return;
        const skipSave = accountHydratePending;
        const bodyText = skipSave ? '' : JSON.stringify({
            v: 1,
            savedAt: new Date().toISOString(),
            shareId: activeShareId || '',
            state
        });
        (async () => {
            if (!skipSave) {
                try {
                    await fetch(`${apiBase}/keepsakes/me`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
                        body: bodyText,
                        keepalive: true
                    });
                } catch {}
            }
            try {
                await fetch(`${apiBase}/auth/logout`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${session.token}` },
                    keepalive: true
                });
            } catch {}
        })();
    }

    function startAccountHydrate(username) {
        if (!username || isGuestQrView) return Promise.resolve();
        const apiBase = getApiBase();
        const session = getRemoteSession(username);
        if (!apiBase || !session) return Promise.resolve();
        accountHydratePending = true;
        accountHydratePromise = (async () => {
            try {
                const res = await apiRequest('/keepsakes/me', { token: session.token });
                if (res.status === 401) {
                    handleRemoteUnauthorized(username);
                    return;
                }
                if (res.status === 404) {
                    if (sessionLocalSavedAt) await pushCurrentAccountRecord(username, { force: true });
                    return;
                }
                if (!res.ok) return;
                const record = res.data;
                if (!record || typeof record !== 'object' || !record.state || typeof record.state !== 'object') return;
                const remoteSavedAt = Date.parse(record.savedAt || '') || 0;
                if (sessionLocalSavedAt && sessionLocalSavedAt > remoteSavedAt) {
                    await pushCurrentAccountRecord(username, { force: true });
                    return;
                }
                resetEditorStateForAccountSwitch(record.state);
                activeShareId = isValidShareId(record.shareId) ? record.shareId : '';
                autoSaveUserData();
                refreshInputsFromState();
                if (typeof currentStep !== 'undefined' && currentStep === TOTAL_STEPS - 1) {
                    updateShareAccessUI();
                    syncPlayableIframe(true);
                }
                renderQRPassCard();
                scheduleAutoPublish();
            } catch {}
        })().finally(() => {
            accountHydratePending = false;
            accountHydratePromise = null;
        });
        return accountHydratePromise;
    }

    function base64UrlToBytes(b64url) {
        const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
        const bin = atob(padded);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return bytes;
    }

    async function fetchSharedPayloadById(shareId) {
        const cleanId = String(shareId || '').trim();
        if (!isValidShareId(cleanId)) {
            return { ok: false, reason: 'invalid_id', payload: null };
        }

        const template = getShareEndpointTemplate();
        if (isConfiguredEndpoint(template)) {
            const target = buildEndpointUrl(template, cleanId);
            try {
                const res = await fetch(target, { cache: 'no-store' });
                if (res.ok) {
                    const payload = await res.json();
                    return { ok: true, reason: 'remote', payload };
                }
                if (res.status === 404) {
                    return { ok: false, reason: 'not_found', payload: null };
                }
                return { ok: false, reason: `http_${res.status}`, payload: null };
            } catch {
                return { ok: false, reason: 'network_error', payload: null };
            }
        }

        try {
            const rawLocal =
                localStorage.getItem(`loverel_share_${cleanId}`) ||
                localStorage.getItem(`loverel_keepsake_${cleanId}`);
            if (rawLocal) {
                return { ok: true, reason: 'local_only', payload: JSON.parse(rawLocal) };
            }
        } catch {}

        return { ok: false, reason: 'no_backend', payload: null };
    }

    async function decodeSharedHashParams() {
        const rawHash = (window.location.hash || '').replace(/^#/, '');
        const rawQuery = (window.location.search || '').replace(/^\?/, '');
        const combined = [rawHash, rawQuery].filter(Boolean).join('&');
        if (!combined) return null;

        const params = new URLSearchParams(combined);
        const hasQrFlag = params.get('qr') === '1';
        const shareId = (params.get('id') || params.get('share') || '').trim();
        const coupleParam = params.get('couple');
        const zParam = params.get('z');
        const dataParam = params.get('data');

        if (!hasQrFlag && !shareId && !coupleParam && !zParam && !dataParam) return null;

        if (shareId) {
            const result = await fetchSharedPayloadById(shareId);
            return {
                isQr: true,
                shareId,
                ok: result.ok,
                reason: result.reason,
                payload: result.ok ? result.payload : null
            };
        }

        if (zParam) {
            try {
                const bytes = base64UrlToBytes(zParam);
                if (typeof DecompressionStream !== 'undefined') {
                    const stream = new Blob([bytes]).pipeThrough(new DecompressionStream('deflate-raw'));
                    const text = await new Response(stream).text();
                    return { isQr: true, ok: true, payload: JSON.parse(text) };
                }
            } catch {}
        }

        if (dataParam) {
            try {
                const bytes = base64UrlToBytes(dataParam);
                const text = new TextDecoder().decode(bytes);
                return { isQr: hasQrFlag, ok: true, payload: JSON.parse(text) };
            } catch {}
        }

        if (coupleParam) {
            return {
                isQr: true,
                ok: true,
                payload: { n: decodeURIComponent(coupleParam) }
            };
        }

        return (hasQrFlag || shareId) ? { isQr: true, ok: false, reason: 'missing_payload', payload: null, shareId } : null;
    }

    function showGuestLoadErrorBanner(_shareId, reason) {
        if (!mainAppWorkspace || document.getElementById('guestLoadErrorBanner')) return;
        const banner = document.createElement('div');
        banner.id = 'guestLoadErrorBanner';
        banner.className = 'max-w-xl mx-auto mt-4 px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-medium text-center';
        banner.textContent = reason === 'no_backend'
            ? 'No cloud backend is configured yet, so this QR pass cannot load on another device.'
            : `Could not load keepsake (${reason}). Showing default preview.`;
        mainAppWorkspace.prepend(banner);
    }
