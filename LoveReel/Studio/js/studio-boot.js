(async () => {
    const STEP_FILES = [
        'steps/step-01-basics.html',
        'steps/step-02-quotes.html',
        'steps/step-03-music.html',
        'steps/step-04-cupid.html',
        'steps/step-05-memory.html',
        'steps/step-06-message.html',
        'steps/step-07-preview.html'
    ];
    // studio-mode.js must run before studio-state.js: state initialisation calls normalizeKeepsakeMode().
    const SCRIPT_FILES = [
        'js/studio-data.js',
        'js/studio-dom.js',
        'js/studio-utils.js',
        'js/studio-mode.js',
        'js/studio-state.js',
        'js/studio-modes-ui.js',
        'js/studio-account.js',
        'js/studio-preview.js',
        'js/studio-wizard.js',
        'js/studio-step-01-basics.js',
        'js/studio-step-02-quotes.js',
        'js/studio-step-03-music.js',
        'js/studio-step-04-cupid.js',
        'js/studio-step-05-memory.js',
        'js/studio-step-06-message.js',
        'js/studio-pro.js',
        'js/studio-step-07-share.js',
        'js/studio-init.js'
    ];

    const loadingEl = document.getElementById('studioLoading');
    const errorEl = document.getElementById('studioLoadError');
    const errorTextEl = document.getElementById('studioLoadErrorText');
    const stepsHost = document.getElementById('studioSteps');
    const workspace = document.getElementById('mainAppWorkspace');
    const wizardNav = document.getElementById('wizardNav');

    function showLoadError(detail) {
        if (loadingEl) loadingEl.classList.add('hidden');
        if (stepsHost) stepsHost.classList.add('hidden');
        if (wizardNav) wizardNav.classList.add('hidden');
        if (workspace) workspace.classList.remove('hidden');
        if (errorEl) errorEl.classList.remove('hidden');
        if (detail && errorTextEl) {
            errorTextEl.textContent = `${detail} Open LoveReel through its web address (http/https) — opening Studio/index.html directly from a folder will not work.`;
        }
    }

    document.getElementById('studioLoadRetryBtn')?.addEventListener('click', () => window.location.reload());

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const el = document.createElement('script');
            el.src = src;
            el.async = false;
            el.onload = () => resolve();
            el.onerror = () => reject(new Error(`Could not load ${src}`));
            document.body.appendChild(el);
        });
    }

    try {
        const htmlParts = await Promise.all(STEP_FILES.map(async (file) => {
            const res = await fetch(file, { cache: 'no-store' });
            if (!res.ok) throw new Error(`Could not load ${file} (HTTP ${res.status})`);
            return res.text();
        }));
        if (stepsHost) stepsHost.innerHTML = htmlParts.join('\n');
        if (loadingEl) loadingEl.classList.add('hidden');
        if (wizardNav) wizardNav.classList.remove('hidden');
        for (const src of SCRIPT_FILES) {
            await loadScript(src);
        }
        if (typeof initStudioApp !== 'function') {
            throw new Error('Studio scripts did not initialise.');
        }
        initStudioApp();
    } catch (err) {
        console.error(err);
        showLoadError(err && err.message ? `(${err.message})` : '');
    }
})();
