    loveNoteInput.addEventListener('input', (e) => {
        state.loveNote = e.target.value;
        charCounter.textContent = `${e.target.value.length} / 260`;
        if (String(e.target.value || '').trim()) {
            loveNoteInput.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40');
            loveNoteError?.classList.add('hidden');
        }
        syncAll();
    });

    document.getElementById('shuffleLoveNoteBtn')?.addEventListener('click', () => {
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const next = pickRandomIdea(group ? GROUP_LOVE_NOTE_IDEAS : (friend ? FRIEND_LOVE_NOTE_IDEAS : LOVE_NOTE_IDEAS), state.loveNote);
        if (!next) return;
        state.loveNote = next;
        loveNoteInput.value = next;
        charCounter.textContent = `${next.length} / 260`;
        syncAll();
        showToast(group ? 'New squad message loaded!' : (friend ? 'New friendship message loaded!' : 'New love letter loaded!'));
    });

    document.getElementById('shuffleWfWordsBtn')?.addEventListener('click', () => {
        const picks = pickDistinctIdeas(isGroupMode() ? GROUP_WF_WORD_IDEAS : (isFriendMode() ? FRIEND_WF_WORD_IDEAS : WF_WORD_IDEAS), 3);
        if (picks.length < 3) return;
        state.wordFinderWords = picks;
        wfWordInputs.forEach((inp, i) => {
            if (inp) inp.value = picks[i];
        });
        wfWordInputs.forEach((inp) => inp?.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40'));
        wfWordsError?.classList.add('hidden');
        syncAll();
        showToast('Fresh word finder words picked!');
    });

    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('hidden')) return;
            state.theme = btn.dataset.theme;
            document.querySelectorAll('.theme-btn').forEach(b => {
                b.classList.toggle('is-active', b === btn);
            });
            syncMemoryBookTheme();
            syncAll();
        });
    });

