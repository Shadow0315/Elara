(function () {
    try {
        var ua = navigator.userAgent || '';
        var inApp = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|MicroMessenger|;\s*wv\)/i.test(ua);
        if (!inApp) return;
        var isAndroid = /Android/i.test(ua);
        var isIOS = /iPhone|iPad|iPod/i.test(ua);
        var httpUrl = window.location.href;
        var flagKey = 'loverel_inapp_escape_at';
        var lastTry = 0;
        try { lastTry = Number(sessionStorage.getItem(flagKey) || 0); } catch (e) {}
        var canAutoTry = !lastTry || (Date.now() - lastTry > 20000);

        function buildEscapeUrl() {
            if (isAndroid) {
                var scheme = location.protocol.replace(':', '');
                var hashPart = location.hash ? '%23' + location.hash.slice(1) : '';
                return 'intent://' + location.host + location.pathname + location.search + hashPart +
                    '#Intent;scheme=' + scheme + ';action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(httpUrl) + ';end';
            }
            if (isIOS) {
                return location.protocol === 'https:' ? ('x-safari-' + httpUrl) : httpUrl;
            }
            return httpUrl;
        }

        window.__loverelOpenInBrowser = function () {
            try { sessionStorage.setItem(flagKey, String(Date.now())); } catch (e) {}
            window.location.href = buildEscapeUrl();
        };

        if (canAutoTry) {
            try { sessionStorage.setItem(flagKey, String(Date.now())); } catch (e) {}
            setTimeout(function () { window.location.href = buildEscapeUrl(); }, 200);
        }

        function showOpenInBrowserBanner() {
            if (!document.body || document.getElementById('loverelOpenInBrowserBanner')) return;
            var bar = document.createElement('div');
            bar.id = 'loverelOpenInBrowserBanner';
            bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;gap:10px;padding:12px 14px calc(12px + env(safe-area-inset-bottom, 0px));background:linear-gradient(180deg, rgba(15,23,42,.94), rgba(2,6,23,.99));border-top:1px solid rgba(251,113,133,.4);box-shadow:0 -14px 40px rgba(0,0,0,.55);font-family:Inter, system-ui, -apple-system, sans-serif;color:#fff;';
            bar.innerHTML =
                '<div style="flex:1;min-width:0;">' +
                    '<div style="font-size:12px;font-weight:800;color:#fecdd3;">Open this page in your browser</div>' +
                    '<div style="font-size:11px;line-height:1.45;color:#94a3b8;margin-top:2px;">Some downloads may fail inside Messenger. Continue in Chrome / Safari.</div>' +
                '</div>' +
                '<button type="button" id="loverelOpenInBrowserBtn" style="flex-shrink:0;padding:9px 14px;border:none;border-radius:9999px;background:linear-gradient(135deg,#f43f5e,#f59e0b);color:#fff;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;">Open in Browser</button>' +
                '<button type="button" id="loverelOpenInBrowserClose" aria-label="Dismiss" style="flex-shrink:0;width:30px;height:30px;border-radius:9999px;border:1px solid rgba(148,163,184,.35);background:rgba(30,41,59,.7);color:#cbd5e1;font-size:13px;cursor:pointer;line-height:1;">&#10005;</button>';
            document.body.appendChild(bar);
            document.getElementById('loverelOpenInBrowserBtn').addEventListener('click', window.__loverelOpenInBrowser);
            document.getElementById('loverelOpenInBrowserClose').addEventListener('click', function () { bar.remove(); });
        }

        function armBanner() { setTimeout(showOpenInBrowserBanner, canAutoTry ? 1600 : 0); }
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armBanner, { once: true });
        else armBanner();
    } catch (e) {}
})();
