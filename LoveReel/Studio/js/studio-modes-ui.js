    function applyModeUI() {
        const mode = getKeepsakeMode();
        const text = MODE_TEXT[mode];

        if (normalizeKeepsakeMode(state.keepsakeMode)) {
            document.body.dataset.keepsakeMode = mode;
        } else {
            document.body.removeAttribute('data-keepsake-mode');
        }

        if (modeSwitchIcon) modeSwitchIcon.textContent = text.studioIcon;
        if (modeSwitchLabel) modeSwitchLabel.textContent = text.studioButton;

        if (groupNameField) groupNameField.classList.toggle('hidden', mode !== 'group');
        if (groupNameInput && mode !== 'group') groupNameInput.value = state.groupName || '';
        if (pairFieldsRow) pairFieldsRow.classList.toggle('hidden', mode === 'group');

        document.querySelectorAll('.theme-btn').forEach((btn) => {
            const btnMode = normalizeKeepsakeMode(btn.dataset.modeTheme) || 'couple';
            const visible = btnMode === mode;
            btn.classList.toggle('hidden', !visible);
            btn.classList.toggle('is-active', visible && btn.dataset.theme === state.theme);
        });

        document.querySelectorAll('[data-mode-text]').forEach((el) => {
            const value = text[el.dataset.modeText];
            if (value !== undefined) el.textContent = value;
        });
        document.querySelectorAll('[data-mode-placeholder]').forEach((el) => {
            const value = text[el.dataset.modePlaceholder];
            if (value !== undefined) el.setAttribute('placeholder', value);
        });
        if (playableRewindIframe) playableRewindIframe.title = text.iframeTitle;

        modeChoiceCards.forEach((card) => {
            card.classList.toggle('is-current', normalizeKeepsakeMode(state.keepsakeMode) === card.dataset.modeChoice);
        });
    }

    function applyModeChoice(rawMode) {
        const chosen = normalizeKeepsakeMode(rawMode);
        if (!chosen || isGuestQrView) return;
        const previousMode = normalizeKeepsakeMode(state.keepsakeMode);
        if (previousMode === chosen) {
            modeChooserMandatory = false;
            pendingStyleChoice = false;
            closeModeChooser(true);
            showToast(chosen === 'group'
                ? 'Squad mode kept — your vibrant squad studio is ready! 🎉'
                : (chosen === 'friend'
                    ? 'Friendship mode kept — your sunny studio is ready!'
                    : 'Couple mode kept — your romantic studio is ready!'));
            return;
        }

        const prevDefaults = createDefaultState(previousMode || 'couple');
        const nextDefaults = createDefaultState(chosen);
        const sameText = (a, b) => String(a ?? '').trim() === String(b ?? '').trim();
        const sameQuotes = (list, defs) =>
            Array.isArray(list) && list.length === defs.length &&
            list.every((q, i) => sameText(q?.date, defs[i].date) && sameText(q?.quote, defs[i].quote));
        const sameCupid = (list, defs) =>
            Array.isArray(list) && list.length === defs.length &&
            list.every((p, i) => sameText(p?.question, defs[i].question) && sameText(p?.answer, defs[i].answer));
        const sameMemories = (list, defs) =>
            Array.isArray(list) && list.length === defs.length &&
            list.every((m, i) => !m?.image &&
                sameText(m?.dateLabel, defs[i].dateLabel) &&
                sameText(m?.title, defs[i].title) &&
                sameText(m?.caption, defs[i].caption));

        const prevNames = splitCoupleNames(prevDefaults.coupleNames);
        const nextNames = splitCoupleNames(nextDefaults.coupleNames);
        const curNames = splitCoupleNames(state.coupleNames);
        const swapName = (cur, prevDef, nextDef) =>
            !String(cur || '').trim() || String(cur).trim().toLowerCase() === String(prevDef || '').trim().toLowerCase() ? nextDef : cur;
        state.coupleNames = chosen === 'group'
            ? ''
            : `${swapName(curNames[0], prevNames[0], nextNames[0])} & ${swapName(curNames[1], prevNames[1], nextNames[1])}`;
        state.groupName = swapName(state.groupName, prevDefaults.groupName, nextDefaults.groupName);
        state.introQuote = sameText(state.introQuote, prevDefaults.introQuote)
            ? nextDefaults.introQuote
            : state.introQuote;
        if (sameQuotes(state.slideshowQuotes, prevDefaults.slideshowQuotes)) {
            state.slideshowQuotes = nextDefaults.slideshowQuotes;
        }
        if (sameCupid(state.cupidPairs, prevDefaults.cupidPairs)) {
            state.cupidPairs = nextDefaults.cupidPairs;
        }
        state.loveNote = sameText(state.loveNote, prevDefaults.loveNote)
            ? nextDefaults.loveNote
            : state.loveNote;
        if (sameMemories(state.memories, prevDefaults.memories)) {
            state.memories = nextDefaults.memories;
        }
        state.theme = previousMode ? mapThemeForMode(state.theme, chosen) : nextDefaults.theme;
        state.keepsakeMode = chosen;

        clearStepInlineErrors();
        activeCupidEditIdx = 0;
        refreshInputsFromState();
        syncAll(true);
        if (typeof updateShareAccessUI === 'function') updateShareAccessUI();
        autoSaveUserData();
        modeChooserMandatory = false;
        pendingStyleChoice = false;
        closeModeChooser(true);
        showToast(chosen === 'group'
            ? 'Squad mode on — your studio is now vibrant & playful! 🎉'
            : (chosen === 'friend'
                ? 'Friendship mode on — your studio is now sunny & warm!'
                : 'Couple mode on — your romantic studio is ready!'));
    }

    function refreshInputsFromState() {
        const [firstPartner, secondPartner] = splitCoupleNames(state.coupleNames);
        partnerOneInput.value = firstPartner;
        partnerTwoInput.value = secondPartner;
        if (groupNameInput) groupNameInput.value = state.groupName || '';
        updateCouplePreview();

        syncStartDateField();
        setStartDateCalendarOpen(false);
        state.zodiacSign = 'auto';
        showZodiacToggle.checked = Boolean(state.showZodiac);
        introQuoteInput.value = state.introQuote || '';
        youtubeMusicInput.value = state.youtubeUrl || '';
        songTitleInput.value = state.songTitle || '';
        artistNameInput.value = state.artistName || '';
        loveNoteInput.value = state.loveNote || '';
        charCounter.textContent = `${(state.loveNote || '').length} / 260`;
        enableKenBurnsToggle.checked = Boolean(state.enableKenBurns);
        syncWfInputsFromState();

        applyModeUI();

        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.theme === state.theme);
        });

        activeCupidEditIdx = 0;
        cupidVisitedIdx = new Set();
        memoryBookIndex = 0;
        memoryVisitedIds = new Set();
        updateDetectedZodiacBadge();
        renderSlideshowQuotesEditor();
        renderCupidSingleEditor();
        renderMemoryEditorList();
    }

