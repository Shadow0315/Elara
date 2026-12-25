    function normalizeKeepsakeMode(value) {
        const raw = String(value || '').trim().toLowerCase();
        if (raw === 'friend' || raw === 'friendship' || raw === 'f') return 'friend';
        if (raw === 'group' || raw === 'squad' || raw === 'g' || raw === 'barkada' || raw === 'friendsgroup' || raw === 'groupoffriends') return 'group';
        if (raw === 'couple' || raw === 'partner' || raw === 'love' || raw === 'c') return 'couple';
        return '';
    }

    function isFriendMode() {
        return state?.keepsakeMode === 'friend';
    }

    function isGroupMode() {
        return state?.keepsakeMode === 'group';
    }

    function getKeepsakeMode() {
        const raw = normalizeKeepsakeMode(state?.keepsakeMode);
        return raw || 'couple';
    }

    function mapThemeForMode(theme, targetMode) {
        const target = normalizeKeepsakeMode(targetMode) || 'couple';
        const keys = THEME_KEYS_BY_MODE[target] || COUPLE_THEME_KEYS;
        if (keys.includes(theme)) return theme;
        return THEME_CROSS_MAP[target]?.[theme] || DEFAULT_THEME_BY_MODE[target] || keys[0];
    }

    const MODE_TEXT = {
        couple: {
            studioButton: 'Couple',
            studioIcon: '💞',
            pairPreview: 'Preview:',
            step1Title: 'Your Names & Start Date',
            step1Desc: 'Enter your names and the day you became official.',
            partnerOneLabel: 'Your Name',
            partnerOnePlaceholder: 'Enter your name',
            partnerOneHintTail: 'Type your name.',
            partnerTwoLabel: "Partner's Name",
            partnerTwoPlaceholder: "Enter partner's name",
            partnerTwoHintTail: "Type your partner's name.",
            zodiacDateWord: 'start date',
            startDateLabel: 'Start Date',
            startDatePlaceholder: 'Select date',
            startDateHint: 'The day you became official.',
            step4Title: 'Hearts & Questions',
            step4Desc: 'Write the questions your partner will answer.',
            step5Title: 'Memory Book',
            step5Desc: 'Upload up to 5 photos. Each photo becomes a chapter.',
            step6Title: 'Love Message, Word Finder & Theme',
            step6Desc: 'Write your final message, add three words to find, and pick a theme.',
            loveNoteLabel: 'Final Love Message',
            loveNotePlaceholder: 'Write your final love message...',
            loveNoteErrorText: 'Please write your final love message.',
            aestheticLabel: 'Theme',
            aestheticHint: 'Pick a look for your keepsake.',
            qrPassHeading: 'Downloadable QR Pass',
            downloadQrLabel: '⬇ Download QR',
            qrPassDesc: 'Scan the QR code, or download your QR pass.',
            iframeTitle: 'Playable LoveReel Keepsake'
        },
        friend: {
            studioButton: 'Friendship',
            studioIcon: '🌻',
            pairPreview: 'Preview:',
            step1Title: 'Your Names & Friendship Date',
            step1Desc: 'Enter your names and the day you became friends.',
            partnerOneLabel: 'Your Name',
            partnerOnePlaceholder: 'Enter your name',
            partnerOneHintTail: 'Type your name.',
            partnerTwoLabel: "Friend's Name",
            partnerTwoPlaceholder: "Enter friend's name",
            partnerTwoHintTail: "Type your friend's name.",
            zodiacDateWord: 'friendship date',
            startDateLabel: 'Friendship Start Date',
            startDatePlaceholder: 'Select date',
            startDateHint: 'The day you became friends.',
            step4Title: 'Stars & Questions',
            step4Desc: 'Write the questions your friend will answer.',
            step5Title: 'Friendship Book',
            step5Desc: 'Upload up to 5 photos. Each photo becomes a chapter.',
            step6Title: 'Friendship Message, Word Finder & Theme',
            step6Desc: 'Write your final message, add three words to find, and pick a theme.',
            loveNoteLabel: 'Final Friendship Message',
            loveNotePlaceholder: 'Write your final friendship message...',
            loveNoteErrorText: 'Please write your final friendship message.',
            aestheticLabel: 'Theme',
            aestheticHint: 'Pick a look for your friendship card.',
            qrPassHeading: 'Downloadable QR Pass',
            downloadQrLabel: '⬇ Download QR',
            qrPassDesc: 'Scan the QR code, or download your QR pass.',
            iframeTitle: 'Playable Friendship Card Preview'
        },
        group: {
            studioButton: 'Squad',
            studioIcon: '🎉',
            pairPreview: 'Preview:',
            step1Title: 'Squad Name & Start Date',
            step1Desc: 'Enter your squad name and the day your squad started.',
            groupNameLabel: 'Squad Name',
            groupNamePlaceholder: 'Enter squad name',
            groupNameHint: 'Type your squad name.',
            zodiacDateWord: 'squad date',
            startDateLabel: 'Squad Start Date',
            startDatePlaceholder: 'Select date',
            startDateHint: 'The day your squad began.',
            step4Title: 'Challenges & Questions',
            step4Desc: 'Write the questions your squad will answer.',
            step5Title: 'Squad Scrapbook',
            step5Desc: 'Upload up to 5 photos. Each photo becomes a chapter.',
            step6Title: 'Squad Message, Word Finder & Theme',
            step6Desc: 'Write your final message, add three words to find, and pick a theme.',
            loveNoteLabel: 'Final Squad Message',
            loveNotePlaceholder: 'Write your final squad message...',
            loveNoteErrorText: 'Please write your final squad message.',
            aestheticLabel: 'Theme',
            aestheticHint: 'Pick a look for your squad card.',
            qrPassHeading: 'Downloadable QR Pass',
            downloadQrLabel: '⬇ Download QR',
            qrPassDesc: 'Scan the QR code, or download your QR pass.',
            iframeTitle: 'Playable Squad Card Preview'
        }
    };

    function getModeText() {
        return MODE_TEXT[getKeepsakeMode()];
    }

    function openModeChooser({ mandatory = false } = {}) {
        if (!modeChooserOverlay) return;
        clearTimeout(modeChooserCloseTimer);
        const savedMode = normalizeKeepsakeMode(state?.keepsakeMode);
        modeChooserMandatory = Boolean(mandatory) || !savedMode;
        modeChooserOverlay.classList.remove('hidden', 'is-leaving');
        modeChooserOverlay.setAttribute('aria-hidden', 'false');
        if (modeChooserCloseBtn) modeChooserCloseBtn.classList.toggle('hidden', modeChooserMandatory);
        modeChoiceCards.forEach((card) => {
            card.classList.toggle('is-current', card.dataset.modeChoice === savedMode);
        });
    }

    function closeModeChooser(instant = false) {
        if (!modeChooserOverlay || modeChooserMandatory) return;
        clearTimeout(modeChooserCloseTimer);
        const hideNow = () => {
            modeChooserOverlay.classList.add('hidden');
            modeChooserOverlay.classList.remove('is-leaving');
            modeChooserOverlay.setAttribute('aria-hidden', 'true');
        };
        if (instant || prefersReducedMotion) {
            hideNow();
            return;
        }
        modeChooserOverlay.classList.add('is-leaving');
        modeChooserCloseTimer = setTimeout(hideNow, 220);
    }

    function needsModeChoice() {
        return !isGuestQrView && !normalizeKeepsakeMode(state?.keepsakeMode);
    }

    modeChooserCloseBtn?.addEventListener('click', () => closeModeChooser());
    modeChooserOverlay?.addEventListener('click', (e) => {
        if (e.target === modeChooserOverlay) closeModeChooser();
    });
    modeChoiceCards.forEach((card) => {
        card.addEventListener('click', () => {
            const chosen = normalizeKeepsakeMode(card.dataset.modeChoice);
            if (chosen) applyModeChoice(chosen);
        });
    });
    modeSwitchBtn?.addEventListener('click', () => openModeChooser({ mandatory: false }));
    document.addEventListener('keydown', (e) => {
        if (modeChooserOverlay && !modeChooserOverlay.classList.contains('hidden')) {
            if (e.key === 'Escape' && !modeChooserMandatory) closeModeChooser();
        }
    });
