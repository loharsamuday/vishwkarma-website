document.addEventListener('DOMContentLoaded', function () {
    const toggleBtn = document.getElementById('mobileMenuToggle');
    const closeBtn = document.getElementById('mobileMenuClose');
    const overlay = document.getElementById('mobileNavOverlay');
    const drawer = document.getElementById('mobileNavDrawer');

    if (toggleBtn && closeBtn && overlay && drawer) {
        function openDrawer() {
            drawer.classList.add('open');
            overlay.classList.add('show');
            document.body.classList.add('mobile-menu-open');
            toggleBtn.setAttribute('aria-expanded', 'true');
        }

        function closeDrawer() {
            drawer.classList.remove('open');
            overlay.classList.remove('show');
            document.body.classList.remove('mobile-menu-open');
            toggleBtn.setAttribute('aria-expanded', 'false');
        }

        toggleBtn.addEventListener('click', function () {
            if (drawer.classList.contains('open')) {
                closeDrawer();
            } else {
                openDrawer();
            }
        });

        document.querySelectorAll('[data-open-mobile-drawer="true"]').forEach(function (trigger) {
            trigger.addEventListener('click', function (e) {
                e.preventDefault();
                openDrawer();
            });
        });

        drawer.querySelectorAll('a[href]').forEach(function (link) {
            link.addEventListener('click', function () {
                closeDrawer();
            });
        });

        closeBtn.addEventListener('click', closeDrawer);
        overlay.addEventListener('click', closeDrawer);

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                closeDrawer();
            }
        });
    }

    // Move Google Translate widget seamlessly between desktop navbar and mobile drawer
    const translateEl = document.getElementById('google_translate_element');
    const desktopTranslateMount = document.getElementById('desktopTranslateMount');
    const mobileTranslateMount = document.getElementById('mobileTranslateMount');
    if (translateEl && desktopTranslateMount && mobileTranslateMount) {
        function syncTranslateSlot() {
            const targetMount = window.innerWidth < 992 ? mobileTranslateMount : desktopTranslateMount;
            if (translateEl.parentElement !== targetMount) {
                targetMount.appendChild(translateEl);
            }
        }
        syncTranslateSlot();
        window.addEventListener('resize', syncTranslateSlot);
    }

    // Mark body for bottom bar clearance when mobile bottom nav is rendered
    if (document.querySelector('.mobile-bottom-nav')) {
        document.body.classList.add('has-mobile-bottom-nav');
    }

    // Lazy-load non-eager images for better mobile performance
    document.querySelectorAll('img:not([loading])').forEach(function (img, idx) {
        if (idx > 1 && !img.closest('.site-navbar') && !img.closest('.hero-section')) {
            img.setAttribute('loading', 'lazy');
        }
        if (!img.hasAttribute('decoding')) {
            img.setAttribute('decoding', 'async');
        }
    });

    // Android WebView compatibility: keep same-origin target="_blank" internal links inside current WebView
    const isAndroidWebView = /; wv\)|Android.*Version\/\d+/i.test(navigator.userAgent || '') || typeof window.Android !== 'undefined';
    if (isAndroidWebView) {
        document.querySelectorAll('a[target="_blank"]').forEach(function (anchor) {
            const href = anchor.getAttribute('href');
            if (!href || href === '#' || href.startsWith('javascript:')) return;
            try {
                const resolved = new URL(href, window.location.href);
                if (resolved.origin === window.location.origin) {
                    anchor.removeAttribute('target');
                }
            } catch (_) {}
        });
    }

    // ========================================
    // Phone Number Input Validation (10 digits only)
    // ========================================
    const phoneInputs = document.querySelectorAll('.phone-input');

    phoneInputs.forEach(function(input) {
        input.addEventListener('input', function() {
            let value = this.value.replace(/\D/g, '');
            if (value.length > 10) {
                value = value.slice(0, 10);
            }
            this.value = value;

            if (value.length === 10) {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            } else if (value.length > 0) {
                this.classList.remove('is-valid');
                this.classList.add('is-invalid');
            } else {
                this.classList.remove('is-valid', 'is-invalid');
            }
        });

        input.addEventListener('focus', function() {
            if (this.classList.contains('is-invalid')) {
                this.classList.remove('is-invalid');
            }
        });

        input.addEventListener('blur', function() {
            let value = this.value.trim();
            if (value.length > 0 && value.length !== 10) {
                this.classList.add('is-invalid');
            } else if (value.length === 10) {
                this.classList.add('is-valid');
            }
        });

        input.addEventListener('keypress', function(e) {
            if (!/[0-9]/.test(e.key)) {
                e.preventDefault();
            }
        });
    });
});
