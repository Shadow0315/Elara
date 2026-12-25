    function splitCoupleNames(raw) {
        const text = String(raw || '').trim();
        if (!text) return ['', ''];
        const parts = text.split(/\s*(?:&|\+|♥|\band\b)\s*/i).map((s) => s.trim()).filter(Boolean);
        if (parts.length >= 2) return [parts[0], parts.slice(1).join(' ')];
        return [parts[0] || '', ''];
    }

    function composeCoupleNames() {
        const first = (partnerOneInput?.value || '').trim();
        const second = (partnerTwoInput?.value || '').trim();
        if (first && second) return `${first} & ${second}`;
        return first || second || '';
    }

    function updateCouplePreview() {
        if (!couplePreviewChip) return;
        if (isGroupMode()) {
            couplePreviewChip.textContent = String(state.groupName || '').trim() || 'Your squad';
            return;
        }
        couplePreviewChip.textContent = composeCoupleNames() || 'Your names';
    }

    function cleanWfWord(val, fallback) {
        const cleaned = String(val || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9);
        return cleaned || fallback || '';
    }

    function getThreeWfWords() {
        const current = Array.isArray(state?.wordFinderWords) ? state.wordFinderWords : [];
        return [
            cleanWfWord(wfWordInputs[0]?.value ?? current[0], DEFAULT_WF_WORDS[0]),
            cleanWfWord(wfWordInputs[1]?.value ?? current[1], DEFAULT_WF_WORDS[1]),
            cleanWfWord(wfWordInputs[2]?.value ?? current[2], DEFAULT_WF_WORDS[2])
        ];
    }

    function syncWfInputsFromState() {
        const words = [0, 1, 2].map((i) =>
            cleanWfWord(state.wordFinderWords?.[i], DEFAULT_WF_WORDS[i])
        );
        state.wordFinderWords = words;
        wfWordInputs.forEach((inp, i) => {
            if (inp) inp.value = words[i];
        });
    }

    function pickRandomIdea(pool, avoidKey) {
        if (!Array.isArray(pool) || !pool.length) return null;
        const keyOf = (item) => (typeof item === 'string' ? item : JSON.stringify(item));
        const candidates = pool.length > 1 ? pool.filter((item) => keyOf(item) !== keyOf(avoidKey)) : pool;
        const list = candidates.length ? candidates : pool;
        return list[Math.floor(Math.random() * list.length)];
    }

    function pickDistinctIdeas(pool, count) {
        const copy = [...(pool || [])];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        const out = [];
        for (let i = 0; i < count; i++) {
            if (copy.length) out.push(copy[i % copy.length]);
        }
        return out;
    }

    wfWordInputs.forEach((inp, idx) => {
        inp?.addEventListener('input', (e) => {
            const cleaned = String(e.target.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9);
            e.target.value = cleaned;
            state.wordFinderWords = [0, 1, 2].map((i) =>
                i === idx
                    ? cleaned
                    : String(wfWordInputs[i]?.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9)
            );
            e.target.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40');
            if (wfWordInputs.every((el) => !getWfWordIssue(cleanWfWord(el?.value, '')))) {
                wfWordsError?.classList.add('hidden');
            }
            syncAll();
        });
    });

    function stripEmailFromLeafNode(el) {
        if (!el || el.children.length > 0) return;
        const raw = (el.textContent || '').trim();
        if (!EMAIL_PATTERN.test(raw)) return;
        const cleaned = raw
            .replace(/[•|·\-–—]\s*[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '')
            .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\s*[•|·\-–—]?/gi, '')
            .trim();
        if (cleaned) {
            el.textContent = cleaned;
        } else {
            el.remove();
        }
    }

    (function cleanHeaderDisplay() {
        const header = document.querySelector('header');
        if (!header) return;
        const cleanNow = () => {
            header.querySelectorAll('[data-user-email], .user-email, .account-email, .header-email').forEach((n) => n.remove());
            header.querySelectorAll('span, div, a, p, button').forEach(stripEmailFromLeafNode);
        };
        cleanNow();
        new MutationObserver(cleanNow).observe(header, { childList: true, subtree: true, characterData: true });
    })();

    const ZODIAC_MAP = {
        aries: { name: 'Aries', icon: '♈' },
        taurus: { name: 'Taurus', icon: '♉' },
        gemini: { name: 'Gemini', icon: '♊' },
        cancer: { name: 'Cancer', icon: '♋' },
        leo: { name: 'Leo', icon: '♌' },
        virgo: { name: 'Virgo', icon: '♍' },
        libra: { name: 'Libra', icon: '♎' },
        scorpio: { name: 'Scorpio', icon: '♏' },
        sagittarius: { name: 'Sagittarius', icon: '♐' },
        capricorn: { name: 'Capricorn', icon: '♑' },
        aquarius: { name: 'Aquarius', icon: '♒' },
        pisces: { name: 'Pisces', icon: '♓' }
    };

    function getZodiacSignFromDate(dateObj) {
        const m = dateObj.getMonth() + 1;
        const d = dateObj.getDate();
        if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return ZODIAC_MAP.aquarius;
        if ((m === 2 && d >= 19) || (m === 3 && d <= 20)) return ZODIAC_MAP.pisces;
        if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return ZODIAC_MAP.aries;
        if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return ZODIAC_MAP.taurus;
        if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return ZODIAC_MAP.gemini;
        if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return ZODIAC_MAP.cancer;
        if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return ZODIAC_MAP.leo;
        if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return ZODIAC_MAP.virgo;
        if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return ZODIAC_MAP.libra;
        if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return ZODIAC_MAP.scorpio;
        if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return ZODIAC_MAP.sagittarius;
        return ZODIAC_MAP.capricorn;
    }

    function getActiveZodiac(dateObj) {
        return getZodiacSignFromDate(dateObj);
    }

    function extractYouTubeId(url) {
        if (!url) return '';
        const trimmed = url.trim();
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.+&v=)([a-zA-Z0-9_-]{11})/,
            /youtu\.be\/([a-zA-Z0-9_-]{11})/,
            /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
            /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
            /music\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/
        ];
        for (const re of patterns) {
            const match = trimmed.match(re);
            if (match && match[1]) return match[1];
        }
        return '';
    }

    function getPresetSVG(presetKey, index = 0) {
        const map = {
            c1: ['#1e1b4b', '#4c1d95', '#f472b6', formatMemoryChapterNumber(index), '✨'],
            c2: ['#3b0764', '#831843', '#fbbf24', formatMemoryChapterNumber(index), '☕'],
            c3: ['#064e3b', '#115e59', '#34d399', formatMemoryChapterNumber(index), '💖'],
            c4: ['#1e293b', '#334155', '#fb7185', formatMemoryChapterNumber(index), '🌹']
        };
        const [bg1, bg2, accent, titleText, emoji] = map[presetKey] || map.c1;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1100" viewBox="0 0 900 1100">
            <defs>
                <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="${bg1}"/>
                    <stop offset="100%" stop-color="${bg2}"/>
                </linearGradient>
                <radialGradient id="glow" cx="50%" cy="45%" r="45%">
                    <stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/>
                    <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <rect width="900" height="1100" fill="url(#g)"/>
            <circle cx="450" cy="480" r="360" fill="url(#glow)"/>
            <circle cx="450" cy="480" r="185" fill="none" stroke="${accent}" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="10 10"/>
            <text x="450" y="500" font-size="135" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
            <text x="450" y="685" font-family="sans-serif" font-size="26" font-weight="700" fill="#ffffff" fill-opacity="0.72" text-anchor="middle" letter-spacing="6">${titleText.toUpperCase()}</text>
        </svg>`;
        return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
    }

    function escapeHTML(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // null/undefined = auto-fit whole photo inside the 4:3 frame; {z,x,y} = manual fill (cover + pan/zoom).
    function normalizeMemoryAdjust(value) {
        if (!value) return null;
        let rawZ;
        let rawX;
        let rawY;
        if (Array.isArray(value)) {
            [rawZ, rawX, rawY] = value;
        } else if (typeof value === 'object') {
            rawZ = value.z;
            rawX = value.x;
            rawY = value.y;
        } else {
            return null;
        }
        const z = Number(rawZ);
        if (!Number.isFinite(z) || z < 1) return null;
        const x = Number(rawX);
        const y = Number(rawY);
        return {
            z: Math.min(4, z),
            x: Math.max(-2, Math.min(2, Number.isFinite(x) ? x : 0)),
            y: Math.max(-2, Math.min(2, Number.isFinite(y) ? y : 0))
        };
    }

    const MEM_FRAME_ASPECT = 4 / 3;

    function getMemoryAdjustBounds(ar, zoom) {
        const safeAr = Number.isFinite(ar) && ar > 0 ? ar : MEM_FRAME_ASPECT;
        const z = Math.max(1, Number(zoom) || 1);
        const coverW = Math.max(1, safeAr / MEM_FRAME_ASPECT);
        const coverH = Math.max(1, MEM_FRAME_ASPECT / safeAr);
        return {
            xMax: Math.max(0, (coverW * z - 1) / 2),
            yMax: Math.max(0, (coverH * z - 1) / 2)
        };
    }

    function clampMemoryAdjust(adjust, ar) {
        const z = Math.max(1, Math.min(3, Number(adjust && adjust.z) || 1));
        const { xMax, yMax } = getMemoryAdjustBounds(ar, z);
        const x = Number(adjust && adjust.x);
        const y = Number(adjust && adjust.y);
        return {
            z,
            x: Math.max(-xMax, Math.min(xMax, Number.isFinite(x) ? x : 0)),
            y: Math.max(-yMax, Math.min(yMax, Number.isFinite(y) ? y : 0))
        };
    }

    function memoryAdjustTransformStyle(adjust) {
        const x = (adjust.x * 100).toFixed(3);
        const y = (adjust.y * 100).toFixed(3);
        return `transform:translate(${x}%, ${y}%) scale(${adjust.z.toFixed(3)})`;
    }

    function getAutoEnhanceAdjustments(img) {
        const defaults = { brightness: 1.04, contrast: 1.07, saturation: 1.09 };
        try {
            const size = 48;
            const sample = document.createElement('canvas');
            sample.width = size;
            sample.height = size;
            const sctx = sample.getContext('2d', { willReadFrequently: true });
            if (!sctx) return defaults;
            sctx.drawImage(img, 0, 0, size, size);
            const data = sctx.getImageData(0, 0, size, size).data;
            let sumLum = 0;
            let sumLumSq = 0;
            let sumSat = 0;
            let count = 0;
            for (let i = 0; i + 3 < data.length; i += 4) {
                const r = data[i] / 255;
                const g = data[i + 1] / 255;
                const b = data[i + 2] / 255;
                const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                sumLum += lum;
                sumLumSq += lum * lum;
                const max = Math.max(r, g, b);
                const min = Math.min(r, g, b);
                sumSat += max > 0 ? (max - min) / max : 0;
                count += 1;
            }
            if (!count) return defaults;
            const mean = sumLum / count;
            const stdDev = Math.sqrt(Math.max(0, sumLumSq / count - mean * mean));
            const avgSat = sumSat / count;
            const contrast = Math.min(1.14, Math.max(1.04, 1.06 + (0.24 - Math.min(stdDev, 0.24)) * 0.22));
            const targetMean = mean + (0.5 - mean) * 0.18;
            const rawBrightness = ((targetMean - 0.5) / contrast + 0.5) / Math.max(0.08, mean);
            const brightness = Math.min(1.22, Math.max(0.92, rawBrightness));
            const saturation = Math.min(1.15, Math.max(1.05, 1.09 + (0.4 - Math.min(avgSat, 0.4)) * 0.12));
            return {
                brightness: Number(brightness.toFixed(3)),
                contrast: Number(contrast.toFixed(3)),
                saturation: Number(saturation.toFixed(3))
            };
        } catch {
            return defaults;
        }
    }

    function compressImage(file, maxDimension = 900, quality = 0.82, maxDataUrlLength = 220000) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onerror = () => resolve('');
            reader.onload = (ev) => {
                const img = new Image();
                img.onerror = () => resolve('');
                img.onload = () => {
                    const adjustments = getAutoEnhanceAdjustments(img);
                    let scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
                    let dataUrl = '';

                    const render = (renderScale) => {
                        const canvas = document.createElement('canvas');
                        canvas.width = Math.max(1, Math.round(img.width * renderScale));
                        canvas.height = Math.max(1, Math.round(img.height * renderScale));
                        const ctx = canvas.getContext('2d');
                        if (!ctx) return null;
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        try {
                            ctx.filter = `brightness(${adjustments.brightness}) contrast(${adjustments.contrast}) saturate(${adjustments.saturation})`;
                        } catch {}
                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                        try { ctx.filter = 'none'; } catch {}
                        let q = quality;
                        let out = canvas.toDataURL('image/jpeg', q);
                        while (out.length > maxDataUrlLength && q > 0.48) {
                            q = Math.max(0.48, q - 0.07);
                            out = canvas.toDataURL('image/jpeg', q);
                        }
                        return out;
                    };

                    for (let attempt = 0; attempt < 3; attempt++) {
                        dataUrl = render(scale) || '';
                        if (!dataUrl || dataUrl.length <= maxDataUrlLength) break;
                        scale *= 0.75;
                    }
                    resolve(dataUrl);
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }
