(() => {
    const stored = getStoredSession();
    if (!stored || stored.expiredRemote) {
        window.location.replace('../Login/');
        return;
    }
    const username = stored.username;
    if (hasAcceptedTerms(username)) {
        window.location.replace(takePostAuthRedirect('../Studio/'));
        return;
    }

    const overlay = document.getElementById('introOverlay');
    const slides = Array.from(document.querySelectorAll('.intro-slide'));
    const dots = Array.from(document.querySelectorAll('.intro-dot'));
    const startBtn = document.getElementById('introStartBtn');
    const skipBtn = document.getElementById('introSkipBtn');
    const prevBtn = document.getElementById('introPrevBtn');
    const nextBtn = document.getElementById('introNextBtn');
    const termsCheckbox = document.getElementById('introTermsCheckbox');
    const termsHint = document.getElementById('introTermsHint');
    const sampleVideo = document.getElementById('introSampleVideo');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const INTRO_FADE_MS = prefersReducedMotion ? 0 : 240;
    const LAST_INDEX = slides.length - 1;

    let introIndex = 0;
    let introFadeTimer = null;
    let leaving = false;

    function updateDots(idx) {
        dots.forEach((dot, i) => {
            dot.classList.toggle('is-active', i === idx);
            dot.classList.toggle('is-done', i < idx);
            dot.classList.remove('is-timed');
        });
    }

    function updateNav() {
        if (prevBtn) prevBtn.disabled = introIndex <= 0;
        if (nextBtn) nextBtn.disabled = introIndex >= LAST_INDEX;
    }

    function goToSlide(nextIdx) {
        if (leaving || nextIdx < 0 || nextIdx > LAST_INDEX) return;
        if (nextIdx === introIndex) return;
        clearTimeout(introFadeTimer);

        if (introIndex === LAST_INDEX && sampleVideo && !sampleVideo.paused) {
            sampleVideo.pause();
        }

        slides.forEach((slide) => slide.classList.remove('is-active'));
        introIndex = nextIdx;
        updateDots(introIndex);
        updateNav();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

        if (prefersReducedMotion) {
            slides[introIndex]?.classList.add('is-active');
            return;
        }
        introFadeTimer = setTimeout(() => {
            slides[introIndex]?.classList.add('is-active');
        }, INTRO_FADE_MS);
    }

    termsCheckbox?.addEventListener('change', () => {
        const accepted = termsCheckbox.checked;
        if (startBtn) startBtn.disabled = !accepted;
        if (termsHint) termsHint.classList.toggle('hidden', accepted);
        if (accepted) termsHint?.classList.remove('is-shaking');
    });

    startBtn?.addEventListener('click', () => {
        if (leaving) return;
        if (!termsCheckbox?.checked) {
            termsHint?.classList.remove('hidden', 'is-shaking');
            void termsHint?.offsetWidth;
            termsHint?.classList.add('is-shaking');
            return;
        }
        leaving = true;
        if (sampleVideo && !sampleVideo.paused) sampleVideo.pause();
        saveTermsConsent(username);

        const goStudio = () => window.location.replace(takePostAuthRedirect('../Studio/?fromIntro=1'));
        if (prefersReducedMotion) {
            goStudio();
            return;
        }
        overlay?.classList.add('is-leaving');
        setTimeout(goStudio, 420);
    });

    skipBtn?.addEventListener('click', () => {
        if (introIndex !== LAST_INDEX) {
            goToSlide(LAST_INDEX);
        } else {
            document.getElementById('introTermsTitle')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
        }
    });
    prevBtn?.addEventListener('click', () => goToSlide(introIndex - 1));
    nextBtn?.addEventListener('click', () => goToSlide(introIndex + 1));
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => goToSlide(i));
    });

    document.addEventListener('keydown', (e) => {
        if (leaving) return;
        if (e.key === 'ArrowRight') goToSlide(introIndex + 1);
        else if (e.key === 'ArrowLeft') goToSlide(introIndex - 1);
    });

    window.addEventListener('pagehide', () => {
        if (sampleVideo && !sampleVideo.paused) sampleVideo.pause();
    });

    updateDots(0);
    updateNav();
})();
