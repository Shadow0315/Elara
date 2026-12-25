    function renderCupidSingleEditor() {
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const count = state.cupidPairs.length;
        if (activeCupidEditIdx >= count) activeCupidEditIdx = Math.max(0, count - 1);
        if (activeCupidEditIdx < 0) activeCupidEditIdx = 0;
        cupidVisitedIdx.add(activeCupidEditIdx);
        const pair = state.cupidPairs[activeCupidEditIdx];
        const qErr = Boolean(cupidEditorError && cupidEditorError.idx === activeCupidEditIdx && cupidEditorError.field === 'question');
        const aErr = Boolean(cupidEditorError && cupidEditorError.idx === activeCupidEditIdx && cupidEditorError.field === 'answer');

        totalCupidPairsBadge.textContent = `Question ${activeCupidEditIdx + 1} of ${count} · ${cupidVisitedIdx.size}/${count} checked`;
        prevCupidQuestionBtn.disabled = activeCupidEditIdx === 0;
        nextCupidQuestionBtn.disabled = activeCupidEditIdx >= count - 1;

        cupidSingleQuestionEditor.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider ${group ? 'text-fuchsia-600' : (friend ? 'text-amber-600' : 'text-rose-300')}">${group ? '🎉 Confetti' : (friend ? '🌟 Star' : '💘 Heart')} #${activeCupidEditIdx + 1} · Question ${activeCupidEditIdx + 1} of ${count}</span>
                <div class="flex flex-wrap items-center justify-end gap-1.5">
                    <span class="dice-hint">Click this to generate a new question</span>
                    <button type="button" id="shuffleCurrentCupidBtn" class="idea-btn idea-btn--rose !px-2.5 !py-1 !text-[11px]">
                        <span aria-hidden="true">🎲</span><span>New Question</span>
                    </button>
                    ${count > 1 ? `<button type="button" id="removeCurrentCupidBtn" class="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-medium transition-colors cursor-pointer">Remove</button>` : ''}
                </div>
            </div>
            <div class="grid grid-cols-1 gap-3.5">
                <div class="space-y-1.5">
                    <label for="activeCupidQuestionInput" class="form-label">Question</label>
                    <input type="text" id="activeCupidQuestionInput" value="${escapeHTML(pair.question)}" maxlength="140" placeholder="Enter question"
                        class="form-input${qErr ? ' !border-rose-500 ring-2 ring-rose-500/40' : ''}">
                    ${qErr ? '<p id="activeCupidQuestionError" class="text-[11px] font-semibold text-rose-400">This question is required.</p>' : ''}
                </div>
                <div class="space-y-1.5">
                    <label for="activeCupidAnswerInput" class="form-label">Expected Answer</label>
                    <input type="text" id="activeCupidAnswerInput" value="${escapeHTML(String(pair.answer || '').toUpperCase())}" maxlength="80" placeholder="Enter answer" autocomplete="off"
                        class="form-input uppercase tracking-wide${aErr ? ' !border-rose-500 ring-2 ring-rose-500/40' : ''}">
                    ${aErr ? '<p id="activeCupidAnswerError" class="text-[11px] font-semibold text-rose-400">An expected answer is required.</p>' : ''}
                    <p class="form-hint">Capital letters and spaces don't matter.</p>
                </div>
            </div>
        `;

        const clearCupidFieldError = (field, inputEl) => {
            if (cupidEditorError && cupidEditorError.idx === activeCupidEditIdx && cupidEditorError.field === field) {
                cupidEditorError = null;
            }
            inputEl?.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40');
            document.getElementById(field === 'question' ? 'activeCupidQuestionError' : 'activeCupidAnswerError')?.remove();
        };

        document.getElementById('shuffleCurrentCupidBtn')?.addEventListener('click', () => {
            const cur = state.cupidPairs[activeCupidEditIdx];
            if (!cur) return;
            const pool = isGroupMode() ? GROUP_CUPID_QUESTION_IDEAS : (isFriendMode() ? FRIEND_CUPID_QUESTION_IDEAS : CUPID_QUESTION_IDEAS);
            const candidates = pool.filter((x) => x.question !== cur.question);
            const list = candidates.length ? candidates : pool;
            const idea = list[Math.floor(Math.random() * list.length)];
            cur.question = idea.question;
            cur.answer = String(idea.answer || '').toUpperCase();
            cupidEditorError = null;
            renderCupidSingleEditor();
            syncAll();
            showToast(isGroupMode()
                ? 'New squad question loaded — edit the answer to match your crew!'
                : (isFriendMode()
                    ? 'New friendship question loaded — edit the answer to match you two!'
                    : 'New question idea loaded — edit the answer to match you two!'));
        });

        document.getElementById('activeCupidQuestionInput')?.addEventListener('input', (e) => {
            state.cupidPairs[activeCupidEditIdx].question = e.target.value;
            clearCupidFieldError('question', e.target);
            syncAll();
        });

        document.getElementById('activeCupidAnswerInput')?.addEventListener('input', (e) => {
            const upper = e.target.value.toUpperCase();
            if (e.target.value !== upper) e.target.value = upper;
            state.cupidPairs[activeCupidEditIdx].answer = upper;
            clearCupidFieldError('answer', e.target);
            syncAll();
        });

        document.getElementById('removeCurrentCupidBtn')?.addEventListener('click', () => {
            const removedIdx = activeCupidEditIdx;
            state.cupidPairs.splice(removedIdx, 1);
            const nextVisited = new Set();
            cupidVisitedIdx.forEach((i) => {
                if (i < removedIdx) nextVisited.add(i);
                else if (i > removedIdx) nextVisited.add(i - 1);
            });
            cupidVisitedIdx = nextVisited;
            if (activeCupidEditIdx >= state.cupidPairs.length) {
                activeCupidEditIdx = Math.max(0, state.cupidPairs.length - 1);
            }
            cupidEditorError = null;
            renderCupidSingleEditor();
            syncAll();
            showToast('Question removed.');
        });
    }

    prevCupidQuestionBtn.addEventListener('click', () => {
        if (activeCupidEditIdx > 0) {
            activeCupidEditIdx -= 1;
            renderCupidSingleEditor();
        }
    });

    nextCupidQuestionBtn.addEventListener('click', () => {
        if (activeCupidEditIdx < state.cupidPairs.length - 1) {
            activeCupidEditIdx += 1;
            renderCupidSingleEditor();
        }
    });

    document.getElementById('addCupidPairBtn').addEventListener('click', () => {
        if (state.cupidPairs.length >= MAX_CUPID_PAIRS) {
            showToast(`Maximum of ${MAX_CUPID_PAIRS} ${isGroupMode() ? 'confetti' : (isFriendMode() ? 'stars' : 'hearts')} & questions reached.`, true);
            return;
        }
        const num = state.cupidPairs.length + 1;
        state.cupidPairs.push({
            id: `cp-${Date.now()}-${num}`,
            question: '',
            answer: ''
        });
        activeCupidEditIdx = state.cupidPairs.length - 1;
        cupidEditorError = null;
        renderCupidSingleEditor();
        syncAll();
        showToast(`Question #${num} added — fill in the question and answer.`);
    });

