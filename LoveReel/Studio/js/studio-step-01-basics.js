    function updateDetectedZodiacBadge() {
        const hasDate = /^\d{4}-\d{2}-\d{2}$/.test(String(state.startDate || '').trim());
        if (!hasDate) {
            const emptyLabel = isGroupMode() ? 'Add squad date' : (isFriendMode() ? 'Add friendship date' : 'Add start date');
            detectedZodiacEmoji.textContent = '✨';
            detectedZodiacName.textContent = emptyLabel;
            if (zodiacAutoEmoji) zodiacAutoEmoji.textContent = '✨';
            if (zodiacAutoName) zodiacAutoName.textContent = emptyLabel;
            return;
        }
        const [y, m, d] = state.startDate.split('-').map(Number);
        const z = getActiveZodiac(new Date(y, (m || 1) - 1, d || 1));
        detectedZodiacEmoji.textContent = z.icon;
        detectedZodiacName.textContent = z.name;
        if (zodiacAutoEmoji) zodiacAutoEmoji.textContent = z.icon;
        if (zodiacAutoName) zodiacAutoName.textContent = z.name;
    }

    [partnerOneInput, partnerTwoInput].forEach((inp) => {
        inp?.addEventListener('input', () => {
            state.coupleNames = composeCoupleNames();
            updateCouplePreview();
            syncAll();
        });
    });
    groupNameInput?.addEventListener('input', (e) => {
        state.groupName = e.target.value;
        updateCouplePreview();
        syncAll();
    });
