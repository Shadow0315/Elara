    function renderStepView() {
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
            updateShareAccessUI();
            refreshStudioSubscription(false);
        }
        if (currentStep === 4) positionMemoryBookArrows();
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

    wizardBackBtn.addEventListener('click', () => {
        clearStepInlineErrors();
        clearStepSixErrors();
        transitionToStep(currentStep - 1);
    });
    wizardNextBtn.addEventListener('click', () => {
        if (currentStep === 0) {
            const stepOneErrors = validateStepOneFields();
            if (stepOneErrors.length) { showStepFieldErrors(stepOneErrors); return; }
            clearStepInlineErrors();
        }
        if (currentStep === 1) {
            const quoteErrors = validateSlideshowQuoteFields();
            if (quoteErrors.length) { showStepFieldErrors(quoteErrors); return; }
            clearStepInlineErrors();
        }
        if (currentStep === 2) {
            const soundtrackErrors = validateSoundtrackFields();
            if (soundtrackErrors.length) { showStepFieldErrors(soundtrackErrors); return; }
            clearStepInlineErrors();
        }
        if (currentStep === 3) {
            const err = findCupidValidationError();
            if (err) {
                cupidEditorError = err;
                activeCupidEditIdx = err.idx;
                renderCupidSingleEditor();
                const targetEl = document.getElementById(err.field === 'question' ? 'activeCupidQuestionInput' : 'activeCupidAnswerInput');
                if (targetEl) {
                    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    targetEl.focus({ preventScroll: true });
                }
                showToast(err.field === 'question'
                    ? `Enter a question for Question #${err.idx + 1}.`
                    : `Enter the answer for Question #${err.idx + 1}.`, true);
                return;
            }
            cupidEditorError = null;
            const firstUnvisitedCupid = state.cupidPairs.findIndex((_, i) => !cupidVisitedIdx.has(i));
            if (firstUnvisitedCupid >= 0) {
                activeCupidEditIdx = firstUnvisitedCupid;
                renderCupidSingleEditor();
                syncAll();
                try { document.getElementById('cupidSingleQuestionEditor')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch {}
                showToast(`Check Question #${firstUnvisitedCupid + 1} of ${state.cupidPairs.length} before continuing.`, true);
                return;
            }
        }
        if (currentStep === 4) {
            const memoryErrors = validateMemoryFields();
            if (memoryErrors.length) {
                goToMemoryBookPage(memoryErrors[0].pageIndex ?? 0, { instant: true });
                showStepFieldErrors(memoryErrors);
                return;
            }
            clearStepInlineErrors();
            const firstUnvisitedMemory = state.memories.findIndex((mem) => mem && !memoryVisitedIds.has(mem.id));
            if (firstUnvisitedMemory >= 0) {
                goToMemoryBookPage(firstUnvisitedMemory, { instant: true });
                try { memorySlidesEditorList.querySelector('.mem-book')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch {}
                showToast(`Check ${formatMemoryChapterNumber(firstUnvisitedMemory)} before continuing.`, true);
                return;
            }
        }
        if (currentStep === 5) {
            const stepSixErr = findStepSixValidationError();
            if (stepSixErr) {
                showStepSixValidationError(stepSixErr);
                return;
            }
            clearStepSixErrors();
        }
        transitionToStep(currentStep + 1);
    });

    function updateYouTubeStatus() {
        const ytId = extractYouTubeId(state.youtubeUrl);
        if (ytId) {
            youtubeStatusText.innerHTML = `<span class="text-emerald-400 font-semibold">Music video connected.</span>`;
        } else if (state.youtubeUrl.trim()) {
            youtubeStatusText.innerHTML = `<span class="text-amber-300">Invalid link. Paste a full YouTube URL.</span>`;
        } else {
            youtubeStatusText.innerHTML = `Required — paste a YouTube link.`;
        }
    }

    function syncAll(forceIframeReload = false) {
        autoSaveUserData();
        const url = getResultURL();
        updateYouTubeStatus();
        renderQRPassCard();
        scheduleAutoPublish();
        if (typeof refreshShareLinkIfOpen === 'function') refreshShareLinkIfOpen();
        if (currentStep === TOTAL_STEPS - 1) {
            syncPlayableIframe(forceIframeReload || lastLoadedIframeUrl !== url);
        } else {
            stopAllIframeMedia(true);
        }
    }

    const LR_INVALID_CLASSES = ['!border-rose-500', 'ring-2', 'ring-rose-500/40'];

    function clearStepInlineErrors() {
        document.querySelectorAll('.lr-inline-error').forEach((n) => n.remove());
        document.querySelectorAll('.lr-invalid').forEach((n) => {
            n.classList.remove('lr-invalid', ...LR_INVALID_CLASSES);
        });
    }

    function clearInlineFieldError(el) {
        if (!el) return;
        el.classList.remove('lr-invalid', ...LR_INVALID_CLASSES);
        if (el._lrErrorEl && el._lrErrorEl.parentNode) el._lrErrorEl.remove();
        el._lrErrorEl = null;
    }

    function showInlineFieldError(el, message, anchorEl) {
        if (!el) return;
        el.classList.add('lr-invalid', ...LR_INVALID_CLASSES);
        if (el._lrErrorEl && el._lrErrorEl.isConnected) {
            el._lrErrorEl.textContent = message;
            return;
        }
        const p = document.createElement('p');
        p.className = 'lr-inline-error text-[11px] font-semibold text-rose-400 mt-1';
        p.textContent = message;
        (anchorEl || el).insertAdjacentElement('afterend', p);
        el._lrErrorEl = p;
    }

    function showStepFieldErrors(errors) {
        if (!errors || !errors.length) return;
        clearStepInlineErrors();
        errors.forEach((err) => {
            (err.invalidEls || []).forEach((node) => {
                node?.classList.add('lr-invalid', ...LR_INVALID_CLASSES);
            });
            showInlineFieldError(err.el, err.message, err.anchor);
        });
        const first = errors[0];
        const scrollTarget = first.scrollEl || first.anchor || first.el;
        try { scrollTarget?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch {}
        try { first.el?.focus({ preventScroll: true }); } catch {}
        showToast(first.toast || first.message, true);
    }

    document.addEventListener('input', (e) => {
        const el = e.target;
        if (!el || !el.classList || !el.classList.contains('form-input')) return;
        clearInlineFieldError(el);
        const group = el.closest ? el.closest('[data-lr-group]') : null;
        if (group) {
            group.querySelectorAll('.lr-inline-error').forEach((n) => n.remove());
            group.querySelectorAll('.lr-invalid').forEach((n) => {
                n.classList.remove('lr-invalid', ...LR_INVALID_CLASSES);
            });
        }
    }, true);

    function validateStepOneFields() {
        const errors = [];
        const friend = isFriendMode();
        const group = isGroupMode();
        if (group && !String(groupNameInput?.value ?? state.groupName ?? '').trim()) {
            errors.push({
                el: groupNameInput,
                message: 'Enter your squad name.',
                toast: 'Enter your squad name.'
            });
        }
        if (!group) {
            if (!String(partnerOneInput?.value || '').trim()) {
                errors.push({
                    el: partnerOneInput,
                    message: 'Enter your name.',
                    toast: 'Enter your name.'
                });
            }
            if (!String(partnerTwoInput?.value || '').trim()) {
                errors.push({
                    el: partnerTwoInput,
                    message: friend ? "Enter your friend's name." : "Enter your partner's name.",
                    toast: friend ? "Enter your friend's name." : "Enter your partner's name."
                });
            }
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(state.startDate || '').trim())) {
            const dateMsg = group ? 'Select your squad start date.' : (friend ? 'Select your friendship start date.' : 'Select your start date.');
            errors.push({
                el: startDateInput,
                anchor: document.getElementById('startDatePicker'),
                scrollEl: document.getElementById('startDatePicker'),
                message: dateMsg,
                toast: dateMsg
            });
        }
        if (!String(introQuoteInput?.value || '').trim()) {
            errors.push({ el: introQuoteInput, message: 'Write an intro quote.', toast: 'Write an intro quote.' });
        }
        return errors;
    }

    function validateSlideshowQuoteFields() {
        const errors = [];
        state.slideshowQuotes.forEach((q, idx) => {
            const dateEl = slideshowQuotesEditorList.querySelector(`[data-q-date="${q.id}"]`);
            const textEl = slideshowQuotesEditorList.querySelector(`[data-q-text="${q.id}"]`);
            if (!dateEl || !textEl) return;
            const invalid = [];
            if (!String(dateEl.value || '').trim()) invalid.push(dateEl);
            if (!String(textEl.value || '').trim()) invalid.push(textEl);
            if (!invalid.length) return;
            const missingDate = invalid.includes(dateEl);
            const missingQuote = invalid.includes(textEl);
            let msg = `Complete Quote #${idx + 1}.`;
            if (missingDate && missingQuote) msg = `Enter the date/tag and quote for Quote #${idx + 1}.`;
            else if (missingDate) msg = `Enter the date/tag for Quote #${idx + 1}.`;
            else msg = `Write a quote for Quote #${idx + 1}.`;
            errors.push({
                el: invalid[0],
                invalidEls: invalid,
                anchor: dateEl.parentElement,
                message: msg,
                toast: msg
            });
        });
        return errors;
    }

    function validateSoundtrackFields() {
        const errors = [];
        const rawYtUrl = String(youtubeMusicInput?.value ?? state.youtubeUrl ?? '').trim();
        if (!rawYtUrl) {
            errors.push({ el: youtubeMusicInput, message: 'Enter a YouTube link.', toast: 'Enter a YouTube link.' });
        } else if (!extractYouTubeId(rawYtUrl)) {
            errors.push({ el: youtubeMusicInput, message: 'Invalid YouTube link. Paste a full YouTube URL.', toast: 'Invalid YouTube link. Paste a full YouTube URL.' });
        }
        if (!String(songTitleInput?.value || '').trim()) {
            errors.push({ el: songTitleInput, message: 'Enter the song title.', toast: 'Enter the song title.' });
        }
        if (!String(artistNameInput?.value || '').trim()) {
            errors.push({ el: artistNameInput, message: 'Enter the artist name.', toast: 'Enter the artist name.' });
        }
        return errors;
    }

    function validateMemoryFields() {
        const errors = [];
        state.memories.forEach((mem, idx) => {
            const card = memorySlidesEditorList.querySelector(`.mem-book-page[data-mem-page="${idx}"]`);
            if (!card) return;
            const dateEl = card.querySelector(`[data-mem-date="${mem.id}"]`);
            const titleEl = card.querySelector(`[data-mem-title="${mem.id}"]`);
            const captionEl = card.querySelector(`[data-mem-caption="${mem.id}"]`);
            const invalid = [];
            const missing = [];
            if (!String(dateEl?.value || '').trim()) { invalid.push(dateEl); missing.push('Title'); }
            if (!String(titleEl?.value || '').trim()) { invalid.push(titleEl); missing.push('Headline'); }
            if (!String(captionEl?.value || '').trim()) { invalid.push(captionEl); missing.push('Caption'); }
            if (!invalid.length) return;
            const chapterNo = formatMemoryChapterNumber(idx);
            const msg = `${chapterNo} needs: ${missing.join(', ')}.`;
            errors.push({
                el: invalid[0],
                invalidEls: invalid,
                anchor: dateEl?.parentElement || card,
                pageIndex: idx,
                message: msg,
                toast: msg
            });
        });
        return errors;
    }

    function findCupidValidationError() {
        const pairs = Array.isArray(state.cupidPairs) ? state.cupidPairs : [];
        for (let i = 0; i < pairs.length; i++) {
            const pair = pairs[i] || {};
            if (!String(pair.question || '').trim()) return { idx: i, field: 'question' };
            if (!String(pair.answer || '').trim()) return { idx: i, field: 'answer' };
        }
        return null;
    }

    function clearStepSixErrors() {
        loveNoteInput?.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40');
        loveNoteError?.classList.add('hidden');
        wfWordInputs.forEach((inp) => inp?.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40'));
        wfWordsError?.classList.add('hidden');
    }

    function getWfWordIssue(word) {
        const w = String(word || '').trim().toUpperCase();
        if (!w) return 'missing';
        if (w.length < 3) return 'short';
        if (!/[AEIOU]/.test(w)) return 'novowel';
        return '';
    }

    function getWfWordErrorMessage(issue, idx) {
        if (issue === 'short') return `Word ${idx + 1} is too short — use at least 3 letters.`;
        if (issue === 'novowel') return `Word ${idx + 1} needs a vowel (A, E, I, O, U).`;
        return `Enter word #${idx + 1} (3–9 letters).`;
    }

    function findStepSixValidationError() {
        if (!String(state.loveNote || '').trim()) return { field: 'loveNote' };
        const words = [0, 1, 2].map((i) => cleanWfWord(wfWordInputs[i]?.value ?? state.wordFinderWords?.[i], ''));
        for (let i = 0; i < 3; i++) {
            const issue = getWfWordIssue(words[i]);
            if (issue) return { field: 'wf', idx: i, issue };
        }
        return null;
    }

    function showStepSixValidationError(err) {
        clearStepSixErrors();
        if (err.field === 'loveNote') {
            loveNoteInput?.classList.add('!border-rose-500', 'ring-2', 'ring-rose-500/40');
            loveNoteError?.classList.remove('hidden');
            loveNoteInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            loveNoteInput?.focus({ preventScroll: true });
            showToast(isGroupMode()
                ? 'Write your final squad message.'
                : (isFriendMode()
                    ? 'Write your final friendship message.'
                    : 'Write your final love message.'), true);
            return;
        }
        const invalidIdx = [0, 1, 2].filter((i) => getWfWordIssue(cleanWfWord(wfWordInputs[i]?.value, '')));
        const invalidEls = (invalidIdx.length ? invalidIdx : [err.idx]).map((i) => wfWordInputs[i]);
        invalidEls.forEach((inp) => inp?.classList.add('!border-rose-500', 'ring-2', 'ring-rose-500/40'));
        const message = getWfWordErrorMessage(err.issue || 'missing', err.idx);
        if (wfWordsError) {
            wfWordsError.textContent = message;
            wfWordsError.classList.remove('hidden');
        }
        const target = wfWordInputs[err.idx] || wfWordInputs[0];
        target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target?.focus({ preventScroll: true });
        showToast(message, true);
    }

