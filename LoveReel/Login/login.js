(() => {
    const authForm = document.getElementById('authForm');
    const authUsernameInput = document.getElementById('authUsernameInput');
    const authPasswordInput = document.getElementById('authPasswordInput');
    const authPasswordToggleBtn = document.getElementById('authPasswordToggleBtn');
    const authUsernameError = document.getElementById('authUsernameError');
    const authPasswordError = document.getElementById('authPasswordError');
    const authErrorText = document.getElementById('authErrorText');
    const authInfoText = document.getElementById('authInfoText');
    const authSubmitBtn = document.getElementById('authSubmitBtn');
    const authSubtitleText = document.getElementById('authSubtitleText');
    const modeLoginTabBtn = document.getElementById('modeLoginTabBtn');
    const modeRegisterTabBtn = document.getElementById('modeRegisterTabBtn');

    let authMode = 'login';

    function setPasswordVisibility(visible) {
        if (!authPasswordInput || !authPasswordToggleBtn) return;
        authPasswordInput.type = visible ? 'text' : 'password';
        authPasswordToggleBtn.setAttribute('aria-pressed', String(visible));
        authPasswordToggleBtn.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
        authPasswordToggleBtn.title = visible ? 'Hide password' : 'Show password';
    }

    authPasswordToggleBtn?.addEventListener('click', () => {
        setPasswordVisibility(authPasswordInput.type === 'password');
    });

    const USERNAME_MIN_LENGTH = 3;
    const USERNAME_MAX_LENGTH = 20;
    const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;
    const PASSWORD_MIN_LENGTH = 6;
    const PASSWORD_MAX_LENGTH = 64;

    function getUsernameError(value) {
        const username = (value || '').trim();
        if (!username) return 'Username is required.';
        if (username.length < USERNAME_MIN_LENGTH) return `Username must be at least ${USERNAME_MIN_LENGTH} characters.`;
        if (username.length > USERNAME_MAX_LENGTH) return `Username must be at most ${USERNAME_MAX_LENGTH} characters.`;
        if (!USERNAME_PATTERN.test(username)) return 'Use only letters, numbers, dots, underscores and hyphens.';
        if (!/[A-Za-z0-9]/.test(username)) return 'Username must include at least one letter or number.';
        return '';
    }

    function getPasswordError(value) {
        const password = value || '';
        if (!password) return 'Password is required.';
        if (password.length < PASSWORD_MIN_LENGTH) return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
        if (password.length > PASSWORD_MAX_LENGTH) return `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`;
        return '';
    }

    function setAuthFieldError(field, message) {
        const input = field === 'username' ? authUsernameInput : authPasswordInput;
        const errorEl = field === 'username' ? authUsernameError : authPasswordError;
        if (!input || !errorEl) return;
        if (message) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
            input.classList.add('form-input--invalid');
            input.setAttribute('aria-invalid', 'true');
        } else {
            errorEl.textContent = '';
            errorEl.classList.add('hidden');
            input.classList.remove('form-input--invalid');
            input.removeAttribute('aria-invalid');
        }
    }

    function clearAuthFieldErrors() {
        setAuthFieldError('username', '');
        setAuthFieldError('password', '');
    }

    function clearAuthError() {
        authErrorText.classList.add('hidden');
        authErrorText.textContent = '';
    }

    function showAuthError(message) {
        authErrorText.textContent = message;
        authErrorText.classList.remove('hidden');
    }

    function showAuthInfo(message) {
        if (!authInfoText) return;
        if (!message) {
            authInfoText.classList.add('hidden');
            authInfoText.textContent = '';
            return;
        }
        authInfoText.textContent = message;
        authInfoText.classList.remove('hidden');
    }

    authUsernameInput.addEventListener('input', () => {
        clearAuthError();
        if (!authUsernameError.classList.contains('hidden')) {
            setAuthFieldError('username', getUsernameError(authUsernameInput.value));
        }
    });
    authUsernameInput.addEventListener('blur', () => {
        if (authUsernameInput.value.trim()) {
            setAuthFieldError('username', getUsernameError(authUsernameInput.value));
        }
    });
    authPasswordInput.addEventListener('input', () => {
        clearAuthError();
        if (!authPasswordError.classList.contains('hidden')) {
            setAuthFieldError('password', getPasswordError(authPasswordInput.value));
        }
    });
    authPasswordInput.addEventListener('blur', () => {
        if (authPasswordInput.value) {
            setAuthFieldError('password', getPasswordError(authPasswordInput.value));
        }
    });

    function setAuthMode(mode) {
        authMode = mode;
        clearAuthError();
        clearAuthFieldErrors();
        setPasswordVisibility(false);

        const isLogin = mode === 'login';
        modeLoginTabBtn.classList.toggle('auth-tab--active', isLogin);
        modeRegisterTabBtn.classList.toggle('auth-tab--active', !isLogin);
        modeLoginTabBtn.setAttribute('aria-selected', String(isLogin));
        modeRegisterTabBtn.setAttribute('aria-selected', String(!isLogin));

        authSubtitleText.textContent = isLogin
            ? 'Sign in to open your studio.'
            : 'Create an account to start your keepsake.';
        authSubmitBtn.textContent = isLogin ? 'Login' : 'Create Account';
        authUsernameInput.placeholder = isLogin ? 'Enter username' : 'Create username';
        authPasswordInput.placeholder = isLogin ? 'Enter password' : 'Create password';
        authPasswordInput.autocomplete = isLogin ? 'current-password' : 'new-password';
    }

    modeLoginTabBtn.addEventListener('click', () => setAuthMode('login'));
    modeRegisterTabBtn.addEventListener('click', () => setAuthMode('register'));

    function proceedAfterAuth(username, isNewAccount) {
        localStorage.setItem(SESSION_KEY, username);
        setSessionNotice(
            WELCOME_NOTICE_KEY,
            isNewAccount ? `Account created for ${username}!` : `Welcome back, ${username}!`
        );
        window.location.href = hasCompletedOnboarding(username) ? takePostAuthRedirect('../Studio/') : '../Intro/';
    }

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = authUsernameInput.value.trim();
        const password = authPasswordInput.value;
        const cleanKey = username.toLowerCase();

        clearAuthError();

        if (!username || !password) {
            setAuthFieldError('username', username ? '' : 'Username is required.');
            setAuthFieldError('password', password ? '' : 'Password is required.');
            showAuthError('Enter your username and password.');
            return;
        }

        const usernameError = getUsernameError(username);
        const passwordError = getPasswordError(password);
        const hasFormatError = Boolean(usernameError || passwordError);

        if (authMode === 'register' && hasFormatError) {
            setAuthFieldError('username', usernameError);
            setAuthFieldError('password', passwordError);
            showAuthError(usernameError || passwordError);
            return;
        }

        const registry = getAccountsRegistry();
        const passwordHash = await hashPassword(password);

        if (authMode === 'register') {
            if (registry[cleanKey]) {
                setAuthFieldError('username', 'That username is already taken.');
                setAuthFieldError('password', '');
                showAuthError('That account already exists. Switch to Login instead.');
                return;
            }
            setAuthFieldError('username', '');
            setAuthFieldError('password', '');

            let remoteSession = null;
            let remoteName = username;
            if (getApiBase()) {
                const remote = await apiRequest('/auth/register', { method: 'POST', body: { username, password } });
                if (remote.ok && remote.data?.token) {
                    remoteSession = { token: remote.data.token, expiresAt: remote.data.expiresAt || 0 };
                    remoteName = remote.data.username || username;
                } else if (remote.status === 409) {
                    setAuthFieldError('username', 'That username is already taken.');
                    setAuthFieldError('password', '');
                    showAuthError('That account already exists online. Switch to Login instead.');
                    return;
                } else if (remote.status === 400 && remote.data?.error === 'invalid_username') {
                    setAuthFieldError('username', 'Use 3–20 letters, numbers, dots, underscores or hyphens.');
                    showAuthError('That username is not valid.');
                    return;
                } else if (remote.status === 400 && remote.data?.error === 'invalid_password') {
                    setAuthFieldError('password', 'Password must be 6–64 characters.');
                    showAuthError('Password must be 6–64 characters.');
                    return;
                }
            }

            const entry = {
                username: remoteName,
                passwordHash,
                createdAt: new Date().toISOString()
            };
            if (remoteSession) {
                entry.remoteToken = remoteSession.token;
                entry.remoteTokenExpiresAt = remoteSession.expiresAt;
            }
            registry[cleanKey] = entry;
            saveAccountsRegistry(registry);
            proceedAfterAuth(remoteName, true);
        } else {
            const existing = registry[cleanKey];
            const matchesHash = existing && existing.passwordHash && existing.passwordHash === passwordHash;
            const matchesLegacy = existing && !existing.passwordHash && existing.password === password;
            const localMatches = Boolean(matchesHash || matchesLegacy);

            if (getApiBase()) {
                const remote = await apiRequest('/auth/login', { method: 'POST', body: { username, password } });
                if (remote.ok && remote.data?.token) {
                    const displayName = remote.data.username || existing?.username || username;
                    const prevEntry = existing || {};
                    const nextEntry = {
                        ...prevEntry,
                        username: displayName,
                        passwordHash: prevEntry.passwordHash || passwordHash,
                        createdAt: prevEntry.createdAt || new Date().toISOString(),
                        remoteToken: remote.data.token,
                        remoteTokenExpiresAt: remote.data.expiresAt || 0
                    };
                    delete nextEntry.password;
                    registry[cleanKey] = nextEntry;
                    saveAccountsRegistry(registry);
                    setAuthFieldError('username', '');
                    setAuthFieldError('password', '');
                    proceedAfterAuth(displayName, false);
                    return;
                }
                if (remote.status === 401) {
                    if (localMatches) {
                        const provision = await apiRequest('/auth/register', { method: 'POST', body: { username: existing.username || username, password } });
                        if (provision.ok && provision.data?.token) {
                            const displayName = provision.data.username || existing.username || username;
                            registry[cleanKey] = {
                                username: displayName,
                                passwordHash: existing.passwordHash || passwordHash,
                                createdAt: existing.createdAt || new Date().toISOString(),
                                remoteToken: provision.data.token,
                                remoteTokenExpiresAt: provision.data.expiresAt || 0
                            };
                            saveAccountsRegistry(registry);
                            setAuthFieldError('username', '');
                            setAuthFieldError('password', '');
                            proceedAfterAuth(displayName, false);
                            return;
                        }
                        if (provision.status === 409) {
                            setAuthFieldError('username', '');
                            setAuthFieldError('password', 'Incorrect password for this account.');
                            showAuthError('Incorrect password for this account.');
                            return;
                        }
                    } else {
                        if (hasFormatError) {
                            setAuthFieldError('username', usernameError);
                            setAuthFieldError('password', passwordError);
                            showAuthError(usernameError || passwordError);
                            return;
                        }
                        setAuthFieldError('username', '');
                        setAuthFieldError('password', '');
                        showAuthError(existing ? 'Incorrect password for this account.' : 'Incorrect username or password.');
                        return;
                    }
                }
            }

            if (!localMatches) {
                if (hasFormatError) {
                    setAuthFieldError('username', usernameError);
                    setAuthFieldError('password', passwordError);
                    showAuthError(usernameError || passwordError);
                    return;
                }
                setAuthFieldError('username', '');
                setAuthFieldError('password', '');
                showAuthError(existing ? 'Incorrect password for this account.' : 'Account not found.');
                return;
            }
            setAuthFieldError('username', '');
            setAuthFieldError('password', '');
            if (matchesLegacy) {
                registry[cleanKey] = { ...existing, passwordHash };
                delete registry[cleanKey].password;
                saveAccountsRegistry(registry);
            }
            proceedAfterAuth(existing.username || username, false);
        }
    });

    setAuthMode('login');

    const saved = getStoredSession();
    if (saved && !saved.expiredRemote) {
        window.location.replace(hasCompletedOnboarding(saved.username) ? takePostAuthRedirect('../Studio/') : '../Intro/');
    } else if (saved && saved.expiredRemote) {
        try { localStorage.removeItem(SESSION_KEY); } catch {}
        updateRegistryRemoteSession(saved.username, null);
        showAuthInfo('Your cloud session expired — please log in again.');
    } else {
        const notice = takeSessionNotice(LOGOUT_NOTICE_KEY);
        if (notice) showAuthInfo(notice);
    }
})();
