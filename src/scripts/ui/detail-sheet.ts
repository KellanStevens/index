// Opens the detail sheet of a timeline block on a click, or after the pointer
// has rested on the block for HOVER_MS. The line that draws across the top of
// the block (.bp-detail-trigger in global.css) takes the same time.
const HOVER_MS = 1000;
// After a sheet closes, the pointer is often on a block again. Ignore that.
const REOPEN_GUARD_MS = 600;
// The longest a closing transition may hold a sheet open.
const EXIT_TIMEOUT_MS = 1000;

// The sheets are <dialog closedby="any">, which closes on a click on the
// backdrop. Browsers without closedby need a handler for that.
const supportsClosedBy = 'closedBy' in HTMLDialogElement.prototype;
// Without `overlay`, a sheet leaves the top layer as soon as it closes, so its
// closing transition cannot play. Those browsers mark the sheet data-closing,
// let the transition run, then close it.
const supportsTopLayerExit = CSS.supports('overlay', 'auto');

function isOutside(event: PointerEvent, dialog: HTMLDialogElement) {
    const rect = dialog.getBoundingClientRect();
    return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
    );
}

async function closeSheet(dialog: HTMLDialogElement) {
    if (!supportsTopLayerExit) {
        dialog.setAttribute('data-closing', '');
        const animations = dialog.getAnimations({ subtree: true });
        if (animations.length > 0) {
            await Promise.race([
                Promise.allSettled(animations.map((a) => a.finished)),
                new Promise((resolve) => setTimeout(resolve, EXIT_TIMEOUT_MS)),
            ]);
        }
        // The sheet was opened again while it was closing.
        if (!dialog.hasAttribute('data-closing')) return;
        dialog.removeAttribute('data-closing');
    }
    dialog.close();
}

function initDetailSheets() {
    const canHover = window.matchMedia('(hover: hover)').matches;
    let hoverTimer: ReturnType<typeof setTimeout> | undefined;
    let lastClosed = 0;

    const open = (dialog: HTMLDialogElement) => {
        clearTimeout(hoverTimer);
        dialog.removeAttribute('data-closing');
        if (!dialog.open) dialog.showModal();
    };

    document
        .querySelectorAll<HTMLElement>('[data-detail]')
        .forEach((trigger) => {
            const dialog = document.getElementById(trigger.dataset.detail ?? '');
            if (!(dialog instanceof HTMLDialogElement)) return;

            // The Detail button also opens the sheet with command="show-modal"
            // where invoker commands are supported. Its click bubbles here
            // too, so the sheet opens in every browser.
            trigger.addEventListener('click', () => {
                // A drag that selects text is not a click on the block.
                if (window.getSelection()?.toString()) return;
                open(dialog);
            });

            if (canHover) {
                trigger.addEventListener('mouseenter', () => {
                    clearTimeout(hoverTimer);
                    if (Date.now() - lastClosed < REOPEN_GUARD_MS) return;
                    hoverTimer = setTimeout(() => open(dialog), HOVER_MS);
                });
                trigger.addEventListener('mouseleave', () => {
                    clearTimeout(hoverTimer);
                });
            }

            if (!supportsClosedBy) {
                // A press and a release outside the sheet close it, so a text
                // selection that ends on the backdrop does not.
                let pressedOutside = false;
                dialog.addEventListener('pointerdown', (event) => {
                    pressedOutside = isOutside(event, dialog);
                });
                dialog.addEventListener('pointerup', (event) => {
                    if (pressedOutside && isOutside(event, dialog)) {
                        void closeSheet(dialog);
                    }
                });
            }

            if (!supportsTopLayerExit) {
                // Send Esc, light dismiss and the Close button through
                // closeSheet, so they play the closing transition too.
                dialog.addEventListener('cancel', (event) => {
                    event.preventDefault();
                    void closeSheet(dialog);
                });
                dialog.addEventListener('submit', (event) => {
                    event.preventDefault();
                    void closeSheet(dialog);
                });
            }

            dialog.addEventListener('close', () => {
                lastClosed = Date.now();
            });
        });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDetailSheets);
} else {
    initDetailSheets();
}
