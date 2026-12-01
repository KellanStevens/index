const MONTHS = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];

/**
 * The machine-readable value of a <time> element for one end of a date range,
 * such as "2026-01" for "Jan 2026" or "2021" for "2021". Returns undefined for
 * anything else, such as "Present".
 */
export function toDatetime(label: string): string | undefined {
    const match = /^(?:([A-Z][a-z]{2}) )?(\d{4})$/.exec(label.trim());
    if (!match) return undefined;
    const [, month, year] = match;
    if (!month) return year;
    const index = MONTHS.indexOf(month);
    if (index === -1) return undefined;
    return `${year}-${String(index + 1).padStart(2, '0')}`;
}

/** Splits a range such as "Jan 2026 - Present" into its two ends. */
export function splitDateRange(
    range: string,
): { label: string; datetime?: string }[] {
    return range
        .split(' - ')
        .map((label) => ({ label, datetime: toDatetime(label) }));
}
