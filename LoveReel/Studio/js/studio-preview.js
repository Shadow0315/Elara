    function enforceSingleVideoPlayback(doc, activeMediaEl) {
        if (!doc) return;
        const videos = Array.from(doc.querySelectorAll('video'));
        const chosenVideo = activeMediaEl && activeMediaEl.tagName === 'VIDEO'
            ? activeMediaEl
            : (videos.find((v) => !v.paused && !v.ended) || null);

        videos.forEach((vid) => {
            if (vid !== chosenVideo) {
                try {
                    vid.pause();
                    vid.currentTime = 0;
                } catch {}
            }
        });

        if (!activeMediaEl) return;
        const frames = Array.from(doc.querySelectorAll('iframe'));
        const chosenFrame = activeMediaEl.tagName === 'IFRAME' ? activeMediaEl : null;

        frames.forEach((f) => {
            if (f !== chosenFrame) {
                try {
                    if (f.contentWindow) {
                        f.contentWindow.postMessage(
                            JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
                            '*'
                        );
                    }
                } catch {}
            }
        });
    }

    function stopAllPreviewMedia(doc) {
        if (!doc) return;
        doc.querySelectorAll('video').forEach((vid) => {
            try {
                vid.pause();
                vid.currentTime = 0;
            } catch {}
        });
        doc.querySelectorAll('iframe').forEach((f) => {
            try {
                f.contentWindow?.postMessage(
                    JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
                    '*'
                );
            } catch {}
        });
    }

    function postToIframeMedia(commands) {
        const win = playableRewindIframe?.contentWindow;
        if (!win) return;
        commands.forEach((cmd) => {
            try {
                if (typeof cmd === 'string') {
                    win.postMessage(JSON.stringify({ event: 'command', func: cmd, args: [] }), '*');
                } else {
                    win.postMessage(cmd, '*');
                }
            } catch {}
        });
    }

    function stopAllIframeMedia(unloadIframe = false) {
        postToIframeMedia([
            'pauseVideo',
            'stopVideo',
            { type: 'LOVEREL_STOP_ALL' },
            { type: 'LOVEREL_PAUSE_AUDIO' }
        ]);

        try {
            const doc = playableRewindIframe?.contentDocument;
            doc?.querySelectorAll('audio, video').forEach((media) => {
                media.pause();
                media.muted = true;
                try { media.currentTime = 0; } catch {}
            });
            doc?.querySelectorAll('iframe').forEach((frame) => {
                try {
                    frame.contentWindow?.postMessage(
                        JSON.stringify({ event: 'command', func: 'stopVideo', args: [] }),
                        '*'
                    );
                } catch {}
                const src = frame.getAttribute('src') || '';
                if (unloadIframe && src && src !== 'about:blank') {
                    frame.setAttribute('src', 'about:blank');
                }
            });
        } catch {}

        if (unloadIframe && playableRewindIframe) {
            lastLoadedIframeUrl = '';
            playableRewindIframe.src = 'about:blank';
        }
    }

    function layoutPreviewStage() {
        if (!previewStageInner || !playableRewindIframe) return;

        if (isInCenteredWholeModal) {
            const modalHost = wholeScreenModalBody;
            if (!modalHost) return;
            const rect = modalHost.getBoundingClientRect();
            const maxW = Math.max(260, Math.round(rect.width - 12));
            const maxH = Math.max(320, Math.round(rect.height - 12));
            previewStageInner.style.width = `${maxW}px`;
            previewStageInner.style.height = `${maxH}px`;
            previewStageInner.style.margin = '0 auto';
            playableRewindIframe.style.position = 'absolute';
            playableRewindIframe.style.top = '0';
            playableRewindIframe.style.left = '0';
            playableRewindIframe.style.width = '100%';
            playableRewindIframe.style.height = '100%';
            playableRewindIframe.style.transformOrigin = 'top left';
            playableRewindIframe.style.transform = 'none';
            return;
        }

        const hostEl = livePreviewScrollFrame;
        if (!hostEl) return;

        const rect = hostEl.getBoundingClientRect();
        const availW = Math.max(120, rect.width - 12);
        const availH = Math.max(140, rect.height - 12);

        const baseW = 390;
        const baseH = 740;
        const scale = Math.min(availW / baseW, availH / baseH);
        const scaledW = Math.round(baseW * scale);
        const scaledH = Math.round(baseH * scale);

        previewStageInner.style.width = `${scaledW}px`;
        previewStageInner.style.height = `${scaledH}px`;
        previewStageInner.style.margin = '0 auto';

        playableRewindIframe.style.position = 'absolute';
        playableRewindIframe.style.top = '0';
        playableRewindIframe.style.left = '0';
        playableRewindIframe.style.width = `${baseW}px`;
        playableRewindIframe.style.height = `${baseH}px`;
        playableRewindIframe.style.transformOrigin = 'top left';
        playableRewindIframe.style.transform = `scale(${scale.toFixed(4)})`;
    }

    let pendingBigScreenAutoplay = false;
    let bigScreenAutoplayTimer = null;

    function triggerBigScreenPlayback(attempt = 0) {
        if (!pendingBigScreenAutoplay || !isInCenteredWholeModal || !playableRewindIframe) return;
        try {
            const doc = playableRewindIframe.contentDocument;
            if (doc?.body?.dataset?.rewindReady === '1') {
                const playBtn = doc.getElementById('startRewindPlayBtn') || doc.getElementById('startKeepsakeBtn');
                pendingBigScreenAutoplay = false;
                clearTimeout(bigScreenAutoplayTimer);
                if (playBtn) playBtn.click();
                return;
            }
        } catch {}
        if (attempt < 80) {
            bigScreenAutoplayTimer = setTimeout(() => triggerBigScreenPlayback(attempt + 1), 70);
        } else {
            pendingBigScreenAutoplay = false;
        }
    }

    function openCenteredWholeModal(options = {}) {
        if (!wholeScreenCenterModal || !wholeScreenStageSlot || !previewStageInner) return;
        if (isInCenteredWholeModal) {
            layoutPreviewStage();
            return;
        }
        isInCenteredWholeModal = true;
        wholeScreenStageSlot.appendChild(previewStageInner);
        wholeScreenCenterModal.classList.remove('hidden');
        if (options && options.autoPlay) {
            pendingBigScreenAutoplay = true;
            clearTimeout(bigScreenAutoplayTimer);
            bigScreenAutoplayTimer = setTimeout(() => triggerBigScreenPlayback(0), 120);
        }
        requestAnimationFrame(() => layoutPreviewStage());
    }

    function closeCenteredWholeModal() {
        if (!wholeScreenCenterModal || !inlineStageSlot || !previewStageInner) return;
        pendingBigScreenAutoplay = false;
        clearTimeout(bigScreenAutoplayTimer);
        if (!isInCenteredWholeModal) return;
        postToIframeMedia([{ type: 'LOVEREL_STOP_ALL' }]);
        isInCenteredWholeModal = false;
        wholeScreenCenterModal.classList.add('hidden');
        inlineStageSlot.appendChild(previewStageInner);
        requestAnimationFrame(() => layoutPreviewStage());
    }

    closeWholeScreenModalBtn?.addEventListener('click', closeCenteredWholeModal);
    wholeScreenCenterModal?.addEventListener('click', (e) => {
        if (e.target === wholeScreenCenterModal) closeCenteredWholeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isInCenteredWholeModal) closeCenteredWholeModal();
    });

    function isMessageFromPreview(event) {
        try {
            return Boolean(playableRewindIframe && event.source && event.source === playableRewindIframe.contentWindow);
        } catch { return false; }
    }

    window.addEventListener('message', (event) => {
        const data = event.data;
        if (!data || typeof data !== 'object' || !isMessageFromPreview(event)) return;
        if (data.type === 'LOVEREL_PREVIEW_PLAY') {
            if (isInCenteredWholeModal) return;
            openCenteredWholeModal({ autoPlay: true });
        } else if (data.type === 'LOVEREL_REWIND_READY') {
            if (pendingBigScreenAutoplay && isInCenteredWholeModal) {
                pendingBigScreenAutoplay = false;
                clearTimeout(bigScreenAutoplayTimer);
                try { playableRewindIframe.contentWindow?.postMessage({ type: 'LOVEREL_PLAY_ALL' }, '*'); } catch {}
            }
        }
    });

    function scheduleAutoResize() {
        if (currentStep === TOTAL_STEPS - 1 || isInCenteredWholeModal) {
            requestAnimationFrame(() => layoutPreviewStage());
        }
    }

    if (typeof ResizeObserver !== 'undefined') {
        const previewResizeObserver = new ResizeObserver(() => scheduleAutoResize());
        if (livePreviewScrollFrame) previewResizeObserver.observe(livePreviewScrollFrame);
        if (wholeScreenModalBody) previewResizeObserver.observe(wholeScreenModalBody);
    }

    window.addEventListener('resize', scheduleAutoResize);
    window.visualViewport?.addEventListener('resize', scheduleAutoResize);
    window.visualViewport?.addEventListener('scroll', scheduleAutoResize);

    let dprQuery;
    function watchZoomChange() {
        if (dprQuery) dprQuery.onchange = null;
        dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
        dprQuery.onchange = () => {
            scheduleAutoResize();
            watchZoomChange();
        };
    }
    watchZoomChange();

    function cleanIframeDom(doc) {
        if (!doc || !doc.body) return;

        doc.querySelectorAll(
            '#editBtn, [data-edit], .edit-btn, button[aria-label*="Edit" i], a[aria-label*="Edit" i], [data-user-email], .user-email, .account-email, .header-email'
        ).forEach((el) => el.remove());

        doc.querySelectorAll('button, a, [role="button"], span, p, div').forEach((el) => {
            const label = (el.textContent || el.getAttribute('aria-label') || el.getAttribute('title') || '')
                .replace(/\s+/g, ' ')
                .trim()
                .toLowerCase();

            if (
                el.matches('button, a, [role="button"]') &&
                (label === 'edit' || label.includes('edit keepsake') || label === '✎ edit' || label === '✏ edit')
            ) {
                el.remove();
                return;
            }

            stripEmailFromLeafNode(el);
        });

        doc.querySelectorAll('video').forEach((vid) => {
            if (vid.dataset.loverelSingleVidBound === '1') return;
            vid.dataset.loverelSingleVidBound = '1';
            vid.addEventListener('play', () => {
                enforceSingleVideoPlayback(doc, vid);
            });
        });
    }

    function styleIframeContent(doc) {
        if (!doc) return;
        try {
            if (!doc.getElementById('loverelIframeStyle')) {
                const style = doc.createElement('style');
                style.id = 'loverelIframeStyle';
                style.textContent = `
                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 100% !important;
                        overflow-x: hidden !important;
                        overflow-y: auto !important;
                        -webkit-overflow-scrolling: touch !important;
                        -ms-overflow-style: none !important;
                        scrollbar-width: none !important;
                    }
                    * {
                        -ms-overflow-style: none !important;
                        scrollbar-width: none !important;
                    }
                    html::-webkit-scrollbar, body::-webkit-scrollbar, *::-webkit-scrollbar {
                        display: none !important;
                        width: 0 !important;
                        height: 0 !important;
                        background: transparent !important;
                    }
                    html::-webkit-scrollbar-thumb, body::-webkit-scrollbar-thumb, *::-webkit-scrollbar-thumb,
                    html::-webkit-scrollbar-track, body::-webkit-scrollbar-track, *::-webkit-scrollbar-track {
                        display: none !important;
                        background: transparent !important;
                    }
                    #editBtn, [data-edit], .edit-btn, button[aria-label*="Edit" i], a[aria-label*="Edit" i],
                    [data-user-email], .user-email, .account-email, .header-email {
                        display: none !important;
                    }
                `;
                (doc.head || doc.documentElement).appendChild(style);
            }

            if (!doc.loverelOpenBound) {
                doc.loverelOpenBound = true;
                doc.addEventListener('click', (e) => {
                    if (isInCenteredWholeModal) {
                        try { doc.defaultView?.postMessage({ type: 'LOVEREL_RESUME_AUDIO' }, '*'); } catch {}
                        return;
                    }
                    const startBtn = e.target && e.target.closest
                        ? e.target.closest('#startRewindPlayBtn, #startKeepsakeBtn, #playBtn, #startAudioBtn, button[aria-label*="Start Keepsake" i]')
                        : null;
                    if (!startBtn) return;
                    e.preventDefault();
                    e.stopPropagation();
                    stopAllPreviewMedia(doc);
                    openCenteredWholeModal({ autoPlay: true });
                }, true);
            }

            cleanIframeDom(doc);
            enforceSingleVideoPlayback(doc);
            layoutPreviewStage();

            if (doc.body && !doc.body.dataset.loverelObserverBound) {
                doc.body.dataset.loverelObserverBound = '1';
                new MutationObserver(() => {
                    cleanIframeDom(doc);
                    enforceSingleVideoPlayback(doc);
                    layoutPreviewStage();
                }).observe(doc.body, { childList: true, subtree: true, characterData: true });
            }
        } catch {}
    }

    playableRewindIframe?.addEventListener('load', () => {
        styleIframeContent(playableRewindIframe.contentDocument);
        if (pendingBigScreenAutoplay && isInCenteredWholeModal) {
            clearTimeout(bigScreenAutoplayTimer);
            bigScreenAutoplayTimer = setTimeout(() => triggerBigScreenPlayback(0), 100);
        }
    });

    function replayFromStart(showNotice = true) {
        if (!playableRewindIframe) return;
        closeCenteredWholeModal();
        layoutPreviewStage();
        const targetUrl = getResultURL();
        lastLoadedIframeUrl = targetUrl;
        playableRewindIframe.src = 'about:blank';
        setTimeout(() => {
            playableRewindIframe.src = targetUrl;
            if (showNotice) showToast('Replaying from the start!');
        }, 40);
    }

    replayPreviewBtn?.addEventListener('click', () => replayFromStart(true));

    function syncPlayableIframe(forceReload = false) {
        if (!playableRewindIframe) return;
        layoutPreviewStage();
        const targetUrl = getResultURL();
        if (forceReload || lastLoadedIframeUrl !== targetUrl) {
            lastLoadedIframeUrl = targetUrl;
            const currentSrc = playableRewindIframe.src || '';
            const sameDocPath = currentSrc && currentSrc !== 'about:blank' && currentSrc.split('#')[0] === targetUrl.split('#')[0];
            if (sameDocPath) {
                // Hash-only src changes don't reload the viewer, so clear it first.
                playableRewindIframe.src = 'about:blank';
                setTimeout(() => {
                    if (lastLoadedIframeUrl === targetUrl) playableRewindIframe.src = targetUrl;
                }, 40);
            } else {
                playableRewindIframe.src = targetUrl;
            }
        }
    }

