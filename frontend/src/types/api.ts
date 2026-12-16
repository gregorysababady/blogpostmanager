/**
 * Error body returned by NestJS.
 * `message` is a string for most errors (404, 403, 409…)
 * and an array of strings for validation errors (400).
 */
export type ApiErrorBody = {
	statusCode: number;
	message: string | string[];
	error?: string;
};
