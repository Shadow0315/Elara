document.addEventListener('DOMContentLoaded', () => {
    const MAX_MEMORIES = 5;
    const MAX_QUOTES = 12;
    const MAX_CUPID_PAIRS = 6;
    const DEFAULT_WF_WORDS = ['HAPPY', 'MONTHSARY', 'BABY'];
    const DEFAULT_PARTNER_ONE = 'Alex';
    const DEFAULT_PARTNER_TWO = 'Sam';
    const SESSION_KEY = 'loverel_current_session_v1';
    const ACCOUNTS_KEY = 'loverel_accounts_registry_v1';
    const ACCOUNT_DATA_PREFIX = 'loverel_user_data_v1_';
    const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
    const MAX_QR_URL_LENGTH = 360;

    const stepPanels = Array.from(document.querySelectorAll('.wizard-step'));
    const TOTAL_STEPS = stepPanels.length;
    let currentStep = 0;
    let isTransitioningStep = false;
    let isInCenteredWholeModal = false;
    let isGuestQrView = false;
    let quotaToastShown = false;
    let activeShareId = '';

    const authGateScreen = document.getElementById('authGateScreen');
    const mainAppWorkspace = document.getElementById('mainAppWorkspace');
    const modeLoginTabBtn = document.getElementById('modeLoginTabBtn');
    const modeRegisterTabBtn = document.getElementById('modeRegisterTabBtn');
    const authSubtitleText = document.getElementById('authSubtitleText');
    const authForm = document.getElementById('authForm');
    const authUsernameInput = document.getElementById('authUsernameInput');
    const authPasswordInput = document.getElementById('authPasswordInput');
    const authErrorText = document.getElementById('authErrorText');
    const authSubmitBtn = document.getElementById('authSubmitBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    const stepCounterBadge = document.getElementById('stepCounterBadge');
    const wizardProgressFill = document.getElementById('wizardProgressFill');
    const wizardBackBtn = document.getElementById('wizardBackBtn');
    const wizardNextBtn = document.getElementById('wizardNextBtn');

    const startDateInput = document.getElementById('startDateInput');
    const zodiacSelect = document.getElementById('zodiacSelect');
    const partnerOneInput = document.getElementById('partnerOneInput');
    const partnerTwoInput = document.getElementById('partnerTwoInput');
    const couplePreviewChip = document.getElementById('couplePreviewChip');
    const introQuoteInput = document.getElementById('introQuoteInput');
    const slideshowQuotesEditorList = document.getElementById('slideshowQuotesEditorList');
    const totalQuotesBadge = document.getElementById('totalQuotesBadge');
    const songTitleInput = document.getElementById('songTitleInput');
    const artistNameInput = document.getElementById('artistNameInput');
    const youtubeMusicInput = document.getElementById('youtubeMusicInput');
    const openYouTubeTabBtn = document.getElementById('openYouTubeTabBtn');
    const youtubeStatusText = document.getElementById('youtubeStatusText');
    const cupidSingleQuestionEditor = document.getElementById('cupidSingleQuestionEditor');
    const prevCupidQuestionBtn = document.getElementById('prevCupidQuestionBtn');
    const nextCupidQuestionBtn = document.getElementById('nextCupidQuestionBtn');
    const totalCupidPairsBadge = document.getElementById('totalCupidPairsBadge');
    const loveNoteInput = document.getElementById('loveNoteInput');
    const charCounter = document.getElementById('charCounter');
    const wfWordInputs = [
        document.getElementById('wfWord1'),
        document.getElementById('wfWord2'),
        document.getElementById('wfWord3')
    ];
    const showZodiacToggle = document.getElementById('showZodiacToggle');
    const enableKenBurnsToggle = document.getElementById('enableKenBurnsToggle');
    const detectedZodiacEmoji = document.getElementById('detectedZodiacEmoji');
    const detectedZodiacName = document.getElementById('detectedZodiacName');
    const memorySlidesEditorList = document.getElementById('memorySlidesEditorList');
    const totalChaptersBadge = document.getElementById('totalChaptersBadge');

    const inlineStageSlot = document.getElementById('inlineStageSlot');
    const wholeScreenCenterModal = document.getElementById('wholeScreenCenterModal');
    const wholeScreenCardBox = document.getElementById('wholeScreenCardBox');
    const wholeScreenStageSlot = document.getElementById('wholeScreenStageSlot');
    const wholeScreenModalBody = document.getElementById('wholeScreenModalBody');
    const closeWholeScreenModalBtn = document.getElementById('closeWholeScreenModalBtn');
    const livePreviewScrollFrame = document.getElementById('livePreviewScrollFrame');
    const previewStageInner = document.getElementById('previewStageInner');
    const playableRewindIframe = document.getElementById('playableRewindIframe');
    const replayPreviewBtn = document.getElementById('replayPreviewBtn');

    const publishShareBtn = document.getElementById('publishShareBtn');
    const qrPassTitle = document.getElementById('qrPassTitle');
    const qrPassYear = document.getElementById('qrPassYear');
    const qrPassSubtitle = document.getElementById('qrPassSubtitle');
    const qrPassQuote = document.getElementById('qrPassQuote');
    const keepsakeQrCodeEl = document.getElementById('keepsakeQrCode');

    const introOverlay = document.getElementById('introOverlay');
    const introSlides = Array.from(document.querySelectorAll('.intro-slide'));
    const introDots = Array.from(document.querySelectorAll('.intro-dot'));
    const introStartBtn = document.getElementById('introStartBtn');
    const introSkipBtn = document.getElementById('introSkipBtn');
    const introPrevBtn = document.getElementById('introPrevBtn');
    const introNextBtn = document.getElementById('introNextBtn');

    let authMode = 'login';
    let currentUser = '';
    let qrRenderSeq = 0;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const INTRO_FADE_MS = prefersReducedMotion ? 0 : 240;
    let introActive = false;
    let introIndex = 0;
    let introFadeTimer = null;
    let introCloseTimer = null;

    function updateIntroDots(idx) {
        introDots.forEach((dot, i) => {
            dot.classList.toggle('is-active', i === idx);
            dot.classList.toggle('is-done', i < idx);
            dot.classList.remove('is-timed');
        });
    }

    function updateIntroNav() {
        if (introPrevBtn) introPrevBtn.disabled = introIndex <= 0;
        if (introNextBtn) introNextBtn.disabled = introIndex >= introSlides.length - 1;
    }

    function goToIntroSlide(nextIdx) {
        if (!introActive || nextIdx < 0 || nextIdx >= introSlides.length) return;
        if (nextIdx === introIndex) return;
        clearTimeout(introFadeTimer);
        introSlides.forEach((slide) => slide.classList.remove('is-active'));
        introIndex = nextIdx;
        updateIntroDots(introIndex);
        updateIntroNav();
        if (prefersReducedMotion) {
            introSlides[introIndex]?.classList.add('is-active');
            return;
        }
        introFadeTimer = setTimeout(() => {
            if (!introActive) return;
            introSlides[introIndex]?.classList.add('is-active');
        }, INTRO_FADE_MS);
    }

    function openIntro() {
        if (!introOverlay || !introSlides.length) return;
        clearTimeout(introFadeTimer);
        clearTimeout(introCloseTimer);
        introActive = true;
        introIndex = 0;
        introOverlay.classList.remove('hidden', 'is-leaving');
        introSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === 0));
        updateIntroDots(0);
        updateIntroNav();
    }

    function finishIntro(instant = false) {
        if (!introOverlay) return;
        introActive = false;
        clearTimeout(introFadeTimer);
        clearTimeout(introCloseTimer);
        const hideNow = () => {
            introOverlay.classList.add('hidden');
            introOverlay.classList.remove('is-leaving');
            introSlides.forEach((slide) => slide.classList.remove('is-active'));
        };
        if (instant || prefersReducedMotion) {
            hideNow();
            return;
        }
        introOverlay.classList.add('is-leaving');
        introCloseTimer = setTimeout(hideNow, 420);
    }

    introStartBtn?.addEventListener('click', () => {
        finishIntro();
        showToast('Welcome to your studio — let’s create your keepsake!');
    });
    introSkipBtn?.addEventListener('click', () => finishIntro());
    introPrevBtn?.addEventListener('click', () => goToIntroSlide(introIndex - 1));
    introNextBtn?.addEventListener('click', () => goToIntroSlide(introIndex + 1));
    introDots.forEach((dot, i) => {
        dot.addEventListener('click', () => goToIntroSlide(i));
    });
    document.addEventListener('keydown', (e) => {
        if (!introActive) return;
        if (e.key === 'Escape') finishIntro();
        else if (e.key === 'ArrowRight') goToIntroSlide(introIndex + 1);
        else if (e.key === 'ArrowLeft') goToIntroSlide(introIndex - 1);
    });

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
        couplePreviewChip.textContent = composeCoupleNames() || 'Your names';
    }

    function getShareEndpointTemplate() {
        if (typeof window.__LOVEREL_SHARE_ENDPOINT__ === 'string' && window.__LOVEREL_SHARE_ENDPOINT__.trim()) {
            return window.__LOVEREL_SHARE_ENDPOINT__.trim();
        }
        const meta = document.querySelector('meta[name="loverel-share-endpoint"]');
        return meta?.getAttribute('content')?.trim() || '';
    }

    function isConfiguredEndpoint(template) {
        return Boolean(template) && !template.includes('YOUR-ENDPOINT') && !template.includes('YOUR-WORKER');
    }

    function isValidShareId(id) {
        return /^[a-zA-Z0-9_-]{4,40}$/.test(String(id || '').trim());
    }

    function buildEndpointUrl(template, shareId) {
        const cleanId = encodeURIComponent(shareId);
        if (template.includes('{id}')) return template.replace('{id}', cleanId);
        return `${template.replace(/\/+$/, '')}/${cleanId}`;
    }

    async function hashPassword(password) {
        if (!window.crypto?.subtle) return password;
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }

    function cleanWfWord(val, fallback) {
        const cleaned = String(val || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9);
        return cleaned || fallback;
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

    wfWordInputs.forEach((inp, idx) => {
        inp?.addEventListener('input', (e) => {
            const cleaned = String(e.target.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9);
            e.target.value = cleaned;
            state.wordFinderWords = [0, 1, 2].map((i) =>
                i === idx
                    ? cleaned
                    : String(wfWordInputs[i]?.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9)
            );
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
            c1: ['#1e1b4b', '#4c1d95', '#f472b6', `Chapter ${index + 1}`, '✨'],
            c2: ['#3b0764', '#831843', '#fbbf24', `Chapter ${index + 1}`, '☕'],
            c3: ['#064e3b', '#115e59', '#34d399', `Chapter ${index + 1}`, '💖'],
            c4: ['#1e293b', '#334155', '#fb7185', `Chapter ${index + 1}`, '🌹']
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

    const now = new Date();
    const defaultStart = new Date(now.getFullYear(), now.getMonth() - 7, 14);
    const defaultStartStr = `${defaultStart.getFullYear()}-${String(defaultStart.getMonth() + 1).padStart(2, '0')}-${String(defaultStart.getDate()).padStart(2, '0')}`;

    function createDefaultState() {
        return {
            theme: 'spotify',
            enableKenBurns: true,
            coupleNames: `${DEFAULT_PARTNER_ONE} & ${DEFAULT_PARTNER_TWO}`,
            introQuote: 'In a sea of millions, my favorite place to be is right next to you.',
            slideshowQuotes: [
                { id: 'q-1', date: 'JUNE 18, 2018', quote: 'Some encounters change our lives forever...' },
                { id: 'q-2', date: 'EVERY MONTH SINCE', quote: 'Every season feels brighter with you by my side.' },
                { id: 'q-3', date: 'TODAY & ALWAYS', quote: 'Still my favorite chapter, still my favorite person.' }
            ],
            startDate: defaultStartStr,
            zodiacSign: 'auto',
            showZodiac: true,
            songTitle: '',
            artistName: '',
            youtubeUrl: '',
            videoSrc: '',
            cupidPairs: [
                { id: 'cp-1', question: 'Where did we have our first date?', answer: 'coffee shop' },
                { id: 'cp-2', question: 'What is my favorite nickname for you?', answer: 'love' },
                { id: 'cp-3', question: 'What do I always say at the end of the day?', answer: 'goodnight' }
            ],
            wordFinderWords: [...DEFAULT_WF_WORDS],
            loveNote: 'Happy Monthsary, my love! Every single day with you feels like my favorite song on repeat. Thank you for being my safe place, my best friend, and my greatest adventure. Choosing you, palagi.',
            memories: [
                {
                    id: 'mem-1',
                    dateLabel: 'Chapter 01 • Where It Started',
                    title: 'The Day Everything Changed',
                    caption: 'From our very first conversation, I knew there was something effortless and magical about being with you.',
                    preset: 'c1',
                    image: ''
                },
                {
                    id: 'mem-2',
                    dateLabel: 'Chapter 02 • Favorite Dates',
                    title: 'Late Night Laughs & Coffee Runs',
                    caption: 'Even the simplest errands and quiet evenings turn into my favorite memories whenever you are right beside me.',
                    preset: 'c2',
                    image: ''
                },
                {
                    id: 'mem-3',
                    dateLabel: 'Chapter 03 • Today & Always',
                    title: 'Still Falling Harder Every Month',
                    caption: 'Month after month, you remain my favorite notification, my biggest supporter, and my home.',
                    preset: 'c3',
                    image: ''
                }
            ]
        };
    }

    let state = createDefaultState();
    let activeCupidEditIdx = 0;
    let lastLoadedIframeUrl = '';
    let lastFetchedYtId = '';

    function resetEditorStateForAccountSwitch(nextState) {
        const fresh = createDefaultState();
        const merged = nextState
            ? {
                ...fresh,
                ...nextState,
                slideshowQuotes: Array.isArray(nextState.slideshowQuotes) && nextState.slideshowQuotes.length
                    ? nextState.slideshowQuotes
                    : fresh.slideshowQuotes,
                cupidPairs: Array.isArray(nextState.cupidPairs) && nextState.cupidPairs.length
                    ? nextState.cupidPairs
                    : fresh.cupidPairs,
                wordFinderWords: Array.isArray(nextState.wordFinderWords) && nextState.wordFinderWords.length
                    ? nextState.wordFinderWords
                    : fresh.wordFinderWords,
                memories: Array.isArray(nextState.memories) && nextState.memories.length
                    ? nextState.memories.slice(0, MAX_MEMORIES)
                    : fresh.memories
            }
            : fresh;

        if (merged.songTitle === 'Palagi' && merged.artistName === 'TJ Monterde' && !(merged.youtubeUrl || '').trim()) {
            merged.songTitle = '';
            merged.artistName = '';
        }

        Object.keys(state).forEach((key) => delete state[key]);
        Object.assign(state, merged);
        activeCupidEditIdx = 0;
        lastLoadedIframeUrl = '';
        lastFetchedYtId = '';
        quotaToastShown = false;
        if (keepsakeQrCodeEl) keepsakeQrCodeEl.innerHTML = '';
    }

    function getAccountsRegistry() {
        try {
            return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
        } catch {
            return {};
        }
    }

    function saveAccountsRegistry(reg) {
        try {
            localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(reg));
        } catch {}
    }

    function getUserDataKey(username) {
        return `${ACCOUNT_DATA_PREFIX}${username.trim().toLowerCase()}`;
    }

    function autoSaveUserData() {
        if (!currentUser || isGuestQrView) return;
        try {
            localStorage.setItem(getUserDataKey(currentUser), JSON.stringify({
                savedAt: new Date().toISOString(),
                shareId: activeShareId || '',
                state
            }));
            quotaToastShown = false;
        } catch {
            if (!quotaToastShown) {
                quotaToastShown = true;
                showToast('Storage full: photos may not persist after refresh.', true);
            }
        }
    }

    function loadUserDataOrDefault(username) {
        const raw = localStorage.getItem(getUserDataKey(username));
        if (!raw) {
            activeShareId = '';
            resetEditorStateForAccountSwitch(null);
            return false;
        }
        try {
            const parsed = JSON.parse(raw);
            activeShareId = parsed?.shareId || '';
            const saved = parsed?.state || parsed;
            resetEditorStateForAccountSwitch(saved);
            return true;
        } catch {
            activeShareId = '';
            resetEditorStateForAccountSwitch(null);
            return false;
        }
    }

    function setAuthMode(mode) {
        authMode = mode;
        authErrorText.classList.add('hidden');
        authErrorText.textContent = '';

        const isLogin = mode === 'login';
        modeLoginTabBtn.classList.toggle('auth-tab--active', isLogin);
        modeRegisterTabBtn.classList.toggle('auth-tab--active', !isLogin);
        modeLoginTabBtn.setAttribute('aria-selected', String(isLogin));
        modeRegisterTabBtn.setAttribute('aria-selected', String(!isLogin));

        authSubtitleText.textContent = isLogin
            ? 'Sign in to open your saved keepsake studio.'
            : 'Create an account and start from a ready-made template.';
        authSubmitBtn.textContent = isLogin ? 'Login & Open Studio' : 'Create Account & Start';
        authUsernameInput.placeholder = isLogin ? 'e.g., alexandsam' : 'Pick a username (e.g., alexandsam)';
        authPasswordInput.placeholder = isLogin ? 'Enter your password' : 'Create a password / passcode';
        authPasswordInput.autocomplete = isLogin ? 'current-password' : 'new-password';
    }

    modeLoginTabBtn.addEventListener('click', () => setAuthMode('login'));
    modeRegisterTabBtn.addEventListener('click', () => setAuthMode('register'));

    function enterWorkspaceForUser(username, isNewAccount = false, showIntro = true) {
        stopAllIframeMedia(true);
        closeCenteredWholeModal();
        isGuestQrView = false;
        currentUser = username;
        localStorage.setItem(SESSION_KEY, currentUser);

        loadUserDataOrDefault(currentUser);
        if (!isValidShareId(activeShareId)) {
            activeShareId = generateShareId();
        }
        autoSaveUserData();

        authGateScreen.classList.add('hidden');
        mainAppWorkspace.classList.remove('hidden');

        currentStep = 0;
        refreshInputsFromState();
        syncAll(true);
        renderStepView();

        if (showIntro) openIntro();
    }

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = authUsernameInput.value.trim();
        const password = authPasswordInput.value;
        const cleanKey = username.toLowerCase();

        if (!username || !password) {
            authErrorText.textContent = 'Please enter both username and password.';
            authErrorText.classList.remove('hidden');
            return;
        }

        const registry = getAccountsRegistry();
        const passwordHash = await hashPassword(password);

        if (authMode === 'register') {
            if (registry[cleanKey]) {
                authErrorText.textContent = 'That account already exists. Switch to Login instead.';
                authErrorText.classList.remove('hidden');
                return;
            }
            registry[cleanKey] = {
                username,
                passwordHash,
                createdAt: new Date().toISOString()
            };
            saveAccountsRegistry(registry);
            enterWorkspaceForUser(username, true);
            showToast(`Account created for ${username}!`);
        } else {
            const existing = registry[cleanKey];
            if (!existing) {
                authErrorText.textContent = 'Account not found. Click "Create Account" to register first.';
                authErrorText.classList.remove('hidden');
                return;
            }
            const matchesHash = existing.passwordHash && existing.passwordHash === passwordHash;
            const matchesLegacy = !existing.passwordHash && existing.password === password;
            if (!matchesHash && !matchesLegacy) {
                authErrorText.textContent = 'Incorrect password for this account.';
                authErrorText.classList.remove('hidden');
                return;
            }
            if (matchesLegacy) {
                registry[cleanKey] = { ...existing, passwordHash };
                delete registry[cleanKey].password;
                saveAccountsRegistry(registry);
            }
            enterWorkspaceForUser(existing.username || username, false);
            showToast(`Welcome back, ${existing.username || username}!`);
        }
    });

    logoutBtn.addEventListener('click', () => {
        const wasGuest = isGuestQrView;
        autoSaveUserData();
        clearTimeout(autoPublishTimer);
        autoPublishQueued = false;
        setAutoSaveStatus('idle', 'Auto-save is on');
        stopAllIframeMedia(true);
        closeCenteredWholeModal();
        finishIntro(true);
        resetEditorStateForAccountSwitch(null);
        activeShareId = '';
        isGuestQrView = false;
        currentUser = '';
        localStorage.removeItem(SESSION_KEY);
        mainAppWorkspace.classList.add('hidden');
        authGateScreen.classList.remove('hidden');
        authUsernameInput.value = '';
        authPasswordInput.value = '';
        setAuthMode('login');
        showToast(wasGuest ? 'Exited keepsake view.' : 'Saved & logged out.');
    });

    function refreshInputsFromState() {
        const [firstPartner, secondPartner] = splitCoupleNames(state.coupleNames);
        partnerOneInput.value = firstPartner;
        partnerTwoInput.value = secondPartner;
        updateCouplePreview();

        startDateInput.value = state.startDate || defaultStartStr;
        zodiacSelect.value = state.zodiacSign || 'auto';
        showZodiacToggle.checked = Boolean(state.showZodiac);
        introQuoteInput.value = state.introQuote || '';
        youtubeMusicInput.value = state.youtubeUrl || '';
        songTitleInput.value = state.songTitle || '';
        artistNameInput.value = state.artistName || '';
        loveNoteInput.value = state.loveNote || '';
        charCounter.textContent = `${(state.loveNote || '').length} / 260`;
        enableKenBurnsToggle.checked = Boolean(state.enableKenBurns);
        syncWfInputsFromState();

        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.theme === state.theme);
        });

        activeCupidEditIdx = 0;
        updateDetectedZodiacBadge();
        renderSlideshowQuotesEditor();
        renderCupidSingleEditor();
        renderMemoryEditorList();
    }

    function applySharedPayloadToState(payload) {
        const base = createDefaultState();
        if (!payload || typeof payload !== 'object') {
            resetEditorStateForAccountSwitch(null);
            return;
        }

        const src = payload.state && typeof payload.state === 'object' ? payload.state : payload;
        const quotesSrc = Array.isArray(src.sq) ? src.sq : src.slideshowQuotes;
        const cupidSrc = Array.isArray(src.cqs) ? src.cqs : src.cupidPairs;
        const wfSrc = Array.isArray(src.wf) ? src.wf : src.wordFinderWords;
        const memSrc = Array.isArray(src.m) ? src.m : src.memories;

        const merged = {
            ...base,
            theme: src.t || src.theme || base.theme,
            enableKenBurns: src.k !== undefined ? src.k !== 0 : (src.enableKenBurns !== false),
            coupleNames: src.n || src.coupleNames || base.coupleNames,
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
            zodiacSign: src.zs || src.zodiacSign || 'auto',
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
                ? wfSrc.slice(0, 3)
                : base.wordFinderWords,
            loveNote: src.l || src.loveNote || base.loveNote,
            memories: Array.isArray(memSrc) && memSrc.length
                ? memSrc.slice(0, MAX_MEMORIES).map((m, i) => ({
                    id: `mem-qr-${i}`,
                    dateLabel: m.dl ?? m.dateLabel ?? `Chapter ${String(i + 1).padStart(2, '0')}`,
                    title: m.ti ?? m.title ?? `Memory #${i + 1}`,
                    caption: m.ca ?? m.caption ?? base.memories[i % base.memories.length].caption,
                    preset: m.pr || m.preset || 'c1',
                    image: /^https?:\/\//i.test((m.im ?? m.image ?? '').trim())
                        ? (m.im ?? m.image).trim()
                        : ''
                }))
                : base.memories
        };
        resetEditorStateForAccountSwitch(merged);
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

        const frames = Array.from(doc.querySelectorAll('iframe'));
        const chosenFrame = activeMediaEl && activeMediaEl.tagName === 'IFRAME' ? activeMediaEl : null;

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

    function syncModalCardDimensions() {
        if (!wholeScreenCardBox || !isInCenteredWholeModal) return;
        const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
        const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        const targetW = Math.max(240, Math.min(460, vw - 24));
        const targetH = Math.max(300, Math.min(780, vh - 24));
        wholeScreenCardBox.style.width = `${Math.round(targetW)}px`;
        wholeScreenCardBox.style.maxWidth = `${Math.round(targetW)}px`;
        wholeScreenCardBox.style.height = `${Math.round(targetH)}px`;
        wholeScreenCardBox.style.maxHeight = `${Math.round(targetH)}px`;
    }

    function layoutPreviewStage() {
        if (!previewStageInner || !playableRewindIframe) return;
        if (isInCenteredWholeModal) {
            syncModalCardDimensions();
        }

        const hostEl = isInCenteredWholeModal ? wholeScreenModalBody : livePreviewScrollFrame;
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

    function openCenteredWholeModal() {
        if (!wholeScreenCenterModal || !wholeScreenStageSlot || !previewStageInner) return;
        if (isInCenteredWholeModal) {
            layoutPreviewStage();
            return;
        }
        isInCenteredWholeModal = true;
        wholeScreenStageSlot.appendChild(previewStageInner);
        wholeScreenCenterModal.classList.remove('hidden');
        syncModalCardDimensions();
        requestAnimationFrame(() => layoutPreviewStage());
    }

    function closeCenteredWholeModal() {
        if (!wholeScreenCenterModal || !inlineStageSlot || !previewStageInner) return;
        isInCenteredWholeModal = false;
        wholeScreenCenterModal.classList.add('hidden');
        inlineStageSlot.appendChild(previewStageInner);
        requestAnimationFrame(() => layoutPreviewStage());
    }

    closeWholeScreenModalBtn?.addEventListener('click', closeCenteredWholeModal);
    wholeScreenCenterModal?.addEventListener('click', (e) => {
        if (e.target === wholeScreenCenterModal) closeCenteredWholeModal();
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

            if (
                el.dataset.loverelStartBound !== '1' &&
                (label.includes('start keepsake') || label === 'play' || label.startsWith('play ') || label.startsWith('start ') || label.includes('▶') || label.includes('►'))
            ) {
                el.dataset.loverelStartBound = '1';
                el.addEventListener('click', () => {
                    enforceSingleVideoPlayback(doc);
                    setTimeout(() => {
                        openCenteredWholeModal();
                        enforceSingleVideoPlayback(doc);
                    }, 80);
                });
            }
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
                        background: #060913 !important;
                        background-color: #060913 !important;
                        overflow-x: hidden !important;
                        overflow-y: auto !important;
                        -webkit-overflow-scrolling: touch !important;
                        -ms-overflow-style: none !important;
                        scrollbar-width: none !important;
                    }
                    html::-webkit-scrollbar, body::-webkit-scrollbar, *::-webkit-scrollbar {
                        display: none !important;
                    }
                    #editBtn, [data-edit], .edit-btn, button[aria-label*="Edit" i], a[aria-label*="Edit" i],
                    [data-user-email], .user-email, .account-email, .header-email {
                        display: none !important;
                    }
                `;
                (doc.head || doc.documentElement).appendChild(style);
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
            playableRewindIframe.src = targetUrl;
        }
    }

    function renderStepView() {
        if (currentStep !== 2) pauseYouTubeBrowser();
        stepPanels.forEach((panel, idx) => {
            const isCurrent = idx === currentStep;
            panel.classList.toggle('hidden', !isCurrent);
            if (isCurrent) {
                panel.classList.remove('step-fade-out');
                panel.classList.add('step-fade-in');
            }
        });
        stepCounterBadge.textContent = `Step ${currentStep + 1} of ${TOTAL_STEPS}`;
        if (wizardProgressFill) {
            wizardProgressFill.style.width = `${((currentStep + 1) / TOTAL_STEPS) * 100}%`;
        }
        wizardBackBtn.disabled = currentStep === 0;
        wizardNextBtn.disabled = currentStep === TOTAL_STEPS - 1;
        if (currentStep !== TOTAL_STEPS - 1) {
            stopAllIframeMedia(true);
            closeCenteredWholeModal();
        } else {
            syncAll(true);
            requestAnimationFrame(() => layoutPreviewStage());
        }
    }

    function transitionToStep(targetStep) {
        if (isTransitioningStep || targetStep < 0 || targetStep >= TOTAL_STEPS || targetStep === currentStep) return;
        isTransitioningStep = true;
        const activePanel = stepPanels[currentStep];
        activePanel.classList.remove('step-fade-in');
        activePanel.classList.add('step-fade-out');

        setTimeout(() => {
            currentStep = targetStep;
            renderStepView();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            isTransitioningStep = false;
        }, 180);
    }

    wizardBackBtn.addEventListener('click', () => transitionToStep(currentStep - 1));
    wizardNextBtn.addEventListener('click', () => transitionToStep(currentStep + 1));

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
        if (state.zodiacSign && state.zodiacSign !== 'auto' && ZODIAC_MAP[state.zodiacSign]) {
            return ZODIAC_MAP[state.zodiacSign];
        }
        return getZodiacSignFromDate(dateObj);
    }

    function escapeHTML(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function compressImage(file, maxWidth = 360, quality = 0.56) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    const scale = Math.min(1, maxWidth / img.width);
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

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
            return {
                dl: (m.dateLabel || `Chapter ${String(i + 1).padStart(2, '0')}`).slice(0, forQr ? 24 : 34),
                ti: (m.title || `Memory #${i + 1}`).slice(0, forQr ? 40 : 45),
                ca: (m.caption || '').slice(0, forQr ? 90 : 180),
                pr: m.preset || 'c1',
                im: /^https?:\/\//i.test(rawIm) ? rawIm : (inlineAllowed ? rawIm : '')
            };
        });

        const safeVideoSrc = /^https?:\/\//i.test((stateObj.videoSrc || '').trim())
            ? stateObj.videoSrc.trim()
            : '';

        return {
            t: stateObj.theme,
            k: stateObj.enableKenBurns ? 1 : 0,
            n: (stateObj.coupleNames || '').trim().slice(0, 45),
            q: (stateObj.introQuote || '').trim().slice(0, forQr ? 110 : 140),
            sq: (stateObj.slideshowQuotes || []).slice(0, forQr ? 5 : MAX_QUOTES).map((item) => ({
                dt: (item.date || '').trim().slice(0, forQr ? 20 : 40),
                qt: (item.quote || '').trim().slice(0, forQr ? 90 : 130)
            })),
            d: stateObj.startDate,
            z: stateObj.showZodiac ? 1 : 0,
            zs: stateObj.zodiacSign,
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
            m: safeMemories
        };
    }

    function buildRewindTargetUrl(payload, extraHashParams = '') {
        const encoded = encodePayload(payload);
        const targetUrl = new URL('rewind.html', window.location.href);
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

    const autoSaveStatusEl = document.getElementById('autoSaveStatus');

    function generateShareId() {
        return `lr_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    }

    function setAutoSaveStatus(status, label) {
        autoPublishStatus = status;
        if (!autoSaveStatusEl) return;
        autoSaveStatusEl.textContent = label;
        autoSaveStatusEl.className = status === 'error'
            ? 'text-[11px] font-semibold text-rose-400'
            : status === 'local'
                ? 'text-[11px] font-semibold text-amber-300'
                : status === 'saved'
                    ? 'text-[11px] font-semibold text-emerald-400'
                    : 'text-[11px] font-semibold text-slate-400';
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

    async function autoPublishKeepsake({ manual = false } = {}) {
        if (!currentUser || isGuestQrView) return false;
        const id = ensureShareId();
        const payload = buildKeepsakePayload(state, { forQr: false });

        try {
            localStorage.setItem(`loverel_share_${id}`, JSON.stringify(payload));
        } catch {}

        const template = getShareEndpointTemplate();
        if (!isConfiguredEndpoint(template)) {
            setAutoSaveStatus('local', 'Saved on this device only');
            await renderQRPassCard();
            if (manual) showToast('Saved locally only. Configure Worker URL for mobile.', true);
            return false;
        }

        if (autoPublishInFlight) {
            autoPublishQueued = true;
            return false;
        }
        autoPublishInFlight = true;
        setAutoSaveStatus('saving', 'Auto-saving…');

        try {
            const res = await fetch(buildEndpointUrl(template, id), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            setAutoSaveStatus('saved', 'Auto-saved ✓');
            await renderQRPassCard();
            if (manual) showToast('Published online.');
            return true;
        } catch (err) {
            setAutoSaveStatus('error', 'Auto-save failed — tap Save Online');
            if (manual) showToast(`Cloud save failed${err?.message ? ` (${err.message})` : ''}.`, true);
            return false;
        } finally {
            autoPublishInFlight = false;
            if (autoPublishQueued) {
                autoPublishQueued = false;
                scheduleAutoPublish(350);
            }
        }
    }

    async function publishKeepsakeOnline() {
        clearTimeout(autoPublishTimer);
        autoPublishQueued = false;
        await autoPublishKeepsake({ manual: true });
    }

    publishShareBtn?.addEventListener('click', publishKeepsakeOnline);

    async function getQrURL() {
        const targetUrl = new URL('rewind.html', window.location.href);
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

        const couple = encodeURIComponent((state.coupleNames || 'LoveReel').trim());
        return { url: `${base}?qr=1&couple=${couple}`, truncated: true, isShortId: false };
    }

    async function renderQRPassCard() {
        const seq = ++qrRenderSeq;
        const titleText = (state.coupleNames || 'Our Love Story').trim();
        const yearText = String(new Date().getFullYear());

        if (qrPassTitle) qrPassTitle.textContent = titleText;
        if (qrPassYear) qrPassYear.textContent = yearText;
        if (qrPassQuote) {
            qrPassQuote.textContent = '“In every season and every quiet moment, love is choosing each other again.”';
        }
        if (!keepsakeQrCodeEl) return;
        if (currentStep !== TOTAL_STEPS - 1) return;

        if (typeof QRCode === 'undefined') {
            if (qrPassSubtitle) qrPassSubtitle.textContent = 'QR library blocked or offline';
            return;
        }

        const targetUrl = new URL('rewind.html', window.location.href);
        const baseUrl = `${targetUrl.origin}${targetUrl.pathname}`;
        const shortCoupleUrl = `${baseUrl}?qr=1&couple=${encodeURIComponent(state.coupleNames || 'LoveReel')}`;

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
                    colorDark: '#360d1c',
                    colorLight: '#fbf4ec',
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
            qrPassSubtitle.textContent = !rendered
                ? 'Could not generate QR'
                : autoPublishStatus === 'error' && (isShortId || isTruncated)
                    ? 'Auto-save failed — tap Save Online'
                    : isShortId
                        ? 'Scan QR pass to open ♥'
                        : isTruncated
                            ? 'Saving your keepsake…'
                            : 'Scan QR pass to open ♥';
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

        const cardGrad = ctx.createLinearGradient(0, 0, w, h);
        cardGrad.addColorStop(0, '#441023');
        cardGrad.addColorStop(1, '#290915');
        roundRectPath(ctx, 16, 16, w - 32, h - 32, 42);
        ctx.fillStyle = cardGrad;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(253, 164, 175, 0.22)';
        ctx.stroke();

        ctx.fillStyle = 'rgba(254, 205, 211, 0.85)';
        ctx.font = '700 16px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('♥ LOVE KEEPSAKE PASS', 54, 74);

        const yearStr = String(new Date().getFullYear());
        ctx.font = '700 15px Inter, sans-serif';
        const badgeW = ctx.measureText(yearStr).width + 28;
        roundRectPath(ctx, w - 54 - badgeW, 52, badgeW, 32, 16);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(yearStr, w - 54 - badgeW / 2, 73);

        const coupleTitle = (state.coupleNames || 'Alex & Sam').trim();
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 46px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(coupleTitle, w / 2, 145);

        ctx.fillStyle = 'rgba(255, 228, 230, 0.88)';
        ctx.font = 'italic 20px "Playfair Display", Georgia, serif';
        ctx.fillText('Scan to relive our story ♥', w / 2, 184);

        const boxX = 66;
        const boxY = 218;
        const boxW = w - 132;
        const boxH = 445;
        roundRectPath(ctx, boxX, boxY, boxW, boxH, 32);
        ctx.fillStyle = '#fbf4ec';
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
        ctx.strokeStyle = '#d6cfc7';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(boxX + 28, innerLineY);
        ctx.lineTo(boxX + boxW - 28, innerLineY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#78716c';
        ctx.font = '700 13px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('SIDE A • OUR STORY', boxX + 28, innerLineY + 28);
        ctx.textAlign = 'right';
        ctx.fillText('♥ ALWAYS', boxX + boxW - 28, innerLineY + 28);

        const ticketDividerY = 716;
        ctx.save();
        ctx.setLineDash([8, 8]);
        ctx.strokeStyle = 'rgba(254, 205, 211, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(46, ticketDividerY);
        ctx.lineTo(w - 46, ticketDividerY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#060913';
        ctx.beginPath();
        ctx.arc(16, ticketDividerY, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w - 16, ticketDividerY, 16, 0, Math.PI * 2);
        ctx.fill();

        const quoteText = '“In every season and every quiet moment, love is choosing each other again.”';
        ctx.fillStyle = 'rgba(255, 228, 230, 0.92)';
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
        const qrEl = getQrSourceElement();
        if (!qrEl) {
            showToast('QR code is not ready yet.', true);
            return;
        }

        const triggerDownload = (dataUrl) => {
            const link = document.createElement('a');
            const safeName = (state.coupleNames || 'LoveReel')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');
            link.download = `${safeName || 'loverel'}-keepsake-pass.png`;
            link.href = dataUrl;
            link.click();
            showToast('Full QR Keepsake Pass downloaded!');
        };

        if (qrEl.tagName === 'IMG' && !qrEl.complete) {
            qrEl.addEventListener('load', () => {
                triggerDownload(drawFullKeepsakeCardToDataUrl(qrEl));
            }, { once: true });
            return;
        }

        triggerDownload(drawFullKeepsakeCardToDataUrl(qrEl));
    }

    document.getElementById('downloadQrBtn').addEventListener('click', downloadQRImage);

    function updateYouTubeStatus() {
        const ytId = extractYouTubeId(state.youtubeUrl);
        if (ytId) {
            youtubeStatusText.innerHTML = `<span class="text-emerald-400 font-semibold">Music video connected and ready to play.</span>`;
        } else if (state.youtubeUrl.trim()) {
            youtubeStatusText.innerHTML = `<span class="text-amber-300">Could not recognize that link; paste a full YouTube video URL.</span>`;
        } else {
            youtubeStatusText.innerHTML = `Optional — click "Open YT Here", pick your song inside this page, and its link, name &amp; artist fill in automatically.`;
        }
    }

    function syncAll(forceIframeReload = false) {
        autoSaveUserData();
        const url = getResultURL();
        updateYouTubeStatus();
        renderQRPassCard();
        scheduleAutoPublish();
        if (currentStep === TOTAL_STEPS - 1) {
            syncPlayableIframe(forceIframeReload || lastLoadedIframeUrl !== url);
        } else {
            stopAllIframeMedia(true);
        }
    }

    function renderCupidSingleEditor() {
        const count = state.cupidPairs.length;
        if (activeCupidEditIdx >= count) activeCupidEditIdx = Math.max(0, count - 1);
        const pair = state.cupidPairs[activeCupidEditIdx];

        totalCupidPairsBadge.textContent = `Question ${activeCupidEditIdx + 1} of ${count}`;
        prevCupidQuestionBtn.disabled = activeCupidEditIdx === 0;
        nextCupidQuestionBtn.disabled = activeCupidEditIdx >= count - 1;

        cupidSingleQuestionEditor.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-rose-300">💘 Heart #${activeCupidEditIdx + 1} · Question ${activeCupidEditIdx + 1} of ${count}</span>
                ${count > 1 ? `<button type="button" id="removeCurrentCupidBtn" class="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-medium transition-colors cursor-pointer">Remove</button>` : ''}
            </div>
            <div class="grid grid-cols-1 gap-3.5">
                <div class="space-y-1.5">
                    <label for="activeCupidQuestionInput" class="form-label">Question</label>
                    <input type="text" id="activeCupidQuestionInput" value="${escapeHTML(pair.question)}" maxlength="140" placeholder="e.g., Where did we have our first date?"
                        class="form-input">
                </div>
                <div class="space-y-1.5">
                    <label for="activeCupidAnswerInput" class="form-label">Expected Answer</label>
                    <input type="text" id="activeCupidAnswerInput" value="${escapeHTML(pair.answer)}" maxlength="80" placeholder="e.g., coffee shop"
                        class="form-input">
                    <p class="form-hint">Not case-sensitive — keep it short and sweet. Default example: <span class="text-slate-300 font-medium">coffee shop</span>.</p>
                </div>
            </div>
        `;

        document.getElementById('activeCupidQuestionInput')?.addEventListener('input', (e) => {
            state.cupidPairs[activeCupidEditIdx].question = e.target.value;
            syncAll();
        });

        document.getElementById('activeCupidAnswerInput')?.addEventListener('input', (e) => {
            state.cupidPairs[activeCupidEditIdx].answer = e.target.value;
            syncAll();
        });

        document.getElementById('removeCurrentCupidBtn')?.addEventListener('click', () => {
            state.cupidPairs.splice(activeCupidEditIdx, 1);
            if (activeCupidEditIdx >= state.cupidPairs.length) {
                activeCupidEditIdx = Math.max(0, state.cupidPairs.length - 1);
            }
            renderCupidSingleEditor();
            syncAll();
            showToast('Question removed.');
        });
    }

    prevCupidQuestionBtn.addEventListener('click', () => {
        if (activeCupidEditIdx > 0) {
            activeCupidEditIdx -= 1;
            renderCupidSingleEditor();
        }
    });

    nextCupidQuestionBtn.addEventListener('click', () => {
        if (activeCupidEditIdx < state.cupidPairs.length - 1) {
            activeCupidEditIdx += 1;
            renderCupidSingleEditor();
        }
    });

    document.getElementById('addCupidPairBtn').addEventListener('click', () => {
        if (state.cupidPairs.length >= MAX_CUPID_PAIRS) {
            showToast(`Maximum of ${MAX_CUPID_PAIRS} hearts & questions reached.`, true);
            return;
        }
        const num = state.cupidPairs.length + 1;
        state.cupidPairs.push({
            id: `cp-${Date.now()}-${num}`,
            question: `Special question #${num} for you?`,
            answer: 'always'
        });
        activeCupidEditIdx = state.cupidPairs.length - 1;
        renderCupidSingleEditor();
        syncAll();
        showToast(`Question #${num} added!`);
    });

    function renderSlideshowQuotesEditor() {
        slideshowQuotesEditorList.innerHTML = '';
        totalQuotesBadge.textContent = `${state.slideshowQuotes.length} Quote${state.slideshowQuotes.length === 1 ? '' : 's'}`;

        state.slideshowQuotes.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3';
            row.innerHTML = `
                <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-amber-300">Slide Quote #${idx + 1}</span>
                    <div class="flex items-center gap-1.5">
                        <button type="button" data-q-up="${idx}" ${idx === 0 ? 'disabled' : ''} class="q-up-btn px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs text-slate-200 transition-colors cursor-pointer" title="Move Up">↑</button>
                        <button type="button" data-q-down="${idx}" ${idx === state.slideshowQuotes.length - 1 ? 'disabled' : ''} class="q-down-btn px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs text-slate-200 transition-colors cursor-pointer" title="Move Down">↓</button>
                        ${state.slideshowQuotes.length > 1 ? `<button type="button" data-q-del="${item.id}" class="q-del-btn px-2.5 py-0.5 rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs transition-colors cursor-pointer">Remove</button>` : ''}
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input type="text" data-q-date="${item.id}" value="${escapeHTML(item.date)}" maxlength="40" placeholder="Date / Tag (e.g., JUNE 18, 2018)"
                        class="q-date-input form-input form-input--sm sm:col-span-4">
                    <input type="text" data-q-text="${item.id}" value="${escapeHTML(item.quote)}" maxlength="130" placeholder="Write a slideshow quote..."
                        class="q-text-input form-input form-input--sm sm:col-span-8">
                </div>
            `;
            slideshowQuotesEditorList.appendChild(row);
        });

        document.querySelectorAll('.q-date-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const q = state.slideshowQuotes.find(x => x.id === e.target.dataset.qDate);
                if (q) { q.date = e.target.value; syncAll(); }
            });
        });
        document.querySelectorAll('.q-text-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const q = state.slideshowQuotes.find(x => x.id === e.target.dataset.qText);
                if (q) { q.quote = e.target.value; syncAll(); }
            });
        });
        document.querySelectorAll('.q-up-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.qUp, 10);
                if (i > 0) {
                    [state.slideshowQuotes[i - 1], state.slideshowQuotes[i]] = [state.slideshowQuotes[i], state.slideshowQuotes[i - 1]];
                    renderSlideshowQuotesEditor(); syncAll();
                }
            });
        });
        document.querySelectorAll('.q-down-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.qDown, 10);
                if (i < state.slideshowQuotes.length - 1) {
                    [state.slideshowQuotes[i], state.slideshowQuotes[i + 1]] = [state.slideshowQuotes[i + 1], state.slideshowQuotes[i]];
                    renderSlideshowQuotesEditor(); syncAll();
                }
            });
        });
        document.querySelectorAll('.q-del-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.slideshowQuotes = state.slideshowQuotes.filter(x => x.id !== btn.dataset.qDel);
                renderSlideshowQuotesEditor(); syncAll();
                showToast('Quote removed.');
            });
        });
    }

    document.getElementById('addSlideshowQuoteBtn').addEventListener('click', () => {
        if (state.slideshowQuotes.length >= MAX_QUOTES) {
            showToast(`Maximum of ${MAX_QUOTES} slideshow quotes reached.`, true);
            return;
        }
        const num = state.slideshowQuotes.length + 1;
        state.slideshowQuotes.push({
            id: `q-${Date.now()}`,
            date: `MOMENT 0${num}`,
            quote: 'Every moment with you is a memory worth keeping forever.'
        });
        renderSlideshowQuotesEditor();
        syncAll();
        showToast(`Slideshow quote #${num} added!`);
    });

    function renderMemoryEditorList() {
        memorySlidesEditorList.innerHTML = '';
        totalChaptersBadge.textContent = `${state.memories.length} / ${MAX_MEMORIES} Photos`;

        state.memories.forEach((mem, idx) => {
            const previewImg = mem.image || getPresetSVG(mem.preset, idx);
            const card = document.createElement('div');
            card.className = 'p-4 sm:p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4';
            card.innerHTML = `
                <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold uppercase tracking-wider text-rose-300">Photo &amp; Chapter #${idx + 1}</span>
                    <div class="flex items-center gap-1.5">
                        <button type="button" data-move-up="${idx}" ${idx === 0 ? 'disabled' : ''} class="move-up-btn px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs text-slate-200 transition-colors cursor-pointer" title="Move Up">↑</button>
                        <button type="button" data-move-down="${idx}" ${idx === state.memories.length - 1 ? 'disabled' : ''} class="move-down-btn px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs text-slate-200 transition-colors cursor-pointer" title="Move Down">↓</button>
                        ${state.memories.length > 1 ? `<button type="button" data-remove="${mem.id}" class="remove-mem-btn px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-medium transition-colors cursor-pointer">Remove</button>` : ''}
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
                    <div class="sm:col-span-4 flex items-center gap-3">
                        <img src="${previewImg}" alt="Memory Preview" class="w-20 h-20 rounded-2xl object-cover border border-slate-700 shrink-0">
                        <label class="flex-1 text-center px-3 py-2.5 rounded-xl bg-rose-500/5 hover:bg-rose-500/10 border border-dashed border-rose-400/40 text-xs font-medium text-rose-200 cursor-pointer transition-colors">
                            Upload Photo
                            <input type="file" accept="image/*" data-mem-photo="${mem.id}" class="hidden mem-photo-input">
                        </label>
                    </div>
                    <div class="sm:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input type="text" data-mem-date="${mem.id}" value="${escapeHTML(mem.dateLabel)}" maxlength="34" placeholder="Date / Milestone Tag"
                            class="mem-date-input form-input form-input--sm">
                        <input type="text" data-mem-title="${mem.id}" value="${escapeHTML(mem.title)}" maxlength="45" placeholder="Chapter Headline"
                            class="mem-title-input form-input form-input--sm">
                        <textarea data-mem-caption="${mem.id}" rows="2" maxlength="180" placeholder="Write the story behind this memory..."
                            class="mem-caption-input form-input form-input--sm sm:col-span-2">${escapeHTML(mem.caption)}</textarea>
                    </div>
                </div>
            `;
            memorySlidesEditorList.appendChild(card);
        });

        document.querySelectorAll('.mem-photo-input').forEach(input => {
            input.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (!file || !file.type.startsWith('image/')) return;
                const compressed = await compressImage(file);
                const target = state.memories.find(m => m.id === e.target.dataset.memPhoto);
                if (target) {
                    target.image = compressed;
                    renderMemoryEditorList();
                    syncAll();
                    showToast('Photo uploaded!');
                }
            });
        });

        document.querySelectorAll('.mem-date-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const target = state.memories.find(m => m.id === e.target.dataset.memDate);
                if (target) { target.dateLabel = e.target.value; syncAll(); }
            });
        });
        document.querySelectorAll('.mem-title-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const target = state.memories.find(m => m.id === e.target.dataset.memTitle);
                if (target) { target.title = e.target.value; syncAll(); }
            });
        });
        document.querySelectorAll('.mem-caption-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const target = state.memories.find(m => m.id === e.target.dataset.memCaption);
                if (target) { target.caption = e.target.value; syncAll(); }
            });
        });
        document.querySelectorAll('.move-up-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.moveUp, 10);
                if (i > 0) {
                    [state.memories[i - 1], state.memories[i]] = [state.memories[i], state.memories[i - 1]];
                    renderMemoryEditorList(); syncAll();
                }
            });
        });
        document.querySelectorAll('.move-down-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.moveDown, 10);
                if (i < state.memories.length - 1) {
                    [state.memories[i], state.memories[i + 1]] = [state.memories[i + 1], state.memories[i]];
                    renderMemoryEditorList(); syncAll();
                }
            });
        });
        document.querySelectorAll('.remove-mem-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.memories = state.memories.filter(m => m.id !== btn.dataset.remove);
                renderMemoryEditorList(); syncAll();
                showToast('Photo chapter removed.');
            });
        });
    }

    document.getElementById('addMemorySlideBtn').addEventListener('click', () => {
        if (state.memories.length >= MAX_MEMORIES) {
            showToast(`Maximum of ${MAX_MEMORIES} photos/chapters reached.`, true);
            return;
        }
        const num = state.memories.length + 1;
        const presets = ['c1', 'c2', 'c3', 'c4'];
        state.memories.push({
            id: `mem-${Date.now()}-${num}`,
            dateLabel: `Chapter ${String(num).padStart(2, '0')} • Special Moment`,
            title: `Memory #${num}`,
            caption: 'Another favorite moment added to our relationship keepsake.',
            preset: presets[num % presets.length],
            image: ''
        });
        renderMemoryEditorList();
        syncAll();
        showToast(`Photo chapter #${num} added (${state.memories.length}/${MAX_MEMORIES})!`);
    });

    function updateDetectedZodiacBadge() {
        const [y, m, d] = (state.startDate || defaultStartStr).split('-').map(Number);
        const z = getActiveZodiac(new Date(y, (m || 1) - 1, d || 1));
        detectedZodiacEmoji.textContent = z.icon;
        detectedZodiacName.textContent = z.name;
    }

    [partnerOneInput, partnerTwoInput].forEach((inp) => {
        inp?.addEventListener('input', () => {
            state.coupleNames = composeCoupleNames();
            updateCouplePreview();
            syncAll();
        });
    });
    introQuoteInput.addEventListener('input', (e) => { state.introQuote = e.target.value; syncAll(); });
    startDateInput.addEventListener('change', (e) => {
        if (!e.target.value) return;
        state.startDate = e.target.value;
        updateDetectedZodiacBadge();
        syncAll();
    });
    zodiacSelect.addEventListener('change', (e) => {
        state.zodiacSign = e.target.value;
        updateDetectedZodiacBadge();
        syncAll();
    });
    showZodiacToggle.addEventListener('change', (e) => { state.showZodiac = e.target.checked; syncAll(); });
    enableKenBurnsToggle.addEventListener('change', (e) => { state.enableKenBurns = e.target.checked; syncAll(); });
    songTitleInput.addEventListener('input', (e) => { state.songTitle = e.target.value; syncAll(); });
    artistNameInput.addEventListener('input', (e) => { state.artistName = e.target.value; syncAll(); });
    loveNoteInput.addEventListener('input', (e) => {
        state.loveNote = e.target.value;
        charCounter.textContent = `${e.target.value.length} / 260`;
        syncAll();
    });

    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            state.theme = btn.dataset.theme;
            document.querySelectorAll('.theme-btn').forEach(b => {
                b.classList.toggle('is-active', b === btn);
            });
            syncAll();
        });
    });

    function cleanMusicTitle(rawTitle = '') {
        return rawTitle
            .replace(/\((?:official\s*)?(?:music\s*)?video\)/gi, '')
            .replace(/\[(?:official\s*)?(?:music\s*)?video\]/gi, '')
            .replace(/\((?:official\s*)?lyrics?(?:\s*video)?\)/gi, '')
            .replace(/\[(?:official\s*)?lyrics?(?:\s*video)?\]/gi, '')
            .replace(/\((?:official\s*)?(?:audio|visuali[sz]er|hd|4k|mv|m\/v)\)/gi, '')
            .replace(/\s*\|\s*@?[^|]{1,60}$/g, '')
            .replace(/\s{2,}/g, ' ')
            .trim();
    }

    function applyMusicMetadata(rawTitle, rawAuthor) {
        const cleanedTitle = cleanMusicTitle(rawTitle || '');
        const channelName = String(rawAuthor || '').replace(/\s*-\s*Topic$/i, '').trim();

        let detectedSong = cleanedTitle;
        let detectedArtist = channelName;

        if (cleanedTitle.includes(' - ')) {
            const parts = cleanedTitle.split(' - ');
            const left = parts[0].trim();
            const right = parts.slice(1).join(' - ').trim();
            if (left && right) {
                const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
                const nLeft = norm(left);
                const nRight = norm(right);
                const nChan = norm(channelName);
                const hasDeco = (s) => /[([|@]|\b(?:official|lyric|lyrics|live|video|audio|remix|version|cover|acoustic|visuali[sz]er)\b/i.test(s);
                if (nChan && nLeft && (nLeft.includes(nChan) || nChan.includes(nLeft))) {
                    detectedArtist = left;
                    detectedSong = right;
                } else if (nChan && nRight && (nRight.includes(nChan) || nChan.includes(nRight))) {
                    detectedArtist = right;
                    detectedSong = left;
                } else if (hasDeco(left) && !hasDeco(right)) {
                    detectedArtist = right;
                    detectedSong = left;
                } else if (hasDeco(right) && !hasDeco(left)) {
                    detectedArtist = left;
                    detectedSong = right;
                } else {
                    detectedArtist = channelName || right;
                    detectedSong = left;
                }
            }
        }

        if (detectedSong) {
            state.songTitle = detectedSong;
            songTitleInput.value = detectedSong;
        }
        if (detectedArtist) {
            state.artistName = detectedArtist;
            artistNameInput.value = detectedArtist;
        }
        return { song: state.songTitle, artist: state.artistName };
    }

    async function detectSongAndArtistFromLink(url) {
        const ytId = extractYouTubeId(url);
        if (!ytId) {
            lastFetchedYtId = '';
            updateYouTubeStatus();
            return;
        }
        if (ytId === lastFetchedYtId) return;
        lastFetchedYtId = ytId;

        const cleanWatchUrl = `https://www.youtube.com/watch?v=${ytId}`;
        youtubeStatusText.innerHTML = `<span class="text-sky-300">Detecting song &amp; artist...</span>`;

        try {
            const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(cleanWatchUrl)}&format=json`;
            const res = await fetch(oembedUrl);
            if (!res.ok) throw new Error('Could not read video details');

            const data = await res.json();
            const meta = applyMusicMetadata(data.title || '', data.author_name || '');
            syncAll();
            youtubeStatusText.innerHTML = `<span class="text-emerald-400 font-semibold">Detected: "${escapeHTML(meta.song)}" — ${escapeHTML(meta.artist)}</span>`;
            showToast('Song & artist detected!');
        } catch {
            lastFetchedYtId = '';
            updateYouTubeStatus();
        }
    }

    const ytBrowserPanel = document.getElementById('ytBrowserPanel');
    const ytBrowserPlayerMount = document.getElementById('ytBrowserPlayerMount');
    const ytBrowserPlayerPlaceholder = document.getElementById('ytBrowserPlayerPlaceholder');
    const ytBrowserResults = document.getElementById('ytBrowserResults');
    const ytBrowserSearchForm = document.getElementById('ytBrowserSearchForm');
    const ytBrowserSearchInput = document.getElementById('ytBrowserSearchInput');
    const ytBrowserCloseBtn = document.getElementById('ytBrowserCloseBtn');
    const ytBrowserStatus = document.getElementById('ytBrowserStatus');

    let ytApiPromise = null;
    let ytBrowserPlayer = null;
    let ytBrowserLastAppliedId = '';
    let ytBrowserOpening = false;
    let ytBrowserSearchSeq = 0;
    let ytBrowserResultsCache = [];
    let ytBrowserResultsQuery = '';
    let ytBrowserSelectedId = '';

    const YT_SEARCH_PROVIDERS = [
        { kind: 'piped', base: 'https://api.piped.private.coffee' },
        { kind: 'piped', base: 'https://pipedapi.ducks.party' },
        { kind: 'invidious', base: 'https://invidious.f5.si' }
    ];

    function loadYouTubeIframeApi() {
        if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
        if (!ytApiPromise) {
            ytApiPromise = new Promise((resolve, reject) => {
                const previousReady = window.onYouTubeIframeAPIReady;
                window.onYouTubeIframeAPIReady = () => {
                    if (typeof previousReady === 'function') {
                        try { previousReady(); } catch {}
                    }
                    resolve(window.YT);
                };
                const tag = document.createElement('script');
                tag.src = 'https://www.youtube.com/iframe_api';
                tag.async = true;
                tag.onerror = () => {
                    ytApiPromise = null;
                    reject(new Error('YouTube API failed to load'));
                };
                document.head.appendChild(tag);
            });
        }
        return ytApiPromise;
    }

    function setYtBrowserStatus(html, isError = false) {
        if (!ytBrowserStatus) return;
        ytBrowserStatus.innerHTML = isError ? `<span class="text-rose-400 font-semibold">${html}</span>` : html;
    }

    function pauseYouTubeBrowser() {
        if (!ytBrowserPlayer) return;
        try {
            if (typeof ytBrowserPlayer.pauseVideo === 'function') ytBrowserPlayer.pauseVideo();
        } catch {}
    }

    async function copyTextToClipboard(text) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch {}
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '-1000px';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            return ok;
        } catch {
            return false;
        }
    }

    async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
            const res = await fetch(url, { signal: ctrl.signal });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } finally {
            clearTimeout(timer);
        }
    }

    function formatYtDuration(totalSeconds) {
        const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
        return `${m}:${String(sec).padStart(2, '0')}`;
    }

    function parseYtSearchResults(provider, data) {
        const out = [];
        if (provider.kind === 'piped') {
            const items = Array.isArray(data?.items) ? data.items : [];
            items.forEach((it) => {
                if (!it || it.type !== 'stream') return;
                const m = String(it.url || '').match(/[?&]v=([a-zA-Z0-9_-]{11})/);
                if (!m) return;
                out.push({ id: m[1], title: it.title || '', author: it.uploaderName || '', duration: it.duration || 0 });
            });
        } else {
            const items = Array.isArray(data) ? data : [];
            items.forEach((it) => {
                if (!it || it.type !== 'video' || !/^[a-zA-Z0-9_-]{11}$/.test(it.videoId || '')) return;
                out.push({ id: it.videoId, title: it.title || '', author: it.author || '', duration: it.lengthSeconds || 0 });
            });
        }
        return out;
    }

    async function searchYouTubeVideos(query) {
        for (const provider of YT_SEARCH_PROVIDERS) {
            try {
                const url = provider.kind === 'piped'
                    ? `${provider.base}/search?q=${encodeURIComponent(query)}&filter=videos`
                    : `${provider.base}/api/v1/search?q=${encodeURIComponent(query)}&type=video`;
                const data = await fetchJsonWithTimeout(url);
                const results = parseYtSearchResults(provider, data).slice(0, 12);
                if (results.length) return results;
            } catch {}
        }
        return null;
    }

    function renderYtBrowserResults(results) {
        if (!ytBrowserResults) return;
        ytBrowserResults.innerHTML = results.map((r, idx) => {
            const selected = r.id === ytBrowserSelectedId;
            return `
            <button type="button" data-yt-result="${idx}" class="group flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${selected ? 'border-emerald-400/70 bg-emerald-500/10' : 'border-slate-800 bg-slate-900/70 hover:border-rose-400/60 hover:bg-slate-800/80'}">
                <span class="relative flex-shrink-0 w-24 aspect-video rounded-lg overflow-hidden bg-black">
                    <img src="https://i.ytimg.com/vi/${encodeURIComponent(r.id)}/mqdefault.jpg" alt="" class="w-full h-full object-cover" loading="lazy" onerror="this.style.display='none'">
                    ${r.duration ? `<span class="absolute bottom-1 right-1 px-1 rounded bg-black/80 text-[10px] font-bold text-white">${formatYtDuration(r.duration)}</span>` : ''}
                </span>
                <span class="min-w-0 flex-1">
                    <span class="block text-xs font-semibold text-slate-100 leading-snug line-clamp-2">${escapeHTML(r.title || 'Untitled video')}</span>
                    <span class="block text-[11px] text-slate-400 truncate mt-0.5">${escapeHTML(r.author || 'YouTube')}</span>
                </span>
            </button>`;
        }).join('');
        ytBrowserResults.querySelectorAll('[data-yt-result]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const item = results[Number(btn.dataset.ytResult)];
                if (item) selectYtBrowserVideo(item);
            });
        });
    }

    function createYtBrowserPlayer(YT, videoId) {
        if (!ytBrowserPlayerMount) return;
        if (ytBrowserPlayer) {
            try { ytBrowserPlayer.destroy(); } catch {}
            ytBrowserPlayer = null;
        }
        ytBrowserPlayerMount.innerHTML = '<div id="ytBrowserPlayer" class="absolute inset-0 w-full h-full"></div>';
        if (ytBrowserPlayerPlaceholder) ytBrowserPlayerPlaceholder.classList.add('hidden');
        const playerVars = {
            enablejsapi: 1,
            autoplay: 1,
            rel: 0,
            playsinline: 1,
            modestbranding: 1
        };
        if (window.location.origin && window.location.origin !== 'null') {
            playerVars.origin = window.location.origin;
        }

        ytBrowserPlayer = new YT.Player('ytBrowserPlayer', {
            width: '100%',
            height: '100%',
            videoId,
            playerVars,
            events: {
                onReady: (event) => {
                    try {
                        const iframe = event.target.getIframe();
                        iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
                        iframe.setAttribute('allowfullscreen', '');
                        iframe.setAttribute('title', 'YouTube Browser');
                        event.target.playVideo();
                    } catch {}
                },
                onStateChange: (event) => {
                    if (event.data === 1 || event.data === 3) handleYtBrowserPick();
                },
                onError: () => {
                    setYtBrowserStatus('This video cannot be played here, but its link, song &amp; artist were still filled in above.', true);
                }
            }
        });
    }

    async function handleYtBrowserPick() {
        if (!ytBrowserPlayer || typeof ytBrowserPlayer.getVideoData !== 'function') return;
        let data = null;
        try { data = ytBrowserPlayer.getVideoData(); } catch {}
        const videoId = data && data.video_id;
        if (!videoId || videoId === ytBrowserLastAppliedId) return;
        ytBrowserLastAppliedId = videoId;

        const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
        youtubeMusicInput.value = watchUrl;
        state.youtubeUrl = watchUrl;
        if (data.title || data.author) {
            applyMusicMetadata(data.title, data.author);
            lastFetchedYtId = videoId;
        }
        syncAll();

        const copied = await copyTextToClipboard(watchUrl);
        youtubeStatusText.innerHTML = `<span class="text-emerald-400 font-semibold">Picked from YouTube: "${escapeHTML(state.songTitle)}" — ${escapeHTML(state.artistName)}${copied ? ' • link copied' : ''}</span>`;
        setYtBrowserStatus(`<span class="text-emerald-400 font-semibold">Selected "${escapeHTML(state.songTitle)}" — ${escapeHTML(state.artistName)}.</span> Link, song &amp; artist filled in automatically${copied ? ', and the link was copied to your clipboard' : ''}.`);
        showToast(copied ? 'Link copied — song & artist filled in!' : 'Song & artist filled in from YouTube!');

        if (!data.title && !data.author) {
            detectSongAndArtistFromLink(watchUrl);
        }
    }

    async function selectYtBrowserVideo(item) {
        if (!item || !item.id) return;
        ytBrowserSelectedId = item.id;
        const watchUrl = `https://www.youtube.com/watch?v=${item.id}`;
        ytBrowserLastAppliedId = (item.title || item.author) ? item.id : '';
        youtubeMusicInput.value = watchUrl;
        state.youtubeUrl = watchUrl;
        if (item.title || item.author) {
            applyMusicMetadata(item.title, item.author);
            lastFetchedYtId = item.id;
        }
        syncAll();
        renderYtBrowserResults(ytBrowserResultsCache);

        const copied = await copyTextToClipboard(watchUrl);
        const label = `"${escapeHTML(state.songTitle)}" — ${escapeHTML(state.artistName)}`;
        youtubeStatusText.innerHTML = `<span class="text-emerald-400 font-semibold">Picked from YouTube: ${label}${copied ? ' • link copied' : ''}</span>`;
        setYtBrowserStatus(`<span class="text-emerald-400 font-semibold">Selected ${label}.</span> Link, song &amp; artist filled in automatically${copied ? ', and the link was copied to your clipboard' : ''}.`);
        showToast(copied ? 'Link copied — song & artist filled in!' : 'Song & artist filled in from YouTube!');

        try {
            const YT = await loadYouTubeIframeApi();
            createYtBrowserPlayer(YT, item.id);
        } catch {
            setYtBrowserStatus(`Filled in ${label}, but the in-page player could not load.`, true);
        }
    }

    async function runYtBrowserSearch(query) {
        const seq = ++ytBrowserSearchSeq;
        ytBrowserOpening = true;
        ytBrowserResultsCache = [];
        ytBrowserResultsQuery = query;
        ytBrowserSelectedId = '';
        if (ytBrowserResults) ytBrowserResults.innerHTML = '';
        setYtBrowserStatus(`Searching YouTube for "${escapeHTML(query)}"…`);
        const results = await searchYouTubeVideos(query);
        if (seq !== ytBrowserSearchSeq) return;
        ytBrowserOpening = false;
        if (!results || !results.length) {
            ytBrowserResultsQuery = '';
            setYtBrowserStatus('YouTube search is not responding right now. Please tap Search again, or paste the video link in the field above.', true);
            return;
        }
        ytBrowserResultsCache = results;
        renderYtBrowserResults(results);
        setYtBrowserStatus(`Found ${results.length} videos. Click any video to play it here — its link, song name &amp; artist fill in automatically and the link is copied.`);
    }

    function openYouTubeBrowser() {
        if (!ytBrowserPanel) return;
        ytBrowserPanel.classList.remove('hidden');
        const query = (ytBrowserSearchInput?.value || '').trim() || `${songTitleInput.value} ${artistNameInput.value}`.trim();
        if (ytBrowserSearchInput && !ytBrowserSearchInput.value.trim() && query) {
            ytBrowserSearchInput.value = query;
        }
        requestAnimationFrame(() => {
            ytBrowserPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
        if (ytBrowserOpening) return;
        if (!query) {
            setYtBrowserStatus('Type any song or artist in the search box above and tap Search — results appear below, and nothing is picked until you click a video.');
            ytBrowserSearchInput?.focus();
            return;
        }
        if (ytBrowserResultsQuery === query && ytBrowserResultsCache.length) return;
        runYtBrowserSearch(query);
    }

    openYouTubeTabBtn.addEventListener('click', openYouTubeBrowser);

    ytBrowserSearchForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = (ytBrowserSearchInput?.value || '').trim();
        if (!query) return;
        runYtBrowserSearch(query);
    });

    ytBrowserCloseBtn?.addEventListener('click', () => {
        pauseYouTubeBrowser();
        ytBrowserPanel?.classList.add('hidden');
    });

    youtubeMusicInput.addEventListener('input', (e) => {
        state.youtubeUrl = e.target.value;
        syncAll();
        detectSongAndArtistFromLink(e.target.value);
    });

    youtubeMusicInput.addEventListener('paste', () => {
        setTimeout(() => {
            state.youtubeUrl = youtubeMusicInput.value;
            syncAll();
            detectSongAndArtistFromLink(youtubeMusicInput.value);
        }, 30);
    });

    let toastTimeout;
    function showToast(msg, isError = false) {
        const toastBox = document.getElementById('toastBox');
        document.getElementById('toastMessage').textContent = msg;
        document.getElementById('toastIcon').className = isError
            ? 'w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0'
            : 'w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0';
        toastBox.classList.remove('translate-y-24', 'opacity-0');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toastBox.classList.add('translate-y-24', 'opacity-0'), 2800);
    }

    (async function initApp() {
        const shared = await decodeSharedHashParams();
        if (shared && shared.isQr) {
            isGuestQrView = true;
            currentUser = '';
            activeShareId = shared.shareId || '';
            applySharedPayloadToState(shared.payload);
            authGateScreen.classList.add('hidden');
            mainAppWorkspace.classList.remove('hidden');
            if (shared.ok === false) {
                showGuestLoadErrorBanner(activeShareId, shared.reason || 'unavailable');
            }
            currentStep = TOTAL_STEPS - 1;
            refreshInputsFromState();
            renderStepView();
            return;
        }

        const savedSession = localStorage.getItem(SESSION_KEY);
        const registry = getAccountsRegistry();
        if (savedSession && registry[savedSession.toLowerCase()]) {
            enterWorkspaceForUser(registry[savedSession.toLowerCase()].username || savedSession, false, false);
        } else {
            authGateScreen.classList.remove('hidden');
            mainAppWorkspace.classList.add('hidden');
        }
    })();
});
