    const stepPanels = Array.from(document.querySelectorAll('.wizard-step'));
    const TOTAL_STEPS = stepPanels.length;
    let currentStep = 0;
    let isTransitioningStep = false;
    let isInCenteredWholeModal = false;
    let isGuestQrView = false;
    let quotaToastShown = false;
    let activeShareId = '';


    const mainAppWorkspace = document.getElementById('mainAppWorkspace');
    const logoutBtn = document.getElementById('logoutBtn');

    const stepCounterBadge = document.getElementById('stepCounterBadge');
    const wizardProgressFill = document.getElementById('wizardProgressFill');
    const wizardBackBtn = document.getElementById('wizardBackBtn');
    const wizardNextBtn = document.getElementById('wizardNextBtn');

    const startDateInput = document.getElementById('startDateInput');
    const startDateToggleBtn = document.getElementById('startDateToggleBtn');
    const startDateCalendar = document.getElementById('startDateCalendar');
    const zodiacAutoEmoji = document.getElementById('zodiacAutoEmoji');
    const zodiacAutoName = document.getElementById('zodiacAutoName');
    const partnerOneInput = document.getElementById('partnerOneInput');
    const partnerTwoInput = document.getElementById('partnerTwoInput');
    const pairFieldsRow = document.getElementById('pairFieldsRow');
    const groupNameField = document.getElementById('groupNameField');
    const groupNameInput = document.getElementById('groupNameInput');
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
    const loveNoteError = document.getElementById('loveNoteError');
    const wfWordsError = document.getElementById('wfWordsError');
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
    const MEMORY_BOOK_FOLD_MS = 760;
    let memoryBookIndex = 0;
    let memoryBookTurning = false;
    let memoryBookTurnToken = 0;
    let memoryVisitedIds = new Set();

    const inlineStageSlot = document.getElementById('inlineStageSlot');
    const wholeScreenCenterModal = document.getElementById('wholeScreenCenterModal');
    const wholeScreenStageSlot = document.getElementById('wholeScreenStageSlot');
    const wholeScreenModalBody = document.getElementById('wholeScreenModalBody');
    const closeWholeScreenModalBtn = document.getElementById('closeWholeScreenModalBtn');
    const livePreviewScrollFrame = document.getElementById('livePreviewScrollFrame');
    const previewStageInner = document.getElementById('previewStageInner');
    const playableRewindIframe = document.getElementById('playableRewindIframe');
    const replayPreviewBtn = document.getElementById('replayPreviewBtn');

    const modeSwitchBtn = document.getElementById('modeSwitchBtn');
    const modeSwitchIcon = document.getElementById('modeSwitchIcon');
    const modeSwitchLabel = document.getElementById('modeSwitchLabel');
    const modeChooserOverlay = document.getElementById('modeChooserOverlay');
    const modeChooserCloseBtn = document.getElementById('modeChooserCloseBtn');
    const modeChoiceCards = Array.from(document.querySelectorAll('.mode-choice-card'));

    const qrPassTitle = document.getElementById('qrPassTitle');
    const qrPassYear = document.getElementById('qrPassYear');
    const qrPassSubtitle = document.getElementById('qrPassSubtitle');
    const qrPassQuote = document.getElementById('qrPassQuote');
    const qrPassHeader = document.getElementById('qrPassHeader');
    const qrPassFooterLeft = document.getElementById('qrPassFooterLeft');
    const qrPassFooterRight = document.getElementById('qrPassFooterRight');
    const keepsakeQrCodeEl = document.getElementById('keepsakeQrCode');

    let currentUser = '';
    let qrRenderSeq = 0;
    let idleLogoutInterval = null;
    let lastIdleActivityAt = 0;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let modeChooserMandatory = false;
    let pendingStyleChoice = false;
    let modeChooserCloseTimer = null;
    let accountHydratePending = false;
    let accountHydratePromise = null;
    let sessionLocalSavedAt = 0;
