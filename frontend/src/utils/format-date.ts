const formatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

/** "2026-12-16T05:10:00.000Z" → "16 Dec 2026" */
export function formatDate(isoDate: string): string {
	return formatter.format(new Date(isoDate));
}
