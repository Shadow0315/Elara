    songTitleInput.addEventListener('input', (e) => { state.songTitle = e.target.value; syncAll(); });
    artistNameInput.addEventListener('input', (e) => { state.artistName = e.target.value; syncAll(); });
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
            clearInlineFieldError(songTitleInput);
        }
        if (detectedArtist) {
            state.artistName = detectedArtist;
            artistNameInput.value = detectedArtist;
            clearInlineFieldError(artistNameInput);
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
    const ytBrowserResults = document.getElementById('ytBrowserResults');
    const ytBrowserSearchForm = document.getElementById('ytBrowserSearchForm');
    const ytBrowserSearchInput = document.getElementById('ytBrowserSearchInput');
    const ytBrowserCloseBtn = document.getElementById('ytBrowserCloseBtn');
    const ytBrowserStatus = document.getElementById('ytBrowserStatus');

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

    function setYtBrowserStatus(html, isError = false) {
        if (!ytBrowserStatus) return;
        ytBrowserStatus.innerHTML = isError ? `<span class="text-rose-400 font-semibold">${html}</span>` : html;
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

    async function selectYtBrowserVideo(item) {
        if (!item || !item.id) return;
        ytBrowserSelectedId = item.id;
        const watchUrl = `https://www.youtube.com/watch?v=${item.id}`;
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
        setYtBrowserStatus(`<span class="text-emerald-400 font-semibold">Selected ${label}.</span> Details filled in above.`);
        showToast(copied ? 'Link copied — song & artist filled in!' : 'Song & artist filled in from YouTube!');

        if (!item.title && !item.author) {
            detectSongAndArtistFromLink(watchUrl);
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
            setYtBrowserStatus('Search failed. Try again, or paste the video link above.', true);
            return;
        }
        ytBrowserResultsCache = results;
        renderYtBrowserResults(results);
        setYtBrowserStatus(`Found ${results.length} videos. Pick one to auto-fill the details.`);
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
            setYtBrowserStatus('Search for a song or artist above.');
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
