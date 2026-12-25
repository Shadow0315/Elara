    const MEMORY_CAPTION_TOPICS = [
        { re: /\b(coffee|cafe|caf[eé]|latte|mocha|kapeng|brewed?)\b/i, headline: 'Coffee Dates & Endless Conversations', caption: 'Coffee dates with you hit different — just the two of us, warm cups, and hours that felt like minutes.' },
        { re: /\b(beach|sea|ocean|island|sand|waves?|swim)\b/i, headline: 'Salt Air & Sandy Feet', caption: 'Sun, sand, and your hand in mine — the beach with you is my favorite kind of paradise.' },
        { re: /\b(movie|cinema|netflix|film|series|watch)\b/i, headline: 'Movie Nights & Shared Popcorn', caption: 'Curled up next to you for movie night — honestly, I spent half the film just smiling at you.' },
        { re: /\b(dinner|lunch|supper|eat|food|resto|restaurant|ramen|pizza|burger|milk tea)\b/i, headline: 'Dinner Dates & Full Hearts', caption: 'Sharing a meal with you turns an ordinary table into my favorite place in the world.' },
        { re: /\b(birthday|bday|born)\b/i, headline: 'Another Year of Celebrating You', caption: 'Celebrating another year of you — the world got luckier the day you were born, and so did I.' },
        { re: /\b(anniversary|monthsary|months?|years?)\b/i, headline: 'Still Choosing You, Every Day', caption: 'Another chapter of us — and I would still choose you in every single lifetime.' },
        { re: /\b(travel|trip|road|ride|flight|vacation|tour|island hopping)\b/i, headline: 'Windows Down, Music Up', caption: 'Every road and every trip feels like home as long as you are sitting right beside me.' },
        { re: /\b(rain|rainy|storm|umbrella)\b/i, headline: 'Cozy Blankets & Warm Cups', caption: 'Rainy days with you are my favorite — cozy blankets, slow moments, and your warmth beside me.' },
        { re: /\b(sunset|sunrise|view|sky|stargaz)/i, headline: 'Golden Skies & You Beside Me', caption: 'Watching the sky change colors next to you — even the sunset cannot compete with you.' },
        { re: /\b(park|walk|stroll|garden|picnic)\b/i, headline: 'Slow Walks & Long Talks', caption: 'A quiet walk together, hand in hand — the simplest moments with you are always the best.' },
        { re: /\b(concert|music|song|karaoke|sing|gig)\b/i, headline: 'Our Playlist, Live and Loud', caption: 'Music sounds sweeter when I am sharing it with you — our playlist is basically our soundtrack.' },
        { re: /\b(game|gaming|arcade|board ?game|billiard|bowling)\b/i, headline: 'Game Nights & Friendly Rivalry', caption: 'Game nights with you get competitive, messy, and endlessly fun — I love every second of it.' },
        { re: /\b(mall|shop|shopping|bazaar|market)\b/i, headline: 'Mall Walks & Shared Snacks', caption: 'A day out together — window shopping, snacks, and a hundred laughs along the way.' },
        { re: /\b(call|video ?call|chat|talk|text|videocall)\b/i, headline: 'Calls That Felt Like Home', caption: 'Even from afar, your voice is my favorite sound — every call with you feels like coming home.' },
        { re: /\b(flower|flowers|bouquet|gift|surprise|roses?)\b/i, headline: 'Little Surprises, Big Smiles', caption: 'A little surprise, a heartfelt moment — you always know how to make me feel so loved.' },
        { re: /\b(morning|breakfast|brunch|sunrise)\b/i, headline: 'Lazy Mornings & Slow Coffee', caption: 'Slow mornings and shared breakfasts with you — the sweetest way to start any day.' },
        { re: /\b(night|late|midnight|stargaz)\b/i, headline: 'Late Nights & Deeper Talks', caption: 'Late-night talks with you are my favorite therapy — the hours fly by and my heart stays full.' },
        { re: /\b(holiday|christmas|valentine|new ?year|halloween|thanksgiving)\b/i, headline: 'Holiday Cheer With My Favorite Person', caption: 'Celebrating the season with you makes everything feel brighter, warmer, and a little more magical.' },
        { re: /\b(home|house|family|bonding|living)\b/i, headline: 'Home Is Wherever You Are', caption: 'With you, every place feels like home — and every ordinary moment turns into a treasure.' }
    ];

    const FRIEND_MEMORY_CAPTION_TOPICS = [
        { re: /\b(coffee|cafe|caf[eé]|latte|mocha|kapeng|brewed?)\b/i, headline: 'Coffee Runs & Endless Conversations', caption: 'Coffee runs with you hit different — two warm cups, one shared snack, and stories that never ran out.' },
        { re: /\b(beach|sea|ocean|island|sand|waves?|swim)\b/i, headline: 'Salt Air & Bestie Selfies', caption: 'Sun, sand, and my favorite person to photobomb — the beach with you is always a good idea.' },
        { re: /\b(movie|cinema|netflix|film|series|watch)\b/i, headline: 'Movie Nights & Shared Popcorn', caption: 'Curled up next to you for movie night — half the time we talked through the film and laughed even harder.' },
        { re: /\b(dinner|lunch|supper|eat|food|resto|restaurant|ramen|pizza|burger|milk tea)\b/i, headline: 'Good Food, Better Company', caption: 'Sharing a meal with you turns an ordinary table into the loudest, happiest table in the room.' },
        { re: /\b(birthday|bday|born)\b/i, headline: 'Another Year of Celebrating You', caption: 'Celebrating another year of you — the world got a little brighter the day you were born, and so did I.' },
        { re: /\b(anniversary|monthsary|months?|years?)\b/i, headline: 'Still the Best Team, Every Year', caption: 'Another year of friendship in the books — and I would still pick you as my person every single time.' },
        { re: /\b(travel|trip|road|ride|flight|vacation|tour|island hopping)\b/i, headline: 'Windows Down, Playlist Loud', caption: 'Every road and every trip feels like an adventure as long as you are in the passenger seat.' },
        { re: /\b(rain|rainy|storm|umbrella)\b/i, headline: 'Cozy Talks While It Poured', caption: 'Rainy days with you are the best — cozy corners, slow talks, and laughing at the weather outside.' },
        { re: /\b(sunset|sunrise|view|sky|stargaz)/i, headline: 'Golden Skies & Good Company', caption: 'Watching the sky change colors next to you — even the sunset knows how to share the spotlight.' },
        { re: /\b(park|walk|stroll|garden|picnic)\b/i, headline: 'Slow Walks & Long Talks', caption: 'A quiet walk and a long conversation — the simplest moments with you are always the best.' },
        { re: /\b(concert|music|song|karaoke|sing|gig)\b/i, headline: 'Our Playlist, Live and Loud', caption: 'Music sounds better when I am sharing it with you — our playlist is basically our friendship soundtrack.' },
        { re: /\b(game|gaming|arcade|board ?game|billiard|bowling)\b/i, headline: 'Game Nights & Friendly Rivalry', caption: 'Game nights with you get competitive, messy, and endlessly fun — I love every second of it.' },
        { re: /\b(mall|shop|shopping|bazaar|market)\b/i, headline: 'Mall Days & Shared Snacks', caption: 'A day out together — window shopping, snacks, and a hundred inside jokes along the way.' },
        { re: /\b(call|video ?call|chat|talk|text|videocall)\b/i, headline: 'Calls That Never Get Boring', caption: 'Near or far, a call with you always turns a boring day around — we could talk for hours and never run out.' },
        { re: /\b(flower|flowers|bouquet|gift|surprise|roses?)\b/i, headline: 'Little Surprises, Big Smiles', caption: 'A little surprise, a heartfelt moment — you always know how to show up for the people you care about.' },
        { re: /\b(morning|breakfast|brunch|sunrise)\b/i, headline: 'Slow Mornings & Big Plans', caption: 'Slow mornings and big plans with you — the sweetest way to start any day.' },
        { re: /\b(night|late|midnight|stargaz)\b/i, headline: 'Late Nights & Deeper Talks', caption: 'Late-night talks with you are the best kind of therapy — the hours fly by and the friendship grows deeper.' },
        { re: /\b(holiday|christmas|valentine|new ?year|halloween|thanksgiving)\b/i, headline: 'Holiday Cheer With My Favorite People', caption: 'Celebrating the season with you makes everything feel brighter, warmer, and a little more magical.' },
        { re: /\b(home|house|family|bonding|living)\b/i, headline: 'Home Is Where the Besties Are', caption: 'With you, every place feels like home — and every ordinary moment turns into a treasure.' }
    ];

    const GROUP_MEMORY_CAPTION_TOPICS = [
        { re: /\b(coffee|cafe|caf[eé]|latte|mocha|kapeng|brewed?)\b/i, headline: 'Cafe Runs & Endless Chatter', caption: 'Cafe runs with the squad hit different — one small table, too many drinks, and stories that never ran out.' },
        { re: /\b(beach|sea|ocean|island|sand|waves?|swim)\b/i, headline: 'Salt Air & Group Selfies', caption: 'Sun, sand, and the whole crew photobombing — the beach with the squad is always a good idea.' },
        { re: /\b(movie|cinema|netflix|film|series|watch)\b/i, headline: 'Movie Nights & Shared Popcorn', caption: 'Movie night with the squad means half the film was commentary and the other half was laughing at each other.' },
        { re: /\b(dinner|lunch|supper|eat|food|resto|restaurant|ramen|pizza|burger|milk tea)\b/i, headline: 'One Table, Endless Orders', caption: 'Sharing a meal with the squad turns an ordinary table into the loudest, happiest table in the room.' },
        { re: /\b(birthday|bday|born)\b/i, headline: 'Another Year of Celebrating You', caption: 'Celebrating another year of you — the whole squad showed up loud, and we would not have it any other way.' },
        { re: /\b(anniversary|monthsary|months?|years?)\b/i, headline: 'Still the Best Squad, Every Year', caption: 'Another year of the squad in the books — and we would still pick this group every single time.' },
        { re: /\b(travel|trip|road|ride|flight|vacation|tour|island hopping)\b/i, headline: 'Windows Down, Playlist Loud', caption: 'Every road and every trip is an adventure when the whole squad is packed in and singing along.' },
        { re: /\b(rain|rainy|storm|umbrella)\b/i, headline: 'Cozy Talks While It Poured', caption: 'Rainy days with the squad are the best — cozy corners, slow talks, and laughing at the weather outside.' },
        { re: /\b(sunset|sunrise|view|sky|stargaz)/i, headline: 'Golden Skies & Good Company', caption: 'Watching the sky change colors with the whole crew — even the sunset knows how to share the spotlight.' },
        { re: /\b(park|walk|stroll|garden|picnic)\b/i, headline: 'Slow Walks & Long Talks', caption: 'A quiet walk and a long conversation with the squad — the simplest moments are always the best.' },
        { re: /\b(concert|music|song|karaoke|sing|gig)\b/i, headline: 'Our Playlist, Live and Loud', caption: 'Music sounds better with the squad around — nobody hits the notes, but together we sound like a concert.' },
        { re: /\b(game|gaming|arcade|board ?game|billiard|bowling)\b/i, headline: 'Game Nights & Friendly Rivalry', caption: 'Game nights with the squad get competitive, messy, and endlessly fun — someone is always accusing someone of cheating.' },
        { re: /\b(mall|shop|shopping|bazaar|market)\b/i, headline: 'Mall Days & Shared Snacks', caption: 'A day out with the whole crew — half of us shop, half of us snack, and everyone is laughing.' },
        { re: /\b(call|video ?call|chat|talk|text|videocall)\b/i, headline: 'Group Chats That Never Sleep', caption: 'Near or far, the group chat always lights up — hundreds of messages and zero context, the way we like it.' },
        { re: /\b(flower|flowers|bouquet|gift|surprise|roses?)\b/i, headline: 'Little Surprises, Big Smiles', caption: 'A little surprise, a loud greeting — the squad always knows how to show up for each other.' },
        { re: /\b(morning|breakfast|brunch|sunrise)\b/i, headline: 'Slow Mornings & Big Plans', caption: 'Slow mornings and big plans with the squad — the sweetest way to start any day.' },
        { re: /\b(night|late|midnight|stargaz)\b/i, headline: 'Late Nights & Deeper Talks', caption: 'Late-night talks with the squad are the best kind of therapy — the hours fly by and the bond grows deeper.' },
        { re: /\b(holiday|christmas|valentine|new ?year|halloween|thanksgiving)\b/i, headline: 'Holiday Cheer With the Whole Squad', caption: 'Celebrating the season with the crew makes everything feel brighter, louder, and a little more magical.' },
        { re: /\b(home|house|family|bonding|living)\b/i, headline: 'Home Is Where the Squad Is', caption: 'With this group, every place feels like home — and every ordinary moment turns into a treasure.' }
    ];

    function buildAutoMemoryHeadline(title) {
        const cleanTitle = normalizeMemoryImageTitle(title);
        if (!cleanTitle) return '';
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const topics = group ? GROUP_MEMORY_CAPTION_TOPICS : (friend ? FRIEND_MEMORY_CAPTION_TOPICS : MEMORY_CAPTION_TOPICS);
        const topic = topics.find((t) => t.re.test(cleanTitle));
        if (topic?.headline) return topic.headline;
        const fallback = group
            ? (/^(our|the|a|an|my)\b/i.test(cleanTitle)
                ? `${cleanTitle} — A Squad Memory`
                : `Our ${cleanTitle} Squad Adventure`)
            : (friend
                ? (/^(our|the|a|an|my)\b/i.test(cleanTitle)
                    ? `${cleanTitle} — A Friendship Memory`
                    : `Our ${cleanTitle} Adventure`)
                : (/^(our|the|a|an|my)\b/i.test(cleanTitle)
                    ? `${cleanTitle} — A Memory to Keep`
                    : `The Story of Our ${cleanTitle}`));
        return fallback.length > 45 ? `${fallback.slice(0, 42)}...` : fallback;
    }

    function buildAutoMemoryCaption(title) {
        const cleanTitle = normalizeMemoryImageTitle(title);
        if (!cleanTitle) return '';
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const topics = group ? GROUP_MEMORY_CAPTION_TOPICS : (friend ? FRIEND_MEMORY_CAPTION_TOPICS : MEMORY_CAPTION_TOPICS);
        const topic = topics.find((t) => t.re.test(cleanTitle));
        if (topic) return topic.caption;
        const fallback = group
            ? `Every time I think about "${cleanTitle}", I cannot help but smile — another favorite memory with the whole squad.`
            : (friend
                ? `Every time I think about "${cleanTitle}", I cannot help but smile — another favorite memory with my favorite people.`
                : `Every time I think about "${cleanTitle}", I cannot help but smile — another favorite memory with you that I would happily relive.`);
        return fallback.length > 180 ? `${fallback.slice(0, 177)}...` : fallback;
    }

    function getMemoryBookTheme() {
        return state.theme || DEFAULT_THEME_BY_MODE[getKeepsakeMode()] || 'spotify';
    }

    function syncMemoryBookTheme() {
        const book = memorySlidesEditorList.querySelector('.mem-book');
        if (book) book.dataset.bookTheme = getMemoryBookTheme();
    }

    function applyMemoryBookActivePage(idx) {
        memoryBookIndex = Math.max(0, Math.min(idx, Math.max(0, state.memories.length - 1)));
        const activeMem = state.memories[memoryBookIndex];
        if (activeMem) memoryVisitedIds.add(activeMem.id);
        updateMemoryBookNav();
    }

    function updateMemoryBookNav() {
        const book = memorySlidesEditorList.querySelector('.mem-book');
        if (!book) return;
        const total = state.memories.length;
        const idx = Math.max(0, Math.min(memoryBookIndex, total - 1));
        const prevBtn = book.querySelector('.mem-book-arrow--prev');
        const nextBtn = book.querySelector('.mem-book-arrow--next');
        if (prevBtn) prevBtn.disabled = memoryBookTurning || idx <= 0;
        if (nextBtn) nextBtn.disabled = memoryBookTurning || idx >= total - 1;
        book.querySelectorAll('.mem-book-dot').forEach((dot) => {
            const dotIdx = parseInt(dot.dataset.memDot, 10);
            const active = dotIdx === idx;
            dot.classList.toggle('is-active', active);
            dot.classList.toggle('is-done', dotIdx < idx);
            dot.setAttribute('aria-current', active ? 'page' : 'false');
        });
        book.querySelectorAll('.mem-book-page').forEach((page) => {
            const active = parseInt(page.dataset.memPage, 10) === idx;
            page.classList.toggle('is-active', active);
            page.setAttribute('aria-hidden', active ? 'false' : 'true');
        });
        const counter = book.querySelector('.mem-book-counter');
        if (counter && total > 0) counter.textContent = `Page ${idx + 1} of ${total} · ${formatMemoryChapterNumber(idx)}`;
        positionMemoryBookArrows(book);
    }

    function positionMemoryBookArrows(book) {
        const target = book || memorySlidesEditorList.querySelector('.mem-book');
        if (!target || !target.isConnected) return;
        const stage = target.querySelector('.mem-book-stage');
        if (!stage) return;
        if (!window.matchMedia('(max-width: 767px)').matches || stage.offsetParent === null) {
            stage.style.removeProperty('--mb-arrow-top');
            return;
        }
        const page = target.querySelector('.mem-book-page.is-active');
        if (!page) return;
        const photoEl = [page.querySelector('.mem-book-photo'), page.querySelector('.mem-book-photo-frame')]
            .find((el) => el && el.getBoundingClientRect().height > 0);
        if (!photoEl) return;
        const photoRect = photoEl.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        const centerY = photoRect.top + photoRect.height / 2 - (stageRect.top + (stage.clientTop || 0));
        stage.style.setProperty('--mb-arrow-top', `${Math.round(centerY)}px`);
    }

    let memoryArrowFrame = 0;
    let memoryBookResizeObserver = null;
    function scheduleMemoryBookArrowPosition() {
        if (memoryArrowFrame) return;
        memoryArrowFrame = window.requestAnimationFrame(() => {
            memoryArrowFrame = 0;
            positionMemoryBookArrows();
        });
    }
    window.addEventListener('resize', scheduleMemoryBookArrowPosition);
    window.addEventListener('orientationchange', scheduleMemoryBookArrowPosition);

    function clearMemoryBookFold(book) {
        if (!book) return;
        book.querySelectorAll('.mem-book-sheet').forEach((el) => el.remove());
        book.classList.remove('is-turning');
        delete book.dataset.turnDir;
    }

    function cloneMemoryBookLeaf(leaf) {
        const clone = leaf.cloneNode(true);
        if (clone.id) clone.removeAttribute('id');
        clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
        clone.querySelectorAll('[for]').forEach((el) => el.removeAttribute('for'));
        const origFields = leaf.querySelectorAll('input, textarea');
        const cloneFields = clone.querySelectorAll('input, textarea');
        origFields.forEach((orig, i) => {
            const target = cloneFields[i];
            if (!target) return;
            if (orig.tagName === 'INPUT' && (orig.type === 'file' || orig.type === 'hidden')) return;
            try { target.value = orig.value; } catch {}
        });
        return clone;
    }

    function buildMemoryBookFoldSheet(book, fromPage, toPage, dir) {
        const frame = book ? book.querySelector('.mem-book-frame') : null;
        const spread = book ? book.querySelector('.mem-book-spread') : null;
        if (!frame || !spread || !fromPage || !toPage) return null;
        const isNext = dir > 0;
        const frontLeaf = fromPage.querySelector(isNext ? '.mem-book-leaf--right' : '.mem-book-leaf--left');
        const backLeaf = toPage.querySelector(isNext ? '.mem-book-leaf--left' : '.mem-book-leaf--right');
        if (!frontLeaf || !backLeaf) return null;
        const axis = window.matchMedia('(max-width: 767px)').matches ? 'x' : 'y';
        const spreadRect = spread.getBoundingClientRect();
        const frameRect = frame.getBoundingClientRect();
        const offsetX = spreadRect.left - frameRect.left - (frame.clientLeft || 0);
        const offsetY = spreadRect.top - frameRect.top - (frame.clientTop || 0);
        const leafRect = frontLeaf.getBoundingClientRect();
        const sheet = document.createElement('div');
        sheet.className = 'mem-book-sheet';
        sheet.dataset.foldAxis = axis;
        sheet.dataset.foldDir = isNext ? 'next' : 'prev';
        sheet.setAttribute('aria-hidden', 'true');
        sheet.style.left = `${(leafRect.left - spreadRect.left + offsetX).toFixed(2)}px`;
        sheet.style.top = `${(leafRect.top - spreadRect.top + offsetY).toFixed(2)}px`;
        sheet.style.width = `${leafRect.width.toFixed(2)}px`;
        sheet.style.height = `${leafRect.height.toFixed(2)}px`;
        sheet.style.transformOrigin = axis === 'x'
            ? (isNext ? '50% 0%' : '50% 100%')
            : (isNext ? '0% 50%' : '100% 50%');
        const front = document.createElement('div');
        front.className = 'mem-book-sheet-face mem-book-sheet-face--front';
        front.appendChild(cloneMemoryBookLeaf(frontLeaf));
        const back = document.createElement('div');
        back.className = 'mem-book-sheet-face mem-book-sheet-face--back';
        back.appendChild(cloneMemoryBookLeaf(backLeaf));
        sheet.appendChild(front);
        sheet.appendChild(back);
        return sheet;
    }

    function animateMemoryBookFoldSheet(sheet, dir) {
        const isNext = dir > 0;
        const axis = sheet.dataset.foldAxis;
        const startTransform = axis === 'x' ? 'rotateX(0deg)' : 'rotateY(0deg)';
        const endTransform = axis === 'x'
            ? `rotateX(${isNext ? 180 : -180}deg)`
            : `rotateY(${isNext ? -180 : 180}deg)`;
        if (typeof sheet.animate === 'function') {
            sheet.animate(
                [{ transform: startTransform }, { transform: endTransform }],
                { duration: MEMORY_BOOK_FOLD_MS, easing: 'cubic-bezier(0.48, 0.04, 0.52, 0.96)', fill: 'forwards' }
            );
            return;
        }
        sheet.style.transform = startTransform;
        void sheet.offsetWidth;
        sheet.style.transition = `transform ${MEMORY_BOOK_FOLD_MS}ms cubic-bezier(0.48, 0.04, 0.52, 0.96)`;
        sheet.style.transform = endTransform;
    }

    function goToMemoryBookPage(idx, options = {}) {
        const total = state.memories.length;
        if (!total) return;
        const target = Math.max(0, Math.min(idx, total - 1));
        const book = memorySlidesEditorList.querySelector('.mem-book');
        const current = Math.max(0, Math.min(memoryBookIndex, total - 1));
        if (!book) {
            memoryBookIndex = target;
            const targetMem = state.memories[target];
            if (targetMem) memoryVisitedIds.add(targetMem.id);
            return;
        }
        if (target === current) {
            if (!memoryBookTurning) applyMemoryBookActivePage(target);
            return;
        }
        const instant = options.instant || prefersReducedMotion || memoryBookTurning;
        if (instant) {
            memoryBookTurnToken++;
            memoryBookTurning = false;
            clearMemoryBookFold(book);
            applyMemoryBookActivePage(target);
            return;
        }
        const dir = target > current ? 1 : -1;
        const fromPage = book.querySelector(`.mem-book-page[data-mem-page="${current}"]`);
        const toPage = book.querySelector(`.mem-book-page[data-mem-page="${target}"]`);
        const frame = book.querySelector('.mem-book-frame');
        const sheet = buildMemoryBookFoldSheet(book, fromPage, toPage, dir);
        if (!frame || !sheet) {
            memoryBookTurnToken++;
            memoryBookTurning = false;
            clearMemoryBookFold(book);
            applyMemoryBookActivePage(target);
            return;
        }
        const token = ++memoryBookTurnToken;
        memoryBookTurning = true;
        book.classList.add('is-turning');
        book.dataset.turnDir = dir > 0 ? 'next' : 'prev';
        updateMemoryBookNav();
        frame.appendChild(sheet);
        animateMemoryBookFoldSheet(sheet, dir);
        window.setTimeout(() => {
            if (token !== memoryBookTurnToken) return;
            applyMemoryBookActivePage(target);
        }, MEMORY_BOOK_FOLD_MS / 2);
        window.setTimeout(() => {
            if (token !== memoryBookTurnToken) return;
            memoryBookTurning = false;
            clearMemoryBookFold(book);
            updateMemoryBookNav();
        }, MEMORY_BOOK_FOLD_MS + 30);
    }

    function renderMemoryEditorList() {
        const total = state.memories.length;
        memoryBookIndex = Math.max(0, Math.min(memoryBookIndex, total - 1));
        if (state.memories[memoryBookIndex]) memoryVisitedIds.add(state.memories[memoryBookIndex].id);
        memoryBookTurning = false;
        memoryBookTurnToken++;
        memorySlidesEditorList.innerHTML = '';
        totalChaptersBadge.textContent = `${total} / ${MAX_MEMORIES} Photos`;
        if (!total) return;

        const book = document.createElement('div');
        book.className = 'mem-book';
        book.dataset.bookTheme = getMemoryBookTheme();

        const pagesHTML = state.memories.map((mem, idx) => {
            const previewImg = mem.image || getPresetSVG(mem.preset, idx);
            const chapterNo = formatMemoryChapterNumber(idx);
            const active = idx === memoryBookIndex;
            const photoAdjust = mem.image ? normalizeMemoryAdjust(mem.adjust) : null;
            let photoHTML;
            if (!mem.image) {
                photoHTML = `<img src="${escapeHTML(previewImg)}" alt="Memory Preview — ${chapterNo}" class="mem-book-photo">`;
            } else {
                const imgSrc = escapeHTML(previewImg);
                const inner = photoAdjust
                    ? `<img src="${imgSrc}" alt="Memory Preview — ${chapterNo}" class="mem-book-photo mem-photo-manual" style="${memoryAdjustTransformStyle(photoAdjust)}">`
                    : `<img src="${imgSrc}" alt="" aria-hidden="true" class="mem-photo-backdrop"><img src="${imgSrc}" alt="Memory Preview — ${chapterNo}" class="mem-book-photo mem-photo-fit-img">`;
                photoHTML = `<div class="mem-book-photo-clip${photoAdjust ? ' mem-book-photo-clip--manual' : ''}" data-mem-photo-edit="${escapeHTML(mem.id)}" role="button" tabindex="0" aria-label="Adjust photo — click to zoom or reposition" title="Click to adjust photo">
                                ${inner}
                                <span class="mem-photo-edit-badge" aria-hidden="true">✎ Adjust</span>
                            </div>`;
            }
            return `
                <article class="mem-book-page${active ? ' is-active' : ''}" data-mem-page="${idx}" data-mem-id="${mem.id}" data-lr-group="memory" aria-hidden="${active ? 'false' : 'true'}">
                    <div class="mem-book-leaf mem-book-leaf--left">
                        <span class="mem-book-ornament mem-book-ornament--tl" aria-hidden="true">✦</span>
                        <span class="mem-book-ornament mem-book-ornament--br" aria-hidden="true">✦</span>
                        <span class="mem-book-ribbon" aria-hidden="true"></span>
                        <span class="mem-book-chapter-tag">Photo &amp; ${chapterNo}</span>
                        <figure class="mem-book-photo-frame">
                            ${photoHTML}
                            <figcaption class="mem-book-photo-tag${mem.image ? '' : ' mem-book-photo-tag--placeholder'}">${mem.image ? (photoAdjust ? '✎ Custom fit' : '✨ Auto-fit whole photo') : 'Artistic placeholder'}</figcaption>
                        </figure>
                        <label class="mem-book-upload">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v11m0-11L8 8m4-4l4 4"/></svg>
                            <span>Upload Photo</span>
                            <input type="file" accept="image/*" data-mem-photo="${mem.id}" class="sr-only mem-photo-input">
                        </label>
                    </div>
                    <div class="mem-book-leaf mem-book-leaf--right">
                        <div class="mem-book-page-head">
                            <span class="mem-book-chapter-label">${chapterNo}</span>
                            <div class="mem-book-tools">
                                <span class="dice-hint">Click this to generate a new chapter</span>
                                <button type="button" data-mem-shuffle="${mem.id}" class="mem-shuffle-btn mem-book-btn mem-book-btn--accent" title="New chapter idea">
                                    <span aria-hidden="true">🎲</span><span>New Chapter</span>
                                </button>
                                <button type="button" data-move-up="${idx}" ${idx === 0 ? 'disabled' : ''} class="move-up-btn mem-book-btn mem-book-btn--icon" title="Move chapter earlier" aria-label="Move chapter earlier">↑</button>
                                <button type="button" data-move-down="${idx}" ${idx === total - 1 ? 'disabled' : ''} class="move-down-btn mem-book-btn mem-book-btn--icon" title="Move chapter later" aria-label="Move chapter later">↓</button>
                                ${total > 1 ? `<button type="button" data-remove="${mem.id}" class="remove-mem-btn mem-book-btn mem-book-btn--remove" title="Remove this chapter">Remove</button>` : ''}
                            </div>
                        </div>
                        <div class="mem-book-field">
                            <label class="mem-book-label" for="mem-date-${mem.id}">Title</label>
                            <input id="mem-date-${mem.id}" type="text" data-mem-date="${mem.id}" value="${escapeHTML(mem.dateLabel)}" maxlength="34" placeholder="Enter title"
                                class="mem-date-input form-input form-input--sm mem-book-input">
                        </div>
                        <div class="mem-book-field">
                            <label class="mem-book-label" for="mem-title-${mem.id}">Headline</label>
                            <input id="mem-title-${mem.id}" type="text" data-mem-title="${mem.id}" value="${escapeHTML(mem.title)}" maxlength="45" placeholder="Enter headline"
                                class="mem-title-input form-input form-input--sm mem-book-input mem-book-input--headline">
                        </div>
                        <div class="mem-book-field mem-book-field--grow">
                            <label class="mem-book-label" for="mem-caption-${mem.id}">Caption</label>
                            <textarea id="mem-caption-${mem.id}" data-mem-caption="${mem.id}" rows="4" maxlength="180" placeholder="Write a caption"
                                class="mem-caption-input form-input form-input--sm mem-book-input mem-book-input--story">${escapeHTML(mem.caption)}</textarea>
                        </div>
                        <p class="mem-book-pagefoot" aria-hidden="true">— ${chapterNo} · Page ${idx + 1} of ${total} —</p>
                    </div>
                </article>`;
        }).join('');

        const dotsHTML = state.memories.map((mem, idx) => (
            `<button type="button" class="mem-book-dot${idx === memoryBookIndex ? ' is-active' : ''}${idx < memoryBookIndex ? ' is-done' : ''}" data-mem-dot="${idx}" aria-label="Go to ${formatMemoryChapterNumber(idx)}" aria-current="${idx === memoryBookIndex ? 'page' : 'false'}"><span></span></button>`
        )).join('');

        book.innerHTML = `
            <div class="mem-book-stage">
                <button type="button" class="mem-book-arrow mem-book-arrow--prev" aria-label="Previous page" title="Previous page">
                    <svg fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
                </button>
                <div class="mem-book-frame">
                    <div class="mem-book-spread">${pagesHTML}</div>
                    <span class="mem-book-shade" aria-hidden="true"></span>
                </div>
                <button type="button" class="mem-book-arrow mem-book-arrow--next" aria-label="Next page" title="Next page">
                    <svg fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
                </button>
            </div>
            <div class="mem-book-footer">
                <div class="mem-book-dots" role="group" aria-label="Memory book pages">${dotsHTML}</div>
                <div class="mem-book-counter" aria-live="polite">Page ${memoryBookIndex + 1} of ${total} · ${formatMemoryChapterNumber(memoryBookIndex)}</div>
            </div>
        `;
        memorySlidesEditorList.appendChild(book);
        if (typeof ResizeObserver !== 'undefined') {
            memoryBookResizeObserver?.disconnect();
            memoryBookResizeObserver = new ResizeObserver(() => positionMemoryBookArrows(book));
            const frameEl = book.querySelector('.mem-book-frame');
            if (frameEl) memoryBookResizeObserver.observe(frameEl);
        }

        book.querySelector('.mem-book-arrow--prev')?.addEventListener('click', () => goToMemoryBookPage(memoryBookIndex - 1));
        book.querySelector('.mem-book-arrow--next')?.addEventListener('click', () => goToMemoryBookPage(memoryBookIndex + 1));
        book.querySelectorAll('.mem-book-dot').forEach((dot) => {
            dot.addEventListener('click', () => goToMemoryBookPage(parseInt(dot.dataset.memDot, 10)));
        });
        updateMemoryBookNav();

        book.querySelectorAll('[data-mem-photo-edit]').forEach((clip) => {
            const openAdjuster = () => openMemoryPhotoAdjust(clip.dataset.memPhotoEdit);
            clip.addEventListener('click', openAdjuster);
            clip.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openAdjuster();
                }
            });
        });

        book.querySelectorAll('.mem-photo-input').forEach(input => {
            input.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (!file || !file.type.startsWith('image/')) return;
                const compressed = await compressImage(file);
                if (!compressed) {
                    showToast('Could not read that image — please try another photo.', true);
                    return;
                }
                const target = state.memories.find(m => m.id === e.target.dataset.memPhoto);
                if (target) {
                    target.image = compressed;
                    target.adjust = null;
                    memoryBookIndex = Math.max(0, state.memories.findIndex(m => m.id === target.id));
                    renderMemoryEditorList();
                    syncAll();
                    showToast('Photo uploaded & auto-enhanced! Click the photo anytime to adjust the fit.');
                }
            });
        });

        book.querySelectorAll('.mem-date-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const target = state.memories.find(m => m.id === e.target.dataset.memDate);
                if (!target) return;
                const strippedValue = stripMemoryChapterPrefix(e.target.value);
                if (strippedValue !== e.target.value) e.target.value = strippedValue;
                target.dateLabel = e.target.value;
                const cleanTitle = normalizeMemoryImageTitle(e.target.value);

                const canAutoHeadline = !target.headlineEdited || !String(target.title || '').trim();
                if (canAutoHeadline) {
                    const autoHeadline = buildAutoMemoryHeadline(cleanTitle);
                    target.title = autoHeadline;
                    target.autoHeadline = autoHeadline;
                    target.headlineEdited = false;
                    const headlineEl = memorySlidesEditorList.querySelector(`[data-mem-title="${target.id}"]`);
                    if (headlineEl) headlineEl.value = autoHeadline;
                }

                const canAutoFill = !target.captionEdited || !String(target.caption || '').trim();
                if (canAutoFill) {
                    const autoMsg = buildAutoMemoryCaption(cleanTitle);
                    target.caption = autoMsg;
                    target.autoCaption = autoMsg;
                    target.captionEdited = false;
                    const captionEl = memorySlidesEditorList.querySelector(`[data-mem-caption="${target.id}"]`);
                    if (captionEl) captionEl.value = autoMsg;
                }
                syncAll();
            });
        });
        book.querySelectorAll('.mem-title-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const target = state.memories.find(m => m.id === e.target.dataset.memTitle);
                if (!target) return;
                target.title = e.target.value;
                const trimmed = e.target.value.trim();
                if (!trimmed) {
                    target.headlineEdited = false;
                } else if (target.autoHeadline && e.target.value === target.autoHeadline) {
                    target.headlineEdited = false;
                } else {
                    target.headlineEdited = true;
                }
                syncAll();
            });
        });
        book.querySelectorAll('.mem-caption-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const target = state.memories.find(m => m.id === e.target.dataset.memCaption);
                if (!target) return;
                target.caption = e.target.value;
                const trimmed = e.target.value.trim();
                if (!trimmed) {
                    target.captionEdited = false;
                } else if (target.autoCaption && e.target.value === target.autoCaption) {
                    target.captionEdited = false;
                } else {
                    target.captionEdited = true;
                }
                syncAll();
            });
        });
        book.querySelectorAll('.move-up-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.moveUp, 10);
                if (i > 0) {
                    const currentId = state.memories[memoryBookIndex]?.id;
                    [state.memories[i - 1], state.memories[i]] = [state.memories[i], state.memories[i - 1]];
                    const followed = state.memories.findIndex(m => m.id === currentId);
                    if (followed >= 0) memoryBookIndex = followed;
                    renderMemoryEditorList(); syncAll();
                }
            });
        });
        book.querySelectorAll('.move-down-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.moveDown, 10);
                if (i < state.memories.length - 1) {
                    const currentId = state.memories[memoryBookIndex]?.id;
                    [state.memories[i], state.memories[i + 1]] = [state.memories[i + 1], state.memories[i]];
                    const followed = state.memories.findIndex(m => m.id === currentId);
                    if (followed >= 0) memoryBookIndex = followed;
                    renderMemoryEditorList(); syncAll();
                }
            });
        });
        book.querySelectorAll('.remove-mem-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const removeId = btn.dataset.remove;
                const removeIdx = state.memories.findIndex(m => m.id === removeId);
                state.memories = state.memories.filter(m => m.id !== removeId);
                if (removeIdx >= 0 && removeIdx < memoryBookIndex) memoryBookIndex -= 1;
                renderMemoryEditorList(); syncAll();
                showToast('Photo chapter removed.');
            });
        });
        book.querySelectorAll('.mem-shuffle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = state.memories.find(m => m.id === btn.dataset.memShuffle);
                if (!target) return;
                const pool = isGroupMode() ? GROUP_MEMORY_IDEAS : (isFriendMode() ? FRIEND_MEMORY_IDEAS : MEMORY_IDEAS);
                const candidates = pool.filter(x => x.title !== target.title);
                const list = candidates.length ? candidates : pool;
                const idea = list[Math.floor(Math.random() * list.length)];
                target.dateLabel = idea.imageTitle;
                target.title = idea.title;
                target.autoHeadline = idea.title;
                target.headlineEdited = false;
                target.caption = idea.caption;
                target.autoCaption = '';
                target.captionEdited = false;
                renderMemoryEditorList(); syncAll();
                showToast('New chapter idea loaded!');
            });
        });
    }

    document.getElementById('addMemorySlideBtn').addEventListener('click', () => {
        if (state.memories.length >= MAX_MEMORIES) {
            showToast(`Maximum of ${MAX_MEMORIES} photos/chapters reached.`, true);
            return;
        }
        const num = state.memories.length + 1;
        const presets = ['c1', 'c2', 'c3', 'c4'];
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const starterTitle = 'Special Moment';
        const starterHeadline = buildAutoMemoryHeadline(starterTitle);
        state.memories.push({
            id: `mem-${Date.now()}-${num}`,
            dateLabel: starterTitle,
            title: starterHeadline,
            autoHeadline: starterHeadline,
            headlineEdited: false,
            caption: group
                ? 'Another favorite moment added to our squad keepsake.'
                : (friend
                    ? 'Another favorite moment added to our friendship keepsake.'
                    : 'Another favorite moment added to our relationship keepsake.'),
            autoCaption: '',
            captionEdited: false,
            preset: presets[num % presets.length],
            image: '',
            adjust: null
        });
        memoryBookIndex = state.memories.length - 1;
        renderMemoryEditorList();
        syncAll();
        showToast(`${formatMemoryChapterNumber(num - 1)} added (${state.memories.length}/${MAX_MEMORIES})!`);
    });

    // ---------- Memory photo adjuster (auto-fit / fill frame + pan & zoom) ----------
    const memoryPhotoAdjustModal = document.getElementById('memoryPhotoAdjustModal');
    const memAdjustViewport = document.getElementById('memAdjustViewport');
    const memAdjustImg = document.getElementById('memAdjustImg');
    const memAdjustBackdrop = document.getElementById('memAdjustBackdrop');
    const memAdjustZoom = document.getElementById('memAdjustZoom');
    const memAdjustZoomLabel = document.getElementById('memAdjustZoomLabel');
    const memAdjustHint = document.getElementById('memAdjustHint');
    const memAdjustFitBtn = document.getElementById('memAdjustFitBtn');
    const memAdjustFillBtn = document.getElementById('memAdjustFillBtn');
    const memAdjustZoomInBtn = document.getElementById('memAdjustZoomIn');
    const memAdjustZoomOutBtn = document.getElementById('memAdjustZoomOut');
    const MEM_ADJUST_FIT_HINT = 'Auto-fit shows the whole photo inside the frame with a soft blurred fill behind it.';
    const MEM_ADJUST_MANUAL_HINT = 'Drag the photo to reposition it. Use the slider, mouse wheel or + / − to zoom.';
    const memAdjustState = { open: false, memId: '', mode: 'fit', z: 1, x: 0, y: 0, ar: MEM_FRAME_ASPECT, drag: null };

    function getMemAdjustMemory() {
        return state.memories.find((m) => m.id === memAdjustState.memId) || null;
    }

    function renderMemoryAdjustPreview() {
        if (!memAdjustState.open) return;
        const isManual = memAdjustState.mode === 'manual';
        if (memAdjustViewport) {
            memAdjustViewport.dataset.adjustMode = isManual ? 'manual' : 'fit';
            memAdjustViewport.classList.toggle('is-draggable', isManual);
        }
        if (isManual) {
            const clamped = clampMemoryAdjust({ z: memAdjustState.z, x: memAdjustState.x, y: memAdjustState.y }, memAdjustState.ar);
            memAdjustState.z = clamped.z;
            memAdjustState.x = clamped.x;
            memAdjustState.y = clamped.y;
            if (memAdjustImg) memAdjustImg.setAttribute('style', memoryAdjustTransformStyle(clamped));
            if (memAdjustZoom) {
                memAdjustZoom.disabled = false;
                memAdjustZoom.value = String(clamped.z);
            }
            if (memAdjustZoomLabel) memAdjustZoomLabel.textContent = `${Math.round(clamped.z * 100)}%`;
            if (memAdjustHint) memAdjustHint.textContent = MEM_ADJUST_MANUAL_HINT;
        } else {
            if (memAdjustImg) memAdjustImg.removeAttribute('style');
            if (memAdjustZoom) {
                memAdjustZoom.disabled = true;
                memAdjustZoom.value = '1';
            }
            if (memAdjustZoomLabel) memAdjustZoomLabel.textContent = 'Fit';
            if (memAdjustHint) memAdjustHint.textContent = MEM_ADJUST_FIT_HINT;
        }
        if (memAdjustZoomInBtn) memAdjustZoomInBtn.disabled = !isManual;
        if (memAdjustZoomOutBtn) memAdjustZoomOutBtn.disabled = !isManual;
        if (memAdjustFitBtn) {
            memAdjustFitBtn.classList.toggle('is-active', !isManual);
            memAdjustFitBtn.setAttribute('aria-pressed', String(!isManual));
        }
        if (memAdjustFillBtn) {
            memAdjustFillBtn.classList.toggle('is-active', isManual);
            memAdjustFillBtn.setAttribute('aria-pressed', String(isManual));
        }
    }

    function closeMemoryPhotoAdjust() {
        if (!memAdjustState.open && (!memoryPhotoAdjustModal || memoryPhotoAdjustModal.classList.contains('hidden'))) return;
        memAdjustState.open = false;
        memAdjustState.memId = '';
        memAdjustState.mode = 'fit';
        memAdjustState.z = 1;
        memAdjustState.x = 0;
        memAdjustState.y = 0;
        memAdjustState.ar = MEM_FRAME_ASPECT;
        memAdjustState.drag = null;
        memoryPhotoAdjustModal?.classList.add('hidden');
        memoryPhotoAdjustModal?.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('mem-adjust-open');
        memAdjustViewport?.classList.remove('is-dragging');
        if (memAdjustImg) {
            memAdjustImg.onload = null;
            memAdjustImg.removeAttribute('style');
            memAdjustImg.removeAttribute('src');
        }
        memAdjustBackdrop?.removeAttribute('src');
    }

    function openMemoryPhotoAdjust(memId) {
        const mem = state.memories.find((m) => m.id === memId);
        if (!mem || !mem.image || !memoryPhotoAdjustModal) return;
        if (memAdjustState.open) closeMemoryPhotoAdjust();
        const existing = normalizeMemoryAdjust(mem.adjust);
        memAdjustState.open = true;
        memAdjustState.memId = mem.id;
        memAdjustState.mode = existing ? 'manual' : 'fit';
        memAdjustState.z = existing ? existing.z : 1;
        memAdjustState.x = existing ? existing.x : 0;
        memAdjustState.y = existing ? existing.y : 0;
        memAdjustState.ar = MEM_FRAME_ASPECT;
        memAdjustState.drag = null;
        if (memAdjustImg) {
            memAdjustImg.onload = () => {
                if (!memAdjustState.open || memAdjustState.memId !== mem.id) return;
                if (memAdjustImg.naturalWidth && memAdjustImg.naturalHeight) {
                    memAdjustState.ar = memAdjustImg.naturalWidth / memAdjustImg.naturalHeight;
                }
                renderMemoryAdjustPreview();
            };
            memAdjustImg.src = mem.image;
            if (memAdjustImg.complete && memAdjustImg.naturalWidth && memAdjustImg.naturalHeight) {
                memAdjustState.ar = memAdjustImg.naturalWidth / memAdjustImg.naturalHeight;
            }
        }
        if (memAdjustBackdrop) memAdjustBackdrop.src = mem.image;
        memoryPhotoAdjustModal.classList.remove('hidden');
        memoryPhotoAdjustModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('mem-adjust-open');
        renderMemoryAdjustPreview();
        window.requestAnimationFrame(() => document.getElementById('memAdjustDoneBtn')?.focus());
    }

    function confirmMemoryPhotoAdjust() {
        if (!memAdjustState.open) return;
        const mem = getMemAdjustMemory();
        if (!mem) {
            closeMemoryPhotoAdjust();
            return;
        }
        const manual = memAdjustState.mode === 'manual';
        if (manual) {
            const clamped = clampMemoryAdjust({ z: memAdjustState.z, x: memAdjustState.x, y: memAdjustState.y }, memAdjustState.ar);
            mem.adjust = clampMemoryAdjust({
                z: Number(clamped.z.toFixed(2)),
                x: Number(clamped.x.toFixed(3)),
                y: Number(clamped.y.toFixed(3))
            }, memAdjustState.ar);
        } else {
            mem.adjust = null;
        }
        const idx = state.memories.findIndex((m) => m.id === mem.id);
        if (idx >= 0) memoryBookIndex = idx;
        closeMemoryPhotoAdjust();
        renderMemoryEditorList();
        syncAll();
        showToast(manual ? 'Photo adjusted — custom fill saved!' : 'Photo set to auto-fit whole photo.');
    }

    function setMemoryAdjustZoom(nextZ) {
        if (!memAdjustState.open || memAdjustState.mode !== 'manual') return;
        memAdjustState.z = Math.max(1, Math.min(3, Number(nextZ) || 1));
        renderMemoryAdjustPreview();
    }

    memAdjustZoom?.addEventListener('input', (e) => setMemoryAdjustZoom(e.target.value));
    memAdjustZoomInBtn?.addEventListener('click', () => setMemoryAdjustZoom(memAdjustState.z + 0.15));
    memAdjustZoomOutBtn?.addEventListener('click', () => setMemoryAdjustZoom(memAdjustState.z - 0.15));
    memAdjustFitBtn?.addEventListener('click', () => {
        memAdjustState.mode = 'fit';
        renderMemoryAdjustPreview();
    });
    memAdjustFillBtn?.addEventListener('click', () => {
        memAdjustState.mode = 'manual';
        renderMemoryAdjustPreview();
    });
    document.getElementById('memAdjustDoneBtn')?.addEventListener('click', confirmMemoryPhotoAdjust);
    document.getElementById('memAdjustCancelBtn')?.addEventListener('click', closeMemoryPhotoAdjust);
    document.getElementById('memAdjustCloseBtn')?.addEventListener('click', closeMemoryPhotoAdjust);
    memoryPhotoAdjustModal?.addEventListener('click', (e) => {
        if (e.target === memoryPhotoAdjustModal) closeMemoryPhotoAdjust();
    });

    memAdjustViewport?.addEventListener('pointerdown', (e) => {
        if (!memAdjustState.open || memAdjustState.mode !== 'manual') return;
        if (e.button !== undefined && e.button !== 0) return;
        const rect = memAdjustViewport.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        memAdjustState.drag = {
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            originX: memAdjustState.x,
            originY: memAdjustState.y,
            width: rect.width,
            height: rect.height
        };
        memAdjustViewport.classList.add('is-dragging');
        try { memAdjustViewport.setPointerCapture(e.pointerId); } catch {}
        e.preventDefault();
    });
    memAdjustViewport?.addEventListener('pointermove', (e) => {
        const drag = memAdjustState.drag;
        if (!drag || drag.pointerId !== e.pointerId) return;
        memAdjustState.x = drag.originX + (e.clientX - drag.startX) / drag.width;
        memAdjustState.y = drag.originY + (e.clientY - drag.startY) / drag.height;
        renderMemoryAdjustPreview();
    });
    const endMemAdjustDrag = (e) => {
        const drag = memAdjustState.drag;
        if (!drag) return;
        if (e && e.pointerId !== undefined && drag.pointerId !== e.pointerId) return;
        memAdjustState.drag = null;
        memAdjustViewport?.classList.remove('is-dragging');
        if (memAdjustViewport?.hasPointerCapture?.(drag.pointerId)) {
            try { memAdjustViewport.releasePointerCapture(drag.pointerId); } catch {}
        }
    };
    memAdjustViewport?.addEventListener('pointerup', endMemAdjustDrag);
    memAdjustViewport?.addEventListener('pointercancel', endMemAdjustDrag);
    memAdjustViewport?.addEventListener('wheel', (e) => {
        if (!memAdjustState.open || memAdjustState.mode !== 'manual') return;
        e.preventDefault();
        setMemoryAdjustZoom(memAdjustState.z + (e.deltaY < 0 ? 0.1 : -0.1));
    }, { passive: false });

    document.addEventListener('keydown', (e) => {
        if (!memAdjustState.open || e.key !== 'Escape') return;
        e.preventDefault();
        closeMemoryPhotoAdjust();
    });

