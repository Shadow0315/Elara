document.addEventListener('DOMContentLoaded', () => {
  const SESSION_KEY = 'loverel_current_session_v1';
  const ACCOUNTS_KEY = 'loverel_accounts_registry_v1';
  const DEFAULT_WF_WORDS = [];

  function getSharedParams() {
    const hash = (window.location.hash || '').replace(/^#/, '');
    const search = (window.location.search || '').replace(/^\?/, '');
    return new URLSearchParams([hash, search].filter(Boolean).join('&'));
  }

  function isSharedOrQrRequest() {
    if (window.__LOVEREL_QR_GUEST__ === true) {
      return true;
    }
    const params = getSharedParams();
    return (
      params.get('qr') === '1' ||
      params.has('z') ||
      params.has('data') ||
      params.has('couple') ||
      params.has('id') ||
      params.has('share')
    );
  }

  function getActiveSessionUser() {
    try {
      const rawSession = (localStorage.getItem(SESSION_KEY) || '').trim();
      if (!rawSession) return '';
      const registry = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
      const account = registry[rawSession.toLowerCase()];
      return account ? (account.username || rawSession) : '';
    } catch {
      return '';
    }
  }

  function redirectToLoginPage() {
    const loginUrl = new URL('main.html', window.location.href);
    if (window.location.hash) {
      loginUrl.hash = window.location.hash;
    }
    if (window.location.search) {
      loginUrl.search = window.location.search;
    }
    window.location.replace(loginUrl.toString());
  }

  const isGuestQr = isSharedOrQrRequest();
  const activeUser = getActiveSessionUser();

  if (!activeUser && !isGuestQr) {
    redirectToLoginPage();
    return;
  }

  const displayOwnerLabel = activeUser || 'Shared Keepsake';
  document.body.classList.remove('auth-pending');
  document.body.classList.add('auth-verified');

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

  const DEFAULT_CONFIG = {
    theme: 'spotify',
    enableKenBurns: true,
    slideshowIntervalMs: 3000,
    cupidPairs: [
      { question: 'Question #1?', answer: 'answer 1' },
      { question: 'Question #2?', answer: 'answer 2' },
      { question: 'Question #3?', answer: 'answer 3' }
    ],
    wordFinderWords: [...DEFAULT_WF_WORDS],
    coupleNames: 'Partner 1 & Partner 2',
    introQuote: 'Every moment together is a story worth keeping.',
    slideshowQuotes: [
      { date: 'MOMENT 01', quote: 'Some encounters change our lives forever...' },
      { date: 'MOMENT 02', quote: 'Every season feels brighter side by side.' },
      { date: 'ALWAYS', quote: 'Still a favorite chapter, every single day.' }
    ],
    startDate: '',
    zodiacSign: 'auto',
    showZodiac: true,
    songTitle: 'Our Song',
    artistName: 'Favorite Artist',
    youtubeId: '',
    videoSrc: '',
    loveNote: 'Thank you for every memory we share and every moment still ahead.',
    memories: [
      { dateLabel: 'Where It Started', title: 'First Memory', caption: 'A favorite moment from our story together.', preset: 'c1', image: '' },
      { dateLabel: 'Simple Days', title: 'Everyday Moments', caption: 'Simple days that became special memories.', preset: 'c2', image: '' },
      { dateLabel: 'Looking Ahead', title: 'More Chapters to Come', caption: 'More chapters waiting to be written.', preset: 'c3', image: '' }
    ]
  };

  function formatChapterTag(rawLabel, index) {
    const chapterNo = `Chapter ${String(index + 1).padStart(2, '0')}`;
    let rest = String(rawLabel || '')
      .replace(/^\s*chapter\s*\d{1,2}\s*(?:[•\-–—:|]\s*|$)/i, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (/^page\s*\d+$/i.test(rest)) rest = '';
    return rest ? `${chapterNo} • ${rest}` : chapterNo;
  }

  function getPresetSVG(presetKey, index = 0) {
    const map = {
      c1: ['#1e1b4b', '#4c1d95', '#f472b6', `Chapter ${String(index + 1).padStart(2, '0')}`, '✨'],
      c2: ['#3b0764', '#831843', '#fbbf24', `Chapter ${String(index + 1).padStart(2, '0')}`, '☕'],
      c3: ['#064e3b', '#115e59', '#34d399', `Chapter ${String(index + 1).padStart(2, '0')}`, '💖'],
      c4: ['#1e293b', '#334155', '#fb7185', `Chapter ${String(index + 1).padStart(2, '0')}`, '🌹']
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

  function isSafeMediaUrl(url) {
    if (typeof url !== 'string') return false;
    const trimmed = url.trim();
    return /^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:image/');
  }

  function getMemoryVisual(mem, index = 0) {
    if (mem && isSafeMediaUrl(mem.image)) return mem.image.trim();
    return getPresetSVG((mem && mem.preset) || 'c1', index);
  }

  function base64UrlToBytes(raw) {
    let b64 = String(raw || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function getShareEndpointTemplate() {
    if (typeof window.__LOVEREL_SHARE_ENDPOINT__ === 'string' && window.__LOVEREL_SHARE_ENDPOINT__.trim()) {
      return window.__LOVEREL_SHARE_ENDPOINT__.trim();
    }
    const meta = document.querySelector('meta[name="loverel-share-endpoint"]');
    return meta?.getAttribute('content')?.trim() || '';
  }

  function normalizeRemotePayload(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const src = raw.state && typeof raw.state === 'object' ? raw.state : raw;

    const cupidSource = Array.isArray(src.cqs) ? src.cqs : src.cupidPairs;
    const memoriesSource = Array.isArray(src.m) ? src.m : src.memories;
    const quotesSource = Array.isArray(src.sq) ? src.sq : src.slideshowQuotes;

    return {
      t: src.t || src.theme,
      k: src.k !== undefined ? src.k : (src.enableKenBurns === false ? 0 : 1),
      n: src.n || src.coupleNames,
      q: src.q || src.introQuote,
      d: src.d ?? src.startDate,
      zs: src.zs || src.zodiacSign,
      z: src.z !== undefined ? src.z : (src.showZodiac === false ? 0 : 1),
      s: src.s || src.songTitle,
      a: src.a || src.artistName,
      yt: src.yt || src.youtubeId || '',
      vs: src.vs || src.videoSrc || '',
      l: src.l || src.loveNote,
      wf: Array.isArray(src.wf) ? src.wf : src.wordFinderWords,
      cqs: Array.isArray(cupidSource)
        ? cupidSource.map((item) => ({
            q: item.q ?? item.question ?? '',
            a: item.a ?? item.answer ?? ''
          }))
        : undefined,
      sq: Array.isArray(quotesSource)
        ? quotesSource.map((item) => ({
            dt: item.dt ?? item.date ?? '',
            qt: item.qt ?? item.quote ?? ''
          }))
        : undefined,
      m: Array.isArray(memoriesSource)
        ? memoriesSource.map((item) => ({
            dl: item.dl ?? item.dateLabel ?? '',
            ti: item.ti ?? item.title ?? '',
            ca: item.ca ?? item.caption ?? '',
            pr: item.pr ?? item.preset ?? '',
            im: item.im ?? item.image ?? ''
          }))
        : undefined
    };
  }

  async function fetchPayloadById(shareId) {
    const cleanId = encodeURIComponent(String(shareId || '').trim());
    if (!cleanId) return null;

    const template = getShareEndpointTemplate();
    if (template) {
      const endpoint = template.includes('{id}')
        ? template.replace('{id}', cleanId)
        : `${template}${template.includes('?') ? '&' : '?'}id=${cleanId}`;
      try {
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          const normalized = normalizeRemotePayload(json);
          if (normalized) return normalized;
        }
      } catch {}
    }

    try {
      const rawLocal =
        localStorage.getItem(`loverel_share_${shareId}`) ||
        localStorage.getItem(`loverel_keepsake_${shareId}`);
      if (rawLocal) {
        return normalizeRemotePayload(JSON.parse(rawLocal));
      }
    } catch {}

    return null;
  }

  async function decodePayloadFromUrl() {
    const params = getSharedParams();

    const shareId = (params.get('id') || params.get('share') || '').trim();
    if (shareId) {
      const remotePayload = await fetchPayloadById(shareId);
      if (remotePayload) return remotePayload;
    }

    const zRaw = params.get('z');
    if (zRaw && typeof DecompressionStream !== 'undefined') {
      try {
        const bytes = base64UrlToBytes(zRaw);
        const stream = new Blob([bytes]).pipeThrough(new DecompressionStream('deflate-raw'));
        const text = await new Response(stream).text();
        return normalizeRemotePayload(JSON.parse(text));
      } catch {}
    }

    const dataRaw = params.get('data');
    if (dataRaw) {
      try {
        const bytes = base64UrlToBytes(dataRaw);
        return normalizeRemotePayload(JSON.parse(new TextDecoder().decode(bytes)));
      } catch {}
    }

    const coupleRaw = params.get('couple');
    if (coupleRaw) {
      try {
        return { n: decodeURIComponent(coupleRaw) };
      } catch {
        return { n: coupleRaw };
      }
    }

    return null;
  }

  function loadSavedAccountState() {
    if (!activeUser) return null;
    try {
      const raw = localStorage.getItem(`loverel_user_data_v1_${activeUser.toLowerCase()}`);
      if (!raw) return null;
      const parsedUser = JSON.parse(raw);
      return parsedUser?.state || parsedUser || null;
    } catch {
      return null;
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderRewind(parsed) {
    const savedAccountState = loadSavedAccountState();
    const baseSource = {
      ...DEFAULT_CONFIG,
      ...(savedAccountState || {})
    };

    const decodedQuotes = Array.isArray(parsed?.sq) && parsed.sq.length
      ? parsed.sq.map((q, idx) => ({
          date: q.dt || `MOMENT 0${idx + 1}`,
          quote: q.qt || baseSource.slideshowQuotes[0]?.quote || DEFAULT_CONFIG.slideshowQuotes[0].quote
        }))
      : (Array.isArray(baseSource.slideshowQuotes) && baseSource.slideshowQuotes.length
          ? baseSource.slideshowQuotes
          : DEFAULT_CONFIG.slideshowQuotes);

    const decodedCupidPairs = Array.isArray(parsed?.cqs) && parsed.cqs.length
      ? parsed.cqs.slice(0, 6).map((item, idx) => ({
          question: (typeof item.q === 'string' && item.q.trim()) ? item.q.trim() : `Question #${idx + 1}`,
          answer: (typeof item.a === 'string' && item.a.trim()) ? item.a.trim() : 'answer'
        }))
      : (Array.isArray(baseSource.cupidPairs) && baseSource.cupidPairs.length
          ? baseSource.cupidPairs
          : DEFAULT_CONFIG.cupidPairs);

    const rawWfSource = Array.isArray(parsed?.wf)
      ? parsed.wf
      : (Array.isArray(baseSource.wordFinderWords) ? baseSource.wordFinderWords : []);

    const wfWords = [0, 1, 2]
      .map((i) => String(rawWfSource[i] || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9))
      .filter(Boolean);

    const decodedMemories = Array.isArray(parsed?.m) && parsed.m.length
      ? parsed.m.slice(0, 15).map((m, i) => ({
          dateLabel: formatChapterTag(m.dl, i),
          title: m.ti || `Highlight ${String(i + 1).padStart(2, '0')}`,
          caption: m.ca || '',
          preset: m.pr || 'c1',
          image: isSafeMediaUrl(m.im) ? m.im : ''
        }))
      : (Array.isArray(baseSource.memories) && baseSource.memories.length
          ? baseSource.memories.map((m, i) => ({
              ...m,
              dateLabel: formatChapterTag(m.dateLabel ?? m.dateTag, i),
              preset: m.preset || `c${(i % 4) + 1}`
            }))
          : DEFAULT_CONFIG.memories.map((m, i) => ({ ...m, dateLabel: formatChapterTag(m.dateLabel, i) })));

    const state = parsed ? {
      theme: parsed.t || baseSource.theme || DEFAULT_CONFIG.theme,
      enableKenBurns: parsed.k !== undefined ? parsed.k !== 0 : (baseSource.enableKenBurns !== false),
      slideshowIntervalMs: 3000,
      cupidPairs: decodedCupidPairs,
      wordFinderWords: wfWords,
      coupleNames: parsed.n || baseSource.coupleNames || DEFAULT_CONFIG.coupleNames,
      introQuote: parsed.q || baseSource.introQuote || DEFAULT_CONFIG.introQuote,
      slideshowQuotes: decodedQuotes,
      startDate: parsed.d !== undefined ? (parsed.d || '') : (baseSource.startDate || ''),
      zodiacSign: parsed.zs || baseSource.zodiacSign || DEFAULT_CONFIG.zodiacSign,
      showZodiac: parsed.z !== undefined ? parsed.z !== 0 : (baseSource.showZodiac !== false),
      songTitle: parsed.s || baseSource.songTitle || DEFAULT_CONFIG.songTitle,
      artistName: parsed.a || baseSource.artistName || DEFAULT_CONFIG.artistName,
      youtubeId: parsed.yt || '',
      videoSrc: isSafeMediaUrl(parsed.vs) ? parsed.vs : (isSafeMediaUrl(baseSource.videoSrc) ? baseSource.videoSrc : ''),
      loveNote: parsed.l || baseSource.loveNote || DEFAULT_CONFIG.loveNote,
      memories: decodedMemories
    } : {
      ...baseSource,
      slideshowQuotes: decodedQuotes,
      cupidPairs: decodedCupidPairs,
      wordFinderWords: wfWords,
      memories: decodedMemories,
      slideshowIntervalMs: 3000
    };

    document.title = `${state.coupleNames} — Love Keepsake`;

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

    function getCurrentCalendarSeason(dateObj) {
      const m = dateObj.getMonth() + 1;
      const d = dateObj.getDate();
      if ((m === 3 && d >= 20) || m === 4 || m === 5 || (m === 6 && d < 21)) return { name: 'Spring Season', icon: '🌸' };
      if ((m === 6 && d >= 21) || m === 7 || m === 8 || (m === 9 && d < 22)) return { name: 'Summer Season', icon: '☀️' };
      if ((m === 9 && d >= 22) || m === 10 || m === 11 || (m === 12 && d < 21)) return { name: 'Autumn Season', icon: '🍂' };
      return { name: 'Winter Season', icon: '❄️' };
    }

    function hasValidStartDate() {
      return /^\d{4}-\d{2}-\d{2}$/.test(String(state.startDate || '').trim());
    }

    function getRelationshipStats() {
      const current = new Date();
      const season = getCurrentCalendarSeason(current);
      if (!hasValidStartDate()) {
        return {
          hasDate: false,
          months: 0,
          totalDays: 0,
          totalHours: 0,
          totalMinutes: 0,
          seconds: 0,
          formattedDate: '',
          zodiac: null,
          season
        };
      }
      const [y, m, d] = state.startDate.split('-').map(Number);
      const start = new Date(y, (m || 1) - 1, d || 1, 0, 0, 0);
      const diffMs = Math.max(0, current - start);
      const seconds = Math.floor((diffMs / 1000) % 60);
      const totalMinutes = Math.floor(diffMs / (1000 * 60));
      const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
      const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      let months = (current.getFullYear() - start.getFullYear()) * 12 + (current.getMonth() - start.getMonth());
      if (current.getDate() < start.getDate()) months = Math.max(0, months - 1);
      if (current < start) months = 0;
      const formattedDate = start.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      return {
        hasDate: true,
        months,
        totalDays,
        totalHours,
        totalMinutes,
        seconds,
        formattedDate,
        zodiac: getActiveZodiac(start),
        season
      };
    }

    const themeConfigs = {
      spotify: {
        pageBg: 'bg-zinc-950 text-white',
        heroBg: 'bg-gradient-to-b from-emerald-950/90 via-zinc-950 to-zinc-950',
        cardBg: 'bg-zinc-900/85 border-zinc-800/90',
        pillBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        accentText: 'text-emerald-400',
        accentBg: 'bg-emerald-400',
        subText: 'text-zinc-400'
      },
      glass: {
        pageBg: 'bg-slate-950 text-white',
        heroBg: 'bg-gradient-to-b from-indigo-950 via-purple-950/80 to-slate-950',
        cardBg: 'bg-white/[0.06] border-white/15 backdrop-blur-xl',
        pillBg: 'bg-pink-500/20 text-pink-300 border-pink-400/30',
        accentText: 'text-pink-400',
        accentBg: 'bg-pink-400',
        subText: 'text-slate-300'
      },
      polaroid: {
        pageBg: 'bg-[#faf6f0] text-stone-900',
        heroBg: 'bg-gradient-to-b from-[#f3e7d8] via-[#faf6f0] to-[#faf6f0]',
        cardBg: 'bg-white border-stone-200/90 shadow-stone-300/40',
        pillBg: 'bg-rose-500/10 text-rose-700 border-rose-500/25',
        accentText: 'text-rose-600',
        accentBg: 'bg-rose-600',
        subText: 'text-stone-600'
      },
      rosegold: {
        pageBg: 'bg-[#1b0d12] text-rose-50',
        heroBg: 'bg-gradient-to-b from-[#3d1826] via-[#221017] to-[#1b0d12]',
        cardBg: 'bg-rose-950/50 border-rose-300/20 backdrop-blur-lg',
        pillBg: 'bg-amber-300/15 text-amber-200 border-amber-300/30',
        accentText: 'text-amber-300',
        accentBg: 'bg-amber-300',
        subText: 'text-rose-200/75'
      }
    };

    const activeThemeKey = themeConfigs[state.theme] ? state.theme : 'spotify';
    const t = themeConfigs[activeThemeKey];
    document.body.dataset.rwTheme = activeThemeKey;
    const stats = getRelationshipStats();
    const kenBurnsClass = state.enableKenBurns ? 'anim-kenburns' : '';
    const heroPetalsHTML = [
      { x: '5%', size: 15, dur: 19, delay: -3, drift: 46, spin: 150, peak: 0.55 },
      { x: '14%', size: 11, dur: 23, delay: -14, drift: -34, spin: -140, peak: 0.45, leaf: true },
      { x: '22%', size: 18, dur: 17, delay: -8, drift: 38, spin: 170, peak: 0.5 },
      { x: '33%', size: 10, dur: 21, delay: -18, drift: -28, spin: -160, peak: 0.42, leaf: true },
      { x: '44%', size: 14, dur: 20, delay: -1, drift: 32, spin: 145, peak: 0.48 },
      { x: '56%', size: 12, dur: 24, delay: -11, drift: -36, spin: -150, peak: 0.45 },
      { x: '66%', size: 17, dur: 18, delay: -6, drift: 40, spin: 165, peak: 0.52 },
      { x: '76%', size: 11, dur: 22, delay: -16, drift: -30, spin: -145, peak: 0.42, leaf: true },
      { x: '86%', size: 15, dur: 19, delay: -9, drift: 34, spin: 155, peak: 0.5 },
      { x: '94%', size: 13, dur: 25, delay: -20, drift: -30, spin: -160, peak: 0.46 }
    ].map((p) => (
      `<span class="hero-petal${p.leaf ? ' hero-petal--leaf' : ''}" style="--x:${p.x}; --size:${p.size}px; --dur:${p.dur}s; --delay:${p.delay}s; --drift:${p.drift}px; --spin:${p.spin}deg; --peak:${p.peak};"></span>`
    )).join('');
    const heroGarlandHTML = `
      <span class="hero-leaf hero-leaf--a"></span>
      <span class="hero-leaf hero-leaf--b"></span>
      <span class="hero-leaf hero-leaf--c"></span>
      <span class="hero-blossom hero-blossom--a"></span>
      <span class="hero-blossom hero-blossom--b"></span>
      <span class="hero-blossom hero-blossom--c"></span>
      <span class="hero-blossom hero-blossom--d"></span>
      <span class="hero-tiny-heart hero-tiny-heart--a"></span>
      <span class="hero-tiny-heart hero-tiny-heart--b"></span>`;
    const totalHearts = state.cupidPairs.length;
    const totalPages = state.memories.length;

    function buildWordFinderBoard(words) {
      const size = 9;
      const grid = Array.from({ length: size }, () => Array(size).fill(''));
      const locked = Array.from({ length: size }, () => Array(size).fill(false));
      const rows = [1, 4, 7];
      const targets = [];

      words.forEach((word, idx) => {
        const r = rows[idx];
        const startCol = Math.max(0, Math.min(size - word.length, Math.floor((size - word.length) / 2)));
        const cells = [];
        for (let i = 0; i < word.length; i++) {
          const c = startCol + i;
          grid[r][c] = word[i];
          locked[r][c] = true;
          cells.push(`${r}-${c}`);
        }
        targets.push({ num: idx + 1, word, cells });
      });

      const filler = 'LMNOPQRSTUVWX';
      let fIdx = 0;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!locked[r][c]) {
            grid[r][c] = filler[fIdx++ % filler.length];
          }
        }
      }
      return { grid, targets };
    }

    const { grid: WORD_FINDER_GRID, targets: WORD_FINDER_TARGETS } = buildWordFinderBoard(state.wordFinderWords);
    const hasWordFinder = WORD_FINDER_TARGETS.length > 0;
    const manualZodiac = state.showZodiac && state.zodiacSign && state.zodiacSign !== 'auto' && ZODIAC_MAP[state.zodiacSign]
      ? ZODIAC_MAP[state.zodiacSign]
      : null;
    const wfHeadingText = WORD_FINDER_TARGETS.map((item) => `${item.num},${item.word}`).join(' • ');

    document.body.className = `${t.pageBg} auth-verified min-h-screen font-sans antialiased overflow-x-hidden transition-colors duration-500`;

    const pageDotsHTML = state.memories.map((_, idx) => (
      `<button type="button" data-page-dot="${idx}" aria-label="Go to Highlight Page ${idx + 1}" class="highlight-page-dot page-dot${idx === 0 ? ' is-active' : ''}"></button>`
    )).join('');

    const wordFinderCellsHTML = WORD_FINDER_GRID.map((row, rIdx) =>
      row.map((letter, cIdx) => (
        `<button type="button" data-wf-cell="${rIdx}-${cIdx}" class="wf-cell aspect-square rounded-xl border border-current/15 bg-black/25 hover:bg-black/40 font-extrabold text-sm sm:text-base flex items-center justify-center transition-all select-none cursor-pointer">${letter}</button>`
      )).join('')
    ).join('');

    const wordFinderTargetsHTML = WORD_FINDER_TARGETS.map((item) => (
      `<button type="button" data-wf-target="${item.word}" class="wf-target-pill px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider border border-current/20 bg-black/20 hover:bg-black/35 transition-all cursor-pointer">${item.num}, ${item.word}</button>`
    )).join('');

    const eqHeights = [35, 70, 95, 50, 85, 45, 90, 60, 100, 45, 75, 65, 50, 85, 40, 70, 60, 85, 50, 95, 65, 80, 45, 70];
    const eqBarsHTML = eqHeights.map((h, i) => (
      `<span class="w-1 sm:w-1.5 rounded-full ${t.accentBg} eq-bar" style="height:${h}%; animation-delay:${(i * 0.08).toFixed(2)}s"></span>`
    )).join('');

    function buildYouTubeEmbedSrc(autoplay = false) {
      if (!state.youtubeId) return '';
      const originParam = window.location.origin && window.location.origin !== 'null'
        ? `&origin=${encodeURIComponent(window.location.origin)}`
        : '';
      const id = encodeURIComponent(state.youtubeId);
      return `https://www.youtube.com/embed/${id}?enablejsapi=1&autoplay=${autoplay ? 1 : 0}&loop=1&playlist=${id}&playsinline=1&rel=0&modestbranding=1${originParam}`;
    }

    const musicVideoEmbedHTML = state.youtubeId
      ? `<div class="relative w-full aspect-video rounded-2xl bg-black shadow-xl border border-white/10 overflow-hidden"><iframe id="rewindYouTubeFrame" data-yt-id="${escapeHTML(state.youtubeId)}" src="${buildYouTubeEmbedSrc(false)}" title="${escapeHTML(state.songTitle || 'Our Song')}" class="w-full h-full" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`
      : state.videoSrc
        ? `<div class="relative w-full aspect-video rounded-2xl bg-black shadow-xl border border-white/10 overflow-hidden"><video id="rewindLocalVideo" src="${escapeHTML(state.videoSrc)}" class="w-full h-full object-cover" playsinline loop preload="metadata" controls></video></div>`
        : `<div class="w-full aspect-video rounded-2xl bg-black/40 border border-current/15 flex flex-col items-center justify-center p-6 text-center space-y-2"><div class="text-xs font-bold uppercase tracking-wider ${t.accentText}">Song Preview Unavailable</div><div class="text-xs ${t.subText}">Connect a song link or media clip to play your soundtrack</div></div>`;

    const floatingHeartsHTML = state.cupidPairs.map((_, idx) => (
      `<button type="button" data-heart-idx="${idx}" aria-label="Hit Floating Heart ${idx + 1}" style="left: 50%; top: 50%; transform: translate(-50%, -50%);" class="cupid-floating-heart absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 shadow-xl flex items-center justify-center text-2xl sm:text-3xl cupid-heart-pulse transition-transform duration-150 active:scale-75 cursor-pointer">💘</button>`
    )).join('');

    document.getElementById('rewindScrollContainer').innerHTML = `
      <div class="rw-ambient" aria-hidden="true">
        <div class="rw-ambient-glow rw-ambient-glow--a"></div>
        <div class="rw-ambient-glow rw-ambient-glow--b"></div>
        <div class="rw-ambient-glow rw-ambient-glow--c"></div>
        <div class="rw-ambient-sparkles">
          <span class="rw-sparkle" style="--x: 6%; --y: 14%; --size: 13px; --dur: 6s; --delay: -1s;"></span>
          <span class="rw-sparkle" style="--x: 16%; --y: 68%; --size: 10px; --dur: 7s; --delay: -3.4s;"></span>
          <span class="rw-sparkle" style="--x: 28%; --y: 26%; --size: 15px; --dur: 7.5s; --delay: -5.2s;"></span>
          <span class="rw-sparkle" style="--x: 44%; --y: 82%; --size: 11px; --dur: 5.2s; --delay: -2.1s;"></span>
          <span class="rw-sparkle" style="--x: 62%; --y: 18%; --size: 14px; --dur: 6.6s; --delay: -4.6s;"></span>
          <span class="rw-sparkle" style="--x: 76%; --y: 58%; --size: 16px; --dur: 8s; --delay: -0.6s;"></span>
          <span class="rw-sparkle" style="--x: 88%; --y: 30%; --size: 11px; --dur: 5.6s; --delay: -3s;"></span>
          <span class="rw-sparkle" style="--x: 94%; --y: 76%; --size: 13px; --dur: 6.8s; --delay: -1.8s;"></span>
        </div>
        <div class="rw-ambient-hearts">
          <span class="rw-heart" style="--x: 8%; --size: 13px; --dur: 26s; --delay: -3s; --drift: 26px; --peak: 0.22;"></span>
          <span class="rw-heart rw-heart--soft" style="--x: 26%; --size: 22px; --dur: 32s; --delay: -14s; --drift: -34px; --peak: 0.14;"></span>
          <span class="rw-heart" style="--x: 48%; --size: 11px; --dur: 24s; --delay: -9s; --drift: 22px; --peak: 0.2;"></span>
          <span class="rw-heart" style="--x: 68%; --size: 15px; --dur: 29s; --delay: -19s; --drift: -28px; --peak: 0.18;"></span>
          <span class="rw-heart rw-heart--soft" style="--x: 86%; --size: 24px; --dur: 35s; --delay: -7s; --drift: 32px; --peak: 0.13;"></span>
        </div>
      </div>

      <section id="rewindTopHero" class="relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 pt-20 pb-12 text-center overflow-hidden ${t.heroBg}">
        <div class="hero-bg" aria-hidden="true">
          <div class="hero-bg-glow hero-bg-glow--a"></div>
          <div class="hero-bg-glow hero-bg-glow--b"></div>
          <div class="hero-bg-rings"></div>
          <div class="hero-bg-hearts">
            <span class="rw-heart" style="--x: 10%; --size: 15px; --dur: 25s; --delay: -4s; --drift: 26px; --peak: 0.26;"></span>
            <span class="rw-heart rw-heart--soft" style="--x: 30%; --size: 22px; --dur: 31s; --delay: -16s; --drift: -30px; --peak: 0.16;"></span>
            <span class="rw-heart" style="--x: 70%; --size: 12px; --dur: 23s; --delay: -10s; --drift: 24px; --peak: 0.24;"></span>
            <span class="rw-heart rw-heart--soft" style="--x: 88%; --size: 19px; --dur: 29s; --delay: -22s; --drift: -26px; --peak: 0.18;"></span>
          </div>
          <div class="hero-bg-garland hero-bg-garland--left">${heroGarlandHTML}</div>
          <div class="hero-bg-garland hero-bg-garland--right">${heroGarlandHTML}</div>
          ${heroPetalsHTML}
          <div class="hero-bg-fade"></div>
        </div>
        <nav class="absolute top-0 inset-x-0 z-20 px-4 sm:px-6 py-4">
          <div class="max-w-5xl mx-auto flex items-center justify-between gap-2">
            <div class="rw-nav-pill inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/35 text-white border border-white/15 backdrop-blur-md shadow-lg text-xs sm:text-sm font-semibold">
              <span class="rw-accent-glyph text-rose-400">♥</span>
              <span>LoveReel • ${escapeHTML(displayOwnerLabel)}</span>
            </div>
          </div>
        </nav>
        <div class="relative z-10 max-w-4xl mx-auto space-y-5 sm:space-y-6">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border shadow-sm ${t.pillBg}"><span>♥</span><span>Intro • Keepsake Story</span></div>
          <div class="text-xs sm:text-sm font-extrabold uppercase tracking-[0.28em] ${t.accentText}">Intro</div>
          <h1 class="rw-hero-title text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-tight">${escapeHTML(state.coupleNames || 'Our Love Story')}</h1>
          <div class="rw-ornament" aria-hidden="true"><span></span><i>♥</i><span></span></div>
          <blockquote class="rw-hero-quote max-w-2xl mx-auto text-lg sm:text-2xl font-serif italic leading-relaxed ${t.subText}">"${escapeHTML(state.introQuote)}"</blockquote>
          <div id="soundtrackBelowQuotesSection" class="max-w-xl mx-auto w-full pt-2">
            <div class="rw-song-card p-5 sm:p-6 rounded-3xl border shadow-xl ${t.cardBg} text-center space-y-4">
              <div class="space-y-1">
                <div class="text-xs ${t.subText}">♪♪♪♪♪♪</div>
                <h2 class="font-serif italic text-xl sm:text-2xl font-semibold leading-snug">How about playing the song</h2>
                <p class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] ${t.subText}">THAT MAKES ME RELIVE OUR STORY?</p>
              </div>
              <div class="w-full">${musicVideoEmbedHTML}</div>
              <div class="space-y-0.5">
                <div class="font-extrabold text-base sm:text-lg truncate">${escapeHTML(state.songTitle || 'Our Song')}</div>
                <div class="text-xs sm:text-sm truncate ${t.subText}">${escapeHTML(state.artistName || 'Special Artist')}</div>
              </div>
              <div class="flex items-center justify-center gap-1 h-6 px-4 py-1 rounded-full bg-black/25 max-w-xs mx-auto">${eqBarsHTML}</div>
            </div>
          </div>
          <div class="pt-4">
            <a href="#seasonMonthsSlideshowSection" class="relative z-10 inline-flex flex-col items-center gap-1.5 text-xs font-semibold uppercase tracking-widest ${t.subText} hover:opacity-100 anim-float-down">
              <span>Scroll down to continue</span>
              <svg class="w-5 h-5 ${t.accentText}" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
            </a>
          </div>
        </div>
      </section>

      <div class="rw-divider" aria-hidden="true"><span></span><i>♥</i><span></span></div>

      <section id="seasonMonthsSlideshowSection" class="relative max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-8">
        <div id="slideshowMainPanel" class="rw-card reveal-card p-7 sm:p-10 rounded-[2.25rem] border shadow-2xl ${t.cardBg} text-center space-y-6">
          <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${t.pillBg}"><span>Season & Time Together</span></div>
          <div class="space-y-2">
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight">${stats.season.icon} ${stats.season.name}</h2>
            <p class="text-sm sm:text-base font-medium ${t.subText}">${stats.hasDate
              ? `Together since <span class="font-bold ${t.accentText}">${stats.formattedDate}</span>${state.showZodiac && stats.zodiac ? ` • <span>${stats.zodiac.icon} ${stats.zodiac.name}</span>` : ''}`
              : `Every day with you is my favorite day${manualZodiac ? ` • <span class="font-bold ${t.accentText}">${manualZodiac.icon} ${manualZodiac.name}</span>` : ''}`}</p>
          </div>
          ${stats.hasDate ? `
          <div class="rw-inset p-6 sm:p-8 rounded-3xl space-y-5 max-w-2xl mx-auto">
            <div>
              <div id="resLiveMonths" class="rw-stat-number text-5xl sm:text-6xl font-black tracking-tight ${t.accentText}">${stats.months}</div>
              <div class="text-xs font-bold uppercase tracking-widest mt-1 ${t.subText}">Months Together</div>
            </div>
            <div class="grid grid-cols-3 gap-3 pt-2 border-t border-current/10">
              <div class="rw-tile p-3 rounded-2xl"><div id="resLiveDays" class="text-xl sm:text-2xl font-extrabold tabular-nums">${stats.totalDays.toLocaleString()}</div><div class="text-[11px] uppercase tracking-wider font-semibold ${t.subText}">Days</div></div>
              <div class="rw-tile p-3 rounded-2xl"><div id="resLiveHours" class="text-xl sm:text-2xl font-extrabold tabular-nums">${stats.totalHours.toLocaleString()}</div><div class="text-[11px] uppercase tracking-wider font-semibold ${t.subText}">Hours</div></div>
              <div class="rw-tile p-3 rounded-2xl"><div id="resLiveSecs" class="text-xl sm:text-2xl font-extrabold tabular-nums">${stats.totalMinutes.toLocaleString()}m ${stats.seconds}s</div><div class="text-[11px] uppercase tracking-wider font-semibold ${t.subText}">Minutes &amp; Secs</div></div>
            </div>
          </div>` : `
          <div class="rw-inset p-6 sm:p-8 rounded-3xl max-w-2xl mx-auto">
            <p class="text-sm sm:text-base font-serif italic ${t.subText}">"Our story is still being written — and I can't wait for every chapter ahead with you."</p>
          </div>`}
        </div>
      </section>

      <div class="rw-divider" aria-hidden="true"><span></span><i>♥</i><span></span></div>

      <section id="cupidGameSection" class="relative max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-8">
        <div id="cupidGameCard" class="rw-card reveal-card p-7 sm:p-9 rounded-[2.25rem] border shadow-2xl ${t.cardBg} text-center space-y-5">
          <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${t.pillBg}"><span>💘 Cupid Challenge • ${totalHearts} Hearts & ${totalHearts} Questions</span></div>
          <div class="space-y-1.5">
            <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">Hit All ${totalHearts} Floating Hearts & Answer Each Question!</h2>
            <p id="cupidGameStatus" class="text-sm ${t.subText}">Tap or click a heart 3 times to pop up its question. Any wrong answer resets all hearts and questions!</p>
          </div>
          <div class="flex items-center justify-center gap-3"><span id="cupidScoreBadge" class="px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider border ${t.pillBg}">Solved: 0 / ${totalHearts}</span></div>
          <div id="cupidArena" class="rw-cupid-arena relative w-full h-72 sm:h-80 rounded-3xl bg-black/25 border border-current/15 overflow-hidden select-none">
            <div class="rw-cupid-backdrop pointer-events-none absolute inset-0"></div>
            ${floatingHeartsHTML}
          </div>
        </div>
      </section>

      <div id="highlightsLockedWrapper" class="hidden opacity-0 transition-opacity duration-500">
        <div class="rw-divider" aria-hidden="true"><span></span><i>♥</i><span></span></div>
        <section id="memoryPagesSection" class="relative max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div class="text-center max-w-xl mx-auto mb-8 space-y-2">
            <span class="text-xs font-bold uppercase tracking-widest ${t.accentText}">Our Highlights (${totalPages} Pages)</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight">Moments That Made Us</h2>
            <div class="rw-ornament rw-ornament--sm" aria-hidden="true"><span></span><i>♥</i><span></span></div>
            <p id="highlightPageCounter" class="text-xs font-bold uppercase tracking-widest ${t.subText}">Page 1 of ${totalPages}</p>
          </div>
          <div id="highlightPageStage" class="rw-card p-6 sm:p-8 rounded-[2.25rem] border shadow-2xl ${t.cardBg} fade-stage-in">
            <div id="highlightPageRow" class="flex flex-col md:flex-row items-center gap-6 md:gap-8">
              <div class="w-full md:w-1/2">
                <div class="rw-photo-frame relative aspect-[4/5] rounded-3xl overflow-hidden shadow-xl border border-current/15 bg-black/30 flex items-center justify-center">
                  <img id="highlightPageImage" src="${escapeHTML(getMemoryVisual(state.memories[0], 0))}" alt="${escapeHTML(state.memories[0]?.title || 'Memory')}" onerror="this.classList.add('hidden')" class="w-full h-full object-cover ${kenBurnsClass}">
                  <span id="highlightPageBadge" class="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold bg-black/60 text-white backdrop-blur-md border border-white/15">#1 / ${totalPages}</span>
                </div>
              </div>
              <div class="w-full md:w-1/2 space-y-4 text-center md:text-left">
                <span id="highlightPageDate" class="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${t.pillBg}">${escapeHTML(state.memories[0]?.dateLabel || formatChapterTag('', 0))}</span>
                <h3 id="highlightPageTitle" class="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">${escapeHTML(state.memories[0]?.title || 'Sweet Memory')}</h3>
                <p id="highlightPageCaption" class="text-base sm:text-lg leading-relaxed font-serif italic ${t.subText}">"${escapeHTML(state.memories[0]?.caption || '')}"</p>
              </div>
            </div>
            <div class="mt-7 pt-5 border-t border-current/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button type="button" id="prevHighlightPageBtn" class="w-full sm:w-auto px-5 py-2.5 rounded-full border border-current/20 hover:bg-current/10 disabled:opacity-35 disabled:pointer-events-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer">← Previous Page</button>
              <div class="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">${pageDotsHTML}</div>
              <button type="button" id="nextHighlightPageBtn" class="rw-btn-accent w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg transition-all active:scale-95 cursor-pointer">${totalPages > 1 ? 'Next Page →' : (hasWordFinder ? 'Proceed to Word Finder →' : 'Open Our Love Letter →')}</button>
            </div>
          </div>
        </section>

        <section id="wordFinderSection" class="hidden opacity-0 max-w-2xl mx-auto px-4 sm:px-6 pt-4 pb-10">
          <div id="wordFinderCard" class="rw-card p-6 sm:p-8 rounded-[2.25rem] border shadow-2xl ${t.cardBg} text-center space-y-5">
            <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${t.pillBg}"><span>🔎 Word Finder Before Love Letter</span></div>
            <div class="space-y-1">
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">Find ${escapeHTML(wfHeadingText)}</h2>
              <p id="wordFinderStatus" class="text-xs sm:text-sm ${t.subText}">Click letters one by one to spell each word, or click a letter again to deselect it.</p>
            </div>
            <div class="flex flex-wrap items-center justify-center gap-2">${wordFinderTargetsHTML}</div>
            <div id="wordFinderGrid" class="grid grid-cols-9 gap-1.5 sm:gap-2 max-w-md mx-auto p-3 rounded-2xl bg-black/20 border border-current/10">${wordFinderCellsHTML}</div>
            <div class="flex items-center justify-center gap-3 pt-1">
              <span id="wordFinderProgress" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider border ${t.pillBg}">Found: 0 / ${WORD_FINDER_TARGETS.length}</span>
              <button type="button" id="wordFinderResetBtn" class="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-current/15 hover:bg-current/10 transition-colors cursor-pointer ${t.subText}">Reset Grid</button>
            </div>
          </div>
        </section>

        <div class="rw-divider" aria-hidden="true"><span></span><i>♥</i><span></span></div>

        <section id="loveLetterFinaleSection" class="hidden opacity-0 max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-24">
          <div id="finaleCaptureCard" class="rw-card rw-finale p-7 sm:p-10 rounded-[2.25rem] border shadow-2xl ${t.cardBg} space-y-6 text-center">
            <div class="space-y-3">
              <span class="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${t.pillBg}">Our Love Note</span>
              <div class="rw-letter-mark" aria-hidden="true">“</div>
              <blockquote class="text-lg sm:text-2xl font-serif italic leading-relaxed">"${escapeHTML(state.loveNote)}"</blockquote>
              <div class="rw-ornament rw-ornament--sm" aria-hidden="true"><span></span><i>♥</i><span></span></div>
              <p class="text-xs sm:text-sm font-bold uppercase tracking-wider pt-1 ${t.accentText}">— Forever yours, ${escapeHTML(state.coupleNames)}</p>
            </div>
            <div class="pt-2"><a href="#rewindTopHero" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-current/20 hover:bg-current/10 text-xs font-bold uppercase tracking-wider transition-all"><span>Replay Keepsake from Top ↑</span></a></div>
          </div>
        </section>
      </div>
    `;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    }, { threshold: 0.14 });
    document.querySelectorAll('.reveal-card').forEach((el) => observer.observe(el));

    setInterval(() => {
      const s = getRelationshipStats();
      const mEl = document.getElementById('resLiveMonths');
      const dEl = document.getElementById('resLiveDays');
      const hEl = document.getElementById('resLiveHours');
      const sEl = document.getElementById('resLiveSecs');
      if (mEl) mEl.textContent = s.months;
      if (dEl) dEl.textContent = s.totalDays.toLocaleString();
      if (hEl) hEl.textContent = s.totalHours.toLocaleString();
      if (sEl) sEl.textContent = `${s.totalMinutes.toLocaleString()}m ${s.seconds}s`;
    }, 1000);

    let audioCtx = null;
    let synthInterval = null;
    let chordStep = 0;
    let synthStarted = false;
    const romanticChords = [
      [174.61, 220.00, 261.63, 329.63],
      [164.81, 196.00, 246.94, 293.66],
      [146.83, 174.61, 220.00, 261.63],
      [130.81, 164.81, 196.00, 246.94]
    ];

    function ensureAudioContext() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function playCupidHitSound() {
      try {
        const ctx = ensureAudioContext();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
      } catch {}
    }

    function startPianoFallback() {
      if (synthStarted || state.videoSrc || state.youtubeId) return;
      try {
        const ctx = ensureAudioContext();
        synthStarted = true;
        const play = () => {
          if (!ctx || ctx.state !== 'running') return;
          const chord = romanticChords[chordStep++ % romanticChords.length];
          chord.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.18);
            gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.18);
            gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + idx * 0.18 + 0.3);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.18 + 2.6);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + idx * 0.18);
            osc.stop(ctx.currentTime + idx * 0.18 + 2.7);
          });
        };
        play();
        synthInterval = setInterval(play, 2800);
      } catch {}
    }

    function stopPianoFallback() {
      if (synthInterval) {
        clearInterval(synthInterval);
        synthInterval = null;
      }
      synthStarted = false;
      if (audioCtx && audioCtx.state === 'running') {
        audioCtx.suspend().catch(() => {});
      }
    }

    function resumeKeepsakeAudio() {
      const gateStarted = gateEl && (gateEl.style.opacity === '0' || gateEl.style.display === 'none');
      if (!gateStarted) return;
      try { ensureAudioContext(); } catch {}
      playLocalVideoAtMaxVolume();
      playYouTubeMusic();
      startPianoFallback();
    }

    const highlightPageStage = document.getElementById('highlightPageStage');
    const highlightPageRow = document.getElementById('highlightPageRow');
    const highlightPageCounter = document.getElementById('highlightPageCounter');
    const highlightPageImage = document.getElementById('highlightPageImage');
    const highlightPageBadge = document.getElementById('highlightPageBadge');
    const highlightPageDate = document.getElementById('highlightPageDate');
    const highlightPageTitle = document.getElementById('highlightPageTitle');
    const highlightPageCaption = document.getElementById('highlightPageCaption');
    const prevHighlightPageBtn = document.getElementById('prevHighlightPageBtn');
    const nextHighlightPageBtn = document.getElementById('nextHighlightPageBtn');
    const highlightPageDots = Array.from(document.querySelectorAll('.highlight-page-dot'));
    const wordFinderSection = document.getElementById('wordFinderSection');
    const loveLetterSection = document.getElementById('loveLetterFinaleSection');
    let currentHighlightPage = 0;
    let wordFinderRevealed = false;
    let loveLetterRevealed = false;

    function applyHighlightPageContent(idx) {
      const mem = state.memories[idx] || state.memories[0];
      if (!mem) return;
      if (highlightPageRow) highlightPageRow.classList.toggle('md:flex-row-reverse', idx % 2 === 1);
      if (highlightPageCounter) highlightPageCounter.textContent = `Page ${idx + 1} of ${totalPages}`;
      if (highlightPageImage) {
        highlightPageImage.classList.remove('hidden');
        highlightPageImage.src = getMemoryVisual(mem, idx);
        highlightPageImage.alt = mem.title || 'Memory';
      }
      if (highlightPageBadge) highlightPageBadge.textContent = `#${idx + 1} / ${totalPages}`;
      if (highlightPageDate) highlightPageDate.textContent = mem.dateLabel || formatChapterTag('', idx);
      if (highlightPageTitle) highlightPageTitle.textContent = mem.title || 'Sweet Memory';
      if (highlightPageCaption) highlightPageCaption.textContent = `"${mem.caption || ''}"`;
      if (prevHighlightPageBtn) prevHighlightPageBtn.disabled = idx === 0;
      if (nextHighlightPageBtn) {
        nextHighlightPageBtn.textContent = idx + 1 < totalPages
          ? 'Next Page →'
          : (hasWordFinder ? 'Proceed to Word Finder →' : 'Open Our Love Letter →');
      }
      highlightPageDots.forEach((dot, dIdx) => {
        dot.classList.toggle('is-active', dIdx === idx);
      });
    }

    function fadeToHighlightPage(nextIdx) {
      if (nextIdx < 0 || nextIdx >= totalPages || nextIdx === currentHighlightPage) return;
      if (!highlightPageStage) {
        currentHighlightPage = nextIdx;
        applyHighlightPageContent(currentHighlightPage);
        return;
      }
      highlightPageStage.classList.remove('fade-stage-in');
      highlightPageStage.classList.add('fade-stage-out');
      setTimeout(() => {
        currentHighlightPage = nextIdx;
        applyHighlightPageContent(currentHighlightPage);
        highlightPageStage.classList.remove('fade-stage-out');
        void highlightPageStage.offsetWidth;
        highlightPageStage.classList.add('fade-stage-in');
      }, 280);
    }

    function revealWordFinderWithFade(shouldScroll = true) {
      if (!hasWordFinder) {
        revealLoveLetterFinale(shouldScroll);
        return;
      }
      if (!wordFinderSection) return;
      if (wordFinderRevealed) {
        if (shouldScroll) wordFinderSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      wordFinderRevealed = true;
      wordFinderSection.classList.remove('hidden', 'fade-stage-in');
      void wordFinderSection.offsetWidth;
      wordFinderSection.classList.add('fade-stage-in');
      wordFinderSection.style.opacity = '1';
      if (shouldScroll) {
        setTimeout(() => wordFinderSection.scrollIntoView({ behavior: 'smooth', block: 'center' }), 180);
      }
    }

    prevHighlightPageBtn?.addEventListener('click', () => fadeToHighlightPage(currentHighlightPage - 1));
    nextHighlightPageBtn?.addEventListener('click', () => {
      if (currentHighlightPage + 1 < totalPages) fadeToHighlightPage(currentHighlightPage + 1);
      else revealWordFinderWithFade(true);
    });
    highlightPageDots.forEach((dot, dIdx) => dot.addEventListener('click', () => fadeToHighlightPage(dIdx)));
    applyHighlightPageContent(0);

    const cupidArena = document.getElementById('cupidArena');
    const cupidHeartEls = Array.from(document.querySelectorAll('.cupid-floating-heart'));
    const cupidScoreBadge = document.getElementById('cupidScoreBadge');
    const cupidStatus = document.getElementById('cupidGameStatus');
    const highlightsWrapper = document.getElementById('highlightsLockedWrapper');
    const cupidModal = document.getElementById('cupidQuestionModal');
    const cupidModalBox = document.getElementById('cupidQuestionBox');
    const cupidModalStepLabel = document.getElementById('cupidModalStepLabel');
    const cupidModalQuestionText = document.getElementById('cupidModalQuestionText');
    const cupidAnswerForm = document.getElementById('cupidAnswerForm');
    const cupidAnswerInput = document.getElementById('cupidAnswerInput');
    const cupidModalFeedback = document.getElementById('cupidModalFeedback');
    const cupidCloseModalBtn = document.getElementById('cupidCloseModalBtn');
    let cupidUnlocked = false;
    let activePairIndex = null;
    const solvedSet = new Set();
    let cupidRafId = null;

    const normalizeCupidAnswer = (value) => String(value || '').toLowerCase().replace(/\s+/g, '');

    const heartBodies = cupidHeartEls.map((el, idx) => {
      const spreadX = 22 + ((idx * 28) % 56);
      const spreadY = 24 + ((idx * 24) % 52);
      const angle = (idx * 2.1) + 0.4;
      const speed = 0.3 + (idx % 2) * 0.08;
      return { el, idx, hits: 0, x: spreadX, y: spreadY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
    });

    function syncHeartVisuals() {
      heartBodies.forEach((body) => {
        const isSolved = solvedSet.has(body.idx);
        body.el.style.left = `${body.x}%`;
        body.el.style.top = `${body.y}%`;
        if (isSolved) {
          body.el.textContent = '💖';
          body.el.classList.remove('cupid-heart-pulse', 'bg-rose-500/20', 'hover:bg-rose-500/35', 'border-rose-400/50');
          body.el.classList.add('bg-emerald-500/25', 'border-emerald-400/60', 'opacity-80');
        } else {
          body.el.textContent = '💘';
          body.el.classList.remove('bg-emerald-500/25', 'border-emerald-400/60', 'opacity-80');
          body.el.classList.add('cupid-heart-pulse', 'bg-rose-500/20', 'hover:bg-rose-500/35', 'border-rose-400/50');
        }
      });
      if (cupidScoreBadge) {
        cupidScoreBadge.textContent = cupidUnlocked
          ? `Solved: ${totalHearts} / ${totalHearts} • Unlocked!`
          : `Solved: ${solvedSet.size} / ${totalHearts}`;
      }
    }

    function revealHighlightsSection(shouldScroll = false) {
      if (cupidUnlocked) return;
      cupidUnlocked = true;
      activePairIndex = null;
      if (cupidRafId) cancelAnimationFrame(cupidRafId);
      cupidModal?.classList.add('hidden');
      syncHeartVisuals();
      if (cupidStatus) cupidStatus.textContent = 'All hearts & questions solved! Turn through Our Highlights pages below.';
      if (highlightsWrapper) {
        highlightsWrapper.classList.remove('hidden');
        requestAnimationFrame(() => { highlightsWrapper.style.opacity = '1'; });
      }
      if (shouldScroll) {
        const pagesEl = document.getElementById('memoryPagesSection');
        if (pagesEl) setTimeout(() => pagesEl.scrollIntoView({ behavior: 'smooth', block: 'start' }), 220);
      }
    }

    function resetAllHeartsAndQuestions(statusMsg = 'Wrong answer! All hearts and questions reset—start again.') {
      solvedSet.clear();
      activePairIndex = null;
      heartBodies.forEach((body, idx) => {
        body.hits = 0;
        body.x = 22 + ((idx * 28) % 56);
        body.y = 24 + ((idx * 24) % 52);
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.32 + (idx % 2) * 0.08;
        body.vx = Math.cos(angle) * speed;
        body.vy = Math.sin(angle) * speed;
      });
      syncHeartVisuals();
      if (cupidAnswerInput) cupidAnswerInput.value = '';
      if (cupidModalFeedback) { cupidModalFeedback.classList.add('hidden'); cupidModalFeedback.textContent = ''; }
      cupidModal?.classList.add('hidden');
      if (cupidStatus) cupidStatus.textContent = statusMsg;
      if (!cupidUnlocked) {
        cancelAnimationFrame(cupidRafId);
        cupidRafId = requestAnimationFrame(stepFloatingHearts);
      }
    }

    function openCupidQuestionModal(pairIdx) {
      const pair = state.cupidPairs[pairIdx];
      if (!pair || !cupidModal || cupidUnlocked) return;
      activePairIndex = pairIdx;
      if (cupidModalStepLabel) cupidModalStepLabel.textContent = `💘 Heart Question #${pairIdx + 1} of ${totalHearts}`;
      if (cupidModalQuestionText) cupidModalQuestionText.textContent = `"${pair.question}"`;
      if (cupidAnswerInput) cupidAnswerInput.value = '';
      if (cupidModalFeedback) { cupidModalFeedback.classList.add('hidden'); cupidModalFeedback.textContent = ''; }
      cupidModal.classList.remove('hidden');
      setTimeout(() => cupidAnswerInput?.focus(), 60);
    }

    function spawnHitSpark(clientX, clientY) {
      if (!cupidArena) return;
      const rect = cupidArena.getBoundingClientRect();
      const spark = document.createElement('span');
      spark.textContent = '🏹';
      spark.className = 'pointer-events-none absolute text-xl transition-all duration-500 opacity-100';
      spark.style.left = `${Math.max(12, Math.min(rect.width - 28, clientX - rect.left - 12))}px`;
      spark.style.top = `${Math.max(12, Math.min(rect.height - 28, clientY - rect.top - 12))}px`;
      cupidArena.appendChild(spark);
      requestAnimationFrame(() => {
        spark.style.transform = 'translateY(-24px) scale(1.35)';
        spark.style.opacity = '0';
      });
      setTimeout(() => spark.remove(), 520);
    }

    function stepFloatingHearts() {
      if (cupidUnlocked || !cupidArena) return;
      heartBodies.forEach((body) => {
        body.x += body.vx;
        body.y += body.vy;
        if (body.x <= 14 || body.x >= 86) {
          body.vx = Math.max(-1.25, Math.min(1.25, -body.vx * (0.96 + Math.random() * 0.12)));
          body.x = Math.max(14, Math.min(86, body.x));
        }
        if (body.y <= 18 || body.y >= 82) {
          body.vy = Math.max(-1.15, Math.min(1.15, -body.vy * (0.96 + Math.random() * 0.12)));
          body.y = Math.max(18, Math.min(82, body.y));
        }
        body.el.style.left = `${body.x}%`;
        body.el.style.top = `${body.y}%`;
      });
      cupidRafId = requestAnimationFrame(stepFloatingHearts);
    }

    heartBodies.forEach((body) => {
      body.el.addEventListener('click', (e) => {
        if (cupidUnlocked) return;
        if (solvedSet.has(body.idx)) {
          if (cupidStatus) cupidStatus.textContent = `Heart #${body.idx + 1} is already solved! Hit another 💘 heart.`;
          return;
        }
        playCupidHitSound();
        spawnHitSpark(e.clientX, e.clientY);
        body.hits += 1;
        if (body.hits < 3) {
          const remaining = 3 - body.hits;
          if (cupidStatus) cupidStatus.textContent = `Hit heart #${body.idx + 1}! (${body.hits}/3 hits — ${remaining} more hit${remaining > 1 ? 's' : ''} needed)`;
          body.el.style.transform = 'scale(0.82)';
          setTimeout(() => { body.el.style.transform = ''; }, 150);
        } else {
          body.hits = 0;
          openCupidQuestionModal(body.idx);
        }
      });
    });

    cupidAnswerInput?.addEventListener('input', (e) => {
      const upper = e.target.value.toUpperCase();
      if (e.target.value !== upper) e.target.value = upper;
    });

    cupidAnswerForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (cupidUnlocked || activePairIndex === null) return;
      const pair = state.cupidPairs[activePairIndex];
      const given = normalizeCupidAnswer(cupidAnswerInput?.value);
      const expected = normalizeCupidAnswer(pair?.answer);
      if (given && expected && given === expected) {
        solvedSet.add(activePairIndex);
        activePairIndex = null;
        cupidModal?.classList.add('hidden');
        syncHeartVisuals();
        if (solvedSet.size >= totalHearts) {
          revealHighlightsSection(true);
        } else if (cupidStatus) {
          const left = totalHearts - solvedSet.size;
          cupidStatus.textContent = `Correct! ${left} more ${left === 1 ? 'heart' : 'hearts'} & ${left === 1 ? 'question' : 'questions'} left.`;
        }
      } else {
        if (cupidModalBox) {
          cupidModalBox.classList.remove('modal-shake');
          void cupidModalBox.offsetWidth;
          cupidModalBox.classList.add('modal-shake');
        }
        if (cupidModalFeedback) {
          cupidModalFeedback.textContent = 'Wrong answer! Resetting all hearts & questions...';
          cupidModalFeedback.classList.remove('hidden');
        }
        setTimeout(() => resetAllHeartsAndQuestions('Wrong answer! All hearts and questions were reset.'), 450);
      }
    });

    cupidCloseModalBtn?.addEventListener('click', () => {
      activePairIndex = null;
      cupidModal?.classList.add('hidden');
    });

    syncHeartVisuals();
    cupidRafId = requestAnimationFrame(stepFloatingHearts);

    const wfCellEls = Array.from(document.querySelectorAll('.wf-cell'));
    const wfTargetPills = Array.from(document.querySelectorAll('.wf-target-pill'));
    const wfProgressEl = document.getElementById('wordFinderProgress');
    const wfStatusEl = document.getElementById('wordFinderStatus');
    const wfResetBtn = document.getElementById('wordFinderResetBtn');
    const foundWords = new Set();
    let focusedWord = null;
    let activeSelection = [];

    const getFoundCellSet = () => {
      const set = new Set();
      WORD_FINDER_TARGETS.forEach((tObj) => {
        if (foundWords.has(tObj.word)) tObj.cells.forEach((k) => set.add(k));
      });
      return set;
    };

    function renderWordFinderState() {
      const lockedCells = getFoundCellSet();
      const currentSelectionSet = new Set(activeSelection);
      wfCellEls.forEach((btn) => {
        const key = btn.dataset.wfCell;
        btn.classList.remove('bg-emerald-500/35', 'border-emerald-400', 'text-emerald-200', 'bg-rose-500/35', 'border-rose-400', 'scale-105');
        if (lockedCells.has(key)) btn.classList.add('bg-emerald-500/35', 'border-emerald-400', 'text-emerald-200');
        else if (currentSelectionSet.has(key)) btn.classList.add('bg-rose-500/35', 'border-rose-400', 'scale-105');
      });
      wfTargetPills.forEach((pill) => {
        const word = pill.dataset.wfTarget;
        pill.classList.remove('bg-emerald-500/25', 'border-emerald-400', 'text-emerald-200', 'line-through', 'ring-2', 'ring-rose-400/70');
        if (foundWords.has(word)) pill.classList.add('bg-emerald-500/25', 'border-emerald-400', 'text-emerald-200', 'line-through');
        else if (focusedWord === word) pill.classList.add('ring-2', 'ring-rose-400/70');
      });
      if (wfProgressEl) wfProgressEl.textContent = `Found: ${foundWords.size} / ${WORD_FINDER_TARGETS.length}`;
    }

    function revealLoveLetterFinale(shouldScroll = false) {
      if (loveLetterRevealed) return;
      loveLetterRevealed = true;
      if (wfStatusEl && hasWordFinder) {
        wfStatusEl.textContent = `All ${WORD_FINDER_TARGETS.length} words found (${state.wordFinderWords.join(', ')})! Fading in your Love Letter below.`;
      }
      if (loveLetterSection) {
        loveLetterSection.classList.remove('hidden', 'fade-stage-in');
        void loveLetterSection.offsetWidth;
        loveLetterSection.classList.add('fade-stage-in');
        loveLetterSection.style.opacity = '1';
      }
      if (shouldScroll && loveLetterSection) {
        setTimeout(() => loveLetterSection.scrollIntoView({ behavior: 'smooth', block: 'center' }), 220);
      }
    }

    function toggleCellInSelection(key) {
      const lockedCells = getFoundCellSet();
      if (lockedCells.has(key)) return;
      const idx = activeSelection.indexOf(key);
      if (idx >= 0) activeSelection.splice(idx, 1);
      else activeSelection.push(key);
      const selSet = new Set(activeSelection);
      const matchedTarget = WORD_FINDER_TARGETS.find((tObj) => (
        !foundWords.has(tObj.word)
        && tObj.cells.length === selSet.size
        && tObj.cells.every((k) => selSet.has(k))
      ));
      if (matchedTarget) {
        foundWords.add(matchedTarget.word);
        if (focusedWord === matchedTarget.word) focusedWord = null;
        activeSelection = [];
        playCupidHitSound();
        renderWordFinderState();
        if (wfStatusEl) wfStatusEl.textContent = `Found "${matchedTarget.word}"! ${WORD_FINDER_TARGETS.length - foundWords.size} more to go.`;
        if (foundWords.size >= WORD_FINDER_TARGETS.length) revealLoveLetterFinale(true);
        return;
      }
      const fitsRemainingWord = WORD_FINDER_TARGETS.some((tObj) => (
        !foundWords.has(tObj.word) && activeSelection.every((k) => tObj.cells.includes(k))
      ));
      if (!fitsRemainingWord) activeSelection = [key];
      renderWordFinderState();
    }

    wfCellEls.forEach((btn) => btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleCellInSelection(btn.dataset.wfCell);
    }));

    wfTargetPills.forEach((pill) => pill.addEventListener('click', () => {
      const word = pill.dataset.wfTarget;
      if (foundWords.has(word)) return;
      focusedWord = focusedWord === word ? null : word;
      if (wfStatusEl) {
        wfStatusEl.textContent = focusedWord
          ? `Click the letters that spell "${focusedWord}" one by one.`
          : 'Click letters one by one to spell each word, or click a letter again to deselect it.';
      }
      renderWordFinderState();
    }));

    wfResetBtn?.addEventListener('click', () => {
      foundWords.clear();
      focusedWord = null;
      activeSelection = [];
      loveLetterRevealed = false;
      if (loveLetterSection) {
        loveLetterSection.classList.remove('fade-stage-in');
        loveLetterSection.style.opacity = '0';
        loveLetterSection.classList.add('hidden');
      }
      if (wfStatusEl) wfStatusEl.textContent = `Grid reset! Click letters one by one to find ${wfHeadingText}.`;
      renderWordFinderState();
    });

    renderWordFinderState();

    const gateEl = document.getElementById('startRewindGate');
    const playBtn = document.getElementById('startRewindPlayBtn');
    const dateLabelEl = document.getElementById('gateDateLabel');
    const quotesOverlay = document.getElementById('quotesIntroSequence');
    const quoteStageTapArea = document.getElementById('quoteStageTapArea');
    const quoteSlideEl = document.getElementById('quoteSequenceSlide');
    const quoteDateEl = document.getElementById('quoteSequenceDate');
    const quoteTextEl = document.getElementById('quoteSequenceText');
    const quoteDotsEl = document.getElementById('quoteSequenceDots');
    const sequenceQuotes = (state.slideshowQuotes && state.slideshowQuotes.length)
      ? state.slideshowQuotes
      : DEFAULT_CONFIG.slideshowQuotes;

    if (dateLabelEl) dateLabelEl.textContent = (sequenceQuotes[0]?.date || stats.formattedDate || 'OUR STORY').toUpperCase();

    let quoteIndex = 0;
    let quoteTimer = null;
    let quoteExitTimer = null;
    let quotesDone = false;

    const getLocalVideo = () => document.getElementById('rewindLocalVideo');
    const getYouTubeFrame = () => document.getElementById('rewindYouTubeFrame');

    function playYouTubeMusic() {
      const frame = getYouTubeFrame();
      if (!frame || !state.youtubeId) return;
      const desiredSrc = buildYouTubeEmbedSrc(true);
      const currentSrc = frame.getAttribute('src') || '';
      if (!currentSrc || !currentSrc.includes(state.youtubeId) || !currentSrc.includes('playlist=')) {
        frame.src = desiredSrc;
      }
      try {
        frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: state.youtubeId }), '*');
        frame.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), '*');
        frame.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
        frame.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
      } catch {}
    }

    function stopYouTubeMusic() {
      const frame = getYouTubeFrame();
      if (!frame || !state.youtubeId) return;
      try {
        frame.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'stopVideo', args: [] }), '*');
        frame.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*');
      } catch {}
      frame.src = buildYouTubeEmbedSrc(false);
    }

    function playLocalVideoAtMaxVolume() {
      const vid = getLocalVideo();
      if (!vid) return;
      try {
        vid.muted = false;
        vid.volume = 1.0;
        vid.play()?.catch(() => {
          vid.muted = true;
          vid.play()?.catch(() => {});
        });
      } catch {}
    }

    function stopLocalVideo() {
      const vid = getLocalVideo();
      if (!vid) return;
      try {
        vid.pause();
        vid.currentTime = 0;
      } catch {}
    }

    function showFullContentNow() {
      if (quotesDone) return;
      quotesDone = true;
      clearTimeout(quoteTimer);
      clearTimeout(quoteExitTimer);
      if (quotesOverlay) {
        quotesOverlay.style.opacity = '0';
        quotesOverlay.style.pointerEvents = 'none';
        setTimeout(() => { quotesOverlay.style.display = 'none'; }, 350);
      }
      document.querySelectorAll('#rewindScrollContainer > section .reveal-card').forEach((card) => {
        card.classList.add('is-visible');
        card.style.opacity = '1';
        card.style.transform = 'none';
      });
      playLocalVideoAtMaxVolume();
      playYouTubeMusic();
    }

    function applySequenceQuoteContent(index) {
      const item = sequenceQuotes[index] || {};
      if (quoteDateEl) quoteDateEl.textContent = (item.date || '').toUpperCase();
      if (quoteTextEl) quoteTextEl.textContent = item.quote || '';
      if (quoteDotsEl) {
        quoteDotsEl.innerHTML = sequenceQuotes.map((_, i) => (
          `<span class="quote-dot${i === index ? ' is-active' : ''}"></span>`
        )).join('');
      }
      if (quoteSlideEl) {
        quoteSlideEl.classList.remove('quote-scroll-out', 'quote-scroll-in');
        void quoteSlideEl.offsetWidth;
        quoteSlideEl.classList.add('quote-scroll-in');
      }
    }

    function scheduleNextSequenceQuote() {
      clearTimeout(quoteTimer);
      clearTimeout(quoteExitTimer);
      quoteTimer = setTimeout(() => {
        if (quotesDone) return;
        if (quoteIndex + 1 < sequenceQuotes.length) {
          quoteSlideEl?.classList.remove('quote-scroll-in');
          quoteSlideEl?.classList.add('quote-scroll-out');
          quoteExitTimer = setTimeout(() => {
            if (!quotesDone) {
              quoteIndex += 1;
              applySequenceQuoteContent(quoteIndex);
              scheduleNextSequenceQuote();
            }
          }, 360);
        } else {
          quoteSlideEl?.classList.remove('quote-scroll-in');
          quoteSlideEl?.classList.add('quote-scroll-out');
          quoteExitTimer = setTimeout(() => showFullContentNow(), 360);
        }
      }, 3000);
    }

    function advanceSequenceQuoteManually() {
      if (quotesDone) return;
      clearTimeout(quoteTimer);
      clearTimeout(quoteExitTimer);
      if (quoteIndex + 1 < sequenceQuotes.length) {
        quoteSlideEl?.classList.remove('quote-scroll-in');
        quoteSlideEl?.classList.add('quote-scroll-out');
        quoteExitTimer = setTimeout(() => {
          if (!quotesDone) {
            quoteIndex += 1;
            applySequenceQuoteContent(quoteIndex);
            scheduleNextSequenceQuote();
          }
        }, 220);
      } else {
        showFullContentNow();
      }
    }

    function startQuotesOnlySequence() {
      if (!quotesOverlay || sequenceQuotes.length === 0) {
        showFullContentNow();
        return;
      }
      quotesOverlay.classList.remove('hidden');
      quotesOverlay.style.opacity = '1';
      quotesOverlay.style.pointerEvents = 'auto';
      quoteIndex = 0;
      applySequenceQuoteContent(0);
      scheduleNextSequenceQuote();
    }

    quoteStageTapArea?.addEventListener('click', advanceSequenceQuoteManually);

    function startKeepsakeFromGate() {
      ensureAudioContext();
      if (gateEl) {
        gateEl.style.opacity = '0';
        gateEl.style.pointerEvents = 'none';
        setTimeout(() => { gateEl.style.display = 'none'; }, 250);
      }
      playLocalVideoAtMaxVolume();
      playYouTubeMusic();
      startPianoFallback();
      startQuotesOnlySequence();
      if (isEmbeddedPreview) {
        try { window.parent.postMessage({ type: 'LOVEREL_PLAY_STARTED' }, '*'); } catch {}
      }
    }

    function stopAllKeepsakeMedia() {
      clearTimeout(quoteTimer);
      clearTimeout(quoteExitTimer);
      stopLocalVideo();
      stopYouTubeMusic();
      stopPianoFallback();
      document.querySelectorAll('audio, video').forEach((el) => {
        try {
          el.pause();
          el.currentTime = 0;
        } catch {}
      });
    }

    const isEmbeddedPreview = (() => {
      try { return Boolean(window.parent && window.parent !== window); } catch { return false; }
    })();

    playBtn?.addEventListener('click', () => {
      const gateAlreadyStarted = gateEl && (gateEl.style.opacity === '0' || gateEl.style.display === 'none' || gateEl.style.pointerEvents === 'none');
      startKeepsakeFromGate();
      if (isEmbeddedPreview && !gateAlreadyStarted) {
        try { window.parent.postMessage({ type: 'LOVEREL_PREVIEW_PLAY' }, '*'); } catch {}
      }
    });

    document.addEventListener('click', () => { resumeKeepsakeAudio(); }, true);

    window.addEventListener('message', (event) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'LOVEREL_PLAY_ALL') startKeepsakeFromGate();
      else if (data.type === 'LOVEREL_STOP_ALL') stopAllKeepsakeMedia();
      else if (data.type === 'LOVEREL_RESUME_AUDIO') resumeKeepsakeAudio();
    });

    document.body.dataset.rewindReady = '1';
    if (isEmbeddedPreview) {
      try { window.parent.postMessage({ type: 'LOVEREL_REWIND_READY' }, '*'); } catch {}
    }
  }

  decodePayloadFromUrl().then((parsed) => renderRewind(parsed));
});
