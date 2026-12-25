    function encodePayload(obj) {
        const bytes = new TextEncoder().encode(JSON.stringify(obj));
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    async function encodePayloadDeflate(obj) {
        const jsonBytes = new TextEncoder().encode(JSON.stringify(obj));
        if (typeof CompressionStream === 'undefined') {
            return { param: 'data', value: encodePayload(obj) };
        }
        const stream = new Blob([jsonBytes]).pipeThrough(new CompressionStream('deflate-raw'));
        const buf = await new Response(stream).arrayBuffer();
        const bytes = new Uint8Array(buf);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        const b64url = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return { param: 'z', value: b64url };
    }

    function buildKeepsakePayload(stateObj, { forQr = false } = {}) {
        const safeMemories = (stateObj.memories || []).slice(0, MAX_MEMORIES).map((m, i) => {
            const rawIm = (m.image || '').trim();
            const inlineAllowed = !forQr && /^data:image\//i.test(rawIm) && rawIm.length <= 400000;
            const im = /^https?:\/\//i.test(rawIm) ? rawIm : (inlineAllowed ? rawIm : '');
            const adjust = im ? normalizeMemoryAdjust(m.adjust) : null;
            return {
                dl: formatMemoryChapterLabel(m.dateLabel, i).slice(0, forQr ? 24 : 48),
                ti: (m.title || `Memory #${i + 1}`).slice(0, forQr ? 40 : 45),
                ca: (m.caption || '').slice(0, forQr ? 90 : 180),
                pr: m.preset || 'c1',
                im,
                ...(adjust ? { ad: [Number(adjust.z.toFixed(2)), Number(adjust.x.toFixed(3)), Number(adjust.y.toFixed(3))] } : {})
            };
        });

        const safeVideoSrc = /^https?:\/\//i.test((stateObj.videoSrc || '').trim())
            ? stateObj.videoSrc.trim()
            : '';

        return {
            md: stateObj.keepsakeMode === 'group' ? 'g' : (stateObj.keepsakeMode === 'friend' ? 'f' : 'c'),
            ...(stateObj.keepsakeMode === 'group' ? { gn: (stateObj.groupName || '').trim().slice(0, 30) } : {}),
            t: stateObj.theme,
            k: stateObj.enableKenBurns ? 1 : 0,
            ...(stateObj.keepsakeMode === 'group' ? {} : { n: (stateObj.coupleNames || '').trim().slice(0, 45) }),
            q: (stateObj.introQuote || '').trim().slice(0, forQr ? 110 : 140),
            sq: (stateObj.slideshowQuotes || []).slice(0, forQr ? 5 : MAX_QUOTES).map((item) => ({
                dt: (item.date || '').trim().slice(0, forQr ? 20 : 40),
                qt: (item.quote || '').trim().slice(0, forQr ? 90 : 130)
            })),
            d: stateObj.startDate,
            z: stateObj.showZodiac ? 1 : 0,
            zs: 'auto',
            s: (stateObj.songTitle || '').trim().slice(0, 80),
            a: (stateObj.artistName || '').trim().slice(0, 80),
            yt: extractYouTubeId(stateObj.youtubeUrl),
            ...(safeVideoSrc ? { vs: safeVideoSrc } : {}),
            cqs: (stateObj.cupidPairs || []).slice(0, MAX_CUPID_PAIRS).map((p) => ({
                q: (p.question || '').trim().slice(0, forQr ? 90 : 140),
                a: (p.answer || '').trim().slice(0, forQr ? 50 : 80)
            })),
            wf: getThreeWfWords(),
            l: (stateObj.loveNote || '').trim().slice(0, forQr ? 180 : 260),
            wm: isStudioPro() ? 0 : 1,
            m: safeMemories
        };
    }

    function buildRewindTargetUrl(payload, extraHashParams = '') {
        const encoded = encodePayload(payload);
        const targetUrl = new URL('../rewind.html', window.location.href);
        targetUrl.hash = extraHashParams ? `data=${encoded}&${extraHashParams}` : `data=${encoded}`;
        return targetUrl.href;
    }

    function getResultURL() {
        return buildRewindTargetUrl(buildKeepsakePayload(state, { forQr: false }));
    }

    const AUTO_PUBLISH_DELAY_MS = 1200;
    let autoPublishTimer = null;
    let autoPublishInFlight = false;
    let autoPublishQueued = false;
    let autoPublishStatus = 'idle';

    function generateShareId() {
        return `lr_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    }

    function setAutoSaveStatus(status) {
        autoPublishStatus = status;
    }

    function ensureShareId() {
        if (!isValidShareId(activeShareId)) {
            activeShareId = generateShareId();
            autoSaveUserData();
        }
        return activeShareId;
    }

    function scheduleAutoPublish(delay = AUTO_PUBLISH_DELAY_MS) {
        if (!currentUser || isGuestQrView) return;
        ensureShareId();
        const template = getShareEndpointTemplate();
        if (!isConfiguredEndpoint(template)) {
            setAutoSaveStatus('local', 'Saved on this device only');
            renderQRPassCard();
            return;
        }
        clearTimeout(autoPublishTimer);
        setAutoSaveStatus('pending', 'Auto-saving…');
        autoPublishTimer = setTimeout(() => { autoPublishKeepsake(); }, delay);
    }

    async function autoPublishKeepsake() {
        if (!currentUser || isGuestQrView) return false;
        const id = ensureShareId();
        const payload = buildKeepsakePayload(state, { forQr: false });

        try {
            localStorage.setItem(`loverel_share_${id}`, JSON.stringify(payload));
        } catch {}

        const template = getShareEndpointTemplate();
        if (!isConfiguredEndpoint(template)) {
            setAutoSaveStatus('local');
            await renderQRPassCard();
            return false;
        }

        if (autoPublishInFlight) {
            autoPublishQueued = true;
            return false;
        }
        autoPublishInFlight = true;
        setAutoSaveStatus('saving');

        try {
            let shareOk = false;
            try {
                const res = await fetch(buildEndpointUrl(template, id), {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                shareOk = res.ok;
            } catch {
                shareOk = false;
            }
            const accountOk = await pushCurrentAccountRecord(currentUser);
            if (!shareOk || !accountOk) {
                setAutoSaveStatus('error');
                return false;
            }
            setAutoSaveStatus('saved');
            await renderQRPassCard();
            return true;
        } finally {
            autoPublishInFlight = false;
            if (autoPublishQueued) {
                autoPublishQueued = false;
                scheduleAutoPublish(350);
            }
        }
    }

    async function getQrURL() {
        const targetUrl = new URL('../rewind.html', window.location.href);
        const base = `${targetUrl.origin}${targetUrl.pathname}`;

        if (activeShareId) {
            const shortIdUrl = `${base}?qr=1&id=${encodeURIComponent(activeShareId)}`;
            if (shortIdUrl.length <= MAX_QR_URL_LENGTH) {
                return { url: shortIdUrl, truncated: false, isShortId: true };
            }
        }

        const fullPayload = buildKeepsakePayload(state, { forQr: true });
        const compactPayload = {
            ...fullPayload,
            sq: fullPayload.sq.slice(0, 3),
            m: fullPayload.m.map(({ dl, ti, pr, im }) => ({ dl, ti, ca: '', pr, im }))
        };

        for (const payload of [fullPayload, compactPayload]) {
            try {
                const encoded = await encodePayloadDeflate(payload);
                const candidate = `${base}#${encoded.param}=${encoded.value}&qr=1`;
                if (candidate.length <= 600) {
                    return { url: candidate, truncated: payload !== fullPayload, isShortId: false };
                }
            } catch {}
        }

        const couple = encodeURIComponent((state.coupleNames || state.groupName || 'LoveReel').trim());
        return { url: `${base}?qr=1&couple=${couple}`, truncated: true, isShortId: false };
    }

    const QR_LIB_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    let qrLibPromise = null;

    function loadQrCodeLib() {
        if (typeof window.QRCode !== 'undefined') return Promise.resolve(true);
        if (!qrLibPromise) {
            qrLibPromise = new Promise((resolve) => {
                const s = document.createElement('script');
                s.src = QR_LIB_SRC;
                s.async = true;
                s.onload = () => resolve(typeof window.QRCode !== 'undefined');
                s.onerror = () => { qrLibPromise = null; resolve(false); };
                document.head.appendChild(s);
            });
        }
        return qrLibPromise;
    }

    async function renderQRPassCard() {
        const seq = ++qrRenderSeq;
        if (!isStudioPro()) return;
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const squadQuote = '“Different personalities, same frequency — that is what makes this group special.”';
        const titleText = (group
            ? (state.groupName || state.coupleNames || 'Our Squad Story')
            : (state.coupleNames || (friend ? 'Our Friendship Story' : 'Our Love Story'))).trim();
        const yearText = String(new Date().getFullYear());

        if (qrPassHeader) qrPassHeader.textContent = group ? '🎉 SQUAD PASS' : (friend ? '🌻 FRIENDSHIP PASS' : '♥ LOVE KEEPSAKE PASS');
        if (qrPassFooterLeft) qrPassFooterLeft.textContent = group ? 'SIDE A • OUR SQUAD' : (friend ? 'SIDE A • OUR FRIENDSHIP' : 'SIDE A • OUR STORY');
        if (qrPassFooterRight) qrPassFooterRight.textContent = group ? '🎉 ALWAYS' : (friend ? '★ ALWAYS' : '♥ ALWAYS');
        if (qrPassTitle) qrPassTitle.textContent = titleText;
        if (qrPassYear) qrPassYear.textContent = yearText;
        if (qrPassQuote) {
            qrPassQuote.textContent = group
                ? squadQuote
                : (friend
                    ? '“Some people feel like sunshine — thank you for being that person for me.”'
                    : '“In every season and every quiet moment, love is choosing each other again.”');
        }
        if (!keepsakeQrCodeEl) return;
        if (currentStep !== TOTAL_STEPS - 1) return;

        const qrLibReady = await loadQrCodeLib();
        if (seq !== qrRenderSeq) return;
        if (!isStudioPro()) return;
        if (!qrLibReady || typeof QRCode === 'undefined') {
            if (qrPassSubtitle) qrPassSubtitle.textContent = 'QR library blocked or offline';
            return;
        }

        const targetUrl = new URL('../rewind.html', window.location.href);
        const baseUrl = `${targetUrl.origin}${targetUrl.pathname}`;
        const shortCoupleUrl = `${baseUrl}?qr=1&couple=${encodeURIComponent(state.coupleNames || state.groupName || 'LoveReel')}`;

        let primaryUrl = shortCoupleUrl;
        let isTruncated = !activeShareId;
        let isShortId = false;

        try {
            const built = await getQrURL();
            if (seq !== qrRenderSeq) return;
            primaryUrl = built.url;
            isTruncated = built.truncated;
            isShortId = built.isShortId;
        } catch {
            isTruncated = true;
        }

        const candidates = [primaryUrl, shortCoupleUrl, `${baseUrl}?qr=1`];
        let rendered = false;

        for (const candidate of candidates) {
            keepsakeQrCodeEl.innerHTML = '';
            try {
                new QRCode(keepsakeQrCodeEl, {
                    text: candidate,
                    width: 168,
                    height: 168,
                    colorDark: group ? '#2a1145' : (friend ? '#4a2a12' : '#360d1c'),
                    colorLight: group ? '#fdf7ff' : (friend ? '#fffaf0' : '#fbf4ec'),
                    correctLevel: QRCode.CorrectLevel.M
                });

                const canvas = keepsakeQrCodeEl.querySelector('canvas');
                const img = keepsakeQrCodeEl.querySelector('img');
                if (canvas) {
                    canvas.style.display = 'block';
                    canvas.style.width = '168px';
                    canvas.style.height = '168px';
                }
                if (img) {
                    img.style.display = 'none';
                }

                if (candidate !== primaryUrl) isTruncated = true;
                rendered = true;
                break;
            } catch {}
        }

        if (qrPassSubtitle) {
            qrPassSubtitle.textContent = rendered
                ? (group ? 'Scan QR pass to open 🎉' : (friend ? 'Scan QR pass to open ★' : 'Scan QR pass to open ♥'))
                : 'Could not generate QR';
        }
    }

    function roundRectPath(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function wrapCanvasText(ctx, text, maxWidth, lineHeight) {
        const words = String(text || '').split(/\s+/).filter(Boolean);
        const lines = [];
        let current = '';
        for (const word of words) {
            const testLine = current ? `${current} ${word}` : word;
            if (ctx.measureText(testLine).width <= maxWidth) {
                current = testLine;
            } else {
                if (current) lines.push(current);
                current = word;
            }
        }
        if (current) lines.push(current);
        return { lines, lineHeight };
    }

    function getQrSourceElement() {
        const canvas = keepsakeQrCodeEl?.querySelector('canvas');
        if (canvas && canvas.width > 0 && canvas.height > 0) return canvas;
        const img = keepsakeQrCodeEl?.querySelector('img');
        if (img && img.src) return img;
        return null;
    }

    function drawFullKeepsakeCardToDataUrl(qrSourceEl) {
        const w = 640;
        const h = 960;
        const dpr = 2;
        const out = document.createElement('canvas');
        out.width = w * dpr;
        out.height = h * dpr;
        const ctx = out.getContext('2d');
        ctx.scale(dpr, dpr);
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const quoteText = group
            ? '“Different personalities, same frequency — that is what makes this group special.”'
            : (friend
                ? '“Some people feel like sunshine — thank you for being that person for me.”'
                : '“In every season and every quiet moment, love is choosing each other again.”');
        const ink = group ? '#2a1145' : (friend ? '#4a2412' : '#ffffff');
        const softInk = group ? 'rgba(42, 17, 69, 0.86)' : (friend ? 'rgba(92, 46, 16, 0.85)' : 'rgba(255, 228, 230, 0.88)');
        const headerInk = group ? 'rgba(42, 17, 69, 0.9)' : (friend ? 'rgba(92, 46, 16, 0.88)' : 'rgba(254, 205, 211, 0.85)');
        const headerText = group ? '🎉 SQUAD PASS' : (friend ? '🌻 FRIENDSHIP PASS' : '♥ LOVE KEEPSAKE PASS');
        const footerInk = group ? '#6d4a9a' : (friend ? '#9a6435' : '#78716c');
        const footerLeft = group ? 'SIDE A • OUR SQUAD' : (friend ? 'SIDE A • OUR FRIENDSHIP' : 'SIDE A • OUR STORY');
        const footerRight = group ? '🎉 ALWAYS' : (friend ? '★ ALWAYS' : '♥ ALWAYS');

        const cardGrad = ctx.createLinearGradient(0, 0, w, h);
        if (group) {
            cardGrad.addColorStop(0, '#5eead4');
            cardGrad.addColorStop(0.5, '#a78bfa');
            cardGrad.addColorStop(1, '#f472b6');
        } else if (friend) {
            cardGrad.addColorStop(0, '#ffd27a');
            cardGrad.addColorStop(1, '#ff9d6c');
        } else {
            cardGrad.addColorStop(0, '#441023');
            cardGrad.addColorStop(1, '#290915');
        }
        roundRectPath(ctx, 16, 16, w - 32, h - 32, 42);
        ctx.fillStyle = cardGrad;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = group ? 'rgba(255, 255, 255, 0.55)' : (friend ? 'rgba(255, 255, 255, 0.35)' : 'rgba(253, 164, 175, 0.22)');
        ctx.stroke();

        ctx.fillStyle = headerInk;
        ctx.font = '700 16px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(headerText, 54, 74);

        const yearStr = String(new Date().getFullYear());
        ctx.font = '700 15px Inter, sans-serif';
        const badgeW = ctx.measureText(yearStr).width + 28;
        roundRectPath(ctx, w - 54 - badgeW, 52, badgeW, 32, 16);
        ctx.fillStyle = group ? 'rgba(255, 255, 255, 0.45)' : (friend ? 'rgba(255, 255, 255, 0.38)' : 'rgba(255, 255, 255, 0.12)');
        ctx.fill();
        ctx.fillStyle = ink;
        ctx.textAlign = 'center';
        ctx.fillText(yearStr, w - 54 - badgeW / 2, 73);

        const coupleTitle = (group
            ? (state.groupName || state.coupleNames || 'Our Squad Story')
            : (state.coupleNames || (friend ? `${DEFAULT_FRIEND_ONE} & ${DEFAULT_FRIEND_TWO}` : `${DEFAULT_PARTNER_ONE} & ${DEFAULT_PARTNER_TWO}`))).trim();
        ctx.fillStyle = ink;
        ctx.textAlign = 'center';
        let titleFont = 46;
        ctx.font = `600 ${titleFont}px "Playfair Display", Georgia, serif`;
        while (ctx.measureText(coupleTitle).width > w - 110 && titleFont > 26) {
            titleFont -= 2;
            ctx.font = `600 ${titleFont}px "Playfair Display", Georgia, serif`;
        }
        ctx.fillText(coupleTitle, w / 2, 145);

        ctx.fillStyle = softInk;
        ctx.font = 'italic 20px "Playfair Display", Georgia, serif';
        ctx.fillText(group ? 'Scan to relive our squad story 🎉' : (friend ? 'Scan to relive our friendship ★' : 'Scan to relive our story ♥'), w / 2, 184);

        const boxX = 66;
        const boxY = 218;
        const boxW = w - 132;
        const boxH = 445;
        roundRectPath(ctx, boxX, boxY, boxW, boxH, 32);
        ctx.fillStyle = group ? '#fdf7ff' : (friend ? '#fffdf8' : '#fbf4ec');
        ctx.fill();

        const qrSize = 276;
        const qrX = (w - qrSize) / 2;
        const qrY = boxY + 34;
        if (qrSourceEl) {
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(qrSourceEl, qrX, qrY, qrSize, qrSize);
            ctx.restore();
        }

        const innerLineY = boxY + boxH - 64;
        ctx.save();
        ctx.setLineDash([7, 7]);
        ctx.strokeStyle = group ? '#d9c7ef' : (friend ? '#e2c6a4' : '#d6cfc7');
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(boxX + 28, innerLineY);
        ctx.lineTo(boxX + boxW - 28, innerLineY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = footerInk;
        ctx.font = '700 13px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(footerLeft, boxX + 28, innerLineY + 28);
        ctx.textAlign = 'right';
        ctx.fillText(footerRight, boxX + boxW - 28, innerLineY + 28);

        const ticketDividerY = 716;
        ctx.save();
        ctx.setLineDash([8, 8]);
        ctx.strokeStyle = group ? 'rgba(42, 17, 69, 0.28)' : (friend ? 'rgba(120, 60, 20, 0.28)' : 'rgba(254, 205, 211, 0.28)');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(46, ticketDividerY);
        ctx.lineTo(w - 46, ticketDividerY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = group ? '#faf5ff' : (friend ? '#fff7e8' : '#060913');
        ctx.beginPath();
        ctx.arc(16, ticketDividerY, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w - 16, ticketDividerY, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = group ? 'rgba(42, 17, 69, 0.94)' : (friend ? 'rgba(74, 36, 18, 0.94)' : 'rgba(255, 228, 230, 0.92)');
        ctx.font = 'italic 21px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        const wrapped = wrapCanvasText(ctx, quoteText, w - 110, 30);
        let quoteY = 770;
        for (const line of wrapped.lines) {
            ctx.fillText(line, w / 2, quoteY);
            quoteY += wrapped.lineHeight;
        }

        return out.toDataURL('image/png');
    }

    function downloadQRImage() {
        if (!isStudioPro()) {
            showToast('QR download is locked until this keepsake has an active plan. Renew or unlock it first.', true);
            return;
        }
        const qrEl = getQrSourceElement();
        if (!qrEl) {
            showToast('QR code is not ready yet.', true);
            return;
        }

        const triggerDownload = (dataUrl) => {
            const link = document.createElement('a');
            const safeName = (state.coupleNames || state.groupName || 'LoveReel')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');
            link.download = `${safeName || 'loverel'}-${isGroupMode() ? 'squad-pass' : (isFriendMode() ? 'friendship-pass' : 'keepsake-pass')}.png`;
            link.href = dataUrl;
            link.click();
            showToast(isGroupMode()
                ? 'Full Squad QR Pass downloaded!'
                : (isFriendMode() ? 'Full Friendship QR Pass downloaded!' : 'Full QR Keepsake Pass downloaded!'));
        };

        if (qrEl.tagName === 'IMG' && !qrEl.complete) {
            qrEl.addEventListener('load', () => {
                triggerDownload(drawFullKeepsakeCardToDataUrl(qrEl));
            }, { once: true });
            return;
        }

        triggerDownload(drawFullKeepsakeCardToDataUrl(qrEl));
    }

    document.getElementById('downloadQrBtn')?.addEventListener('click', downloadQRImage);

