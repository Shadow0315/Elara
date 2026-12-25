    function renderSlideshowQuotesEditor() {
        slideshowQuotesEditorList.innerHTML = '';
        totalQuotesBadge.textContent = `${state.slideshowQuotes.length} / ${MAX_QUOTES} Quotes`;
        const addQuoteBtn = document.getElementById('addSlideshowQuoteBtn');
        if (addQuoteBtn) {
            const atMax = state.slideshowQuotes.length >= MAX_QUOTES;
            addQuoteBtn.disabled = atMax;
            addQuoteBtn.classList.toggle('opacity-40', atMax);
            addQuoteBtn.classList.toggle('cursor-not-allowed', atMax);
        }

        state.slideshowQuotes.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3';
            row.dataset.lrGroup = 'quote';
            row.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-amber-300">Slide Quote #${idx + 1}</span>
                    <div class="flex flex-wrap items-center justify-end gap-1.5">
                        <span class="dice-hint">Click this to generate a new quote</span>
                        <button type="button" data-q-shuffle="${item.id}" class="q-shuffle-btn idea-btn !px-2.5 !py-1 !text-[11px]" title="New quote idea"><span aria-hidden="true">🎲</span><span>New Quote</span></button>
                        <button type="button" data-q-up="${idx}" ${idx === 0 ? 'disabled' : ''} class="q-up-btn px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs text-slate-200 transition-colors cursor-pointer" title="Move Up">↑</button>
                        <button type="button" data-q-down="${idx}" ${idx === state.slideshowQuotes.length - 1 ? 'disabled' : ''} class="q-down-btn px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs text-slate-200 transition-colors cursor-pointer" title="Move Down">↓</button>
                        ${state.slideshowQuotes.length > 1 ? `<button type="button" data-q-del="${item.id}" class="q-del-btn px-2.5 py-0.5 rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs transition-colors cursor-pointer">Remove</button>` : ''}
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input type="text" data-q-date="${item.id}" value="${escapeHTML(item.date)}" maxlength="40" placeholder="Date / Tag"
                        class="q-date-input form-input form-input--sm sm:col-span-4">
                    <input type="text" data-q-text="${item.id}" value="${escapeHTML(item.quote)}" maxlength="130" placeholder="Write a quote"
                        class="q-text-input form-input form-input--sm sm:col-span-8">
                </div>
            `;
            slideshowQuotesEditorList.appendChild(row);
        });

        document.querySelectorAll('.q-date-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const q = state.slideshowQuotes.find(x => x.id === e.target.dataset.qDate);
                if (q) { q.date = e.target.value; syncAll(); }
            });
        });
        document.querySelectorAll('.q-text-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const q = state.slideshowQuotes.find(x => x.id === e.target.dataset.qText);
                if (q) { q.quote = e.target.value; syncAll(); }
            });
        });
        document.querySelectorAll('.q-up-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.qUp, 10);
                if (i > 0) {
                    [state.slideshowQuotes[i - 1], state.slideshowQuotes[i]] = [state.slideshowQuotes[i], state.slideshowQuotes[i - 1]];
                    renderSlideshowQuotesEditor(); syncAll();
                }
            });
        });
        document.querySelectorAll('.q-down-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.qDown, 10);
                if (i < state.slideshowQuotes.length - 1) {
                    [state.slideshowQuotes[i], state.slideshowQuotes[i + 1]] = [state.slideshowQuotes[i + 1], state.slideshowQuotes[i]];
                    renderSlideshowQuotesEditor(); syncAll();
                }
            });
        });
        document.querySelectorAll('.q-del-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.slideshowQuotes = state.slideshowQuotes.filter(x => x.id !== btn.dataset.qDel);
                renderSlideshowQuotesEditor(); syncAll();
                showToast('Quote removed.');
            });
        });
        document.querySelectorAll('.q-shuffle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const q = state.slideshowQuotes.find(x => x.id === btn.dataset.qShuffle);
                if (!q) return;
                const pool = isGroupMode() ? GROUP_SLIDESHOW_QUOTE_IDEAS : (isFriendMode() ? FRIEND_SLIDESHOW_QUOTE_IDEAS : SLIDESHOW_QUOTE_IDEAS);
                const candidates = pool.filter(x => x.quote !== q.quote);
                const list = candidates.length ? candidates : pool;
                const idea = list[Math.floor(Math.random() * list.length)];
                q.date = idea.date;
                q.quote = idea.quote;
                renderSlideshowQuotesEditor(); syncAll();
                showToast('New quote idea loaded!');
            });
        });
    }

    document.getElementById('addSlideshowQuoteBtn').addEventListener('click', () => {
        if (state.slideshowQuotes.length >= MAX_QUOTES) {
            showToast(`Maximum of ${MAX_QUOTES} slideshow quotes reached.`, true);
            return;
        }
        const num = state.slideshowQuotes.length + 1;
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const idea = pickDistinctIdeas(group ? GROUP_SLIDESHOW_QUOTE_IDEAS : (friend ? FRIEND_SLIDESHOW_QUOTE_IDEAS : SLIDESHOW_QUOTE_IDEAS), 1)[0];
        state.slideshowQuotes.push({
            id: `q-${Date.now()}`,
            date: idea?.date || `MOMENT 0${num}`,
            quote: idea?.quote || (group
                ? 'Every hangout with the squad turns into a memory worth keeping forever.'
                : (friend
                    ? 'Every moment with a good friend becomes a memory worth keeping forever.'
                    : 'Every moment with you is a memory worth keeping forever.'))
        });
        renderSlideshowQuotesEditor();
        syncAll();
        showToast(`Slideshow quote #${num} added!`);
    });


    introQuoteInput.addEventListener('input', (e) => { state.introQuote = e.target.value; syncAll(); });
    showZodiacToggle.addEventListener('change', (e) => { state.showZodiac = e.target.checked; syncAll(); });
    enableKenBurnsToggle.addEventListener('change', (e) => { state.enableKenBurns = e.target.checked; syncAll(); });
    document.getElementById('shuffleIntroQuoteBtn')?.addEventListener('click', () => {
        const next = pickRandomIdea(isGroupMode() ? GROUP_INTRO_QUOTE_IDEAS : (isFriendMode() ? FRIEND_INTRO_QUOTE_IDEAS : INTRO_QUOTE_IDEAS), state.introQuote);
        if (!next) return;
        state.introQuote = next;
        introQuoteInput.value = next;
        clearInlineFieldError(introQuoteInput);
        syncAll();
        showToast('New intro quote loaded!');
    });

