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
        if (!isStudioPro() || !hasStudioTermsConsent()) return;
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
        if (!isStudioPro() || !hasStudioTermsConsent()) return;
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

    function drawFullKeepsakeCardToDataUrl(qrSourceEl, overrides = {}) {
        const w = 640;
        const h = 960;
        const dpr = 2;
        const ov = overrides && typeof overrides === 'object' ? overrides : {};
        const mode = ov.mode === 'group' || ov.mode === 'friend' || ov.mode === 'couple'
            ? ov.mode
            : (isGroupMode() ? 'group' : (isFriendMode() ? 'friend' : 'couple'));
        const group = mode === 'group';
        const friend = mode === 'friend';
        const out = document.createElement('canvas');
        out.width = w * dpr;
        out.height = h * dpr;
        const ctx = out.getContext('2d');
        ctx.scale(dpr, dpr);
        const defaultQuote = group
            ? '“Different personalities, same frequency — that is what makes this group special.”'
            : (friend
                ? '“Some people feel like sunshine — thank you for being that person for me.”'
                : '“In every season and every quiet moment, love is choosing each other again.”');
        const quoteText = String(ov.quote || '').trim() || defaultQuote;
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

        const coupleTitle = (String(ov.title || '').trim() || (group
            ? (state.groupName || state.coupleNames || 'Our Squad Story')
            : (state.coupleNames || (friend ? `${DEFAULT_FRIEND_ONE} & ${DEFAULT_FRIEND_TWO}` : `${DEFAULT_PARTNER_ONE} & ${DEFAULT_PARTNER_TWO}`)))).trim();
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

    function downloadQRImage(options = {}) {
        const fromPaidPass = Boolean(options && options.fromPaidPass);
        if (!isStudioPro()) {
            showToast('QR download is locked until this keepsake has an active plan. Renew or unlock it first.', true);
            return;
        }
        if (!hasStudioTermsConsent()) {
            showToast('Please accept the Terms of Use before downloading your QR pass.', true);
            openShareTermsModal();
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
            if (!fromPaidPass) {
                showToast(isGroupMode()
                    ? 'Full Squad QR Pass downloaded!'
                    : (isFriendMode() ? 'Full Friendship QR Pass downloaded!' : 'Full QR Keepsake Pass downloaded!'));
                return;
            }
            setTimeout(() => {
                if (typeof closePaidPassModalAndReset === 'function') {
                    closePaidPassModalAndReset('download').catch(() => {});
                }
            }, 140);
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
    document.getElementById('paidPassDownloadBtn')?.addEventListener('click', () => downloadQRImage({ fromPaidPass: true }));
    document.getElementById('paidPassShareBtn')?.addEventListener('click', () => openShareModal());

    /* ---------- Share QR & link to social apps / device share sheet ---------- */

    function escapeShareHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[ch]));
    }

    function buildKeepsakeShareUrl(id) {
        const clean = String(id || '').trim();
        if (!isValidShareId(clean)) return '';
        const target = new URL('../rewind.html', window.location.href);
        return `${target.origin}${target.pathname}?qr=1&id=${encodeURIComponent(clean)}`;
    }

    let shareTarget = null;

    function getActivePassInfo() {
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const mode = group ? 'group' : (friend ? 'friend' : 'couple');
        const title = String(group
            ? (state.groupName || state.coupleNames || 'Our Squad Story')
            : (state.coupleNames || (friend ? 'Our Friendship Story' : 'Our Love Story'))).trim() || 'LoveReel Keepsake';
        const quote = group
            ? '“Different personalities, same frequency — that is what makes this group special.”'
            : (friend
                ? '“Some people feel like sunshine — thank you for being that person for me.”'
                : '“In every season and every quiet moment, love is choosing each other again.”');
        return {
            id: activeShareId,
            mode,
            title,
            quote,
            link: buildKeepsakeShareUrl(activeShareId),
            getQrEl: () => getQrSourceElement()
        };
    }

    function buildShareMessage(target) {
        const label = target.mode === 'group'
            ? 'Our squad keepsake is ready!'
            : (target.mode === 'friend' ? 'Our friendship keepsake is ready!' : 'Our keepsake is ready!');
        return `${label} ${target.title ? `"${target.title}" ` : ''}♥ Open it here:`;
    }

    function safePassFilename(title, mode) {
        const base = String(title || 'loverel').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'loverel';
        const suffix = mode === 'group' ? 'squad-pass' : (mode === 'friend' ? 'friendship-pass' : 'keepsake-pass');
        return `${base}-${suffix}.png`;
    }

    function triggerPassDownload(dataUrl, filename, toastMsg) {
        const link = document.createElement('a');
        link.download = filename;
        link.href = dataUrl;
        link.click();
        if (toastMsg) showToast(toastMsg);
    }

    async function buildPassImageFile(target) {
        try {
            const qrEl = target && typeof target.getQrEl === 'function' ? target.getQrEl() : null;
            if (!qrEl) return null;
            const dataUrl = drawFullKeepsakeCardToDataUrl(qrEl, {
                mode: target.mode,
                title: target.title,
                quote: target.quote
            });
            const blob = await (await fetch(dataUrl)).blob();
            return new File([blob], safePassFilename(target.title, target.mode), { type: 'image/png' });
        } catch {
            return null;
        }
    }

    function updateShareModalLinks() {
        const target = shareTarget;
        const linkEl = document.getElementById('shareSocialLink');
        const fb = document.getElementById('shareToFacebook');
        const wa = document.getElementById('shareToWhatsApp');
        const tg = document.getElementById('shareToTelegram');
        const x = document.getElementById('shareToX');
        const nativeBtn = document.getElementById('shareNativeBtn');
        const nativeHint = document.getElementById('shareNativeHint');
        if (!target || !target.link) return;
        const text = buildShareMessage(target);
        if (linkEl) linkEl.textContent = target.link;
        if (fb) fb.setAttribute('href', `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(target.link)}`);
        if (wa) wa.setAttribute('href', `https://wa.me/?text=${encodeURIComponent(`${text} ${target.link}`)}`);
        if (tg) tg.setAttribute('href', `https://t.me/share/url?url=${encodeURIComponent(target.link)}&text=${encodeURIComponent(text)}`);
        if (x) x.setAttribute('href', `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(target.link)}`);
        const canNative = typeof navigator.share === 'function';
        if (nativeBtn) {
            nativeBtn.disabled = false;
            nativeBtn.textContent = canNative ? '↗ Share via device…' : '↗ Share / copy link';
        }
        if (nativeHint) {
            nativeHint.textContent = canNative
                ? "Send the QR pass image and link through your phone's or browser's share sheet."
                : 'Device sharing is not available in this browser — we will copy the link instead so you can paste it in any app.';
        }
    }

    function openShareModal(target) {
        if (!isStudioPro()) {
            showToast('QR and link sharing is locked until this keepsake has an active plan.', true);
            return;
        }
        if (!hasStudioTermsConsent()) {
            openShareTermsModal();
            return;
        }
        const resolved = target || getActivePassInfo();
        if (!resolved || !resolved.link) {
            showToast('Keepsake link is not ready yet.', true);
            return;
        }
        shareTarget = resolved;
        const modal = document.getElementById('shareSocialModal');
        if (!modal) return;
        if (modal.parentElement !== document.body) document.body.appendChild(modal);
        updateShareModalLinks();
        modal.classList.remove('hidden');
        const closeBtn = document.getElementById('shareSocialCloseBtn');
        if (closeBtn) {
            try { closeBtn.focus({ preventScroll: true }); } catch {}
        }
    }

    function closeShareModal() {
        const modal = document.getElementById('shareSocialModal');
        if (!modal || modal.classList.contains('hidden')) return;
        modal.classList.add('hidden');
        shareTarget = null;
    }

    async function shareViaDevice() {
        const target = shareTarget;
        if (!target || !target.link) return;
        const text = buildShareMessage(target);
        const shareData = { title: target.title || 'LoveReel Keepsake', text, url: target.link };
        const btn = document.getElementById('shareNativeBtn');
        if (btn) btn.disabled = true;
        try {
            if (typeof navigator.share === 'function') {
                let file = null;
                if (typeof navigator.canShare === 'function') {
                    file = await buildPassImageFile(target);
                }
                if (file && navigator.canShare({ files: [file] })) {
                    await navigator.share({ ...shareData, files: [file] });
                } else {
                    await navigator.share(shareData);
                }
                return;
            }
            const ok = await copyTextToClipboard(target.link);
            showToast(ok ? 'Link copied — paste it into Messenger, WhatsApp, or any app.' : 'Could not copy the link automatically — copy it from the box above.', !ok);
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            const ok = await copyTextToClipboard(target.link);
            showToast(ok ? 'Sharing was interrupted — the link is copied so you can paste it anywhere.' : 'Could not share automatically — copy the link from the box above.', !ok);
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    function handleMessengerShare() {
        const target = shareTarget;
        if (!target || !target.link) return;
        const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
        if (isMobile) {
            window.location.href = `fb-messenger://share/?link=${encodeURIComponent(target.link)}`;
            return;
        }
        copyTextToClipboard(target.link).then((ok) => {
            showToast(ok ? 'Link copied — Messenger is opening, paste the link into a chat.' : 'Messenger is opening — paste the copied link into a chat.', !ok);
        });
        window.open('https://www.messenger.com/', '_blank', 'noopener');
    }

    /* ---------- My paid QR passes (backup list in Step 07) ---------- */

    const paidPassEntries = new Map();
    let paidListRenderSeq = 0;

    function readLocalKeepsakePayload(id) {
        try {
            const raw = localStorage.getItem(`loverel_share_${id}`);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : null;
        } catch {
            return null;
        }
    }

    async function fetchPaidKeepsakePayload(id) {
        const local = readLocalKeepsakePayload(id);
        if (local) return local;
        const template = getShareEndpointTemplate();
        if (!isConfiguredEndpoint(template)) return null;
        try {
            const res = await fetch(buildEndpointUrl(template, id), { headers: { Accept: 'application/json' } });
            if (!res.ok) return null;
            const data = await res.json();
            return data && typeof data === 'object' ? data : null;
        } catch {
            return null;
        }
    }

    function describePaidPass(id, payload) {
        const ent = getKeepsakeEntitlement(studioSubscription, id);
        const mode = payload && payload.md === 'g' ? 'group' : (payload && payload.md === 'f' ? 'friend' : 'couple');
        const payloadTitle = payload ? String(payload.md === 'g' ? (payload.gn || payload.n || '') : (payload.n || '')).trim() : '';
        let title = payloadTitle;
        if (!title && id === activeShareId && typeof state !== 'undefined') {
            title = String(isGroupMode() ? (state.groupName || state.coupleNames || '') : (state.coupleNames || '')).trim();
        }
        if (!title) title = `Keepsake ${id}`;
        const quote = payload ? String(payload.q || '').trim() : '';
        let badge = 'Plan saved';
        let badgeClass = 'is-free';
        if (ent.lifetime) {
            badge = 'Lifetime · forever';
            badgeClass = 'is-lifetime';
        } else if (ent.active) {
            badge = `${ent.label || 'Active'} · until ${formatKeepsakeExpiryDate(ent.until)}`;
            badgeClass = 'is-active';
        } else if (ent.expired) {
            badge = `${ent.label || 'Plan'} · expired ${formatKeepsakeExpiryDate(ent.until)}`;
            badgeClass = 'is-expired';
        }
        return {
            id,
            mode,
            title,
            quote,
            badge,
            badgeClass,
            link: buildKeepsakeShareUrl(id),
            getQrEl: () => {
                const host = document.querySelector(`[data-paid-qr="${id}"]`);
                if (!host) return null;
                const canvas = host.querySelector('canvas');
                if (canvas && canvas.width > 0 && canvas.height > 0) return canvas;
                const img = host.querySelector('img');
                return img && img.src ? img : null;
            }
        };
    }

    function renderPaidPassQr(host, target) {
        if (!host || !target || typeof QRCode === 'undefined') return;
        const group = target.mode === 'group';
        const friend = target.mode === 'friend';
        host.innerHTML = '';
        try {
            new QRCode(host, {
                text: target.link,
                width: 128,
                height: 128,
                colorDark: group ? '#2a1145' : (friend ? '#4a2a12' : '#360d1c'),
                colorLight: group ? '#fdf7ff' : (friend ? '#fffaf0' : '#fbf4ec'),
                correctLevel: QRCode.CorrectLevel.M
            });
            const canvas = host.querySelector('canvas');
            const img = host.querySelector('img');
            if (canvas) {
                canvas.style.display = 'block';
                canvas.style.width = '128px';
                canvas.style.height = '128px';
            }
            if (img) img.style.display = 'none';
        } catch {}
    }

    async function renderPaidQrList() {
        const body = document.getElementById('paidQrListBody');
        if (!body) return;
        const seq = ++paidListRenderSeq;
        body.innerHTML = '<p class="share-paid-empty">Loading your paid keepsakes…</p>';
        await refreshStudioSubscription(true);
        const map = studioSubscription && studioSubscription.keepsakes && typeof studioSubscription.keepsakes === 'object'
            ? studioSubscription.keepsakes
            : {};
        const ids = Object.keys(map).filter((id) => isValidShareId(id));
        ids.sort((a, b) => {
            const ea = getKeepsakeEntitlement(studioSubscription, a);
            const eb = getKeepsakeEntitlement(studioSubscription, b);
            if (ea.lifetime !== eb.lifetime) return ea.lifetime ? -1 : 1;
            const ua = Number(ea.until || 0);
            const ub = Number(eb.until || 0);
            if (ua !== ub) return ub - ua;
            return a === activeShareId ? -1 : (b === activeShareId ? 1 : a.localeCompare(b));
        });
        if (seq !== paidListRenderSeq) return;
        if (!ids.length) {
            paidPassEntries.clear();
            body.innerHTML = '<p class="share-paid-empty">No paid keepsakes yet. Unlock a keepsake and its QR code &amp; link are saved here automatically.</p>';
            return;
        }
        const libReady = await loadQrCodeLib();
        if (seq !== paidListRenderSeq) return;
        const payloads = await Promise.all(ids.map((id) => fetchPaidKeepsakePayload(id).catch(() => null)));
        if (seq !== paidListRenderSeq) return;
        paidPassEntries.clear();
        const targets = ids.map((id, idx) => {
            const target = describePaidPass(id, payloads[idx]);
            paidPassEntries.set(id, target);
            return target;
        });
        body.innerHTML = targets.map((t) => `
            <article class="share-paid-item" data-paid-item="${escapeShareHtml(t.id)}">
                <div class="share-paid-qr" data-paid-qr="${escapeShareHtml(t.id)}"></div>
                <div class="share-paid-info">
                    <div class="share-paid-top">
                        <strong class="share-paid-title">${escapeShareHtml(t.title)}</strong>
                        <span class="share-paid-badge ${t.badgeClass}">${escapeShareHtml(t.badge)}</span>
                    </div>
                    <p class="share-paid-id">Keepsake ID · ${escapeShareHtml(t.id)}</p>
                    <input type="text" class="share-paid-link" data-paid-link="${escapeShareHtml(t.id)}" value="${escapeShareHtml(t.link)}" readonly aria-label="Share link for ${escapeShareHtml(t.title)}" spellcheck="false">
                    <div class="share-paid-actions">
                        <button type="button" class="share-paid-btn" data-paid-download="${escapeShareHtml(t.id)}">⬇ Download QR</button>
                        <button type="button" class="share-paid-btn" data-paid-copy="${escapeShareHtml(t.id)}">Copy link</button>
                        <button type="button" class="share-paid-btn" data-paid-open="${escapeShareHtml(t.id)}">Open ↗</button>
                        <button type="button" class="share-paid-btn share-paid-btn--share" data-paid-share="${escapeShareHtml(t.id)}">↗ Share</button>
                    </div>
                </div>
            </article>
        `).join('');
        if (libReady && typeof QRCode !== 'undefined') {
            targets.forEach((t) => renderPaidPassQr(body.querySelector(`[data-paid-qr="${t.id}"]`), t));
        } else {
            body.querySelectorAll('.share-paid-qr').forEach((host) => {
                host.innerHTML = '<span class="share-paid-qr-fallback">QR offline</span>';
            });
        }
    }

    function openPaidQrModal() {
        if (!currentUser || isGuestQrView) return;
        const modal = document.getElementById('paidQrModal');
        if (!modal) return;
        if (modal.parentElement !== document.body) document.body.appendChild(modal);
        modal.classList.remove('hidden');
        renderPaidQrList();
        const closeBtn = document.getElementById('paidQrCloseBtn');
        if (closeBtn) {
            try { closeBtn.focus({ preventScroll: true }); } catch {}
        }
    }

    function closePaidQrModal() {
        const modal = document.getElementById('paidQrModal');
        if (!modal || modal.classList.contains('hidden')) return;
        modal.classList.add('hidden');
    }

    document.getElementById('shareOpenBtn')?.addEventListener('click', () => openShareModal());
    document.getElementById('shareSocialCloseBtn')?.addEventListener('click', closeShareModal);
    document.querySelectorAll('[data-share-social-close]').forEach((el) => {
        el.addEventListener('click', closeShareModal);
    });
    document.getElementById('shareNativeBtn')?.addEventListener('click', shareViaDevice);
    document.getElementById('shareToMessenger')?.addEventListener('click', handleMessengerShare);
    document.getElementById('shareCopyLinkBtn')?.addEventListener('click', async () => {
        const target = shareTarget;
        if (!target) return;
        const ok = await copyTextToClipboard(target.link);
        showToast(ok ? 'Keepsake link copied!' : 'Could not copy automatically — select the link and copy it.', !ok);
    });
    document.getElementById('shareDownloadQrBtn')?.addEventListener('click', () => {
        const target = shareTarget;
        if (!target) return;
        const qrEl = typeof target.getQrEl === 'function' ? target.getQrEl() : null;
        if (!qrEl) {
            showToast('QR code is not ready yet.', true);
            return;
        }
        triggerPassDownload(
            drawFullKeepsakeCardToDataUrl(qrEl, { mode: target.mode, title: target.title, quote: target.quote }),
            safePassFilename(target.title, target.mode),
            'QR pass downloaded!'
        );
    });

    document.getElementById('paidQrListBtn')?.addEventListener('click', openPaidQrModal);
    document.getElementById('paidQrCloseBtn')?.addEventListener('click', closePaidQrModal);
    document.getElementById('paidQrDoneBtn')?.addEventListener('click', closePaidQrModal);
    document.querySelectorAll('[data-paid-qr-close]').forEach((el) => {
        el.addEventListener('click', closePaidQrModal);
    });
    document.getElementById('paidQrRefreshBtn')?.addEventListener('click', () => { renderPaidQrList(); });
    document.getElementById('paidQrListBody')?.addEventListener('click', async (event) => {
        const btn = event.target && event.target.closest
            ? event.target.closest('button[data-paid-download], button[data-paid-copy], button[data-paid-open], button[data-paid-share]')
            : null;
        if (!btn) return;
        const downloadId = btn.getAttribute('data-paid-download') || '';
        const copyId = btn.getAttribute('data-paid-copy') || '';
        const openId = btn.getAttribute('data-paid-open') || '';
        const shareId = btn.getAttribute('data-paid-share') || '';
        const id = downloadId || copyId || openId || shareId;
        const target = paidPassEntries.get(id);
        if (!target) return;
        if (downloadId) {
            const qrEl = target.getQrEl();
            if (!qrEl) {
                showToast('QR code is not ready yet. Tap “Refresh list” and try again.', true);
                return;
            }
            triggerPassDownload(
                drawFullKeepsakeCardToDataUrl(qrEl, { mode: target.mode, title: target.title, quote: target.quote }),
                safePassFilename(target.title, target.mode),
                'QR pass downloaded!'
            );
            return;
        }
        if (copyId) {
            const ok = await copyTextToClipboard(target.link);
            showToast(ok ? 'Keepsake link copied!' : 'Could not copy automatically — select the link and copy it.', !ok);
            return;
        }
        if (openId) {
            window.open(target.link, '_blank', 'noopener');
            return;
        }
        if (shareId) {
            closePaidQrModal();
            openShareModal(target);
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const social = document.getElementById('shareSocialModal');
        if (social && !social.classList.contains('hidden')) {
            e.preventDefault();
            closeShareModal();
            return;
        }
        const paid = document.getElementById('paidQrModal');
        if (paid && !paid.classList.contains('hidden')) {
            e.preventDefault();
            closePaidQrModal();
            return;
        }
        const paidPass = document.getElementById('paidPassModal');
        if (paidPass && !paidPass.classList.contains('hidden')) {
            e.preventDefault();
            if (typeof closePaidPassModalAndReset === 'function') {
                closePaidPassModalAndReset('close').catch(() => {});
            }
        }
    });

