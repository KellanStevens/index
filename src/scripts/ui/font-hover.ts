import { displayFonts } from '@/scripts/ui/fonts';

// The letters of the name in the footer change font while the pointer is on
// them. The script is a module, so it runs after the document has been parsed.
for (const letter of document.querySelectorAll<HTMLElement>('.hover-letter')) {
    letter.addEventListener('mouseenter', () => {
        letter.style.fontFamily =
            displayFonts[Math.floor(Math.random() * displayFonts.length)];
    });

    letter.addEventListener('mouseleave', () => {
        letter.style.fontFamily = '';
    });
}
