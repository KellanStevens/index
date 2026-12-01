// Shows the current time in a time zone, for example "20:18:42 GMT+2", in
// each element with data-clock="<IANA time zone>". The clocks tick on the
// second and stop while the page is hidden.
//
// The script is a module, so it runs after the document has been parsed.
const clocks = [
    ...document.querySelectorAll<HTMLElement>('[data-clock]'),
].flatMap((element) => {
    try {
        const format = new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
            timeZone: element.dataset.clock,
            timeZoneName: 'shortOffset',
        });
        return [{ element, format }];
    } catch {
        // An unknown time zone keeps the placeholder.
        return [];
    }
});

let timer: ReturnType<typeof setTimeout> | undefined;

function tick() {
    const now = new Date();
    for (const { element, format } of clocks) {
        element.textContent = format.format(now);
        // A <time> element also gets the machine-readable instant.
        if (element instanceof HTMLTimeElement) {
            element.dateTime = now.toISOString();
        }
    }
    // Wake just after the next whole second, so the seconds never lag.
    timer = setTimeout(tick, 1000 - (now.getTime() % 1000));
}

if (clocks.length > 0) {
    tick();
    document.addEventListener('visibilitychange', () => {
        clearTimeout(timer);
        if (document.visibilityState === 'visible') tick();
    });
}
