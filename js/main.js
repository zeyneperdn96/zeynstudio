/* ========================================
   MAIN APPLICATION
   Initialize desktop environment
   ======================================== */

// Set real viewport height for mobile (accounts for browser chrome)
function setVH() {
    document.documentElement.style.setProperty('--vh', window.innerHeight * 0.01 + 'px');
}
setVH();
window.addEventListener('resize', setVH);

// Initialize application
document.addEventListener('DOMContentLoaded', () => {

    // Desktop initialization
    const bootSequence = new BootSequence();
    const windowManager = new WindowManager();
    const startMenu = new StartMenu(windowManager);

    // Make globally accessible
    window.windowManager = windowManager;
    window.startMenu = startMenu;
    window.desktopManager = {
        initialize: () => {
            // Update clock
            updateClock();
            setInterval(updateClock, 1000);

            // Setup desktop icons
            setupDesktopIcons();

            // Initialize Clippy assistant
            if (window.Clippy) {
                window.Clippy.initialize();
            }

            // Initialize MSN notifications
            if (window.MsnNotify) {
                window.MsnNotify.initialize();
            }

            // Extend window manager to handle Terminal initialization
            const originalOpenWindow = windowManager.openWindow.bind(windowManager);
            windowManager.openWindow = function (windowId, options) {
                originalOpenWindow(windowId, options);

                // Initialize terminal after window is created
                if (windowId === 'terminal') {
                    setTimeout(() => {
                        const terminalWindow = this.windows.get('terminal');
                        if (terminalWindow) {
                            Terminal.initialize(terminalWindow.element);
                        }
                    }, 100);
                }

                // Initialize media player
                if (windowId === 'showreel') {
                    setTimeout(() => {
                        const mpWindow = this.windows.get('showreel');
                        if (mpWindow) {
                            mpWindow.mediaPlayer = MediaPlayer.initialize(mpWindow.element);
                        }
                    }, 100);
                }
            };
        }
    };

    // Boot sequence auto-starts in constructor
});

// Update clock
function updateClock() {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    document.getElementById('tray-clock').textContent = `${hours}:${minutes}`;
}

// Setup desktop icons
function setupDesktopIcons() {
    const icons = document.querySelectorAll('.desktop-icon');
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const isMobileWidth = () => window.innerWidth <= 768;

    // Open an icon's target: external page (data-href, new tab) or an in-OS window (data-window)
    const openIcon = (icon) => {
        if (icon.dataset.href) { window.open(icon.dataset.href, '_blank'); return; }
        window.windowManager.openWindow(icon.dataset.window);
    };

    icons.forEach(icon => {
        let touchTimeout = null;
        let lastTap = 0;
        let touchHandled = false;

        // Double-click to open (desktop only)
        icon.addEventListener('dblclick', (e) => {
            // Skip if touch was just handled
            if (touchHandled) {
                touchHandled = false;
                return;
            }
            openIcon(icon);
        });

        // Single click to select (desktop only)
        icon.addEventListener('click', (e) => {
            // Skip if touch was just handled
            if (touchHandled) {
                touchHandled = false;
                return;
            }
            if (e.detail === 1 && !isMobileWidth()) {
                icons.forEach(i => i.classList.remove('selected'));
                icon.classList.add('selected');
            }
        });

        // Touch support - improved for mobile with scroll detection
        if (isTouchDevice) {
            let touchStartX = 0;
            let touchStartY = 0;
            let touchMoved = false;

            icon.addEventListener('touchstart', (e) => {
                // Clear any pending timeout
                if (touchTimeout) {
                    clearTimeout(touchTimeout);
                    touchTimeout = null;
                }
                // Track start position for scroll detection
                const touch = e.touches[0];
                touchStartX = touch.clientX;
                touchStartY = touch.clientY;
                touchMoved = false;
                // Add visual feedback
                icon.classList.add('selected');
            }, { passive: true });

            icon.addEventListener('touchmove', (e) => {
                // If finger moved more than 10px, it's a scroll not a tap
                const touch = e.touches[0];
                const dx = Math.abs(touch.clientX - touchStartX);
                const dy = Math.abs(touch.clientY - touchStartY);
                if (dx > 10 || dy > 10) {
                    touchMoved = true;
                    icon.classList.remove('selected');
                    if (touchTimeout) {
                        clearTimeout(touchTimeout);
                        touchTimeout = null;
                    }
                }
            }, { passive: true });

            icon.addEventListener('touchend', (e) => {
                // If user was scrolling, don't open anything
                if (touchMoved) {
                    touchMoved = false;
                    icon.classList.remove('selected');
                    return;
                }

                const currentTime = new Date().getTime();
                const tapLength = currentTime - lastTap;
                touchHandled = true;

                // Prevent default to avoid mouse events
                e.preventDefault();

                // Clear selection from others
                icons.forEach(i => {
                    if (i !== icon) i.classList.remove('selected');
                });

                if (tapLength < 300 && tapLength > 0) {
                    // Double tap - open immediately
                    if (touchTimeout) {
                        clearTimeout(touchTimeout);
                        touchTimeout = null;
                    }
                    openIcon(icon);
                } else {
                    // Single tap on mobile - open after delay
                    if (isMobileWidth()) {
                        touchTimeout = setTimeout(() => {
                            openIcon(icon);
                            touchTimeout = null;
                        }, 350);
                    }
                }
                lastTap = currentTime;

                // Reset touch handled flag after enough delay to block click/dblclick
                setTimeout(() => { touchHandled = false; }, 400);
            });

            icon.addEventListener('touchcancel', () => {
                touchMoved = false;
                icon.classList.remove('selected');
                if (touchTimeout) {
                    clearTimeout(touchTimeout);
                    touchTimeout = null;
                }
            });
        }
    });

    // Clear selection on desktop click/touch
    const desktopContainer = document.getElementById('desktop-container');

    desktopContainer.addEventListener('click', (e) => {
        if (e.target === desktopContainer || e.target.classList.contains('desktop-container')) {
            icons.forEach(i => i.classList.remove('selected'));
        }
    });

    // Also handle touch on desktop background
    if (isTouchDevice) {
        desktopContainer.addEventListener('touchend', (e) => {
            if (e.target === desktopContainer || e.target.classList.contains('desktop-container')) {
                icons.forEach(i => i.classList.remove('selected'));
            }
        }, { passive: true });
    }
}

// F11 fullscreen toggle
document.addEventListener('keydown', (e) => {
    if (e.key === 'F11') {
        e.preventDefault();
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }
});

// Hidden Career Lab icon: appears after typing "lab" on the desktop or opening the site with ?lab=1; remembered in this browser.
(function () {
    var icon = document.getElementById('career-lab-icon');
    if (!icon) return;
    var show = function () { icon.style.display = ''; try { localStorage.setItem('careerLabIcon', '1'); } catch (e) {} };
    try { if (localStorage.getItem('careerLabIcon') === '1') icon.style.display = ''; } catch (e) {}
    if (new URLSearchParams(location.search).get('lab') === '1') show();
    var buf = '';
    document.addEventListener('keydown', function (e) {
        if (e.target && /input|textarea/i.test(e.target.tagName)) return;
        if (!e.key || e.key.length !== 1) return;
        buf = (buf + e.key).slice(-3).toLowerCase();
        if (buf === 'lab') show();
    });
})();

// Deep link from Wrapped.exe (or anywhere): ?open=<windowId> opens that window once the desktop is ready.
// Only ids in this list are accepted. Boot + login run as usual first.
(function () {
    var allowed = ['wrapped', 'work', 'archive', 'cinema', 'games', 'paint', 'cv', 'about', 'zeynshat', 'systembuilder', 'illustration', 'showreel'];
    var id = new URLSearchParams(location.search).get('open');
    if (!id || allowed.indexOf(id) === -1) return;
    var tries = 0;
    var timer = setInterval(function () {
        var desk = document.getElementById('desktop-container');
        if (desk && !desk.classList.contains('hidden') && window.windowManager) {
            clearInterval(timer);
            setTimeout(function () { window.windowManager.openWindow(id); }, 400);
        } else if (++tries > 600) clearInterval(timer);   // give up after ~5 minutes
    }, 500);
})();

// Wrapped.exe promo: in December 2026 the window opens by itself once per visit.
// 15-second countdown, then it closes unless the visitor interacts (or presses "Keep open").
// From 1 January 2027 it no longer auto-opens; the desktop icon stays.
(function () {
    var END = new Date(2027, 0, 1, 0, 0, 0);          // local time
    var params = new URLSearchParams(location.search);
    if (new Date() >= END && params.get('wrapped') !== '1') return;
    if (params.get('open') || params.get('wrapped') === '0') return;   // deep links win
    try { if (sessionStorage.getItem('wrappedShown') === '1' && params.get('wrapped') !== '1') return; } catch (e) {}
    var tries = 0;
    var wait = setInterval(function () {
        var desk = document.getElementById('desktop-container');
        if (!(desk && !desk.classList.contains('hidden') && window.windowManager)) { if (++tries > 600) clearInterval(wait); return; }
        clearInterval(wait);
        setTimeout(function () {
            var wm = window.windowManager;
            if (wm.windows.has('wrapped')) return;
            wm.openWindow('wrapped');
            try { sessionStorage.setItem('wrappedShown', '1'); } catch (e) {}
            var data = wm.windows.get('wrapped'); if (!data) return;
            var el = data.element, label = el.querySelector('.wr-count'), left = 15, stopped = false;
            var render = function () { label.innerHTML = '<span class="wr-txt">Closes in </span>' + left + 's<button type="button">Keep open</button>'; label.querySelector('button').onclick = stop; };
            var stop = function () { if (stopped) return; stopped = true; clearInterval(tick); label.textContent = ''; };
            render();
            var tick = setInterval(function () {
                if (!wm.windows.has('wrapped')) { clearInterval(tick); return; }
                left -= 1;
                if (left <= 0) { clearInterval(tick); wm.closeWindow('wrapped'); return; }
                render();
            }, 1000);
            // any interaction with the window keeps it open
            ['pointerdown', 'keydown'].forEach(function (t) { el.addEventListener(t, function (e) { if (!e.target.closest('.win-close')) stop(); }, true); });
            var frame = el.querySelector('iframe');
            window.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement === frame) stop(); }, 0); });
        }, 900);
    }, 500);
})();
