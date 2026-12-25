// Shared LoveReel helpers used by Login, Intro, Studio and Subscription.
const SESSION_KEY = 'loverel_current_session_v1';
const ACCOUNTS_KEY = 'loverel_accounts_registry_v1';
const ACCOUNT_DATA_PREFIX = 'loverel_user_data_v1_';
const SUBSCRIPTION_CACHE_PREFIX = 'loverel_subscription_v1_';
const TERMS_CONSENT_PREFIX = 'loverel_terms_v1_';
const INTRO_SEEN_PREFIX = 'loverel_intro_seen_v1_';
const TERMS_VERSION = '2026-12-24';
const LOGOUT_NOTICE_KEY = 'loverel_logout_notice_v1';
const WELCOME_NOTICE_KEY = 'loverel_welcome_notice_v1';
const CHECKOUT_ORIGIN_KEY = 'loverel_checkout_origin_v1';
const IDLE_LOGOUT_MS = 5 * 60 * 1000;
const IDLE_ACTIVITY_EVENTS = [
    'pointerdown', 'pointermove', 'mousedown', 'mousemove',
    'touchstart', 'touchmove', 'keydown', 'wheel', 'scroll', 'input', 'click'
];

function getShareEndpointTemplate() {
    if (typeof window.__LOVEREL_SHARE_ENDPOINT__ === 'string' && window.__LOVEREL_SHARE_ENDPOINT__.trim()) {
        return window.__LOVEREL_SHARE_ENDPOINT__.trim();
    }
    const meta = document.querySelector('meta[name="loverel-share-endpoint"]');
    return meta?.getAttribute('content')?.trim() || '';
}

function isConfiguredEndpoint(template) {
    return Boolean(template) && !template.includes('YOUR-ENDPOINT') && !template.includes('YOUR-WORKER');
}

function isValidShareId(id) {
    return /^[a-zA-Z0-9_-]{4,40}$/.test(String(id || '').trim());
}

function buildEndpointUrl(template, shareId) {
    const cleanId = encodeURIComponent(shareId);
    if (template.includes('{id}')) return template.replace('{id}', cleanId);
    return `${template.replace(/\/+$/, '')}/${cleanId}`;
}

async function hashPassword(password) {
    if (!window.crypto?.subtle) return password;
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function getApiBase() {
    const template = getShareEndpointTemplate();
    if (!isConfiguredEndpoint(template)) return '';
    const base = template.replace(/\/keepsakes(?:\/.*)?$/i, '').replace(/\/+$/, '');
    return /^https?:\/\//i.test(base) ? base : '';
}

async function apiRequest(path, { method = 'GET', body, token, keepalive = false } = {}) {
    const base = getApiBase();
    if (!base) return { ok: false, network: true, status: 0, data: null };
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
    try {
        const res = await fetch(`${base}${path}`, {
            method,
            headers: {
                ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: body !== undefined ? JSON.stringify(body) : undefined,
            cache: 'no-store',
            keepalive,
            ...(controller ? { signal: controller.signal } : {})
        });
        let data = null;
        try { data = await res.json(); } catch {}
        return { ok: res.ok, network: false, status: res.status, data };
    } catch {
        return { ok: false, network: true, status: 0, data: null };
    } finally {
        if (timer) clearTimeout(timer);
    }
}

function getAccountsRegistry() {
    try {
        return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
    } catch {
        return {};
    }
}

function saveAccountsRegistry(reg) {
    try {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(reg));
    } catch {}
}

function getRemoteSession(username) {
    const entry = getAccountsRegistry()[String(username || '').trim().toLowerCase()];
    if (!entry || !entry.remoteToken) return null;
    if (entry.remoteTokenExpiresAt && Date.now() >= Number(entry.remoteTokenExpiresAt)) return null;
    return { token: entry.remoteToken, expiresAt: Number(entry.remoteTokenExpiresAt) || 0 };
}

function updateRegistryRemoteSession(username, session) {
    const reg = getAccountsRegistry();
    const key = String(username || '').trim().toLowerCase();
    if (!key || !reg[key]) return;
    if (session) {
        reg[key] = { ...reg[key], remoteToken: session.token, remoteTokenExpiresAt: session.expiresAt || 0 };
    } else {
        const next = { ...reg[key] };
        delete next.remoteToken;
        delete next.remoteTokenExpiresAt;
        reg[key] = next;
    }
    saveAccountsRegistry(reg);
}

// Returns { username, entry, expiredRemote } for the stored session, or null when signed out.
function getStoredSession() {
    let raw = '';
    try { raw = (localStorage.getItem(SESSION_KEY) || '').trim(); } catch {}
    if (!raw) return null;
    const registry = getAccountsRegistry();
    const entry = registry[raw.toLowerCase()];
    if (!entry) return null;
    const username = entry.username || raw;
    const expiredRemote = Boolean(entry.remoteToken && getApiBase() && !getRemoteSession(username));
    return { username, entry, expiredRemote };
}

function getTermsConsentKey(username) {
    return `${TERMS_CONSENT_PREFIX}${String(username || '').trim().toLowerCase()}`;
}

function getTermsConsent(username) {
    if (!username) return null;
    try {
        const raw = localStorage.getItem(getTermsConsentKey(username));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === TERMS_VERSION && parsed.acceptedAt) return parsed;
        return null;
    } catch {
        return null;
    }
}

function hasAcceptedTerms(username) {
    return Boolean(getTermsConsent(username));
}

function saveTermsConsent(username) {
    const record = { version: TERMS_VERSION, acceptedAt: new Date().toISOString() };
    if (username) {
        try { localStorage.setItem(getTermsConsentKey(username), JSON.stringify(record)); } catch {}
    }
    return record;
}

function getIntroSeenKey(username) {
    return `${INTRO_SEEN_PREFIX}${String(username || '').trim().toLowerCase()}`;
}

function hasSeenIntro(username) {
    if (!username) return false;
    try { return Boolean(localStorage.getItem(getIntroSeenKey(username))); } catch { return false; }
}

function markIntroSeen(username) {
    if (!username) return;
    try { localStorage.setItem(getIntroSeenKey(username), new Date().toISOString()); } catch {}
}

function hasCompletedOnboarding(username) {
    return hasAcceptedTerms(username) || hasSeenIntro(username);
}

function setSessionNotice(key, message) {
    try {
        if (message) sessionStorage.setItem(key, message);
        else sessionStorage.removeItem(key);
    } catch {}
}

function takeSessionNotice(key) {
    try {
        const message = sessionStorage.getItem(key) || '';
        sessionStorage.removeItem(key);
        return message;
    } catch {
        return '';
    }
}

function getSubscriptionCacheKey(username) {
    return `${SUBSCRIPTION_CACHE_PREFIX}${String(username || '').trim().toLowerCase()}`;
}

function readSubscriptionCache(username) {
    if (!username) return null;
    try {
        const raw = localStorage.getItem(getSubscriptionCacheKey(username));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : null;
    } catch {
        return null;
    }
}

function writeSubscriptionCache(username, data) {
    if (!username || !data) return;
    try {
        localStorage.setItem(getSubscriptionCacheKey(username), JSON.stringify({ savedAt: Date.now(), data }));
    } catch {}
}

const PRO_SCOPES = ['couple', 'friend', 'group'];

function getSubscriptionScopes(subscription) {
    const out = {
        couple: { pro: false, until: 0 },
        friend: { pro: false, until: 0 },
        group: { pro: false, until: 0 }
    };
    if (!subscription || typeof subscription !== 'object') return out;
    const now = Date.now();
    const source = subscription.scopes && typeof subscription.scopes === 'object' ? subscription.scopes : null;
    if (source) {
        PRO_SCOPES.forEach((scope) => {
            const entry = source[scope];
            const until = Number(entry?.until || 0);
            const active = Boolean(entry?.pro) && (!until || until > now);
            out[scope] = { pro: active, until: active ? until : 0 };
        });
        return out;
    }
    // Payloads from before per-category plans only had account-wide Pro.
    const until = Number(subscription.proUntil || 0);
    const active = Boolean(subscription.pro) && (!until || until > now);
    PRO_SCOPES.forEach((scope) => {
        out[scope] = { pro: active, until: active ? until : 0 };
    });
    return out;
}

function isScopePro(subscription, scope) {
    const key = String(scope || '').toLowerCase();
    if (!PRO_SCOPES.includes(key)) return isProActive(subscription);
    return getSubscriptionScopes(subscription)[key].pro;
}

function isProActive(subscription) {
    if (!subscription) return false;
    const scopes = getSubscriptionScopes(subscription);
    return PRO_SCOPES.some((scope) => scopes[scope].pro);
}

// Subscriptions are sold per keepsake/result. Only these three plans exist.
const KEEPSAKE_PLANS = [
    { id: 'semiannual', duration: 'semiannual', label: '6 months', days: 180, lifetime: false },
    { id: 'yearly', duration: 'yearly', label: '1 year', days: 365, lifetime: false },
    { id: 'lifetime', duration: 'lifetime', label: 'Lifetime', days: 0, lifetime: true }
];

const KEEPSAKE_PLAN_ALIASES = {
    semiannual: 'semiannual',
    '6months': 'semiannual',
    '6month': 'semiannual',
    '6mo': 'semiannual',
    halfyear: 'semiannual',
    half_year: 'semiannual',
    yearly: 'yearly',
    year: 'yearly',
    '1year': 'yearly',
    '1yr': 'yearly',
    annual: 'yearly',
    lifetime: 'lifetime',
    forever: 'lifetime'
};

function normalizeKeepsakePlanId(value) {
    const raw = String(value || '').trim().toLowerCase();
    return KEEPSAKE_PLAN_ALIASES[raw] || '';
}

function getKeepsakePlanMeta(planId) {
    const id = normalizeKeepsakePlanId(planId);
    if (!id) return null;
    const plan = KEEPSAKE_PLANS.find((p) => p.id === id);
    return plan ? { ...plan } : null;
}

// Gift-code entitlements can carry a 1-month plan that is not sold as a paid plan.
const GIFT_ONLY_PLAN_LABELS = { monthly: '1 month' };

function getKeepsakePlanLabel(planId) {
    const meta = getKeepsakePlanMeta(planId);
    if (meta) return meta.label;
    return GIFT_ONLY_PLAN_LABELS[String(planId || '').trim().toLowerCase()] || '';
}

function createEmptyKeepsakeEntitlement(keepsakeId = '') {
    return {
        id: String(keepsakeId || '').trim(),
        pro: false,
        active: false,
        expired: false,
        lifetime: false,
        until: 0,
        plan: null,
        duration: null,
        state: 'free',
        label: 'Free'
    };
}

// Resolves this keepsake's own entitlement from a subscription payload ({ keepsakes: { <id>: {...} } }).
function getKeepsakeEntitlement(subscription, keepsakeId) {
    const id = String(keepsakeId || '').trim();
    const empty = createEmptyKeepsakeEntitlement(id);
    if (!id || !subscription || typeof subscription !== 'object') return empty;
    const map = subscription.keepsakes && typeof subscription.keepsakes === 'object' ? subscription.keepsakes : null;
    if (!map || !Object.prototype.hasOwnProperty.call(map, id)) return empty;
    const entry = map[id];
    if (!entry || typeof entry !== 'object') return empty;
    const plan = entry.plan ? String(entry.plan) : null;
    const duration = entry.duration ? String(entry.duration) : plan;
    const lifetime = Boolean(entry.lifetime)
        || Number(entry.isLifetime ?? entry.is_lifetime ?? 0) === 1
        || plan === 'lifetime'
        || duration === 'lifetime';
    if (lifetime) {
        return {
            id,
            pro: true,
            active: true,
            expired: false,
            lifetime: true,
            until: 0,
            plan: 'lifetime',
            duration: 'lifetime',
            state: 'active',
            label: getKeepsakePlanLabel('lifetime')
        };
    }
    const until = Number(entry.until || 0);
    const active = until > Date.now();
    const expired = !active && until > 0;
    return {
        id,
        pro: active,
        active,
        expired,
        lifetime: false,
        until,
        plan,
        duration,
        state: active ? 'active' : expired ? 'expired' : 'free',
        label: getKeepsakePlanLabel(plan || duration) || 'Free'
    };
}

function isKeepsakePro(subscription, keepsakeId) {
    return getKeepsakeEntitlement(subscription, keepsakeId).pro;
}

const POST_AUTH_REDIRECT_KEY = 'loverel_after_auth_v1';

function clearPostAuthRedirect() {
    try { sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY); } catch {}
}

function setPostAuthRedirect(target) {
    try {
        if (!target) sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
        else sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, String(target));
    } catch {}
}

function isSafePostAuthRedirect(value) {
    const raw = String(value || '').trim();
    if (!raw || raw.length > 600) return false;
    if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return false;
    try {
        const resolved = new URL(raw, location.origin);
        if (resolved.origin !== location.origin) return false;
        return /\/Subscription\/(?:index\.html)?$/i.test(resolved.pathname);
    } catch {
        return false;
    }
}

// Returns the stored Subscription redirect (e.g. after a renewal login) and clears it.
function takePostAuthRedirect(fallback = '') {
    let raw = '';
    try {
        raw = sessionStorage.getItem(POST_AUTH_REDIRECT_KEY) || '';
        sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
    } catch {}
    return isSafePostAuthRedirect(raw) ? raw : fallback;
}

// Uses the cached status when present unless force=true; returns the apiRequest result (or null without cloud session).
async function fetchSubscriptionStatus(username, { force = false } = {}) {
    if (!username) return null;
    if (!force) {
        const cached = readSubscriptionCache(username);
        if (cached) return { ok: true, cached: true, status: 200, data: cached };
    }
    const session = getRemoteSession(username);
    if (!getApiBase() || !session) return null;
    const res = await apiRequest('/subscription', { token: session.token });
    if (res.ok && res.data) writeSubscriptionCache(username, res.data);
    return res;
}

let loverelToastTimeout;
function showToast(msg, isError = false) {
    const toastBox = document.getElementById('toastBox');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');
    if (!toastBox || !toastMessage) return;
    toastMessage.textContent = msg;
    if (toastIcon) {
        toastIcon.className = isError
            ? 'w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0'
            : 'w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0';
    }
    toastBox.classList.remove('translate-y-24', 'opacity-0');
    clearTimeout(loverelToastTimeout);
    loverelToastTimeout = setTimeout(() => toastBox.classList.add('translate-y-24', 'opacity-0'), 2800);
}
