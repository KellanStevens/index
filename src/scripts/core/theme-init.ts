// Runs inline in <head>, straight after <meta name="color-scheme">, so the
// stored theme applies before first paint. A stored "light" or "dark" pins the
// scheme; anything else follows the system ("light dark").
(function () {
    let stored = null;
    try {
        stored = localStorage.getItem('theme');
    } catch {
        // Site data blocked: follow the system.
    }
    const pinned = stored === 'light' || stored === 'dark' ? stored : null;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', pinned ?? 'light dark');
    const dark =
        pinned === 'dark' ||
        (!pinned && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
})();
