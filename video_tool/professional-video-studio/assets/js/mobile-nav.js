/**
 * Professional Video Studio - Universal Mobile Navigation & Touch Handler
 * Manages responsive sliding navigation drawer, touch dismiss, and mobile PWA meta handling.
 */

document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('btn-nav-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    const closeBtn = document.getElementById('btn-close-mobile-nav');

    if (!toggleBtn || !drawer) return;

    const openDrawer = () => {
        drawer.classList.add('open');
        if (backdrop) backdrop.classList.add('open');
        document.body.style.overflow = 'hidden';
        if (navigator.vibrate) navigator.vibrate(10);
    };

    const closeDrawer = () => {
        drawer.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
        document.body.style.overflow = '';
    };

    toggleBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    // Swipe-to-close gesture on drawer
    let startX = 0;
    drawer.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
    }, { passive: true });

    drawer.addEventListener('touchmove', (e) => {
        const deltaX = e.touches[0].clientX - startX;
        // If swiping right towards screen edge
        if (deltaX > 60) {
            closeDrawer();
        }
    }, { passive: true });
});
