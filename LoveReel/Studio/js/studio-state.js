    const now = new Date();
    const defaultStart = new Date(now.getFullYear(), now.getMonth() - 7, 14);
    const defaultStartStr = `${defaultStart.getFullYear()}-${String(defaultStart.getMonth() + 1).padStart(2, '0')}-${String(defaultStart.getDate()).padStart(2, '0')}`;

    function createDefaultState(mode = 'couple') {
        const normalizedMode = normalizeKeepsakeMode(mode) || 'couple';
        const isFriend = normalizedMode === 'friend';
        const isGroup = normalizedMode === 'group';
        const quoteSet = isGroup
            ? [GROUP_SLIDESHOW_QUOTE_IDEAS[0], GROUP_SLIDESHOW_QUOTE_IDEAS[3], GROUP_SLIDESHOW_QUOTE_IDEAS[24]]
            : (isFriend
                ? [FRIEND_SLIDESHOW_QUOTE_IDEAS[0], FRIEND_SLIDESHOW_QUOTE_IDEAS[2], FRIEND_SLIDESHOW_QUOTE_IDEAS[23]]
                : [SLIDESHOW_QUOTE_IDEAS[0], SLIDESHOW_QUOTE_IDEAS[3], SLIDESHOW_QUOTE_IDEAS[4]]);
        const cupidSet = isGroup
            ? GROUP_CUPID_QUESTION_IDEAS.slice(0, 3)
            : (isFriend ? FRIEND_CUPID_QUESTION_IDEAS.slice(0, 3) : CUPID_QUESTION_IDEAS.slice(0, 3));
        const memorySet = isGroup
            ? [GROUP_MEMORY_IDEAS[0], GROUP_MEMORY_IDEAS[1], GROUP_MEMORY_IDEAS[2]]
            : (isFriend ? [FRIEND_MEMORY_IDEAS[0], FRIEND_MEMORY_IDEAS[1], FRIEND_MEMORY_IDEAS[2]] : [
                {
                    imageTitle: 'Where It Started',
                    title: 'The Day Everything Changed',
                    caption: 'From our very first conversation, I knew there was something effortless and magical about being with you.'
                },
                {
                    imageTitle: 'Favorite Dates',
                    title: 'Late Night Laughs & Coffee Runs',
                    caption: 'Even the simplest errands and quiet evenings turn into my favorite memories whenever you are right beside me.'
                },
                {
                    imageTitle: 'Today & Always',
                    title: 'Still Falling Harder Every Month',
                    caption: 'Month after month, you remain my favorite notification, my biggest supporter, and my home.'
                }
            ]);
        return {
            keepsakeMode: isGroup ? 'group' : (isFriend ? 'friend' : 'couple'),
            groupName: isGroup ? DEFAULT_GROUP_NAME : '',
            theme: isGroup ? 'confetti' : (isFriend ? 'sunshine' : 'spotify'),
            enableKenBurns: true,
            coupleNames: isGroup
                ? ''
                : (isFriend ? `${DEFAULT_FRIEND_ONE} & ${DEFAULT_FRIEND_TWO}` : `${DEFAULT_PARTNER_ONE} & ${DEFAULT_PARTNER_TWO}`),
            introQuote: isGroup
                ? GROUP_INTRO_QUOTE_IDEAS[0]
                : (isFriend
                    ? FRIEND_INTRO_QUOTE_IDEAS[0]
                    : 'In a sea of millions, my favorite place to be is right next to you.'),
            slideshowQuotes: quoteSet.map((item, i) => ({ id: `q-${i + 1}`, date: item.date, quote: item.quote })),
            startDate: '',
            zodiacSign: 'auto',
            showZodiac: true,
            songTitle: '',
            artistName: '',
            youtubeUrl: '',
            videoSrc: '',
            cupidPairs: cupidSet.map((item, i) => ({ id: `cp-${i + 1}`, question: item.question, answer: item.answer })),
            wordFinderWords: [...DEFAULT_WF_WORDS],
            loveNote: isGroup
                ? GROUP_LOVE_NOTE_IDEAS[0]
                : (isFriend
                    ? FRIEND_LOVE_NOTE_IDEAS[0]
                    : 'Happy Monthsary, my love! Every single day with you feels like my favorite song on repeat. Thank you for being my safe place, my best friend, and my greatest adventure. Choosing you, palagi.'),
            memories: memorySet.map((item, i) => ({
                id: `mem-${i + 1}`,
                dateLabel: item.imageTitle,
                title: item.title,
                caption: item.caption,
                preset: `c${i + 1}`,
                image: ''
            }))
        };
    }

    let state = createDefaultState('couple');
    state.keepsakeMode = '';
    let activeCupidEditIdx = 0;
    let cupidVisitedIdx = new Set();
    let cupidEditorError = null;
    let lastLoadedIframeUrl = '';
    let lastFetchedYtId = '';

    function isLegacyDefaultStartDate(value) {
        const v = String(value || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
        const today = new Date();
        for (let i = 0; i <= 13; i++) {
            const d = new Date(today.getFullYear(), today.getMonth() - i - 7, 14);
            const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            if (s === v) return true;
        }
        return false;
    }

    let calViewYear = now.getFullYear();
    let calViewMonth = now.getMonth();

    function parseIsoDate(iso) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
        if (!m) return null;
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        return Number.isNaN(d.getTime()) ? null : d;
    }

    function toIsoDate(dateObj) {
        return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
    }

    function formatStartDateDisplay(iso) {
        const d = parseIsoDate(iso);
        if (!d) return '';
        return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }

    function syncStartDateField() {
        if (!startDateInput) return;
        startDateInput.value = formatStartDateDisplay(state.startDate);
    }

    function positionStartDateCalendar() {
        if (!startDateCalendar || !startDateInput || startDateCalendar.classList.contains('hidden')) return;
        const rect = startDateInput.getBoundingClientRect();
        const panelW = startDateCalendar.offsetWidth || 300;
        const panelH = startDateCalendar.offsetHeight || 340;
        const margin = 12;
        let left = rect.left;
        if (left + panelW > window.innerWidth - margin) left = window.innerWidth - panelW - margin;
        left = Math.max(margin, left);
        let top = rect.bottom + 8;
        if (top + panelH > window.innerHeight - margin && rect.top - panelH - 8 > margin) {
            top = rect.top - panelH - 8;
        }
        top = Math.max(margin, Math.min(top, window.innerHeight - panelH - margin));
        startDateCalendar.style.left = `${Math.round(left)}px`;
        startDateCalendar.style.top = `${Math.round(top)}px`;
    }

    function setStartDateCalendarOpen(open) {
        if (!startDateCalendar) return;
        startDateCalendar.classList.toggle('hidden', !open);
        startDateInput?.classList.toggle('ring-2', open);
        startDateInput?.classList.toggle('ring-rose-500/30', open);
        if (startDateToggleBtn) startDateToggleBtn.setAttribute('aria-expanded', String(open));
        if (open) {
            renderStartDateCalendar();
            positionStartDateCalendar();
        }
    }

    if (startDateCalendar && startDateCalendar.parentElement !== document.body) {
        document.body.appendChild(startDateCalendar);
    }
    window.addEventListener('resize', positionStartDateCalendar);
    window.addEventListener('scroll', positionStartDateCalendar, true);

    function renderStartDateCalendar() {
        if (!startDateCalendar) return;
        const selectedIso = String(state.startDate || '');
        const todayIso = toIsoDate(new Date());
        const firstOfMonth = new Date(calViewYear, calViewMonth, 1);
        const monthName = firstOfMonth.toLocaleDateString('en-US', { month: 'long' });
        const todayYear = new Date().getFullYear();
        const selectedYear = selectedIso ? Number(selectedIso.slice(0, 4)) : 0;
        const maxYear = Math.max(todayYear + 1, calViewYear, Number.isFinite(selectedYear) ? selectedYear : 0);
        const minYear = Math.min(1950, calViewYear, selectedYear || 1950);
        const yearOptions = [];
        for (let year = maxYear; year >= minYear; year--) {
            yearOptions.push(`<option value="${year}"${year === calViewYear ? ' selected' : ''}>${year}</option>`);
        }
        const startDow = firstOfMonth.getDay();
        const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();
        const prevMonthDays = new Date(calViewYear, calViewMonth, 0).getDate();

        const cells = [];
        for (let i = 0; i < 42; i++) {
            let dayNum;
            let cellYear = calViewYear;
            let cellMonth = calViewMonth;
            let outside = false;
            if (i < startDow) {
                dayNum = prevMonthDays - startDow + i + 1;
                cellMonth -= 1;
                if (cellMonth < 0) { cellMonth = 11; cellYear -= 1; }
                outside = true;
            } else if (i >= startDow + daysInMonth) {
                dayNum = i - (startDow + daysInMonth) + 1;
                cellMonth += 1;
                if (cellMonth > 11) { cellMonth = 0; cellYear += 1; }
                outside = true;
            } else {
                dayNum = i - startDow + 1;
            }
            const iso = `${cellYear}-${String(cellMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const cls = ['date-cal-day'];
            if (outside) cls.push('is-outside');
            if (iso === todayIso) cls.push('is-today');
            if (iso === selectedIso) cls.push('is-selected');
            cells.push(`<button type="button" class="${cls.join(' ')}" data-cal-date="${iso}" aria-label="${iso}">${dayNum}</button>`);
        }

        startDateCalendar.innerHTML = `
            <div class="date-cal-panel">
                <div class="date-cal-head">
                    <button type="button" class="date-cal-nav" data-cal-nav="-1" aria-label="Previous month">‹</button>
                    <div class="date-cal-title-group">
                        <span class="date-cal-title">${monthName}</span>
                        <select class="date-cal-year" data-cal-year-select aria-label="Select year">${yearOptions.join('')}</select>
                    </div>
                    <button type="button" class="date-cal-nav" data-cal-nav="1" aria-label="Next month">›</button>
                </div>
                <div class="date-cal-weekdays">
                    ${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => `<span class="date-cal-weekday">${d}</span>`).join('')}
                </div>
                <div class="date-cal-grid">${cells.join('')}</div>
                <div class="date-cal-foot">
                    <button type="button" class="date-cal-action" data-cal-clear>Clear</button>
                    <button type="button" class="date-cal-action date-cal-action--primary" data-cal-today>Today</button>
                </div>
            </div>
        `;
        positionStartDateCalendar();
    }

    function openStartDateCalendar() {
        if (!startDateCalendar) return;
        const base = parseIsoDate(state.startDate) || new Date();
        calViewYear = base.getFullYear();
        calViewMonth = base.getMonth();
        setStartDateCalendarOpen(true);
    }

    function applyStartDateSelection(iso) {
        state.startDate = iso || '';
        syncStartDateField();
        updateDetectedZodiacBadge();
        if (iso) clearInlineFieldError(startDateInput);
        syncAll();
        setStartDateCalendarOpen(false);
    }

    startDateInput?.addEventListener('click', () => {
        if (!startDateCalendar) return;
        if (startDateCalendar.classList.contains('hidden')) openStartDateCalendar();
        else setStartDateCalendarOpen(false);
    });

    startDateToggleBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!startDateCalendar) return;
        if (startDateCalendar.classList.contains('hidden')) openStartDateCalendar();
        else setStartDateCalendarOpen(false);
    });

    startDateCalendar?.addEventListener('click', (e) => {
        e.stopPropagation();
        const navBtn = e.target.closest('[data-cal-nav]');
        if (navBtn) {
            const delta = Number(navBtn.dataset.calNav) || 0;
            calViewMonth += delta;
            if (calViewMonth < 0) { calViewMonth = 11; calViewYear -= 1; }
            if (calViewMonth > 11) { calViewMonth = 0; calViewYear += 1; }
            renderStartDateCalendar();
            return;
        }
        if (e.target.closest('[data-cal-clear]')) {
            applyStartDateSelection('');
            return;
        }
        if (e.target.closest('[data-cal-today]')) {
            applyStartDateSelection(toIsoDate(new Date()));
            return;
        }
        const dayBtn = e.target.closest('[data-cal-date]');
        if (dayBtn) applyStartDateSelection(dayBtn.dataset.calDate);
    });

    startDateCalendar?.addEventListener('change', (e) => {
        const yearSelect = e.target.closest('[data-cal-year-select]');
        if (!yearSelect) return;
        const nextYear = Number(yearSelect.value);
        if (!Number.isFinite(nextYear)) return;
        calViewYear = nextYear;
        renderStartDateCalendar();
    });

    document.addEventListener('click', (e) => {
        if (!startDateCalendar || startDateCalendar.classList.contains('hidden')) return;
        if (e.target instanceof Node && !e.target.isConnected) return;
        if (e.target === startDateInput || startDateInput?.contains(e.target)) return;
        if (startDateCalendar.contains(e.target) || startDateToggleBtn?.contains(e.target)) return;
        setStartDateCalendarOpen(false);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && startDateCalendar && !startDateCalendar.classList.contains('hidden')) {
            setStartDateCalendarOpen(false);
        }
    });

    function resetEditorStateForAccountSwitch(nextState) {
        const requestedMode = normalizeKeepsakeMode(nextState?.keepsakeMode);
        const fresh = createDefaultState(requestedMode || 'couple');
        const merged = nextState
            ? {
                ...fresh,
                ...nextState,
                keepsakeMode: requestedMode,
                coupleNames: requestedMode === 'group' ? '' : (nextState.coupleNames ?? fresh.coupleNames),
                groupName: String(nextState.groupName || '').trim() || fresh.groupName,
                theme: mapThemeForMode(nextState.theme || fresh.theme, requestedMode || 'couple'),
                slideshowQuotes: Array.isArray(nextState.slideshowQuotes) && nextState.slideshowQuotes.length
                    ? nextState.slideshowQuotes.slice(0, MAX_QUOTES)
                    : fresh.slideshowQuotes,
                cupidPairs: Array.isArray(nextState.cupidPairs) && nextState.cupidPairs.length
                    ? nextState.cupidPairs
                    : fresh.cupidPairs,
                wordFinderWords: Array.isArray(nextState.wordFinderWords) && nextState.wordFinderWords.length
                    ? nextState.wordFinderWords
                    : fresh.wordFinderWords,
                memories: Array.isArray(nextState.memories) && nextState.memories.length
                    ? nextState.memories.slice(0, MAX_MEMORIES).map((m) => ({
                        ...m,
                        dateLabel: normalizeMemoryImageTitle(m?.dateLabel ?? m?.dl ?? ''),
                        adjust: m?.image ? normalizeMemoryAdjust(m?.adjust) : null
                    }))
                    : fresh.memories
            }
            : { ...fresh, keepsakeMode: '' };

        // Accounts saved with the old built-in template defaults ("Alex & Sam",
        // pre-filled start date and HAPPY / MONTHSARY / BABY) are moved to the new defaults.
        if (merged.coupleNames === 'Alex & Sam') {
            merged.coupleNames = fresh.coupleNames;
        }
        if (isLegacyDefaultStartDate(merged.startDate)) merged.startDate = '';
        const legacyWf = Array.isArray(merged.wordFinderWords)
            ? merged.wordFinderWords.map((w) => String(w || '').toUpperCase().trim()).join(',')
            : '';
        if (legacyWf === 'HAPPY,MONTHSARY,BABY') merged.wordFinderWords = ['', '', ''];
        merged.zodiacSign = 'auto';
        if (merged.songTitle === 'Palagi' && merged.artistName === 'TJ Monterde' && !(merged.youtubeUrl || '').trim()) {
            merged.songTitle = '';
            merged.artistName = '';
        }

        Object.keys(state).forEach((key) => delete state[key]);
        Object.assign(state, merged);
        activeCupidEditIdx = 0;
        cupidVisitedIdx = new Set();
        memoryVisitedIds = new Set();
        lastLoadedIframeUrl = '';
        lastFetchedYtId = '';
        quotaToastShown = false;
        if (keepsakeQrCodeEl) keepsakeQrCodeEl.innerHTML = '';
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
            sessionLocalSavedAt = 0;
            activeShareId = '';
            resetEditorStateForAccountSwitch(null);
            return false;
        }
        try {
            const parsed = JSON.parse(raw);
            sessionLocalSavedAt = Date.parse(parsed?.savedAt || '') || 0;
            activeShareId = parsed?.shareId || '';
            const saved = parsed?.state || parsed;
            resetEditorStateForAccountSwitch(saved);
            return true;
        } catch {
            sessionLocalSavedAt = 0;
            activeShareId = '';
            resetEditorStateForAccountSwitch(null);
            return false;
        }
    }
